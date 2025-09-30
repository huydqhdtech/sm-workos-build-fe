import React from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import * as Icons from 'lucide-react';
import { UseFormReturn } from "react-hook-form";
import { DataTypeDto } from "@/auto/task-service";
import FieldFormBase from "@/app/admin/tasks/components/FieldFormBase";

interface FieldFormProps {
  form: UseFormReturn<any>;
  onSubmit: (data: any) => void;
  onCancel: () => void;
  isPending: boolean;
  isEdit?: boolean;
  taskTypeId?: number;
}

export default function FieldForm({ form, onSubmit, onCancel, isPending, isEdit = false }: FieldFormProps) {

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FieldFormBase 
          form={form}
          isEdit={isEdit}
          showGroup={false}
        />

        {/* Warning note for edit mode */}
        {isEdit && (
          <div className="bg-amber-50 border border-amber-200 rounded-md p-3 mt-4">
            <div className="flex items-start gap-2">
              <div className="text-amber-600 text-sm">
                ⚠️ <strong>Note:</strong> Changes will be automatically applied to all task types using this system field.
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? (isEdit ? "Updating..." : "Creating...") : (isEdit ? "Update Field" : "Create Field")}
          </Button>
        </div>
      </form>
    </Form>
  );
}
