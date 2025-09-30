import { ApiAuto } from "@/auto";
import { QUERY_KEY } from "@/constants/api";
import { useQuery } from "@tanstack/react-query";

const getUsers = async () => {
    const response = await ApiAuto.iam.user.userControllerFindAll();
    return response.data
  };
const useGetUsers = () => {
    return useQuery({
        queryKey: [QUERY_KEY.Users],
        queryFn: getUsers,
        refetchOnWindowFocus: false,
        enabled: true,
    });
}

export { useGetUsers };