import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { UpsertCustomFieldDtoGroupEnum } from "@/auto/task-service"

export const fieldSchema = z.object({
  id: z.number().optional(),
  name: z.string().min(1, "Field name is required"),
  icon: z.string().min(1, "Icon is required"),
  dataTypeId: z.number().min(1, "Data type is required"),
  defaultValue: z.string().optional(),
  hideWhenEmpty: z.boolean().optional().default(false),
  order: z.number().optional(),
  group: z.nativeEnum(UpsertCustomFieldDtoGroupEnum).optional(),
  taskTypeId: z.number().nullable().optional(),
})

export type CreateFieldFormData = z.infer<typeof fieldSchema>

export default function useCreateFieldFormResolver() {
  return useForm<CreateFieldFormData>({
    resolver: zodResolver(fieldSchema),
    defaultValues: {
      name: "",
      icon: "",
      dataTypeId: undefined,
      defaultValue: "",
      hideWhenEmpty: false,
      order: 0,
      group: UpsertCustomFieldDtoGroupEnum.NUMBER_1,
      taskTypeId: null,
    },
  })
}
