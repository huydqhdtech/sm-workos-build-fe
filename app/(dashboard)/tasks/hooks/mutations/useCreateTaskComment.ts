import { ApiAuto } from "@/auto"
import { UpsertTaskCommentDto } from "@/auto/task-service"
import { QUERY_KEY } from "@/constants/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const createTaskComment = async (data: UpsertTaskCommentDto) => {
  const res = await ApiAuto.task.taskComment.taskCommentControllerCreate(data);
  return res.data
}

const useCreateTaskComment = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending } = useMutation({
    mutationFn: createTaskComment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.TaskComments] })
    }
  })
  return { mutate, isPending }
}
export default useCreateTaskComment