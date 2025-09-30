"use client";

import { useState, useEffect } from "react";
import { GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/app/shared-ui/components/ui/dialog";
import { WorkflowStatusDto } from "@/auto/task-service";

interface ReorderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaveOrder: (orderedIds: number[]) => void;
  workflowStatuses: WorkflowStatusDto[];
}

export default function ReorderDialog({
  open,
  onOpenChange,
  onSaveOrder,
  workflowStatuses = [],
  isLoading = false,
}: ReorderDialogProps & { isLoading?: boolean }) {
  const [orderedStatuses, setOrderedStatuses] = useState<WorkflowStatusDto[]>([]);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Initialize ordered statuses when dialog opens
  useEffect(() => {
    if (open && workflowStatuses.length > 0) {
      setOrderedStatuses([...workflowStatuses]);
    }
  }, [open, workflowStatuses]);

  // Handle drag start
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', '');
  };

  // Handle drag over
  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverIndex(index);
  };

  // Handle drag leave
  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  // Handle drop
  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    const newStatuses = [...orderedStatuses];
    const draggedItem = newStatuses[draggedIndex];
    
    // Remove dragged item
    newStatuses.splice(draggedIndex, 1);
    
    // Insert at new position
    newStatuses.splice(dropIndex, 0, draggedItem);
    
    setOrderedStatuses(newStatuses);
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  // Handle drag end
  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  // Handle save order
  const handleSave = () => {
    const orderedIds = orderedStatuses.map(status => status.id);
    onSaveOrder(orderedIds);
    onOpenChange(false);
  };

  // Handle cancel
  const handleCancel = () => {
    setOrderedStatuses([...workflowStatuses]);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reorder Workflow Statuses</DialogTitle>
        </DialogHeader>
        
        <div className="py-4">
          <p className="text-sm text-gray-600 mb-4">
            Drag and drop to change the order of workflow statuses.
          </p>
          
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {orderedStatuses.map((status, index) => (
              <div
                key={status.id}
                draggable
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, index)}
                onDragEnd={handleDragEnd}
                className={`flex items-center gap-3 p-3 rounded-lg border transition-all cursor-move ${
                  draggedIndex === index 
                    ? 'bg-blue-50 border-blue-300 opacity-50' 
                    : dragOverIndex === index
                    ? 'bg-blue-50 border-blue-300 border-dashed'
                    : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                }`}
              >
                {/* Drag handle */}
                <GripVertical className="h-4 w-4 text-gray-400" />
                
                {/* Status info */}
                <div className="flex items-center gap-2 flex-1">
                  <div
                    className="w-3 h-3 rounded"
                    style={{ backgroundColor: status.color || '#6b7280' }}
                  />
                  <span className="text-sm font-medium">{status.name}</span>
                </div>
                
                {/* Order number */}
                <div className="text-xs text-gray-500 w-6 text-center font-medium">
                  {index + 1}
                </div>
              </div>
            ))}
          </div>
          
          {orderedStatuses.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <p>No workflow statuses to reorder</p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleCancel} disabled={isLoading}>
            Cancel
          </Button>
          <Button 
            onClick={handleSave}
            disabled={orderedStatuses.length === 0 || isLoading}
          >
            {isLoading ? (
              <span className="flex items-center gap-2"><span className="h-4 w-4 animate-spin rounded-full border-2 border-blue-600 border-t-transparent"></span>Saving...</span>
            ) : (
              "Save Order"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}