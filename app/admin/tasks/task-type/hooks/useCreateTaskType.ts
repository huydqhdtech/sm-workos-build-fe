import { ApiAuto } from "@/auto";
import { UpsertTaskTypeDto } from "@/auto/task-service";
import { QUERY_KEY } from "@/constants/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const createTaskType = async (data: UpsertTaskTypeDto) => {
  const response = await ApiAuto.task.taskType.taskTypeControllerUpsert(data);
  return response.data;
};
const useCreateTaskType = () => {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: createTaskType,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.TaskType] });
    },
  });
  return { mutate, isPending };
};

export default useCreateTaskType;
