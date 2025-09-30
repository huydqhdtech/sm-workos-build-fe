import { ApiAuto } from "@/auto";
import { UpdateCoordinatesDto, UpsertWorkflowStatusDto } from "@/auto/task-service";
import { QUERY_KEY } from "@/constants/api";
import { useQueryClient, useMutation } from "@tanstack/react-query";

const updatePosition = async (data: UpdateCoordinatesDto) => {
  const response =
    await ApiAuto.task.workflowStatus.workflowStatusControllerUpdatePosition(data);
  return response.data;
};

const useUpdateStatusPosition = () => {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: updatePosition,
    onSuccess: () => {},
  });
  return { mutate, isPending };
};

export default useUpdateStatusPosition;
