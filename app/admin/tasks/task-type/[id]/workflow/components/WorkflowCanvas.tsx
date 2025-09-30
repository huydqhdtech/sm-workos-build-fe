import { useEffect, useRef, forwardRef, useImperativeHandle, useCallback, useState } from "react";
import { WorkflowStatusDto, WorkflowStatusConnectDto } from "@/auto/task-service";

interface WorkflowCanvasProps {
  className?: string;
  style?: React.CSSProperties;
  onWorkflowChange?: (hasChanges: boolean, updatedStatuses?: WorkflowStatusDto[]) => void;
  onStatusSelect?: (status: WorkflowStatusDto | null) => void;
}

export interface WorkflowCanvasRef {
  drawWorkflowStatuses: (statuses: WorkflowStatusDto[]) => void;
  clearCanvas: () => void;
}

const WorkflowCanvas = forwardRef<WorkflowCanvasRef, WorkflowCanvasProps>(
  ({ className, style, onWorkflowChange, onStatusSelect }, ref) => {
    // Flag to control dragging functionality - default is false (disabled)
    // TODO: Change to true when ready to enable drag & drop functionality
    // This prevents accidental position changes while workflow is being configured
    const [allowDragging, setAllowDragging] = useState(false);
    
    // Log dragging state for debugging
    useEffect(() => {
      console.log('WorkflowCanvas: Dragging is', allowDragging ? 'ENABLED' : 'DISABLED');
    }, [allowDragging]);
    
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const canvasContextRef = useRef<CanvasRenderingContext2D | null>(null);
    const statusesRef = useRef<(WorkflowStatusDto & { x: number; y: number })[]>([]);
    const connectionsRef = useRef<WorkflowStatusConnectDto[]>([]);
    const selectedStatusRef = useRef<(WorkflowStatusDto & { x: number; y: number }) | null>(null);
    const dragStateRef = useRef<{
      isDragging: boolean;
      draggedStatus: (WorkflowStatusDto & { x: number; y: number }) | null;
      dragOffset: { x: number; y: number };
    }>({
      isDragging: false,
      draggedStatus: null,
      dragOffset: { x: 0, y: 0 }
    });

    // Helper function to get mouse position relative to canvas
    const getMousePos = useCallback((e: MouseEvent): { x: number; y: number } => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };

      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }, []);

    // Helper function to check if point is inside a status node
    const getStatusAtPosition = useCallback((x: number, y: number) => {
      const nodeWidth = 120;
      const nodeHeight = 40;

      return statusesRef.current.find(status => {
        const dx = Math.abs(x - status.x);
        const dy = Math.abs(y - status.y);
        return dx <= nodeWidth / 2 && dy <= nodeHeight / 2;
      });
    }, []);

    // Mouse event handlers
    const handleMouseDown = useCallback((e: MouseEvent) => {
      const mousePos = getMousePos(e);
      const status = getStatusAtPosition(mousePos.x, mousePos.y);

      if (status) {
        // Set selected status
        selectedStatusRef.current = status;
        
        // Notify parent about status selection
        if (onStatusSelect) {
          onStatusSelect(status);
        }
        
        // Only start drag operation if dragging is allowed
        if (allowDragging) {
          dragStateRef.current = {
            isDragging: true,
            draggedStatus: status,
            dragOffset: {
              x: mousePos.x - status.x,
              y: mousePos.y - status.y
            }
          };

          // Change cursor
          if (canvasRef.current) {
            canvasRef.current.style.cursor = 'grabbing';
          }
        }

        // Redraw to show selection and connection points
        redrawCanvas();
      } else {
        // Click on empty space - deselect
        if (selectedStatusRef.current) {
          selectedStatusRef.current = null;
          
          // Notify parent about deselection
          if (onStatusSelect) {
            onStatusSelect(null);
          }
          
          redrawCanvas();
        }
      }
    }, [getMousePos, getStatusAtPosition, onStatusSelect, allowDragging]);

    const handleMouseMove = useCallback((e: MouseEvent) => {
      const mousePos = getMousePos(e);

      if (dragStateRef.current.isDragging && dragStateRef.current.draggedStatus) {
        // Calculate desired position
        const desiredX = mousePos.x - dragStateRef.current.dragOffset.x;
        const desiredY = mousePos.y - dragStateRef.current.dragOffset.y;

        // Constrain position to canvas boundaries
        const canvas = canvasRef.current;
        let constrainedX = desiredX;
        let constrainedY = desiredY;

        if (canvas) {
          const nodeWidth = 120;
          const nodeHeight = 40;
          const margin = Math.max(nodeWidth / 2, nodeHeight / 2);

          // Ensure the status node stays completely within canvas bounds
          constrainedX = Math.max(margin, Math.min(canvas.width - margin, desiredX));
          constrainedY = Math.max(margin, Math.min(canvas.height - margin, desiredY));
        }

        // Update the status position in the array
        const statusIndex = statusesRef.current.findIndex(s => s.id === dragStateRef.current.draggedStatus?.id);
        if (statusIndex !== -1) {
          statusesRef.current[statusIndex] = {
            ...statusesRef.current[statusIndex],
            x: constrainedX,
            y: constrainedY
          };

          // Redraw canvas
          redrawCanvas();
        }
      } else {
        // Check if hovering over a status for cursor change
        const status = getStatusAtPosition(mousePos.x, mousePos.y);
        if (canvasRef.current) {
          // Only show drag cursor if dragging is allowed
          canvasRef.current.style.cursor = status && allowDragging ? 'grab' : 'default';
        }
      }
    }, [getMousePos, getStatusAtPosition, allowDragging]);

    const handleMouseUp = useCallback(() => {
      if (dragStateRef.current.isDragging && dragStateRef.current.draggedStatus) {
        // Update coordinates and notify parent
        const updatedStatuses = statusesRef.current.map(status => ({
          ...status,
          coordinates: `${Math.round(status.x)}|${Math.round(status.y)}`
        }));

        // Notify parent about changes
        if (onWorkflowChange) {
          onWorkflowChange(true, updatedStatuses);
        }

        // End drag but keep selection
        dragStateRef.current = {
          isDragging: false,
          draggedStatus: null,
          dragOffset: { x: 0, y: 0 }
        };

        // Reset cursor
        if (canvasRef.current) {
          canvasRef.current.style.cursor = 'default';
        }

        // Redraw to update visual state
        redrawCanvas();
      }
    }, [onWorkflowChange]);

    const handleMouseLeave = useCallback(() => {
      // Cancel dragging if mouse leaves canvas (but keep selection)
      if (dragStateRef.current.isDragging) {
        dragStateRef.current = {
          isDragging: false,
          draggedStatus: null,
          dragOffset: { x: 0, y: 0 }
        };

        if (canvasRef.current) {
          canvasRef.current.style.cursor = 'default';
        }

        // Redraw to remove dragging visual effects but keep selection
        redrawCanvas();
      }
    }, []);

    // Initialize canvas
    useEffect(() => {
      if (canvasRef.current) {
        const canvasElement = canvasRef.current;
        const context = canvasElement.getContext('2d');
        canvasContextRef.current = context;
        
        // Set canvas size to match container
        const updateCanvasSize = () => {
          const container = canvasElement.parentElement;
          if (container) {
            canvasElement.width = container.clientWidth;
            canvasElement.height = container.clientHeight;
            
            // Set background color
            if (context) {
              context.fillStyle = '#f9fafb'; // bg-gray-50
              context.fillRect(0, 0, canvasElement.width, canvasElement.height);
            }
          }
        };

        updateCanvasSize();

        // Add mouse event listeners
        canvasElement.addEventListener('mousedown', handleMouseDown);
        canvasElement.addEventListener('mousemove', handleMouseMove);
        canvasElement.addEventListener('mouseup', handleMouseUp);
        canvasElement.addEventListener('mouseleave', handleMouseLeave);

        // Handle window resize
        const handleResize = () => updateCanvasSize();
        window.addEventListener('resize', handleResize);

        return () => {
          window.removeEventListener('resize', handleResize);
          canvasElement.removeEventListener('mousedown', handleMouseDown);
          canvasElement.removeEventListener('mousemove', handleMouseMove);
          canvasElement.removeEventListener('mouseup', handleMouseUp);
          canvasElement.removeEventListener('mouseleave', handleMouseLeave);
        };
      }
    }, []);

    // Helper function to get connection point coordinates based on point position
    // Mapping follows the AddTransitionDialog numbering: 1-8 clockwise around rectangle
    const getConnectionPoint = useCallback((status: WorkflowStatusDto & { x: number; y: number }, pointPosition: string) => {
      const nodeWidth = 120;
      const nodeHeight = 40;
      
      let x = status.x;
      let y = status.y;
      
      // Handle null/undefined point position
      const normalizedPointPosition = pointPosition?.toString().toLowerCase() || 'center';
      
      // Handle numbered point positions (1-8) as used in AddTransitionDialog
      switch (normalizedPointPosition) {
        case '1': // top-left (1/4 from left on top edge)
          x = status.x - nodeWidth / 4;
          y = status.y - nodeHeight / 2;
          break;
        case '2': // top-right (3/4 from left on top edge)
          x = status.x + nodeWidth / 4;
          y = status.y - nodeHeight / 2;
          break;
        case '3': // right-top (1/4 from top on right edge)
          x = status.x + nodeWidth / 2;
          y = status.y - nodeHeight / 4;
          break;
        case '4': // right-bottom (3/4 from top on right edge)
          x = status.x + nodeWidth / 2;
          y = status.y + nodeHeight / 4;
          break;
        case '5': // bottom-right (3/4 from left on bottom edge)
          x = status.x + nodeWidth / 4;
          y = status.y + nodeHeight / 2;
          break;
        case '6': // bottom-left (1/4 from left on bottom edge)
          x = status.x - nodeWidth / 4;
          y = status.y + nodeHeight / 2;
          break;
        case '7': // left-bottom (3/4 from top on left edge)
          x = status.x - nodeWidth / 2;
          y = status.y + nodeHeight / 4;
          break;
        case '8': // left-top (1/4 from top on left edge)
          x = status.x - nodeWidth / 2;
          y = status.y - nodeHeight / 4;
          break;
          
        // Legacy text-based positions for backward compatibility
        case 'top-left':
          x = status.x - nodeWidth / 4;
          y = status.y - nodeHeight / 2;
          break;
        case 'top-right':
          x = status.x + nodeWidth / 4;
          y = status.y - nodeHeight / 2;
          break;
        case 'top':
        case 'top-center':
          x = status.x;
          y = status.y - nodeHeight / 2;
          break;
        case 'bottom-left':
          x = status.x - nodeWidth / 4;
          y = status.y + nodeHeight / 2;
          break;
        case 'bottom-right':
          x = status.x + nodeWidth / 4;
          y = status.y + nodeHeight / 2;
          break;
        case 'bottom':
        case 'bottom-center':
          x = status.x;
          y = status.y + nodeHeight / 2;
          break;
        case 'left-top':
          x = status.x - nodeWidth / 2;
          y = status.y - nodeHeight / 4;
          break;
        case 'left-bottom':
          x = status.x - nodeWidth / 2;
          y = status.y + nodeHeight / 4;
          break;
        case 'left':
        case 'left-center':
          x = status.x - nodeWidth / 2;
          y = status.y;
          break;
        case 'right-top':
          x = status.x + nodeWidth / 2;
          y = status.y - nodeHeight / 4;
          break;
        case 'right-bottom':
          x = status.x + nodeWidth / 2;
          y = status.y + nodeHeight / 4;
          break;
        case 'right':
        case 'right-center':
          x = status.x + nodeWidth / 2;
          y = status.y;
          break;
          
        // Center point
        case 'center':
        default:
          x = status.x;
          y = status.y;
          break;
      }
      
      return { x, y };
    }, []);

    // Function to calculate orthogonal (right-angled) path between two points
    const calculateOrthogonalPath = useCallback((
      startPoint: { x: number; y: number }, 
      endPoint: { x: number; y: number }, 
      startPosition: string, 
      endPosition: string
    ): { x: number; y: number }[] => {
      const minOffset = 30; // Minimum distance to extend from connection point
      
      // Determine the direction each connection point faces
      const getDirection = (position: string) => {
        if (position === '1' || position === '2' || position.includes('top')) return 'up';
        if (position === '3' || position === '4' || position.includes('right')) return 'right';
        if (position === '5' || position === '6' || position.includes('bottom')) return 'down';
        if (position === '7' || position === '8' || position.includes('left')) return 'left';
        return 'none';
      };
      
      const startDir = getDirection(startPosition);
      const endDir = getDirection(endPosition);
      
      // RULE: Always extend from connection points in their natural direction first
      let startExtended = { ...startPoint };
      let endExtended = { ...endPoint };
      
      // Extend from start point based on its direction (MANDATORY)
      switch (startDir) {
        case 'up': startExtended.y -= minOffset; break;
        case 'down': startExtended.y += minOffset; break;
        case 'left': startExtended.x -= minOffset; break;
        case 'right': startExtended.x += minOffset; break;
      }
      
      // Extend from end point based on its direction (MANDATORY) 
      switch (endDir) {
        case 'up': endExtended.y -= minOffset; break;
        case 'down': endExtended.y += minOffset; break;
        case 'left': endExtended.x -= minOffset; break;
        case 'right': endExtended.x += minOffset; break;
      }
      
      // Create orthogonal path following the rules and avoiding overlaps
      const path: { x: number; y: number }[] = [];
      
      // Add the mandatory first extension (from start point in its natural direction)
      path.push(startExtended);
      
      // Calculate connection path avoiding overlaps
      if ((startDir === 'up' || startDir === 'down') && (endDir === 'up' || endDir === 'down')) {
        // Both vertical directions - use staggered horizontal connection to avoid overlap
        if (Math.abs(startExtended.x - endExtended.x) < 10) {
          // Points are too close horizontally - create a detour
          const detourX = startExtended.x < endExtended.x ? 
            Math.min(startExtended.x, endExtended.x) - 40 : 
            Math.max(startExtended.x, endExtended.x) + 40;
          
          path.push({ x: detourX, y: startExtended.y });
          path.push({ x: detourX, y: endExtended.y });
          path.push({ x: endExtended.x, y: endExtended.y });
        } else {
          // Normal horizontal bridge
          const midY = (startExtended.y + endExtended.y) / 2;
          path.push({ x: startExtended.x, y: midY });
          path.push({ x: endExtended.x, y: midY });
        }
      } else if ((startDir === 'left' || startDir === 'right') && (endDir === 'left' || endDir === 'right')) {
        // Both horizontal directions - use staggered vertical connection to avoid overlap
        if (Math.abs(startExtended.y - endExtended.y) < 10) {
          // Points are too close vertically - create a detour
          const detourY = startExtended.y < endExtended.y ? 
            Math.min(startExtended.y, endExtended.y) - 40 : 
            Math.max(startExtended.y, endExtended.y) + 40;
          
          path.push({ x: startExtended.x, y: detourY });
          path.push({ x: endExtended.x, y: detourY });
          path.push({ x: endExtended.x, y: endExtended.y });
        } else {
          // Normal vertical bridge
          const midX = (startExtended.x + endExtended.x) / 2;
          path.push({ x: midX, y: startExtended.y });
          path.push({ x: midX, y: endExtended.y });
        }
      } else {
        // Mixed directions (vertical to horizontal or vice versa)
        // Check if the direct L-shape would cause overlap
        if (startDir === 'up' || startDir === 'down') {
          // Start is vertical, end is horizontal
          if (Math.abs(startExtended.x - endExtended.x) < 10 || Math.abs(startExtended.y - endExtended.y) < 10) {
            // Potential overlap - create a detour path
            const midX = (startExtended.x + endExtended.x) / 2;
            path.push({ x: startExtended.x, y: (startExtended.y + endExtended.y) / 2 });
            path.push({ x: midX, y: (startExtended.y + endExtended.y) / 2 });
            path.push({ x: midX, y: endExtended.y });
          } else {
            // Normal L-shape
            path.push({ x: startExtended.x, y: endExtended.y });
          }
        } else if (startDir === 'left' || startDir === 'right') {
          // Start is horizontal, end is vertical
          if (Math.abs(startExtended.x - endExtended.x) < 10 || Math.abs(startExtended.y - endExtended.y) < 10) {
            // Potential overlap - create a detour path
            const midY = (startExtended.y + endExtended.y) / 2;
            path.push({ x: (startExtended.x + endExtended.x) / 2, y: startExtended.y });
            path.push({ x: (startExtended.x + endExtended.x) / 2, y: midY });
            path.push({ x: endExtended.x, y: midY });
          } else {
            // Normal L-shape
            path.push({ x: endExtended.x, y: startExtended.y });
          }
        }
      }
      
      // Add the mandatory end extension (to end point in its natural direction)
      path.push(endExtended);
      
      // Finally add the actual end point
      path.push(endPoint);
      
      return path;
    }, []);

    // Function to draw an arrow head
    const drawArrowHead = useCallback((ctx: CanvasRenderingContext2D, fromX: number, fromY: number, toX: number, toY: number, size: number = 8) => {
      const angle = Math.atan2(toY - fromY, toX - fromX);
      
      ctx.beginPath();
      ctx.moveTo(toX, toY);
      ctx.lineTo(
        toX - size * Math.cos(angle - Math.PI / 6),
        toY - size * Math.sin(angle - Math.PI / 6)
      );
      ctx.moveTo(toX, toY);
      ctx.lineTo(
        toX - size * Math.cos(angle + Math.PI / 6),
        toY - size * Math.sin(angle + Math.PI / 6)
      );
      ctx.stroke();
    }, []);

    // Function to draw all connections
    const drawConnections = useCallback(() => {
      const canvasContext = canvasContextRef.current;
      if (!canvasContext || !connectionsRef.current.length) {
        console.log('No connections to draw:', connectionsRef.current.length);
        return;
      }

      console.log('Drawing connections:', connectionsRef.current.length);
      connectionsRef.current.forEach(connection => {
        // Find start and end statuses
        const startStatus = statusesRef.current.find(s => s.id === connection.startWorkflowStatusId);
        const endStatus = statusesRef.current.find(s => s.id === connection.endWorkflowStatusId);
        
        if (!startStatus || !endStatus) return;

        // Get connection points
        const startPoint = getConnectionPoint(startStatus, connection.pointStart);
        const endPoint = getConnectionPoint(endStatus, connection.pointEnd);

        // Set line style
        canvasContext.strokeStyle = '#6b7280'; // gray-500
        canvasContext.lineWidth = 2;
        canvasContext.setLineDash([]);

        // Draw orthogonal connection lines with smooth corners
        canvasContext.beginPath();
        canvasContext.moveTo(startPoint.x, startPoint.y);
        
        // Determine connection point positions for orthogonal routing
        const startPointPosition = connection.pointStart?.toString().toLowerCase() || 'center';
        const endPointPosition = connection.pointEnd?.toString().toLowerCase() || 'center';
        
        // Calculate orthogonal path points
        const orthogonalPoints = calculateOrthogonalPath(startPoint, endPoint, startPointPosition, endPointPosition);
        
        // Draw orthogonal path with rounded corners
        const cornerRadius = 8;
        const allPoints = [startPoint, ...orthogonalPoints, endPoint];
        
        if (allPoints.length < 2) return;
        
        // Start drawing from first point
        for (let i = 1; i < allPoints.length; i++) {
          const prevPoint = allPoints[i - 1];
          const currentPoint = allPoints[i];
          const nextPoint = allPoints[i + 1];
          
          if (nextPoint && i > 0) {
            // This is a corner point - apply rounding
            const d1x = currentPoint.x - prevPoint.x;
            const d1y = currentPoint.y - prevPoint.y;
            const d2x = nextPoint.x - currentPoint.x;
            const d2y = nextPoint.y - currentPoint.y;
            
            const len1 = Math.sqrt(d1x * d1x + d1y * d1y);
            const len2 = Math.sqrt(d2x * d2x + d2y * d2y);
            
            if (len1 > 0 && len2 > 0) {
              // Calculate the actual radius (limited by segment lengths)
              const actualRadius = Math.min(cornerRadius, len1 / 2, len2 / 2);
              
              if (actualRadius > 0) {
                // Calculate points for the rounded corner
                const offsetX1 = (d1x / len1) * actualRadius;
                const offsetY1 = (d1y / len1) * actualRadius;
                const offsetX2 = (d2x / len2) * actualRadius;
                const offsetY2 = (d2y / len2) * actualRadius;
                
                const cornerStart = {
                  x: currentPoint.x - offsetX1,
                  y: currentPoint.y - offsetY1
                };
                
                const cornerEnd = {
                  x: currentPoint.x + offsetX2,
                  y: currentPoint.y + offsetY2
                };
                
                // Draw line to corner start
                canvasContext.lineTo(cornerStart.x, cornerStart.y);
                // Draw rounded corner
                canvasContext.quadraticCurveTo(
                  currentPoint.x, 
                  currentPoint.y, 
                  cornerEnd.x, 
                  cornerEnd.y
                );
              } else {
                // Radius too small, draw straight line
                canvasContext.lineTo(currentPoint.x, currentPoint.y);
              }
            } else {
              // Invalid lengths, draw straight line
              canvasContext.lineTo(currentPoint.x, currentPoint.y);
            }
          } else {
            // This is the final point or no next point - draw straight line
            canvasContext.lineTo(currentPoint.x, currentPoint.y);
          }
        }
        
        canvasContext.stroke();

        // Draw connection points to show which points are connected
        // Draw start connection point
        canvasContext.fillStyle = '#3b82f6'; // blue-500
        canvasContext.strokeStyle = '#ffffff';
        canvasContext.lineWidth = 2;
        canvasContext.beginPath();
        canvasContext.arc(startPoint.x, startPoint.y, 4, 0, 2 * Math.PI);
        canvasContext.fill();
        canvasContext.stroke();
        
        // Draw end connection point
        canvasContext.fillStyle = '#3b82f6'; // blue-500
        canvasContext.strokeStyle = '#ffffff';
        canvasContext.lineWidth = 2;
        canvasContext.beginPath();
        canvasContext.arc(endPoint.x, endPoint.y, 4, 0, 2 * Math.PI);
        canvasContext.fill();
        canvasContext.stroke();

        // Draw connection label if exists
        if (connection.name) {
          // Place label at the midpoint of the orthogonal path
          let labelX: number, labelY: number;
          
          if (orthogonalPoints.length > 0) {
            // Find the middle segment of the orthogonal path
            const allPoints = [startPoint, ...orthogonalPoints, endPoint];
            const midIndex = Math.floor(allPoints.length / 2);
            const midPoint1 = allPoints[midIndex - 1] || startPoint;
            const midPoint2 = allPoints[midIndex] || endPoint;
            
            labelX = (midPoint1.x + midPoint2.x) / 2;
            labelY = (midPoint1.y + midPoint2.y) / 2 - 10;
          } else {
            // Fallback to simple midpoint
            labelX = (startPoint.x + endPoint.x) / 2;
            labelY = (startPoint.y + endPoint.y) / 2 - 10;
          }
          
          canvasContext.fillStyle = '#374151'; // gray-700
          canvasContext.font = '11px system-ui, -apple-system, sans-serif';
          canvasContext.textAlign = 'center';
          canvasContext.textBaseline = 'middle';
          
          // Draw background for label
          const textWidth = canvasContext.measureText(connection.name).width;
          canvasContext.fillStyle = 'rgba(255, 255, 255, 0.9)';
          canvasContext.fillRect(labelX - textWidth/2 - 4, labelY - 8, textWidth + 8, 16);
          
          // Draw text
          canvasContext.fillStyle = '#374151';
          canvasContext.fillText(connection.name, labelX, labelY);
        }
      });
    }, [getConnectionPoint, drawArrowHead, calculateOrthogonalPath]);

    // Function to redraw canvas with current statuses
    const redrawCanvas = useCallback(() => {
      const canvasContext = canvasContextRef.current;
      const canvas = canvasRef.current;
      
      if (!canvasContext || !canvas) return;

      // Reset canvas
      canvasContext.clearRect(0, 0, canvas.width, canvas.height);
      canvasContext.fillStyle = '#f9fafb'; // bg-gray-50
      canvasContext.fillRect(0, 0, canvas.width, canvas.height);

      // Draw connections first (so they appear behind status nodes)
      drawConnections();

      // Draw each status
      statusesRef.current.forEach(status => {
        const isSelected = selectedStatusRef.current?.id === status.id;
        const isBeingDragged = dragStateRef.current.isDragging && 
                               dragStateRef.current.draggedStatus?.id === status.id;
        const shouldShowConnectionPoints = isSelected || isBeingDragged;
        
        drawStatusNode(status.x, status.y, status.name, status.color, shouldShowConnectionPoints, isBeingDragged);
      });
    }, [drawConnections]);

    // Function to draw workflow statuses on canvas
    const drawWorkflowStatuses = (statuses: WorkflowStatusDto[]) => {
      const canvasContext = canvasContextRef.current;
      const canvas = canvasRef.current;
      
      if (!canvasContext || !canvas || !statuses?.length) return;

      const nodeWidth = 120;
      const nodeHeight = 40;
      const margin = Math.max(nodeWidth / 2, nodeHeight / 2);
      
      // Separate statuses with and without coordinates
      const statusesWithCoords: (WorkflowStatusDto & { x: number; y: number })[] = [];
      const statusesWithoutCoords: WorkflowStatusDto[] = [];
      
      statuses.forEach(status => {
        if (status.coordinates) {
          const [x, y] = status.coordinates.split('|').map(coord => parseInt(coord, 10));
          
          // Ensure existing coordinates are within canvas bounds
          const constrainedX = Math.max(margin, Math.min(canvas.width - margin, x));
          const constrainedY = Math.max(margin, Math.min(canvas.height - margin, y));
          
          statusesWithCoords.push({ ...status, x: constrainedX, y: constrainedY });
        } else {
          statusesWithoutCoords.push(status);
        }
      });

      // Auto-position statuses without coordinates
      const autoPositionedStatuses: (WorkflowStatusDto & { x: number; y: number })[] = [];
      
      if (statusesWithoutCoords.length > 0) {
        const availableWidth = canvas.width - (2 * margin);
        const minSpacing = nodeWidth + 30; // Minimum spacing between nodes
        const maxSpacing = 200; // Maximum spacing between nodes
        
        // Calculate optimal spacing
        let spacing: number;
        if (statusesWithoutCoords.length === 1) {
          spacing = 0; // Single item goes to center
        } else {
          spacing = Math.min(maxSpacing, Math.max(minSpacing, availableWidth / (statusesWithoutCoords.length - 1)));
        }
        
        // Calculate total width needed and start position
        const totalWidth = statusesWithoutCoords.length > 1 ? (statusesWithoutCoords.length - 1) * spacing : 0;
        const startX = margin + (availableWidth - totalWidth) / 2;
        
        // Position each status without coordinates
        statusesWithoutCoords.forEach((status, index) => {
          const x = statusesWithoutCoords.length === 1 ? canvas.width / 2 : startX + (index * spacing);
          const y = canvas.height / 2; // Center vertically in canvas
          
          autoPositionedStatuses.push({ ...status, x, y });
        });
      }

      // Combine positioned statuses
      const statusesWithPositions = [...statusesWithCoords, ...autoPositionedStatuses];

      // Store statuses for drag and drop
      statusesRef.current = statusesWithPositions;

      // Extract and store all connections from statuses
      const allConnections: WorkflowStatusConnectDto[] = [];
      statuses.forEach(status => {
        // Add connections where this status is the start
        if (status.startWorkflowStatusConnects) {
          allConnections.push(...status.startWorkflowStatusConnects);
        }
        // Add connections where this status is the end (if not already added)
        if (status.endWorkflowStatusConnects) {
          status.endWorkflowStatusConnects.forEach(endConnection => {
            // Check if this connection is not already added from the start side
            const existingConnection = allConnections.find(conn => conn.id === endConnection.id);
            if (!existingConnection) {
              allConnections.push(endConnection);
            }
          });
        }
      });
      
      // Store connections
      connectionsRef.current = allConnections;
      
      console.log('Workflow connections loaded:', allConnections.length, allConnections);

      // Draw statuses and connections
      redrawCanvas();
    };

    // Function to draw a single status node
    const drawStatusNode = (
      x: number, 
      y: number, 
      name: string, 
      color: string, 
      showConnectionPoints: boolean = false,
      isBeingDragged: boolean = false
    ) => {
      const canvasContext = canvasContextRef.current;
      if (!canvasContext) return;

      const nodeWidth = 120;
      const nodeHeight = 40;
      const cornerRadius = 6;

      // Helper function to convert hex color to lighter shade
      const lightenColor = (color: string, amount: number = 0.8): string => {
        if (!color || color === '#ffffff' || !color.startsWith('#')) {
          return '#f3f4f6'; // Default light gray
        }
        
        const hex = color.replace('#', '');
        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);
        
        const lightR = Math.round(r + (255 - r) * amount);
        const lightG = Math.round(g + (255 - g) * amount);
        const lightB = Math.round(b + (255 - b) * amount);
        
        return `#${lightR.toString(16).padStart(2, '0')}${lightG.toString(16).padStart(2, '0')}${lightB.toString(16).padStart(2, '0')}`;
      };

      const statusColor = color || '#6b7280'; // Default gray if no color
      const lightStatusColor = lightenColor(statusColor, isBeingDragged ? 0.5 : 0.7); // Darker when dragging

      // Draw shadow effect for dragging or active state
      if (isBeingDragged || showConnectionPoints) {
        canvasContext.fillStyle = 'rgba(0, 0, 0, 0.2)';
        canvasContext.beginPath();
        canvasContext.roundRect(x - nodeWidth/2 + 3, y - nodeHeight/2 + 3, nodeWidth, nodeHeight, cornerRadius);
        canvasContext.fill();
      }

      // Draw background rectangle with rounded corners
      canvasContext.fillStyle = lightStatusColor; // Light version of status color
      canvasContext.strokeStyle = statusColor; // Status color for border
      canvasContext.lineWidth = showConnectionPoints ? 2 : 1; // Thicker border when active
      
      canvasContext.beginPath();
      canvasContext.roundRect(x - nodeWidth/2, y - nodeHeight/2, nodeWidth, nodeHeight, cornerRadius);
      canvasContext.fill();
      canvasContext.stroke();

      // Draw 8 connection points around the edges (only when showConnectionPoints is true)
      if (showConnectionPoints) {
        const pointRadius = 4; // Slightly larger when shown
        const pointColor = statusColor;
        
        canvasContext.fillStyle = pointColor;
        canvasContext.strokeStyle = '#ffffff';
        canvasContext.lineWidth = 1;
        
        // Top edge - 2 points
        const topY = y - nodeHeight/2;
        const topX1 = x - nodeWidth/4;
        const topX2 = x + nodeWidth/4;
        
        canvasContext.beginPath();
        canvasContext.arc(topX1, topY, pointRadius, 0, 2 * Math.PI);
        canvasContext.fill();
        canvasContext.stroke();
        
        canvasContext.beginPath();
        canvasContext.arc(topX2, topY, pointRadius, 0, 2 * Math.PI);
        canvasContext.fill();
        canvasContext.stroke();

        // Bottom edge - 2 points
        const bottomY = y + nodeHeight/2;
        const bottomX1 = x - nodeWidth/4;
        const bottomX2 = x + nodeWidth/4;
        
        canvasContext.beginPath();
        canvasContext.arc(bottomX1, bottomY, pointRadius, 0, 2 * Math.PI);
        canvasContext.fill();
        canvasContext.stroke();
        
        canvasContext.beginPath();
        canvasContext.arc(bottomX2, bottomY, pointRadius, 0, 2 * Math.PI);
        canvasContext.fill();
        canvasContext.stroke();

        // Left edge - 2 points
        const leftX = x - nodeWidth/2;
        const leftY1 = y - nodeHeight/4;
        const leftY2 = y + nodeHeight/4;
        
        canvasContext.beginPath();
        canvasContext.arc(leftX, leftY1, pointRadius, 0, 2 * Math.PI);
        canvasContext.fill();
        canvasContext.stroke();
        
        canvasContext.beginPath();
        canvasContext.arc(leftX, leftY2, pointRadius, 0, 2 * Math.PI);
        canvasContext.fill();
        canvasContext.stroke();

        // Right edge - 2 points
        const rightX = x + nodeWidth/2;
        const rightY1 = y - nodeHeight/4;
        const rightY2 = y + nodeHeight/4;
        
        canvasContext.beginPath();
        canvasContext.arc(rightX, rightY1, pointRadius, 0, 2 * Math.PI);
        canvasContext.fill();
        canvasContext.stroke();
        
        canvasContext.beginPath();
        canvasContext.arc(rightX, rightY2, pointRadius, 0, 2 * Math.PI);
        canvasContext.fill();
        canvasContext.stroke();
      }

      // Draw text
      canvasContext.fillStyle = '#374151'; // gray-700
      canvasContext.font = '12px system-ui, -apple-system, sans-serif';
      canvasContext.textAlign = 'center';
      canvasContext.textBaseline = 'middle';
      
      // Handle long text
      const maxWidth = nodeWidth - 16;
      let displayText = name;
      const textWidth = canvasContext.measureText(displayText).width;
      
      if (textWidth > maxWidth) {
        // Truncate text if too long
        while (canvasContext.measureText(displayText + '...').width > maxWidth && displayText.length > 0) {
          displayText = displayText.slice(0, -1);
        }
        displayText += '...';
      }
      
      canvasContext.fillText(displayText, x, y);
    };

    // Function to clear canvas
    const clearCanvas = () => {
      const canvasContext = canvasContextRef.current;
      const canvas = canvasRef.current;
      
      if (!canvasContext || !canvas) return;

      canvasContext.clearRect(0, 0, canvas.width, canvas.height);
      canvasContext.fillStyle = '#f9fafb'; // bg-gray-50
      canvasContext.fillRect(0, 0, canvas.width, canvas.height);
    };

    // Expose methods through ref
    useImperativeHandle(ref, () => ({
      drawWorkflowStatuses,
      clearCanvas,
    }), []);

    return (
      <canvas
        ref={canvasRef}
        className={className}
        style={style}
      />
    );
  }
);

WorkflowCanvas.displayName = 'WorkflowCanvas';

export default WorkflowCanvas;