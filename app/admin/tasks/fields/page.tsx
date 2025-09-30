"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Settings } from "lucide-react";
import TableFields from "./components/TableFields";
import CreateFieldDialog from "./components/CreateFieldDialog";

export default function FieldsPage() {
  const [isAddFieldOpen, setIsAddFieldOpen] = useState(false);
  return (
    <div className="bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto shadow mt-5 rounded-lg overflow-hidden">
        {/* Header Section */}
        <div className="bg-white border-b border-gray-200 rounded-t-lg">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-semibold text-gray-900">System fields</h1>
              </div>
              <div className="flex items-center gap-2">
                {/* <Button variant="outline" size="sm">
                  <Settings className="h-4 w-4" />
                </Button> */}
                <Button 
                  variant="default" 
                  size="sm" 
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-md hover:shadow-lg transition-all duration-200"
                  onClick={() => setIsAddFieldOpen(true)}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Create new field
                </Button>
                {isAddFieldOpen && <CreateFieldDialog onOpenChange={setIsAddFieldOpen} />}
              </div>
            </div>
          </div>
        </div>

        {/* Description Section */}
        <div className="bg-blue-50 border-b border-blue-100">
          <div className="px-6 py-3">
            <p className="text-blue-700 text-sm">
              Manage shared data fields that can be used across all work item types in the project. These fields provide consistent data structure and enable standardized information collection.
            </p>
          </div>
        </div>

        {/* Table Section */}
        <div className="bg-white rounded-b-lg">
          <div className="px-6 py-4">
            <TableFields />
          </div>
        </div>
      </div>
    </div>
  );
}
