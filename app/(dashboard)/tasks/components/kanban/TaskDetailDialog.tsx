import React, { useState, useEffect, useMemo } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { CardContent } from "@/components/ui/card"

import {
  Edit,
  Save,
  X,
  Folder,
  GitBranch,
  Loader2,
} from "lucide-react"
import useGetTask from "./hooks/queries/useGetTask"
import useUpdateTask from "./hooks/mutations/useUpdateTask"
import { UpsertTaskDto } from "@/auto/task-service"
import useGetWorkflowStatuses from "../../hooks/queries/useGetWorkflowStatuses"
import useGetDepartments from "../../hooks/iam/useGetDepartments"
import useGetUsers from "../../hooks/iam/useGetUsers"
import useGetProjects from "../../hooks/queries/useGetProjects"
import { SubtasksSection } from "./sections/SubTasksSection"
import { CommentsSection } from "./sections/CommentsSection"
import { TaskDetailsTable } from "./sections/TaskDetailsTable"
import { ConfirmDialog } from "../common/confirm-dialog"

interface TaskDetailDialogProps {
  taskId: number
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function TaskDetailDialog({ taskId, open, onOpenChange }: TaskDetailDialogProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState<Partial<UpsertTaskDto>>({})
  const [showDetail, setShowDetail] = useState(false)
  const [showCancelConfirm, setShowCancelConfirm] = useState(false)

  const { data: users, isPending: isFetchingUsers } = useGetUsers();
  const { data: departments, isPending: isFetchingDepartments } = useGetDepartments();
  const { data: projects, isPending: isFetchingProjects } = useGetProjects();

  const { data: task, isPending: isFetchingTask, error } = useGetTask(taskId)
  const { data: workflowStatuses, isPending: isFetchingWorkflowStatuses } = useGetWorkflowStatuses(task?.taskType?.id || 0)
  const { mutateAsync: updateTask, isPending: isUpdating } = useUpdateTask()

  const { data: parentTask } = useGetTask(task?.parentId || 0)

  const isDirty = useMemo(() => {
    if (!task || !isEditing) return false

    return (
      formData.name !== task.name ||
      formData.description !== task.description ||
      formData.assigneeId !== task.assigneeId ||
      formData.dueDate !== task.dueDate ||
      formData.statusId !== task.statusId ||
      formData.projectId !== task.projectId ||
      formData.taskTypeId !== task.taskTypeId ||
      formData.reporterId !== task.reporterId ||
      formData.departmentId !== task.departmentId
    )
  }, [formData, task, isEditing])

  useEffect(() => {
    if (task) {
      setFormData({
        name: task.name,
        description: task.description,
        assigneeId: task.assigneeId,
        dueDate: task.dueDate,
        statusId: task.statusId,
        projectId: task.projectId,
        taskTypeId: task.taskTypeId,
        reporterId: task.reporterId,
        departmentId: task.departmentId,
      })
    }
  }, [task])

  const handleSave = async () => {
    await updateTask({ updateTaskDto: formData as UpsertTaskDto, taskId })
    setIsEditing(false)
  }

  const handleCancel = () => {
    if (isDirty) {
      setShowCancelConfirm(true)
    } else {
      performCancel()
    }
  }

  const performCancel = () => {
    if (task) {
      setFormData({
        name: task.name,
        description: task.description,
        assigneeId: task.assigneeId,
        dueDate: task.dueDate,
        statusId: task.statusId,
        projectId: task.projectId,
        taskTypeId: task.taskTypeId,
        reporterId: task.reporterId,
        departmentId: task.departmentId,
      })
    }
    setIsEditing(false)
  }

  if (isFetchingTask) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[80vh] border-0 shadow-2xl">
          <DialogHeader>
            <DialogTitle>Loading Task Details</DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center p-12">
            <div className="flex flex-col items-center space-y-4">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Loading task details...</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    )
  }
  if (error) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[80vh] border-0 shadow-2xl">
          <DialogHeader>
            <DialogTitle>Error Loading Task</DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center p-12">
            <div className="flex flex-col items-center space-y-4">
              <div className="h-8 w-8 rounded-full bg-destructive/10 flex items-center justify-center">
                <X className="h-4 w-4 text-destructive" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-foreground">Failed to load task</p>
                <p className="text-xs text-muted-foreground">{error.message || "An unknown error occurred"}</p>
              </div>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-6xl max-h-[90vh] border-0 shadow-2xl bg-gradient-to-br from-background to-muted/20 p-5 flex flex-col">
          {/* Header - Fixed */}
          <div className="p-6 border-b flex-shrink-0">
            <DialogHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Folder className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <DialogTitle className="text-lg text-foreground">
                      {isEditing ? (
                        <Input
                          value={formData.name || ""}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="text-lg border-0 bg-transparent p-0 h-auto focus-visible:ring-0 font-semibold"
                          placeholder="Enter task name"
                        />
                      ) : (
                        task.name
                      )}
                    </DialogTitle>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-xs text-muted-foreground">
                        Task #{task.id} • {task.taskType?.name || "Task"}
                      </p>
                      {task.parentTask && (
                        <Badge variant="outline" className="text-xs">
                          <GitBranch className="w-3 h-3 mr-1" />
                          Subtask of #{task.parentTask.id}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {isEditing ? (
                    <>
                      <Button
                        size="sm"
                        onClick={handleSave}
                        disabled={isUpdating}
                        className="bg-green-600 hover:bg-green-700 text-white shadow-lg"
                      >
                        <Save className="h-4 w-4 mr-2" />
                        {isUpdating ? "Saving..." : "Save"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleCancel}
                        disabled={isUpdating}
                        className="hover:bg-destructive/10 hover:text-destructive hover:border-destructive"
                      >
                        <X className="h-4 w-4 mr-2" />
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setIsEditing(true)}
                      className="bg-background/50 backdrop-blur-sm hover:bg-primary hover:text-primary-foreground transition-all duration-200"
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Task
                    </Button>
                  )}
                </div>
              </div>
            </DialogHeader>
          </div>

          {/* Content - Scrollable */}
          <div className="flex-1 overflow-auto">
            <div className="h-full grid grid-cols-6 gap-6">
              {/* Main Content - Left Column */}
              <div className="col-span-4 overflow-y-auto p-6 pr-0 pt-0 space-y-1">
                {/* Description */}
                <div className="">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-foreground">Description</h3>
                    </div>
                    {isEditing ? (
                      <Textarea
                        value={formData.description || ""}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Enter task description..."
                        rows={6}
                        className="resize-none border-0 bg-muted/30 focus-visible:ring-1 focus-visible:ring-primary"
                      />
                    ) : (
                      <div className="">
                        <p className="text-sm text-muted-foreground">
                          {task.description || (
                            <span className="italic text-muted-foreground/60">
                              No description provided
                            </span>
                          )}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </div>
                {/* Subtasks */}
                {!task.parentId && isEditing === false && (
                  <SubtasksSection taskId={taskId} task={task} users={users} />
                )}
                {task.parentId && (
                  <div onClick={() => setShowDetail(true)} className="px-3 py-1 rounded-lg bg-muted/20 hover:bg-muted/30 transition-colors border border-border/50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-1.5 rounded bg-primary/10">
                          <GitBranch className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <h4 className="font-medium text-foreground">{parentTask?.name}</h4>
                          <p className="text-xs text-muted-foreground">#{parentTask?.id}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {parentTask?.status && (
                          <Badge
                            variant="secondary"
                            className="text-xs px-2 py-0.5"
                            style={{
                              backgroundColor: parentTask.status.color ? `${parentTask.status.color}15` : undefined,
                              color: parentTask.status.color || undefined,
                            }}
                          >
                            {parentTask.status.name}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Comments */}
                {isEditing === false && (
                  <CommentsSection taskId={taskId} users={users} />
                )}
              </div>

              {/* Sidebar - Right Column */}
              <div className="col-span-2 space-y-4 overflow-y-auto p-6 pl-0 pt-0">
                <TaskDetailsTable
                  task={task}
                  isEditing={isEditing}
                  formData={formData}
                  setFormData={setFormData}
                  users={users}
                  departments={departments}
                  projects={projects}
                  workflowStatuses={workflowStatuses}
                  isFetchingUsers={isFetchingUsers}
                  isFetchingDepartments={isFetchingDepartments}
                  isFetchingProjects={isFetchingProjects}
                  isFetchingWorkflowStatuses={isFetchingWorkflowStatuses}
                />
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Cancel Confirmation Dialog */}
      <ConfirmDialog
        open={showCancelConfirm}
        onOpenChange={setShowCancelConfirm}
        onConfirm={performCancel}
        title="Discard changes?"
        description="You have unsaved changes. Are you sure you want to discard them?"
        confirmText="Discard"
        cancelText="Keep editing"
        variant="destructive"
      />

      {showDetail && parentTask && (
        <TaskDetailDialog
          taskId={parentTask.id}
          open={showDetail}
          onOpenChange={setShowDetail}
        />
      )}
    </>
  )
}