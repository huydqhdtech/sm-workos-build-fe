"use client";

import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Workflow, Settings, Columns3, ArrowRightLeft, ArrowUpDown, Edit, Trash2, ArrowRight } from "lucide-react";
import { useMemo, useState, useEffect, useRef } from "react";
import useTaskTypeDetail from "../../hooks/useTaskTypeDetail";
import useGetWorkflowStatuses from "../hooks/useGetWorkflowStatuses";
import useReorderStatus from "./hooks/useReorderStatus";
import StatusDialog from "./components/StatusDialog";
import TransitionDialog from "./components/TransitionDialog";
import ReorderDialog from "./components/ReorderDialog";
import { WorkflowStatusConnectDto, WorkflowStatusDto } from "@/auto/task-service";
import WorkflowCapture from "./components/WorkflowCapture";
import useUpdateStatusPosition from "./hooks/useUpdateStatusPosition";

export default function WorkflowPage() {
  const params = useParams();
  const router = useRouter();

  const taskTypeId = useMemo(() => {
    return params.id ? parseInt(params.id as string, 10) : 0;
  }, [params.id]);

  const filterParams = useMemo(() => ({
    page: 1,
    limit: 10,
    taskTypeId: taskTypeId
  }), [taskTypeId]);

  const { data: taskTypeDetail, isLoading } = useTaskTypeDetail(filterParams);

  const { data: workflowStatuses, isLoading: isWorkflowStatusesLoading } = useGetWorkflowStatuses(taskTypeId);

  const { mutate: reorderStatus, isPending: isReorderPending } = useReorderStatus();
  const { mutate: updateStatusPosition } = useUpdateStatusPosition();

  const [showStatusDialog, setShowStatusDialog] = useState(false);
  const [showTransitionDialog, setShowTransitionDialog] = useState(false);
  const [showReorderDialog, setShowReorderDialog] = useState(false);
  const [editingStatus, setEditingStatus] = useState<WorkflowStatusDto | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<WorkflowStatusDto | null>(null);
  const [editingConnection, setEditingConnection] = useState<WorkflowStatusConnectDto | null>(null);

  // Handle opening dialog for new status
  const handleAddStatus = () => {
    setEditingStatus(null);
    setShowStatusDialog(true);
  };

  // Handle opening dialog for editing status
  const handleEditStatus = (status: WorkflowStatusDto) => {
    setEditingStatus(status);
    setShowStatusDialog(true);
  };

  // Handle opening dialog for new transition
  const handleAddTransition = () => {
    setEditingConnection(null);
    setShowTransitionDialog(true);
  };

  // Handle opening dialog for editing transition
  const handleEditTransition = (connection: WorkflowStatusConnectDto) => {
    setEditingConnection(connection);
    setShowTransitionDialog(true);
  };

  // Handle opening reorder dialog
  const handleReorder = () => {
    setShowReorderDialog(true);
  };

  // Handle dialog close
  const handleDialogClose = (open: boolean) => {
    if (!open) {
      setEditingStatus(null);
    }
    setShowStatusDialog(open);
  };

  // Handle transition dialog close
  const handleTransitionDialogClose = (open: boolean) => {
    if (!open) {
      setEditingConnection(null);
    }
    setShowTransitionDialog(open);
  };

  // Handle reorder dialog close
  const handleReorderDialogClose = (open: boolean) => {
    setShowReorderDialog(open);
  };

  // Helper function to get used connection points for each status
  const getUsedConnectionPoints = () => {
    if (!workflowStatuses) return {};
    
    const usedPoints: { [statusId: string]: string[] } = {};
    
    workflowStatuses.forEach(status => {
      const statusId = status.id.toString();
      usedPoints[statusId] = [];
      
      // Check start connections (where this status is the source)
      if (status.startWorkflowStatusConnects) {
        status.startWorkflowStatusConnects.forEach(connection => {
          if (connection.pointStart) {
            usedPoints[statusId].push(connection.pointStart);
          }
        });
      }
      
      // Check end connections (where this status is the target)  
      if (status.endWorkflowStatusConnects) {
        status.endWorkflowStatusConnects.forEach(connection => {
          if (connection.pointEnd) {
            usedPoints[statusId].push(connection.pointEnd);
          }
        });
      }
    });
    
    return usedPoints;
  };

  // Handle adding transition
  const handleTransitionAdd = (transition: any) => {
    // TODO: Implement API call to add transition
    console.log('Adding transition:', transition);
    setShowTransitionDialog(false);
  };

  // Handle saving reorder
  const handleSaveOrder = (orderedIds: number[]) => {
    reorderStatus({
      idOrders: orderedIds as unknown as string[],
    });
  };

  // Handle status position change
  const handleStatusPositionChange = (status: WorkflowStatusDto, position: { x: number; y: number }) => {
    // Silently update position on backend
    updateStatusPosition({
      id: status.id,
      x: position.x,
      y: position.y
    });
  }

  // Handle status click
  const handleStatusClick = (status: WorkflowStatusDto) => {
    setSelectedStatus(status);
    console.log('Selected status:', status);
  };

  const handleGoBack = () => {
    router.push("/admin/tasks/task-type/" + taskTypeId);
  };

  return (
    <div className="h-screen bg-white flex flex-col">
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 p-2 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={handleGoBack}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <div className="flex items-center gap-3">
              <Workflow className="h-5 w-5 text-blue-600" />
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-600 border-t-transparent"></div>
                  <span className="text-lg font-medium text-gray-800">Loading...</span>
                </div>
              ) : (
                <span className="text-lg font-medium text-gray-800">
                  Workflow for {taskTypeDetail?.name || 'Task Type'}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              className="text-gray-700 border-gray-300"
              onClick={handleAddStatus}
              disabled={isLoading}
            >
              <Columns3 className="h-4 w-4 mr-2" />
              Add Status
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-gray-700 border-gray-300"
              onClick={handleAddTransition}
              disabled={isLoading}
            >
              <ArrowRightLeft className="h-4 w-4 mr-2" />
              Add Transition
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-gray-700 border-gray-300"
              onClick={handleReorder}
              disabled={isLoading || !workflowStatuses || workflowStatuses.length === 0}
            >
              <ArrowUpDown className="h-4 w-4 mr-2" />
              Reorder
            </Button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex flex-1">
          {/* Top - Workflow capture */}
          <div className="flex-1 relative overflow-hidden border-b border-gray-200">
            <WorkflowCapture 
              isLoading={isWorkflowStatusesLoading}
              workflowStatuses={workflowStatuses}
              onStatusPositionChange={handleStatusPositionChange}
              onStatusClick={handleStatusClick}
            />
          </div>
          {/* Right - Details and editing */}
          <div className="relative overflow-hidden border-l border-gray-200 w-[400px] bg-gray-50">
            {selectedStatus ? (
              // Show selected status details
              <div className="h-full flex flex-col">
                <div className="p-4 border-b border-gray-200 bg-white">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900">Status Details</h3>
                    <Button
                      onClick={() => setSelectedStatus(null)}
                      variant="ghost"
                      size="sm"
                      className="text-gray-600 hover:text-gray-900"
                    >
                      <ArrowLeft className="h-4 w-4 mr-1" />
                      Back to List
                    </Button>
                  </div>
                </div>
                <div className="flex-1 p-4 space-y-4 overflow-y-auto">
                  {/* Status Information */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-4 h-4 rounded-full flex-shrink-0"
                        style={{ backgroundColor: selectedStatus.color || '#6366f1' }}
                      ></div>
                      <div>
                        <h4 className="font-semibold text-gray-900">{selectedStatus.name}</h4>
                        <p className="text-sm text-gray-500">Order: #{selectedStatus.order}</p>
                      </div>
                    </div>
                  </div>

                  {/* Start Connections */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h5 className="font-medium text-gray-900">Outgoing Connections</h5>
                      <span className="text-xs text-gray-500">
                        {selectedStatus.startWorkflowStatusConnects?.length || 0} connections
                      </span>
                    </div>
                    
                    {selectedStatus.startWorkflowStatusConnects && selectedStatus.startWorkflowStatusConnects.length > 0 ? (
                      <div className="space-y-2">
                        {selectedStatus.startWorkflowStatusConnects.map((connection) => {
                          // Find target status
                          const targetStatus = workflowStatuses?.find(s => s.id === connection.endWorkflowStatusId);
                          
                          return (
                            <div
                              key={connection.id}
                              className="bg-white border border-gray-200 rounded-lg p-3 hover:border-gray-300 transition-colors"
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-2">
                                    <span className="text-sm font-medium text-gray-900 truncate">
                                      {connection.name || 'Unnamed Connection'}
                                    </span>
                                    {connection.isBidirectional && (
                                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                                        Bidirectional
                                      </span>
                                    )}
                                  </div>
                                  
                                  <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <span className="truncate">{selectedStatus.name}</span>
                                    <ArrowRight className="h-3 w-3 text-gray-400 flex-shrink-0" />
                                    <span className="truncate">
                                      {targetStatus?.name || `Status #${connection.endWorkflowStatusId}`}
                                    </span>
                                  </div>
                                  
                                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                                    <span>From: {connection.pointStart}</span>
                                    <span>To: {connection.pointEnd}</span>
                                  </div>
                                </div>
                                
                                <div className="flex items-center gap-1 ml-3">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0 text-gray-600 hover:text-blue-600 hover:bg-blue-50"
                                    onClick={() => handleEditTransition(connection)}
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0 text-gray-600 hover:text-red-600 hover:bg-red-50"
                                    onClick={() => {
                                      // TODO: Implement delete connection functionality
                                      console.log('Delete connection:', connection);
                                    }}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-6 text-gray-500">
                        <ArrowRightLeft className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                        <p className="text-sm">No outgoing connections</p>
                      </div>
                    )}
                  </div>

                  {/* Incoming Connections */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h5 className="font-medium text-gray-900">Incoming Connections</h5>
                      <span className="text-xs text-gray-500">
                        {selectedStatus.endWorkflowStatusConnects?.length || 0} connections
                      </span>
                    </div>
                    
                    {selectedStatus.endWorkflowStatusConnects && selectedStatus.endWorkflowStatusConnects.length > 0 ? (
                      <div className="space-y-2">
                        {selectedStatus.endWorkflowStatusConnects.map((connection) => {
                          // Find source status
                          const sourceStatus = workflowStatuses?.find(s => s.id === connection.startWorkflowStatusId);
                          
                          return (
                            <div
                              key={connection.id}
                              className="bg-gray-50 border border-gray-200 rounded-lg p-3"
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-2">
                                    <span className="text-sm font-medium text-gray-900 truncate">
                                      {connection.name || 'Unnamed Connection'}
                                    </span>
                                    {connection.isBidirectional && (
                                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                                        Bidirectional
                                      </span>
                                    )}
                                  </div>
                                  
                                  <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <span className="truncate">
                                      {sourceStatus?.name || `Status #${connection.startWorkflowStatusId}`}
                                    </span>
                                    <ArrowRight className="h-3 w-3 text-gray-400 flex-shrink-0" />
                                    <span className="truncate">{selectedStatus.name}</span>
                                  </div>
                                  
                                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                                    <span>From: {connection.pointStart}</span>
                                    <span>To: {connection.pointEnd}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-6 text-gray-500">
                        <ArrowRightLeft className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                        <p className="text-sm">No incoming connections</p>
                      </div>
                    )}
                  </div>
                </div>
                <div className="p-4 border-t border-gray-200 bg-white">
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleEditStatus(selectedStatus)}
                      className="flex-1"
                      variant="outline"
                    >
                      <Settings className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                    <Button
                      onClick={() => {
                        // TODO: Implement delete functionality
                        console.log('Delete status:', selectedStatus);
                      }}
                      variant="destructive"
                      className="flex-1"
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              // Show workflow statuses list
              <div className="h-full flex flex-col">
                <div className="p-4 border-b border-gray-200 bg-white">
                  <h3 className="text-lg font-semibold text-gray-900">Workflow Statuses</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Click on a status in the diagram to view details
                  </p>
                </div>
                <div className="flex-1 overflow-y-auto">
                  {isWorkflowStatusesLoading ? (
                    <div className="flex items-center justify-center h-32">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                    </div>
                  ) : workflowStatuses && workflowStatuses.length > 0 ? (
                    <div className="p-4 space-y-2">
                      {workflowStatuses.map((status) => (
                        <div
                          key={status.id}
                          className="p-3 bg-white border border-gray-200 rounded-lg hover:border-blue-300 cursor-pointer transition-colors"
                          onClick={() => setSelectedStatus(status)}
                        >
                          <div className="flex items-center gap-3">
                            <div 
                              className="w-4 h-4 rounded-full flex-shrink-0"
                              style={{ backgroundColor: status.color || '#6366f1' }}
                            ></div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-gray-900 truncate">{status.name}</h4>
                            </div>
                            <div className="text-xs text-gray-400">
                              #{status.order}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-32 text-gray-500">
                      <div className="text-center">
                        <Workflow className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                        <p>No workflow statuses found</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Status Dialog */}
      <StatusDialog
        open={showStatusDialog}
        onOpenChange={handleDialogClose}
        editingStatus={editingStatus}
        taskTypeId={taskTypeId}
      />

      {/* Add Transition Dialog */}
      <TransitionDialog
        open={showTransitionDialog}
        taskTypeId={taskTypeId}
        onOpenChange={handleTransitionDialogClose}
        onAddTransition={handleTransitionAdd}
        availableStatuses={workflowStatuses || []}
        usedConnectionPoints={getUsedConnectionPoints()}
        editingConnection={editingConnection}
      />

      {/* Reorder Dialog */}
      <ReorderDialog
        open={showReorderDialog}
        onOpenChange={handleReorderDialogClose}
        onSaveOrder={handleSaveOrder}
        workflowStatuses={workflowStatuses || []}
        isLoading={isReorderPending}
      />
    </div>
  );
}
