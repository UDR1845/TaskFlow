import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  PagedResult,
  Task,
  TaskQuery,
  TaskSummary,
  TaskWriteRequest
} from '../models/task.model';
import { API_BASE_URL } from './api.config';

/**
 * Capa de acceso a datos del frontend (patrón Repository).
 * Reemplaza la persistencia en LocalStorage del Consolidado 2: es el único punto
 * que conoce las URLs del backend, que a su vez solo ejecuta Stored Procedures.
 */
@Injectable({ providedIn: 'root' })
export class TaskApiRepository {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${inject(API_BASE_URL)}/tasks`;

  list(query: TaskQuery): Observable<PagedResult<Task>> {
    let params = new HttpParams()
      .set('status', query.status)
      .set('priority', query.priority)
      .set('sort', query.sort)
      .set('page', query.page)
      .set('pageSize', query.pageSize);

    if (query.search.trim()) {
      params = params.set('search', query.search.trim());
    }

    return this.http.get<PagedResult<Task>>(this.baseUrl, { params });
  }

  summary(): Observable<TaskSummary> {
    return this.http.get<TaskSummary>(`${this.baseUrl}/summary`);
  }

  create(request: TaskWriteRequest): Observable<Task> {
    return this.http.post<Task>(this.baseUrl, request);
  }

  update(id: number, request: TaskWriteRequest): Observable<Task> {
    return this.http.put<Task>(`${this.baseUrl}/${id}`, request);
  }

  toggle(id: number): Observable<{ id: number; completed: boolean }> {
    return this.http.patch<{ id: number; completed: boolean }>(`${this.baseUrl}/${id}/toggle`, {});
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
