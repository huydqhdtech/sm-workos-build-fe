import { ApiAuto } from "@/auto"
import { QUERY_KEY } from "@/constants/api"
import { useQuery } from "@tanstack/react-query"

interface UseUpcomingTasksOptions {
  projectId?: number
  departmentId?: number
  assigneeId?: number
  taskTypeId?: number
  fromDate?: string
  toDate?: string
  daysAhead?: number
  lang?: string
}

const getUpcomingTasks = async (options: UseUpcomingTasksOptions = {}) => {
  const response = await ApiAuto.task.task.taskControllerGetUpcomingTasks(
    options.projectId,
    options.departmentId,
    options.assigneeId,
    options.taskTypeId,
    options.fromDate,
    options.toDate,
    options.daysAhead || 30,
    options.lang || 'vi'
  )
  return response.data
}

export const useUpcomingTasks = (options: UseUpcomingTasksOptions = {}) => {
  return useQuery({
    queryKey: [QUERY_KEY.UpcomingTasks, options],
    queryFn: () => getUpcomingTasks(options),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  })
}
