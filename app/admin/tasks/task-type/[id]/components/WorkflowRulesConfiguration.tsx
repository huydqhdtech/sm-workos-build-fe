import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/app/shared-ui/components/ui/switch";
import { Trash2, Plus } from "lucide-react";
import { WorkflowRule, WorkflowRuleType } from "../types/workflowTypes";

interface WorkflowRulesConfigurationProps {
  rules: WorkflowRule[];
  onRulesChange: (rules: WorkflowRule[]) => void;
  availableFields?: any[]; // Custom fields available in the task type
}

const ruleTypes: { value: WorkflowRuleType; label: string; description: string }[] = [
  {
    value: 'required_fields',
    label: 'Required Fields',
    description: 'Require specific fields to have values before transition'
  },
  {
    value: 'user_permission',
    label: 'User Permission',
    description: 'Check if user has specific permissions'
  },
  {
    value: 'condition',
    label: 'Condition',
    description: 'Apply conditional logic based on field values'
  },
  {
    value: 'time_constraint',
    label: 'Time Constraint',
    description: 'Apply time-based restrictions'
  },
  {
    value: 'field_validation',
    label: 'Field Validation',
    description: 'Validate field values against specific criteria'
  },
  {
    value: 'approval_required',
    label: 'Approval Required',
    description: 'Require approval from specific users or roles'
  },
  {
    value: 'assignee_check',
    label: 'Assignee Check',
    description: 'Check if transition is allowed for current assignee'
  }
];

export default function WorkflowRulesConfiguration({
  rules,
  onRulesChange,
  availableFields = []
}: WorkflowRulesConfigurationProps) {
  const addRule = () => {
    const newRule: WorkflowRule = {
      id: `rule-${Date.now()}`,
      name: `Rule ${rules.length + 1}`,
      type: 'required_fields',
      config: {},
      active: true
    };
    onRulesChange([...rules, newRule]);
  };

  const updateRule = (index: number, updates: Partial<WorkflowRule>) => {
    const updatedRules = [...rules];
    updatedRules[index] = { ...updatedRules[index], ...updates };
    onRulesChange(updatedRules);
  };

  const removeRule = (index: number) => {
    onRulesChange(rules.filter((_, i) => i !== index));
  };

  const renderRuleConfig = (rule: WorkflowRule, index: number) => {
    switch (rule.type) {
      case 'required_fields':
        return (
          <div className="space-y-2">
            <Label>Required Fields</Label>
            <Select
              value={rule.config.fields?.join(',') || ''}
              onValueChange={(value) => {
                updateRule(index, {
                  config: { ...rule.config, fields: value.split(',').filter(Boolean) }
                });
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select required fields" />
              </SelectTrigger>
              <SelectContent>
                {availableFields.map((field) => (
                  <SelectItem key={field.id} value={field.name}>
                    {field.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );

      case 'user_permission':
        return (
          <div className="space-y-2">
            <Label>Required Permission</Label>
            <Input
              value={rule.config.permission || ''}
              onChange={(e) => {
                updateRule(index, {
                  config: { ...rule.config, permission: e.target.value }
                });
              }}
              placeholder="e.g., task.manage, task.approve"
            />
          </div>
        );

      case 'condition':
        return (
          <div className="space-y-2">
            <Label>Condition Expression</Label>
            <Input
              value={rule.config.expression || ''}
              onChange={(e) => {
                updateRule(index, {
                  config: { ...rule.config, expression: e.target.value }
                });
              }}
              placeholder="e.g., priority == 'High' && assignee != null"
            />
          </div>
        );

      case 'time_constraint':
        return (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Minimum Duration (hours)</Label>
              <Input
                type="number"
                value={rule.config.minHours || ''}
                onChange={(e) => {
                  updateRule(index, {
                    config: { ...rule.config, minHours: parseInt(e.target.value) || 0 }
                  });
                }}
                placeholder="0"
              />
            </div>
            <div>
              <Label>Maximum Duration (hours)</Label>
              <Input
                type="number"
                value={rule.config.maxHours || ''}
                onChange={(e) => {
                  updateRule(index, {
                    config: { ...rule.config, maxHours: parseInt(e.target.value) || 0 }
                  });
                }}
                placeholder="0"
              />
            </div>
          </div>
        );

      case 'field_validation':
        return (
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Field</Label>
                <Select
                  value={rule.config.field || ''}
                  onValueChange={(value) => {
                    updateRule(index, {
                      config: { ...rule.config, field: value }
                    });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select field" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableFields.map((field) => (
                      <SelectItem key={field.id} value={field.name}>
                        {field.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Validation Rule</Label>
                <Input
                  value={rule.config.validation || ''}
                  onChange={(e) => {
                    updateRule(index, {
                      config: { ...rule.config, validation: e.target.value }
                    });
                  }}
                  placeholder="e.g., > 0, != empty, matches /^[A-Z]/"
                />
              </div>
            </div>
          </div>
        );

      case 'approval_required':
        return (
          <div className="space-y-2">
            <Label>Approvers (comma separated emails or roles)</Label>
            <Input
              value={rule.config.approvers || ''}
              onChange={(e) => {
                updateRule(index, {
                  config: { ...rule.config, approvers: e.target.value }
                });
              }}
              placeholder="user@example.com, admin, manager"
            />
          </div>
        );

      case 'assignee_check':
        return (
          <div className="space-y-2">
            <Label>Allowed Assignees</Label>
            <Select
              value={rule.config.assigneeType || 'any'}
              onValueChange={(value) => {
                updateRule(index, {
                  config: { ...rule.config, assigneeType: value }
                });
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select assignee type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any assignee</SelectItem>
                <SelectItem value="current">Current assignee only</SelectItem>
                <SelectItem value="reporter">Reporter only</SelectItem>
                <SelectItem value="specific">Specific users</SelectItem>
              </SelectContent>
            </Select>
            {rule.config.assigneeType === 'specific' && (
              <Input
                value={rule.config.specificUsers || ''}
                onChange={(e) => {
                  updateRule(index, {
                    config: { ...rule.config, specificUsers: e.target.value }
                  });
                }}
                placeholder="user1@example.com, user2@example.com"
              />
            )}
          </div>
        );

      default:
        return <div>No configuration needed</div>;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Transition Rules</h3>
        <Button onClick={addRule} size="sm">
          <Plus className="h-4 w-4 mr-1" />
          Add Rule
        </Button>
      </div>

      {rules.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <p>No rules configured</p>
          <p className="text-sm">Rules will be evaluated before allowing this transition</p>
        </div>
      ) : (
        <div className="space-y-4">
          {rules.map((rule, index) => (
            <div key={rule.id} className="border rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4 flex-1">
                  <div className="flex-1">
                    <Label>Rule Name</Label>
                    <Input
                      value={rule.name}
                      onChange={(e) => updateRule(index, { name: e.target.value })}
                      placeholder="Rule name"
                    />
                  </div>
                  <div className="flex-1">
                    <Label>Rule Type</Label>
                    <Select
                      value={rule.type}
                      onValueChange={(value: WorkflowRuleType) => 
                        updateRule(index, { type: value, config: {} })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ruleTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            <div>
                              <div className="font-medium">{type.label}</div>
                              <div className="text-sm text-muted-foreground">{type.description}</div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={rule.active}
                      onCheckedChange={(checked) => updateRule(index, { active: checked })}
                    />
                    <Label>Active</Label>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeRule(index)}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              {renderRuleConfig(rule, index)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}