import { useState, useMemo, useCallback, useEffect } from "react"
import type { DropResult } from "@hello-pangea/dnd"
import { createColumnsFromWorkflowStatuses, createColumnsFromSystemStatuses, getTaskStats } from "../utils/kanbanUtils"
import { TaskDto } from "@/auto/task-service"
import useUpdateTaskStatus from "./mutations/useUpdateTaskStatus"
import { useQueryClient } from "@tanstack/react-query"
import { QUERY_KEY } from "@/constants/api"

interface UseKanbanBoardProps {
  tasks: TaskDto[]
  mode?: "project" | "taskType"
  workflowStatuses?: any[]
  systemStatuses?: any[]
  refetchTasks?: () => void
}

export function useKanbanBoard({ tasks, mode, workflowStatuses, systemStatuses, refetchTasks }: UseKanbanBoardProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedTaskType, setSelectedTaskType] = useState<string>("all")
  const [selectedTask, setSelectedTask] = useState<TaskDto | null>(null)
  const [workflowViewMode, setWorkflowViewMode] = useState<"project" | "taskType" | null>(null)
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false)

  const { mutateAsync: updateTaskStatus } = useUpdateTaskStatus()
  const queryClient = useQueryClient()

  const [localColumns, setLocalColumns] = useState<ReturnType<typeof createColumnsFromWorkflowStatuses>>([])

  const calculatedColumns = useMemo(() => {
    if (!tasks) return []
    if (mode === "taskType" && workflowStatuses) {
      return createColumnsFromWorkflowStatuses(workflowStatuses, tasks as TaskDto[])
    }
    if (mode === "project" && systemStatuses) {
      return createColumnsFromSystemStatuses(systemStatuses, tasks as TaskDto[])
    }
    return []
  }, [tasks, mode, workflowStatuses, systemStatuses])

  useEffect(() => {
    setLocalColumns(calculatedColumns)
  }, [calculatedColumns])

  const stats = useMemo(() => getTaskStats(tasks || []), [tasks])

  const taskTypes = useMemo(() => {
    if (!tasks) return []
    const types = new Set(tasks.map(t => t.taskType?.name).filter(Boolean))
    return Array.from(types)
  }, [tasks])

  const filteredColumns = useMemo(() => {
    return localColumns.map(column => ({
      ...column,
      task: column.task.filter(task => {
        const matchesSearch = task.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          task.description?.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesTaskType = selectedTaskType === "all" || task.taskType?.name === selectedTaskType

        return matchesSearch && matchesTaskType
      })
    }))
  }, [localColumns, searchTerm, selectedTaskType])

  const handleDragEnd = useCallback(async (result: DropResult) => {
    const { destination, source, draggableId } = result

    if (!destination || (destination.droppableId === source.droppableId && destination.index === source.index)) {
      return
    }
    if (mode !== "taskType") return

    const previousColumns = localColumns

    const sourceCol = localColumns.find(col => col.id === source.droppableId)
    const destCol = localColumns.find(col => col.id === destination.droppableId)
    if (!sourceCol || !destCol) return

    const sourceTasks = Array.from(sourceCol.task)
    const [movedTask] = sourceTasks.splice(source.index, 1)
    if (!movedTask) return

    const destTasks = Array.from(destCol.task)
    destTasks.splice(destination.index, 0, movedTask)

    const newColumns = localColumns.map(col => {
      if (col.id === source.droppableId) {
        return { ...col, task: sourceTasks }
      }
      if (col.id === destination.droppableId) {
        return { ...col, task: destTasks }
      }
      return col
    })

    setLocalColumns(newColumns)

    try {
      await updateTaskStatus({
        taskId: parseInt(draggableId),
        newStatus: { statusId: parseInt(destination.droppableId) }
      })
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.Tasks] })

    } catch (error) {
      setLocalColumns(previousColumns)
    }
  }, [localColumns, mode, updateTaskStatus, queryClient])

  const handleTaskClick = useCallback((task: TaskDto, mode: "project" | "taskType") => {
    setSelectedTask(task)
    setWorkflowViewMode(mode)
  }, [])

  const handleCloseWorkflow = useCallback(() => {
    setSelectedTask(null)
    setWorkflowViewMode(null)
  }, [])

  return {
    searchTerm,
    setSearchTerm,
    selectedTaskType,
    setSelectedTaskType,
    selectedTask,
    workflowViewMode,
    isCreateTaskOpen,
    setIsCreateTaskOpen,
    columns: filteredColumns,
    stats,
    taskTypes,
    handleDragEnd,
    handleTaskClick,
    handleCloseWorkflow
  }
}
