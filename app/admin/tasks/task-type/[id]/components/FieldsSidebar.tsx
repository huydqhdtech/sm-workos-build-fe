import { CustomFieldDto } from "@/auto/task-service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Droppable, Draggable } from "@hello-pangea/dnd";
import * as Icons from "lucide-react";

interface FieldsSidebarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  systemFields: CustomFieldDto[];
  customFields: CustomFieldDto[];
  isLoadingFields: boolean;
  onCreateFieldClick?: () => void;
  isSystemDropDisabled?: boolean;
  isCustomDropDisabled?: boolean;
  taskTypeId?: number | null;
  clonedSystemFieldNames?: Set<string>;
  clonedCustomFieldNames?: Set<string>;
}

export default function FieldsSidebar({
  searchTerm,
  onSearchChange,
  systemFields,
  customFields,
  isLoadingFields,
  onCreateFieldClick,
  isSystemDropDisabled = false,
  isCustomDropDisabled = false,
  taskTypeId,
  clonedSystemFieldNames = new Set(),
  clonedCustomFieldNames = new Set()
}: FieldsSidebarProps) {
  // Handle null/undefined arrays
  const safeSystemFields = systemFields || [];
  const safeCustomFields = customFields || [];
  const hasSystemFields = safeSystemFields.length > 0;
  const hasCustomFields = safeCustomFields.length > 0;
  
  return (
    <div className="space-y-6">
      {/* System Fields */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-base font-semibold text-gray-900">System Fields</h3>
            <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
              Shared
            </span>
          </div>
          <p className="text-sm text-gray-600">
            Shared fields for common use. Drag to Description or Context areas to activate them for this task type.
          </p>
        </div>
        <div className="p-4">
          {isLoadingFields ? (
            <div className="flex items-center gap-2 text-sm text-gray-500 py-3">
              <Icons.Loader2 className="h-4 w-4 animate-spin" />
              Loading system fields...
            </div>
          ) : (
            <Droppable droppableId="system-fields" isDropDisabled={isSystemDropDisabled}>
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className="space-y-2 min-h-[60px]"
                >
                  {hasSystemFields ? (
                    safeSystemFields.map((field, index) => {
                      const isCloned = clonedSystemFieldNames.has(field.name);
                      return (
                        <Draggable 
                          key={field.id} 
                          draggableId={String(field.id)} 
                          index={index}
                          isDragDisabled={isCloned} // Disable dragging if already cloned
                        >
                          {(provided, snapshot) => {
                            const Icon = (Icons[field.icon as keyof typeof Icons] || Icons.Info) as React.ComponentType<any>;
                            const DataTypeIcon = (Icons[field.dataType.icon as keyof typeof Icons] || Icons.Info) as React.ComponentType<any>;

                            return (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`p-3 rounded-lg border transition-all
                                  ${isCloned 
                                    ? "bg-gray-100 border-gray-200 opacity-60 cursor-not-allowed" 
                                    : snapshot.isDragging 
                                      ? "shadow-lg bg-white border-gray-400" 
                                      : "bg-gray-50 border-gray-200 hover:border-gray-300 hover:shadow-sm cursor-move"
                                  }
                                `}
                              >
                                <div className="flex items-start gap-3">
                                  <Icon className={`h-4 w-4 flex-shrink-0 mt-0.5 ${isCloned ? "text-gray-400" : "text-gray-600"}`} />
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className={`text-sm font-medium truncate ${isCloned ? "text-gray-500" : "text-gray-900"}`}>
                                        {field.name}
                                      </span>
                                      {isCloned && (
                                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium flex-shrink-0">
                                          Added
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-gray-500">
                                      <DataTypeIcon className="h-3 w-3" />
                                      <span>{field.dataType.name}</span>
                                      {field.defaultValue && (
                                        <>
                                          <span>•</span>
                                          <span className="truncate max-w-20" title={field.defaultValue}>
                                            Default: {field.defaultValue}
                                          </span>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          }}
                        </Draggable>
                      );
                    })
                  ) : (
                    <div className="text-center py-6 px-4 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                      <Icons.Inbox className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <div className="text-sm font-medium text-gray-600 mb-1">No system fields available</div>
                      <div className="text-xs text-gray-500">
                        System fields are predefined by the application
                      </div>
                    </div>
                  )}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          )}
        </div>
      </div>

      {/* Custom Fields */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-base font-semibold text-gray-900">Custom Fields</h3>
            <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
              Draft
            </span>
          </div>
          <p className="text-sm text-gray-600">
            Fields configured for this task type. Only draft fields can be dragged to other areas.
          </p>
        </div>
        <div className="p-4">
          {isLoadingFields ? (
            <div className="flex items-center gap-2 text-sm text-gray-500 py-3">
              <Icons.Loader2 className="h-4 w-4 animate-spin" />
              Loading custom fields...
            </div>
          ) : (
            <Droppable droppableId="custom-fields" isDropDisabled={isCustomDropDisabled}>
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className="space-y-2 min-h-[60px]"
                >
                  {hasCustomFields ? (
                    safeCustomFields.map((field, index) => {
                      const isCustomGroup = field.group === 4; // NUMBER_4 corresponds to custom group
                      const isCloned = clonedCustomFieldNames.has(field.name);
                      return (
                        <Draggable 
                          key={field.id} 
                          draggableId={String(field.id)} 
                          index={index}
                          isDragDisabled={!isCustomGroup || isCloned} // Disable dragging if not custom group or already cloned
                        >
                          {(provided, snapshot) => {
                            const Icon = (Icons[field.icon as keyof typeof Icons] || Icons.Info) as React.ComponentType<any>;
                            const DataTypeIcon = (Icons[field.dataType.icon as keyof typeof Icons] || Icons.Info) as React.ComponentType<any>;
                            return (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`p-3 rounded-lg border transition-all
                                  ${!isCustomGroup || isCloned
                                    ? "bg-gray-100 border-gray-200 opacity-60 cursor-not-allowed" 
                                    : snapshot.isDragging 
                                      ? "shadow-lg bg-white border-gray-400" 
                                      : "bg-gray-50 border-gray-200 hover:border-gray-300 hover:shadow-sm cursor-move"
                                  }
                                `}
                              >
                                <div className="flex items-start gap-3">
                                  <Icon className={`h-4 w-4 flex-shrink-0 mt-0.5 ${!isCustomGroup || isCloned ? "text-gray-400" : "text-gray-600"}`} />
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className={`text-sm font-medium truncate ${!isCustomGroup || isCloned ? "text-gray-500" : "text-gray-900"}`}>
                                        {field.name}
                                      </span>
                                      {(!isCustomGroup || isCloned) && (
                                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium flex-shrink-0">
                                          Added
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-gray-500">
                                      <DataTypeIcon className="h-3 w-3" />
                                      <span>{field.dataType.name}</span>
                                      {field.defaultValue && (
                                        <>
                                          <span>•</span>
                                          <span className="truncate max-w-20" title={field.defaultValue}>
                                            Default: {field.defaultValue}
                                          </span>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          }}
                        </Draggable>
                      );
                    })
                  ) : (
                    <div className="text-center py-6 px-4 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                      <Icons.PlusCircle className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <div className="text-sm font-medium text-gray-600 mb-1">No custom fields created yet</div>
                      <div className="text-xs text-gray-500">
                        Create your first custom field using the button at the top
                      </div>
                    </div>
                  )}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          )}
        </div>
      </div>
    </div>
  );
}