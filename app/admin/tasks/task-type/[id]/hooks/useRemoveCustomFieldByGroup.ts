import { ApiAuto } from "@/auto";
import { QUERY_KEY } from "@/constants/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const removeCustomFieldByGroup = async ({ id, group, taskTypeId }: { id: number, group: number, taskTypeId: number }) => {
  const response =
    await ApiAuto.task.customField.customFieldControllerRemoveByGroup(id, group, taskTypeId);
  return response.data;
};
const useRemoveCustomFieldByGroup = () => {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: removeCustomFieldByGroup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.CustomField] });
    },
  });
  return { mutate, isPending }
};
export default useRemoveCustomFieldByGroup;
