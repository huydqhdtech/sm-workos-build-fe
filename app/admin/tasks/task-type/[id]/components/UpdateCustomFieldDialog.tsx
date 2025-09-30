import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CustomFieldDto, TaskTypeDto } from "@/auto/iam-service";
import useUpdateFieldFormResolver, { UpdateFieldFormData } from "../hooks/useUpdateFieldFormResolver";
import FieldForm from "./FieldForm";
import useUpdateCustomField from "../hooks/useUpdateCustomField";

interface UpdateCustomFieldDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  field: CustomFieldDto | null;
  taskType: TaskTypeDto | null;
  defaultTab?: 'information' | 'rules' | 'events';
}

export default function UpdateCustomFieldDialog({ 
  open, 
  onOpenChange, 
  field, 
  taskType,
  defaultTab = 'information'
}: UpdateCustomFieldDialogProps) {
  const form = useUpdateFieldFormResolver(field || undefined);
  const { mutate: updateCustomField, isPending } = useUpdateCustomField();

  const onSubmit = (data: UpdateFieldFormData) => {
    if (!field) return;

    const submitData = {
      id: field.id,
      ...data,
      taskTypeId: taskType?.id || null,
    };

    updateCustomField(submitData, {
      onSuccess: () => {
        onOpenChange(false);
      },
    });
  };

  const handleCancel = () => {
    form.reset();
    onOpenChange(false);
  };

  if (!field) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>Edit Custom Field: {field.name}</DialogTitle>
        </DialogHeader>

        <div className="overflow-y-auto max-h-[calc(90vh-120px)]">
          <FieldForm
            form={form}
            onSubmit={onSubmit}
            onCancel={handleCancel}
            isPending={isPending}
            isEdit={true}
            taskTypeId={taskType?.id}
            defaultTab={defaultTab}
            isDefaultSystemField={!!field.cloneId}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}