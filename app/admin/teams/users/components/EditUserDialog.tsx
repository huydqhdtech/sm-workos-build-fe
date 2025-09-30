"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BaseDisplayUserDto, RoleDto, UpsertUserDto } from "@/auto/iam-service";
import { toast } from "sonner";
import { useUpdateUser } from "../hooks/useCreateUser";

interface EditUserDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    user: BaseDisplayUserDto | null;
    roles?: RoleDto[];
}

export default function EditUserDialog({
    isOpen,
    onOpenChange,
    user,
    roles,
}: EditUserDialogProps) {
    const [formData, setFormData] = useState<UpsertUserDto>({
        id: user?.id,
        userName: user?.userName || "",
        email: user?.email || "",
        password: undefined,
        firstName: user?.firstName || "",
        lastName: user?.lastName || "",
        roleId: user?.role?.id || 0,
        avatar: user?.avatar || "",
    });

    const { mutate: updateUser, isPending: isUpdating } = useUpdateUser();

    useEffect(() => {
        if (user) {
            setFormData({
                id: user.id,
                userName: user.userName,
                email: user.email,
                password: undefined,
                firstName: user.firstName,
                lastName: user.lastName,
                roleId: user.role.id,
                avatar: user.avatar,
            });
        }
    }, [user]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setFormData((prev) => ({ ...prev, [id]: value }));
    };

    const handleRoleChange = (value: string) => {
        setFormData((prev) => ({ ...prev, roleId: parseInt(value) }));
    };

    const handleSave = () => {
        if (!formData.userName || !formData.email || !formData.firstName || !formData.lastName || formData.roleId === 0) {
            toast.error("Please fill in all required fields.");
            return;
        }
        const dataToUpdate: UpsertUserDto = {
            id: formData.id,
            userName: formData.userName,
            email: formData.email,
            firstName: formData.firstName,
            lastName: formData.lastName,
            roleId: formData.roleId,
            avatar: formData.avatar,
            password: undefined,
        };
        if (formData.password) {
            dataToUpdate.password = formData.password;
        }
        updateUser(dataToUpdate, {
            onSuccess: () => {
                toast.success("User updated successfully!");
                onOpenChange(false);
            },
            onError: (error) => {
                toast.error("Failed to update user.");
                console.error("Error updating user:", error);
            }
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Edit User</DialogTitle>
                </DialogHeader>
                {user && (
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <div className="space-y-2">
                                <Label htmlFor="firstName">First Name</Label>
                                <Input id="firstName" value={formData.firstName} onChange={handleInputChange} placeholder="Enter first name" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="lastName">Last Name</Label>
                                <Input id="lastName" value={formData.lastName} onChange={handleInputChange} placeholder="Enter last name" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="userName">Username</Label>
                            <Input id="userName" value={formData.userName} onChange={handleInputChange} placeholder="Enter username" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" value={formData.email} onChange={handleInputChange} placeholder="Enter email" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input id="password" type="password" value={formData.password} onChange={handleInputChange} placeholder="Leave blank to keep current password" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="role">Role</Label>
                            <Select value={String(formData.roleId)} onValueChange={handleRoleChange}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a role" />
                                </SelectTrigger>
                                <SelectContent>
                                    {roles?.map((role) => (
                                        <SelectItem key={role.id} value={String(role.id)}>
                                            {role.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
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