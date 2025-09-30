"use client";

import { useState, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  UserCog,
  Plus,
  Edit,
  Trash2,
  Search,
  Shield,
  Ellipsis
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import useGetDepartments from "../department/hooks/useGetDepartments";
import AddPositionDialog from "./components/AddPositionDialog";
import { useCreatePosition } from "./hooks/useCreatePosition";
import { toast } from "sonner";
import useGetPosition from "./hooks/useGetPosition";
import useDeletePosition from "./hooks/useDeletePosition";
import { UpsertRoleDto } from "@/auto/iam-service";
import EditPositionDialog from "./components/EditPositionDialog";
import EditPermissionDialog from "./components/EditPermissionDialog";
import EditAppDialog from "./components/EditProductionDialog";

interface EditingPosition extends UpsertRoleDto {
  departmentId?: number;
  isDepartmentBased: boolean;
}

export default function PositionPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddPositionOpen, setIsAddPositionOpen] = useState(false);
  const [isEditPositionOpen, setIsEditPositionOpen] = useState(false);
  const [isEditPermissionOpen, setIsEditPermissionOpen] = useState(false);
  const [isEditAppOpen, setIsEditAppOpen] = useState(false);
  const [isDeletePositionOpen, setIsDeletePositionOpen] = useState(false);
  const [deletingPositionId, setDeletingPositionId] = useState<number | null>(null);

  const [editingPosition, setEditingPosition] = useState<EditingPosition | null>(null);
  const [editingPermission, setEditingPermission] = useState<EditingPosition | null>(null);
  const [editingProduction, setEditingProduction] = useState<EditingPosition | null>(null);

  // Hooks
  const { data: roles, isLoading: rolesLoading } = useGetPosition();
  const { data: departments } = useGetDepartments();
  const { mutate: createPosition, isPending: isCreating } = useCreatePosition();
  const { mutate: deletePosition, isPending: isDeleting } = useDeletePosition();

  // Filter positions based on search term - memoized for performance
  const filteredPositions = useMemo(() => {
    if (!roles) return [];

    const organizationWideRoles = roles.filter(position => !position.department);

    if (!searchTerm.trim()) return organizationWideRoles;

    return organizationWideRoles.filter(position =>
      position.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      position.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [roles, searchTerm]);

  // Helper function to create editing object
  const createEditingObject = useCallback((positionId: number): EditingPosition | null => {
    const positionToEdit = roles?.find(role => role.id === positionId);
    if (!positionToEdit) return null;

    return {
      id: positionToEdit.id,
      name: positionToEdit.name,
      description: positionToEdit.description,
      isDepartmentBased: !!positionToEdit.departmentId,
      departmentId: positionToEdit.departmentId || undefined,
    };
  }, [roles]);

  // Event handlers
  const handleAddPosition = useCallback((newPositionData: {
    name: string;
    description: string;
    isDepartmentBased: boolean;
    departmentId?: number | undefined;
  }) => {
    createPosition({
      name: newPositionData.name,
      description: newPositionData.description,
      departmentId: newPositionData.isDepartmentBased ? newPositionData.departmentId : undefined
    }, {
      onSuccess: () => {
        toast.success("Role added successfully!");
        setIsAddPositionOpen(false);
      },
      onError: (error) => {
        toast.error("Failed to create role");
        console.error("Error adding role:", error);
      }
    });
  }, [createPosition]);

  const handleOpenAddDialog = useCallback(() => {
    setIsAddPositionOpen(true);
  }, []);

  const openEditDetailDialog = useCallback((positionId: number) => {
    const editingObj = createEditingObject(positionId);
    if (editingObj) {
      setEditingPosition(editingObj);
      setIsEditPositionOpen(true);
    }
  }, [createEditingObject]);

  const openEditPermissionDialog = useCallback((positionId: number) => {
    const editingObj = createEditingObject(positionId);
    if (editingObj) {
      setEditingPermission(editingObj);
      setIsEditPermissionOpen(true);
    }
  }, [createEditingObject]);

  const openEditAppDialog = useCallback((positionId: number) => {
    const editingObj = createEditingObject(positionId);
    if (editingObj) {
      setEditingProduction(editingObj);
      setIsEditAppOpen(true);
    }
  }, [createEditingObject]);

  const handleDeleteClick = useCallback((positionId: number) => {
    setDeletingPositionId(positionId);
    setIsDeletePositionOpen(true);
  }, []);

  const handleDeleteConfirm = useCallback(() => {
    if (deletingPositionId) {
      deletePosition(deletingPositionId, {
        onSuccess: () => {
          toast.success("Position deleted successfully!");
          setIsDeletePositionOpen(false);
          setDeletingPositionId(null);
        },
        onError: (error) => {
          toast.error("Failed to delete position");
          console.error("Error deleting position:", error);
        }
      });
    }
  }, [deletePosition, deletingPositionId]);

  const handleDeleteCancel = useCallback(() => {
    setIsDeletePositionOpen(false);
    setDeletingPositionId(null);
  }, []);

  // Get the position name for delete dialog
  const deletingPositionName = useMemo(() => {
    if (!deletingPositionId || !roles) return "";
    const position = roles.find(role => role.id === deletingPositionId);
    return position?.name || "";
  }, [deletingPositionId, roles]);

  return (
    <div className="container mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Position Management</h1>
          <p className="text-gray-600 mt-1">Manage job positions and roles</p>
        </div>
        <Button variant="outline" onClick={handleOpenAddDialog}>
          <Plus className="h-4 w-4 mr-2" />
          Add Role
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <UserCog className="h-5 w-5" />
              Roles ({filteredPositions.length})
            </CardTitle>
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search roles..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[200px]">Role Name</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="w-[200px]">Department Based</TableHead>
                <TableHead className="w-[100px]">Updated</TableHead>
                <TableHead className="w-[80px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rolesLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                    Loading positions...
                  </TableCell>
                </TableRow>
              ) : filteredPositions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                    {searchTerm ? `No roles found matching "${searchTerm}"` : "No roles found"}
                  </TableCell>
                </TableRow>
              ) : (
                filteredPositions.map((position) => (
                  <TableRow key={position.id}>
                    <TableCell className="font-medium">{position.name}</TableCell>
                    <TableCell className="max-w-md">
                      <p className="text-sm text-gray-600 line-clamp-2">{position.description}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant={position.department ? "default" : "secondary"}>
                        {position.department?.name || "Organization-wide"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">
                      {new Date(position.updatedAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-center">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                            >
                              <Ellipsis className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />

                            <DropdownMenuItem
                              className="cursor-pointer"
                              onClick={() => openEditDetailDialog(position.id)}
                            >
                              <Edit className="mr-2 h-4 w-4 text-blue-600" />
                              Edit Position
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              className="cursor-pointer"
                              onClick={() => openEditPermissionDialog(position.id)}
                            >
                              <Shield className="mr-2 h-4 w-4 text-green-600" />
                              Edit Permissions
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              className="cursor-pointer"
                              onClick={() => openEditAppDialog(position.id)}
                            >
                              <Plus className="mr-2 h-4 w-4 text-blue-500" />
                              Add Apps
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              className="text-red-600 focus:text-red-700 cursor-pointer"
                              onClick={() => handleDeleteClick(position.id)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add Position Dialog */}
      <AddPositionDialog
        isOpen={isAddPositionOpen}
        onOpenChange={setIsAddPositionOpen}
        onAddPosition={handleAddPosition}
        departments={departments}
        isCreating={isCreating}
      />

      {/* Edit Position Dialog */}
      <EditPositionDialog
        isOpen={isEditPositionOpen}
        onOpenChange={setIsEditPositionOpen}
        position={editingPosition}
        departments={departments}
      />

      {/* Edit Permission Dialog */}
      <EditPermissionDialog
        isOpen={isEditPermissionOpen}
        onOpenChange={setIsEditPermissionOpen}
        position={editingPermission}
      />

      {/* Edit App Dialog */}
      <EditAppDialog
        isOpen={isEditAppOpen}
        onOpenChange={setIsEditAppOpen}
        position={editingProduction}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeletePositionOpen} onOpenChange={setIsDeletePositionOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Delete</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the role "{deletingPositionName}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleDeleteCancel}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700"
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}