import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { UpsertCustomFieldDtoGroupEnum, CustomFieldRuleDto } from "@/auto/task-service"

const customFieldRuleSchema = z.object({
  dataTypeRuleId: z.number(),
  configParams: z.any().optional(),
  isActive: z.boolean().optional(),
})

const customFieldEventActionSchema = z.object({
  taskActionId: z.number(),
  configParams: z.any().optional(),
  isActive: z.boolean().optional(),
})

const customFieldEventSchema = z.object({
  dataTypeEventId: z.number(),
  configParams: z.any().optional(),
  isActive: z.boolean().optional(),
  actions: z.array(customFieldEventActionSchema).optional(),
})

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
  rules: z.array(customFieldRuleSchema).optional(),
  events: z.array(customFieldEventSchema).optional(),
})

export type CreateFieldFormData = z.infer<typeof fieldSchema>

export default function useCreateFieldFormResolver() {
  return useForm<CreateFieldFormData>({
    resolver: zodResolver(fieldSchema),
    defaultValues: {
      name: "",
      icon: "Info",
      dataTypeId: undefined,
      defaultValue: "",
      hideWhenEmpty: false,
      order: 0,
      group: UpsertCustomFieldDtoGroupEnum.NUMBER_4,
      taskTypeId: null,
      rules: [],
    },
  })
}
