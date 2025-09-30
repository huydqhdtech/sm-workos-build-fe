import React from "react";
import { ActionConfigField } from "./types";

interface TextareaDataTypeProps {
  action: any;
  eventIndex: number;
  actionIndex: number;
  taskTypeId: number;
  field: ActionConfigField;
  onConfigChange: (eventIndex: number, actionIndex: number, configParams: any) => void;
}

const TextareaDataType: React.FC<TextareaDataTypeProps> = ({
  action,
  eventIndex,
  actionIndex,
  field,
  onConfigChange,
}) => {
  const configParams = action.configParams || {};
  const isRequired = field.required === true;

  const handleTextareaChange = (value: string) => {
    const newConfigParams = {
      ...configParams,
      [field.name]: value
    };
    onConfigChange(eventIndex, actionIndex, newConfigParams);
  };

  return (
    <textarea
      value={configParams[field.name] || ''}
      onChange={(e) => handleTextareaChange(e.target.value)}
      placeholder={isRequired ? "Required" : "Optional"}
      className="w-full text-xs p-2 border rounded resize-none"
      rows={3}
      required={isRequired}
    />
  );
};

export default TextareaDataType;