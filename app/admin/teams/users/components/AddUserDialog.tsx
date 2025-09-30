"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RoleDto, UpsertUserDto } from "@/auto/iam-service";
import { useCreateUser } from "../hooks/useCreateUser";
import { toast } from "@/components/ui/use-toast";

interface AddUserDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    roles?: RoleDto[];
}

export default function AddUserDialog({
    isOpen,
    onOpenChange,
    roles,
}: AddUserDialogProps) {
    const [formData, setFormData] = useState<UpsertUserDto>({
        userName: "",
        email: "",
        password: "",
        firstName: "",
        lastName: "",
        roleId: roles?.[0]?.id || 0,
        avatar: "",
    });

    const { mutate: createUser, isPending: isCreating } = useCreateUser();

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setFormData((prev) => ({ ...prev, [id]: value }));
    };

    const handleRoleChange = (value: string) => {
        setFormData((prev) => ({ ...prev, roleId: parseInt(value) }));
    };

    const handleSave = () => {
        if (!formData.userName || !formData.email || !formData.firstName || !formData.lastName || !formData.password || formData.roleId === 0) {
            toast({
                title: "Please fill in all required fields",
                duration: 3000,
                variant: "destructive",
            });
            return;
        }

        createUser(formData, {
            onSuccess: () => {
                toast({
                    title: "User added successfully",
                    duration: 3000,
                    variant: "default",
                });
                onOpenChange(false);
                setFormData({
                    userName: "",
                    email: "",
                    password: "",
                    firstName: "",
                    lastName: "",
                    roleId: 0,
                    avatar: "",
                });
            },
            onError: (error) => {
                toast({
                    title: "Error adding user",
                    description: error instanceof Error ? error.message : "An unexpected error occurred",
                    duration: 3000,
                    variant: "destructive",
                });
                console.error("Error adding user:", error);
            }
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Add New User</DialogTitle>
                </DialogHeader>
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
                        <Input id="password" type="password" value={formData.password} onChange={handleInputChange} placeholder="Enter password" />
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
                <div className="flex justify-end gap-2 mt-6">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button onClick={handleSave} disabled={isCreating}>
                        {isCreating ? "Adding..." : "Add User"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}