import { ApiAuto } from "@/auto";
import { UpdateSystemStatusDto } from "@/auto/task-service";
import { QUERY_KEY } from "@/constants/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const updateSystemStatus = async ({
  data,
  id,
}: {
  data: UpdateSystemStatusDto;
  id: number;
}) => {
  const response =
    await ApiAuto.task.systemStatus.systemStatusControllerUpdate(data, id);
  return response.data;
};

const useUpdateSystemStatus = () => {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: updateSystemStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.SystemStatus] });
    },
  });
  return { mutate, isPending };
};

export default useUpdateSystemStatus;
