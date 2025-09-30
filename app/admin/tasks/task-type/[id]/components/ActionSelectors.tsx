import React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/app/shared-ui/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { useGetCustomFields } from "../hooks/useActionData";
import useGetWorkflowStatuses from "../hooks/useGetWorkflowStatuses";
import useFilterFieldWithTaskType from "../hooks/useFilterFieldWithTaskType";

interface FieldSelectorProps {
  value?: string;
  onChange: (value: string) => void;
  taskTypeId?: number;
  label?: string;
  placeholder?: string;
}

export const FieldSelector: React.FC<FieldSelectorProps> = ({
  value,
  onChange,
  taskTypeId,
  label = "Select Field",
  placeholder = "Choose a field"
}) => {
  const { data: taskTypeFields, isLoading: isLoadingTaskType } = useFilterFieldWithTaskType({
      taskTypeId: taskTypeId!,
      page: 0,
      limit: 0
  });
  const { data: allFields, isLoading: isLoadingAll } = useGetCustomFields();
  
  // Use task type specific fields if available, otherwise use all fields
  const fields = taskTypeId ? taskTypeFields : allFields;
  const isLoading = taskTypeId ? isLoadingTaskType : isLoadingAll;

  if (isLoading) {
    return (
      <div className="flex items-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span className="text-sm text-muted-foreground">Loading fields...</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="h-8 text-xs">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {fields?.map((field) => (
            <SelectItem key={field.id} value={field.id?.toString() || ''}>
              <div className="flex items-center gap-2">
                <span>{field.name}</span>
                <Badge variant="outline" className="text-xs">
                  {field.dataType}
                </Badge>
              </div>
            </SelectItem>
          ))}
          {(!fields || fields.length === 0) && (
            <SelectItem value="" disabled>
              No fields available
            </SelectItem>
          )}
        </SelectContent>
      </Select>
    </div>
  );
};

interface StatusSelectorProps {
  taskTypeId: number;
  value?: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
}

export const StatusSelector: React.FC<StatusSelectorProps> = ({
  taskTypeId,
  value,
  onChange,
  label = "Select Status",
  placeholder = "Choose a status"
}) => {
  const { data: statuses, isLoading } = useGetWorkflowStatuses(taskTypeId);

  if (isLoading) {
    return (
      <div className="flex items-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span className="text-sm text-muted-foreground">Loading statuses...</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="h-8 text-xs">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {statuses?.map((status) => (
            <SelectItem key={status.id} value={status.id?.toString() || ''}>
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full border"
                  style={{ backgroundColor: status.color }}
                />
                <span>{status.name}</span>
              </div>
            </SelectItem>
          ))}
          {(!statuses || statuses.length === 0) && (
            <SelectItem value="" disabled>
              No statuses available
            </SelectItem>
          )}
        </SelectContent>
      </Select>
    </div>
  );
};