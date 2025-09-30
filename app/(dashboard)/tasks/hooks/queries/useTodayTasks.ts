import { ApiAuto } from "@/auto"
import { QUERY_KEY } from "@/constants/api"
import { useQuery } from "@tanstack/react-query"

interface UseTodayTasksOptions {
  projectId?: number
  departmentId?: number
  assigneeId?: number
  taskTypeId?: number
  date?: string
  lang?: string
}

const getTodayTasks = async (options: UseTodayTasksOptions = {}) => {
  const response = await ApiAuto.task.task.taskControllerGetTodayTasks(
    options.projectId,
    options.departmentId,
    options.assigneeId,
    options.taskTypeId,
    options.date,
    "en"
  )
  return response.data
}

export const useTodayTasks = (options: UseTodayTasksOptions = {}) => {
  return useQuery({
    queryKey: [QUERY_KEY.TodayTasks, options],
    queryFn: () => getTodayTasks(options),
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  })
}
