import { ApiAuto } from "@/auto";
import { QUERY_KEY } from "@/constants/api";
import { useQuery } from "@tanstack/react-query";

const getWorkflowStatuses = async (taskTypeId: number) => {
  const response =
    await ApiAuto.task.workflowStatus.workflowStatusControllerFindByTaskType(taskTypeId);
  return response.data?.sort((a, b) => (a.order || 0) - (b.order || 0));
};

const useGetWorkflowStatuses = (taskTypeId: number) => {
  return useQuery({
    queryKey: [QUERY_KEY.WorkflowStatus, taskTypeId],
    queryFn: () => getWorkflowStatuses(taskTypeId),
    refetchOnWindowFocus: false,
  });
};

export default useGetWorkflowStatuses;
