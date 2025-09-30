import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/app/shared-ui/components/ui/label";
import { Switch } from "@/app/shared-ui/components/ui/switch";
import { Trash2, Plus, Settings } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CustomFieldEventDto, DataTypeDto, DataTypeEventDto, CustomFieldEventActionDto } from "@/auto/task-service";
import { TaskActionDto } from "@/auto/iam-service";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/shared-ui/components/ui/select";
import { DataTypeRenderer, ActionConfigField } from "./data-type";

interface EventsConfigurationProps {
  taskTypeId: number;
  actions: TaskActionDto[];
  dataType: DataTypeDto | undefined | null;
  events: CustomFieldEventDto[];
  onEventsChange: (events: CustomFieldEventDto[]) => void;
}

const EventsConfiguration: React.FC<EventsConfigurationProps> = ({
  taskTypeId,
  actions,
  dataType,
  events,
  onEventsChange
}) => {
  const availableEvents = dataType?.events || [];

  const addEvent = (dataTypeEvent: DataTypeEventDto) => {
    if (!dataTypeEvent.id) {
      console.error('DataTypeEvent ID is missing:', dataTypeEvent);
      return;
    }

    const newEvent: CustomFieldEventDto = {
      dataTypeEventId: dataTypeEvent.id,
      configParams: {},
      isActive: true,
      actions: [],
    };

    const updatedEvents = [...events, newEvent];
    onEventsChange(updatedEvents);
  };

  const updateEvent = (eventIndex: number, updates: Partial<CustomFieldEventDto>) => {
    const updatedEvents = events.map((event, index) =>
      index === eventIndex ? { ...event, ...updates } : event
    );
    onEventsChange(updatedEvents);
  };

  const removeEvent = (eventIndex: number) => {
    const filteredEvents = events.filter((_, index) => index !== eventIndex);
    onEventsChange(filteredEvents);
  };

  const addActionToEvent = (eventIndex: number, actionId: number) => {
    const action = actions.find(a => a.id === actionId);
    if (!action) return;

    const newAction: CustomFieldEventActionDto = {
      taskActionId: actionId,
      configParams: {},
      isActive: true,
    };

    const currentEvent = events[eventIndex];
    const updatedActions = [...(currentEvent.actions || []), newAction];
    updateEvent(eventIndex, { actions: updatedActions });
  };

  const updateEventAction = (eventIndex: number, actionIndex: number, updates: Object) => {
    const currentEvent = events[eventIndex];
    const updatedActions = (currentEvent.actions || []).map((action, index) =>
      index === actionIndex ? { ...action, configParams: updates } : action
    );
    
    updateEvent(eventIndex, { actions: updatedActions });
  };

  const removeEventAction = (eventIndex: number, actionIndex: number) => {
    const currentEvent = events[eventIndex];
    const filteredActions = (currentEvent.actions || []).filter((_, index) => index !== actionIndex);
    updateEvent(eventIndex, { actions: filteredActions });
  };

  const getDataTypeEvent = (dataTypeEventId: number) => {
    return availableEvents.find(e => e.id === dataTypeEventId);
  };

  const getTaskAction = (taskActionId: number) => {
    return actions.find(a => a.id === taskActionId);
  };

  const getUsedEventIds = () => {
    return events.map(event => event.dataTypeEventId);
  };

  const getAvailableEvents = () => {
    const usedIds = getUsedEventIds();
    return availableEvents.filter(event => !usedIds.includes(event.id));
  };

  const getAvailableActionsForEvent = (eventIndex: number) => {
    const currentEvent = events[eventIndex];
    const usedActionIds = (currentEvent.actions || []).map(action => action.taskActionId);
    return actions.filter(action => !usedActionIds.includes(action.id));
  };

  // Parse variables from codeExecute string
  const parseVariablesFromCodeExecute = (codeExecute: string): string[] => {
    const variablePattern = /\{__(\w+)__\}/g;
    const variables: string[] = [];
    let match;
    
    while ((match = variablePattern.exec(codeExecute)) !== null) {
      const variableName = match[1];
      if (!variables.includes(variableName)) {
        variables.push(variableName);
      }
    }
    
    return variables;
  };

  const renderEventConfigParams = (event: CustomFieldEventDto, eventIndex: number) => {
    const dataTypeEvent = getDataTypeEvent(event.dataTypeEventId);
    if (!dataTypeEvent?.codeExecute) return null;

    const requiredVariables = parseVariablesFromCodeExecute(dataTypeEvent.codeExecute);
    
    if (requiredVariables.length === 0) {
      return (
        <div className="text-xs text-muted-foreground italic">
          No configuration parameters required
        </div>
      );
    }

    const configParams = event.configParams || {};

    return (
      <div className="space-y-2">
        <Label className="text-xs font-medium">Event Parameters:</Label>
        {requiredVariables.map((variableName) => (
          <div key={variableName} className="flex items-center gap-2">
            <Label className="text-xs text-muted-foreground w-24 flex items-center">
              {variableName}:
              <span className="text-red-500 ml-1">*</span>
            </Label>
            <Input
              type="text"
              value={configParams[variableName] || ''}
              onChange={(e) => {
                const newConfigParams = {
                  ...configParams,
                  [variableName]: e.target.value
                };
                updateEvent(eventIndex, { configParams: newConfigParams });
              }}
              placeholder="Required"
              className="flex-1 text-xs"
              required
            />
          </div>
        ))}
      </div>
    );
  };

  const renderActionConfigParams = (action: CustomFieldEventActionDto, eventIndex: number, actionIndex: number) => {
    const taskAction = getTaskAction(action.taskActionId);
    if (!taskAction?.configParam) return null;

    let actionConfigFields: ActionConfigField[] = [];
    try {
      actionConfigFields = JSON.parse(taskAction.configParam);
    } catch (error) {
      console.error('Error parsing action configParam:', error);
      return (
        <div className="text-xs text-red-500 italic ml-4">
          Invalid configuration format
        </div>
      );
    }
    
    if (actionConfigFields.length === 0) {
      return (
        <div className="text-xs text-muted-foreground italic ml-4">
          No configuration parameters required
        </div>
      );
    }

    return (
      <DataTypeRenderer
        action={action}
        eventIndex={eventIndex}
        actionIndex={actionIndex}
        taskTypeId={taskTypeId}
        configFields={actionConfigFields}
        onConfigChange={updateEventAction}
      />
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center justify-between">
          Events Configuration
          <Badge variant="outline">{dataType?.name || 'No Data Type'}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        
        {/* Add Event Buttons */}
        <div className="flex flex-wrap gap-2">
          {getAvailableEvents().length === 0 ? (
            <div className="text-sm text-muted-foreground italic">
              {availableEvents.length === 0 
                ? "No events available for this data type"
                : "All available events have been added"
              }
            </div>
          ) : (
            getAvailableEvents().map((dataTypeEvent) => (
              <Button
                type="button"
                key={dataTypeEvent.id}
                variant="outline"
                size="sm"
                onClick={() => addEvent(dataTypeEvent)}
                className="text-xs capitalize"
              >
                <Plus className="h-3 w-3 mr-1" />
                {dataTypeEvent.name}
              </Button>
            ))
          )}
        </div>

        {/* Current Events */}
        <div className="space-y-4">
          {events.map((event, eventIndex) => {
            const dataTypeEvent = getDataTypeEvent(event.dataTypeEventId);
            const availableActionsForEvent = getAvailableActionsForEvent(eventIndex);
            
            return (
              <Card key={`${event.dataTypeEventId}-${eventIndex}`} className="border-l-4 border-l-green-500">
                <CardContent className="pt-4">
                  <div className="space-y-4">
                    {/* Event Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={event.isActive ?? true}
                          onCheckedChange={(checked) => updateEvent(eventIndex, { isActive: checked })}
                        />
                        <div>
                          <Label className="font-medium text-sm capitalize">
                            {dataTypeEvent?.name || `Event ID: ${event.dataTypeEventId}`}
                          </Label>
                          {dataTypeEvent?.description && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {dataTypeEvent.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeEvent(eventIndex)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    {/* Event Config Parameters */}
                    {renderEventConfigParams(event, eventIndex)}

                    {/* Actions Section */}
                    <div className="border-t pt-3 space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm font-medium flex items-center gap-2">
                          <Settings className="h-4 w-4" />
                          Actions ({(event.actions || []).length})
                        </Label>
                        
                        {availableActionsForEvent.length > 0 && (
                          <Select onValueChange={(value) => addActionToEvent(eventIndex, parseInt(value))}>
                            <SelectTrigger className="w-48 h-8 text-xs">
                              <SelectValue placeholder="Add Action" />
                            </SelectTrigger>
                            <SelectContent>
                              {availableActionsForEvent.map((action) => (
                                <SelectItem key={action.id} value={action.id.toString()}>
                                  <div className="flex items-center gap-2">
                                    <span className="capitalize">{action.name}</span>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      </div>

                      {/* Actions List */}
                      <div className="space-y-2 ml-4">
                        {(event.actions || []).map((action, actionIndex) => {
                          const taskAction = getTaskAction(action.taskActionId);
                          return (
                            <Card key={`${action.taskActionId}-${actionIndex}`} className="border-l-2 border-l-blue-400">
                              <CardContent className="pt-3 pb-3">
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                      <Switch
                                        checked={action.isActive ?? true}
                                        onCheckedChange={(checked) => updateEventAction(eventIndex, actionIndex, { isActive: checked })}
                                      />
                                      <div>
                                        <Label className="text-sm capitalize">
                                          {taskAction?.name || `Action ID: ${action.taskActionId}`}
                                        </Label>
                                        {taskAction?.description && (
                                          <p className="text-xs text-muted-foreground">
                                            {taskAction.description}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                    
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => removeEventAction(eventIndex, actionIndex)}
                                      className="text-red-600 hover:text-red-700"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </Button>
                                  </div>

                                  <Label className="text-xs font-medium">Action Parameters:</Label>

                                  {/* Action Config Parameters */}
                                  {renderActionConfigParams(action, eventIndex, actionIndex)}
                                </div>
                              </CardContent>
                            </Card>
                          );
                        })}
                        
                        {(event.actions || []).length === 0 && (
                          <div className="text-center py-4 text-muted-foreground border-2 border-dashed rounded">
                            <p className="text-xs">No actions configured</p>
                            <p className="text-xs">Add actions to execute when this event triggers</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {events.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <p className="text-sm">No events configured</p>
            <p className="text-xs">Add events to trigger actions based on field conditions</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default EventsConfiguration;