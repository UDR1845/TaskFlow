import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TaskApiRepository } from './task-api.repository';
import { API_BASE_URL } from './api.config';
import { DEFAULT_TASK_QUERY } from '../models/task.model';

describe('TaskApiRepository', () => {
  let repository: TaskApiRepository;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: 'http://api.test/api' }
      ]
    });
    repository = TestBed.inject(TaskApiRepository);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('debe usar la URL base configurada', () => {
    repository.summary().subscribe();
    http.expectOne('http://api.test/api/tasks/summary').flush({});
  });

  it('debe serializar el Parameter Object de consulta', () => {
    repository.list({ ...DEFAULT_TASK_QUERY, sort: 'dueDate', page: 3, pageSize: 25 }).subscribe();

    const req = http.expectOne(r => r.url === 'http://api.test/api/tasks');
    expect(req.request.params.get('sort')).toBe('dueDate');
    expect(req.request.params.get('page')).toBe('3');
    expect(req.request.params.get('pageSize')).toBe('25');
    expect(req.request.params.has('search')).toBe(false);
    req.flush({ items: [], page: 3, pageSize: 25, total: 0, totalPages: 0 });
  });

  it('debe usar PATCH para cambiar el estado', () => {
    repository.toggle(7).subscribe();
    const req = http.expectOne('http://api.test/api/tasks/7/toggle');
    expect(req.request.method).toBe('PATCH');
    req.flush({ id: 7, completed: true });
  });
});
