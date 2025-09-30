import { useQuery } from "@tanstack/react-query";
import { ApiAuto } from "@/auto";

const filterTaskTypeDetail = async ({ taskTypeId }: { page: number; limit: number; taskTypeId: number }) => {
  const response = await ApiAuto.task.taskType.taskTypeControllerFindOne(taskTypeId);
  return response.data;
};

const useTaskTypeDetail = (filterParams: { page: number; limit: number; taskTypeId: number }) => {
  return useQuery({
    queryKey: [],
    queryFn: () => filterTaskTypeDetail(filterParams),
    enabled: !!filterParams.taskTypeId,
    staleTime: 5 * 60 * 1000,
    retry: 3,
  });
};

export default useTaskTypeDetail;
