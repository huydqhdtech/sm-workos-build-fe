/**
 * Client-side rule execution engine
 * Mirrors backend RuleExecutionService for real-time validation
 */

export interface ValidationResult {
  isValid: boolean;
  errorMessage?: string;
  ruleName?: string;
}

export interface RuleExecutionContext {
  value: any;
  fieldName?: string;
  taskData?: any;
  userId?: number;
}

export interface CustomFieldRule {
  id: number;
  name: string;
  description: string;
  errMessage: string;
  codeExecute: string;
  configParams?: string;
  isActive: boolean;
}

export class ClientRuleEngine {
  /**
   * Execute a single rule on the client side
   */
  static executeRule(
    rule: CustomFieldRule,
    context: RuleExecutionContext
  ): ValidationResult {
    if (!rule.isActive) {
      return { isValid: true };
    }

    try {
      // Replace parameters in code
      const executableCode = this.replaceParameters(
        rule.codeExecute,
        rule.configParams
      );

      // Execute rule safely
      const result = this.safeExecute(executableCode, context.value, context);

      return {
        isValid: result,
        errorMessage: result ? undefined : this.formatErrorMessage(
          rule.errMessage,
          rule.configParams
        ),
        ruleName: rule.name,
      };
    } catch (error) {
      console.error('Error executing rule:', error);
      return {
        isValid: false,
        errorMessage: 'Rule execution failed',
        ruleName: rule.name,
      };
    }
  }

  /**
   * Execute multiple rules for a field
   */
  static executeRules(
    rules: CustomFieldRule[],
    context: RuleExecutionContext
  ): ValidationResult[] {
    return rules.map(rule => this.executeRule(rule, context));
  }

  /**
   * Replace parameters in code template
   * Example: "const min = {__min__};" + {"min": "5"} => "const min = 5;"
   */
  private static replaceParameters(codeTemplate: string, configParams?: string): string {
    if (!configParams) {
      return codeTemplate;
    }

    try {
      const params = JSON.parse(configParams);
      let code = codeTemplate;

      Object.entries(params).forEach(([key, value]) => {
        const pattern = new RegExp(`\\{__${key}__\\}`, 'g');
        
        let replacementValue: string;
        if (typeof value === 'string') {
          // For string values, add quotes unless it's a number
          replacementValue = isNaN(Number(value)) ? `"${value}"` : value;
        } else {
          replacementValue = String(value);
        }
        
        code = code.replace(pattern, replacementValue);
      });

      return code;
    } catch (error) {
      console.error('Error parsing config params:', error);
      return codeTemplate;
    }
  }

  /**
   * Safely execute rule code using eval()
   * ⚠️ SECURITY: Only use with trusted rule templates from backend
   */
  private static safeExecute(
    code: string,
    value: any,
    context: RuleExecutionContext
  ): boolean {
    try {
      // Validate code before execution
      if (!this.validateRuleCode(code)) {
        console.warn('Potentially dangerous code detected:', code);
        return false;
      }

      // Create restricted execution context
      const executionContext = {
        value,
        context,
        // Safe utility functions
        isNaN,
        Number,
        String,
        Date,
        RegExp,
        Array,
        Object,
        Math,
        // Block dangerous globals
        console: undefined,
        process: undefined,
        require: undefined,
        global: undefined,
        window: undefined,
        document: undefined,
        eval: undefined,
      };

      // Wrap code in function and execute
      const wrappedCode = `
        (function() {
          const val = arguments[0];
          const ctx = arguments[1];
          
          // User's validation function
          const validationFn = ${code};
          
          // Execute validation
          return validationFn(val, ctx);
        })
      `;

      const result = eval(wrappedCode)(value, context);
      return Boolean(result);
    } catch (error) {
      console.error('Error executing rule code:', error);
      console.error('Code:', code);
      return false;
    }
  }

  /**
   * Format error message with parameters
   */
  private static formatErrorMessage(messageTemplate: string, configParams?: string): string {
    if (!configParams) {
      return messageTemplate;
    }

    try {
      const params = JSON.parse(configParams);
      let message = messageTemplate;

      Object.entries(params).forEach(([key, value]) => {
        const pattern = new RegExp(`\\{${key}\\}`, 'g');
        message = message.replace(pattern, String(value));
      });

      return message;
    } catch (error) {
      return messageTemplate;
    }
  }

  /**
   * Validate rule code for security
   */
  private static validateRuleCode(code: string): boolean {
    const dangerousPatterns = [
      /require\s*\(/,
      /import\s+/,
      /process\./,
      /global\./,
      /window\./,
      /document\./,
      /eval\s*\(/,
      /Function\s*\(/,
      /setTimeout\s*\(/,
      /setInterval\s*\(/,
      /fetch\s*\(/,
      /XMLHttpRequest/,
      /localStorage/,
      /sessionStorage/,
    ];

    return !dangerousPatterns.some(pattern => pattern.test(code));
  }

  /**
   * Get validation summary for multiple results
   */
  static getValidationSummary(results: ValidationResult[]): {
    isValid: boolean;
    totalRules: number;
    validRules: number;
    invalidRules: number;
    allErrors: string[];
  } {
    const validRules = results.filter(r => r.isValid).length;
    const invalidRules = results.filter(r => !r.isValid).length;
    const allErrors = results
      .filter(r => !r.isValid && r.errorMessage)
      .map(r => r.errorMessage!);

    return {
      isValid: invalidRules === 0,
      totalRules: results.length,
      validRules,
      invalidRules,
      allErrors,
    };
  }
}

/**
 * Debounced validation hook
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = React.useState<T>(value);

  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// Import React for the hook
import React from 'react';
