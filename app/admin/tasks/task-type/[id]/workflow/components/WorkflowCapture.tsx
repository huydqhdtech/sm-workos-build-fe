"use client";

import React, { useCallback, useRef, useMemo, useEffect } from 'react';
import {
  Background,
  ReactFlow,
  useNodesState,
  useEdgesState,
  Controls,
  reconnectEdge,
  addEdge,
  Connection,
  Edge,
  Node,
  Position,
} from '@xyflow/react';
import { WorkflowStatusDto } from '@/auto/task-service';
import StatusNode from './StatusNode';
import { calculateHandleConfigs, HandleConfig } from './workflowConstants';
import '@xyflow/react/dist/style.css';


const nodeTypes = {
  statusNode: StatusNode,
};

interface WorkflowCaptureProps {
  isLoading?: boolean;
  className?: string;
  workflowStatuses?: WorkflowStatusDto[];
  onStatusPositionChange?: (status: WorkflowStatusDto, position: { x: number; y: number }) => void;
  onStatusClick?: (status: WorkflowStatusDto) => void;
}

export default function WorkflowCapture({ 
  isLoading = false, 
  className, 
  workflowStatuses = [], 
  onStatusPositionChange,
  onStatusClick 
}: WorkflowCaptureProps) {

 
  // Helper function to auto-arrange nodes without coordinates
  const getAutoPosition = (index: number): { x: number; y: number } => {
    // Arrange in a horizontal line
    const startX = 100; // Starting X position
    const y = 300; // Fixed Y position (horizontal line)
    const spacing = 250; // Space between nodes
    
    return {
      x: startX + (index * spacing),
      y: y,
    };
  };

  // Convert WorkflowStatusDto to ReactFlow Node
  const convertStatusesToNodes = (statuses: WorkflowStatusDto[]): Node[] => {
    const withCoordinates = statuses.filter(status => status.coordinates);
    const withoutCoordinates = statuses.filter(status => !status.coordinates);
    
    const nodes: Node[] = [];
    
    // Add nodes with existing coordinates
    withCoordinates.forEach(status => {
      const [x, y] = status.coordinates!.split('|').map(Number);
      const handleConfigs = calculateHandleConfigs(status);
      nodes.push({
        id: status.id.toString(),
        type: 'statusNode',
        position: { x, y },
        data: { status, handleConfigs },
      });
    });
    
    // Add nodes without coordinates with auto-positioning
    withoutCoordinates.forEach((status, index) => {
      const position = getAutoPosition(index);
      const handleConfigs = calculateHandleConfigs(status);
      nodes.push({
        id: status.id.toString(),
        type: 'statusNode',
        position,
        data: { status, handleConfigs },
      });

      if (onStatusPositionChange) {
        onStatusPositionChange(status, position);
      }
    });
    
    return nodes;
  };

  // Convert connections to ReactFlow Edges
  const convertConnectionsToEdges = (statuses: WorkflowStatusDto[]): Edge[] => {
    const edges: Edge[] = [];
    
    // Create a map of status ID to status for quick lookup
    const statusMap = new Map<string, WorkflowStatusDto>();
    statuses.forEach(status => {
      statusMap.set(status.id.toString(), status);
    });
    
    statuses.forEach(status => {
      // Calculate handle configs for this status to get correct handle IDs
      const sourceHandleConfigs = calculateHandleConfigs(status);
      
      // Process start connections (where this status is the source)
      status.startWorkflowStatusConnects?.forEach(connection => {
        const targetStatus = statusMap.get(connection.endWorkflowStatusId.toString());
        if (!targetStatus) return;
        
        // Calculate handle configs for target status
        const targetHandleConfigs = calculateHandleConfigs(targetStatus);
        
        // Find the source handle configuration
        const sourceHandle = sourceHandleConfigs.find(config => 
          config.pointIndex.toString() === connection.pointStart.toString() && 
          config.type === 'source'
        );
        
        // Find the target handle configuration  
        const targetHandle = targetHandleConfigs.find(config => 
          config.pointIndex.toString() === connection.pointEnd.toString() && 
          config.type === 'target'
        );
        
        if (sourceHandle && targetHandle) {
          const edge: Edge = {
            id: `${status.id}-${targetStatus.id}-${connection.pointStart}-${connection.pointEnd}`,
            source: status.id.toString(),
            target: targetStatus.id.toString(),
            label: connection.name || '',
            sourceHandle: sourceHandle.id,
            targetHandle: targetHandle.id,
            type: 'step',
            style: { stroke: status.color || '#6366f1', strokeWidth: 2 },
            animated: !connection.isBidirectional || undefined,
            markerEnd: connection.isBidirectional ? undefined : { type: 'arrowclosed', width: 8, height: 8, color: status.color || '#6366f1' }
          };
          
          edges.push(edge);
        }
      });
    });
    
    return edges;
  };

  const edgeReconnectSuccessful = useRef(true);
  
  // Convert workflow statuses to nodes and edges
  const initialNodes = useMemo(() => convertStatusesToNodes(workflowStatuses), [workflowStatuses]);
  const initialEdges = useMemo(() => convertConnectionsToEdges(workflowStatuses), [workflowStatuses]);
  
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  
  // Update nodes and edges when workflowStatuses changes
  useEffect(() => {
    const newNodes = convertStatusesToNodes(workflowStatuses);
    const newEdges = convertConnectionsToEdges(workflowStatuses);
    setNodes(newNodes);
    setEdges(newEdges);
  }, [workflowStatuses]);

  // Handle node position changes
  const handleNodesChange = useCallback((changes: any[]) => {
    // Apply the changes to nodes first
    onNodesChange(changes);

    // Filter for position changes that are dragging=false (drag ended)
    const positionChanges = changes.filter(change => 
      change.type === 'position' && 
      change.position && 
      change.dragging === false // Only emit when drag ends
    );

    // Emit position change events
    positionChanges.forEach(change => {
      if (onStatusPositionChange && change.position) {
        // Find the status associated with this node
        const status = workflowStatuses.find(s => s.id.toString() === change.id);
        if (status) {
          console.log('Emitting position change for status:', status.name, change.position);
          onStatusPositionChange(status, change.position);
        }
      }
    });
  }, [onNodesChange, onStatusPositionChange, workflowStatuses]);
  const onConnect = useCallback(
    (params: Connection) => setEdges((els) => addEdge(params, els)),
    [setEdges],
  );
 
  const onReconnectStart = useCallback(() => {
    edgeReconnectSuccessful.current = false;
  }, []);
 
  const onReconnect = useCallback((oldEdge: Edge, newConnection: Connection) => {
    edgeReconnectSuccessful.current = true;
    setEdges((els) => reconnectEdge(oldEdge, newConnection, els));
  }, [setEdges]);
 
  const onReconnectEnd = useCallback((_: MouseEvent | TouchEvent, edge: Edge) => {
    if (!edgeReconnectSuccessful.current) {
      setEdges((eds) => eds.filter((e) => e.id !== edge.id));
    }
 
    edgeReconnectSuccessful.current = true;
  }, [setEdges]);

  // Handle node click
  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    if (onStatusClick && node.data?.status) {
      const status = node.data.status as WorkflowStatusDto;
      onStatusClick(status);
    }
  }, [onStatusClick]);
 
  if (isLoading) {
    return (
      <div className={`flex items-center justify-center w-full h-full ${className || ''}`}>
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className={`w-full h-full ${className || ''}`}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        snapToGrid
        onReconnect={onReconnect}
        onReconnectStart={onReconnectStart}
        onReconnectEnd={onReconnectEnd}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        fitView
        attributionPosition="top-right"
      >
        <Controls />
        <Background />
      </ReactFlow>
    </div>
  );
}