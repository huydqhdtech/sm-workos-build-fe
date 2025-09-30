import { ApiAuto } from "@/auto";
import { QUERY_KEY } from "@/constants/api";
import { useQuery } from "@tanstack/react-query";

const getTaskTypeWithId = async (taskTypeId: number) => {
  const response = await ApiAuto.task.taskType.taskTypeControllerFindOne(taskTypeId);
  return response.data;
};
const useGetTaskTypeWithId = (taskTypeId: number) => {
  return useQuery({
    queryKey: [QUERY_KEY.TaskType],
    queryFn: () => getTaskTypeWithId(taskTypeId),
    refetchOnWindowFocus: false,
  });
};
export default useGetTaskTypeWithId;

