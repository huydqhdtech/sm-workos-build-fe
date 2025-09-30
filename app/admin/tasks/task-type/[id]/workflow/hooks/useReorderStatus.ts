import { ApiAuto } from "@/auto";
import { ReOrderWorkflowStatusDto } from "@/auto/task-service";
import { QUERY_KEY } from "@/constants/api";
import { useQueryClient, useMutation } from "@tanstack/react-query";

const reorderStatus = async (data: ReOrderWorkflowStatusDto) => {
  const response =
    await ApiAuto.task.workflowStatus.workflowStatusControllerReOrder(data);
  return response.data;
};

const useReorderStatus = () => {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: reorderStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.WorkflowStatus] });
    },
  });
  return { mutate, isPending };
};

export default useReorderStatus;
