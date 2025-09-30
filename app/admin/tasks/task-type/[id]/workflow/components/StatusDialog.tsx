"use client";

import { useState, useEffect } from "react";
import { Search, X, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/app/shared-ui/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/shared-ui/components/ui/select";
import useGetSystemStatuses from "@/app/admin/tasks/status/hooks/useGetSystemStatuses";
import useCreateStatus from "../hooks/useUpsertStatus";
import { WorkflowStatusDto } from "@/auto/task-service";

interface StatusDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingStatus?: WorkflowStatusDto | null;
  taskTypeId: number;
}

// Predefined color palette
const COLORS = [
  "#EF4444", // red-500
  "#F97316", // orange-500
  "#F59E0B", // amber-500
  "#EAB308", // yellow-500
  "#84CC16", // lime-500
  "#22C55E", // green-500
  "#10B981", // emerald-500
  "#14B8A6", // teal-500
  "#06B6D4", // cyan-500
  "#0EA5E9", // sky-500
  "#3B82F6", // blue-500
  "#6366F1", // indigo-500
  "#8B5CF6", // violet-500
  "#A855F7", // purple-500
  "#D946EF", // fuchsia-500
  "#EC4899", // pink-500
  "#6B7280", // gray-500
];

export default function StatusDialog({
  open,
  onOpenChange,
  editingStatus,
  taskTypeId,
}: StatusDialogProps) {
  const [activeTab, setActiveTab] = useState<"existing" | "new">("existing");
  const [searchTerm, setSearchTerm] = useState("");
  const [newStatusName, setNewStatusName] = useState("");
  const [selectedBaseStatus, setSelectedBaseStatus] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState("#6B7280");

  const { data: availableStatuses = [], isLoading, error } = useGetSystemStatuses();
  const { mutate: upsertStatus, isPending: isCreating } = useCreateStatus();

  // Initialize form data when editingStatus changes
  useEffect(() => {
    if (editingStatus) {
      setNewStatusName(editingStatus.name);
      setSelectedBaseStatus(editingStatus.baseStatus?.id?.toString() || "");
      setSelectedColor(editingStatus.color || "#6B7280");
    } else {
      setNewStatusName("");
      setSelectedBaseStatus("");
      setSelectedColor("#6B7280");
    }
  }, [editingStatus]);

  // Sort by order field and then filter by search term
  const filteredStatuses = availableStatuses
    .sort((a, b) => a.order - b.order)
    .filter(status =>
      status.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

  // Update color when base status changes
  useEffect(() => {
    if (selectedBaseStatus) {
      const baseStatus = availableStatuses.find(s => s.id.toString() === selectedBaseStatus);
      if (baseStatus && baseStatus.color) {
        setSelectedColor(baseStatus.color);
      }
    }
  }, [selectedBaseStatus, availableStatuses]);

  const handleAddExistingStatus = (status: any) => {
    const upsertData = {
      id: undefined, // New status
      name: status.name,
      color: status.color,
      baseId: status.id,
      taskTypeId: taskTypeId,
      coordinates: undefined,
    };

    upsertStatus(upsertData, {
      onSuccess: () => {
        onOpenChange(false);
        setSearchTerm("");
      },
      onError: (error) => {
        console.error('Error creating status:', error);
      },
    });
  };

  const handleCreateNewStatus = () => {
    if (newStatusName.trim() && selectedBaseStatus) {
      const upsertData = {
        id: editingStatus?.id, // If editing, use existing id
        name: newStatusName.trim(),
        color: selectedColor,
        baseId: parseInt(selectedBaseStatus),
        taskTypeId: taskTypeId,
        coordinates: editingStatus?.coordinates || undefined,
      };

      upsertStatus(upsertData, {
        onSuccess: () => {
          onOpenChange(false);
          setNewStatusName("");
          setSelectedBaseStatus("");
          setSelectedColor("#6B7280");
        },
        onError: (error) => {
          console.error('Error saving status:', error);
        },
      });
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
    setSearchTerm("");
    setNewStatusName("");
    setSelectedBaseStatus("");
    setSelectedColor("#6B7280");
    setActiveTab("existing");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="text-lg font-semibold">
            {editingStatus ? "Edit status" : "Add a status"}
          </DialogTitle>
          <p className="text-sm text-gray-600 mt-2">
            {editingStatus 
              ? "Modify the status details below."
              : "Statuses capture the stages of your working process. Add more statuses to represent different stages in your team's process."
            }
          </p>
        </DialogHeader>

        {!editingStatus && (
          <div className="px-6">
            {/* Tabs */}
            <div className="flex border-b border-gray-200">
              <button
                className={`px-1 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === "existing"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                onClick={() => setActiveTab("existing")}
              >
                Add existing status
              </button>
              <button
                className={`px-1 py-2 text-sm font-medium border-b-2 transition-colors ml-6 ${activeTab === "new"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                onClick={() => setActiveTab("new")}
              >
                Create new status
              </button>
            </div>
          </div>
        )}

        <div className="px-6 py-4">
          {editingStatus ? (
            // Edit mode - only show the form
            <div className="space-y-4">
              <div>
                <Label htmlFor="editStatusName" className="text-sm font-medium text-gray-700">
                  Status name
                </Label>
                <p className="text-xs text-gray-500 mt-1">
                  The status name that will be displayed as the kanban column title
                </p>
                <Input
                  id="editStatusName"
                  type="text"
                  placeholder="Enter status name"
                  value={newStatusName}
                  onChange={(e) => setNewStatusName(e.target.value)}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="editBaseStatus" className="text-sm font-medium text-gray-700">
                  Base status <span className="text-red-500">*</span>
                </Label>
                <p className="text-xs text-gray-500 mt-1">
                  Core system status that will be displayed in project kanban mode and will be inferred for tasks in this workflow status
                </p>
                <Select value={selectedBaseStatus} onValueChange={setSelectedBaseStatus}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select a base status" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableStatuses
                      .sort((a, b) => a.order - b.order)
                      .map((status) => (
                        <SelectItem key={status.id} value={status.id.toString()}>
                          <div className="flex items-center gap-2">
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: status.color || "#6B7280" }}
                            />
                            <span>{status.name}</span>
                          </div>
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-sm font-medium text-gray-700">Color</Label>
                <div className="mt-2">
                  <div className="flex items-center gap-2 mb-3">
                    <div
                      className="w-8 h-8 rounded-lg border-2 border-gray-300"
                      style={{ backgroundColor: selectedColor }}
                    />
                    <Input
                      type="text"
                      value={selectedColor}
                      onChange={(e) => setSelectedColor(e.target.value)}
                      className="font-mono text-sm"
                      placeholder="#6B7280"
                    />
                  </div>
                  
                  <div className="grid grid-cols-9 gap-2">
                    {COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        className={`w-8 h-8 rounded-lg border-2 hover:scale-110 transition-transform ${
                          selectedColor === color 
                            ? 'border-gray-800 shadow-lg' 
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                        style={{ backgroundColor: color }}
                        onClick={() => setSelectedColor(color)}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : activeTab === "existing" ? (
            <div className="space-y-4">
              <div>
                <Label htmlFor="search" className="text-sm font-medium text-gray-700">
                  Search for a status
                </Label>
                <p className="text-xs text-gray-500 mt-1">
                  Select an existing status to clone it. The selected status will be used as the base status for the new workflow status.
                </p>
                <div className="relative mt-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="search"
                    type="text"
                    placeholder="Search statuses..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Status List */}
              <div className="max-h-64 overflow-y-auto space-y-2">
                {isLoading ? (
                  <div className="text-center py-8 text-gray-500">
                    <p className="text-sm">Loading statuses...</p>
                  </div>
                ) : error ? (
                  <div className="text-center py-8 text-red-500">
                    <p className="text-sm">Error loading statuses</p>
                  </div>
                ) : filteredStatuses.length > 0 ? (
                  filteredStatuses.map((status) => (
                    <div
                      key={status.id}
                      className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
                      onClick={() => handleAddExistingStatus(status)}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: status.color || "#6B7280" }}
                        />
                        <span className="text-sm font-medium text-gray-900">
                          {status.name}
                        </span>
                      </div>
                      <span className="text-xs text-gray-500">ID: {status.id}</span>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p className="text-sm">
                      {searchTerm ? "No statuses found" : "No available statuses"}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <Label htmlFor="newStatusName" className="text-sm font-medium text-gray-700">
                  Status name
                </Label>
                <p className="text-xs text-gray-500 mt-1">
                  The status name that will be displayed as the kanban column title
                </p>
                <Input
                  id="newStatusName"
                  type="text"
                  placeholder="Enter status name"
                  value={newStatusName}
                  onChange={(e) => setNewStatusName(e.target.value)}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="baseStatus" className="text-sm font-medium text-gray-700">
                  Base status <span className="text-red-500">*</span>
                </Label>
                <p className="text-xs text-gray-500 mt-1">
                  Core system status that will be displayed in project kanban mode and will be inferred for tasks in this workflow status
                </p>
                <Select value={selectedBaseStatus} onValueChange={setSelectedBaseStatus}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select a base status" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableStatuses
                      .sort((a, b) => a.order - b.order)
                      .map((status) => (
                        <SelectItem key={status.id} value={status.id.toString()}>
                          <div className="flex items-center gap-2">
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: status.color || "#6B7280" }}
                            />
                            <span>{status.name}</span>
                          </div>
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-sm font-medium text-gray-700">Color</Label>
                <div className="mt-2">
                  <div className="flex items-center gap-2 mb-3">
                    <div
                      className="w-8 h-8 rounded-lg border-2 border-gray-300"
                      style={{ backgroundColor: selectedColor }}
                    />
                    <Input
                      type="text"
                      value={selectedColor}
                      onChange={(e) => setSelectedColor(e.target.value)}
                      className="font-mono text-sm"
                      placeholder="#6B7280"
                    />
                  </div>
                  
                  <div className="grid grid-cols-9 gap-2">
                    {COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        className={`w-8 h-8 rounded-lg border-2 hover:scale-110 transition-transform ${
                          selectedColor === color 
                            ? 'border-gray-800 shadow-lg' 
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                        style={{ backgroundColor: color }}
                        onClick={() => setSelectedColor(color)}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 pt-0">
          <Button variant="outline" onClick={handleCancel} disabled={isCreating}>
            Cancel
          </Button>
          {editingStatus ? (
            <Button
              disabled={!newStatusName.trim() || !selectedBaseStatus || isCreating}
              onClick={handleCreateNewStatus}
            >
              {isCreating ? "Saving..." : "Save Changes"}
            </Button>
          ) : activeTab === "existing" ? (
            <Button
              disabled={isLoading || filteredStatuses.length === 0 || isCreating}
              onClick={() => filteredStatuses.length > 0 && handleAddExistingStatus(filteredStatuses[0])}
            >
              {isCreating ? "Adding..." : "Add"}
            </Button>
          ) : (
            <Button
              disabled={!newStatusName.trim() || !selectedBaseStatus || isCreating}
              onClick={handleCreateNewStatus}
            >
              {isCreating ? "Creating..." : "Create"}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
