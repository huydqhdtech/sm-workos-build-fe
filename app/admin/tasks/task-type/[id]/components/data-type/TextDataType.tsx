import React from "react";
import { Input } from "@/components/ui/input";
import { ActionConfigField } from "./types";

interface TextDataTypeProps {
  action: any;
  eventIndex: number;
  actionIndex: number;
  taskTypeId: number;
  field: ActionConfigField;
  onConfigChange: (eventIndex: number, actionIndex: number, configParams: any) => void;
}

const TextDataType: React.FC<TextDataTypeProps> = ({
  action,
  eventIndex,
  actionIndex,
  field,
  onConfigChange,
}) => {
  const configParams = action.configParams || {};
  const isRequired = field.required === true;

  const handleInputChange = (value: string) => {
    const newConfigParams = {
      ...configParams,
      [field.name]: value
    };
    onConfigChange(eventIndex, actionIndex, newConfigParams);
  };

  return (
    <Input
      type="text"
      value={configParams[field.name] || ''}
      onChange={(e) => handleInputChange(e.target.value)}
      placeholder={isRequired ? "Required" : "Optional"}
      className="w-full text-xs"
      required={isRequired}
    />
  );
};

export default TextDataType;