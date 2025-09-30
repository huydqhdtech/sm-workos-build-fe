import { ApiAuto } from "@/auto"
import { UpsertCustomFieldDto } from "@/auto/task-service";
import { toast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const updateField = async ({ data, id }: { data: UpsertCustomFieldDto, id: number }) => {
  const response = await ApiAuto.task.customField.customFieldControllerUpdate(data, id);
  return response.data;
}

const useUpdateField = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateField,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["CustomField"] });
      toast({
        title: "Field updated",
        description: "The custom field has been successfully updated.",
        variant: "default",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error updating field",
        description: error.message || "There was an error updating the custom field. Please try again.",
        variant: "destructive",
      });
    },
  });
}

export default useUpdateField;
