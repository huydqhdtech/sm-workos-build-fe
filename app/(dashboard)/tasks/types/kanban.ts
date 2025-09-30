import { ProductionDto, TaskDto, TaskTypeDto } from "@/auto/task-service"

export interface Project {
  id: string
  title: string
  description: string
  status: string
  taskType: string
  assignee: string
  priority: "high" | "medium" | "low"
  dueDate: string
  progress: number
  tags: string[]
  workflow: {
    currentStep: string
    totalSteps: number
    completedSteps: number
  }
  projectName?: string
}

export interface KanbanColumn {
  id: string
  title: string
  task: TaskDto[]
  color: string
}

export interface KanbanBoardProps {
  mode: "project" | "taskType"
  filterValue: string
  onTaskClick?: (task: Project) => void
}

export interface CreateTaskDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  project?: ProductionDto
  taskType?: TaskTypeDto
  mode: "project" | "taskType"
  projects?: ProductionDto[]
  taskTypes?: TaskTypeDto[]
}
