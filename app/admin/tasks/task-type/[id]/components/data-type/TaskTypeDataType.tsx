import React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/shared-ui/components/ui/select";
import { DataTypeComponentProps } from "./types";

const TaskTypeDataType: React.FC<DataTypeComponentProps> = ({
  action,
  eventIndex,
  actionIndex,
  field,
  onConfigChange,
  baseData,
}) => {
  const configParams = action.configParams || {};
  const currentValue = configParams[field.name] || "";

  const handleSelectChange = (value: string) => {
    const newConfigParams = {
      ...configParams,
      [field.name]: value
    };
    onConfigChange(eventIndex, actionIndex, newConfigParams);
  };

  if (!baseData?.taskTypes) {
    return (
      <Select disabled>
        <SelectTrigger className="h-8 text-xs">
          <SelectValue placeholder="Loading task types..." />
        </SelectTrigger>
      </Select>
    );
  }

  return (
    <Select value={currentValue} onValueChange={handleSelectChange}>
      <SelectTrigger className="h-8 text-xs">
        <SelectValue placeholder="Select task type" />
      </SelectTrigger>
      <SelectContent>
        {baseData.taskTypes.map((taskType) => (
          <SelectItem key={taskType.id} value={taskType.id.toString()}>
            <div className="flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: taskType.color || "#6B7280" }}
              />
              {taskType.name}
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default TaskTypeDataType;