import React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/shared-ui/components/ui/select";
import { DataTypeComponentProps } from "./types";

const SystemStatusDataType: React.FC<DataTypeComponentProps> = ({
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

  if (!baseData?.systemStatus) {
    return (
      <Select disabled>
        <SelectTrigger className="h-8 text-xs">
          <SelectValue placeholder="Loading system statuses..." />
        </SelectTrigger>
      </Select>
    );
  }

  return (
    <Select value={currentValue} onValueChange={handleSelectChange}>
      <SelectTrigger className="h-8 text-xs">
        <SelectValue placeholder="Select system status" />
      </SelectTrigger>
      <SelectContent>
        {baseData.systemStatus.map((status) => (
          <SelectItem key={status.id} value={status.id.toString()}>
            <div className="flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: status.color || "#6B7280" }}
              />
              {status.name}
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default SystemStatusDataType;