export type TaskPriority = 'Baja' | 'Media' | 'Alta';

export type TaskStatusFilter = 'Todas' | 'Pendientes' | 'Completadas';

export type TaskSort = 'recent' | 'oldest' | 'priority' | 'dueDate';

/** Tarea tal como la entrega la API (PKG_TASK.SP_LIST / SP_GET). */
export interface Task {
  id: number;
  title: string;
  description: string;
  priority: TaskPriority;
  completed: boolean;
  createdAt: string;
  dueDate: string | null;
  /** Calculado en Oracle por PKG_TASK.FN_IS_OVERDUE. */
  overdue: boolean;
}

/** Parameter Object para crear/editar (antes: Omit<Task, 'id' | 'completed' | 'createdAt'>). */
export interface TaskWriteRequest {
  title: string;
  description: string;
  priority: TaskPriority;
  dueDate: string | null;
  completed?: boolean;
}

/** Parameter Object de consulta (antes: filterTasks(tasks, status, priority, search) + sortTasks). */
export interface TaskQuery {
  status: TaskStatusFilter;
  priority: 'Todas' | TaskPriority;
  search: string;
  sort: TaskSort;
  page: number;
  pageSize: number;
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface TaskSummary {
  total: number;
  pending: number;
  completed: number;
  overdue: number;
}

export const DEFAULT_TASK_QUERY: TaskQuery = {
  status: 'Todas',
  priority: 'Todas',
  search: '',
  sort: 'recent',
  page: 1,
  pageSize: 10
};
