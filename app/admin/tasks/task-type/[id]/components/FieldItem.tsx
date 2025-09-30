import { Draggable } from "@hello-pangea/dnd";
import { Button } from "@/components/ui/button";
import { MoreHorizontal } from "lucide-react";
import * as Icons from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useState } from "react";
import DeleteConfirmDialog from "./DeleteConfirmDialog";
import useRemoveCustomFieldByGroup from "../hooks/useRemoveCustomFieldByGroup";
import { toast } from "@/hooks/use-toast";
import { CustomFieldDto } from "@/auto/task-service";

interface FieldItemProps {
  field: CustomFieldDto;
  index: number;
  taskTypeId?: number | null;
  onEditField?: (field: CustomFieldDto, tab: 'information' | 'rules' | 'events') => void;
}

export default function FieldItem({ field, index, taskTypeId, onEditField }: FieldItemProps) {
  const Icon = (Icons[field.icon as keyof typeof Icons] || Icons.Info) as React.ComponentType<any>;
  const [selectedField, setSelectedField] = useState<CustomFieldDto | null>(null);
  const [isOpenConfirmDialog, setIsOpenConfirmDialog] = useState(false);

  const { mutate: removeCustomField, isPending: isRemoving } = useRemoveCustomFieldByGroup();


  const handleDeleteField = async () => {
    console.log("Deleting field:", selectedField, taskTypeId);
    if (!selectedField || !taskTypeId) return;
    removeCustomField({
      id: selectedField.id,
      group: selectedField.group,
      taskTypeId: taskTypeId
    }, {
      onSuccess: () => {
        toast({
          title: "Field deleted",
          description: "The custom field has been successfully deleted.",
          variant: "default",
        });
        setIsOpenConfirmDialog(false);
        setSelectedField(null);
      },
      onError: () => {
        toast({
          title: "Error deleting field",
          description:
            "There was an error deleting the custom field. Please try again.",
          variant: "destructive",
        });
      },
    });
  };

  return (
    <>
      <Draggable draggableId={String(field.id)} index={index}>
        {(provided, snapshot) => {
          const DataTypeIcon = (Icons[field.dataType.icon as keyof typeof Icons] || Icons.Info) as React.ComponentType<any>;
          return (
            <div
              ref={provided.innerRef}
              {...provided.draggableProps}
              {...provided.dragHandleProps}
              className={`p-3 border rounded-lg bg-white hover:bg-gray-50 cursor-move ${snapshot.isDragging ? "shadow-lg" : ""
                }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <Icon className="h-4 w-4 text-gray-500 mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-gray-900 truncate">
                        {field.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <DataTypeIcon className="h-3 w-3 flex-shrink-0" />
                      <span>{field.dataType.name}</span>
                      {field.defaultValue && (
                        <>
                          <span>•</span>
                          <span className="truncate max-w-32" title={field.defaultValue}>
                            Default: {field.defaultValue}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem
                        onClick={() => onEditField?.(field, 'information')}
                        disabled={isRemoving || !taskTypeId}
                      >
                        <Icons.Info className="mr-2 h-4 w-4" />
                        Information
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => onEditField?.(field, 'rules')}
                        disabled={isRemoving || !taskTypeId}
                      >
                        <Icons.Settings className="mr-2 h-4 w-4" />
                        Rules
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => onEditField?.(field, 'events')}
                        disabled={isRemoving || !taskTypeId}
                      >
                        <Icons.Zap className="mr-2 h-4 w-4" />
                        Events
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => {
                          setSelectedField(field);
                          setIsOpenConfirmDialog(true);
                        }}
                        disabled={isRemoving || !taskTypeId}
                      >
                        <Icons.Trash2 className="mr-2 h-4 w-4" />
                        Remove field
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </div>
          );
        }}
      </Draggable>

      {isOpenConfirmDialog && (
        <DeleteConfirmDialog
          selectedField={selectedField}
          isDeleting={isRemoving}
          onClose={() => {
            setIsOpenConfirmDialog(false);
            setSelectedField(null);
          }}
          onConfirm={handleDeleteField}
        />
      )}
    </>
  );
}