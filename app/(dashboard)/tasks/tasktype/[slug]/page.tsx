import { TaskTypeKanbanBoard } from "../../components/kanban/TasktypeKanbanBoard"

interface TaskTypePageProps {
  params: Promise<{ slug: string }>
}

export default async function TaskTypePage({ params }: TaskTypePageProps) {
  const { slug } = await params
  const taskTypeId = parseInt(slug, 10);

  return <TaskTypeKanbanBoard taskTypeId={taskTypeId} />
}
