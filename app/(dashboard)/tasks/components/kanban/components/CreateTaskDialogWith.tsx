import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import CreateTaskForm from "./CreateTaskFormWith"
import type { CreateTaskDialogProps } from "../../../types/kanban"

export default function CreateTaskDialogWith({
  open,
  onOpenChange,
  project,
  taskType,
  mode,
  projects,
  taskTypes
}: CreateTaskDialogProps) {
  const title = mode === "project"
    ? `Add Task to ${project?.name || "Project"}`
    : `Add Task for ${taskType?.name || "Task Type"}`

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="overflow-y-auto max-h-[calc(90vh-100px)]">
          <CreateTaskForm
            project={project}
            taskType={taskType}
            mode={mode}
            projects={projects}
            taskTypes={taskTypes}
            onSuccess={() => onOpenChange(false)}
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}
