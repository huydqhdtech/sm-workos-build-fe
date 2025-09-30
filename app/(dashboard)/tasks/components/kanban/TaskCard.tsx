import React, { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Calendar, User, Folder, ArrowRight, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { TaskDto } from "@/auto/task-service"
import dynamic from "next/dynamic"
import useGetProjectWithId from "../../hooks/iam/useGetProjectWithId"
import { useGetUserDetail } from "@/app/admin/teams/users/hooks/useGetUserDetail"
import { formatDateTime } from "@/utils/formatDateTime"

const TaskDetailDialog = dynamic(() => import("./TaskDetailDialog"), { ssr: false })

interface TaskCardProps {
  task: TaskDto
  showTaskName?: boolean
  mode: "project" | "taskType"
  isSubtask?: boolean
  isWithSubtasks?: boolean
}

export function TaskCard({ task, showTaskName = false, mode, isWithSubtasks }: TaskCardProps) {
  const [showDetail, setShowDetail] = useState(false)
  const { data: projectDetail } = useGetProjectWithId(task.projectId)
  const { data: user } = task.assigneeId ? useGetUserDetail(task.assigneeId || 0) : { data: null }

  const isSubtask = task.parentId !== null ? true : false
  return (
    <>
      <div
        className={cn(
          "rounded-lg border shadow px-5 py-3 hover:shadow-md transition-shadow cursor-pointer bg-white border-gray-200",
          task.waitingTransform && "opacity-70"
        )}
        onClick={() => setShowDetail(true)}
      >
        {/* Header */}
        {task.waitingTransform && (
          <div className="flex items-center gap-2 mb-2">
            <Badge
              variant="outline"
              className="text-xs bg-amber-50 text-amber-700 border-amber-200 flex items-center gap-1"
            >
              <Loader2 className="h-3 w-3 animate-spin" />
              Transforming
            </Badge>
          </div>
        )}
        {!isWithSubtasks && (
          <div className="flex gap-2 items-center">
            <Folder className="h-4 w-4 text-gray-400 mb-2" />
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs text-gray-600">
                {projectDetail?.name ? projectDetail.name : "No Project"}
              </span>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-4 mb-2">
          <h4 className={cn(
            "text-gray-900 text-sm line-clamp-2 flex-1",
          )}>
            {isSubtask}{task.name || "Untitled Task"}
          </h4>
          {/* status */}
          <div className="">
            <Badge
              variant="outline"
              className={cn(
                "text-xs",
                isSubtask && "text-xs bg-blue-100 border-blue-300"
              )}
              style={{
                borderColor: mode === "project" ? task.status?.color : task.status?.baseStatus?.color,
                color: mode === "project" ? task.status?.color : task.status?.baseStatus?.color,
                backgroundColor: mode === "project"
                  ? (task.status?.color ? `${task.status.color}30` : undefined)
                  : (task.status?.baseStatus?.color ? `${task.status?.baseStatus?.color}30` : undefined)
              }}
            >
              {mode === "project"
                ? (task.status?.name ? task.status?.name : "No Status")
                : (task.status?.baseStatus?.name ? task.status?.baseStatus?.name : "No Status")}
            </Badge>
          </div>
        </div>

        {/* Description */}
        {!isWithSubtasks && (
          <p className={cn(
            "text-xs text-gray-600 mb-3 line-clamp-2",
            isSubtask && "pl-2 text-gray-500"
          )}>
            {task.description || "No description"}
          </p>
        )}

        <div className="">
          <div className="flex items-center gap-2">
            {/* Task Type */}
            {!isWithSubtasks && task.taskType?.name && (
              <div className="mb-3">
                <Badge variant="outline" className={cn(
                  "text-xs bg-blue-50 text-blue-700 border-blue-200",
                  isSubtask && "bg-blue-100 text-blue-600"
                )}>
                  {task.taskType.name}
                </Badge>
              </div>
            )}

            {/* task Name - Only show if requested */}
            {showTaskName && (
              <div className="mb-3">
                <Badge variant="outline" className={cn(
                  "text-xs bg-purple-50 text-purple-700 border-purple-200 flex items-center gap-1",
                  isSubtask && "bg-purple-100 text-purple-600"
                )}>
                  <Folder className="h-3 w-3" />
                  {isSubtask ? "S" : "T"}#{task.id}
                </Badge>
              </div>
            )}
          </div>

          {/* Footer */}
          {!isWithSubtasks && (
            <div className="flex items-center justify-between text-xs text-gray-500">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <Avatar className="w-5 h-5" >
                    <AvatarImage src={user?.avatar} alt={`${user?.firstName} ${user?.lastName}`} />
                    <AvatarFallback className="text-[10px] font-medium bg-primary/10 text-primary">
                      {user?.firstName?.[0] ?? <User className="w-3 h-3" />}{user?.lastName?.[0]}
                    </AvatarFallback>
                  </Avatar>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                <span className={cn(
                  "text-xs",
                  task.dueDate ? "text-gray-600" : "text-gray-400"
                )}>
                  {formatDateTime(task.dueDate)}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
      {showDetail && (
        <TaskDetailDialog
          taskId={task.id}
          open={showDetail}
          onOpenChange={setShowDetail}
        />
      )}
    </>
  )
}
