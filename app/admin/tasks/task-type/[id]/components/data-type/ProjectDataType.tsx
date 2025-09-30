import React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/shared-ui/components/ui/select";
import { DataTypeComponentProps } from "./types";

const ProjectDataType: React.FC<DataTypeComponentProps> = ({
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
          <SelectValue placeholder="Loading projects..." />
        </SelectTrigger>
      </Select>
    );
  }

  return (
    <Select value={currentValue} onValueChange={handleSelectChange}>
      <SelectTrigger className="h-8 text-xs">
        <SelectValue placeholder="Select project" />
      </SelectTrigger>
      <SelectContent>
        {baseData.taskTypes.map((project) => (
          <SelectItem key={project.id} value={project.id.toString()}>
            {project.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default ProjectDataType;