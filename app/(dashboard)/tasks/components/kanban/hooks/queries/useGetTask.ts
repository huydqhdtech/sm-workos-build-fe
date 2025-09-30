import { ApiAuto } from "@/auto"
import { QUERY_KEY } from "@/constants/api";
import { useQuery } from "@tanstack/react-query";

const getTask = async (taskId: number) => {
  const response = await ApiAuto.task.task.taskControllerFindOne(taskId);
  return response.data;
}
const useGetTask = (taskId: number) => {
  return useQuery({
    queryKey: [QUERY_KEY.Task, taskId],
    queryFn: () => getTask(taskId),
    enabled: !!taskId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  })
}
export default useGetTask;