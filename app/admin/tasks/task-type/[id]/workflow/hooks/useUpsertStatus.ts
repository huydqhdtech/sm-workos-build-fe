import { ApiAuto } from "@/auto";
import { UpsertWorkflowStatusDto } from "@/auto/task-service";
import { QUERY_KEY } from "@/constants/api";
import { useQueryClient, useMutation } from "@tanstack/react-query";

const createStatus = async (data: UpsertWorkflowStatusDto) => {
  const response =
    await ApiAuto.task.workflowStatus.workflowStatusControllerUpsert(data);
  return response.data;
};

const useCreateStatus = () => {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: createStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.WorkflowStatus] });
    },
  });
  return { mutate, isPending };
};

export default useCreateStatus;
