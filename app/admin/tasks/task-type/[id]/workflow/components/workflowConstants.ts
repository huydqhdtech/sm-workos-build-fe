import { Position } from '@xyflow/react';
import { WorkflowStatusDto } from '@/auto/task-service';

// Handle configuration interface
export interface HandleConfig {
  type: 'source' | 'target';
  position: Position;
  id: string;
  style: React.CSSProperties;
  pointIndex: number;
}

// Connection points for workflow status nodes
// Rectangle: width 80, height 56, padding 8
export const rectW = 80, rectH = 56, pad = 8;

// Connection points mapping (1-based indexing, clockwise from top-left)
// These coordinates match the visual representation in AddTransitionDialog
export const connectionPoints = [
  { value: '1', x: rectW * 1/4 + pad, y: pad }, // top-left
  { value: '2', x: rectW * 3/4 + pad, y: pad }, // top-right
  { value: '3', x: rectW + pad, y: rectH * 1/4 + pad }, // right-top
  { value: '4', x: rectW + pad, y: rectH * 3/4 + pad }, // right-bottom
  { value: '5', x: rectW * 3/4 + pad, y: rectH + pad }, // bottom-right
  { value: '6', x: rectW * 1/4 + pad, y: rectH + pad }, // bottom-left
  { value: '7', x: pad, y: rectH * 3/4 + pad }, // left-bottom
  { value: '8', x: pad, y: rectH * 1/4 + pad }, // left-top
];

// Connection points mapping for ReactFlow handle positioning
// Points 1-8 correspond to array indices 0-7
const connectionPointsMapping = [
  { position: Position.Top, offsetPercent: 25 },    // Point 1: top-left
  { position: Position.Top, offsetPercent: 75 },    // Point 2: top-right
  { position: Position.Right, offsetPercent: 25 },  // Point 3: right-top
  { position: Position.Right, offsetPercent: 75 },  // Point 4: right-bottom
  { position: Position.Bottom, offsetPercent: 75 }, // Point 5: bottom-right
  { position: Position.Bottom, offsetPercent: 25 }, // Point 6: bottom-left
  { position: Position.Left, offsetPercent: 75 },   // Point 7: left-bottom
  { position: Position.Left, offsetPercent: 25 },   // Point 8: left-top
];

// Helper function to calculate handle configurations for a status node
export const calculateHandleConfigs = (status: WorkflowStatusDto): HandleConfig[] => {
  return Array.from({ length: 8 }, (_, i) => {
    // Point numbers are 1-based in the dialog, but our array is 0-based
    const pointId = (i + 1).toString();
    
    // Check if this point is used as a start point (source) or end point (target)
    const isStartPoint = status.startWorkflowStatusConnects?.some(c => c.pointStart.toString() === pointId);
    const isEndPoint = status.endWorkflowStatusConnects?.some(c => c.pointEnd.toString() === pointId);
    const isConnected = isStartPoint || isEndPoint;
    
    // Determine actual type based on connection usage
    let actualType: 'source' | 'target' | null = null;
    if (isStartPoint) {
      actualType = 'source';
    } else if (isEndPoint) {
      actualType = 'target';
    }

    const { position, offsetPercent } = connectionPointsMapping[i];
    const positionName = position.toLowerCase();
    
    // Default type for positioning consistency when not connected
    const defaultType = 'source'; // Can be either since we're positioning based on actual usage
    
    // Use actual type if connected, otherwise use default type for consistent positioning
    const type = actualType || defaultType;
    
    // Style based on position and offset percentage
    let style: React.CSSProperties = { display: isConnected ? 'block' : 'none' };
    if (position === Position.Top || position === Position.Bottom) {
      style = { ...style, left: `${offsetPercent}%` };
    } else {
      style = { ...style, top: `${offsetPercent}%` };
    }
    
    return {
      type,
      position,
      id: `${status.id}-${pointId}-${positionName}-${type}`,
      style,
      pointIndex: i + 1 // Use 1-based indexing to match dialog
    };
  });
};

// Helper function to check if a connection point is already used
export const isConnectionPointUsed = (
  statusId: string, 
  pointValue: string, 
  usedConnectionPoints: { [statusId: string]: string[] }
): boolean => {
  const usedPoints = usedConnectionPoints[statusId]?.map(m => m.toString()) || [];
  return usedPoints.includes(pointValue.toString());
};