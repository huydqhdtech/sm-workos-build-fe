import { ApiAuto } from "@/auto";
import { UpsertTaskTypeDto } from "@/auto/task-service";
import { QUERY_KEY } from "@/constants/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const updateTaskType = async ({
  data,
  id,
}: {
  data: UpsertTaskTypeDto;
  id: number;
}) => {
  const response = await ApiAuto.task.taskType.taskTypeControllerUpdate(
    data,
    id,
  );
  return response.data;
};
const useUpdateTaskType = () => {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: updateTaskType,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.TaskType] });
    },
  });
  return { mutate, isPending };
};
export default useUpdateTaskType;
