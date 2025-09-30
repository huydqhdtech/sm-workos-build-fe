import { ApiAuto } from "@/auto";
import { QUERY_KEY } from "@/constants/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const deleteTaskType = async (id: number) => {
  const response = await ApiAuto.task.taskType.taskTypeControllerRemove(id);
  return response.data;
};

const useDeleteTaskType = () => {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: deleteTaskType,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.TaskType] });
    },
  });
  return { mutate, isPending };
};
export default useDeleteTaskType;
