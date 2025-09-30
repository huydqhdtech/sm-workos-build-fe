import { ApiAuto } from "@/auto";
import { QUERY_KEY } from "@/constants/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const deleteDepartment = async (departmentId: number): Promise<void> => {
    await ApiAuto.iam.department.departmentControllerRemove(departmentId);
}
const useDeleteDepartment = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: deleteDepartment,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.Departments] });
        }
    });
};
export default useDeleteDepartment;