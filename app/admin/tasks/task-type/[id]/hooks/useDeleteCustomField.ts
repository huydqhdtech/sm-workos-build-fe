import { ApiAuto } from "@/auto";
import { OptionRemoveDto } from "@/auto/task-service";
import { QUERY_KEY } from "@/constants/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const deleteCustomField = async (option: OptionRemoveDto) => {
  const response =
    await ApiAuto.task.customField.customFieldControllerRemove(option);
  return response.data;
};
const useDeleteCustomField = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteCustomField,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.CustomField] });
    },
  });
};
export default useDeleteCustomField;
