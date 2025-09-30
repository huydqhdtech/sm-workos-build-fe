"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
    Plus,
    Edit,
    Trash2,
    Search,
    Shield,
    UserCog
} from "lucide-react";
import { toast } from "sonner";
import { DepartmentDto, RoleDto, UpsertRoleDto } from "@/auto/iam-service/models";
import useDeletePosition from "../../position/hooks/useDeletePosition";
import { useCreatePosition } from "../../position/hooks/useCreatePosition";
import AddPositionDialog from "../../position/components/AddPositionDialog";
import EditPositionDialog from "../../position/components/EditPositionDialog";
import EditPermissionDialog from "../../position/components/EditPermissionDialog";
import { useQueryClient } from "@tanstack/react-query";
import { QUERY_KEY } from "@/constants/api";

interface DepartmentRolesProps {
    selectedDepartment: DepartmentDto | null;
    departmentRoles: RoleDto[];
    isLoading?: boolean;
    hiddenSearchBox?: boolean;
}

export default function DepartmentRoles({
    selectedDepartment,
    departmentRoles,
    isLoading = false,
    hiddenSearchBox = false,
}: DepartmentRolesProps) {
    const [searchTerm, setSearchTerm] = useState("");
    const [isAddRoleOpen, setIsAddRoleOpen] = useState(false);
    const [isEditRoleOpen, setIsEditRoleOpen] = useState(false);
    const [isEditPermissionOpen, setIsEditPermissionOpen] = useState(false);
    const [editingRole, setEditingRole] = useState<UpsertRoleDto & { departmentId?: number | null; isDepartmentBased: boolean } | null>(null);
    const [editingPermission, setEditingPermission] = useState<RoleDto | null>(null);

    // Hooks
    const queryClient = useQueryClient();
    const { mutate: deleteRole, isPending: isDeleting } = useDeletePosition();
    const { mutate: createRole, isPending: isCreating } = useCreatePosition();

    // Filter roles based on search term
    const filteredRoles = departmentRoles?.filter(role =>
        role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        role.description.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

    const handleAddRole = (newRoleData: {
        name: string;
        description: string;
        isDepartmentBased: boolean;
        departmentId?: number | undefined;
    }) => {
        createRole({
            name: newRoleData.name,
            description: newRoleData.description,
            departmentId: selectedDepartment?.id
        }, {
            onSuccess: () => {
                toast.success("Role added successfully!");
                queryClient.invalidateQueries({
                    queryKey: [QUERY_KEY.DepartmentMembers]
                });
                setIsAddRoleOpen(false);
            },
            onError: (error) => {
                toast.error("Failed to create role");
                console.error("Error adding role:", error);
            }
        });
    };

    const openEditDetailDialog = (roleId: number) => {
        const roleToEdit = departmentRoles?.find(role => role.id === roleId);
        if (roleToEdit) {
            setEditingRole({
                id: roleToEdit.id,
                name: roleToEdit.name,
                description: roleToEdit.description,
                isDepartmentBased: true,
                departmentId: selectedDepartment?.id
            });
        }
        setIsEditRoleOpen(true);
    };

    const openEditPermissionDialog = (roleId: number) => {
        const roleToEdit = departmentRoles?.find(role => role.id === roleId);
        if (roleToEdit) {
            setEditingPermission(roleToEdit);
        }
        setIsEditPermissionOpen(true);
    };

    const handleDeleteRole = (roleId: number) => {
        deleteRole(roleId, {
            onSuccess: () => {
                queryClient.invalidateQueries({
                    queryKey: [QUERY_KEY.DepartmentMembers]
                });
                toast.success("Role deleted successfully!");
            },
            onError: (error) => {
                toast.error("Failed to delete role");
                console.error("Error deleting role:", error);
            }
        });
    };

    const handleOpenAddDialog = () => {
        setIsAddRoleOpen(true);
    };

    if (!selectedDepartment) {
        return (
            <div className="text-center py-8 text-gray-500">
                Select a department to view roles
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <UserCog className="h-5 w-5" />
                    <h3 className="text-lg font-semibold">
                        Roles in {selectedDepartment.name} ({filteredRoles.length})
                    </h3>
                </div>
                <Button variant="outline" size="sm" onClick={handleOpenAddDialog}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Role
                </Button>
            </div>

            {/* Search */}
            <div className={`relative max-w-sm ${hiddenSearchBox ? "hidden" : ""}`}>
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                    placeholder="Search roles..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                />
            </div>

            {/* Table */}
            <div className="border rounded-lg">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[200px]">Role Name</TableHead>
                            <TableHead>Description</TableHead>
                            <TableHead className="w-[100px]">Updated</TableHead>
                            <TableHead className="w-[120px]">Actions</TableHead>
                        </TableRow>
                    </TableHeader>

                    {isLoading ? (
                        <TableBody>
                            <TableRow>
                                <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                                    Loading roles...
                                </TableCell>
                            </TableRow>
                        </TableBody>
                    ) : filteredRoles.length === 0 ? (
                        <TableBody>
                            <TableRow>
                                <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                                    {searchTerm ? `No roles found matching "${searchTerm}"` : "No roles in this department"}
                                </TableCell>
                            </TableRow>
                        </TableBody>
                    ) : (
                        <TableBody>
                            {filteredRoles.map((role) => (
                                <TableRow key={role.id}>
                                    <TableCell className="font-medium">{role.name}</TableCell>
                                    <TableCell className="max-w-md">
                                        <p className="text-sm text-gray-600 line-clamp-2">
                                            {role.description || "No description"}
                                        </p>
                                    </TableCell>
                                    <TableCell className="text-sm text-gray-500">
                                        {new Date(role.updatedAt).toLocaleDateString()}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex gap-1">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-8 w-8 p-0 text-blue-600 hover:text-blue-700"
                                                onClick={() => openEditDetailDialog(role.id)}
                                                title="Edit role details"
                                            >
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-8 w-8 p-0 text-green-600 hover:text-green-700"
                                                onClick={() => openEditPermissionDialog(role.id)}
                                                title="Edit permissions"
                                            >
                                                <Shield className="h-4 w-4" />
                                            </Button>
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                                                        title="Delete role"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Confirm Delete</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            Are you sure you want to delete the role &quot;{role.name}&quot;?
                                                            This action cannot be undone and may affect users with this role.
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                        <AlertDialogAction
                                                            onClick={() => handleDeleteRole(role.id)}
                                                            className="bg-red-600 hover:bg-red-700"
                                                            disabled={isDeleting}
                                                        >
                                                            {isDeleting ? "Deleting..." : "Delete"}
                                                        </AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    )}
                </Table>
            </div>

            {/* Add Role Dialog */}
            <AddPositionDialog
                isOpen={isAddRoleOpen}
                onOpenChange={setIsAddRoleOpen}
                onAddPosition={handleAddRole}
                departments={[selectedDepartment]}
                isCreating={isCreating}
            />

            {/* Edit Role Dialog */}
            <EditPositionDialog
                isOpen={isEditRoleOpen}
                onOpenChange={setIsEditRoleOpen}
                position={editingRole}
                departments={[selectedDepartment]}
            />

            {/* Edit Permission Dialog */}
            <EditPermissionDialog
                isOpen={isEditPermissionOpen}
                onOpenChange={setIsEditPermissionOpen}
                position={editingPermission}
            />
        </div>
    );
}