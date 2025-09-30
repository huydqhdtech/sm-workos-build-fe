"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import useGetPermissions from "../hooks/permissions/useGetPermissions";
import { DepartmentDto, PermissionDto, UpsertRoleDto } from "@/auto/iam-service";
import useUpdateRolePermission from "../hooks/permissions/useUpdateRolePermission";
import { useQueryClient } from "@tanstack/react-query";
import { QUERY_KEY } from "@/constants/api";

interface EditPermissionDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    position: (UpsertRoleDto & { department?: DepartmentDto } | null);
}

export default function EditPermissionDialog({
    isOpen,
    onOpenChange,
    position,
}: EditPermissionDialogProps) {
    const [selectedPermissions, setSelectedPermissions] = useState<number[]>([]);

    //hooks
    const queryClient = useQueryClient();
    const { data: allPermissions } = useGetPermissions();
    const { mutate: updateRolePermissions, isPending: isUpdating } = useUpdateRolePermission();

    const handlePermissionChange = (permissionId: number, isChecked: boolean) => {
        setSelectedPermissions(prev => {
            if (isChecked) {
                return [...prev, permissionId];
            } else {
                return prev.filter(id => id !== permissionId);
            }
        });
    };

    const handleSave = () => {
        if (!position) {
            toast.error("Please select a role to update permissions.");
            return;
        }
        updateRolePermissions({ roleId: position.id || 0, permissionIds: selectedPermissions }, {
            onSuccess: () => {
                queryClient.invalidateQueries({
                    queryKey: [QUERY_KEY.DepartmentMembers]
                });
                toast.success(`Permissions for role "${position.name}" updated successfully!`);
                onOpenChange(false);
            },
            onError: (error) => {
                toast.error("Failed to update permissions.");
                console.error("Error updating permissions:", error);
            }
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-xl">
                <DialogHeader>
                    <DialogTitle>
                        {position ? `Edit Permission: ${position.name}` : "Edit Permissions"}
                    </DialogTitle>
                </DialogHeader>
                {position && (
                    <div className="space-y-4">
                        <p className="text-sm text-gray-500">
                            Select the permissions you want to grant to this role.
                        </p>
                        <div className=" gap-4 max-h-96 overflow-y-auto pr-2">
                            {allPermissions?.map((project) => (
                                <div key={project.id} className="w-full mb-6 border-b pb-4">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-base font-semibold text-gray-800">
                                            {project.name} ({project.code})
                                        </h4>
                                    </div>

                                    <div className="space-y-4 mt-2">
                                        {Object.entries(
                                            project.permissions.reduce((acc, permission) => {
                                                if (!acc[permission.resource]) acc[permission.resource] = [];
                                                acc[permission.resource].push(permission);
                                                return acc;
                                            }, {} as Record<string, PermissionDto[]>)
                                        ).map(([resource, permissions]) => (
                                            <div key={resource} className="pl-2 border-l border-gray-200">
                                                <h5 className="text-sm font-medium text-gray-700 mb-2">{resource}</h5>
                                                <div className="flex gap-8 pl-2">
                                                    {permissions.map((permission) => (
                                                        <div key={permission.id} className="flex items-center space-x-2">
                                                            <Checkbox
                                                                id={`permission-${permission.id}`}
                                                                checked={selectedPermissions.includes(permission.id)}
                                                                onCheckedChange={(checked) =>
                                                                    handlePermissionChange(permission.id, checked as boolean)
                                                                }
                                                            />
                                                            <Label
                                                                htmlFor={`permission-${permission.id}`}
                                                                className="text-sm cursor-pointer text-gray-600"
                                                            >
                                                                {permission.action}
                                                            </Label>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                <div className="flex justify-end gap-2 mt-6">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button onClick={handleSave} disabled={isUpdating}>
                        {isUpdating ? "Saving..." : "Save Changes"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}