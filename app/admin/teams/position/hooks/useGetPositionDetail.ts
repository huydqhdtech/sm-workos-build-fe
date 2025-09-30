import { ApiAuto } from "@/auto";
import { QUERY_KEY } from "@/constants/api";
import { useQuery } from "@tanstack/react-query";

const getPositionDetail = async (positionId: number) => {
    const response = await ApiAuto.iam.role.roleControllerFindOne(positionId);
    return response.data;
  };
  const useGetPositionDetail = (positionId: number) => {
    return useQuery({
        queryKey: [QUERY_KEY.RoleDetail],
        queryFn: () => getPositionDetail(positionId),
        refetchOnWindowFocus: false,
        enabled: true,
    });
  }
export { useGetPositionDetail };