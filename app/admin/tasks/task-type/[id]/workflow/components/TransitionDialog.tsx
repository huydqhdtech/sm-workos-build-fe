
"use client";

import React, { useState, useEffect } from "react";
import { connectionPoints, isConnectionPointUsed, rectW, rectH, pad } from "./workflowConstants";
import useCreateTransition from "../hooks/useCreateTransition";
import { ArrowRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/app/shared-ui/components/ui/label";
import { Checkbox } from "@/app/shared-ui/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/shared-ui/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/app/shared-ui/components/ui/dialog";
import { WorkflowStatusConnectDto } from "@/auto/iam-service";
import { UpsertWorkflowConnectRuleDto } from "@/auto/iam-service";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/shared-ui/components/ui/tabs";
import useFilterFieldWithTaskType from "../../hooks/useFilterFieldWithTaskType";
import RulesConfiguration from "../../components/RulesConfiguration";
import useGetDataTypes from "@/app/admin/tasks/fields/hooks/useGetDataType";
import { CustomFieldDto } from "@/auto/task-service";
import ActionConfigRenderer from "./ActionConfigRenderer";

interface TransitionDialogProps {
  open: boolean;
  taskTypeId: number;
  onOpenChange: (open: boolean) => void;
  onAddTransition: (transition: any) => void;
  availableStatuses?: any[];
  pendingTransition?: {fromId: string, toId: string} | null;
  usedConnectionPoints?: { [statusId: string]: string[] };
  editingConnection?: WorkflowStatusConnectDto | null;
}

export default function TransitionDialog({
  open,
  taskTypeId,
  onOpenChange,  
  onAddTransition,
  availableStatuses = [],
  pendingTransition = null,
  usedConnectionPoints = {},
  editingConnection = null
}: TransitionDialogProps) {
  const { data: customFields, isPending: isFieldsPending } = useFilterFieldWithTaskType({
    page: 1,
    limit: 100,
    taskTypeId
  });

  const { data: dataTypes, isLoading: isLoadingDataTypes } = useGetDataTypes();

  const { mutate: createTransition, isPending: isCreating } = useCreateTransition();
  const isPending = isCreating;
  const [fromStatus, setFromStatus] = useState("");
  const [toStatus, setToStatus] = useState("");
  const [transitionName, setTransitionName] = useState("");
  const [fromConnection, setFromConnection] = useState("");
  const [toConnection, setToConnection] = useState("");
  const [isBidirectional, setIsBidirectional] = useState(false);
  
  // New state for rules, actions and tabs
  const [activeTab, setActiveTab] = useState("information");
  const [rules, setRules] = useState<UpsertWorkflowConnectRuleDto[]>([]);
  const [actions, setActions] = useState<any[]>([]);
  
  const fromStatusOptions = [...availableStatuses];

  // Set pre-selected values when pendingTransition or editingConnection is provided
  useEffect(() => {
    if (editingConnection && open) {
      // Populate form with existing connection data for editing
      setFromStatus(editingConnection.startWorkflowStatusId.toString());
      setToStatus(editingConnection.endWorkflowStatusId.toString());
      setTransitionName(editingConnection.name || "");
      setFromConnection(editingConnection.pointStart.toString() || "");
      setToConnection(editingConnection.pointEnd.toString() || "");
      setIsBidirectional(editingConnection.isBidirectional || false);
      
      // Set rules from existing connection
      if (editingConnection.rules && editingConnection.rules.length > 0) {
        const convertedRules: UpsertWorkflowConnectRuleDto[] = editingConnection.rules.map(rule => ({
          customFieldId: rule.customFieldId,
          dataTypeRuleId: rule.dataTypeRuleId,
          configParams: typeof rule.configParams === 'string' 
            ? JSON.parse(rule.configParams) 
            : rule.configParams,
          isActive: rule.isActive
        }));
        setRules(convertedRules);
      } else {
        setRules([]);
      }

      // Set actions from existing connection
      if (editingConnection.actions && editingConnection.actions.length > 0) {
        const convertedActions = editingConnection.actions.map(action => ({
          taskActionId: action.taskActionId,
          actionPosition: action.actionPosition,
          configParams: typeof action.configParams === 'string' 
            ? JSON.parse(action.configParams) 
            : action.configParams,
          isActive: action.isActive
        }));
        setActions(convertedActions);
      } else {
        setActions([]);
      }
    } else if (pendingTransition && open) {
      setFromStatus(pendingTransition.fromId);
      setToStatus(pendingTransition.toId);
      // Generate default transition name
      const fromName = pendingTransition.fromId === "START" ? "START" : 
        availableStatuses.find(s => s.id.toString() === pendingTransition.fromId)?.name || "Unknown";
      const toName = availableStatuses.find(s => s.id.toString() === pendingTransition.toId)?.name || "Unknown";
      setTransitionName(`${fromName} to ${toName}`);
      setRules([]);
      setActions([]);
    } else if (!pendingTransition && !editingConnection && open) {
      setFromStatus("");
      setToStatus("");
      setTransitionName("");
      setFromConnection("");
      setToConnection("");
      setIsBidirectional(false);
      setRules([]);
      setActions([]);
      setActiveTab("information");
    }
  }, [pendingTransition, editingConnection, open, availableStatuses]);

  const handleCreate = () => {
    if (isFormValid) {
      const transitionData = {
        pointStart: fromConnection,
        pointEnd: toConnection,
        name: transitionName.trim(),
        isBidirectional,
        startWorkflowStatusId: Number(fromStatus),
        endWorkflowStatusId: Number(toStatus),
        rules: rules.filter(r => r.dataTypeRuleId > 0),
        actions: actions.filter(a => a.taskActionId > 0)
      };
      
      createTransition(transitionData, {
        onSuccess: () => {
          if (onAddTransition) onAddTransition(transitionData);
          handleClose();
        },
      });
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    setFromStatus("");
    setToStatus("");
    setTransitionName("");
    setFromConnection("");
    setToConnection("");
    setIsBidirectional(false);
    setRules([]);
    setActions([]);
    setActiveTab("information");
  };

  // Helper functions for rules management
  const addNewRule = () => {
    const newRule: UpsertWorkflowConnectRuleDto = {
      customFieldId: 0,
      dataTypeRuleId: 0,
      configParams: {},
      isActive: true
    };
    setRules([...rules, newRule]);
  };

  const updateRule = (index: number, updatedRule: Partial<UpsertWorkflowConnectRuleDto>) => {
    const newRules = [...rules];
    newRules[index] = { ...newRules[index], ...updatedRule };
    setRules(newRules);
  };

  const removeRule = (index: number) => {
    const newRules = rules.filter((_, i) => i !== index);
    setRules(newRules);
  };

  const getDataTypeById = (id: number) => {
    if (!dataTypes || !id) return null;
    return dataTypes.dataTypes.find(dt => dt.id === id);
  };

  const getCustomFieldById = (id: number) => {
    if (!customFields || !id) return null;
    return customFields.find((field: any) => field.id === id);
  };

  // Helper functions for actions management
  const addNewAction = () => {
    const newAction = {
      taskActionId: 0,
      actionPosition: "before", // default position
      configParams: {},
      isActive: true
    };
    setActions([...actions, newAction]);
  };

  const updateAction = (index: number, updatedAction: any) => {
    const newActions = [...actions];
    newActions[index] = { ...newActions[index], ...updatedAction };
    setActions(newActions);
  };

  const updateActionConfig = (index: number, configParams: any) => {
    updateAction(index, { configParams });
  };

  const removeAction = (index: number) => {
    const newActions = actions.filter((_, i) => i !== index);
    setActions(newActions);
  };

  const getTaskActionById = (id: number) => {
    if (!dataTypes?.actions || !id) return null;
    return dataTypes.actions.find((action: any) => action.id === id);
  };

  const isFormValid = fromStatus && toStatus && transitionName.trim() && fromStatus !== toStatus && fromConnection && toConnection;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="text-lg font-semibold">
            {editingConnection ? 'Edit transition' : pendingTransition ? 'Confirm transition' : 'Create transition'}
          </DialogTitle>
          <p className="text-sm text-gray-600 mt-2">
            {editingConnection 
              ? 'Update the transition details and settings.'
              : pendingTransition 
              ? 'Confirm the transition details between the selected statuses.'
              : 'Transitions connect statuses. They represent actions people take to move issues through your workflow. They also appear as drop zones when people drag cards across your project\'s board.'
            }
          </p>
        </DialogHeader>

        <div className="px-6 py-4">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="information">Information</TabsTrigger>
              <TabsTrigger value="rules">
                Rules {rules.length > 0 && <span className="ml-1 bg-blue-500 text-white text-xs rounded-full px-1">{rules.length}</span>}
              </TabsTrigger>
              <TabsTrigger value="actions">
                Actions {actions.length > 0 && <span className="ml-1 bg-green-500 text-white text-xs rounded-full px-1">{actions.length}</span>}
              </TabsTrigger>
            </TabsList>

            {/* Tab 1: Information */}
            <TabsContent value="information" className="mt-6 space-y-4">
              {/* Transition Name */}
              <div>
            <Label htmlFor="transitionName" className="text-sm font-medium text-gray-700">
              Name
            </Label>
            <Input
              id="transitionName"
              type="text"
              placeholder="Give your transition a name"
              value={transitionName}
              onChange={(e) => setTransitionName(e.target.value)}
              className="mt-1"
            />
            <p className="text-xs text-gray-500 mt-1">
              {pendingTransition 
                ? 'You can customize the transition name or keep the default.'
                : 'Tip: Name your transition as an action people take to move an issue, like "start work" or "merge".'
              }
            </p>
          </div>

          {/* From and To Status Selection */}
          <div className="grid grid-cols-[1fr_auto_1fr] gap-3 items-end">
            <div>
              <Label htmlFor="fromStatus" className="text-sm font-medium text-gray-700">
                From status
              </Label>
              <Select value={fromStatus} onValueChange={setFromStatus} disabled={!!pendingTransition || !!editingConnection}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select from status" />
                </SelectTrigger>
                <SelectContent>
                  {fromStatusOptions.map((status) => (
                    <SelectItem key={status.id} value={status.id.toString()}>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: status.color || "#6B7280" }}
                        />
                        {status.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <ArrowRight className="h-4 w-4 text-gray-400 mb-2" />

            <div>
              <Label htmlFor="toStatus" className="text-sm font-medium text-gray-700">
                To status
              </Label>
              <Select value={toStatus} onValueChange={setToStatus} disabled={!!pendingTransition || !!editingConnection}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select to status" />
                </SelectTrigger>
                <SelectContent>
                  {availableStatuses.map((status) => (
                    <SelectItem
                      key={status.id}
                      value={status.id.toString()}
                      disabled={status.id.toString() === fromStatus}
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: status.color || "#6B7280" }}
                        />
                        {status.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>



          {/* Connection Points Selection - trực quan */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium text-gray-700 mb-2 block">
                From status connection point
                <span className="text-xs text-gray-500 font-normal ml-2">(Red points are already in use)</span>
              </Label>
              <div className="relative" style={{ width: rectW + pad * 2, height: rectH + pad * 2, margin: '0 auto' }}>
                <div className="absolute" style={{
                  left: pad, top: pad, width: rectW, height: rectH,
                  background: '#f3f4f6', border: '2px solid #cbd5e1', borderRadius: 8,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', fontSize: 12
                }}>
                  From
                </div>
                {connectionPoints.map((pt) => {
                  const hasFromStatus = fromStatus && fromStatus.trim() !== '';
                  const isUsed = hasFromStatus && isConnectionPointUsed(fromStatus, pt.value, usedConnectionPoints);
                  const isDisabled = !hasFromStatus || !!isUsed;
                  
                  return (
                    <button
                      key={pt.value}
                      type="button"
                      disabled={isDisabled}
                      className={`absolute w-5 h-5 rounded-full border-2 flex items-center justify-center text-xs font-bold transition
                        ${fromConnection === pt.value ? 'bg-blue-500 border-blue-700 text-white' : 
                          isUsed ? 'bg-red-100 border-red-300 text-red-500' : 
                          'bg-white border-gray-400 text-gray-700'}
                        ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100'}
                      `}
                      style={{ left: pt.x, top: pt.y, transform: 'translate(-50%, -50%)' }}
                      onClick={() => !isDisabled && setFromConnection(pt.value)}
                      title={isUsed ? 'This connection point is already in use' : ''}
                    >
                      {pt.value}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <Label className="text-sm font-medium text-gray-700 mb-2 block">
                To status connection point
                <span className="text-xs text-gray-500 font-normal ml-2">(Red points are already in use)</span>
              </Label>
              <div className="relative" style={{ width: rectW + pad * 2, height: rectH + pad * 2, margin: '0 auto' }}>
                <div className="absolute" style={{
                  left: pad, top: pad, width: rectW, height: rectH,
                  background: '#f3f4f6', border: '2px solid #cbd5e1', borderRadius: 8,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', fontSize: 12
                }}>
                  To
                </div>
                {connectionPoints.map((pt) => {
                  const hasToStatus = toStatus && toStatus.trim() !== '';
                  const isUsed = hasToStatus && isConnectionPointUsed(toStatus, pt.value, usedConnectionPoints);
                  const isDisabled = !hasToStatus || !!isUsed;
                  
                  return (
                    <button
                      key={pt.value}
                      type="button"
                      disabled={isDisabled}
                      className={`absolute w-5 h-5 rounded-full border-2 flex items-center justify-center text-xs font-bold transition
                        ${toConnection === pt.value ? 'bg-blue-500 border-blue-700 text-white' : 
                          isUsed ? 'bg-red-100 border-red-300 text-red-500' : 
                          'bg-white border-gray-400 text-gray-700'}
                        ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100'}
                      `}
                      style={{ left: pt.x, top: pt.y, transform: 'translate(-50%, -50%)' }}
                      onClick={() => !isDisabled && setToConnection(pt.value)}
                      title={isUsed ? 'This connection point is already in use' : ''}
                    >
                      {pt.value}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bidirectional Checkbox - English, with description */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <Checkbox id="isBidirectional" checked={isBidirectional} onCheckedChange={v => setIsBidirectional(!!v)} />
              <Label htmlFor="isBidirectional" className="text-sm font-medium text-gray-700 select-none cursor-pointer">
                Bidirectional connection
              </Label>
            </div>
            <span className="text-xs text-gray-500 pl-6">
              If this option is checked, the connection will be applied in both directions (A→B and B→A) with the same settings.
            </span>
          </div>
        </TabsContent>

      {/* Tab 2: Rules */}
      <TabsContent value="rules" className="mt-6 space-y-4">
        <div>
          <Label className="text-sm font-medium text-gray-700 mb-3 block">
            Rules Configuration
          </Label>
          <p className="text-xs text-gray-500 mb-4">
            Configure validation rules for this transition. You can add multiple rules for different custom fields.
          </p>
        </div>

        {/* Rules Grid */}
        <div className="grid grid-cols-2 gap-4">
          {rules.map((rule, index) => (
            <div key={index} className="p-4 border rounded-lg bg-gray-50 space-y-4">
              {/* Custom Field Selection */}
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-1 block">
                  Custom Field
                </Label>
                <Select 
                  value={rule.customFieldId?.toString() || ""} 
                  onValueChange={(value) => updateRule(index, { customFieldId: parseInt(value) })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select custom field" />
                  </SelectTrigger>
                  <SelectContent>
                    {customFields?.map((field: CustomFieldDto) => (
                      <SelectItem key={field.id} value={field.id.toString()}>
                        {field.name} ({field.dataType?.name})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Rule Configuration */}
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-1 block">
                  Rule Configuration
                </Label>
                {rule.customFieldId ? (
                  <RulesConfiguration
                    dataType={(() => {
                      const customField = getCustomFieldById(rule.customFieldId);
                      return customField ? getDataTypeById(customField.dataTypeId) : null;
                    })()}
                    rules={[rule]}
                    onRulesChange={(newRules) => {
                      if (newRules.length > 0) {
                        const target = newRules.length > 1 ? newRules[1] : newRules[0];
                        updateRule(index, {
                          dataTypeRuleId: target.dataTypeRuleId,
                          configParams: target.configParams,
                          isActive: target.isActive
                        });
                      } else {
                        updateRule(index, {
                          dataTypeRuleId: 0,
                          configParams: {},
                          isActive: false
                        });
                      }
                    }}
                  />
                ) : (
                  <div className="h-10 bg-muted/30 rounded border-2 border-dashed flex items-center justify-center">
                    <span className="text-xs text-muted-foreground">Select field first</span>
                  </div>
                )}
              </div>

              {/* Remove Rule Button */}
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => removeRule(index)}
                  className="h-8 w-8 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}

          {/* Add New Rule Button - Positioned after the last rule */}
          <div className="p-4 border-2 border-dashed rounded-lg bg-gray-50/50 flex items-center justify-center">
            <Button
              type="button"
              variant="outline"
              onClick={addNewRule}
              className="border-2 border-dashed"
            >
              + Add Rule
            </Button>
          </div>
        </div>

        {rules.length === 0 && (
          <div className="p-6 bg-muted/30 rounded-lg border-2 border-dashed text-center">
            <p className="text-sm text-muted-foreground">
              No rules configured yet. Click "Add Rule" to get started.
            </p>
          </div>
        )}
      </TabsContent>

      {/* Tab 3: Actions */}
      <TabsContent value="actions" className="mt-6 space-y-4">
        <div>
          <Label className="text-sm font-medium text-gray-700 mb-3 block">
            Actions Configuration
          </Label>
          <p className="text-xs text-gray-500 mb-4">
            Configure actions that will be executed during this transition. Actions can run before, after, or both before and after the transition.
          </p>
        </div>

        {/* Actions Grid */}
        <div className="grid grid-cols-2 gap-4">
          {actions.map((action, index) => (
            <div key={index} className="p-4 border rounded-lg bg-gray-50 space-y-4">
              {/* Action Selection */}
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-1 block">
                  Action
                </Label>
                <Select 
                  value={action.taskActionId > 0 ? action.taskActionId.toString() : ""} 
                  onValueChange={(value) => updateAction(index, { taskActionId: parseInt(value) })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select action" />
                  </SelectTrigger>
                  <SelectContent>
                    {dataTypes?.actions?.map((taskAction: any) => (
                      <SelectItem key={taskAction.id} value={taskAction.id.toString()}>
                        {taskAction.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Action Position Selection - chỉ hiển thị khi đã chọn action */}
              {action.taskActionId > 0 && (
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-1 block">
                    Action Position
                  </Label>
                  <Select 
                    value={action.actionPosition || "before"} 
                    onValueChange={(value) => updateAction(index, { actionPosition: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select position" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="before">Before Transition</SelectItem>
                      <SelectItem value="after">After Transition</SelectItem>
                      <SelectItem value="both">Before & After Transition</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Action Config Parameters - chỉ hiển thị khi đã chọn action */}
              {action.taskActionId > 0 && (
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-1 block">
                    Configuration Parameters
                  </Label>
                  <ActionConfigRenderer
                    taskTypeId={taskTypeId}
                    action={action}
                    actionIndex={index}
                    taskAction={getTaskActionById(action.taskActionId)}
                    onConfigChange={updateActionConfig}
                  />
                </div>
              )}

              {/* Remove Action Button */}
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => removeAction(index)}
                  className="h-8 w-8 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}

          {/* Add New Action Button - Positioned after the last action */}
          <div className="p-4 border-2 border-dashed rounded-lg bg-gray-50/50 flex items-center justify-center">
            <Button
              type="button"
              variant="outline"
              onClick={addNewAction}
              className="border-2 border-dashed"
            >
              + Add Action
            </Button>
          </div>
        </div>

        {actions.length === 0 && (
          <div className="p-6 bg-muted/30 rounded-lg border-2 border-dashed text-center">
            <p className="text-sm text-muted-foreground">
              No actions configured yet. Click "Add Action" to get started.
            </p>
          </div>
        )}
      </TabsContent>
    </Tabs>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 pt-0">
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            disabled={!isFormValid || isPending}
            onClick={handleCreate}
          >
            {isPending ? 'Saving...' : (editingConnection ? 'Update' : pendingTransition ? 'Confirm' : 'Create')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
