import { ApiAuto } from "@/auto"
import { AddMemberDepartmentDto } from "@/auto/iam-service"
import { QUERY_KEY } from "@/constants/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const addDepartmentMember = async (departmentMemberRequest: AddMemberDepartmentDto) => {
    const response = await ApiAuto.iam.department.departmentControllerUpsertMember(departmentMemberRequest);
    return response.data;
}
const useAddMemberDepartment = () => {
    const queryClient = useQueryClient();
    const { mutate, isPending } = useMutation({
        mutationFn: addDepartmentMember,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.DepartmentMembers] });
        },
        onError: (error) => {
            console.error("Error adding department member:", error);
        },
    });
    return { mutate, isPending };
}

export { useAddMemberDepartment };