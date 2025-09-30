"use client"

import { Badge } from "@/components/ui/badge"
import { CircularProgress } from "./CircularProgress"

interface KanbanHeaderProps {
  mode: "project" | "taskType" | "general"
  title: string
  onCreateTask?: () => void
  stats: {
    totalTasks: number
    taskTypes: number
    completedTasks: number
    progress: number
  }
  taskType?: string
}

export function KanbanHeader({ mode, title, stats, taskType }: KanbanHeaderProps) {
  return (
    <div className="bg-white border-b px-6 py-4">
      <div className="flex justify-between items-center">
        <div className="flex-1">
          <h1 className="text-xl font-semibold text-foreground">{title}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {mode === "project"
              ? "Manage tasks by project"
              : mode === "taskType"
                ? `Tasks of type: ${taskType}`
                : "Manage work by workflow and project"}

          </p>
        </div>

        <div className="flex items-center gap-4">
          {/* Total Tasks */}
          <div className="flex items-center gap-3 bg-muted/50 px-4 py-3 rounded-lg border">
            <div className="w-10 h-10 bg-background rounded-full flex items-center justify-center border">
              <span className="text-foreground font-semibold text-sm">{stats.totalTasks}</span>
            </div>
            <div>
              <p className="text-xs font-medium text-foreground">Total Tasks</p>
              <p className="text-xs text-muted-foreground">{stats.completedTasks} completed</p>
            </div>
          </div>

          {/* Task Types (for general mode) */}
          {mode === "general" && (
            <Badge variant="secondary" className="text-xs">
              {stats.taskTypes} types
            </Badge>
          )}

          {/* Circular Progress */}
          <div className="flex items-center gap-3 bg-muted/30 px-4 py-3 rounded-lg border">
            <CircularProgress
              value={stats.progress}
              size={40}
              strokeWidth={3}
            />
            <div>
              <p className="text-xs font-medium text-foreground">Progress</p>
              <p className="font-semibold text-foreground">{stats.progress}%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
