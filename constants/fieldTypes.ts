// Field data types grouped by category
export const PRIMITIVE_DATA_TYPES = [
  "Text",
  "Number", 
  "Email",
  "Date",
  "Textarea",
  "Select",
  "Checkbox",
  "Radio"
] as const;

export const SYSTEM_DATA_TYPES = [
  "Users",
  "Project",
  "Department"
] as const;

export const DATA_TYPES = [...PRIMITIVE_DATA_TYPES, ...SYSTEM_DATA_TYPES] as const;

export type PrimitiveDataType = typeof PRIMITIVE_DATA_TYPES[number];
export type SystemDataType = typeof SYSTEM_DATA_TYPES[number];
export type DataType = typeof DATA_TYPES[number];

// Data type groups for UI organization
export const DATA_TYPE_GROUPS = {
  "Primitive Data": PRIMITIVE_DATA_TYPES,
  "System Data": SYSTEM_DATA_TYPES
} as const;

export type DataTypeGroup = keyof typeof DATA_TYPE_GROUPS;

// Mapping between data types and their default icons
export const DATA_TYPE_ICON_MAP: Record<DataType, string> = {
  // Primitive data types
  "Text": "FileText",
  "Number": "Hash", 
  "Email": "Mail",
  "Date": "Calendar",
  "Textarea": "FileText",
  "Select": "List",
  "Checkbox": "Check",
  "Radio": "Circle",
  // System data types
  "Users": "User",
  "Project": "FolderOpen",
  "Department": "Building"
};

// Available icon options for fields
export const ICON_OPTIONS = [
  "Info", 
  "User", 
  "Mail", 
  "Calendar", 
  "FileText", 
  "Hash", 
  "Check", 
  "List", 
  "Circle",
  "FolderOpen",
  "Building"
] as const;

export type IconOption = typeof ICON_OPTIONS[number];