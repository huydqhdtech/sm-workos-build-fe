import useGetTaskTypes from "@/app/(dashboard)/tasks/hooks/queries/useGetTaskTypes";
import { Calendar, CheckSquare, Clock, LucideProps } from "lucide-react";
import { useEffect, useState } from "react";

interface TaskItem {
  id: number;
  label: string;
  href: string;
  icon: React.ElementType<LucideProps>;
}
interface DynamicMenus {
  tasks: {
    title: string;
    items: L2Item[];
  }
}

export const useDynamicMenus = () => {
  const [dynamicMenus, setDynamicMenus] = useState<DynamicMenus>({
    tasks: {
      title: "Công việc",
      items: []
    },
  });
  const [isLoading, setIsLoading] = useState(true);

  const { data: tasks, isPending: tasksLoading, error } = useGetTaskTypes();
  useEffect(() => {
    if (!tasksLoading) {
      try {
        const taskItems: L2Item[] = Array.isArray(tasks) ? tasks.map((task) => ({
          id: task.id.toString(),
          label: task.name,
          href: `/tasks/type/${task.id}`,
          icon: CheckSquare
        })) : [];

        setDynamicMenus({
          tasks: {
            title: "Công việc",
            items: [
              { id: "today", label: "Hôm nay", href: "/tasks/today", icon: Calendar },
              { id: "upcoming", label: "Sắp tới", href: "/tasks/upcoming", icon: Clock },
              ...taskItems
            ]
          },
        });
      } catch (error) {
        console.error("Failed to load dynamic menus:", error);
      } finally {
        setIsLoading(false);
      }
    }
  }, [tasks, tasksLoading, error]);
  return { dynamicMenus, isLoading };
}