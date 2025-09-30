import { CustomFieldDto } from "@/auto/task-service"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"
import { useState } from "react"

interface DeleteConfirmDialogProps {
  selectedField: CustomFieldDto | null
  isDeleting: boolean
  onClose: () => void
  onConfirm: (isDeleteAll: boolean) => void
}

export default function DeleteConfirmDialog({
  selectedField,
  isDeleting,
  onClose,
  onConfirm,
}: DeleteConfirmDialogProps) {
  const [deleteOption, setDeleteOption] = useState<"keep" | "remove">("keep")
  const isOpen = true

  const handleConfirm = () => {
    onConfirm(deleteOption === "remove")
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent className="max-w-lg">
        <AlertDialogHeader>
          <AlertDialogTitle>Delete System Field</AlertDialogTitle>
          <AlertDialogDescription>
            You are about to delete the system field "{selectedField?.name}". 
            This action cannot be undone. Please choose how to handle existing task types using this field:
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        <div className="py-4">
          <RadioGroup value={deleteOption} onValueChange={(value) => setDeleteOption(value as "keep" | "remove")}>
            <div className="space-y-4">
              {/* Option 1: Keep fields in task types */}
              <div className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-gray-50">
                <RadioGroupItem value="keep" id="keep" className="mt-1" />
                <div className="flex-1">
                  <Label htmlFor="keep" className="font-medium text-gray-900 cursor-pointer">
                    Delete system field only
                  </Label>
                  <p className="text-sm text-gray-600 mt-1">
                    Remove this system field but <strong>keep existing fields</strong> in task types that are already using it. 
                    Those fields will remain as custom fields specific to each task type.
                  </p>
                </div>
              </div>

              {/* Option 2: Remove from all task types */}
              <div className="flex items-start space-x-3 p-3 border rounded-lg border-amber-200 hover:bg-amber-50">
                <RadioGroupItem value="remove" id="remove" className="mt-1" />
                <div className="flex-1">
                  <Label htmlFor="remove" className="font-medium text-amber-900 cursor-pointer">
                    Delete system field and remove from all task types
                  </Label>
                  <div className="flex items-start gap-2 mt-1">
                    <p className="text-sm text-amber-700">
                      <strong>Warning:</strong> This will permanently remove this field from ALL task types currently using it. 
                      All data in this field across all tasks will be lost.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </RadioGroup>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose} disabled={isDeleting}>
            Cancel
          </AlertDialogCancel>
          <Button
            onClick={handleConfirm}
            variant="destructive"
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete Field"
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
