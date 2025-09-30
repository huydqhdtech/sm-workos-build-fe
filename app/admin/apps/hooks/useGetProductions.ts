import { ApiAuto } from "@/auto";
import { QUERY_KEY } from "@/constants/api";
import { useQuery } from "@tanstack/react-query";

const fetchProductions = async () => {
  const response = await ApiAuto.iam.production.productionControllerFindAll();
  return response.data;
};

const useGetProductions = () => {
  return useQuery({
    queryKey: [QUERY_KEY.Productions],
    queryFn: fetchProductions,
    refetchOnWindowFocus: false,
    enabled: true,
  });
};

export default useGetProductions;
