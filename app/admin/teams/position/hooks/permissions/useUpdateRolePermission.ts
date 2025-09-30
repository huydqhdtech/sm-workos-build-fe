import { ApiAuto } from "@/auto"
import { UpsertRolePermissionDto } from "@/auto/iam-service"
import { QUERY_KEY } from "@/constants/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const updateRolePermission = async (rolePermissionRequest: UpsertRolePermissionDto) => {
    const response = await ApiAuto.iam.role.roleControllerPermissions(rolePermissionRequest);
    return response;
}

const useUpdateRolePermission = () => {
    const queryClient = useQueryClient();
    const { mutate, isPending } = useMutation({
        mutationFn: updateRolePermission,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.RolePermissions] });
        },
        onError: (error) => {
            console.error("Error updating role permissions:", error);
        }
    })
    return { mutate, isPending };
}
export default useUpdateRolePermission;