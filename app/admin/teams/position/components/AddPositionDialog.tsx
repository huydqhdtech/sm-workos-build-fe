"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building2 } from "lucide-react";
import { DepartmentDto } from "@/auto/iam-service/models";

interface NewPosition {
    name: string;
    description: string;
    isDepartmentBased: boolean;
    departmentId?: number | undefined;
}

interface AddPositionDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onAddPosition: (position: NewPosition) => void;
    departments?: DepartmentDto[];
    isCreating?: boolean;
}

export default function AddPositionDialog({
    isOpen,
    onOpenChange,
    onAddPosition,
    departments = [],
    isCreating = false,
}: AddPositionDialogProps) {
    const [newPosition, setNewPosition] = useState<NewPosition>({
        name: "",
        description: "",
        isDepartmentBased: false,
        departmentId: 0,
    });
    const handleSubmit = () => {
        if (newPosition.name.trim()) {
            // If not department-based, clear departmentId
            const positionToSubmit = {
                ...newPosition,
                departmentId: newPosition.isDepartmentBased ? newPosition.departmentId : undefined,
            };

            onAddPosition(positionToSubmit);
            handleClose();
        }
    };
    const handleClose = () => {
        setNewPosition({
            name: "",
            description: "",
            isDepartmentBased: false,
            departmentId: undefined,
        });
        onOpenChange(false);
    };
    const handleSwitchChange = (checked: boolean) => {
        setNewPosition({
            ...newPosition,
            isDepartmentBased: checked,
            departmentId: checked ? newPosition.departmentId : undefined, // Clear department if switching off
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Add New Role</DialogTitle>
                </DialogHeader>

                <div className="space-y-4">
                    {/* Position Name */}
                    <div className="space-y-2">
                        <Label htmlFor="name">Role Name *</Label>
                        <Input
                            id="name"
                            value={newPosition.name}
                            onChange={(e) => setNewPosition({ ...newPosition, name: e.target.value })}
                            placeholder="Enter role name"
                        />
                    </div>
                    {/* Description */}
                    <div className="space-y-2">
                        <Label htmlFor="description">Description *</Label>
                        <Textarea
                            id="description"
                            value={newPosition.description}
                            onChange={(e) => setNewPosition({ ...newPosition, description: e.target.value })}
                            placeholder="Enter role description"
                            rows={3}
                        />
                    </div>
                    {/* Department Based Switch */}
                    <div className="space-y-3">
                        <div className="flex items-center space-x-2">
                            <Switch
                                id="isDepartmentBased"
                                checked={newPosition.isDepartmentBased}
                                onCheckedChange={handleSwitchChange}
                            />
                            <Label htmlFor="isDepartmentBased" className="text-sm">
                                This role belongs to a specific department
                            </Label>
                        </div>
                        {/* Helper Text */}
                        <p className="text-xs text-gray-500">
                            {newPosition.isDepartmentBased
                                ? "This role will be tied to a specific department"
                                : "This role is organization-wide and not tied to any department"
                            }
                        </p>
                        {/* Department Selection - Only show when switch is ON */}
                        {newPosition.isDepartmentBased && (
                            <div className="space-y-2 pt-2 border-t">
                                <Label className="text-sm font-medium flex items-center gap-2">
                                    <Building2 className="h-4 w-4" />
                                    Select Department *
                                </Label>
                                <Select
                                    value={newPosition.departmentId ? String(newPosition.departmentId) : ""}
                                    onValueChange={(value) => setNewPosition({
                                        ...newPosition,
                                        departmentId: value ? Number(value) : undefined
                                    })}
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
                                {/* Show selected department */}
                                {newPosition.departmentId && (
                                    <div className="flex items-center gap-2 text-xs text-blue-600 bg-blue-50 p-2 rounded">
                                        <Building2 className="h-3 w-3" />
                                        Selected: {departments.find(d => d.id === newPosition.departmentId)?.name}
                                    </div>
                                )}
                                {/* Validation message */}
                                {newPosition.isDepartmentBased && !newPosition.departmentId && (
                                    <p className="text-xs text-red-500">
                                        Please select a department for this role
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                </div>
                {/* Action Buttons */}
                <div className="flex justify-end gap-2 mt-6">
                    <Button variant="outline" onClick={handleClose}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={
                            !newPosition.name.trim() ||
                            isCreating ||
                            (newPosition.isDepartmentBased && !newPosition.departmentId)
                        }
                    >
                        {isCreating ? "Creating..." : "Add Role"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}