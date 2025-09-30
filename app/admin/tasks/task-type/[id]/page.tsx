"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { DragDropContext, DropResult } from "@hello-pangea/dnd";
import dynamic from "next/dynamic";
import { CheckSquare, Workflow, FileText, Info, ArrowLeft } from "lucide-react";
import { useRouter, useParams } from "next/navigation";

import { CustomFieldDto, MoveToGroupDtoTargetGroupEnum, TaskTypeDto } from "@/auto/task-service";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";

import useTaskTypeDetail from "../hooks/useTaskTypeDetail";
import DroppableSection from "./components/DroppableSection";
import FieldsSidebar from "./components/FieldsSidebar";
import useUpdateCustomFieldGroup from "./hooks/updateCustomFieldGroup";
import useFilterFieldWithTaskType from "./hooks/useFilterFieldWithTaskType";
import { FieldGroup } from "./types/field.type";
import useGetFields from "../../fields/hooks/useGetFields";

const CreateCustomFieldDialog = dynamic(
  () => import("./components/CreateCustomFieldDialog"),
  { ssr: false },
);

const UpdateCustomFieldDialog = dynamic(
  () => import("./components/UpdateCustomFieldDialog"),
  { ssr: false },
);

// --- Constants & Utilities moved outside component ---

const DROPPABLE_IDS = {
  SYSTEM: "system-fields",
  DESCRIPTION: "description-fields",
  CONTEXT: "context-fields",
  CUSTOM: "custom-fields",
} as const;

type DroppableId = typeof DROPPABLE_IDS[keyof typeof DROPPABLE_IDS];

const DROPPABLE_ID_TO_GROUP: Record<DroppableId, MoveToGroupDtoTargetGroupEnum> = {
  [DROPPABLE_IDS.SYSTEM]: MoveToGroupDtoTargetGroupEnum.NUMBER_1,
  [DROPPABLE_IDS.DESCRIPTION]: MoveToGroupDtoTargetGroupEnum.NUMBER_2,
  [DROPPABLE_IDS.CONTEXT]: MoveToGroupDtoTargetGroupEnum.NUMBER_3,
  [DROPPABLE_IDS.CUSTOM]: MoveToGroupDtoTargetGroupEnum.NUMBER_4,
};

// Define movement rules for clarity and easier maintenance
const MOVEMENT_RULES: Record<DroppableId, DroppableId[]> = {
  // Key: source droppableId, Value: array of valid destination droppableIds
  [DROPPABLE_IDS.SYSTEM]: [DROPPABLE_IDS.DESCRIPTION, DROPPABLE_IDS.CONTEXT],
  [DROPPABLE_IDS.DESCRIPTION]: [DROPPABLE_IDS.CONTEXT],
  [DROPPABLE_IDS.CONTEXT]: [DROPPABLE_IDS.DESCRIPTION],
  [DROPPABLE_IDS.CUSTOM]: [DROPPABLE_IDS.SYSTEM, DROPPABLE_IDS.DESCRIPTION, DROPPABLE_IDS.CONTEXT],
};

const isMoveValid = (sourceId: DroppableId, destId: DroppableId): boolean => {
  return MOVEMENT_RULES[sourceId]?.includes(destId) ?? false;
};

// --- Component ---

