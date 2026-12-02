import { Task, TaskPriority } from '../../../../core/models/task.model';

export type TaskSort = 'recent' | 'oldest' | 'priority' | 'dueDate';

export function filterTasks(
  tasks: Task[],
  status: 'Todas' | 'Pendientes' | 'Completadas',
  priority: 'Todas' | TaskPriority,
  searchTerm: string
): Task[] {
  const search = searchTerm.trim().toLowerCase();

  return tasks.filter(task => {
    const matchesStatus =
      status === 'Todas' ||
      (status === 'Pendientes' && !task.completed) ||
      (status === 'Completadas' && task.completed);

    const matchesPriority =
      priority === 'Todas' || task.priority === priority;

    const matchesSearch =
      !search ||
      task.title.toLowerCase().includes(search) ||
      task.description.toLowerCase().includes(search);

    return matchesStatus && matchesPriority && matchesSearch;
  });
}

export function sortTasks(tasks: Task[], order: TaskSort): Task[] {
  const priorityOrder: Record<TaskPriority, number> = {
    Alta: 1,
    Media: 2,
    Baja: 3
  };

  return [...tasks].sort((a, b) => {
    switch (order) {
      case 'oldest':
        return new Date(a.createdAt).getTime() -
          new Date(b.createdAt).getTime();

      case 'priority':
        return priorityOrder[a.priority] - priorityOrder[b.priority];

      case 'dueDate':
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);

      case 'recent':
      default:
        return new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime();
    }
  });
}
