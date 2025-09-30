import { ApiAuto } from "@/auto";
import { QUERY_KEY } from "@/constants/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const deletePosition = async (positionId: number) => {
    const response = await ApiAuto.iam.role.roleControllerRemove(positionId);
    return response.data;
}

const useDeletePosition = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: deletePosition,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.Roles] });
        },
        onError: (error) => {
            console.error("Error deleting position:", error);
        }
    })
}
export default useDeletePosition;