import { Droppable } from "@hello-pangea/dnd";
import { Loader2 } from "lucide-react";
import FieldItem from "./FieldItem";
import { CustomFieldDto } from "@/auto/task-service";

interface DroppableSectionProps {
  droppableId: string;
  title: string;
  description?: string;
  fields: CustomFieldDto[];
  showDropZone?: boolean;
  className?: string;
  isDropDisabled?: boolean;
  isSystemGroup?: boolean;
  taskTypeId?: number | null;
  onEditField?: (field: CustomFieldDto, tab: 'information' | 'rules' | 'events') => void;
}

export default function DroppableSection({
  droppableId,
  title,
  description,
  fields,
  showDropZone = false,
  className = "",
  isDropDisabled = false,
  isSystemGroup = false,
  taskTypeId,
  onEditField
}: DroppableSectionProps) {
  // Handle null/undefined fields array
  const safeFields = fields || [];
  const hasFields = safeFields.length > 0;

  // Generate appropriate empty state message
  const getEmptyStateMessage = () => {
    if (isDropDisabled) {
      return "Updating...";
    }

    if (isSystemGroup) {
      return "No system fields available";
    }

    return "No custom fields yet. Drag fields here to add them.";
  };

  return (
    <div className={`bg-white border border-gray-200 rounded-lg ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-base font-semibold text-gray-900">{title}</h3>
              {isSystemGroup && (
                <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
                  System
                </span>
              )}
              {isDropDisabled && (
                <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
              )}
            </div>
            {description && (
              <p className="text-sm text-gray-600">{description}</p>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <Droppable droppableId={droppableId} isDropDisabled={isDropDisabled}>
          {(provided, snapshot) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className={`space-y-3 p-4 rounded-lg border-2 border-dashed min-h-[100px] transition-colors
                ${snapshot.isDraggingOver ? "border-blue-400 bg-blue-50" : "border-gray-300 bg-gray-50"}
                ${isDropDisabled ? "opacity-50 pointer-events-none" : ""}
              `}
            >
              {hasFields ? (
                safeFields.map((field, index) => (
                  <FieldItem
                    key={field.id}
                    field={field}
                    index={index}
                    taskTypeId={taskTypeId}
                    onEditField={onEditField}
                  />
                ))
              ) : (
                <div className="text-center py-6 px-4 text-gray-500">
                  <div className="text-sm font-medium mb-1">
                    {getEmptyStateMessage()}
                  </div>
                  {!isDropDisabled && !isSystemGroup && (
                    <div className="text-xs text-gray-400">
                      Drag available fields from the right panel
                    </div>
                  )}
                </div>
              )}
              {provided.placeholder}
            </div>
          )}
        </Droppable>

        {showDropZone && (
          <div className="mt-6 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <div className="text-gray-500">
              <p className="mb-2">
                Drag fields here or drag the dotted line up to add fields to every "Task".
              </p>
              <p className="text-sm">
                When empty, these fields may appear under a "Show more" link or may be hidden.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
