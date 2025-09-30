"use client"

import React, { useMemo, useState, useEffect } from "react"
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd"
import { Badge } from "@/components/ui/badge"
import { KanbanHeader } from "./components/KanbanHeader"
import { cn } from "@/lib/utils"
import { useKanbanBoard } from "../../hooks/useKanbanBoard"
import useFilterTaskWith from "../../hooks/queries/useFilterTaskWith"
import { useTaskContext } from "../../task.provider"
import dynamic from "next/dynamic"
import useGetTaskTypeWithId from "../../hooks/queries/useGetTaskTypeWithId"
import { Filter, Loader2, Search, Users, Info } from "lucide-react"
import { TaskCard } from "./TaskCard"
import useGetWorkflowStatuses from "../../hooks/queries/useGetWorkflowStatuses"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import useGetAssigneesWith from "./hooks/queries/useGetAssigneesWith"
import { DisplayModeFilter, DisplayMode } from "./components/DisplayModeFilter"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ApiAuto } from "@/auto"
import { SocketEventName, TaskTransferEvent } from "@/auto/notification.socket"

const CreateTaskDialogWith = dynamic(() => import("./components/CreateTaskDialogWith"), { ssr: false })
interface TaskTypeKanbanBoardProps {
  taskTypeId: number
}
export interface ExtendedTask {
  id: number
  name: string
  description: string
  createdAt: Date
  updatedAt: Date
  projectId: number
  taskTypeId: number
  reporterId: number
  parentId?: number
  displayType?: "main-task" | "subtask"
  parentTask?: any
  [key: string]: any
}

const LIMIT = 100

