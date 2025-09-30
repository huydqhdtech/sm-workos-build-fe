import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/app/shared-ui/components/ui/label";
import { Switch } from "@/app/shared-ui/components/ui/switch";
import { Trash2, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CustomFieldRuleDto, DataTypeDto, DataTypeRuleDto } from "@/auto/task-service";

interface RulesConfigurationProps {
  dataType: DataTypeDto | undefined | null;
  rules: CustomFieldRuleDto[];
  onRulesChange: (rules: CustomFieldRuleDto[]) => void;
}

const RulesConfiguration: React.FC<RulesConfigurationProps> = ({
  dataType,
  rules,
  onRulesChange
}) => {
  const availableRules = dataType?.rules || [];

  const addRule = (dataTypeRule: DataTypeRuleDto) => {
    if (!dataTypeRule.id) {
      console.error('DataTypeRule ID is missing:', dataTypeRule);
      return;
    }

    const newRule: CustomFieldRuleDto = {
      dataTypeRuleId: dataTypeRule.id,
      configParams: {},
      isActive: true,
    };

    const updatedRules = [...rules, newRule];
    onRulesChange(updatedRules);
  };

  const updateRule = (ruleIndex: number, updates: Partial<CustomFieldRuleDto>) => {
    const updatedRules = rules.map((rule, index) =>
      index === ruleIndex ? { ...rule, ...updates } : rule
    );
    onRulesChange(updatedRules);
  };

  const removeRule = (ruleIndex: number) => {
    const filteredRules = rules.filter((_, index) => index !== ruleIndex);
    onRulesChange(filteredRules);
  };

  const getDataTypeRule = (dataTypeRuleId: number) => {
    return availableRules.find(r => r.id === dataTypeRuleId);
  };

  const getUsedRuleIds = () => {
    return rules.map(rule => rule.dataTypeRuleId);
  };

  const getAvailableRules = () => {
    const usedIds = getUsedRuleIds();
    return availableRules.filter(rule => !usedIds.includes(rule.id));
  };

  // Parse variables from codeExecute string
  const parseVariablesFromCodeExecute = (codeExecute: string): string[] => {
    // Pattern để match chính xác {__tenbien__} - phải có __ ở đầu và cuối
    // Ví dụ: {__minLength__} ✓, {minLength} ✗, {function() {}} ✗
    const variablePattern = /\{__(\w+)__\}/g;
    const variables: string[] = [];
    let match;
    
    while ((match = variablePattern.exec(codeExecute)) !== null) {
      const variableName = match[1]; // Lấy phần tenbien (không bao gồm __)
      if (!variables.includes(variableName)) {
        variables.push(variableName);
      }
    }
    
    return variables;
  };

  const renderConfigParams = (rule: CustomFieldRuleDto, ruleIndex: number) => {
    const dataTypeRule = getDataTypeRule(rule.dataTypeRuleId);
    if (!dataTypeRule?.codeExecute) return null;

    // Parse required variables từ codeExecute
    const requiredVariables = parseVariablesFromCodeExecute(dataTypeRule.codeExecute);
    
    // Nếu không có biến nào cần config thì không hiển thị gì
    if (requiredVariables.length === 0) {
      return (
        <div className="text-xs text-muted-foreground italic">
          No configuration parameters required
        </div>
      );
    }

    // Chỉ làm việc với required variables, bỏ qua configParams hiện có
    const configParams = rule.configParams || {};

    return (
      <div className="space-y-2">
        <Label className="text-xs font-medium">Parameters:</Label>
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
                updateRule(ruleIndex, { configParams: newConfigParams });
              }}
              placeholder="Required"
              className="flex-1 text-xs"
              required
            />
          </div>
        ))}
        
        {/* Code Execute Preview */}
        {/* <div className="mt-3 p-2 bg-gray-50 rounded border">
          <Label className="text-xs font-medium block mb-1">Rule Logic:</Label>
          <code className="text-xs text-gray-700 whitespace-pre-wrap">
            {dataTypeRule.codeExecute}
          </code>
        </div> */}
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center justify-between">
          Rules Configuration
          <Badge variant="outline">{dataType?.name || 'No Data Type'}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        
        {/* Add Rule Buttons */}
        <div className="flex flex-wrap gap-2">
          {getAvailableRules().length === 0 ? (
            <div className="text-sm text-muted-foreground italic">
              {availableRules.length === 0 
                ? "No rules available for this data type"
                : "All available rules have been added"
              }
            </div>
          ) : (
            getAvailableRules().map((dataTypeRule) => (
              <Button
                type="button"
                key={dataTypeRule.id}
                variant="outline"
                size="sm"
                onClick={() => addRule(dataTypeRule)}
                className="text-xs capitalize"
              >
                <Plus className="h-3 w-3 mr-1" />
                {dataTypeRule.name}
              </Button>
            ))
          )}
        </div>

        {/* Current Rules */}
        <div className="space-y-3 grid grid-cols-1 gap-3">
          {rules.filter((rule) => rule.dataTypeRuleId > 0).map((rule, index) => {
            const dataTypeRule = getDataTypeRule(rule.dataTypeRuleId);
            return (
              <Card key={`${rule.dataTypeRuleId}-${index}`} className="border-l-4 border-l-blue-500 !mt-0">
                <CardContent className="pt-4">
                  <div className="flex items-start gap-4">
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={rule.isActive ?? true}
                            onCheckedChange={(checked) => updateRule(index, { isActive: checked })}
                          />
                          <Label className="font-medium text-sm capitalize">
                            {dataTypeRule?.name || `Rule ID: ${rule.dataTypeRuleId}`}
                          </Label>
                        </div>

                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeRule(index)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      {dataTypeRule?.description && (
                        <p className="text-xs text-muted-foreground">
                          {dataTypeRule.description}
                        </p>
                      )}

                      {/* Config Parameters */}
                      {renderConfigParams(rule, index)}

                      {/* Error Message */}
                      {/* {dataTypeRule?.errMessage && (
                        <div className="flex items-center gap-2">
                          <Label className="text-xs text-muted-foreground">Error Message:</Label>
                          <div className="flex-1 text-xs p-2 bg-gray-50 rounded border">
                            {dataTypeRule.errMessage}
                          </div>
                        </div>
                      )} */}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {rules.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <p className="text-sm">No rules configured</p>
            <p className="text-xs">Add rules to validate this field</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RulesConfiguration;