import { ApiAuto } from "@/auto"
import { useQuery } from "@tanstack/react-query"
import { QUERY_KEY } from "@/constants/api"
import { TaskDto } from "@/auto/task-service"

type FilterTaskWith = {
  projectId?: number
  taskTypeId?: number
  assignId?: number
  page?: number
  limit?: number
  queryKey?: string
}

const handleFilterTask = async (params: FilterTaskWith) => {
  const response = await ApiAuto.task.task.taskControllerFindAllWithFilter(
    params.queryKey,
    undefined,
    undefined,
    params.page,
    params.limit,
    undefined,
    params.projectId,
    params.taskTypeId,
    undefined,
    params.assignId,
  )

  return response.data.data
}

const useFilterTaskWith = (params: FilterTaskWith) => {
  return useQuery({
    queryKey: [QUERY_KEY.Tasks, params, QUERY_KEY.Task],
    queryFn: (): Promise<TaskDto[]> => handleFilterTask(params),
    enabled: Boolean(params.projectId || params.taskTypeId || params.assignId),
  })
}

export default useFilterTaskWith