export function TaskTypeKanbanBoard({ taskTypeId }: TaskTypeKanbanBoardProps) {
  const { projects } = useTaskContext()

  const [searchTerm, setSearchTerm] = useState("")
  const [selectedAssignerId, setSelectedAssignerId] = useState<number | undefined>(undefined)
  const [displayMode, setDisplayMode] = useState<DisplayMode>("all")

  const { data: taskTypeDetail } = useGetTaskTypeWithId(taskTypeId)
  const { data: taskTypeTasks = [], isPending: isFetchingProjectTasks, refetch: refetchTaskTypeTasks } = useFilterTaskWith({
    taskTypeId: taskTypeId,
    limit: LIMIT,
    assignId: selectedAssignerId,
  })
  const { data: workflowStatuses = [], isPending: isFetchingWorkflowStatuses } = useGetWorkflowStatuses(taskTypeId)
  const { data: taskTypeAssignees, isLoading: isFetchingTaskTypeAssignees } = useGetAssigneesWith({
    taskTypeId: taskTypeId
  })

  // Handle socket event listener
  useEffect(() => {
    const handleTaskTransfer = (data: TaskTransferEvent) => {
      if (data.taskTypeId !== taskTypeId) return;
      console.log('Received task transfer event:', data);
      // Refetch task data to get the latest updates
      refetchTaskTypeTasks();
    };

    ApiAuto.notificationSocket.addEventListener(SocketEventName.TaskTransfer, handleTaskTransfer);

    // Cleanup function to remove event listener when component unmounts
    return () => {
      ApiAuto.notificationSocket.removeEventListener(SocketEventName.TaskTransfer, handleTaskTransfer);
    };
  }, [taskTypeId, refetchTaskTypeTasks]);

  const sortedWorkflowStatuses = useMemo(() => {
    return [...workflowStatuses].sort((a, b) => (a.order || 0) - (b.order || 0))
  }, [workflowStatuses])

  const filteredTasks = useMemo(() => {
    let tasks = taskTypeTasks

    if (searchTerm.trim()) {
      const lowercaseSearchTerm = searchTerm.toLowerCase()
      tasks = tasks.filter(task =>
        task.name?.toLowerCase().includes(lowercaseSearchTerm) ||
        task.description?.toLowerCase().includes(lowercaseSearchTerm) ||
        task.id?.toString().includes(lowercaseSearchTerm)
      )
    }

    switch (displayMode) {
      case "with-subtasks":
        const mainTasksWithSubtasks = tasks.filter(task =>
          !task.parentId && tasks.some(t => t.parentId === task.id)
        )
        const allSubtasks = tasks.filter(task => task.parentId)
        return [...mainTasksWithSubtasks, ...allSubtasks]

      case "without-subtasks":
        return tasks.filter(task =>
          !task.parentId && !tasks.some(t => t.parentId === task.id)
        )

      case "all":
      default:
        return tasks
    }
  }, [taskTypeTasks, searchTerm, displayMode])

  const processedTasks = useMemo(() => {
    if (displayMode !== "with-subtasks") {
      return filteredTasks.map(task => ({ ...task, displayType: undefined }))
    }

    const result: ExtendedTask[] = []
    const processedIds = new Set()

    const mainTasks = filteredTasks.filter(task => !task.parentId)
    const allAvailableSubtasks = taskTypeTasks.filter(task => task.parentId)

    for (const mainTask of mainTasks) {
      if (processedIds.has(mainTask.id!)) continue

      result.push({
        ...mainTask,
        displayType: "main-task"
      })
      processedIds.add(mainTask.id!)

      const subtasksForThisTask = allAvailableSubtasks.filter(task => task.parentId === mainTask.id)
      let relevantSubtasks = subtasksForThisTask
      if (searchTerm.trim()) {
        const lowercaseSearchTerm = searchTerm.toLowerCase()
        relevantSubtasks = subtasksForThisTask.filter(task =>
          task.name?.toLowerCase().includes(lowercaseSearchTerm) ||
          task.description?.toLowerCase().includes(lowercaseSearchTerm) ||
          task.id?.toString().includes(lowercaseSearchTerm)
        )
      }

      relevantSubtasks.forEach(subtask => {
        if (!processedIds.has(subtask.id!)) {
          result.push({
            ...subtask,
            displayType: "subtask",
            parentTask: mainTask,
            forceParentColumn: true
          })
          processedIds.add(subtask.id!)
        }
      })
    }

    return result
  }, [filteredTasks, displayMode, taskTypeTasks, searchTerm])

  const {
    isCreateTaskOpen,
    setIsCreateTaskOpen,
    columns: originalColumns,
    stats,
    handleDragEnd
  } = useKanbanBoard({
    tasks: processedTasks,
    mode: "taskType",
    workflowStatuses: sortedWorkflowStatuses,
    refetchTasks: refetchTaskTypeTasks
  })

  const modifiedColumns = useMemo(() => {
    if (displayMode !== "with-subtasks") {
      return originalColumns
    }

    return originalColumns.map(column => {
      const tasksInColumn = []
      const processedTaskIds = new Set()

      for (const task of column.task) {
        if (processedTaskIds.has(task.id)) continue

        if ((task as ExtendedTask).displayType === "main-task") {
          tasksInColumn.push(task)
          processedTaskIds.add(task.id)

          const subtasksForThisParent = processedTasks.filter(t =>
            t.displayType === "subtask" &&
            t.parentTask?.id === task.id
          )

          subtasksForThisParent.forEach(subtaskTask => {
            if (!processedTaskIds.has(subtaskTask.id)) {
              tasksInColumn.push(subtaskTask)
              processedTaskIds.add(subtaskTask.id)
            }
          })
        } else if ((task as ExtendedTask).displayType === "subtask") {
          continue
        } else {
          tasksInColumn.push(task)
          processedTaskIds.add(task.id)
        }
      }

      return {
        ...column,
        task: tasksInColumn
      }
    })
  }, [originalColumns, displayMode, processedTasks])

  if (isFetchingProjectTasks || isFetchingWorkflowStatuses) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
          <p className="text-sm text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col">
      <KanbanHeader
        mode="taskType"
        title={`${taskTypeDetail?.name || 'Task Type'} Tasks`}
        onCreateTask={() => setIsCreateTaskOpen(true)}
        stats={stats}
        taskType={taskTypeDetail?.name}
      />

      <div className="px-6 py-4 bg-white">
        <div className="flex items-center gap-6">
          <div className="flex-2/3 max-w-sm">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search tasks..."
                className="pl-10 focus-visible:ring-0 transition-colors"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <DisplayModeFilter
            value={displayMode}
            onChange={setDisplayMode}
          />

          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => setSelectedAssignerId(undefined)}
              className="flex items-center gap-2 cursor-pointer">
              <Filter className="h-4 w-4" />All
            </Button>

            {isFetchingTaskTypeAssignees ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm text-muted-foreground">Loading team...</span>
              </div>
            ) : (
              <div className="flex items-center -space-x-2">
                {taskTypeAssignees?.slice(0, 6).map((assingeer) => (
                  <Button
                    key={assingeer.id}
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedAssignerId(assingeer.id)}
                    className={cn("relative p-0 w-8 h-8 rounded-full border border-background shadow-sm hover:shadow-md transition-all duration-200 hover:scale-105 hover:z-10",
                      selectedAssignerId === assingeer.id && "ring-2 ring-offset-1 ring-blue-600"
                    )}
                  >
                    <Avatar className="w-full h-full">
                      <AvatarImage
                        src={assingeer.avatar}
                        alt={`${assingeer.firstName} ${assingeer.lastName}`}
                      />
                      <AvatarFallback className="text-xs font-medium bg-primary/10 text-primary">
                        {assingeer.firstName?.[0]}{assingeer.lastName?.[0]}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                ))}
              </div>
            )}
          </div>
        </div>

        {displayMode === "with-subtasks" && (
          <Alert className="mt-4 border-blue-200 bg-blue-50">
            <Info className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800">
              Viewing tasks with their subtasks. Drag and drop is disabled in this mode to maintain task hierarchy.
            </AlertDescription>
          </Alert>
        )}
      </div>

      <div className="flex-1 overflow-x-auto bg-white">
        <div className="py-6">
          <DragDropContext onDragEnd={handleDragEnd}>
            <div className="flex gap-6 min-w-max px-6">
              {modifiedColumns.map((column) => (
                <div key={column.id} className="w-72 flex flex-col bg-gray-50 shadow rounded-lg">
                  <div className="px-4 py-3 rounded-t-lg" style={{ backgroundColor: column.color }}>
                    <div className="flex items-center justify-between">
                      <h3 className="text-white">{column.title}</h3>
                      <Badge variant="secondary" className="text-xs">
                        {displayMode === "with-subtasks"
                          ? column.task.filter(t => (t as ExtendedTask).displayType !== "subtask").length
                          : column.task.length
                        }
                      </Badge>
                    </div>
                  </div>

                  <Droppable droppableId={column.id}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={cn(
                          "flex-1 rounded-b-lg px-1 py-2 space-y-3 min-h-96",
                          snapshot.isDraggingOver && displayMode !== "with-subtasks",
                          displayMode === "with-subtasks"
                        )}
                      >
                        {column.task.map((task: ExtendedTask, index) => (
                          <Draggable
                            key={task.id}
                            draggableId={task.id!.toString()}
                            index={index}
                            isDragDisabled={displayMode === "with-subtasks" || task.waitingTransform}
                          >
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={cn(
                                  "transform transition-transform",
                                  snapshot.isDragging && "rotate-3 scale-105",
                                  task.displayType === "subtask" && "ml-4 border-l-2 border-blue-300 pl-2",
                                  displayMode === "with-subtasks" && "cursor-not-allowed"
                                )}
                              >
                                <TaskCard
                                  mode="taskType"
                                  task={task}
                                  showTaskName={true}
                                  isSubtask={task.displayType === "subtask"}
                                  isWithSubtasks={displayMode === "with-subtasks"}
                                />
                                {task.displayType === "subtask" && (
                                  <div className="text-xs text-gray-500 mt-1 ml-2">
                                    Status: {task.status?.baseStatus?.name || task.status?.name || "No Status"}
                                  </div>
                                )}
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              ))}
            </div>
          </DragDropContext>
        </div>
      </div>
      {isCreateTaskOpen && (
        <CreateTaskDialogWith
          open={isCreateTaskOpen}
          onOpenChange={setIsCreateTaskOpen}
          projects={projects}
          taskType={taskTypeDetail}
          mode="taskType"
        />
      )}
    </div>
  )
}
