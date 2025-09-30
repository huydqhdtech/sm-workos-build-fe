// Field Rule Types
export interface FieldRule {
  id: string;
  type: string;
  value: any;
  message?: string;
}

export interface FieldEvent {
  id: string;
  type: string;
  operator?: string; // Comparison operator (equals, contains, greaterThan, etc.)
  value?: any; // Comparison value
  compareValue?: any; // Secondary comparison value (for range conditions)
  actions: FieldAction[];
}

export interface FieldAction {
  id: string;
  category: 'internal' | 'external' | 'module';
  type: string;
  target?: string;
  value: any;
  config?: any; // Additional configuration for complex actions
}

// Data type specific rules and events configuration
export const DATA_TYPE_CONFIG = {
  Text: {
    rules: [
      { type: 'required', label: 'Required', hasValue: false },
      { type: 'minLength', label: 'Minimum Length', hasValue: true, valueType: 'number' },
      { type: 'maxLength', label: 'Maximum Length', hasValue: true, valueType: 'number' },
      { type: 'pattern', label: 'Pattern (Regex)', hasValue: true, valueType: 'text' },
      { type: 'custom', label: 'Custom Validation', hasValue: true, valueType: 'text' }
    ],
    events: [
      { 
        type: 'textContains', 
        label: 'Text Contains',
        operators: ['contains', 'notContains', 'startsWith', 'endsWith'],
        requiresValue: true,
        valueType: 'text'
      },
      { 
        type: 'textEquals', 
        label: 'Text Equals',
        operators: ['equals', 'notEquals'],
        requiresValue: true,
        valueType: 'text'
      },
      { 
        type: 'textLength', 
        label: 'Text Length',
        operators: ['equals', 'greaterThan', 'lessThan', 'between'],
        requiresValue: true,
        valueType: 'number'
      },
      { 
        type: 'textPattern', 
        label: 'Text Pattern Match',
        operators: ['matches', 'notMatches'],
        requiresValue: true,
        valueType: 'regex'
      }
    ]
  },
  Number: {
    rules: [
      { type: 'required', label: 'Required', hasValue: false },
      { type: 'min', label: 'Minimum Value', hasValue: true, valueType: 'number' },
      { type: 'max', label: 'Maximum Value', hasValue: true, valueType: 'number' },
      { type: 'integer', label: 'Integer Only', hasValue: false },
      { type: 'positive', label: 'Positive Only', hasValue: false }
    ],
    events: [
      { 
        type: 'numberEquals', 
        label: 'Number Equals',
        operators: ['equals', 'notEquals'],
        requiresValue: true,
        valueType: 'number'
      },
      { 
        type: 'numberCompare', 
        label: 'Number Compare',
        operators: ['greaterThan', 'lessThan', 'greaterOrEqual', 'lessOrEqual'],
        requiresValue: true,
        valueType: 'number'
      },
      { 
        type: 'numberRange', 
        label: 'Number Range',
        operators: ['between', 'notBetween'],
        requiresValue: true,
        valueType: 'range'
      },
      { 
        type: 'numberMultiple', 
        label: 'Multiple Of',
        operators: ['multipleOf', 'notMultipleOf'],
        requiresValue: true,
        valueType: 'number'
      }
    ]
  },
  Email: {
    rules: [
      { type: 'required', label: 'Required', hasValue: false },
      { type: 'domain', label: 'Allowed Domains', hasValue: true, valueType: 'text' },
      { type: 'blacklist', label: 'Blacklisted Domains', hasValue: true, valueType: 'text' }
    ],
    events: [
      { 
        type: 'emailValid', 
        label: 'Email Validity',
        operators: ['isValid', 'isInvalid'],
        requiresValue: false
      },
      { 
        type: 'emailDomain', 
        label: 'Email Domain',
        operators: ['domainEquals', 'domainContains', 'domainIn'],
        requiresValue: true,
        valueType: 'text'
      }
    ]
  },
  Date: {
    rules: [
      { type: 'required', label: 'Required', hasValue: false },
      { type: 'minDate', label: 'Minimum Date', hasValue: true, valueType: 'date' },
      { type: 'maxDate', label: 'Maximum Date', hasValue: true, valueType: 'date' },
      { type: 'businessDays', label: 'Business Days Only', hasValue: false },
      { type: 'weekends', label: 'Weekends Only', hasValue: false }
    ],
    events: [
      { 
        type: 'dateEquals', 
        label: 'Date Equals',
        operators: ['equals', 'notEquals'],
        requiresValue: true,
        valueType: 'date'
      },
      { 
        type: 'dateCompare', 
        label: 'Date Compare',
        operators: ['before', 'after', 'onOrBefore', 'onOrAfter'],
        requiresValue: true,
        valueType: 'date'
      },
      { 
        type: 'dateRange', 
        label: 'Date Range',
        operators: ['between', 'notBetween'],
        requiresValue: true,
        valueType: 'dateRange'
      },
      { 
        type: 'dateDay', 
        label: 'Day of Week',
        operators: ['isDayOfWeek', 'isNotDayOfWeek'],
        requiresValue: true,
        valueType: 'dayOfWeek'
      }
    ]
  },
  Textarea: {
    rules: [
      { type: 'required', label: 'Required', hasValue: false },
      { type: 'minLength', label: 'Minimum Length', hasValue: true, valueType: 'number' },
      { type: 'maxLength', label: 'Maximum Length', hasValue: true, valueType: 'number' },
      { type: 'wordCount', label: 'Word Count Limit', hasValue: true, valueType: 'number' }
    ],
    events: [
      { 
        type: 'textAreaLength', 
        label: 'Text Length',
        operators: ['equals', 'greaterThan', 'lessThan', 'between'],
        requiresValue: true,
        valueType: 'number'
      },
      { 
        type: 'textAreaWords', 
        label: 'Word Count',
        operators: ['equals', 'greaterThan', 'lessThan', 'between'],
        requiresValue: true,
        valueType: 'number'
      },
      { 
        type: 'textAreaContains', 
        label: 'Contains Text',
        operators: ['contains', 'notContains', 'startsWith', 'endsWith'],
        requiresValue: true,
        valueType: 'text'
      }
    ]
  },
  Select: {
    rules: [
      { type: 'required', label: 'Required', hasValue: false },
      { type: 'multiSelect', label: 'Multiple Selection', hasValue: false },
      { type: 'minSelections', label: 'Minimum Selections', hasValue: true, valueType: 'number' },
      { type: 'maxSelections', label: 'Maximum Selections', hasValue: true, valueType: 'number' }
    ],
    events: [
      { 
        type: 'selectValue', 
        label: 'Selected Value',
        operators: ['equals', 'notEquals', 'contains', 'in', 'notIn'],
        requiresValue: true,
        valueType: 'text'
      },
      { 
        type: 'selectCount', 
        label: 'Selection Count',
        operators: ['equals', 'greaterThan', 'lessThan', 'between'],
        requiresValue: true,
        valueType: 'number'
      }
    ]
  },
  Checkbox: {
    rules: [
      { type: 'required', label: 'Required', hasValue: false },
      { type: 'mustCheck', label: 'Must Be Checked', hasValue: false }
    ],
    events: [
      { 
        type: 'checkboxState', 
        label: 'Checkbox State',
        operators: ['isChecked', 'isUnchecked'],
        requiresValue: false
      }
    ]
  },
  Radio: {
    rules: [
      { type: 'required', label: 'Required', hasValue: false }
    ],
    events: [
      { type: 'onChange', label: 'On Change' },
      { type: 'onSelect', label: 'On Select' }
    ]
  }
} as const;

