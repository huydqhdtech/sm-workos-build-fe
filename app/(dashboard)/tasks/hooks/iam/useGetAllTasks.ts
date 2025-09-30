import { ApiAuto } from "@/auto"
import { useQuery } from "@tanstack/react-query"
import { QUERY_KEY } from "@/constants/api"
import { TaskDto } from "@/auto/task-service"

const handleGetAllTasks = async () => {
  const response = await ApiAuto.task.task.taskControllerFindAll()
  return response.data
}

const useGetAllTasks = () => {
  return useQuery({
    queryKey: [QUERY_KEY.Tasks],
    queryFn: (): Promise<TaskDto[]> => handleGetAllTasks(),
  })
}

export default useGetAllTasks
