import { ApiAuto } from "@/auto"
import { UpsertDepartmentDto } from "@/auto/iam-service";
import { CreateDepartmentDto } from "@/auto/iam-service/models/create-department-dto"
import { QUERY_KEY } from "@/constants/api";
import { useMutation, useQueryClient } from "@tanstack/react-query"

const createDepartment = async (departmentRequest: CreateDepartmentDto) => {
    const response = await ApiAuto.iam.department.departmentControllerCreate(departmentRequest);
    return response;
}

const useCreateDepartment = () => {
    const queryClient = useQueryClient();
    const { mutate, isPending } = useMutation({
        mutationFn: createDepartment,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.Departments] });
        },
    })
    return { mutate, isPending }
}

const editDepartment = async (departmentRequest: UpsertDepartmentDto) => {
    const response = await ApiAuto.iam.department.departmentControllerCreate(departmentRequest);
    return response;
}

const useEditDepartment = () => {
    const queryClient = useQueryClient();
    const { mutate, isPending } = useMutation({
        mutationFn: editDepartment,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.Departments] });
        },
    })
    return { mutate, isPending }
}

export { useCreateDepartment, useEditDepartment };
    