"use client";

import React from 'react';
import { Handle } from '@xyflow/react';
import { WorkflowStatusDto } from '@/auto/task-service';
import { HandleConfig } from './workflowConstants';

interface StatusNodeProps {
  data: {
    status: WorkflowStatusDto;
    handleConfigs: HandleConfig[];
  };
}

export default function StatusNode({ data }: StatusNodeProps) {
  const { status, handleConfigs } = data;
  
  return (
    <div className="shadow rounded-lg bg-white border border-1 overflow-hidden min-w-[180px]" style={{
        borderColor: (status.color ? `${status.color}30` : '#6366f133'),
    }}>
      {/* Connection handles - positioned at the edges */}
      {handleConfigs.map((config) => (
        <Handle
          key={config.id}
          type={config.type}
          position={config.position}
          id={config.id}
          style={{
            ...config.style,
            backgroundColor: (status.color ? `${status.color}50` : '#6366f133'),
          }}
          className="!w-2 !h-2 !border-0"
        />
      ))}
      
      {/* Node Title - with status color background */}
      <div 
        className="px-4 py-2 text-center font-medium"
        style={{ color: status.color || '#6366f1' , backgroundColor: (status.color ? `${status.color}30` : '#6366f133') }}
      >
        {status.name}
      </div>
      
      {/* Node Body - with status information */}
      <div className="p-3 bg-white"
        style={{ backgroundColor: (status.color ? `${status.color}09` : '#6366f133') }}
      >
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="text-gray-500">Order:</span>
            <span className="font-medium">{status.order}</span>
          </div>
          
          <div className="flex justify-between items-center text-xs">
            <span className="text-gray-500">ID:</span>
            <span className="font-mono text-gray-600">{status.id}</span>
          </div>
          
          {status.baseStatus && (
            <div className="text-xs">
              <span className="text-gray-500">Base Status:</span>
              <div className="mt-1 text-gray-700">
                {status.baseStatus.name}
              </div>
            </div>
          )}
          
          {status.coordinates && (
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-500">Position:</span>
              <span className="font-mono text-gray-600 text-[10px]">
                {status.coordinates}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}