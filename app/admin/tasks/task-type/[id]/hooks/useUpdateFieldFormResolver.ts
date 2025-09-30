import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { UpsertCustomFieldDtoGroupEnum, CustomFieldDto } from "@/auto/task-service"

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
      group: initialData?.group || UpsertCustomFieldDtoGroupEnum.NUMBER_4,
      rules: initialData?.rules.map(rule => ({ ...rule, configParams: JSON.parse(rule.configParams || '{}') })) || [],
      events: initialData?.events.map(event => ({
        ...event,
        configParams: JSON.parse(event.configParams || '{}'),
        actions: event.actions
          ? event.actions.map(action => ({
              ...action,
              configParams: JSON.parse(action.configParams || '{}'),
            }))
          : [],
      })) || [],
    },
  })
}
