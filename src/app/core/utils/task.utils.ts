import { Task } from '../models/task.model';

export function isTaskOverdue(
  task: Pick<Task, 'dueDate' | 'completed'>,
  referenceDate: Date = new Date()
): boolean {
  if (!task.dueDate || task.completed) {
    return false;
  }

  const today = new Date(referenceDate);
  today.setHours(0, 0, 0, 0);

  const dueDate = new Date(`${task.dueDate}T00:00:00`);

  return dueDate < today;
}
