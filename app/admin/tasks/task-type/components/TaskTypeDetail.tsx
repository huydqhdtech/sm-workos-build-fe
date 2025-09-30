"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { DialogFooter } from "@/components/ui/dialog";
import { Edit, Trash2, Calendar, Building2, Palette, Hash } from "lucide-react";
import { TaskTypeDto } from "@/auto/task-service";

interface TaskTypeDetailProps {
  taskType: TaskTypeDto;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
}

export function TaskTypeDetail({
  taskType,
  onEdit,
  onDelete,
  onClose,
}: TaskTypeDetailProps) {
  return (
    <div className="space-y-6">
      {/* Header with Icon and Name */}
      <div className="flex items-center gap-4">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-semibold shadow-lg"
          style={{ backgroundColor: taskType.color, color: "#fff" }}
        >
          {taskType.icon}
        </div>
        <div>
          <h3 className="text-xl font-semibold">{taskType.name}</h3>
          {/* <Badge variant="outline" className="mt-1">
                        <Building2 className="w-3 h-3 mr-1" />
                        {departmentName}
                    </Badge> */}
        </div>
      </div>

      <Separator />

      {/* Details Grid */}
      <div className="grid gap-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Hash className="w-4 h-4" />
              ID
            </div>
            <p className="font-mono text-sm">{taskType.id}</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Palette className="w-4 h-4" />
              Color
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-4 h-4 rounded border"
                style={{ backgroundColor: taskType.color }}
              />
              <span className="font-mono text-sm">{taskType.color}</span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Building2 className="w-4 h-4" />
            Department
          </div>
          {/* <Badge variant="secondary">{departmentName}</Badge> */}
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Calendar className="w-4 h-4" />
              Created At
            </div>
            <p className="text-sm">
              {new Date(taskType.updatedAt).toLocaleDateString()}
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Calendar className="w-4 h-4" />
              Last Updated
            </div>
            <p className="text-sm">
              {new Date(taskType.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      <Separator />

      {/* Usage Statistics (Mock data) */}
      <div className="space-y-3">
        <h4 className="font-medium text-sm">Usage Statistics</h4>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="p-3 bg-muted/50 rounded-lg">
            <div className="text-lg font-semibold">24</div>
            <div className="text-xs text-muted-foreground">Active Tasks</div>
          </div>
          <div className="p-3 bg-muted/50 rounded-lg">
            <div className="text-lg font-semibold">156</div>
            <div className="text-xs text-muted-foreground">Total Created</div>
          </div>
          <div className="p-3 bg-muted/50 rounded-lg">
            <div className="text-lg font-semibold">89%</div>
            <div className="text-xs text-muted-foreground">Completion Rate</div>
          </div>
        </div>
      </div>

      <DialogFooter>
        <div className="flex gap-2 w-full">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Close
          </Button>
          <Button variant="outline" onClick={onEdit} className="flex-1">
            <Edit className="w-4 h-4 mr-2" />
            Edit
          </Button>
          <Button variant="destructive" onClick={onDelete} className="flex-1">
            <Trash2 className="w-4 h-4 mr-2" />
            Delete
          </Button>
        </div>
      </DialogFooter>
    </div>
  );
}
