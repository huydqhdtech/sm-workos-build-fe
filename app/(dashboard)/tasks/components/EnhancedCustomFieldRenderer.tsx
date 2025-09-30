"use client";

import React, { useState, useEffect } from 'react';
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { CalendarIcon, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { CustomFieldDto } from "@/auto/task-service";
import { useCustomFieldValidation } from "../hooks/useCustomFieldValidation";
import { ClientRuleEngine } from "../services/clientRuleEngine";

interface EnhancedCustomFieldRendererProps {
  customField: CustomFieldDto;
  value: any;
  onChange: (value: any) => void;
  isEditing?: boolean;
  users?: Array<{ id: number; userName: string }>;
  projects?: Array<{ id: number; name: string }>;
  departments?: Array<{ id: number; name: string }>;
  isFetchingUsers?: boolean;
  isFetchingProjects?: boolean;
  isFetchingDepartments?: boolean;
  className?: string;
  enableClientValidation?: boolean;
  showValidationStatus?: boolean;
  taskData?: any;
}

export default function EnhancedCustomFieldRenderer({
  customField,
  value,
  onChange,
  isEditing = false,
  users = [],
  projects = [],
  departments = [],
  isFetchingUsers = false,
  isFetchingProjects = false,
  isFetchingDepartments = false,
  className,
  enableClientValidation = true,
  showValidationStatus = true,
  taskData,
}: EnhancedCustomFieldRendererProps) {
  const [localValue, setLocalValue] = useState(value);
  const [clientValidationResult, setClientValidationResult] = useState<{
    isValid: boolean;
    errors: string[];
  }>({ isValid: true, errors: [] });

  // Server-side validation hook
  const { validationState, validateField } = useCustomFieldValidation(customField, taskData);

  // Client-side validation effect
  useEffect(() => {
    if (enableClientValidation && customField.rules && localValue) {
      try {
        const rules = customField.rules.map((rule, index) => ({
          id: index, // Use index as ID since rule.id might not exist
          name: rule.dataTypeRule?.name || 'Unknown',
          description: rule.dataTypeRule?.description || '',
          errMessage: rule.dataTypeRule?.errMessage || 'Validation failed',
          codeExecute: rule.dataTypeRule?.codeExecute || 'function() { return true; }',
          configParams: rule.configParams,
          isActive: rule.isActive ?? true,
        }));

        const context = {
          value: localValue,
          fieldName: customField.name,
          taskData,
        };

        const results = ClientRuleEngine.executeRules(rules, context);
        const summary = ClientRuleEngine.getValidationSummary(results);

        setClientValidationResult({
          isValid: summary.isValid,
          errors: summary.allErrors,
        });
      } catch (error) {
        console.error('Client validation error:', error);
        setClientValidationResult({
          isValid: false,
          errors: ['Client validation failed'],
        });
      }
    } else {
      setClientValidationResult({ isValid: true, errors: [] });
    }
  }, [localValue, customField, taskData, enableClientValidation]);

  // Handle value change with debounced server validation
  const handleValueChange = async (newValue: any) => {
    setLocalValue(newValue);
    onChange(newValue);

    // Trigger server validation after a delay
    if (newValue && newValue.toString().trim()) {
      setTimeout(() => {
        validateField(newValue);
      }, 500);
    }
  };

  // Determine validation status
  const isClientValid = clientValidationResult.isValid;
  const isServerValid = validationState.isValid;
  const isValidating = validationState.isValidating;
  const hasValidated = validationState.hasValidated;
  
  const showSuccess = isClientValid && isServerValid && hasValidated && localValue;
  const showError = (!isClientValid || !isServerValid) && (clientValidationResult.errors.length > 0 || validationState.errors.length > 0);
  const allErrors = [...clientValidationResult.errors, ...validationState.errors];

  // Get validation icon
  const getValidationIcon = () => {
    if (isValidating) {
      return <Loader2 className="h-4 w-4 animate-spin text-blue-500" />;
    }
    if (showSuccess) {
      return <CheckCircle2 className="h-4 w-4 text-green-500" />;
    }
    if (showError) {
      return <AlertCircle className="h-4 w-4 text-red-500" />;
    }
    return null;
  };

  // Get input styling based on validation
  const getInputClassName = () => {
    return cn(
      "transition-colors",
      className,
      showError && "border-red-500 focus:border-red-500",
      showSuccess && "border-green-500 focus:border-green-500",
      isValidating && "border-blue-500"
    );
  };

  if (!isEditing) {
    // Display mode - show formatted value
    return (
      <div className="text-sm">
        {value || <span className="text-muted-foreground">Not set</span>}
      </div>
    );
  }

  // Render different input types based on data type
  const renderInput = () => {
    const baseType = customField.dataType?.baseType?.toLowerCase();

    switch (baseType) {
      case 'text':
        return (
          <div className="relative">
            <Input
              value={localValue || ''}
              onChange={(e) => handleValueChange(e.target.value)}
              placeholder={`Enter ${customField.name.toLowerCase()}`}
              className={getInputClassName()}
            />
            {showValidationStatus && (
              <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                {getValidationIcon()}
              </div>
            )}
          </div>
        );

      case 'textarea':
        return (
          <div className="relative">
            <Textarea
              value={localValue || ''}
              onChange={(e) => handleValueChange(e.target.value)}
              placeholder={`Enter ${customField.name.toLowerCase()}`}
              className={getInputClassName()}
              rows={3}
            />
            {showValidationStatus && (
              <div className="absolute right-2 top-2 pointer-events-none">
                {getValidationIcon()}
              </div>
            )}
          </div>
        );

      case 'number':
        return (
          <div className="relative">
            <Input
              type="number"
              value={localValue || ''}
              onChange={(e) => handleValueChange(e.target.value)}
              placeholder={`Enter ${customField.name.toLowerCase()}`}
              className={getInputClassName()}
            />
            {showValidationStatus && (
              <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                {getValidationIcon()}
              </div>
            )}
          </div>
        );

      case 'email':
        return (
          <div className="relative">
            <Input
              type="email"
              value={localValue || ''}
              onChange={(e) => handleValueChange(e.target.value)}
              placeholder={`Enter ${customField.name.toLowerCase()}`}
              className={getInputClassName()}
            />
            {showValidationStatus && (
              <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                {getValidationIcon()}
              </div>
            )}
          </div>
        );

      case 'date':
        return (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !localValue && "text-muted-foreground",
                  getInputClassName()
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {localValue ? format(new Date(localValue), "PPP") : "Pick a date"}
                {showValidationStatus && (
                  <div className="ml-auto">
                    {getValidationIcon()}
                  </div>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={localValue ? new Date(localValue) : undefined}
                onSelect={(date) => handleValueChange(date?.toISOString())}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        );

      case 'select':
      case 'user':
        const options = baseType === 'user' ? users : 
                      customField.name.toLowerCase().includes('project') ? projects :
                      customField.name.toLowerCase().includes('department') ? departments : [];
        
        return (
          <Select value={localValue?.toString()} onValueChange={handleValueChange}>
            <SelectTrigger className={getInputClassName()}>
              <SelectValue placeholder={`Select ${customField.name.toLowerCase()}`} />
              {showValidationStatus && getValidationIcon()}
            </SelectTrigger>
            <SelectContent>
              {options.map((option: any) => (
                <SelectItem key={option.id} value={option.id.toString()}>
                  {option.userName || option.name || `Option ${option.id}`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      default:
        return (
          <div className="relative">
            <Input
              value={localValue || ''}
              onChange={(e) => handleValueChange(e.target.value)}
              placeholder={`Enter ${customField.name.toLowerCase()}`}
              className={getInputClassName()}
            />
            {showValidationStatus && (
              <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                {getValidationIcon()}
              </div>
            )}
          </div>
        );
    }
  };

  return (
    <div className="space-y-2">
      {renderInput()}
      
      {/* Validation Messages - Red error text */}
      {showError && allErrors.length > 0 && (
        <div className="space-y-1 mt-1">
          {allErrors.map((error, index) => (
            <p key={index} className="text-sm text-red-600 flex items-center gap-1">
              <AlertCircle className="h-3 w-3" />
              {error}
            </p>
          ))}
        </div>
      )}

      {/* Success Message */}
      {showSuccess && (
        <p className="text-sm text-green-600 flex items-center gap-1 mt-1">
          <CheckCircle2 className="h-3 w-3" />
          Valid
        </p>
      )}

      {/* Validation Info */}
      {enableClientValidation && customField.rules && customField.rules.length > 0 && (
        <p className="text-xs text-muted-foreground">
          {customField.rules.length} validation rule(s) • Client + Server validation
        </p>
      )}
    </div>
  );
}
