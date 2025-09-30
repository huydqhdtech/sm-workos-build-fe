import { ApiAuto } from "@/auto"
import { QUERY_KEY } from "@/constants/api";
import { useMutation, useQuery } from "@tanstack/react-query";

const getCustomFieldWithTaskType = async (taskTypeId: number) => {
  const response = await ApiAuto.task.customField.customFieldControllerFindByTaskType(taskTypeId);
  return response.data;
}
const useGetCustomFieldWithTaskType = (taskTypeId: number) => {
  return useQuery({
    queryKey: [QUERY_KEY.CustomField, taskTypeId],
    queryFn: () => getCustomFieldWithTaskType(taskTypeId),
    staleTime: Infinity,
    enabled: !!taskTypeId,
  })
}
export default useGetCustomFieldWithTaskType;