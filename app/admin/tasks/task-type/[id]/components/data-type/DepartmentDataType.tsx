import React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/shared-ui/components/ui/select";
import { DataTypeComponentProps } from "./types";

const DepartmentDataType: React.FC<DataTypeComponentProps> = ({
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

  if (!baseData?.departments) {
    return (
      <Select disabled>
        <SelectTrigger className="h-8 text-xs">
          <SelectValue placeholder="Loading departments..." />
        </SelectTrigger>
      </Select>
    );
  }

  return (
    <Select value={currentValue} onValueChange={handleSelectChange}>
      <SelectTrigger className="h-8 text-xs">
        <SelectValue placeholder="Select department" />
      </SelectTrigger>
      <SelectContent>
        {baseData.departments.map((department) => (
          <SelectItem key={department.id} value={department.id.toString()}>
            {department.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default DepartmentDataType;