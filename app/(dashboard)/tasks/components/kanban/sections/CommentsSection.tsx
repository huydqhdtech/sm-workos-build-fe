import React, { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { CardContent } from "@/components/ui/card"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  MessageSquare,
  ChevronDown,
  ChevronRight,
  Loader,
  Send
} from "lucide-react"
import { Form, FormField, FormItem, FormControl, FormMessage } from "@/components/ui/form"


import { toast } from "@/hooks/use-toast"
import { useAuth } from "@/app/auth/auth.provider"
import useTaskCommentFormResolver, { TaskCommentFormData } from "../hooks/useTaskCommentFormResolver"
import useGetTaskComments from "../hooks/queries/useGetTaskComments"
import useCreateTaskComment from "../../../hooks/mutations/useCreateTaskComment"
import { BaseDisplayUserDto } from "@/auto/task-service"
import { formatDateTime } from "@/utils/formatDateTime"

interface CommentsSectionProps {
  taskId: number
  users?: BaseDisplayUserDto[]
}

export const CommentsSection = ({ taskId, users }: CommentsSectionProps) => {
  const [isCommentsOpen, setIsCommentsOpen] = useState(true)

  const { authCore } = useAuth()
  const commentForm = useTaskCommentFormResolver()

  const { data: comments, isPending: isFetchingComments } = useGetTaskComments(taskId)
  const { mutate: createComment, isPending: isCreatingComment } = useCreateTaskComment()

  const handleCreateComment = useCallback(async (data: TaskCommentFormData) => {
    createComment({
      ...data,
      id: 0,
      taskId,
      commentorId: authCore?.user.id || 0,
      replyId: undefined,
    }, {
      onSuccess: () => {
        commentForm.reset()
        toast({
          title: "Comment posted",
          description: "Your comment has been posted successfully.",
          duration: 3000,
        })
      }
    })
  }, [createComment, taskId, authCore, commentForm])

  return (
    <CardContent className="p-4">
      <Collapsible open={isCommentsOpen} onOpenChange={setIsCommentsOpen}>
        <CollapsibleTrigger asChild>
          <div className="flex items-center justify-between cursor-pointer mb-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              <h3 className="text-foreground">
                Comments ({comments?.length || 0})
              </h3>
            </div>
            <div className="flex items-center gap-2">
              {isCommentsOpen ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </div>
          </div>
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-4">
          {/* Add Comment Form */}
          <div className="">
            <Form {...commentForm}>
              <form onSubmit={commentForm.handleSubmit(handleCreateComment)} className="space-y-4">
                <FormField
                  control={commentForm.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Textarea
                          placeholder="Write your comment here..."
                          rows={3}
                          {...field}
                          className="resize-none"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => commentForm.reset()}
                    disabled={isCreatingComment}
                  >
                    Clear
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={isCreatingComment || !commentForm.watch('content')?.trim()}
                  >
                    <Send className="h-4 w-4 mr-2" />
                    {isCreatingComment ? "Posting..." : "Post Comment"}
                  </Button>
                </div>
              </form>
            </Form>
          </div>

          {/* Comments List */}
          {isFetchingComments && (
            <div className="flex items-center justify-center p-6">
              <Loader className="h-6 w-6 animate-spin text-primary" />
            </div>
          )}

          {!isFetchingComments && (!comments || comments.length === 0) && (
            <div className="text-center p-6">
              <MessageSquare className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                No comments yet. Be the first to comment!
              </p>
            </div>
          )}

          {comments?.slice(0, 100).map((comment) => (
            <div key={comment.id} className="group p-4 rounded-lg bg-muted/20 hover:bg-muted/30 transition-colors">
              <div className="flex items-center gap-3 mb-3">
                <Avatar className="w-8 h-8 ring-2 ring-primary/20">
                  <AvatarFallback className="text-xs bg-primary/10 text-primary font-medium">
                    U{comment.commentorId}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {users?.find(f => f.id === comment.commentorId) ?
                      `${users.find(f => f.id === comment.commentorId)?.firstName || ''} ${users.find(f => f.id === comment.commentorId)?.lastName || ''}`.trim() || `User ${comment.commentorId}` :
                      `User ${comment.commentorId}`
                    }
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDateTime(comment.createdAt)}
                  </p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed pl-11">
                {comment.content}
              </p>
            </div>
          ))}
        </CollapsibleContent>
      </Collapsible>
    </CardContent>
  )
}