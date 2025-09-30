import { Button } from "@/components/ui/button";
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Dialog } from "@radix-ui/react-dialog";
import * as LucideIcons from "lucide-react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { DepartmentDto, TaskTypeDto } from "@/auto/task-service";
import useCreateTaskType from "../../hooks/useCreateTaskType";
import useUpdateTaskType from "../../hooks/useUpdateTaskType";
import { toast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import { Sketch } from "@uiw/react-color";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Icons } from "@/constants/icons";

const taskTypeSchema = z.object({
  icon: z.string().min(1, "Icon is required"),
  color: z
    .string()
    .min(1, "Color is required")
    .regex(/^#[0-9A-F]{6}$/i, "Invalid color format"),
  name: z.string().min(2, "Name must be at least 2 characters"),
  onlyDepartmentId: z.number().nullable().optional(),
});

type TaskTypeFormData = z.infer<typeof taskTypeSchema>;

interface UpsertTaskTypeDialogProps {
  departments: DepartmentDto[];
  taskType?: TaskTypeDto | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function UpsertTaskTypeDialog({
  departments,
  taskType,
  isOpen,
  onOpenChange,
}: UpsertTaskTypeDialogProps) {
  const [showPicker, setShowPicker] = useState(false);
  const [showIcons, setShowIcons] = useState(false);
  
  const { mutate: createTaskType, isPending: isCreating } = useCreateTaskType();
  const { mutate: updateTaskType, isPending: isUpdating } = useUpdateTaskType();
  
  const isEditing = !!taskType;
  const isPending = isCreating || isUpdating;

  const iconLists = Icons;
  const form = useForm<TaskTypeFormData>({
    resolver: zodResolver(taskTypeSchema),
    defaultValues: {
      icon: "",
      color: "#000000",
      name: "",
      onlyDepartmentId: null,
    },
  });

  useEffect(() => {
    if (taskType) {
      form.reset({
        name: taskType.name,
        icon: taskType.icon,
        color: taskType.color,
        onlyDepartmentId: taskType.onlyDepartmentId || null,
      });
    } else {
      form.reset({
        icon: "",
        color: "#000000",
        name: "",
        onlyDepartmentId: null,
      });
    }
  }, [taskType, form]);

  const onSubmit = (data: TaskTypeFormData) => {
    // Transform the data to match UpsertTaskTypeDto format
    const transformedData: any = {
      icon: data.icon,
      color: data.color,
      name: data.name,
    };
    
    // Only include onlyDepartmentId if it has a value
    if (data.onlyDepartmentId) {
      transformedData.onlyDepartmentId = data.onlyDepartmentId;
    }

    if (isEditing && taskType) {
      updateTaskType(
        { data: transformedData, id: taskType.id },
        {
          onSuccess: () => {
            form.reset();
            onOpenChange(false);
            toast({
              title: "Success",
              description: "Task type updated successfully.",
              duration: 3000,
              variant: "default",
            });
          },
          onError: (error) => {
            toast({
              title: "Error",
              description: error.message || "Failed to update task type.",
              duration: 3000,
              variant: "destructive",
            });
          },
        }
      );
    } else {
      createTaskType(transformedData, {
        onSuccess: () => {
          form.reset();
          onOpenChange(false);
          toast({
            title: "Success",
            description: "Task type created successfully.",
            duration: 3000,
            variant: "default",
          });
        },
        onError: (error) => {
          toast({
            title: "Error",
            description: error.message || "Failed to create task type.",
            duration: 3000,
            variant: "destructive",
          });
        },
      });
    }
  };

  const handleCancel = () => {
    form.reset();
    onOpenChange(false);
  };

  const renderIcon = (iconName: string) => {
    const IconComponent = (LucideIcons as any)[iconName];
    return IconComponent ? (
      <IconComponent className="w-5 h-5" />
    ) : (
      <p className="text-sm text-muted-foreground">None</p>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-y-auto max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? `Edit Task Type: ${taskType?.name}` : "Add New Task Type"}
          </DialogTitle>
        </DialogHeader>

        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Task Type Name *</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter task type name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="icon"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Icon *</FormLabel>
                  <FormControl>
                    <Popover open={showIcons} onOpenChange={setShowIcons}>
                      <PopoverTrigger asChild>
                        <div className="relative">
                          {field.value && (
                            <div className="absolute left-3 top-1/2 -translate-y-1/2">
                              {renderIcon(field.value)}
                            </div>
                          )}
                          <Input
                            placeholder="e.g., task, assignment, work"
                            className={field.value ? "pl-10" : ""}
                            {...field}
                          />
                        </div>
                      </PopoverTrigger>
                      <PopoverContent className="max-w-[300px] grid grid-cols-5 p-2 gap-2 overflow-y-auto max-h-60">
                        {iconLists.map((iconName) => (
                          <div
                            key={iconName}
                            className="p-2 border rounded-md cursor-pointer hover:bg-gray-100 transition-colors"
                            onClick={() => {
                              field.onChange(iconName);
                              setShowIcons(false);
                            }}
                          >
                            {renderIcon(iconName)}
                          </div>
                        ))}
                      </PopoverContent>
                    </Popover>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="color"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Color *</FormLabel>
                  <FormControl>
                    <div className="flex items-center gap-2">
                      <Input
                        placeholder="#000000"
                        {...field}
                        className="flex-1"
                      />
                      <div
                        className="w-10 h-10 border border-gray-300 rounded cursor-pointer"
                        style={{ backgroundColor: field.value || "#000000" }}
                        onClick={() => setShowPicker(!showPicker)}
                      />
                    </div>
                  </FormControl>
                  {showPicker && (
                    <div className="absolute z-10 top-0 right-2">
                      <Sketch
                        color={field.value}
                        onChange={(color) => {
                          field.onChange(color.hex);
                          setShowPicker(false);
                        }}
                      />
                    </div>
                  )}
                  <FormDescription>
                    Hex color code (e.g., #FF5733)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="onlyDepartmentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Department Restriction</FormLabel>
                  <Select
                    onValueChange={(value) => 
                      field.onChange(value === "all" ? null : parseInt(value))
                    }
                    value={field.value ? field.value.toString() : "all"}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select department (optional)" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="all">All Departments</SelectItem>
                      {departments.map((department) => (
                        <SelectItem key={department.id} value={department.id.toString()}>
                          {department.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Select a specific department to restrict this task type, or leave as "All Departments" to make it available to everyone.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={handleCancel}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending 
                  ? (isEditing ? "Updating..." : "Creating...") 
                  : (isEditing ? "Update Task Type" : "Create Task Type")
                }
              </Button>
            </div>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}