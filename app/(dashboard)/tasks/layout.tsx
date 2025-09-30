import { TaskProvider } from './task.provider';

export default function TasksLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <TaskProvider>
      {children}
    </TaskProvider>
  );
}
