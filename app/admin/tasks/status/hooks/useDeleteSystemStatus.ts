import { ApiAuto } from "@/auto";
import { QUERY_KEY } from "@/constants/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const deleteSystemStatus = async (id: number) => {
  const response =
    await ApiAuto.task.systemStatus.systemStatusControllerRemove(id);
  return response.data;
};

const useDeleteSystemStatus = () => {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: deleteSystemStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.SystemStatus] });
    },
  });
  return { mutate, isPending };
};

export default useDeleteSystemStatus;
