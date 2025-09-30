import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

const createSubTaskSchema = z.object({
  name: z.string().min(1, "Task name is required"),
  description: z.string(),
}).catchall(z.union([z.string(), z.number(), z.boolean(), z.date()]).optional())

export type CreateSubTaskFormData = z.infer<typeof createSubTaskSchema> & {
  [key: string]: any
}

export default function useCreateSubTaskFormResolver() {
  return useForm<CreateSubTaskFormData>({
    resolver: zodResolver(createSubTaskSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  })
}
