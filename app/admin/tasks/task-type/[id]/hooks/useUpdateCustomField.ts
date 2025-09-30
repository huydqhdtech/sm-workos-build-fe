import { ApiAuto } from "@/auto";
import { UpsertCustomFieldDto } from "@/auto/task-service";
import { QUERY_KEY } from "@/constants/api";
import { toast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const updateCustomField = async (data: UpsertCustomFieldDto) => {
  const response =
    await ApiAuto.task.customField.customFieldControllerUpsert(data);
  return response.data;
};

const useUpdateCustomField = () => {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: updateCustomField,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.CustomField] });
      toast({
        title: "Field updated",
        description: "The custom field has been successfully updated.",
        variant: "default",
      })
    },
  });
  return { mutate, isPending };
};
export default useUpdateCustomField;
