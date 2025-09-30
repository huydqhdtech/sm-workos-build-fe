import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { useAuth } from "@/app/auth/auth.provider"

const taskCustomFieldInputSchema = z.object({
  customFieldId: z.number(),
  fieldValue: z.string()
})

const upsertTaskSchema = z.object({
  parentId: z.number().optional(),
  name: z.string().min(1, "Task name is required"),
  description: z.string().optional(),
  projectId: z.number().min(1, "Project is required"),
  taskTypeId: z.number().min(1, "Task type is required"),
  statusId: z.number().min(1, "Status is required"),
  assigneeId: z.number().optional(),
  reporterId: z.number().optional(),
  departmentId: z.number().optional(),
  dueDate: z.date().optional(),
  customFields: z.array(taskCustomFieldInputSchema).optional()
}).catchall(z.union([z.string(), z.number(), z.boolean(), z.date()]).optional())

export type UpsertTaskFormData = z.infer<typeof upsertTaskSchema> & {
  [key: string]: any
}

export default function useTaskFormResolver() {
  const { authCore } = useAuth();

  return useForm<UpsertTaskFormData>({
    resolver: zodResolver(upsertTaskSchema),
    defaultValues: {
      parentId: undefined,
      name: "",
      description: "",
      projectId: undefined,
      taskTypeId: undefined,
      statusId: 0,
      assigneeId: undefined,
      reporterId: authCore?.user.id || undefined,
      departmentId: undefined,
      dueDate: undefined,
      customFields: []
    },
  })
}
