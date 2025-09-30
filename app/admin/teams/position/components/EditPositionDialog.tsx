"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { DepartmentDto, UpsertRoleDto } from "@/auto/iam-service";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useUpdatePosition } from "../hooks/useCreatePosition";
import { useQueryClient } from "@tanstack/react-query";
import { QUERY_KEY } from "@/constants/api";

interface EditPositionDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    position: (UpsertRoleDto & { department?: DepartmentDto | null }) | null;
    departments?: DepartmentDto[];
}

export default function EditPositionDialog({
    isOpen,
    onOpenChange,
    position,
    departments,
}: EditPositionDialogProps) {
    const [formData, setFormData] = useState<UpsertRoleDto & { isDepartmentBased: boolean }>({
        id: undefined,
        name: "",
        description: "",
        isDepartmentBased: false,
        departmentId: undefined,
    });

    const queryClient = useQueryClient();
    const { mutate: editPosition, isPending: isEditing } = useUpdatePosition();

    useEffect(() => {
        if (position) {
            setFormData({
                ...position,
                isDepartmentBased: !!position.department?.id,
                departmentId: position.department?.id,
            });
        }
    }, [position]);
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { id, value } = e.target;
        setFormData((prev) => ({ ...prev, [id]: value }));
    };
    const handleSwitchChange = (checked: boolean) => {
        setFormData((prev) => ({
            ...prev,
            isDepartmentBased: checked,
            departmentId: checked ? prev.departmentId : undefined,
        }));
    };
    const handleDepartmentChange = (value: string) => {
        setFormData((prev) => ({
            ...prev,
            departmentId: parseInt(value),
        }));
    };
    const handleSave = () => {
        if (!formData.id || !formData.name || !formData.description) {
            toast.error("Name and description are required.");
            return;
        }
        editPosition({
            id: formData.id,
            name: formData.name,
            description: formData.description,
            departmentId: formData.isDepartmentBased ? formData.departmentId : undefined,
        }, {
            onSuccess: () => {
                queryClient.invalidateQueries({
                    queryKey: [QUERY_KEY.DepartmentMembers]
                });
                toast.success("Position updated successfully!");
                onOpenChange(false);
            },
            onError: (error) => {
                toast.error("Failed to update position");
                console.error("Error updating position:", error);
            }
        }
        );
    };
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Edit Position</DialogTitle>
                </DialogHeader>
                {formData && (
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Position Name</Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                placeholder="Enter position name"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                placeholder="Enter position description"
                                rows={3}
                            />
                        </div>
                        <div className="flex items-center space-x-2">
                            <Switch
                                id="isDepartmentBased"
                                checked={formData.isDepartmentBased}
                                onCheckedChange={handleSwitchChange}
                            />
                            <Label htmlFor="isDepartmentBased" className="text-sm">
                                This position belongs to a specific department
                            </Label>
                        </div>
                        {formData.isDepartmentBased && (
                            <div className="space-y-2">
                                <Label htmlFor="department">Department</Label>
                                <Select
                                    value={formData.departmentId ? String(formData.departmentId) : ""}
                                    onValueChange={handleDepartmentChange}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a department" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {departments?.map((dept) => (
                                            <SelectItem key={dept.id} value={String(dept.id)}>
                                                {dept.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </div>
                )}
                <div className="flex justify-end gap-2 mt-6">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button onClick={handleSave} disabled={isEditing}>
                        {isEditing ? "Saving..." : "Save Changes"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}