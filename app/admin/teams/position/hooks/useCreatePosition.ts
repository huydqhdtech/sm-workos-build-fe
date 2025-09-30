import { ApiAuto } from "@/auto";
import { UpsertRoleDto } from "@/auto/iam-service";
import { QUERY_KEY } from "@/constants/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const addPosition = async (roleRequest: UpsertRoleDto) => {
    const response = await ApiAuto.iam.role.roleControllerUpsert(roleRequest);
    return response.data;
}
const updatePosition = async (roleRequest: UpsertRoleDto) => {
    const response = await ApiAuto.iam.role.roleControllerUpsert(roleRequest);
    return response.data;
}

const useCreatePosition = () => {
    const queryClient = useQueryClient();
    const { mutate, isPending } = useMutation({
        mutationFn: addPosition,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.Roles] });
        },
        onError: (error) => {
            console.error("Error adding position:", error);
        },
    })
    return { mutate, isPending };
}

const useUpdatePosition = () => {
    const queryClient = useQueryClient();
    const { mutate, isPending } = useMutation({
        mutationFn: updatePosition,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.Roles] });
        },
        onError: (error) => {
            console.error("Error updating position:", error);
        },
    })
    return { mutate, isPending };
}
export { useCreatePosition, useUpdatePosition };