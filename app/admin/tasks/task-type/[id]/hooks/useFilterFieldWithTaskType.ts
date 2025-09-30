import { useQuery } from "@tanstack/react-query";
import { ApiAuto } from "@/auto";
import { QUERY_KEY } from "@/constants/api";

interface FilterParams {
  page: number;
  limit: number;
  taskTypeId: number;
}

const filterFieldWithTaskType = async (params: FilterParams) => {
  const response = await ApiAuto.task.customField.customFieldControllerFindByTaskType(params.taskTypeId);
  return response.data;
};

const useFilterFieldWithTaskType = (params: FilterParams) => {
  return useQuery({
    queryKey: [QUERY_KEY.CustomField, params.taskTypeId],
    queryFn: () => filterFieldWithTaskType(params),
    enabled: !!params.taskTypeId,
    staleTime: 5 * 60 * 1000,
    retry: 3,
  });
};

export default useFilterFieldWithTaskType;
