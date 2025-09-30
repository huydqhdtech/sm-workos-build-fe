import { ApiAuto } from "@/auto"
import { QUERY_KEY } from "@/constants/api"
import { useQuery } from "@tanstack/react-query"

const handleGetProjectWithId = async (projectId: number) => {
  const response = await ApiAuto.iam.production.productionControllerFindOne(projectId)
  return response.data
}
const useGetProjectWithId = (projectId: number) => {
  return useQuery({
    queryKey: [QUERY_KEY.Productions, projectId],
    queryFn: () => handleGetProjectWithId(projectId),
    enabled: Boolean(projectId)
  })
}

export default useGetProjectWithId