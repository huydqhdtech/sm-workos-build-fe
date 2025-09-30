import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { UpsertCustomFieldDtoGroupEnum, CustomFieldDto } from "@/auto/task-service"
import { fieldSchema } from "./useCreateFieldFormResolver"

export type UpdateFieldFormData = typeof fieldSchema._type

export default function useUpdateFieldFormResolver(initialData?: CustomFieldDto) {
  return useForm<UpdateFieldFormData>({
    resolver: zodResolver(fieldSchema),
    defaultValues: {
      id: initialData?.id || 0,
      name: initialData?.name || "",
      icon: initialData?.icon || "Info",
      hideWhenEmpty: initialData?.hideWhenEmpty || false,
      dataTypeId: initialData?.dataTypeId || undefined,
      defaultValue: initialData?.defaultValue || "",
      order: initialData?.order || 0,
      group: initialData?.group || UpsertCustomFieldDtoGroupEnum.NUMBER_3,
    },
  })
}
