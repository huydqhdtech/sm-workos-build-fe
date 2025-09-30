import React, { useState, useMemo } from "react";
import { Label } from "@/app/shared-ui/components/ui/label";
import { Button } from "@/app/shared-ui/components/ui/button";
import { Link } from "lucide-react";
import { 
  TextDataType, 
  TextareaDataType, 
  TaskDataType, 
  ProjectDataType, 
  DepartmentDataType, 
  SystemStatusDataType, 
  WorkflowStatusDataType, 
  TaskTypeDataType, 
  CustomFieldDataType 
} from "./index";
import { DataTypeComponentProps, ActionConfigField, BaseDataTypeData } from "./types";
import DataMappingModal from "./DataMappingModal";
import useGetDepartments from "@/app/admin/teams/department/hooks/useGetDepartments";
import useGetTaskTypes from "../../../hooks/useGetTaskTypes";
import useGetSystemStatus from "@/app/(dashboard)/tasks/hooks/queries/useGetSystemStatus";
import useGetWorkflowStatuses from "../../hooks/useGetWorkflowStatuses";
import useGetCustomFieldWithTaskType from "@/app/(dashboard)/tasks/hooks/queries/useGetCustomFieldWithTaskType";
import { globalDataCache } from "./globalCache";

interface DataTypeRendererProps extends Omit<DataTypeComponentProps, 'field' | 'baseData'> {
  configFields: ActionConfigField[];
}

const DataTypeRenderer: React.FC<DataTypeRendererProps> = ({
  action,
  eventIndex,
  actionIndex,
  taskTypeId,
  configFields,
  onConfigChange,
}) => {
  const [mappingModal, setMappingModal] = useState<{
    isOpen: boolean;
    field: ActionConfigField | null;
  }>({ isOpen: false, field: null });

  // Fetch data with hooks
  const departmentsHook = useGetDepartments();
  const taskTypesHook = useGetTaskTypes();
  const systemStatusHook = useGetSystemStatus();
  const workflowStatusesHook = useGetWorkflowStatuses(taskTypeId);
  const customFieldsHook = useGetCustomFieldWithTaskType(taskTypeId);

  // Get cached or fresh data using global cache
  const departments = globalDataCache.getCachedData('departments', departmentsHook);
  const taskTypes = globalDataCache.getCachedData('taskTypes', taskTypesHook);
  const systemStatus = globalDataCache.getCachedData('systemStatus', systemStatusHook);
  const workflowStatuses = globalDataCache.getCachedData(`workflowStatuses_${taskTypeId}`, workflowStatusesHook);
  const customFields = globalDataCache.getCachedData(`customFields_${taskTypeId}`, customFieldsHook);

  // Combine all data for rendering
  const baseData: BaseDataTypeData = useMemo(() => {
    const isLoading = departments.isPending || taskTypes.isPending || systemStatus.isPending || 
                     workflowStatuses.isPending || customFields.isPending;
    
    const hasError = !!(departments.error || taskTypes.error || systemStatus.error || 
                       workflowStatuses.error || customFields.error);

    return {
      departments: departments.data,
      taskTypes: taskTypes.data,
      systemStatus: systemStatus.data,
      workflowStatuses: workflowStatuses.data,
      customFields: customFields.data,
      isLoading,
      hasError,
      errors: {
        departments: departments.error,
        taskTypes: taskTypes.error,
        systemStatus: systemStatus.error,
        workflowStatuses: workflowStatuses.error,
        customFields: customFields.error,
      },
    };
  }, [departments, taskTypes, systemStatus, workflowStatuses, customFields]);

  const handleOpenMapping = (field: ActionConfigField) => {
    setMappingModal({ isOpen: true, field });
  };

  const handleCloseMaping = () => {
    setMappingModal({ isOpen: false, field: null });
  };

  const handleSaveMapping = (mappedValue: string) => {
    if (mappingModal.field) {
      const newConfigParams = {
        ...(action.configParams || {}),
        [mappingModal.field.name]: mappedValue
      };
      onConfigChange(eventIndex, actionIndex, newConfigParams);
    }
  };

  const renderFieldWithLabel = (field: ActionConfigField, children: React.ReactNode) => {
    const isRequired = field.required === true;
    const showMapButton = field.type.toLowerCase() === 'text' || field.type.toLowerCase() === 'textarea';
    
    return (
      <div key={field.name} className="space-y-1">
        <div className="flex items-center gap-2">
          <Label className="text-xs text-muted-foreground w-20 flex items-center">
            {field.description || field.name}:
            {isRequired && <span className="text-red-500 ml-1">*</span>}
          </Label>
          <div className="flex-1 flex items-center gap-2">
            {children}
            {showMapButton && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleOpenMapping(field)}
                className="px-2 h-8"
                title="Map Dynamic Data"
              >
                <Link className="w-3 h-3" />
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Handle no configuration fields
  if (configFields.length === 0) {
    return (
      <div className="text-xs text-muted-foreground italic">
        No configuration parameters required
      </div>
    );
  }

  // Show loading state
  if (baseData.isLoading) {
    return (
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          <span className="text-sm text-muted-foreground">Loading configuration...</span>
        </div>
      </div>
    );
  }

  // Show error state
  if (baseData.hasError) {
    return (
      <div className="space-y-2">
        <div className="text-sm text-red-600">
          Error loading configuration data. Please try again.
        </div>
        {Object.entries(baseData.errors)
          .filter(([, error]) => error)
          .map(([key, error]) => (
            <div key={key} className="text-xs text-red-500">
              {key}: {(error as Error)?.message || 'Unknown error'}
            </div>
          ))}
      </div>
    );
  }
  
  return (
    <div className="space-y-4">
      {configFields.map((field) => {
        const fieldProps = {
          action,
          eventIndex,
          actionIndex,
          taskTypeId,
          field,
          onConfigChange,
          baseData, // Pass cached data to child components
        };

        let fieldComponent: React.ReactNode;

        switch (field.type.toLowerCase()) {
          case 'text':
            fieldComponent = <TextDataType {...fieldProps} />;
            break;
          case 'textarea':
            fieldComponent = <TextareaDataType {...fieldProps} />;
            break;
          case 'task':
            fieldComponent = <TaskDataType {...fieldProps} />;
            break;
          case 'project':
            fieldComponent = <ProjectDataType {...fieldProps} />;
            break;
          case 'department':
            fieldComponent = <DepartmentDataType {...fieldProps} />;
            break;
          case 'systemstatus':
            fieldComponent = <SystemStatusDataType {...fieldProps} />;
            break;
          case 'workflowstatus':
            fieldComponent = <WorkflowStatusDataType {...fieldProps} />;
            break;
          case 'tasktype':
            fieldComponent = <TaskTypeDataType {...fieldProps} />;
            break;
          case 'customfield':
            fieldComponent = <CustomFieldDataType {...fieldProps} />;
            break;
          default:
            fieldComponent = <TextDataType {...fieldProps} />;
        }

        return renderFieldWithLabel(field, fieldComponent);
      })}

      {/* Data Mapping Modal */}
      {mappingModal.field && (
        <DataMappingModal
          isOpen={mappingModal.isOpen}
          onClose={handleCloseMaping}
          onSave={handleSaveMapping}
          initialValue={(action.configParams || {})[mappingModal.field.name] || ''}
          fieldName={mappingModal.field.description || mappingModal.field.name}
          fieldType={mappingModal.field.type.toLowerCase() as 'text' | 'textarea'}
        />
      )}
    </div>
  );
};

export default DataTypeRenderer;