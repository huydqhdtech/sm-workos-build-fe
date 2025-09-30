"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { UpsertProductionDto } from "@/auto/iam-service/models";
import { useCreateProduction } from "../hooks/useCreateProduction";
import { QUERY_KEY } from "@/constants/api";
import { useQueryClient } from "@tanstack/react-query";

interface AddProductionDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AddProductionDialog({
  isOpen,
  onOpenChange,
}: AddProductionDialogProps) {
  const [formData, setFormData] = useState<UpsertProductionDto>({
    name: "",
    description: "",
    icon: "",
    color: "#3B82F6", // Default blue color
  });

  const { mutate: createProduction, isPending } = useCreateProduction();
  const queryClient = useQueryClient();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Production name is required");
      return;
    }

    createProduction(formData, {
      onSuccess: () => {
        toast.success("Production created successfully!");
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEY.Productions],
        });
        onOpenChange(false);
        resetForm();
      },
      onError: (error) => {
        toast.error("Failed to create production");
        console.error("Error creating production:", error);
      },
    });
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      icon: "",
      color: "#3B82F6",
    });
  };

  const handleClose = () => {
    onOpenChange(false);
    resetForm();
  };

  const predefinedColors = [
    "#3B82F6", // Blue
    "#10B981", // Green
    "#F59E0B", // Yellow
    "#EF4444", // Red
    "#8B5CF6", // Purple
    "#F97316", // Orange
    "#06B6D4", // Cyan
    "#84CC16", // Lime
    "#EC4899", // Pink
    "#6B7280", // Gray
  ];

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Production</DialogTitle>
          <DialogDescription>
            Create a new production environment for your project or application.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Production Name *</Label>
            <Input
              id="name"
              placeholder="e.g., My Project, Main App, Dev Environment"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Brief description of this production environment"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="icon">Icon (Optional)</Label>
            <Input
              id="icon"
              placeholder="🚀 or emoji/icon representing your production"
              value={formData.icon}
              onChange={(e) =>
                setFormData({ ...formData, icon: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <Label>Color Theme</Label>
            <div className="flex flex-wrap gap-2">
              {predefinedColors.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={`w-8 h-8 rounded-full border-2 ${
                    formData.color === color
                      ? "border-gray-800"
                      : "border-gray-300"
                  }`}
                  style={{ backgroundColor: color }}
                  onClick={() => setFormData({ ...formData, color })}
                />
              ))}
            </div>
            <Input
              type="color"
              value={formData.color}
              onChange={(e) =>
                setFormData({ ...formData, color: e.target.value })
              }
              className="w-full h-10"
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Creating..." : "Create Production"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
