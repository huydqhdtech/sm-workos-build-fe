import { ApiAuto } from "@/auto";
import { UpsertCustomFieldDto } from "@/auto/task-service";
import { QUERY_KEY } from "@/constants/api";
import { toast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const createCustomField = async (data: UpsertCustomFieldDto) => {
  const response =
    await ApiAuto.task.customField.customFieldControllerUpsert(data);
  return response.data;
};

const useCreateCustomField = () => {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: createCustomField,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.CustomField] });
      toast({
        title: "Field created",
        description: "The custom field has been successfully created.",
        variant: "default",
      })
    },
  });
  return { mutate, isPending };
};
export default useCreateCustomField;
