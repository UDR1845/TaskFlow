import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TaskService } from './task.service';
import { PagedResult, Task, TaskSummary } from '../models/task.model';

const task: Task = {
  id: 1,
  title: 'Estudiar Angular',
  description: 'Practicar pruebas unitarias',
  priority: 'Alta',
  completed: false,
  createdAt: '2026-12-01T10:00:00',
  dueDate: null,
  overdue: false
};

const page: PagedResult<Task> = { items: [task], page: 1, pageSize: 10, total: 1, totalPages: 1 };
const summary: TaskSummary = { total: 1, pending: 1, completed: 0, overdue: 0 };

describe('TaskService (estado + API)', () => {
  let service: TaskService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TaskService, provideHttpClient(), provideHttpClientTesting()]
    });

    service = TestBed.inject(TaskService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  /** Responde la recarga (listado + resumen) que sigue a cada operación. */
  function flushReload(result = page, totals = summary): void {
    http.expectOne(req => req.url === '/api/tasks' && req.method === 'GET').flush(result);
    http.expectOne('/api/tasks/summary').flush(totals);
  }

  async function settle(): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 0));
  }

  it('debe iniciar sin tareas', () => {
    expect(service.tasks()).toEqual([]);
    expect(service.summary().total).toBe(0);
  });

  it('debe cargar la página y el resumen desde la API', async () => {
    const loading = service.load();
    flushReload();
    await loading;

    expect(service.tasks()).toHaveLength(1);
    expect(service.summary().pending).toBe(1);
    expect(service.loading()).toBe(false);
  });

  it('debe enviar los filtros como parámetros y volver a la página 1', async () => {
    const loading = service.updateQuery({ status: 'Pendientes', priority: 'Alta', search: ' informe ' });

    const req = http.expectOne(r => r.url === '/api/tasks');
    expect(req.request.params.get('status')).toBe('Pendientes');
    expect(req.request.params.get('priority')).toBe('Alta');
    expect(req.request.params.get('search')).toBe('informe');
    expect(req.request.params.get('page')).toBe('1');
    req.flush(page);
    http.expectOne('/api/tasks/summary').flush(summary);
    await loading;

    expect(service.query().status).toBe('Pendientes');
  });

  it('debe crear una tarea y recargar el listado', async () => {
    const creating = service.addTask({ title: 'Nueva', description: '', priority: 'Media', dueDate: null });

    const req = http.expectOne('/api/tasks');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.title).toBe('Nueva');
    req.flush(task);
    await settle();
    flushReload();

    expect(await creating).toBe(true);
  });

  it('debe actualizar, cambiar estado y eliminar usando el id numérico', async () => {
    const updating = service.updateTask(1, { title: 'Editada', description: '', priority: 'Baja', dueDate: null });
    const put = http.expectOne('/api/tasks/1');
    expect(put.request.method).toBe('PUT');
    put.flush(task);
    await settle();
    flushReload();
    expect(await updating).toBe(true);

    const toggling = service.toggleTask(1);
    http.expectOne('/api/tasks/1/toggle').flush({ id: 1, completed: true });
    await settle();
    flushReload();
    expect(await toggling).toBe(true);

    const deleting = service.deleteTask(1);
    const del = http.expectOne('/api/tasks/1');
    expect(del.request.method).toBe('DELETE');
    del.flush(null, { status: 204, statusText: 'No Content' });
    await settle();
    flushReload({ ...page, items: [], total: 0 });
    expect(await deleting).toBe(true);
    expect(service.tasks()).toHaveLength(0);
  });

  it('debe mostrar el mensaje del contrato de errores PL/SQL', async () => {
    const creating = service.addTask({ title: 'x', description: '', priority: 'Alta', dueDate: null });

    http.expectOne('/api/tasks').flush(
      { status: 400, detail: 'Prioridad inválida: Urgente', code: -20003 },
      { status: 400, statusText: 'Bad Request' }
    );

    expect(await creating).toBe(false);
    expect(service.error()).toBe('Prioridad inválida: Urgente');
  });

  it('debe informar cuando el servidor no está disponible', async () => {
    const loading = service.load();
    http.expectOne(r => r.url === '/api/tasks').error(new ProgressEvent('error'), { status: 0 });
    http.match('/api/tasks/summary');
    await loading;

    expect(service.error()).toContain('No se pudo conectar');
    service.clearError();
    expect(service.error()).toBeNull();
  });
});
