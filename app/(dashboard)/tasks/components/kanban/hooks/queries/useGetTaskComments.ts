import { ApiAuto } from '@/auto'
import { QUERY_KEY } from '@/constants/api'
import { useQuery } from '@tanstack/react-query'

const getTaskComments = async (taskId: number) => {
  const res = await ApiAuto.task.taskComment.taskCommentControllerFindByTaskId(taskId)
  return res.data
}
const useGetTaskComments = (taskId: number) => {
  return useQuery({
    queryKey: [QUERY_KEY.TaskComments],
    queryFn: () => getTaskComments(taskId),
    enabled: !!taskId,
  })
}
export default useGetTaskComments