// Action categories
export const ACTION_CATEGORIES = {
  internal: {
    label: 'Internal Task Type Actions',
    description: 'Actions that modify fields or task status within this task type',
    color: 'blue'
  },
  external: {
    label: 'External Independent Actions', 
    description: 'Actions that operate independently like webhooks or scripts',
    color: 'green'
  },
  module: {
    label: 'Module Connected Actions',
    description: 'Actions connected from other modules (coming soon)',
    color: 'purple'
  }
} as const;

// Internal task type actions
export const INTERNAL_ACTION_TYPES = [
  { 
    type: 'setFieldValue', 
    label: 'Set Field Value', 
    requiresTarget: true, 
    requiresValue: true,
    targetType: 'field',
    description: 'Set the value of another field'
  },
  { 
    type: 'clearFieldValue', 
    label: 'Clear Field Value', 
    requiresTarget: true, 
    requiresValue: false,
    targetType: 'field',
    description: 'Clear the value of another field'
  },
  { 
    type: 'showField', 
    label: 'Show Field', 
    requiresTarget: true, 
    requiresValue: false,
    targetType: 'field',
    description: 'Make another field visible'
  },
  { 
    type: 'hideField', 
    label: 'Hide Field', 
    requiresTarget: true, 
    requiresValue: false,
    targetType: 'field',
    description: 'Hide another field'
  },
  { 
    type: 'enableField', 
    label: 'Enable Field', 
    requiresTarget: true, 
    requiresValue: false,
    targetType: 'field',
    description: 'Enable another field for editing'
  },
  { 
    type: 'disableField', 
    label: 'Disable Field', 
    requiresTarget: true, 
    requiresValue: false,
    targetType: 'field',
    description: 'Disable another field from editing'
  },
  { 
    type: 'changeTaskStatus', 
    label: 'Change Task Status', 
    requiresTarget: true, 
    requiresValue: false,
    targetType: 'status',
    description: 'Change the workflow status of the task'
  }
] as const;

