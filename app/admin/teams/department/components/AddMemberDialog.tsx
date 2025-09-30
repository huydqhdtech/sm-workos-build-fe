"use client";

import React, { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { UserPlus, Plus, Loader2, Upload, Camera } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { BaseDisplayUserDto, DepartmentDto, RoleDto } from "@/auto/iam-service/models";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import useGetPosition from "../../position/hooks/useGetPosition";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useChoiceAvatarUser } from "../../users/hooks/useChoiceAvatarUser";

const createUserSchema = z.object({
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    userName: z.string()
        .min(1, "Username is required")
        .min(3, "Username must be at least 3 characters")
        .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers and underscores"),
    email: z.string()
        .min(1, "Email is required")
        .email("Invalid email format"),
    password: z.string()
        .min(1, "Password is required")
        .min(6, "Password must be at least 6 characters"),
    roleId: z.number().min(1, "Role is required"),
    assignRoleId: z.number().min(1, "Role is required"),
    avatarUrl: z.string().optional(),
});

type CreateUserFormValues = z.infer<typeof createUserSchema>;

interface AddMemberDialogProps {
    selectedDepartment: DepartmentDto | null;
    allUsers: BaseDisplayUserDto[] | undefined;
    isPending: boolean;
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onAddExistingMember: (userId: number, roleId: number) => void;
    onCreateUser: (values: CreateUserFormValues) => void;
    isAddingMember: boolean;
    isCreatingUser: boolean;
    departmentRoles: RoleDto[]
}

