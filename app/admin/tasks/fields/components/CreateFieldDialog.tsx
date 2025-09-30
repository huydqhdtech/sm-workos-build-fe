import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import useCreateFieldFormResolver, { CreateFieldFormData } from "../hooks/useCreateFieldFormResolver";
import useCreateField from "../hooks/useCreateField";
import FieldForm from "./FieldForm";

interface CreateFieldDialogProps {
  onOpenChange: (open: boolean) => void;
  taskTypeId?: number;
}

const isOpen = true;

export default function CreateFieldDialog({ onOpenChange, taskTypeId }: CreateFieldDialogProps) {
  const form = useCreateFieldFormResolver();
  const { mutate: createField, isPending } = useCreateField();

  const onSubmit = (data: CreateFieldFormData) => {
    const submitData = {
      ...data,
      taskTypeId: taskTypeId || null,
    };

    createField(submitData, {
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
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create new system field</DialogTitle>
        </DialogHeader>

        <FieldForm
          form={form}
          onSubmit={onSubmit}
          onCancel={handleCancel}
          isPending={isPending}
          isEdit={false}
          taskTypeId={taskTypeId}
        />
      </DialogContent>
    </Dialog>
  );
}