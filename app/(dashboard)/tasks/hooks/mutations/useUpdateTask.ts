import { ApiAuto } from "@/auto"
import { UpsertTaskDto } from "@/auto/task-service"
import { useMutation, useQueryClient } from "@tanstack/react-query"

const handleUpdateTask = async (upsertTaskDto: UpsertTaskDto, taskId: number) => {
  const response = await ApiAuto.task.task.taskControllerUpdate(upsertTaskDto, taskId)
  return response.data
}
const useUpdateTask = (upsertTaskDto: UpsertTaskDto, taskId: number) => {
  const queryClient = useQueryClient()

  const { mutate, isPending } = useMutation({
    mutationFn: () => handleUpdateTask(upsertTaskDto, taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] })
      queryClient.invalidateQueries({ queryKey: ["task", taskId] })
    }
  })
  return { updateTask: mutate, isUpdating: isPending }
}
export default useUpdateTask
