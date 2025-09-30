import { ApiAuto } from "@/auto"
import { UpsertTaskDto } from "@/auto/task-service";
import { QUERY_KEY } from "@/constants/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const updateTask = async ({ updateTaskDto, taskId }: { updateTaskDto: UpsertTaskDto, taskId: number }) => {
  const response = await ApiAuto.task.task.taskControllerUpdate(updateTaskDto, taskId);
  return response.data;
}
const useUpdateTask = () => {
  const queryClient = useQueryClient();
  const { mutateAsync, isPending } = useMutation({
    mutationKey: [QUERY_KEY.Task],
    mutationFn: updateTask,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.Task] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.Tasks] });
    },
  })
  return { mutateAsync, isPending };
}
export default useUpdateTask;