"use client";

import { useState, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Camera, Edit2, Save, X, Mail, MapPin, Calendar, Shield, User, Loader2 } from "lucide-react";
import { useAuth } from "@/app/auth/auth.provider";
import useEditProfile from "./hooks/useEditProfile";
import { useChoiceAvatarUser } from "../../teams/users/hooks/useChoiceAvatarUser";

interface UserProfileUpdate {
  firstName?: string;
  lastName?: string;
  bio?: string;
  location?: string;
  avatar?: string;
  password?: string;
}

export default function Profile() {
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState<UserProfileUpdate>({});
  const [previewAvatar, setPreviewAvatar] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { authCore, firstAuth } = useAuth();
  const { mutate: editProfile, isPending: isSaving } = useEditProfile();
  const { mutate: uploadAvatar, isPending: isChoicing } = useChoiceAvatarUser();

  const displayUser = authCore?.user;
  const displayPermissions = authCore?.permissions || [];

  const handleEdit = () => {
    setIsEditing(true);
    // Initialize editedProfile with current user data
    setEditedProfile({
      firstName: displayUser?.firstName || "",
      lastName: displayUser?.lastName || "",
      bio: displayUser?.bio || "",
      location: displayUser?.location || "",
      avatar: displayUser?.avatar || "",
    });
  };

  const handleSave = () => {
    if (!editedProfile) return;

    const updateData: UserProfileUpdate = {
      firstName: editedProfile.firstName || " ",
      lastName: editedProfile.lastName || " ",
      bio: editedProfile.bio || " ",
      location: editedProfile.location || " ",
      avatar: editedProfile.avatar || " ",
    };

    editProfile(updateData, {
      onSuccess: async (data) => {
        await firstAuth();
        setIsEditing(false);
        setEditedProfile({});
        setPreviewAvatar(null);
        toast.success("Profile updated successfully!")
      },
      onError: (error) => {
        toast.error("Failed to update profile");
        console.error("Error updating profile:", error);
      }
    });
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditedProfile({});
    setPreviewAvatar(null);
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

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
        { file, folder: "avatar" },
        {
          onSuccess: (data) => {
            const avatarUrl = data.url;
            setEditedProfile(prev => ({ ...prev, avatar: avatarUrl }));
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
  };

  if (!displayUser) {
    return (
      <div className="container mx-auto p-6 max-w-4xl">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  const displayFullName = `${displayUser.firstName || ""} ${displayUser.lastName || ""}`.trim() || displayUser.userName;
  const displayInitials = displayUser.firstName && displayUser.lastName
    ? `${displayUser.firstName[0]}${displayUser.lastName[0]}`
    : displayUser.userName?.substring(0, 2)?.toUpperCase() || 'UN';

  const displayAvatar = previewAvatar || editedProfile.avatar || displayUser.avatar;

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Profile</h1>
          {!isEditing ? (
            <Button onClick={handleEdit} className="flex items-center gap-2">
              <Edit2 className="h-4 w-4" />
              Edit
            </Button>
          ) : (
            <div className="flex gap-2">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    className="flex items-center gap-2"
                    disabled={isSaving || isChoicing}
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Save
                      </>
                    )}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Save Profile Changes</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to save these changes to your profile? This will update your personal information.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleSave}>Save Changes</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
              <Button onClick={handleCancel} variant="outline" className="flex items-center gap-2">
                <X className="h-4 w-4" />
                Cancel
              </Button>
            </div>
          )}
        </div>
        <p className="text-gray-600 mt-2">Manage your personal information</p>
      </div>
      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="general">General Information</TabsTrigger>
          <TabsTrigger value="skills">Skills</TabsTrigger>
        </TabsList>
        <TabsContent value="general" className="space-y-6">
          {/* Avatar Section */}
          <Card>
            <CardHeader>
              <CardTitle>Avatar</CardTitle>
              <CardDescription>Your profile picture</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center gap-6">
              <div className="relative">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={displayAvatar || undefined} alt={displayFullName} />
                  <AvatarFallback className="text-lg bg-blue-100 text-blue-600">
                    {isChoicing ? (
                      <Loader2 className="h-6 w-6 animate-spin" />
                    ) : (
                      displayInitials
                    )}
                  </AvatarFallback>
                </Avatar>
                {isEditing && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full p-0"
                    onClick={handleAvatarClick}
                    disabled={isChoicing || isSaving}
                  >
                    {isChoicing ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Camera className="h-4 w-4" />
                    )}
                  </Button>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
              <div>
                <h3 className="font-semibold text-lg">{displayFullName}</h3>
                <p className="text-gray-600 flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  {displayUser.role?.name || "No role"}
                </p>
                <Badge variant="secondary" className="mt-1">
                  {displayUser.role?.description || "No description"}
                </Badge>
              </div>
            </CardContent>
          </Card>
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>Personal and contact information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  {isEditing ? (
                    <Input
                      id="firstName"
                      value={editedProfile.firstName || ""}
                      onChange={(e) => setEditedProfile(prev => ({ ...prev, firstName: e.target.value }))}
                    />
                  ) : (
                    <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-md">
                      <User className="h-4 w-4 text-gray-500" />
                      <span>{displayUser.firstName || "Not provided"}</span>
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  {isEditing ? (
                    <Input
                      id="lastName"
                      value={editedProfile.lastName || ""}
                      onChange={(e) => setEditedProfile(prev => ({ ...prev, lastName: e.target.value }))}
                    />
                  ) : (
                    <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-md">
                      <User className="h-4 w-4 text-gray-500" />
                      <span>{displayUser.lastName || "Not provided"}</span>
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="userName">Username</Label>
                  <div className="flex items-center gap-2 p-2 bg-gray-100 rounded-md">
                    <span className="text-gray-600">{displayUser.userName}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="flex items-center gap-2 p-2 bg-gray-100 rounded-md">
                    <Mail className="h-4 w-4 text-gray-500" />
                    <span className="text-gray-600">{displayUser.email}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  {isEditing ? (
                    <Input
                      id="location"
                      value={editedProfile.location || ""}
                      onChange={(e) => setEditedProfile(prev => ({ ...prev, location: e.target.value }))}
                      placeholder="Enter your location"
                    />
                  ) : (
                    <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-md">
                      <MapPin className="h-4 w-4 text-gray-500" />
                      <span>{displayUser.location || "Not provided"}</span>
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="joinDate">Member Since</Label>
                  <div className="flex items-center gap-2 p-2 bg-gray-100 rounded-md">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span className="text-gray-600">
                      {displayUser.createdAt
                        ? new Date(displayUser.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })
                        : "Unknown"
                      }
                    </span>
                  </div>
                </div>
              </div>
              <Separator />
              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                {isEditing ? (
                  <Textarea
                    id="bio"
                    value={editedProfile.bio || ""}
                    onChange={(e) => setEditedProfile(prev => ({ ...prev, bio: e.target.value }))}
                    rows={4}
                    placeholder="Write a few lines about yourself..."
                  />
                ) : (
                  <div className="p-3 bg-gray-50 rounded-md">
                    <p className="text-gray-700">
                      {displayUser.bio || "No bio provided yet."}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
          {/* Role & Permissions Information */}
          <Card>
            <CardHeader>
              <CardTitle>Role & Permissions</CardTitle>
              <CardDescription>Your role and system permissions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Role</Label>
                  <div className="flex items-center gap-2 p-2 bg-blue-50 rounded-md">
                    <Shield className="h-4 w-4 text-blue-600" />
                    <span className="font-medium text-blue-800">{displayUser.role?.name || "No role"}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Role Description</Label>
                  <div className="p-2 bg-gray-50 rounded-md">
                    <span className="text-gray-700">{displayUser.role?.description || "No description"}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Permissions ({displayPermissions.length})</Label>
                <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-2 bg-gray-50 rounded-md">
                  {displayPermissions.map((permission, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {permission}
                    </Badge>
                  ))}
                  {displayPermissions.length === 0 && (
                    <span className="text-gray-500 text-sm">No permissions assigned</span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="skills" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Skills</CardTitle>
              <CardDescription>Manage your skills and expertise</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="">Skill...</div>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
}