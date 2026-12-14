import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { TaskService } from '../../../../core/services/task.service';
import { Task, TaskQuery, TaskWriteRequest } from '../../../../core/models/task.model';
import { TaskForm } from '../../components/task-form/task-form';
import { TaskList } from '../../components/task-list/task-list';

/**
 * Tablero de tareas. Antes filtraba, ordenaba y contaba en memoria todas las tareas
 * (task-dashboard.utils.ts). Ahora delega la consulta paginada a la API
 * (PKG_TASK.SP_LIST / SP_SUMMARY) y solo refleja el estado del TaskService.
 */
@Component({
  selector: 'app-task-dashboard',
  standalone: true,
  imports: [TaskForm, TaskList],
  templateUrl: './task-dashboard.html',
  styleUrl: './task-dashboard.scss'
})
export class TaskDashboard implements OnInit {
  private readonly taskService = inject(TaskService);
  private searchTimer: ReturnType<typeof setTimeout> | undefined;

  readonly tasks = this.taskService.tasks;
  readonly page = this.taskService.page;
  readonly summary = this.taskService.summary;
  readonly query = this.taskService.query;
  readonly loading = this.taskService.loading;
  readonly error = this.taskService.error;

  readonly showForm = signal(false);
  readonly selectedTask = signal<Task | null>(null);

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.searchTimer));
  }

  ngOnInit(): void {
    void this.taskService.load();
  }

  setFilter<K extends keyof TaskQuery>(key: K, value: TaskQuery[K]): void {
    void this.taskService.updateQuery({ [key]: value } as Partial<TaskQuery>);
  }

  onSearch(term: string): void {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.setFilter('search', term), 300);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.page().totalPages) return;
    void this.taskService.updateQuery({ page });
  }

  openCreateForm(): void {
    this.selectedTask.set(null);
    this.showForm.set(true);
  }

  openEditForm(task: Task): void {
    this.selectedTask.set(task);
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.selectedTask.set(null);
  }

  async saveTask(request: TaskWriteRequest): Promise<void> {
    const current = this.selectedTask();
    const saved = current
      ? await this.taskService.updateTask(current.id, { ...request, completed: current.completed })
      : await this.taskService.addTask(request);

    if (saved) {
      this.closeForm();
    }
  }

  deleteTask(id: number): void {
    void this.taskService.deleteTask(id);
  }

  toggleTask(id: number): void {
    void this.taskService.toggleTask(id);
  }

  dismissError(): void {
    this.taskService.clearError();
  }
}
