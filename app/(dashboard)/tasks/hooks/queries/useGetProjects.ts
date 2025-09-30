import { ApiAuto } from "@/auto"
import { QUERY_KEY } from "@/constants/api";
import { useQuery } from "@tanstack/react-query";

const getProjects = async () => {
  const response = await ApiAuto.iam.production.productionControllerFindAll();
  return response.data
}
const useGetProjects = () => {
  return useQuery({
    queryKey: [QUERY_KEY.Productions],
    queryFn: getProjects,
    staleTime: Infinity,
  })
}
export default useGetProjects