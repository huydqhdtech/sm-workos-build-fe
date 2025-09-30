import { ApiAuto } from "@/auto"
import { QUERY_KEY } from "@/constants/api";
import { useQuery } from "@tanstack/react-query";

const getUserDetail = async (userId: number) => {
    const response = await ApiAuto.iam.user.userControllerFindOne(userId);
    return response.data;
}
const useGetUserDetail = (userId: number) => {
    return useQuery({
        queryKey: [QUERY_KEY.UserDetail, userId],
        queryFn: () => getUserDetail(userId),
        refetchOnWindowFocus: false,
        enabled: true,
    })
}
export { useGetUserDetail };