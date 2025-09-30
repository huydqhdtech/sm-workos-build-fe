import { ApiAuto } from "@/auto";
import { QUERY_KEY } from "@/constants/api";
import { useQuery } from "@tanstack/react-query";

const getTaskTypes = async () => {
  const response = await ApiAuto.task.taskType.taskTypeControllerFindAll();
  return response.data;
};
const useGetTaskTypes = () => {
  return useQuery({
    queryKey: [QUERY_KEY.TaskType],
    queryFn: getTaskTypes,
    refetchOnWindowFocus: false,
  });
};
export default useGetTaskTypes;
