import { ApiAuto } from "@/auto"
import { UpsertCustomFieldDto } from "@/auto/task-service";
import { toast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const createField = async (data: UpsertCustomFieldDto) => {
  const response = await ApiAuto.task.customField.customFieldControllerCreateTemplateField(data);
  return response.data;
}
const useCreateField = () => {
  const queriCLient = useQueryClient();
  const { mutate, isPending, isError, error } = useMutation({
    mutationFn: createField,
    onSuccess: () => {
      queriCLient.invalidateQueries({ queryKey: ["CustomField"] });
      toast({
        title: "Field created",
        description: "The custom field has been successfully created.",
        variant: "default",
      })
    },
  })
  return { mutate, isPending, isError, error };
}
export default useCreateField;