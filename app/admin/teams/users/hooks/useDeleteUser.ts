import { ApiAuto } from "@/auto"
import { QUERY_KEY } from "@/constants/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const deleteUser = async (userId: number) => {
    const response = await ApiAuto.iam.user.userControllerRemove(userId);
    return response.data;
}
const useDeleteUser = () => {
    const queryClient = useQueryClient();
    const { mutate, isPending } = useMutation({
        mutationFn: deleteUser,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.Users] });
        },
        onError: (error) => {
            console.error("Error deleting user:", error);
        },
    })
    return { mutate, isPending }
}
export { useDeleteUser };