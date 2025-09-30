"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Plus,
} from "lucide-react";
import useGetTaskTypes from "./hooks/useGetTaskTypes";
import dynamic from "next/dynamic";
import TableTaskType from "./components/TaskTypeTable";
import useGetDepartments from "../../teams/department/hooks/useGetDepartments";
const UpsertTaskTypeDialog = dynamic(
  () => import("./components/popups/UpsertTaskTypeDialog"),
  {
    ssr: false,
    loading: () => <div>Loading...</div>,
  },
);

export default function TaskTypesPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  // Using custom hooks
  const { data: taskTypes, isPending: isFetching, error } = useGetTaskTypes();
  const { data: departments, isPending: isFetchingDepartments, error: departmentsError } = useGetDepartments();

  if (error || departmentsError) {
    return (
      <div className="bg-gray-50 p-6">
        <div className="max-w-6xl mx-auto shadow mt-5 rounded-lg overflow-hidden">
          <div className="bg-white">
            <div className="px-6 py-4">
              <div className="flex flex-col items-center gap-4">
                <div className="text-center">
                  <h3 className="text-lg font-semibold">
                    Failed to load task types
                  </h3>
                  <p className="text-muted-foreground">{error?.message || departmentsError?.message}</p>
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
                <h1 className="text-2xl font-semibold text-gray-900">Task Types</h1>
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
                  Add Task Type
                </Button>
                {isCreateDialogOpen && (
                  <UpsertTaskTypeDialog
                    departments={departments || []}
                    isOpen={isCreateDialogOpen}
                    onOpenChange={setIsCreateDialogOpen}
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
              Manage task types and categories for your organization. Task types help categorize different kinds of work and can be assigned to specific departments to organize workflows effectively.
            </p>
          </div>
        </div>

        {/* Table Section */}
        <div className="bg-white rounded-b-lg">
          <div className="px-6 py-4">
            <TableTaskType
              taskTypes={taskTypes}
              departments={departments}
              isFetching={isFetching}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
