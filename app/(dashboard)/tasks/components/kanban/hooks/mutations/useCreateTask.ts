import { useMutation, useQueryClient } from "@tanstack/react-query"
import { UpsertTaskDto } from "@/auto/task-service"
import { ApiAuto } from "@/auto"
import { QUERY_KEY } from "@/constants/api"
import { toast } from "sonner"

const createTaskApi = async (data: UpsertTaskDto) => {
  const response = await ApiAuto.task.task.taskControllerCreate(data);
  return response.data;
}

export default function useCreateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createTaskApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.Tasks] })
    },
  })
}

