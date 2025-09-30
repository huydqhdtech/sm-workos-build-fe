import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import useUpdateFieldFormResolver, { UpdateFieldFormData } from "../hooks/useUpdateFieldFormResolver";
import useUpdateField from "../hooks/useUpdateField";
import { CustomFieldDto } from "@/auto/task-service";
import FieldForm from "./FieldForm";

interface UpdateFieldDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  field: CustomFieldDto;
}

export default function UpdateFieldDialog({ isOpen, onOpenChange, field }: UpdateFieldDialogProps) {
  const form = useUpdateFieldFormResolver(field);
  const { mutate: updateField, isPending } = useUpdateField();

  const onSubmit = (data: UpdateFieldFormData) => {
    if (!data.id) return;
    updateField({ data, id: data.id }, {
      onSuccess: () => {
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
          <DialogTitle>Update information system field</DialogTitle>
        </DialogHeader>

        <FieldForm
          form={form}
          onSubmit={onSubmit}
          onCancel={handleCancel}
          isPending={isPending}
          isEdit={true}
        />
      </DialogContent>
    </Dialog>
  );
}
