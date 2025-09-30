import { useCallback, useState } from "react"
import { toast } from "@/hooks/use-toast"
import { BaseDisplayUserDto, TaskDto } from "@/auto/iam-service"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form"
import {
  Plus,
  ChevronDown,
  ChevronRight,
  GitBranch,
  Loader,
  User,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { CardContent } from "@/components/ui/card"
import useCreateSubTaskFormResolver, { CreateSubTaskFormData } from "../hooks/useSubtaskFormResolver"
import useCreateTask from "../hooks/mutations/useCreateTask"
import useGetSubTasks from "../hooks/queries/useGetSubTasks"
import dynamic from "next/dynamic"

const TaskDetailDialog = dynamic(() => import("../TaskDetailDialog"), { ssr: false })

interface SubtasksSectionProps {
  taskId: number
  task: TaskDto
  users?: BaseDisplayUserDto[]

}

export const SubtasksSection = ({ taskId, task, users }: SubtasksSectionProps) => {
  const [isAddingSubtask, setIsAddingSubtask] = useState(false)
  const [isSubtasksOpen, setIsSubtasksOpen] = useState(true)
  const [showDetail, setShowDetail] = useState(false)
  const [selectedSubtaskId, setSelectedSubtaskId] = useState<number | null>(null)

  const subtaskForm = useCreateSubTaskFormResolver()
  const { mutateAsync: createSubtask, isPending: isCreatingSubtask } = useCreateTask()
  const { data: subTasksData, isPending: isFetchingSubTasks } = useGetSubTasks({
    page: 1,
    limit: 20,
    parentId: taskId,
  })

  const subTasks = subTasksData?.data || []
  const curentAssigner = users?.find(u => u.id === task.assigneeId)

  const handleCreateSubtask = useCallback(async (data: CreateSubTaskFormData) => {
    await createSubtask({
      ...data,
      id: 0,
      parentId: taskId,
      projectId: task.projectId!,
      taskTypeId: task.taskTypeId!,
      statusId: task.statusId!,
      assigneeId: data.assigneeId || task.assigneeId!,
      reporterId: data.reporterId || task.reporterId!,
      departmentId: task.departmentId!,
    }, {
      onSuccess: () => {
        subtaskForm.reset()
        setIsAddingSubtask(false)
        toast({
          title: "Subtask created",
          description: "The subtask has been created successfully.",
          duration: 3000,
        })
      }
    })
  }, [createSubtask, taskId, task, subtaskForm])

  const handleCancelSubtask = () => {
    subtaskForm.reset()
    setIsAddingSubtask(false)
  }


  return (
    <>
      <CardContent className="p-4">
        <Collapsible open={isSubtasksOpen} onOpenChange={setIsSubtasksOpen}>
          <Collapsible open={isSubtasksOpen} onOpenChange={setIsSubtasksOpen}>
            <CollapsibleTrigger asChild>
              <div className="flex items-center justify-between cursor-pointer mb-4">
                <div className="flex items-center gap-2">
                  <GitBranch className="h-4 w-4" />
                  <h3 className="text-foreground">
                    Subtasks ({subTasks?.length || 0})
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation()
                      setIsAddingSubtask(true)
                    }}
                    className="h-8"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-3">
              {/* Add Subtask Form */}
              {isAddingSubtask && (
                <div className="p-4 border-2 border-dashed border-primary/20 rounded-lg bg-primary/5">
                  <Form {...subtaskForm}>
                    <form onSubmit={subtaskForm.handleSubmit(handleCreateSubtask)} className="space-y-4">
                      <FormField
                        control={subtaskForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Subtask Name</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter subtask name..."
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={subtaskForm.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Enter subtask description..."
                                rows={3}
                                {...field}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={handleCancelSubtask}
                          disabled={isCreatingSubtask}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          size="sm"
                          disabled={isCreatingSubtask}
                        >
                          {isCreatingSubtask ? "Creating..." : "Create Subtask"}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </div>
              )}
              {isFetchingSubTasks && (
                <div className="flex items-center justify-center p-6">
                  <Loader className="h-6 w-6 animate-spin text-primary" />
                </div>
              )}
              {!isFetchingSubTasks && subTasks.length === 0 && !isAddingSubtask && (
                <p className="text-sm text-muted-foreground">
                  No subtasks available. Click "Add Subtask" to create one.
                </p>
              )}
              {/* Subtasks List */}
              {subTasks.map((subtask) => (
                <div key={subtask.id}
                  onClick={() => {
                    setSelectedSubtaskId(subtask.id)
                    setShowDetail(true)
                  }} className="px-3 py-1 rounded-lg bg-muted/20 hover:bg-muted/30 transition-colors border border-border/50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-1.5 rounded bg-primary/10">
                        <GitBranch className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground">{subtask.name}</h4>
                        <p className="text-xs text-muted-foreground">#{subtask.id}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {subtask.assigneeId && (
                        <Avatar className="w-5 h-5" >
                          <AvatarImage src={curentAssigner?.avatar} alt={`${curentAssigner?.firstName} ${curentAssigner?.lastName}`} />
                          <AvatarFallback className="text-[10px] font-medium bg-primary/10 text-primary">
                            {curentAssigner?.firstName?.[0] ?? <User className="w-3 h-3" />}{curentAssigner?.lastName?.[0]}
                          </AvatarFallback>
                        </Avatar>
                      )}
                      {subtask.status && (
                        <Badge
                          variant="secondary"
                          className="text-xs px-2 py-0.5"
                          style={{
                            backgroundColor: subtask.status.color ? `${subtask.status.color}15` : undefined,
                            color: subtask.status.color || undefined,
                          }}
                        >
                          {subtask.status.name}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </CollapsibleContent>
          </Collapsible>
        </Collapsible>
      </CardContent>
      {showDetail && selectedSubtaskId && (
        <TaskDetailDialog
          taskId={selectedSubtaskId}
          open={showDetail}
          onOpenChange={setShowDetail}
        />
      )}
    </>
  )
}