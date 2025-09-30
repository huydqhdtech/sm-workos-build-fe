import { SystemStatusDto, TaskDto, WorkflowStatusDto } from "@/auto/task-service"
import type { KanbanColumn } from "../types/kanban"

export const createColumnsFromWorkflowStatuses = (
  workflowStatuses: WorkflowStatusDto[],
  tasks: TaskDto[]
): KanbanColumn[] => {
  return workflowStatuses.map(status => ({
    id: status.id!.toString(),
    title: status.name,
    color: status.color,
    task: tasks.filter(task => {
      // Check both status.id and workflowStatus.id for compatibility
      return task.status?.id === status.id
    })
  }))
}

export const createColumnsFromSystemStatuses = (
  systemStatuses: SystemStatusDto[],
  tasks: TaskDto[]
): KanbanColumn[] => {
  return systemStatuses.map(status => ({
    id: status.id!.toString(),
    title: status.name,
    color: status.color,
    task: tasks.filter(task => {
      // Check both status.id and systemStatus.id for compatibility
      return task.status?.baseId === status.id
    })
  }))
}

export const createInitialColumns = (tasks: TaskDto[]): KanbanColumn[] => {
  return [
    {
      id: "1",
      title: "To do",
      task: tasks.filter(t => !t.status?.name || t.status?.name.toLowerCase().includes("todo") || t.status?.name.toLowerCase().includes("to do")),
      color: "bg-gray-100"
    },
    {
      id: "2",
      title: "In Progress",
      task: tasks.filter(t => t.status?.name?.toLowerCase().includes("progress")),
      color: "bg-blue-50"
    },
    {
      id: "3",
      title: "Done",
      task: tasks.filter(t => t.status?.name?.toLowerCase().includes("done") || t.status?.name?.toLowerCase().includes("complete")),
      color: "bg-green-50"
    }
  ]
}

export const getTaskStats = (tasks: TaskDto[]) => {
  const totalTasks = tasks.length
  const taskTypes = new Set(tasks.map(t => t.taskType?.name).filter(Boolean)).size
  const completedTasks = tasks.filter(t =>
    t.status?.baseStatus.isCompleted === true
  ).length

  return {
    totalTasks,
    taskTypes,
    completedTasks,
    progress: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
  }
}