export default function CustomFieldPage() {
  const params = useParams();
  const router = useRouter();

  const taskTypeId = useMemo(() => {
    return params.id ? parseInt(params.id as string, 10) : 0;
  }, [params.id]);

  // State
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpenCreateFieldDialog, setIsOpenCreateFieldDialog] = useState(false);
  const [isOpenUpdateFieldDialog, setIsOpenUpdateFieldDialog] = useState(false);
  const [selectedField, setSelectedField] = useState<CustomFieldDto | null>(null);
  const [updateDialogTab, setUpdateDialogTab] = useState<'information' | 'rules' | 'events'>('information');
  const [clonedSystemFieldNames, setClonedSystemFieldNames] = useState<Set<string>>(new Set());
  const [fieldsState, setFieldsState] = useState<Record<DroppableId, CustomFieldDto[]>>({
    [DROPPABLE_IDS.SYSTEM]: [],
    [DROPPABLE_IDS.DESCRIPTION]: [],
    [DROPPABLE_IDS.CONTEXT]: [],
    [DROPPABLE_IDS.CUSTOM]: [],
  });

  // API Hooks
  const { data: selectedTaskType, isPending: isTaskTypeDetailPending } = useTaskTypeDetail({
    page: 1,
    limit: 10,
    taskTypeId: taskTypeId
  });
  const { mutate: updateFieldGroup, isPending: isUpdatingGroup } = useUpdateCustomFieldGroup();

  // Handler for editing fields
  const handleEditField = useCallback((field: CustomFieldDto, tab: 'information' | 'rules' | 'events') => {
    setSelectedField(field);
    setUpdateDialogTab(tab);
    setIsOpenUpdateFieldDialog(true);
  }, []);

  const handleCloseUpdateDialog = useCallback(() => {
    setIsOpenUpdateFieldDialog(false);
    setSelectedField(null);
  }, []);

  const filterParams = useMemo(() => ({
    page: 1,
    limit: 10,
    taskTypeId: selectedTaskType?.id || 0,
  }), [selectedTaskType?.id]);

  const { data: filteredFields, isPending: isFieldsPending } = useFilterFieldWithTaskType(filterParams);
  const { data: systemFields, isPending: isPendingSystemFields } = useGetFields();

  // Memoized data transformations
  const groupFields = useMemo((): Record<FieldGroup, CustomFieldDto[]> => {
    if (!filteredFields) {
      return {} as Record<FieldGroup, CustomFieldDto[]>;
    }

    // Using reduce to group fields from the fetched data
    return filteredFields.reduce((acc, field) => {
      const groupKey = field.group as FieldGroup;
      if (!acc[groupKey]) {
        acc[groupKey] = [];
      }
      acc[groupKey].push({
        ...field,
        id: field.id ?? Math.floor(Math.random() * 1000000), // Safer fallback for numeric ID
      });
      return acc;
    }, {} as Record<FieldGroup, CustomFieldDto[]>);
  }, [filteredFields]);

  // Transform systemFields to match CustomFieldDto structure
  const transformedSystemFields = useMemo((): CustomFieldDto[] => {
    if (!systemFields) {
      return [];
    }
    
    return systemFields.map(field => ({
      ...field,
      id: field.id ?? Math.floor(Math.random() * 1000000), // Safer fallback for numeric ID
      group: FieldGroup.System,
    }));
  }, [systemFields]);

  useEffect(() => {
    // Reset local state when fetched data changes
    const newFieldsState = {
      [DROPPABLE_IDS.SYSTEM]: transformedSystemFields, // Use systemFields instead of groupFields
      [DROPPABLE_IDS.DESCRIPTION]: groupFields[FieldGroup.Description] || [],
      [DROPPABLE_IDS.CONTEXT]: groupFields[FieldGroup.Context] || [],
      [DROPPABLE_IDS.CUSTOM]: groupFields[FieldGroup.Custom] || [],
    };
    
    setFieldsState(newFieldsState);

    // Calculate which system fields have been cloned by checking their names in other sections
    const systemFieldNames = transformedSystemFields.map(field => field.name);
    const descriptionFieldNames = (groupFields[FieldGroup.Description] || []).map(field => field.name);
    const contextFieldNames = (groupFields[FieldGroup.Context] || []).map(field => field.name);
    
    const clonedNames = new Set<string>();
    
    systemFieldNames.forEach(systemName => {
      if (descriptionFieldNames.includes(systemName) || contextFieldNames.includes(systemName)) {
        clonedNames.add(systemName);
      }
    });
    
    setClonedSystemFieldNames(clonedNames);
  }, [groupFields, transformedSystemFields]);

  // Derived state for filtering (cleaner than multiple useMemos on fieldsState)
  const displayedFields = useMemo(() => {
    const lowercasedSearchTerm = searchTerm.toLowerCase();

    const filterFn = (field: CustomFieldDto) =>
      field.name.toLowerCase().includes(lowercasedSearchTerm);

    return {
      system: fieldsState[DROPPABLE_IDS.SYSTEM].filter(filterFn),
      custom: fieldsState[DROPPABLE_IDS.CUSTOM].filter(filterFn),
    };
  }, [fieldsState, searchTerm]);

  // Callbacks
  const handleOpenCreateFieldDialog = useCallback(() => {
    if (!selectedTaskType) {
      toast({
        title: "Select Task Type",
        description: "Please change task type before creating a field.",
        variant: "destructive",
      });
      return;
    }
    setIsOpenCreateFieldDialog(true);
  }, [selectedTaskType]);

  const handleEditWorkflow = useCallback(() => {
    if (!selectedTaskType?.id) {
      toast({
        title: "Select Task Type",
        description: "Please select a task type before editing workflow.",
        duration: 3000,
        variant: "destructive",
      });
      return;
    }
    router.push(`/admin/tasks/task-type/${selectedTaskType.id}/workflow`);
  }, [selectedTaskType?.id, router]);

  const handleDragEnd = useCallback((result: DropResult) => {
    const { source, destination, draggableId } = result;

    if (!destination || !selectedTaskType) return;

    const sourceId = source.droppableId as DroppableId;
    const destId = destination.droppableId as DroppableId;

    if (sourceId === destId && source.index === destination.index) return;

    setFieldsState(prev => {
      const sourceList = [...prev[sourceId]];
      const destList = sourceId === destId ? sourceList : [...prev[destId]];

      const [draggedItem] = sourceList.splice(source.index, 1);
      if (!draggedItem) return prev;

      // Check if trying to drag a system field that has already been cloned
      if (sourceId === DROPPABLE_IDS.SYSTEM && clonedSystemFieldNames.has(draggedItem.name)) {
        toast({ 
          title: "Field Already Used", 
          description: "This system field has already been added to another section and cannot be moved again.", 
          variant: "destructive" 
        });
        return prev; // Return without making any changes
      }

      // --- Handle Logic Based on Movement Type ---

      // Case 1: Reordering within the same list
      if (sourceId === destId) {
        destList.splice(destination.index, 0, draggedItem);
        // NOTE: Add API call for reordering if backend supports it
        return { ...prev, [sourceId]: destList };
      }

      // Case 2: Moving between different lists
      if (!isMoveValid(sourceId, destId)) {
        toast({ title: "Invalid Move", description: "This field movement is not allowed.", variant: "destructive" });
        return prev;
      }

      if (destList.some(field => field.name === draggedItem.name)) {
        toast({ title: "Field Already Exists", description: "This field is already in the target section.", variant: "destructive" });
        return prev;
      }

      // For system fields being moved to other sections, create a clone
      if (sourceId === DROPPABLE_IDS.SYSTEM && (destId === DROPPABLE_IDS.DESCRIPTION || destId === DROPPABLE_IDS.CONTEXT)) {
        // Create a clone with a new ID but same name
        const clonedItem = {
          ...draggedItem,
          id: Math.floor(Math.random() * 1000000), // Generate new numeric ID for the clone
        };
        
        destList.splice(destination.index, 0, clonedItem);
        
        // Keep the original in system fields (put it back)
        sourceList.splice(source.index, 0, draggedItem);
        
        // Update cloned field names
        setClonedSystemFieldNames(prev => new Set([...prev, draggedItem.name]));

        return {
          ...prev,
          [sourceId]: sourceList, // System field stays in place
          [destId]: destList, // Clone goes to destination
        };
      }

      // Regular move for non-system fields
      destList.splice(destination.index, 0, draggedItem);
      const newSourceList = sourceList; // For non-system fields, they are moved, not copied

      return {
        ...prev,
        [sourceId]: newSourceList,
        [destId]: destList,
      };
    });
    
    // Only call API for non-system field moves or system field clones
    if (sourceId !== destId) {
      // For system field clones, we need to create a new field entry
      if (sourceId === DROPPABLE_IDS.SYSTEM && (destId === DROPPABLE_IDS.DESCRIPTION || destId === DROPPABLE_IDS.CONTEXT)) {
        // This would be a clone operation - you might need a different API call
        // For now, using the same API but with a new ID
        updateFieldGroup({
          id: Number(draggableId), // This might need to be the cloned field's new ID
          data: {
            targetGroup: DROPPABLE_ID_TO_GROUP[destId],
            taskTypeId: selectedTaskType.id,
            order: destination.index,
          },
        });
      } else {
        updateFieldGroup({
          id: Number(draggableId),
          data: {
            targetGroup: DROPPABLE_ID_TO_GROUP[destId],
            taskTypeId: selectedTaskType.id,
            order: destination.index,
          },
        });
      }
    }
  }, [selectedTaskType, updateFieldGroup, clonedSystemFieldNames]);

  const isLoading = isFieldsPending || isUpdatingGroup || isTaskTypeDetailPending;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border mb-6">
          {/* Top row with back button */}
          <div className="px-6 pt-4 pb-2 border-b border-gray-100">
            <Button
              variant="ghost"
              size="sm"
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 -ml-2"
              onClick={() => router.push('/admin/tasks/task-type')}
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Task Types
            </Button>
          </div>
          
          {/* Main header content */}
          <div className="p-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg">
                  <FileText className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    {selectedTaskType ? selectedTaskType.name : "Task Type Configuration"}
                  </h1>
                  <p className="text-gray-600 mt-1">Configure custom fields and manage task structure</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button 
                  variant="default" 
                  size="default"
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={handleOpenCreateFieldDialog}
                  disabled={isLoading}
                >
                  <CheckSquare className="h-4 w-4" />
                  Create Custom Field
                </Button>
                <Button 
                  variant="outline" 
                  size="default"
                  className="flex items-center gap-2"
                  onClick={handleEditWorkflow}
                >
                  <Workflow className="h-4 w-4" />
                  Edit Workflow
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-blue-900 mb-1">Drag & Drop Instructions</h3>
              <p className="text-blue-800 text-sm">
                Drag fields between sections to organize your task structure. Move system and custom fields to Description or Context areas to activate them.
              </p>
            </div>
          </div>
        </div>

        {/* Show loading state or no task type selected */}
        {!selectedTaskType && !isLoading ? (
          <div className="bg-white rounded-lg shadow-sm border p-12 text-center">
            <CheckSquare className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-3">No Task Type Selected</h3>
            <p className="text-gray-600 max-w-md mx-auto">
              {taskTypeId
                ? `Task type with ID "${taskTypeId}" not found. Please select a valid task type.`
                : "Please select a task type to start managing custom fields and configuring your workflow."
              }
            </p>
          </div>
        ) : (
          <DragDropContext onDragEnd={handleDragEnd}>
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Active Fields Section */}
              <div className="lg:col-span-2 space-y-6">
                <div>
                  <div className="space-y-6">
                    <DroppableSection
                      droppableId={DROPPABLE_IDS.DESCRIPTION}
                      title="Description Fields"
                      description="Fields displayed for task description. Used for descriptive elements that help users understand and detail the task."
                      fields={fieldsState[DROPPABLE_IDS.DESCRIPTION]}
                      isDropDisabled={isUpdatingGroup}
                      taskTypeId={selectedTaskType?.id || null}
                      onEditField={handleEditField}
                    />
                    
                    <DroppableSection
                      droppableId={DROPPABLE_IDS.CONTEXT}
                      title="Context Fields"
                      description="Fields for task context and logic. Similar to description but typically contains more logical and structural information."
                      fields={fieldsState[DROPPABLE_IDS.CONTEXT]}
                      isDropDisabled={isUpdatingGroup}
                      taskTypeId={selectedTaskType?.id || null}
                      onEditField={handleEditField}
                    />
                  </div>
                </div>
              </div>
              
              {/* Available Fields Section */}
              <div className="lg:col-span-2 space-y-6">
                <div>
                  <FieldsSidebar
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    systemFields={displayedFields.system}
                    customFields={displayedFields.custom}
                    isLoadingFields={isLoading}
                    isSystemDropDisabled={isUpdatingGroup}
                    isCustomDropDisabled={isUpdatingGroup}
                    taskTypeId={selectedTaskType?.id || null}
                    clonedSystemFieldNames={clonedSystemFieldNames}
                  />
                </div>
              </div>
            </div>
          </DragDropContext>
        )}

        {isOpenCreateFieldDialog && (
          <CreateCustomFieldDialog
            taskType={selectedTaskType || null}
            onOpenChange={setIsOpenCreateFieldDialog}
          />
        )}

        {isOpenUpdateFieldDialog && (
          <UpdateCustomFieldDialog
            open={isOpenUpdateFieldDialog}
            onOpenChange={handleCloseUpdateDialog}
            field={selectedField}
            taskType={selectedTaskType || null}
            defaultTab={updateDialogTab}
          />
        )}
      </div>
    </div>
  );
}