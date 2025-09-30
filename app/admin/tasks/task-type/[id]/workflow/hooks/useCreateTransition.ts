import { ApiAuto } from "@/auto";
import { CreateWorkflowConnectDto } from "@/auto/task-service";
import { QUERY_KEY } from "@/constants/api";
import { useQueryClient, useMutation } from "@tanstack/react-query";

const createTransition = async (data: CreateWorkflowConnectDto) => {
  const response =
    await ApiAuto.task.workflowConnect.workflowConnectControllerCreate(data);
  return response.data;
};

const useCreateTransition = () => {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: createTransition,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.WorkflowStatus] });
    },
  });
  return { mutate, isPending };
};

export default useCreateTransition;
