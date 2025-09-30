import React, { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/shared-ui/components/ui/select";
import { Button } from "@/app/shared-ui/components/ui/button";
import { RefreshCw, Settings } from "lucide-react";
import { DataTypeComponentProps } from "./types";
import useGetCustomFieldWithTaskType from "@/app/(dashboard)/tasks/hooks/queries/useGetCustomFieldWithTaskType";

const CustomFieldDataType: React.FC<DataTypeComponentProps> = ({
  action,
  eventIndex,
  actionIndex,
  taskTypeId,
  field,
  onConfigChange,
  baseData,
}) => {
  const configParams = action.configParams || {};
  const currentValue = configParams[field.name] || "";
  const [selectedTaskTypeId, setSelectedTaskTypeId] = useState<number>(taskTypeId);
  const [showTaskTypeDropdown, setShowTaskTypeDropdown] = useState(false);

  // Get custom fields for the selected task type
  const { data: customFields, isLoading: isLoadingCustomFields } = useGetCustomFieldWithTaskType(selectedTaskTypeId);

  const handleSelectChange = (value: string) => {
    const newConfigParams = {
      ...configParams,
      [field.name]: value
    };
    onConfigChange(eventIndex, actionIndex, newConfigParams);
  };

  const handleTaskTypeChange = (newTaskTypeId: string) => {
    const taskTypeIdNumber = parseInt(newTaskTypeId);
    setSelectedTaskTypeId(taskTypeIdNumber);
    setShowTaskTypeDropdown(false);
    
    // Clear current custom field selection when task type changes
    const newConfigParams = {
      ...configParams,
      [field.name]: ""
    };
    onConfigChange(eventIndex, actionIndex, newConfigParams);
  };

  // Use custom fields from the hook result if available, otherwise fall back to baseData
  const currentCustomFields = customFields || baseData?.customFields;
  const isLoading = isLoadingCustomFields || !currentCustomFields;

  if (isLoading) {
    return (
      <div className="flex items-center gap-2">
        <Select disabled>
          <SelectTrigger className="h-8 text-xs flex-1">
            <SelectValue placeholder="Loading custom fields..." />
          </SelectTrigger>
        </Select>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled
          className="h-8 px-2"
        >
          <RefreshCw className="h-3 w-3 animate-spin" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Select value={currentValue} onValueChange={handleSelectChange}>
        <SelectTrigger className="h-8 text-xs flex-1">
          <SelectValue placeholder="Select custom field" />
        </SelectTrigger>
        <SelectContent>
          {currentCustomFields?.map((customField) => (
            <SelectItem key={customField.id} value={customField.id.toString()}>
              <div className="flex flex-col">
                <span className="font-medium">{customField.name}</span>
                <span className="text-xs text-muted-foreground">
                  {customField.dataType?.name}
                </span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      
      {/* Task Type Selector Button */}
      <div className="relative">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setShowTaskTypeDropdown(!showTaskTypeDropdown)}
          className="h-8 px-2"
          title="Change Task Type"
        >
          <Settings className="h-3 w-3" />
        </Button>
        
        {showTaskTypeDropdown && (
          <div className="absolute top-full right-0 mt-1 z-50 bg-white border rounded-md shadow-lg min-w-[200px]">
            <div className="p-2 border-b">
              <span className="text-xs font-medium text-muted-foreground">Select Task Type</span>
            </div>
            <div className="max-h-48 overflow-y-auto">
              {baseData?.taskTypes?.map((taskType) => (
                <button
                  key={taskType.id}
                  type="button"
                  className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-100 flex items-center gap-2 ${
                    selectedTaskTypeId === taskType.id ? 'bg-blue-50 text-blue-700' : ''
                  }`}
                  onClick={() => handleTaskTypeChange(taskType.id.toString())}
                >
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: taskType.color || "#6B7280" }}
                  />
                  {taskType.name}
                  {selectedTaskTypeId === taskType.id && (
                    <span className="ml-auto text-xs text-blue-600">✓</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      
      {/* Overlay to close dropdown when clicking outside */}
      {showTaskTypeDropdown && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setShowTaskTypeDropdown(false)}
        />
      )}
    </div>
  );
};

export default CustomFieldDataType;