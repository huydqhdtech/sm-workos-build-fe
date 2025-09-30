import { ApiAuto } from "@/auto"
import { QUERY_KEY } from "@/constants/api";
import { useQuery } from "@tanstack/react-query";

interface GetAssigneesParams {
  projectId?: number;
  taskTypeId?: number;
}

const getAssigneesWith = async (params: GetAssigneesParams) => {
  const response = await ApiAuto.task.task.taskControllerGetAssigneesByProjectId(
    params.projectId,
    params.taskTypeId,
  );
  return response.data;
}
const useGetAssigneesWith = (params: GetAssigneesParams) => {
  return useQuery({
    queryKey: [QUERY_KEY.Task],
    queryFn: () => getAssigneesWith(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  })
}
export default useGetAssigneesWith