export default function AddMemberDialog({
    allUsers,
    isOpen,
    isPending,
    onOpenChange,
    onAddExistingMember,
    onCreateUser,
    isAddingMember,
    isCreatingUser,
    departmentRoles = [],
}: AddMemberDialogProps) {
    const [selectedUser, setSelectedUser] = useState<number | null>(null);
    const [selectedRole, setSelectedRole] = useState<number | null>(null);
    const [showCreateUserForm, setShowCreateUserForm] = useState(false);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [previewAvatar, setPreviewAvatar] = useState<string | null>(null);
    // hook
    const { data: allRoles } = useGetPosition();
    const { mutate: uploadAvatar, isPending: isUploadingAvatar } = useChoiceAvatarUser();
    //function handle
    const createUserForm = useForm<CreateUserFormValues>({
        resolver: zodResolver(createUserSchema),
        defaultValues: {
            firstName: "",
            lastName: "",
            userName: "",
            email: "",
            password: "",
            avatarUrl: "",
            roleId: 0,
            assignRoleId: 0,
        },
    });
    const handleBackToSelect = () => {
        createUserForm.reset();
        setShowCreateUserForm(false);
        setPreviewAvatar(null);
    };
    const handleCloseDialog = () => {
        createUserForm.reset();
        setSelectedUser(null);
        setSelectedRole(null);
        setShowCreateUserForm(false);
        setPreviewAvatar(null);
        onOpenChange(false);
    };
    const handleAddExistingUser = () => {
        if (!selectedUser) {
            toast.error("Please select a user");
            return;
        }
        if (!selectedRole) {
            toast.error("Please select a role");
            return;
        }
        onAddExistingMember(selectedUser, selectedRole);
    };
    const handleCreateUserSubmit = (values: CreateUserFormValues) => {
        onCreateUser(values);
    };
    const handleAvatarClick = () => {
        fileInputRef.current?.click();
    }
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                toast.error("Please select an image file");
                return;
            }
            // Validate file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                toast.error("File size must be less than 5MB");
                return;
            }
            // Create preview
            const reader = new FileReader();
            reader.onload = (e) => {
                setPreviewAvatar(e.target?.result as string);
            };
            reader.readAsDataURL(file);
            // Upload avatar
            uploadAvatar(
                { file, folder: "avatars" },
                {
                    onSuccess: (data) => {
                        const avatarUrl = data.url;
                        createUserForm.setValue('avatarUrl', avatarUrl);
                        setPreviewAvatar(null);
                        toast.success("Avatar uploaded successfully!");
                    },
                    onError: (error) => {
                        setPreviewAvatar(null);
                        toast.error("Failed to upload avatar");
                        console.error("Avatar upload error:", error);
                    }
                }
            );
        }
    }
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                    <UserPlus className="h-4 w-4 mr-2" />
                    Add Member
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Add Member to Department</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    {!showCreateUserForm ? (
                        <>
                            {/* User Selection */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label className="text-sm font-medium">Select User *</Label>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setShowCreateUserForm(true)}
                                    >
                                        <Plus className="h-4 w-4 mr-1" />
                                        Create New User
                                    </Button>
                                </div>
                                {isPending ? (
                                    <div className="flex items-center justify-center py-4">
                                        <Loader2 className="h-6 w-6 animate-spin text-gray-500" />
                                    </div>
                                ) : (
                                    <div className="max-h-48 overflow-y-auto border rounded-md">
                                        {allUsers && allUsers.length > 0 ? (
                                            <div className="space-y-1 p-2">
                                                {allUsers.map((user) => (
                                                    <div
                                                        key={user.id}
                                                        className={`flex items-center gap-3 p-2 rounded cursor-pointer hover:bg-gray-50 ${selectedUser === user.id ? 'bg-blue-50 border border-blue-200' : ''
                                                            }`}
                                                        onClick={() => setSelectedUser(user.id)}
                                                    >
                                                        <Avatar className="h-8 w-8">
                                                            <AvatarImage src={user.avatar ?? undefined} />
                                                            <AvatarFallback>{user.userName.charAt(0)}</AvatarFallback>
                                                        </Avatar>
                                                        <div className="flex-1">
                                                            <div className="font-medium text-sm">{user.userName}</div>
                                                            <div className="text-xs text-gray-500">{user.email}</div>
                                                        </div>
                                                        <Badge variant="outline" className="text-xs">
                                                            Role: {user.role.name}
                                                        </Badge>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-center text-gray-500 py-4 text-sm">
                                                No users available
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label className="text-xs">Assign Role *</Label>
                                <Select
                                    value={selectedRole?.toString() || ""}
                                    onValueChange={(value) => setSelectedRole(Number(value))}
                                >
                                    <SelectTrigger className="text-sm w-full">
                                        <SelectValue placeholder="Select role" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {departmentRoles?.map((role) => (
                                            <SelectItem key={role.id} value={role.id.toString()}>
                                                <div className="flex items-center gap-2 max-w-40">
                                                    <span className="truncate">{role.name}</span>
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <div className="h-5">
                                    {!selectedRole && (
                                        <p className="text-xs text-red-500">Please select a role</p>
                                    )}
                                </div>
                            </div>

                            {/* Add Existing User Button */}
                            <div className="flex justify-end gap-2 mt-6">
                                <Button variant="outline" onClick={handleCloseDialog}>
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleAddExistingUser}
                                    disabled={!selectedUser || !selectedRole || isAddingMember}
                                >
                                    {isAddingMember ? (
                                        <>
                                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                            Adding Member...
                                        </>
                                    ) : (
                                        'Add Selected User'
                                    )}
                                </Button>
                            </div>
                        </>
                    ) : (
                        <>
                            {/* Create New User Form */}
                            <Form {...createUserForm}>
                                <form
                                    onSubmit={createUserForm.handleSubmit(handleCreateUserSubmit)}
                                    className="space-y-4"
                                >
                                    <div className="flex items-center justify-between">
                                        <Label className="text-sm font-medium">Create New User</Label>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={handleBackToSelect}
                                        >
                                            ← Back to Select
                                        </Button>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <FormField
                                            control={createUserForm.control}
                                            name="firstName"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-xs">First Name</FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            placeholder="First name"
                                                            className="text-sm"
                                                            {...field}
                                                        />
                                                    </FormControl>
                                                    <FormMessage className="text-xs" />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={createUserForm.control}
                                            name="lastName"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-xs">Last Name</FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            placeholder="Last name"
                                                            className="text-sm"
                                                            {...field}
                                                        />
                                                    </FormControl>
                                                    <FormMessage className="text-xs" />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                    <FormField
                                        control={createUserForm.control}
                                        name="userName"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-xs">Username *</FormLabel>
                                                <FormControl>
                                                    <Input
                                                        placeholder="Enter username"
                                                        className="text-sm"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage className="text-xs" />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={createUserForm.control}
                                        name="email"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-xs">Email *</FormLabel>
                                                <FormControl>
                                                    <Input
                                                        type="email"
                                                        placeholder="Enter email"
                                                        className="text-sm"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage className="text-xs" />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={createUserForm.control}
                                        name="password"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-xs">Password *</FormLabel>
                                                <FormControl>
                                                    <Input
                                                        type="password"
                                                        placeholder="Password"
                                                        className="text-sm"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage className="text-xs" />
                                            </FormItem>
                                        )}
                                    />
                                    {/* select role and assign role */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <FormField
                                                control={createUserForm.control}
                                                name="roleId"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-xs">Role *</FormLabel>
                                                        <Select
                                                            onValueChange={(value) => field.onChange(Number(value))}
                                                            value={field.value?.toString() || ""}
                                                        >
                                                            <FormControl>
                                                                <SelectTrigger className="text-sm w-full">
                                                                    <SelectValue placeholder="Select role" />
                                                                </SelectTrigger>
                                                            </FormControl>
                                                            <SelectContent>
                                                                {allRoles?.filter(f => !f.departmentId).map((role) => (
                                                                    <SelectItem key={role.id} value={role.id.toString()}>
                                                                        <div className="flex items-center gap-2 max-w-40">
                                                                            <span className="truncate" title={role.description}>{role.name}</span>
                                                                        </div>
                                                                    </SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                        <div className="h-5">
                                                            <FormMessage className="text-xs" />
                                                        </div>
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <FormField
                                                control={createUserForm.control}
                                                name="assignRoleId"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-xs">Assign Role *</FormLabel>
                                                        <Select
                                                            value={field.value?.toString() || ""}
                                                            onValueChange={(value) => field.onChange(Number(value))}
                                                        >
                                                            <SelectTrigger className="text-sm w-full">
                                                                <SelectValue placeholder="Select role" />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {departmentRoles?.map((role) => (
                                                                    <SelectItem key={role.id} value={role.id.toString()}>
                                                                        <div className="flex items-center gap-2 max-w-[200px]">
                                                                            <span className="truncate">{role.name}</span>
                                                                        </div>
                                                                    </SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                        <div className="h-5">
                                                            {!field.value && (
                                                                <p className="text-xs text-red-500">Please select a role</p>
                                                            )}
                                                        </div>
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                    </div>

                                    {/* Avatar Upload Section as FormField */}
                                    <FormField
                                        control={createUserForm.control}
                                        name="avatarUrl"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-xs">Avatar</FormLabel>
                                                <FormControl>
                                                    <div className="flex items-center gap-4">
                                                        <div className="relative">
                                                            <Avatar className="h-16 w-16 cursor-pointer" onClick={handleAvatarClick}>
                                                                <AvatarImage src={previewAvatar || field.value || undefined} />
                                                                <AvatarFallback className="bg-gray-100">
                                                                    {isUploadingAvatar ? (
                                                                        <Loader2 className="h-6 w-6 animate-spin" />
                                                                    ) : (
                                                                        <Camera className="h-6 w-6 text-gray-400" />
                                                                    )}
                                                                </AvatarFallback>
                                                            </Avatar>
                                                            {!isUploadingAvatar && (
                                                                <div className="absolute -bottom-1 -right-1 bg-blue-500 rounded-full p-1 cursor-pointer">
                                                                    <Upload className="h-3 w-3 text-white" />
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="flex-1">
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={handleAvatarClick}
                                                                disabled={isUploadingAvatar}
                                                                className="w-full"
                                                            >
                                                                {isUploadingAvatar ? (
                                                                    <>
                                                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                                        Uploading...
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <Upload className="h-4 w-4 mr-2" />
                                                                        {previewAvatar || field.value ? 'Change Avatar' : 'Upload Avatar'}
                                                                    </>
                                                                )}
                                                            </Button>
                                                            <p className="text-xs text-gray-500 mt-1">
                                                                Max file size: 5MB. Formats: JPG, PNG, GIF
                                                            </p>
                                                        </div>
                                                    </div>
                                                </FormControl>
                                                <FormMessage className="text-xs" />
                                            </FormItem>
                                        )}
                                    />

                                    {/* Hidden file input */}
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        className="hidden"
                                    />


                                    {/* Submit Buttons */}
                                    <div className="flex justify-end gap-2 mt-6">
                                        <Button type="button" variant="outline" onClick={handleCloseDialog}>
                                            Cancel
                                        </Button>
                                        <Button
                                            type="submit"
                                        >
                                            {isCreatingUser ? (
                                                <>
                                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                    Creating User...
                                                </>
                                            ) : (
                                                'Create New User'
                                            )}
                                        </Button>
                                    </div>
                                </form>
                            </Form>
                        </>
                    )}
                </div>
            </DialogContent>
        </Dialog >
    );
}