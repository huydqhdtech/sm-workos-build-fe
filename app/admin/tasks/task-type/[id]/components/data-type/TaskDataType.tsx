import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/shared-ui/components/ui/select";
import { ActionConfigField } from "./types";

interface TaskDataTypeProps {
  action: any;
  eventIndex: number;
  actionIndex: number;
  taskTypeId: number;
  field: ActionConfigField;
  onConfigChange: (eventIndex: number, actionIndex: number, configParams: any) => void;
  availableTasks?: any[];
}

const TaskDataType: React.FC<TaskDataTypeProps> = ({
  action,
  eventIndex,
  actionIndex,
  field,
  onConfigChange,
  availableTasks = [
    { id: 1, name: "Current task" },
    { id: 2, name: "Parent Task" },
    { id: 3, name: "Master Parent Task" },
  ],
}) => {
  const configParams = action.configParams || {};
  const isRequired = field.required === true;

  const handleSelectChange = (value: string) => {
    const newConfigParams = {
      ...configParams,
      [field.name]: value
    };
    onConfigChange(eventIndex, actionIndex, newConfigParams);
  };

  return (
    <Select
      value={configParams[field.name] || ''}
      onValueChange={handleSelectChange}
      required={isRequired}
    >
      <SelectTrigger className="w-full text-xs">
        <SelectValue placeholder={isRequired ? "Select Task..." : "Optional"} />
      </SelectTrigger>
      <SelectContent>
        {!isRequired && (
          <SelectItem value="">
            Optional
          </SelectItem>
        )}
        {availableTasks.map((task) => (
          <SelectItem key={task.id} value={task.id.toString()}>
            {task.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default TaskDataType;