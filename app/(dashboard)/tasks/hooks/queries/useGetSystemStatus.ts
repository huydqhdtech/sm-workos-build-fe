import { ApiAuto } from "@/auto"
import { QUERY_KEY } from "@/constants/api";
import { useQuery } from "@tanstack/react-query";

const getSystemStatus = async () => {
  const response = await ApiAuto.task.systemStatus.systemStatusControllerFindAll();
  return response.data
}
const useGetSystemStatus = () => {
  return useQuery({
    queryKey: [QUERY_KEY.SystemStatus],
    queryFn: getSystemStatus,
    staleTime: Infinity,
  })
}
export default useGetSystemStatus