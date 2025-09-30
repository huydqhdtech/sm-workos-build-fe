import React from "react";
import { DataTypeRenderer, ActionConfigField } from "../../components/data-type";

interface ActionConfigRendererProps {
  taskTypeId: number;
  action: any;
  actionIndex: number;
  taskAction: any;
  onConfigChange: (index: number, configParams: any) => void;
}

const ActionConfigRenderer: React.FC<ActionConfigRendererProps> = ({
  taskTypeId,
  action,
  actionIndex,
  taskAction,
  onConfigChange
}) => {
  if (!taskAction?.configParam) {
    return (
      <div className="text-xs text-muted-foreground italic">
        No configuration parameters required
      </div>
    );
  }

  let actionConfigFields: ActionConfigField[] = [];
  try {
    actionConfigFields = JSON.parse(taskAction.configParam);
  } catch (error) {
    console.error('Error parsing action configParam:', error);
    return (
      <div className="text-xs text-red-500 italic">
        Invalid configuration format
      </div>
    );
  }
  
  if (actionConfigFields.length === 0) {
    return (
      <div className="text-xs text-muted-foreground italic">
        No configuration parameters required
      </div>
    );
  }

  const handleConfigChange = (configParams: any) => {
    onConfigChange(actionIndex, configParams);
  };

  return (
    <DataTypeRenderer
      action={action}
      eventIndex={0} // Not used in transition context
      actionIndex={actionIndex}
      taskTypeId={taskTypeId}
      configFields={actionConfigFields}
      onConfigChange={(eventIndex, actionIndex, updates) => handleConfigChange(updates)}
    />
  );
};

export default ActionConfigRenderer;