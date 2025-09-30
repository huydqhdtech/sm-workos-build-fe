"use client"

import { useMemo, useState } from "react"
import { format, isToday, isPast, parseISO, differenceInDays } from "date-fns"
import { enUS } from "date-fns/locale";
import { CheckCircle2, Circle, Flag, AlertCircle, Folder, Loader2, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { useTodayTasks } from "../hooks/queries/useTodayTasks"
import { TaskDto } from "@/auto/task-service"
import { Button } from "@/components/ui/button";
import { useTodayTaskFilters } from "../hooks/queries/useTodayTaskFilters";
import { TodayFilters } from "../components/TodayPageFilter";
import { TaskPageHeader } from "../components/TaskPageHeader"
import dynamic from "next/dynamic";

const TaskDetailDialog = dynamic(() => import("../components/kanban/TaskDetailDialog"), { ssr: false });

export default function TodayTaskPage() {
  const { data: todayData, isLoading, error, refetch } = useTodayTasks();
  const [selectedTask, setSelectedTask] = useState<TaskDto | null>(null)
  const [isTaskDetailOpen, setIsTaskDetailOpen] = useState(false)

  // Filter states
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedFilter, setSelectedFilter] = useState<string>("all") // "all" or "overdue"

  // Use filtered data
  const { overdueTasks, todayTasks, completedTasks } = useTodayTaskFilters({
    todayData: todayData || { groups: [] },
    searchTerm,
    selectedFilter
  })

  // Calculate stats for display
  const stats = useMemo(() => {
    const total = overdueTasks.length + todayTasks.length + completedTasks.length
    const overduePercentage = total > 0 ? Math.round((overdueTasks.length / total) * 100) : 0

    return {
      total,
      overdue: overdueTasks.length,
      today: todayTasks.length,
      completed: completedTasks.length,
      hasActiveFilters: searchTerm.trim() !== "" || selectedFilter !== "all",
      // New stats for header
      totalTasks: total,
      overdueTasks: overdueTasks.length,
      overduePercentage
    }
  }, [overdueTasks, todayTasks, completedTasks, searchTerm, selectedFilter])

  // Clear all filters
  const clearAllFilters = () => {
    setSearchTerm("")
    setSelectedFilter("all")
  }

  // Check if task is completed based on status
  const isTaskCompleted = (task: TaskDto) => {
    return task.status?.name?.toLowerCase().includes('done') ||
      task.status?.name?.toLowerCase().includes('completed')
  }

  // Toggle task completion - you'll need to implement the API call
  const toggleTaskCompletion = async (taskId: number) => {
    try {
      console.log("Toggling task completion for:", taskId)
      // TODO: Implement API call to update task status
    } catch (error) {
      console.error("Failed to update task:", error)
    }
  }

  // Open task detail
  const handleOpenTaskDetail = (task: TaskDto) => {
    setSelectedTask(task)
    setIsTaskDetailOpen(true)
  }

  // Render task item for list views
  const TaskItem = ({ task }: { task: TaskDto }) => {
    const taskType = task.taskType
    const isCompleted = isTaskCompleted(task)
    const dueDate = task.dueDate ? new Date(task.dueDate) : null

    // Calculate overdue days
    const getOverdueDays = () => {
      if (!dueDate || !isPast(dueDate) || isToday(dueDate) || isCompleted) return 0
      return differenceInDays(new Date(), dueDate)
    }

    const overdueDays = getOverdueDays()

    return (
      <div
        className={cn(
          "flex items-start gap-3 p-4 transition-all duration-200 hover:bg-gray-50 group cursor-pointer",
          isCompleted && "opacity-70",
        )}
        onClick={() => handleOpenTaskDetail(task)}
      >
        <Button
          onClick={(e) => {
            e.stopPropagation()
            toggleTaskCompletion(task.id)
          }}
          variant="ghost">
          {isCompleted ? (
            <CheckCircle2 className="h-5 w-5 text-green-500" />
          ) : (
            <Circle className="h-5 w-5 text-gray-300 group-hover:text-gray-400" />
          )}
        </Button>
        <div className="flex-1 min-w-0">
          <div className="mb-2">
            <div className="flex items-center gap-1.5">
              <Folder className="h-3.5 w-3.5 text-gray-400" />
              <span className="text-xs text-gray-600 font-medium">
                Project {task.projectId}
              </span>
            </div>
          </div>

          <div className="flex items-start justify-between">
            <p className={cn("text-sm font-medium text-gray-900", isCompleted && "line-through text-gray-500")}>
              {task.name}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 mt-2 mb-1.5">
            {taskType && (
              <Badge variant="outline" className="text-xs px-2 py-0.5 h-5 bg-gray-50 text-gray-700 border-gray-300">
                {taskType.name}
              </Badge>
            )}
            {task.status && (
              <>
                {taskType && <span className="text-gray-400 text-xs">/</span>}
                <Badge
                  variant="outline"
                  className="text-xs px-2 py-0.5 h-5 font-medium"
                  style={{
                    borderColor: task.status.color,
                    color: task.status.color,
                    backgroundColor: task.status.color ? `${task.status.color}30` : undefined
                  }}
                >
                  {task.status.name}
                </Badge>
              </>
            )}
          </div>

          {task.description && (
            <p className="text-xs text-gray-600 mb-2 line-clamp-2">
              {task.description}
            </p>
          )}

          <div className="flex items-center">
            <div
              className={cn(
                "text-xs flex items-center",
                dueDate && isPast(dueDate) && !isCompleted ? "text-red-500" : "text-gray-500",
              )}
            >
              {overdueDays > 0 && (
                <>
                  <AlertCircle className="h-3 w-3 mr-1" />
                  <span className="mr-1">{overdueDays} overdue date:</span>
                </>
              )}
              {dueDate ? (
                <span>{format(dueDate, "d MMM", { locale: enUS })}</span>
              ) : (
                <span className="text-gray-400">Indefinitely</span>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  const SectionHeader = ({ title, className }: { title: string; className?: string }) => (
    <h2 className={cn("text-xs uppercase font-medium text-gray-500 mb-3", className)}>{title}</h2>
  )

  // Loading state
  if (isLoading) {
    return (
      <div className="bg-gray-50 min-h-screen">
        <div className="p-6 max-w-3xl mx-auto">
          <TaskPageHeader
            title="Today"
            subtitle={format(new Date(), "EEEE, d MMMM", { locale: enUS })}
            stats={{
              totalTasks: 0,
              primaryMetric: 0,
              primaryMetricLabel: "Overdue",
              primaryMetricPercentage: 0,
              hasActiveFilters: false
            }}
          />
          <div className="flex items-center justify-center h-96">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
              <p className="text-sm text-gray-600">Tasks loading...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="bg-gray-50 min-h-screen">
        <div className="p-6 max-w-3xl mx-auto">
          <TaskPageHeader
            title="Today"
            subtitle={format(new Date(), "EEEE, d MMMM", { locale: enUS })}
            stats={{
              totalTasks: 0,
              primaryMetric: 0,
              primaryMetricLabel: "Overdue",
              primaryMetricPercentage: 0,
              hasActiveFilters: false
            }}
          />
          <div className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Error</h3>
            <p className="text-gray-600 mb-4">{error?.message || 'Data cannot be downloaded'}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="p-6 max-w-3xl mx-auto">
        <div className="rounded-lg mb-6">
          <TaskPageHeader
            title="Today"
            subtitle={format(new Date(), "EEEE, d MMMM", { locale: enUS })}
            stats={{
              totalTasks: stats.totalTasks,
              primaryMetric: stats.overdueTasks,
              primaryMetricLabel: "Overdue",
              primaryMetricPercentage: stats.overduePercentage,
              hasActiveFilters: stats.hasActiveFilters
            }}
            onClearFilters={clearAllFilters}
          />

          {/* Filter Component */}
          <div className="mb-6">
            <TodayFilters
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              selectedFilter={selectedFilter}
              onFilterChange={setSelectedFilter}
            />
          </div>
        </div>

        {/* Display filter results summary */}
        {stats.hasActiveFilters && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-sm">
                <span className="text-blue-700 font-medium">Filter results:</span>
                {stats.overdue > 0 && (
                  <span className="text-red-600">{stats.overdue} overdue</span>
                )}
                {stats.today > 0 && (
                  <span className="text-blue-600">{stats.today} today</span>
                )}
                {stats.completed > 0 && (
                  <span className="text-green-600">{stats.completed} completed</span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Show empty state when no results after filtering */}
        {stats.hasActiveFilters && stats.total === 0 && (
          <div className="text-center py-12 bg-white shadow-sm rounded-lg mb-8">
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No tasks found
            </h3>
            <p className="text-gray-600 mb-4">
              Try changing your filter or search terms
            </p>
            <Button variant="outline" onClick={clearAllFilters}>
              Clear all filters
            </Button>
          </div>
        )}

        {overdueTasks.length > 0 && (
          <div className="mb-8">
            <SectionHeader
              title={`Overdue (${overdueTasks.length})`}
              className="text-red-500"
            />
            <div className="divide-y divide-gray-100 rounded-lg bg-white shadow-sm">
              {overdueTasks.map((task) => (
                <TaskItem key={task.id} task={task} />
              ))}
            </div>
          </div>
        )}

        <div className="mb-8">
          <SectionHeader title={`Today (${todayTasks.length})`} />
          {todayTasks.length > 0 ? (
            <div className="divide-y divide-gray-100 rounded-lg bg-white shadow-sm">
              {todayTasks.map((task) => (
                <TaskItem key={task.id} task={task} />
              ))}
            </div>
          ) : !stats.hasActiveFilters ? (
            <div className="text-center py-12 bg-white shadow-sm rounded-lg">
              <div className="text-center py-12">
                <Folder className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No tasks
                </h3>
                <p className="text-gray-600">
                  There are currently no tasks in this time range.
                </p>
              </div>
            </div>
          ) : null}
        </div>

        {completedTasks.length > 0 && (
          <div>
            <SectionHeader title={`Completed (${completedTasks.length})`} />
            <div className="divide-y divide-gray-100 rounded-lg bg-white shadow-sm">
              {completedTasks.map((task) => (
                <TaskItem key={task.id} task={task} />
              ))}
            </div>
          </div>
        )}

        {/* Task Detail Dialog */}
        <TaskDetailDialog
          taskId={selectedTask?.id || 0}
          open={isTaskDetailOpen}
          onOpenChange={setIsTaskDetailOpen}
        />
      </div>
    </div>
  )
}