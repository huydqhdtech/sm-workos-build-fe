import { ApiAuto } from "@/auto";
import { CreateSystemStatusDto } from "@/auto/task-service";
import { QUERY_KEY } from "@/constants/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const createSystemStatus = async (data: CreateSystemStatusDto) => {
  const response =
    await ApiAuto.task.systemStatus.systemStatusControllerCreate(data);
  return response.data;
};

const useCreateSystemStatus = () => {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: createSystemStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.SystemStatus] });
    },
  });
  return { mutate, isPending };
};

export default useCreateSystemStatus;
