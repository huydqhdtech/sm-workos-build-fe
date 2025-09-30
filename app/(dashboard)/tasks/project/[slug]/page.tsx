import { ProjectKanbanBoard } from "../../components/kanban/ProjectKanbanBoard"

interface ProjectPageProps {
  params: Promise<{ slug: string }>
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params
  const projectId = parseInt(slug, 10)

  return <ProjectKanbanBoard projectId={projectId} />
}
