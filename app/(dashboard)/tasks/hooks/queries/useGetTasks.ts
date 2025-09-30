import { ApiAuto } from "@/auto"
import { QUERY_KEY } from "@/constants/api";
import { useQuery } from "@tanstack/react-query";

const getTasks = async () => {
  const response = await ApiAuto.task.task.taskControllerFindAll();
  return response.data
}
const useGetTasks = () => {
  return useQuery({
    queryKey: [QUERY_KEY.Tasks],
    queryFn: getTasks,
    staleTime: Infinity,
  })
}
export default useGetTasks