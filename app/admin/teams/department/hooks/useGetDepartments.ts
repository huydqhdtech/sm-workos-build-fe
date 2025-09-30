import { ApiAuto } from "@/auto"
import { QUERY_KEY } from "@/constants/api";
import { useQuery } from "@tanstack/react-query"

const fetchDepartments = async () => {
    const response = await ApiAuto.iam.department.departmentControllerFindAll();
    return response.data;
}
const useGetDepartments = () => {
    return useQuery({
        queryKey: [QUERY_KEY.Departments],
        queryFn: fetchDepartments,
        refetchOnWindowFocus: false,
        enabled: true,
    })
}
export default useGetDepartments