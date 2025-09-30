import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Search,
  Edit,
  Trash2,
  Loader2,
  GripVertical,
  Plus,
  FolderOpen,
} from "lucide-react";
import { formatDateTime } from "@/utils/formatDateTime";
import { SystemStatusDto } from "@/auto/task-service";
import useDeleteSystemStatus from "../hooks/useDeleteSystemStatus";
import { toast } from "@/hooks/use-toast";
import useUpdateSystemStatus from "../hooks/useUpdateSystemStatus";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import SystemStatusDialog from "./SystemStatusDialog";

interface TableSystemStatusProps {
  systemStatuses: SystemStatusDto[] | undefined;
  isFetching: boolean;
}

export default function TableSystemStatus({
  systemStatuses,
  isFetching,
}: TableSystemStatusProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] =
    useState<SystemStatusDto | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const activeFiltersCount = searchTerm ? 1 : 0;
  const { mutate: deleteSystemStatus, isPending: isDeleting } =
    useDeleteSystemStatus();
  const { mutate: updateSystemStatus, isPending: isUpdating } =
    useUpdateSystemStatus();

  const handleDelete = async () => {
    if (!selectedStatus) return;
    deleteSystemStatus(selectedStatus.id, {
      onSuccess: () => {
        setIsDeleteDialogOpen(false);
        setSelectedStatus(null);
        toast({
          title: "Success",
          description: "Workflow status deleted successfully",
          variant: "default",
        });
      },
      onError: (error) => {
        toast({
          title: "Error",
          description: error.message || "Failed to delete workflow status",
          variant: "destructive",
        });
      },
    });
  };

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination || !systemStatuses) {
      return;
    }

    const items = Array.from(filteredStatuses);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    // Update orders based on new positions
    const updatedItem = {
      ...reorderedItem,
      order: result.destination.index + 1, // 1-based ordering
    };

    updateSystemStatus(
      { 
        data: {
          name: updatedItem.name,
          color: updatedItem.color,
          order: updatedItem.order,
        }, 
        id: updatedItem.id 
      },
      {
        onSuccess: () => {
          toast({
            title: "Success",
            description: "Status order updated successfully",
            variant: "default",
          });
        },
        onError: (error) => {
          toast({
            title: "Error",
            description: error.message || "Failed to update status order",
            variant: "destructive",
          });
        },
      }
    );
  };

  const filteredStatuses = useMemo(() => {
    if (!systemStatuses) return [];
    let filtered = [...systemStatuses];
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter((status) =>
        status.name.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }
    
    // Sort by order field (ascending), then by id as fallback
    filtered.sort((a, b) => {
      const orderA = a.order || 0;
      const orderB = b.order || 0;
      if (orderA !== orderB) {
        return orderA - orderB;
      }
      return a.id - b.id; // Assuming id is a number
    });
    
    return filtered;
  }, [systemStatuses, searchTerm]);
  const clearFilters = () => {
    setSearchTerm("");
  };

  // Show empty state if no statuses (only when not fetching)
  if (!isFetching && systemStatuses && systemStatuses.length === 0) {
    return (
      <>
        <Card>
          <CardContent className="p-12">
            <div className="flex flex-col items-center justify-center text-center space-y-6">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center">
                <FolderOpen className="w-12 h-12 text-gray-400" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-gray-900">No System Statuses Found</h3>
                <p className="text-gray-600 max-w-sm">
                  You haven't created any system statuses yet. Create your first system status to get started with organizing workflow stages for all tasks.
                </p>
              </div>
              <Button 
                onClick={() => setIsCreateDialogOpen(true)}
                variant="outline"
                className="border-gray-300 text-gray-900 bg-white hover:bg-gray-50"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create your first status
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Create Status Dialog */}
        {isCreateDialogOpen && (
          <SystemStatusDialog
            isOpen={isCreateDialogOpen}
            onOpenChange={setIsCreateDialogOpen}
            systemStatus={null}
            existingStatuses={systemStatuses}
          />
        )}
      </>
    );
  }

  return (
    <>
      <Card>
        <CardContent className="p-0 pt-4">
          <DragDropContext onDragEnd={handleDragEnd}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <div className="space-y-1">
                      <div className="font-semibold">Order</div>
                      <div className="text-xs text-muted-foreground font-normal">
                        Drag to reorder
                      </div>
                    </div>
                  </TableHead>
                  <TableHead>
                    <div className="space-y-1">
                      <div className="font-semibold">Name</div>
                      <div className="text-xs text-muted-foreground font-normal">
                        Status name displayed as Kanban column
                      </div>
                    </div>
                  </TableHead>
                  <TableHead>
                    <div className="space-y-1">
                      <div className="font-semibold">Color</div>
                      <div className="text-xs text-muted-foreground font-normal">
                        Visual identifier for the status
                      </div>
                    </div>
                  </TableHead>
                  <TableHead>
                    <div className="space-y-1">
                      <div className="font-semibold">Created</div>
                      <div className="text-xs text-muted-foreground font-normal">
                        When the status was first added
                      </div>
                    </div>
                  </TableHead>
                  <TableHead>
                    <div className="space-y-1">
                      <div className="font-semibold">Updated</div>
                      <div className="text-xs text-muted-foreground font-normal">
                        Last modification date
                      </div>
                    </div>
                  </TableHead>
                  <TableHead className="text-right">
                    <div className="space-y-1">
                      <div className="font-semibold">Actions</div>
                      <div className="text-xs text-muted-foreground font-normal">
                        Edit or delete status
                      </div>
                    </div>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <Droppable droppableId="workflow-statuses">
                {(provided) => (
                  <TableBody {...provided.droppableProps} ref={provided.innerRef}>
                    {isFetching ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8">
                          <div className="flex flex-col items-center gap-2">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                            <p className="text-muted-foreground">
                              Loading workflow statuses...
                            </p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : filteredStatuses.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8">
                          <div className="flex flex-col items-center gap-2">
                            <Search className="h-8 w-8 text-muted-foreground" />
                            <p className="text-muted-foreground">
                              No workflow statuses found
                            </p>
                            {activeFiltersCount > 0 && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={clearFilters}
                              >
                                Clear filters
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredStatuses.map((status, index) => (
                        <Draggable 
                          key={status.id.toString()} 
                          draggableId={status.id.toString()} 
                          index={index}
                        >
                          {(provided, snapshot) => (
                            <TableRow
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              className={`${
                                snapshot.isDragging 
                                  ? "bg-blue-50 shadow-lg" 
                                  : ""
                              }`}
                            >
                              <TableCell className="w-12">
                                <div
                                  {...provided.dragHandleProps}
                                  className="flex items-center justify-center p-1 rounded hover:bg-gray-100 cursor-grab active:cursor-grabbing"
                                >
                                  <GripVertical className="h-4 w-4 text-gray-400" />
                                </div>
                              </TableCell>
                              <TableCell className="font-medium">
                                <div className="flex items-center gap-2">
                                  <span>{status.name}</span>
                                  {status.isCompleted && (
                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                      Completed
                                    </span>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <div
                                    className="w-4 h-4 rounded-full border"
                                    style={{ backgroundColor: status.color }}
                                  />
                                  <span className="text-sm text-muted-foreground">
                                    {status.color}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {status.createdAt
                                  ? formatDateTime(status.createdAt)
                                  : "-"}
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {status.updatedAt
                                  ? formatDateTime(status.updatedAt)
                                  : "-"}
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      setSelectedStatus(status);
                                      setIsEditDialogOpen(true);
                                    }}
                                    disabled={isDeleting}
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      setSelectedStatus(status);
                                      setIsDeleteDialogOpen(true);
                                    }}
                                    disabled={isDeleting}
                                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          )}
                        </Draggable>
                      ))
                    )}
                    {provided.placeholder}
                  </TableBody>
                )}
              </Droppable>
            </Table>
          </DragDropContext>
        </CardContent>
      </Card>
      {/* Edit Dialog */}
      {isEditDialogOpen && (
        <SystemStatusDialog
          isOpen={isEditDialogOpen}
          onOpenChange={(open: boolean) => {
            setIsEditDialogOpen(open);
            if (!open) setSelectedStatus(null);
          }}
          systemStatus={selectedStatus}
          existingStatuses={systemStatuses}
        />
      )}

      {/* Create Dialog */}
      {isCreateDialogOpen && (
        <SystemStatusDialog
          isOpen={isCreateDialogOpen}
          onOpenChange={setIsCreateDialogOpen}
          systemStatus={null}
          existingStatuses={systemStatuses}
        />
      )}
      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              workflow status "{selectedStatus?.name}" and may affect existing
              tasks.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setIsDeleteDialogOpen(false);
                setSelectedStatus(null);
              }}
              disabled={isDeleting}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
