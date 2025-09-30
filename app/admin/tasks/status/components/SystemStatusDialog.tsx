import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { CreateSystemStatusDto, UpdateSystemStatusDto, SystemStatusDto } from "@/auto/task-service";
import useCreateSystemStatus from "../hooks/useCreateSystemStatus";
import useUpdateSystemStatus from "../hooks/useUpdateSystemStatus";
import useGetSystemStatuses from "../hooks/useGetSystemStatuses";

// Define the UpsertSystemStatusDto type for form handling
type UpsertSystemStatusDto = {
  id?: number;
  name: string;
  color: string;
  order?: number;
  isCompleted: boolean;
};

interface SystemStatusDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  systemStatus?: SystemStatusDto | null;
  existingStatuses?: SystemStatusDto[];
}

export default function SystemStatusDialog({
  isOpen,
  onOpenChange,
  systemStatus,
  existingStatuses,
}: SystemStatusDialogProps) {
  const isEdit = !!systemStatus;
  
  const { mutate: createSystemStatus, isPending: isCreating } = useCreateSystemStatus();
  const { mutate: updateSystemStatus, isPending: isUpdating } = useUpdateSystemStatus();
  const { data: allStatuses } = useGetSystemStatuses();
  
  const isPending = isCreating || isUpdating;

  // Use provided existingStatuses or fallback to fetched data
  const statusesToCheck = existingStatuses || allStatuses || [];
  
  // Check if name already exists (excluding current status when editing)
  const isNameDuplicate = (name: string) => {
    const trimmedName = name.trim().toLowerCase();
    return statusesToCheck.some(status => 
      status.name.toLowerCase() === trimmedName && 
      (!isEdit || status.id !== systemStatus?.id)
    );
  };

  const form = useForm<UpsertSystemStatusDto>({
    defaultValues: {
      id: systemStatus?.id,
      name: systemStatus?.name || "",
      color: systemStatus?.color || "#3B82F6",
      isCompleted: systemStatus?.isCompleted || false,
    },
    values: {
      id: systemStatus?.id,
      name: systemStatus?.name || "",
      color: systemStatus?.color || "#3B82F6",
      isCompleted: systemStatus?.isCompleted || false,
    },
  });

  const handleSubmit = (data: UpsertSystemStatusDto) => {
    if (!data.name.trim()) {
      toast.error("Status name is required");
      return;
    }

    if (isNameDuplicate(data.name)) {
      toast.error("Status name already exists, please choose a different name");
      return;
    }

    const successMessage = isEdit 
      ? "Status updated successfully!"
      : "Status created successfully!";
    
    const errorMessage = isEdit 
      ? "Failed to update status"
      : "Failed to create status";

    const onSuccess = () => {
      toast.success(successMessage);
      if (!isEdit) form.reset();
      onOpenChange(false);
    };

    const onError = () => {
      toast.error(errorMessage);
    };

    if (isEdit) {
      const updateData: UpdateSystemStatusDto = {
        name: data.name,
        color: data.color,
        order: data.order,
        isCompleted: data.isCompleted,
      };
      updateSystemStatus(
        { data: updateData, id: systemStatus!.id },
        { onSuccess, onError }
      );
    } else {
      const createData: CreateSystemStatusDto = {
        name: data.name,
        color: data.color,
        order: data.order || 0,
        isCompleted: data.isCompleted || false,
      };
      createSystemStatus(createData, { onSuccess, onError });
    }
  };

  const dialogTitle = isEdit ? "Edit Status" : "Create Status";
  const submitButtonText = isPending 
    ? (isEdit ? "Saving..." : "Creating...")
    : (isEdit ? "Save Changes" : "Create Status");

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{dialogTitle}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium">
              Status Name *
            </Label>
            <Input
              id="name"
              {...form.register("name", { required: true })}
              placeholder="e.g., In Progress, Completed, Pending Review..."
              className={`${
                form.watch("name") && isNameDuplicate(form.watch("name"))
                  ? "border-red-500 focus:border-red-500"
                  : ""
              }`}
            />
            {form.watch("name") && isNameDuplicate(form.watch("name")) && (
              <p className="text-xs text-red-500">
                This name already exists, please choose a different one
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              Will appear as a column in the Kanban board. Choose a unique, descriptive name.
            </p>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="color" className="text-sm font-medium">
              Color
            </Label>
            <div className="flex items-center gap-2">
              <Input
                type="color"
                id="color"
                {...form.register("color")}
                className="w-12 h-9 cursor-pointer p-1"
              />
              <Input
                type="text"
                value={form.watch("color") || "#3B82F6"}
                onChange={(e) => form.setValue("color", e.target.value)}
                placeholder="#3B82F6"
                className="font-mono text-sm flex-1"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Used to distinguish status in the interface. Choose a color that contrasts well.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="isCompleted"
                checked={form.watch("isCompleted")}
                onCheckedChange={(checked) => form.setValue("isCompleted", !!checked)}
              />
              <Label htmlFor="isCompleted" className="text-sm font-medium cursor-pointer">
                Mark as completed status
              </Label>
            </div>
            <p className="text-xs text-muted-foreground">
              When checked, tasks with this status will be considered as completed. This affects task completion tracking and reporting.
            </p>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {submitButtonText}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}