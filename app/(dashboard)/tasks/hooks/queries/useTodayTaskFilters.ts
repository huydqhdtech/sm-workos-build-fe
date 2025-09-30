import { TaskDto } from "@/auto/task-service"
import { useMemo } from "react"
import { isPast, isToday } from "date-fns"

// hooks/useTodayTaskFilters.ts
interface TaskGroup {
  groupType: string
  tasks: TaskDto[]
}

interface TodayData {
  groups: TaskGroup[]
}

interface UseTodayTaskFiltersProps {
  todayData: TodayData
  searchTerm: string
  selectedFilter: string // "all" or "overdue"
}

export function useTodayTaskFilters({
  todayData,
  searchTerm,
  selectedFilter
}: UseTodayTaskFiltersProps) {
  return useMemo(() => {
    if (!todayData?.groups) {
      return { overdueTasks: [], todayTasks: [], completedTasks: [] }
    }

    const filterTasks = (tasks: TaskDto[]) => {
      let filtered = tasks

      // Search filter
      if (searchTerm.trim()) {
        const lowercaseSearchTerm = searchTerm.toLowerCase()
        filtered = filtered.filter(task =>
          task.name?.toLowerCase().includes(lowercaseSearchTerm) ||
          task.description?.toLowerCase().includes(lowercaseSearchTerm) ||
          task.id?.toString().includes(lowercaseSearchTerm) ||
          task.projectId?.toString().includes(lowercaseSearchTerm) ||
          task.taskType?.name?.toLowerCase().includes(lowercaseSearchTerm) ||
          task.status?.name?.toLowerCase().includes(lowercaseSearchTerm)
        )
      }

      // Filter by overdue status
      if (selectedFilter === "overdue") {
        filtered = filtered.filter(task => {
          if (!task.dueDate) return false
          const dueDate = new Date(task.dueDate)
          const isCompleted = task.status?.name?.toLowerCase().includes('done') ||
            task.status?.name?.toLowerCase().includes('completed')
          return isPast(dueDate) && !isToday(dueDate) && !isCompleted
        })
      }

      return filtered
    }

    const getTaskGroup = (groupType: string) => {
      return todayData.groups?.find(group => group.groupType === groupType) || { tasks: [] }
    }

    const allTasks = [
      ...getTaskGroup('overdue').tasks,
      ...getTaskGroup('today').tasks,
      ...getTaskGroup('completed').tasks
    ]

    if (selectedFilter === "overdue") {
      // When filtering for overdue, show only overdue tasks from all groups
      const filteredTasks = filterTasks(allTasks)
      return {
        overdueTasks: filteredTasks,
        todayTasks: [],
        completedTasks: []
      }
    } else {
      // Show all tasks in their respective groups
      return {
        overdueTasks: filterTasks(getTaskGroup('overdue').tasks),
        todayTasks: filterTasks(getTaskGroup('today').tasks),
        completedTasks: filterTasks(getTaskGroup('completed').tasks)
      }
    }
  }, [todayData, searchTerm, selectedFilter])
}