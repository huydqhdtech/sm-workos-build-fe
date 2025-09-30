import { ApiAuto } from "@/auto"
import { UpsertProductionRoleDto } from "@/auto/iam-service"
import { useMutation, useQueryClient } from "@tanstack/react-query";

const editProduction = async (editAppRequest: UpsertProductionRoleDto) => {
    const response = await ApiAuto.iam.role.roleControllerUpsertProduction(editAppRequest);
    return response.data;
}

const useEditProduction = () => {
    const queryClient = useQueryClient();
    const { mutate, isPending } = useMutation({
        mutationFn: editProduction,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['productionApps'] });
        },
        onError: (error) => {
            console.error("Error editing app:", error);
        }
    })
    return { mutate, isPending }
}
export default useEditProduction;
