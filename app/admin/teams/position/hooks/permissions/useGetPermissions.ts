import { ApiAuto } from "@/auto"
import { QUERY_KEY } from "@/constants/api";
import { useQuery } from "@tanstack/react-query";

const getPermissions = async () => {
    const response = await ApiAuto.iam.permission.projectControllerFindAll();
    return response.data;
}
const useGetPermissions = () => {
    return useQuery({
        queryKey: [QUERY_KEY.Permissions],
        queryFn: getPermissions,
        refetchOnWindowFocus: false,
        enabled: true,
    })
}
export default useGetPermissions;