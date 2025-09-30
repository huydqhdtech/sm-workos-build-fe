import { CustomFieldEventActionDto } from "@/auto/task-service";
import { DepartmentDto } from "@/auto/iam-service/models/department-dto";
import { TaskTypeDto } from "@/auto/task-service/models/task-type-dto";
import { SystemStatusDto } from "@/auto/task-service/models/system-status-dto";
import { WorkflowStatusDto } from "@/auto/task-service/models/workflow-status-dto";
import { CustomFieldDto } from "@/auto/task-service/models/custom-field-dto";

export interface ActionConfigField {
  name: string;
  description: string;
  type: string;
  required: boolean;
}

// Base data interface for cached data
export interface BaseDataTypeData {
  departments: DepartmentDto[] | undefined;
  taskTypes: TaskTypeDto[] | undefined;
  systemStatus: SystemStatusDto[] | undefined;
  workflowStatuses: WorkflowStatusDto[] | undefined;
  customFields: CustomFieldDto[] | undefined;
  isLoading: boolean;
  hasError: boolean;
  errors: {
    departments?: unknown;
    taskTypes?: unknown;
    systemStatus?: unknown;
    workflowStatuses?: unknown;
    customFields?: unknown;
  };
}

export interface DataTypeComponentProps {
  taskTypeId: number;
  action: CustomFieldEventActionDto;
  eventIndex: number;
  actionIndex: number;
  field: ActionConfigField;
  onConfigChange: (eventIndex: number, actionIndex: number, configParams: any) => void;
  baseData?: BaseDataTypeData; // Optional cached data
}

export interface BaseDataTypeComponentProps {
  taskTypeId: number;
  configFields: ActionConfigField[];
}