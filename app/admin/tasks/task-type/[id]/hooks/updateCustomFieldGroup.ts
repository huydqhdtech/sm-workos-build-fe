import { ApiAuto } from "@/auto"
import { MoveToGroupDto } from "@/auto/task-service"
import { QUERY_KEY } from "@/constants/api"
import { toast } from "@/hooks/use-toast"
import { useMutation, useQueryClient } from "@tanstack/react-query"

const updateCustomFieldGroup = async ({ data, id }: { data: MoveToGroupDto, id: number }) => {
  const response = await ApiAuto.task.customField.customFieldControllerMoveToGroup(data, id)
  return response.data
}
const useUpdateCustomFieldGroup = () => {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: updateCustomFieldGroup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.CustomField] });
      toast({
        title: "Success",
        description: "Custom field group updated successfully.",
        variant: "default",
      })
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to update custom field group.",
        variant: "destructive",
      })
    },
  })
  return { mutate, isPending }
}
export default useUpdateCustomFieldGroup