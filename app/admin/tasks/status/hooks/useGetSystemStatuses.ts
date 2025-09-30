import { ApiAuto } from "@/auto";
import { QUERY_KEY } from "@/constants/api";
import { useQuery } from "@tanstack/react-query";

const getSystemStatuses = async () => {
  const response =
    await ApiAuto.task.systemStatus.systemStatusControllerFindAll();
  return response.data;
};

const useGetSystemStatuses = () => {
  return useQuery({
    queryKey: [QUERY_KEY.SystemStatus],
    queryFn: getSystemStatuses,
    refetchOnWindowFocus: false,
  });
};

export default useGetSystemStatuses;
