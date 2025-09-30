"use client";

import { useState, useCallback } from 'react';
import { ApiAuto } from '@/auto';
import { CustomFieldDto } from '@/auto/task-service';

export interface CustomFieldValidationState {
  isValid: boolean;
  errors: string[];
  isValidating: boolean;
  hasValidated: boolean;
}

/**
 * Simplified validation hook using only server-side validation
 */
export function useCustomFieldValidation(customField: CustomFieldDto, taskData?: any) {
  const [validationState, setValidationState] = useState<CustomFieldValidationState>({
    isValid: true,
    errors: [],
    isValidating: false,
    hasValidated: false,
  });

  const validateField = useCallback(async (value: any): Promise<boolean> => {
    if (!customField.id || !value) {
      setValidationState({
        isValid: true,
        errors: [],
        isValidating: false,
        hasValidated: false,
      });
      return true;
    }

    setValidationState(prev => ({
      ...prev,
      isValidating: true,
    }));

    try {
      const response = await ApiAuto.task.task.taskControllerValidateCustomFields({
        customFields: [
          {
            customFieldId: customField.id,
            fieldValue: value,
          },
        ],
        taskData,
      });

      console.log("🔍 Validation API Response:", response.data);

      const result = response.data.results?.[0];
      const isValid = result?.isValid ?? true;
      const errors = result?.errors ?? [];

      console.log("📋 Parsed validation result:", { isValid, errors, result });

      setValidationState({
        isValid,
        errors,
        isValidating: false,
        hasValidated: true,
      });

      return isValid;
    } catch (error) {
      console.error('Validation error:', error);
      setValidationState({
        isValid: false,
        errors: ['Validation failed'],
        isValidating: false,
        hasValidated: true,
      });
      return false;
    }
  }, [customField.id, taskData]);

  const clearValidation = useCallback(() => {
    setValidationState({
      isValid: true,
      errors: [],
      isValidating: false,
      hasValidated: false,
    });
  }, []);

  return {
    validationState,
    validateField,
    clearValidation,
  };
}

/**
 * Hook for validating multiple custom fields at once
 */
export function useMultipleCustomFieldValidation(taskData?: any) {
  const [isValidating, setIsValidating] = useState(false);
  const [validationResults, setValidationResults] = useState<Record<number, CustomFieldValidationState>>({});

  const validateAllFields = useCallback(async (
    customFields: Array<{
      customFieldId: number;
      fieldValue: any;
    }>
  ): Promise<boolean> => {
    if (customFields.length === 0) return true;

    setIsValidating(true);

    try {
      const response = await ApiAuto.task.task.taskControllerValidateCustomFields({
        customFields,
        taskData,
      });

      console.log("🔍 Multi-field Validation API Response:", response.data);

      // Process results
      const results: Record<number, CustomFieldValidationState> = {};
      
      response.data.results?.forEach((result: any) => {
        console.log("📋 Processing result for field:", result.customFieldId, result);
        
        results[result.customFieldId] = {
          isValid: result.isValid,
          errors: result.errors || [],
          isValidating: false,
          hasValidated: true,
        };
      });

      console.log("📊 Final validation results:", results);

      setValidationResults(results);
      setIsValidating(false);

      return response.data.isValid;
    } catch (error) {
      console.error('Multi-field validation error:', error);
      setIsValidating(false);
      return false;
    }
  }, [taskData]);

  const getFieldValidation = useCallback((customFieldId: number): CustomFieldValidationState => {
    return validationResults[customFieldId] || {
      isValid: true,
      errors: [],
      isValidating: false,
      hasValidated: false,
    };
  }, [validationResults]);

  const clearAllValidation = useCallback(() => {
    setValidationResults({});
  }, []);

  return {
    isValidating,
    validationResults,
    validateAllFields,
    getFieldValidation,
    clearAllValidation,
  };
}
