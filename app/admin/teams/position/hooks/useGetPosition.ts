import { ApiAuto } from "@/auto";
import { QUERY_KEY } from "@/constants/api";
import { useQuery } from "@tanstack/react-query";

const getRoles = async () => {
    const response = await ApiAuto.iam.role.roleControllerFindAll();
    return response.data;
  };
  const useGetPosition = () => {
    return useQuery({
        queryKey: [QUERY_KEY.Roles],
        queryFn: getRoles,
        refetchOnWindowFocus: false,
        enabled: true,
    });
  }
export default useGetPosition;