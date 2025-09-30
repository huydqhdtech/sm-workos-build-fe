import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import CreateTaskForm from "./CreateTaskForm"

interface CreateTaskDialogProps {
  onOpenChange: (isOpen: boolean) => void
}

export default function CreateTaskDialog({ onOpenChange }: CreateTaskDialogProps) {
  return (
    <Dialog open={true} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] border-0 shadow-2xl bg-gradient-to-br from-background to-muted/20 p-5 flex flex-col">
        <DialogHeader className="p-4 border-b flex-shrink-0">
          <DialogTitle className="text-lg text-foreground">Create New Task</DialogTitle>
        </DialogHeader>
        <div className="flex-1 overflow-auto">
          <CreateTaskForm onSuccess={() => onOpenChange(false)} />
        </div>
      </DialogContent>
    </Dialog>
  )
}