"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  Eye,
  Loader2,
} from "lucide-react";
import { formatDateTime } from "@/utils/formatDateTime";
import { Badge } from "@/components/ui/badge";
import { DepartmentDto, TaskTypeDto } from "@/auto/task-service";
import * as LucideIcons from "lucide-react";
import useDeleteTaskType from "../hooks/useDeleteTaskType";
import { toast } from "@/hooks/use-toast";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";

const UpsertTaskTypeDialog = dynamic(
  () => import("./popups/UpsertTaskTypeDialog"),
  {
    ssr: false,
    loading: () => <div>Loading...</div>,
  },
);

interface TableTaskTypeProps {
  taskTypes: TaskTypeDto[] | undefined;
  departments: DepartmentDto[] | undefined;
  isFetching: boolean;
}

export default function TableTaskType({
  taskTypes,
  departments,
  isFetching,
}: TableTaskTypeProps) {

  const router = useRouter();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState<number | null>(
    null,
  );
  const [selectedTaskType, setSelectedTaskType] = useState<TaskTypeDto | null>(
    null,
  );
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const activeFiltersCount =
    (searchTerm ? 1 : 0) + (selectedDepartment ? 1 : 0);
  const { mutate: deleteTaskType, isPending: isDeleting } = useDeleteTaskType();

  const handleDelete = async () => {
    if (!selectedTaskType) return;
    deleteTaskType(selectedTaskType.id, {
      onSuccess: () => {
        setIsDeleteDialogOpen(false);
        setSelectedTaskType(null);
        toast({
          title: "Success",
          description: "Task type deleted successfully",
          variant: "default",
        });
      },
      onError: (error) => {
        toast({
          title: "Error",
          description: error.message || "Failed to delete task type",
          variant: "destructive",
        });
      },
    });
  };

  const filteredTaskTypes = useMemo(() => {
    if (!taskTypes) return [];
    let filtered = [...taskTypes];
    if (searchTerm) {
      filtered = filtered.filter((taskType) =>
        taskType.name.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }
    return filtered;
  }, [taskTypes, searchTerm, selectedDepartment]);
  const clearFilters = () => {
    setSearchTerm("");
    setSelectedDepartment(null);
  };

  const renderIcon = (iconName: string) => {
    const IconComponent = (LucideIcons as any)[iconName];
    return IconComponent ? (
      <IconComponent className="w-5 h-5" />
    ) : (<></>);
  };

  const getDepartmentName = (departmentId: number | null) => {
    if (!departmentId) return "All Departments";
    const department = departments?.find(d => d.id === departmentId);
    return department?.name || "Unknown Department";
  };

  return (
    <>
      <Card>
        <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isFetching ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8">
                      <div className="flex flex-col items-center gap-2">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                        <p className="text-muted-foreground">
                          Loading task types...
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredTaskTypes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8">
                      <div className="flex flex-col items-center gap-2">
                        <Search className="h-8 w-8 text-muted-foreground" />
                        <p className="text-muted-foreground">
                          No task types found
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
                  filteredTaskTypes.map((taskType) => (
                    <TableRow key={taskType.id}>
                      <TableCell className="font-medium">
                        <div className="cursor-pointer hover:underline"
                          onClick={() => {
                            setSelectedTaskType(taskType);
                            router.push(`/admin/tasks/task-type/${taskType.id}`)
                          }}>
                          <div className="flex items-center gap-2">
                            <div
                              className="w-4 h-4 rounded-full border"
                              style={{ backgroundColor: taskType.color }}
                            />
                            {renderIcon(taskType.icon)}
                            <div className="flex flex-col">
                              <span>{taskType.name}</span>
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={taskType.onlyDepartmentId ? "secondary" : "outline"}>
                          {getDepartmentName(taskType.onlyDepartmentId)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDateTime(taskType.createdAt)}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDateTime(taskType.updatedAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedTaskType(taskType);
                              router.push(`/admin/tasks/task-type/${taskType.id}`)
                            }}
                            disabled={isDeleting}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedTaskType(taskType);
                              setIsEditDialogOpen(true);
                            }}
                            disabled={isDeleting}
                            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedTaskType(taskType);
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
                  ))
                )}
              </TableBody>
            </Table>
        </CardContent>
      </Card>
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
              task type "{selectedTaskType?.name}" and may affect existing
              tasks.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setIsDeleteDialogOpen(false);
                setSelectedTaskType(null);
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

      {/* Edit Task Type Dialog */}
      {isEditDialogOpen && selectedTaskType && (
        <UpsertTaskTypeDialog
          departments={departments || []}
          taskType={selectedTaskType}
          isOpen={isEditDialogOpen}
          onOpenChange={(open: boolean) => {
            setIsEditDialogOpen(open);
            if (!open) {
              setSelectedTaskType(null);
            }
          }}
        />
      )}
    </>
  );
}
