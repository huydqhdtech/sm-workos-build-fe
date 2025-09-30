"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import useGetSystemStatuses from "./hooks/useGetSystemStatuses";
import dynamic from "next/dynamic";
import TableSystemStatus from "./components/TableSystemStatus";
const SystemStatusDialog = dynamic(
  () => import("./components/SystemStatusDialog"),
  {
    ssr: false,
  },
);

export default function WorkflowStatusPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const {
    data: systemStatuses,
    isPending: isFetching,
    error,
  } = useGetSystemStatuses();

  if (error) {
    return (
      <div className="bg-gray-50 p-6">
        <div className="max-w-6xl mx-auto shadow mt-5 rounded-lg overflow-hidden">
          <div className="bg-white">
            <div className="px-6 py-4">
              <div className="flex flex-col items-center gap-4">
                <div className="text-center">
                  <h3 className="text-lg font-semibold">
                    Failed to load workflow statuses
                  </h3>
                  <p className="text-muted-foreground">{error.message}</p>
                </div>
                <Button onClick={() => window.location.reload()}>Retry</Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto shadow mt-5 rounded-lg overflow-hidden">
        {/* Header Section */}
        <div className="bg-white border-b border-gray-200 rounded-t-lg">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-semibold text-gray-900">System statuses</h1>
              </div>
              <div className="flex items-center gap-2">
                <Button 
                  variant="default" 
                  size="sm" 
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-md hover:shadow-lg transition-all duration-200"
                  disabled={isFetching}
                  onClick={() => setIsCreateDialogOpen(true)}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Status
                </Button>
                {isCreateDialogOpen && (
                  <SystemStatusDialog
                    isOpen={isCreateDialogOpen}
                    onOpenChange={setIsCreateDialogOpen}
                    existingStatuses={systemStatuses}
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Description Section */}
        <div className="bg-blue-50 border-b border-blue-100">
          <div className="px-6 py-3">
            <p className="text-blue-700 text-sm">
              Manage system statuses by workflow for your application. These statuses correspond to Kanban columns that users see when viewing tasks in project mode. Each status represents a different stage in the task lifecycle and will be displayed as separate columns in the Kanban board interface.
            </p>
          </div>
        </div>

        {/* Table Section */}
        <div className="bg-white rounded-b-lg">
          <div className="px-6 py-4">
            <TableSystemStatus
              systemStatuses={systemStatuses}
              isFetching={isFetching}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
