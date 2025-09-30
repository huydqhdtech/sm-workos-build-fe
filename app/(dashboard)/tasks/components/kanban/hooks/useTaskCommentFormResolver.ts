import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

const taskCommentSchema = z.object({
  content: z.string().min(1, 'Comment content is required').max(1000, 'Comment is too long'),
  replyId: z.number().optional().nullable(),
})

export type TaskCommentFormData = z.infer<typeof taskCommentSchema>

export default function useTaskCommentFormResolver() {
  return useForm<TaskCommentFormData>({
    resolver: zodResolver(taskCommentSchema),
    defaultValues: {
      content: '',
      replyId: null,
    },
  })
}
