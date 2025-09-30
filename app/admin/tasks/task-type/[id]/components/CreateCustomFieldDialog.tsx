import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import useCreateFieldFormResolver, { CreateFieldFormData } from "../hooks/useCreateFieldFormResolver";
import useCreateCustomField from "../hooks/useCreateCustomField";
import FieldForm from "./FieldForm";
import { TaskTypeDto } from "@/auto/task-service";

interface CreateCustomFieldDialogProps {
  onOpenChange: (open: boolean) => void;
  taskType: TaskTypeDto | null;
}

const isOpen = true;

export default function CreateCustomFieldDialog({ onOpenChange, taskType }: CreateCustomFieldDialogProps) {
  const form = useCreateFieldFormResolver();
  const { mutate: createCustomField, isPending } = useCreateCustomField();

  const onSubmit = (data: CreateFieldFormData) => {
    const submitData = {
      ...data,
      taskTypeId: taskType?.id || null,
    };

    createCustomField(submitData, {
      onSuccess: () => {
        form.reset();
        onOpenChange(false);
      },
    });
  };

  const handleCancel = () => {
    form.reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Create new custom field</DialogTitle>
        </DialogHeader>

        <FieldForm
          form={form}
          onSubmit={onSubmit}
          onCancel={handleCancel}
          isPending={isPending}
          isEdit={false}
          taskTypeId={taskType?.id}
        />
      </DialogContent>
    </Dialog>
  );
}