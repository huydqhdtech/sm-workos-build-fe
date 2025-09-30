import { useQuery } from "@tanstack/react-query"
import { ApiAuto } from "@/auto"
import { PaginatedTaskResponseDto } from "@/auto/task-service"
import { QUERY_KEY } from "@/constants/api"

interface UseGetSubTasksParams {
  page?: number
  limit?: number
  parentId?: number
  enabled?: boolean
}

const getSubTasks = async (params: UseGetSubTasksParams) => {
  const { page = 1, limit = 10, parentId } = params

  const response = await ApiAuto.task.task.taskControllerFindAllWithFilter(
    undefined, // search
    undefined, // from
    undefined, // to
    page,
    limit,
    undefined, // name
    undefined, // projectId
    undefined, // taskTypeId
    undefined, // reporterId
    undefined, // assigneeId
    undefined, // departmentId
    undefined, // statusId
    parentId
  )

  return response.data
}

const useGetSubTasks = (params: UseGetSubTasksParams = {}) => {
  const { page = 1, limit = 10, parentId, enabled = true } = params

  return useQuery<PaginatedTaskResponseDto>({
    queryKey: [QUERY_KEY.Tasks, { page, limit, parentId }],
    queryFn: () => getSubTasks({ page, limit, parentId }),
    enabled: enabled && !!parentId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  })
}

export default useGetSubTasks