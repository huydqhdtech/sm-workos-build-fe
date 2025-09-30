"use client"

import { useState, useMemo } from "react"
import { format, addDays, isSameDay, eachDayOfInterval } from "date-fns"
import { enUS } from "date-fns/locale";
import { CheckCircle2, Circle, Folder, Calendar, ChevronLeft, ChevronRight, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { TaskDto } from "@/auto/task-service"
import { Button } from "@/components/ui/button";
import { useUpcomingTasks } from "../hooks/queries/useUpcomingTasks";
import { TaskPageHeader } from "../components/TaskPageHeader"
import dynamic from "next/dynamic";

const TaskDetailDialog = dynamic(() => import("../components/kanban/TaskDetailDialog"), { ssr: false });


export default function UpcomingTaskPage() {
  const [selectedTask, setSelectedTask] = useState<TaskDto | null>(null)
  const [isTaskDetailOpen, setIsTaskDetailOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date>(addDays(new Date(), 1))
  const [startDate, setStartDate] = useState<Date>(addDays(new Date(), 1))

  // Get 7 days starting from startDate
  const endDate = addDays(startDate, 6)
  const weekDates = eachDayOfInterval({ start: startDate, end: endDate })

  const { data: upcomingTasksData, isPending: isFetchingUpcomingTasksData, error } = useUpcomingTasks({
    fromDate: format(startDate, 'yyyy-MM-dd'),
    toDate: format(endDate, 'yyyy-MM-dd'),
    lang: 'vi'
  })

  // Filter tasks for selected date from API data
  const getTasksForDate = (date: Date) => {
    if (!upcomingTasksData?.tasksByDate) return []

    const dateStr = format(date, 'yyyy-MM-dd')
    const dayTasks = upcomingTasksData.tasksByDate.find(
      dayData => dayData.date === dateStr
    )
    return dayTasks?.tasks || []
  }

  const selectedDateTasks = getTasksForDate(selectedDate)

  // Check if task is completed based on status
  const isTaskCompleted = (task: TaskDto) => {
    return task.status?.name?.toLowerCase().includes('done') ||
      task.status?.name?.toLowerCase().includes('completed')
  }

  // Calculate stats for header - now dynamic based on selected date
  const stats = useMemo(() => {
    const totalTasksForSelectedDate = selectedDateTasks.length
    const completedTasksForSelectedDate = selectedDateTasks.filter(task => isTaskCompleted(task)).length
    const completedPercentageForSelectedDate = totalTasksForSelectedDate > 0
      ? Math.round((completedTasksForSelectedDate / totalTasksForSelectedDate) * 100)
      : 0

    // Also calculate overall stats for the week
    const totalTasksForWeek = upcomingTasksData?.totalTasks || 0
    const completedTasksForWeek = upcomingTasksData?.tasksByDate?.reduce((acc, day) => {
      return acc + (day.tasks?.filter(task => isTaskCompleted(task)).length || 0)
    }, 0) || 0

    return {
      // Selected date stats (for header display)
      totalTasksForSelectedDate,
      completedTasksForSelectedDate,
      completedPercentageForSelectedDate,
      // Week stats (for reference)
      totalTasksForWeek,
      completedTasksForWeek
    }
  }, [selectedDateTasks, upcomingTasksData])

  // Toggle task completion - implement API call later
  const toggleTaskCompletion = async (taskId: number) => { }

  // Open task detail
  const handleOpenTaskDetail = (task: TaskDto) => {
    setSelectedTask(task)
    setIsTaskDetailOpen(true)
  }

  // Navigation functions
  const goToPreviousWeek = () => {
    const newStartDate = addDays(startDate, -7)
    setStartDate(newStartDate)
    // If selected date is outside new range, select first day of new range
    if (selectedDate < newStartDate || selectedDate > addDays(newStartDate, 6)) {
      setSelectedDate(newStartDate)
    }
  }

  const goToNextWeek = () => {
    const newStartDate = addDays(startDate, 7)
    setStartDate(newStartDate)
    // If selected date is outside new range, select first day of new range
    if (selectedDate < newStartDate || selectedDate > addDays(newStartDate, 6)) {
      setSelectedDate(newStartDate)
    }
  }

  // Render task item for list views
  const TaskItem = ({ task }: { task: TaskDto }) => {
    const taskType = task.taskType
    const isCompleted = isTaskCompleted(task)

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
                  className={cn(
                    "text-xs px-2 py-0.5 h-5 font-medium",
                    task.status.name?.toLowerCase() === "done" && "bg-green-500 text-white",
                    task.status.name?.toLowerCase() === "in progress" && "bg-blue-500 text-white",
                    task.status.name?.toLowerCase() === "todo" && "bg-gray-500 text-white",
                  )}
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
        </div>
      </div>
    )
  }

  // Week navigation header
  const WeekNavigation = () => (
    <div className="flex items-center justify-between p-4">
      <Button
        variant="ghost"
        size="sm"
        onClick={goToPreviousWeek}
        className="p-2"
        disabled={isFetchingUpcomingTasksData}
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      <div className="flex items-center gap-2">
        {weekDates.map((date) => {
          const taskCount = getTasksForDate(date).length
          const isSelected = isSameDay(date, selectedDate)
          const isToday = isSameDay(date, new Date())

          return (
            <button
              key={date.toISOString()}
              onClick={() => setSelectedDate(date)}
              disabled={isFetchingUpcomingTasksData}
              className={cn(
                "relative flex flex-col items-center px-3 py-2 rounded-lg border transition-all duration-200 min-w-[60px] disabled:opacity-50 hover:scale-125",
                isSelected
                  ? "bg-blue-500 text-white shadow-sm"
                  : "hover:bg-gray-100 text-gray-700",
                isToday && !isSelected && "bg-blue-100 text-blue-700"
              )}
            >
              <span className="text-xs font-medium">
                {format(date, "EEE", { locale: enUS })}
              </span>
              <span className={cn(
                "text-lg font-semibold",
                isSelected ? "text-white" : "text-gray-900"
              )}>
                {format(date, "d")}
              </span>
              {taskCount > 0 && (
                <span className={cn(
                  "text-[8px] px-0.5 rounded mt-1 absolute bottom-1 right-1",
                  isSelected
                    ? "bg-white/20 text-white"
                    : "bg-blue-100 text-blue-600"
                )}>
                  {taskCount}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <Button
        variant="ghost"
        size="sm"
        onClick={goToNextWeek}
        className="p-2"
        disabled={isFetchingUpcomingTasksData}
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  )

  // Loading state
  if (isFetchingUpcomingTasksData) {
    return (
      <div className="bg-gray-50 min-h-screen">
        <div className="p-6 max-w-4xl mx-auto">
          <div className="rounded-lg mb-6">
            <TaskPageHeader
              title="Upcoming"
              subtitle={`${format(startDate, "d MMM", { locale: enUS })} - ${format(endDate, "d MMM yyyy", { locale: enUS })}`}
              stats={{
                totalTasks: 0,
                primaryMetric: 0,
                primaryMetricLabel: "Completed",
                primaryMetricPercentage: 0
              }}
            />
          </div>
          <div className="flex items-center justify-center py-12 bg-white shadow-sm rounded-lg">
            <div className="flex items-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
              <span className="text-gray-600">Loading upcoming tasks...</span>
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
        <div className="p-6 max-w-4xl mx-auto">
          <div className="rounded-lg mb-6">
            <TaskPageHeader
              title="Upcoming"
              subtitle={`${format(startDate, "d MMM", { locale: enUS })} - ${format(endDate, "d MMM yyyy", { locale: enUS })}`}
              stats={{
                totalTasks: 0,
                primaryMetric: 0,
                primaryMetricLabel: "Completed",
                primaryMetricPercentage: 0
              }}
            />
          </div>
          <div className="text-center py-12 bg-white shadow-sm rounded-lg">
            <div className="text-red-500 mb-4">
              <Calendar className="h-12 w-12 mx-auto mb-2" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Failed to load tasks
            </h3>
            <p className="text-gray-600 mb-4">
              There was an error loading your upcoming tasks. Please try again.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="p-6 max-w-4xl mx-auto">
        <div className="rounded-lg mb-6">
          <TaskPageHeader
            title="Upcoming"
            subtitle={`${format(selectedDate, "EEEE, d MMMM yyyy", { locale: enUS })}`}
            stats={{
              totalTasks: stats.totalTasksForSelectedDate,
              primaryMetric: stats.completedTasksForSelectedDate,
              primaryMetricLabel: "Completed",
              primaryMetricPercentage: stats.completedPercentageForSelectedDate
            }}
          />
        </div>

        {/* Week Navigation */}
        <WeekNavigation />

        {/* Selected Date Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-gray-500" />
              {format(selectedDate, "EEEE, d MMMM yyyy", { locale: enUS })}
            </h2>
            {selectedDateTasks.length > 0 && (
              <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                {selectedDateTasks.length} {selectedDateTasks.length === 1 ? 'task' : 'tasks'}
              </span>
            )}
          </div>
        </div>

        {/* Tasks List */}
        {selectedDateTasks.length > 0 ? (
          <div className="divide-y divide-gray-100 rounded-lg bg-white shadow-sm">
            {selectedDateTasks.map((task) => (
              <TaskItem key={task.id} task={task} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white shadow-sm rounded-lg">
            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No tasks for this date
            </h3>
            <p className="text-gray-600">
              You don't have any tasks scheduled for {format(selectedDate, "EEEE, d MMMM", { locale: enUS })}.
            </p>
          </div>
        )}

        {/* Task Detail Dialog */}
        {selectedTask && (
          <TaskDetailDialog
            taskId={selectedTask.id}
            open={isTaskDetailOpen}
            onOpenChange={setIsTaskDetailOpen}
          />
        )}
      </div>
    </div>
  )
}
