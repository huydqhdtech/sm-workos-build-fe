"use client"

import React, { useMemo, useState } from "react"
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd"
import { Badge } from "@/components/ui/badge"
import { KanbanHeader } from "./components/KanbanHeader"
import { cn } from "@/lib/utils"
import { useKanbanBoard } from "../../hooks/useKanbanBoard"
import useFilterTaskWith from "../../hooks/queries/useFilterTaskWith"
import useGetProjectWithId from "../../hooks/iam/useGetProjectWithId"
import { useTaskContext } from "../../task.provider"
import dynamic from "next/dynamic"
import { Filter, Loader2, Search, Users, Info } from "lucide-react"
import { TaskCard } from "./TaskCard"
import useGetSystemStatus from "../../hooks/queries/useGetSystemStatus"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import useGetAssigneesWith from "./hooks/queries/useGetAssigneesWith"
import { DisplayMode, DisplayModeFilter } from "./components/DisplayModeFilter"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ExtendedTask } from "./TasktypeKanbanBoard"

const CreateTaskDialogWith = dynamic(() => import("./components/CreateTaskDialogWith"), {
  ssr: false
})

interface ProjectKanbanBoardProps {
  projectId: number
}

const LIMIT = 100

export function ProjectKanbanBoard({ projectId }: ProjectKanbanBoardProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedAssignerId, setSelectedAssignerId] = useState<number | undefined>(undefined)
  const [displayMode, setDisplayMode] = useState<DisplayMode>("all")

  const { taskTypes } = useTaskContext()

  const { data: projectDetail, isPending: isFetchingProjectDetail } = useGetProjectWithId(projectId)
  const { data: projectTasks = [], isPending: isFetchingProjectTasks } = useFilterTaskWith({
    projectId: projectId,
    limit: LIMIT,
    assignId: selectedAssignerId,
  })
  const { data: systemStatuses = [], isPending: isFetchingSystemStatuses } = useGetSystemStatus()
  const { data: projectAssignees, isLoading: isFetchingProjectAssignees } = useGetAssigneesWith({
    projectId: projectId
  })

  // Sort systemStatuses by order from smallest to largest
  const sortedSystemStatuses = React.useMemo(() => {
    return [...systemStatuses].sort((a, b) => (a.order || 0) - (b.order || 0))
  }, [systemStatuses])

  // Enhanced task filtering with display mode
  const filteredTasks = useMemo(() => {
    let tasks = projectTasks

    // Apply search filter first
    if (searchTerm.trim()) {
      const lowercaseSearchTerm = searchTerm.toLowerCase()
      tasks = tasks.filter(task =>
        task.name?.toLowerCase().includes(lowercaseSearchTerm) ||
        task.description?.toLowerCase().includes(lowercaseSearchTerm) ||
        task.id?.toString().includes(lowercaseSearchTerm)
      )
    }

    // Apply display mode filter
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
  }, [projectTasks, searchTerm, displayMode])

  // Process tasks for hierarchical display when showing with subtasks
  const processedTasks = useMemo(() => {
    if (displayMode !== "with-subtasks") {
      return filteredTasks.map(task => ({ ...task, displayType: undefined }))
    }

    // For "with-subtasks" mode, we need to restructure the data
    const result: ExtendedTask[] = []
    const processedIds = new Set()

    // Get all main tasks (those without parentId)
    const mainTasks = filteredTasks.filter(task => !task.parentId)

    // Get all subtasks from the original projectTasks (not filtered by status)
    const allAvailableSubtasks = projectTasks.filter(task => task.parentId)

    for (const mainTask of mainTasks) {
      if (processedIds.has(mainTask.id!)) continue

      // Add main task
      result.push({
        ...mainTask,
        displayType: "main-task"
      })
      processedIds.add(mainTask.id!)

      // Find ALL subtasks for this main task (regardless of their status)
      const subtasksForThisTask = allAvailableSubtasks.filter(task => task.parentId === mainTask.id)

      // Apply search filter to subtasks if there's a search term
      let relevantSubtasks = subtasksForThisTask
      if (searchTerm.trim()) {
        const lowercaseSearchTerm = searchTerm.toLowerCase()
        relevantSubtasks = subtasksForThisTask.filter(task =>
          task.name?.toLowerCase().includes(lowercaseSearchTerm) ||
          task.description?.toLowerCase().includes(lowercaseSearchTerm) ||
          task.id?.toString().includes(lowercaseSearchTerm)
        )
      }

      // Add subtasks immediately after their parent task
      relevantSubtasks.forEach(subtask => {
        if (!processedIds.has(subtask.id!)) {
          result.push({
            ...subtask,
            displayType: "subtask",
            parentTask: mainTask,
            // Force subtask to appear in the same column as parent
            forceParentColumn: true
          })
          processedIds.add(subtask.id!)
        }
      })
    }

    return result
  }, [filteredTasks, displayMode, projectTasks, searchTerm])

  // Custom useKanbanBoard hook call with modified logic for subtasks
  const {
    isCreateTaskOpen,
    setIsCreateTaskOpen,
    columns: originalColumns,
    stats,
    handleDragEnd,
  } = useKanbanBoard({
    tasks: processedTasks,
    mode: "project",
    systemStatuses: sortedSystemStatuses
  })

  // Modify columns to group subtasks with their parent tasks
  const modifiedColumns = useMemo(() => {
    if (displayMode !== "with-subtasks") {
      return originalColumns
    }

    // Create new columns structure for subtask grouping
    return originalColumns.map(column => {
      const tasksInColumn = []
      const processedTaskIds = new Set()

      // Process tasks in this column
      for (const task of column.task) {
        if (processedTaskIds.has(task.id)) continue

        if ((task as ExtendedTask).displayType === "main-task") {
          // Add main task
          tasksInColumn.push(task)
          processedTaskIds.add(task.id)

          // Add all subtasks for this main task right after it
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
          // Skip subtasks here as they're handled with their parent
          continue
        } else {
          // Regular task (not in subtask mode)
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

  if (isFetchingProjectDetail || isFetchingProjectTasks || isFetchingSystemStatuses) {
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
        mode="project"
        title={projectDetail?.name || "Project Tasks"}
        onCreateTask={() => setIsCreateTaskOpen(true)}
        stats={stats}
      />

      {/* Kanban Board */}
      <div className="px-6 py-4 bg-white">
        <div className="flex items-center gap-6 mb-6">
          {/* Search Section */}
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

          {/* Display Mode Filter */}
          <DisplayModeFilter
            value={displayMode}
            onChange={setDisplayMode}
          />

          {/* Team Section */}
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => setSelectedAssignerId(undefined)}
              className="flex items-center gap-2 cursor-pointer">
              <Filter className="h-4 w-4" />All
            </Button>

            {/* User Avatars */}
            {isFetchingProjectAssignees ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm text-muted-foreground">Loading team...</span>
              </div>
            ) : (
              <div className="flex items-center -space-x-2">
                {projectAssignees?.slice(0, 6).map((assingeer) => (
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

        <div className="flex-1 overflow-x-auto bg-white">
          <div className="py-6">
            <DragDropContext onDragEnd={handleDragEnd}>
              <div className="flex gap-6 min-w-max px-6">
                {modifiedColumns.map((column) => (
                  <div key={column.id} className="w-72 flex flex-col bg-gray-50 rounded-lg shadow">
                    {/* Column Header */}
                    <div className="px-4 py-3 rounded-t-lg" style={{ backgroundColor: column.color }}>
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-white">{column.title}</h3>
                        <Badge variant="secondary" className="text-xs">
                          {displayMode === "with-subtasks"
                            ? column.task.filter(t => (t as ExtendedTask).displayType !== "subtask").length
                            : column.task.length
                          }
                        </Badge>
                      </div>
                    </div>

                    {/* Column Content */}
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
                              isDragDisabled={true}
                            >
                              {(provided, snapshot) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  className={cn(
                                    "transform transition-transform cursor-pointer",
                                    snapshot.isDragging && "rotate-3 scale-105",
                                    task.displayType === "subtask" && "ml-4 border-l-2 border-blue-300 pl-2",
                                    displayMode === "with-subtasks" && "cursor-not-allowed"
                                  )}
                                >
                                  <TaskCard
                                    mode="project"
                                    task={task}
                                    isSubtask={task.displayType === "subtask"}
                                  />
                                  {task.displayType === "subtask" && (
                                    <div className="text-xs text-gray-500 mt-1 ml-2">
                                      Status: {task.status?.name || "No Status"}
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
      </div>

      {isCreateTaskOpen && (
        <CreateTaskDialogWith
          open={isCreateTaskOpen}
          onOpenChange={setIsCreateTaskOpen}
          project={projectDetail}
          taskTypes={taskTypes}
          mode="project"
        />
      )}
    </div>
  )
}