// External independent actions
export const EXTERNAL_ACTION_TYPES = [
  { 
    type: 'webhookCall', 
    label: 'Webhook Call', 
    requiresTarget: false, 
    requiresValue: true,
    valueType: 'url',
    description: 'Send HTTP request to external webhook'
  },
  { 
    type: 'customScript', 
    label: 'Custom JavaScript', 
    requiresTarget: false, 
    requiresValue: true,
    valueType: 'script',
    description: 'Execute custom JavaScript code'
  },
  { 
    type: 'showNotification', 
    label: 'Show Notification', 
    requiresTarget: false, 
    requiresValue: true,
    valueType: 'text',
    description: 'Display a notification message'
  },
  { 
    type: 'redirectPage', 
    label: 'Redirect Page', 
    requiresTarget: false, 
    requiresValue: true,
    valueType: 'url',
    description: 'Redirect user to another page'
  }
] as const;

// Module connected actions (placeholder for future)
export const MODULE_ACTION_TYPES = [
  {
    type: 'placeholder',
    label: 'Coming Soon',
    requiresTarget: false,
    requiresValue: false,
    description: 'Module connected actions will be available soon',
    disabled: true
  }
] as const;

// Available action types for events
export const ACTION_TYPES = [
  { type: 'showField', label: 'Show Field', requiresTarget: true, requiresValue: false },
  { type: 'hideField', label: 'Hide Field', requiresTarget: true, requiresValue: false },
  { type: 'enableField', label: 'Enable Field', requiresTarget: true, requiresValue: false },
  { type: 'disableField', label: 'Disable Field', requiresTarget: true, requiresValue: false },
  { type: 'setValue', label: 'Set Value', requiresTarget: true, requiresValue: true },
  { type: 'clearValue', label: 'Clear Value', requiresTarget: true, requiresValue: false },
  { type: 'showMessage', label: 'Show Message', requiresTarget: false, requiresValue: true },
  { type: 'redirect', label: 'Redirect', requiresTarget: false, requiresValue: true },
  { type: 'apiCall', label: 'API Call', requiresTarget: false, requiresValue: true },
  { type: 'custom', label: 'Custom Script', requiresTarget: false, requiresValue: true }
] as const;

export type DataType = keyof typeof DATA_TYPE_CONFIG;
export type RuleType = string;
export type EventType = string;
export type ActionType = typeof ACTION_TYPES[number]['type'];