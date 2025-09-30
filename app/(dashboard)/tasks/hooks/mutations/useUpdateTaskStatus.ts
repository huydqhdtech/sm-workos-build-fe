import { ApiAuto } from "@/auto"
import { UpdateTaskStatusDto } from "@/auto/task-service"
import { QUERY_KEY } from "@/constants/api"
import { useMutation, useQueryClient } from "@tanstack/react-query"

const handleUpdateTaskStatus = async ({ newStatus, taskId }: { newStatus: UpdateTaskStatusDto, taskId: number }) => {
  const response = await ApiAuto.task.task.taskControllerUpdateStatus(newStatus, taskId)
  return response.data
}
const useUpdateTaskStatus = () => {
  const queryClient = useQueryClient();
  const { mutateAsync, isPending, data, error } = useMutation({
    mutationFn: handleUpdateTaskStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.Tasks, QUERY_KEY.Task] });
    }
  })
  return { mutateAsync, isPending, data, error }
}
export default useUpdateTaskStatus