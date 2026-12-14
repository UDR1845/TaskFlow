import { HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { firstValueFrom, forkJoin, Observable } from 'rxjs';
import { TaskApiRepository } from '../data/task-api.repository';
import {
  DEFAULT_TASK_QUERY,
  PagedResult,
  Task,
  TaskQuery,
  TaskSummary,
  TaskWriteRequest
} from '../models/task.model';

const EMPTY_PAGE: PagedResult<Task> = { items: [], page: 1, pageSize: 10, total: 0, totalPages: 0 };
const EMPTY_SUMMARY: TaskSummary = { total: 0, pending: 0, completed: 0, overdue: 0 };

/**
 * Estado de la pantalla de tareas (Extract Class).
 * En el Consolidado 2 esta clase mezclaba estado, persistencia en LocalStorage,
 * validación y normalización. Ahora solo mantiene el estado; el acceso a datos
 * está en TaskApiRepository y las reglas de negocio en los packages PL/SQL.
 */
@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly repository = inject(TaskApiRepository);

  private readonly pageSignal = signal<PagedResult<Task>>(EMPTY_PAGE);
  private readonly summarySignal = signal<TaskSummary>(EMPTY_SUMMARY);
  private readonly querySignal = signal<TaskQuery>({ ...DEFAULT_TASK_QUERY });
  private readonly loadingSignal = signal(false);
  private readonly errorSignal = signal<string | null>(null);

  /** Encapsulate Collection: la vista recibe colecciones de solo lectura. */
  readonly tasks = computed<readonly Task[]>(() => this.pageSignal().items);
  readonly page = this.pageSignal.asReadonly();
  readonly summary = this.summarySignal.asReadonly();
  readonly query = this.querySignal.asReadonly();
  readonly loading = this.loadingSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();

  async load(): Promise<void> {
    this.loadingSignal.set(true);
    try {
      const { page, summary } = await firstValueFrom(
        forkJoin({
          page: this.repository.list(this.querySignal()),
          summary: this.repository.summary()
        })
      );
      this.pageSignal.set(page);
      this.summarySignal.set(summary);
      this.errorSignal.set(null);
    } catch (error) {
      this.errorSignal.set(TaskService.describe(error));
    } finally {
      this.loadingSignal.set(false);
    }
  }

  /** Cambia filtros/orden/página. Cualquier cambio de filtro vuelve a la página 1. */
  updateQuery(changes: Partial<TaskQuery>): Promise<void> {
    const resetPage = Object.keys(changes).some(key => key !== 'page');
    this.querySignal.update(query => ({ ...query, ...changes, ...(resetPage ? { page: 1 } : {}) }));
    return this.load();
  }

  addTask(request: TaskWriteRequest): Promise<boolean> {
    return this.mutate(() => this.repository.create(request));
  }

  updateTask(id: number, request: TaskWriteRequest): Promise<boolean> {
    return this.mutate(() => this.repository.update(id, request));
  }

  deleteTask(id: number): Promise<boolean> {
    return this.mutate(() => this.repository.delete(id));
  }

  toggleTask(id: number): Promise<boolean> {
    return this.mutate(() => this.repository.toggle(id));
  }

  clearError(): void {
    this.errorSignal.set(null);
  }

  private async mutate(operation: () => Observable<unknown>): Promise<boolean> {
    try {
      await firstValueFrom(operation(), { defaultValue: null });
      await this.load();
      return true;
    } catch (error) {
      this.errorSignal.set(TaskService.describe(error));
      return false;
    }
  }

  /** Muestra el mensaje del contrato de errores PL/SQL (ProblemDetails.detail). */
  static describe(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return 'No se pudo conectar con el servidor. Verifica que la API esté en ejecución.';
      }
      const detail = (error.error as { detail?: string } | null)?.detail;
      return detail ?? `Error ${error.status} al comunicarse con el servidor.`;
    }
    return 'Ocurrió un error inesperado.';
  }
}
