"use client";

import React, { useEffect, useRef } from 'react';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { CustomFieldDto } from "@/auto/task-service";
import CustomFieldRenderer from "./CustomFieldRenderer";
import { Control } from "react-hook-form";
import { useCustomFieldValidation } from "../hooks/useCustomFieldValidation";
import { cn } from "@/lib/utils";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface CustomFieldInputProps {
  customField: CustomFieldDto;
  control: Control<any>;
  fieldName: string;
  taskData?: any;
  users?: Array<{ id: number; userName: string }>;
  projects?: Array<{ id: number; name: string }>;
  departments?: Array<{ id: number; name: string }>;
  isFetchingUsers?: boolean;
  isFetchingProjects?: boolean;
  isFetchingDepartments?: boolean;
  className?: string;
  enableRealTimeValidation?: boolean;
  showValidationStatus?: boolean;
  validationState?: {
    isValid: boolean;
    errors: string[];
    isValidating: boolean;
    hasValidated: boolean;
  };
  onValueChange?: (customFieldId: number, value: any) => void;
}

export default function CustomFieldInput({
  customField,
  control,
  fieldName,
  taskData,
  users,
  projects,
  departments,
  isFetchingUsers,
  isFetchingProjects,
  isFetchingDepartments,
  className,
  enableRealTimeValidation = true,
  showValidationStatus = true,
  validationState,
  onValueChange,
}: CustomFieldInputProps) {
  return (
    <FormField
      key={customField.id}
      control={control}
      name={fieldName}
      render={({ field, fieldState }) => {
        // Get validation state from props or use default
        const currentValidationState = validationState || {
          isValid: true,
          errors: [],
          isValidating: false,
          hasValidated: false,
        };

        const hasFormError = fieldState.error;
        const hasValidationError = !currentValidationState.isValid && currentValidationState.hasValidated;
        const isValidating = currentValidationState.isValidating;
        const isValid = currentValidationState.isValid && currentValidationState.hasValidated && field.value;

        // Track previous value to only validate when value actually changes
        const previousValueRef = useRef<string>("");
        
        // Trigger validation ONLY when field value is NEW and different from previous
        useEffect(() => {
          const currentValue = field.value ? field.value.toString().trim() : "";
          const previousValue = previousValueRef.current;
          
          // Only validate if:
          // 1. Real-time validation is enabled
          // 2. onValueChange callback exists
          // 3. Field has actual value (not empty/null/undefined)
          // 4. Custom field ID exists
          // 5. Value is DIFFERENT from previous value (NEW value)
          if (
            enableRealTimeValidation && 
            onValueChange && 
            customField.id &&
            currentValue !== "" &&
            currentValue !== previousValue // 🔑 KEY: Only validate if value changed
          ) {
            const timeoutId = setTimeout(() => {
              console.log("🔄 NEW value detected, triggering validation:", {
                fieldId: customField.id,
                previousValue,
                newValue: currentValue
              });
              onValueChange(customField.id, field.value);
              
              // Update previous value after validation
              previousValueRef.current = currentValue;
            }, 1000); // 1 second debounce

            return () => clearTimeout(timeoutId);
          }
          
          // Update previous value even if we don't validate
          if (currentValue !== previousValue) {
            if (currentValue === "") {
              console.log("🚫 Field became empty, not validating:", customField.id);
            } else if (currentValue === previousValue) {
              console.log("🔄 Same value, skipping validation:", customField.id, currentValue);
            }
            previousValueRef.current = currentValue;
          }
        }, [field.value, customField.id, enableRealTimeValidation, onValueChange]);

        return (
          <FormItem className={className}>
            <FormLabel className="text-sm flex items-center gap-2">
              {customField.name.toUpperCase()}
              {showValidationStatus && (
                <div className="flex items-center gap-1">
                  {isValidating && (
                    <Loader2 className="h-3 w-3 animate-spin text-blue-500" />
                  )}
                  {isValid && !isValidating && (
                    <CheckCircle2 className="h-3 w-3 text-green-500" />
                  )}
                  {hasValidationError && !isValidating && (
                    <AlertCircle className="h-3 w-3 text-red-500" />
                  )}
                </div>
              )}
            </FormLabel>
            
            <p className="text-xs text-muted-foreground mb-2">
              {`Enter value for ${customField.name}`}
            </p>
            
            <FormControl>
              <div className="relative">
                <CustomFieldRenderer
                  customField={customField}
                  value={field.value}
                  onChange={field.onChange}
                  isEditing={true}
                  users={users}
                  projects={projects}
                  departments={departments}
                  isFetchingUsers={isFetchingUsers}
                  isFetchingProjects={isFetchingProjects}
                  isFetchingDepartments={isFetchingDepartments}
                  className={cn(
                    // Base styling
                    "transition-colors",
                    // Validation states
                    hasValidationError && "border-red-500 focus:border-red-500",
                    isValid && "border-green-500 focus:border-green-500",
                    isValidating && "border-blue-500"
                  )}
                />
                
                {/* Validation status indicator */}
                {showValidationStatus && (
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                    {isValidating && (
                      <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                    )}
                    {isValid && !isValidating && (
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                    )}
                    {hasValidationError && !isValidating && (
                      <AlertCircle className="h-4 w-4 text-red-500" />
                    )}
                  </div>
                )}
              </div>
            </FormControl>

            {/* Form validation message (from react-hook-form) */}
            <FormMessage />

            {/* Custom field validation messages - Simple red text */}
            {hasValidationError && currentValidationState.errors.length > 0 && (
              <div className="space-y-1 mt-1">
                {currentValidationState.errors.map((error: string, index: number) => (
                  <p key={index} className="text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {error}
                  </p>
                ))}
              </div>
            )}

            {/* Success message */}
            {isValid && showValidationStatus && (
              <p className="text-sm text-green-600 flex items-center gap-1 mt-1">
                <CheckCircle2 className="h-3 w-3" />
                Valid
              </p>
            )}

            {/* Validation info */}
            {enableRealTimeValidation && customField.rules && customField.rules.length > 0 && (
              <p className="text-xs text-muted-foreground">
                {customField.rules.length} validation rule(s) applied
              </p>
            )}
          </FormItem>
        );
      }}
    />
  );
}

/**
 * Simplified version without real-time validation for better performance
 */
export function SimpleCustomFieldInput({
  customField,
  control,
  fieldName,
  users,
  projects,
  departments,
  isFetchingUsers,
  isFetchingProjects,
  isFetchingDepartments,
  className,
}: Omit<CustomFieldInputProps, 'taskData' | 'enableRealTimeValidation' | 'showValidationStatus'>) {
  return (
    <FormField
      key={customField.id}
      control={control}
      name={fieldName}
      render={({ field }) => (
        <FormItem className={className}>
          <FormLabel className="text-sm">
            {customField.name.toUpperCase()}
          </FormLabel>
          <p className="text-xs text-muted-foreground mb-2">
            {`Enter value for ${customField.name}`}
          </p>
          <FormControl>
            <CustomFieldRenderer
              customField={customField}
              value={field.value}
              onChange={field.onChange}
              isEditing={true}
              users={users}
              projects={projects}
              departments={departments}
              isFetchingUsers={isFetchingUsers}
              isFetchingProjects={isFetchingProjects}
              isFetchingDepartments={isFetchingDepartments}
              className={className}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
