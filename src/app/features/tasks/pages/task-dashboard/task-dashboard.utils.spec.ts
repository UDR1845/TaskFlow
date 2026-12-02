import { describe, expect, it } from 'vitest';
import { Task } from '../../../../core/models/task.model';
import { filterTasks, sortTasks } from './task-dashboard.utils';

const tasks: Task[] = [
  {
    id: '1',
    title: 'Estudiar Angular',
    description: 'Practicar componentes',
    priority: 'Alta',
    completed: false,
    createdAt: '2026-11-30T10:00:00.000Z',
    dueDate: '2026-12-05'
  },
  {
    id: '2',
    title: 'Comprar alimentos',
    description: 'Ir al supermercado',
    priority: 'Baja',
    completed: true,
    createdAt: '2026-11-28T10:00:00.000Z',
    dueDate: null
  },
  {
    id: '3',
    title: 'Revisar proyecto',
    description: 'Corregir errores',
    priority: 'Media',
    completed: false,
    createdAt: '2026-12-01T10:00:00.000Z',
    dueDate: '2026-12-03'
  }
];

describe('filterTasks', () => {
  it('debe filtrar tareas pendientes', () => {
    const result = filterTasks(tasks, 'Pendientes', 'Todas', '');
    expect(result).toHaveLength(2);
  });

  it('debe filtrar por prioridad', () => {
    const result = filterTasks(tasks, 'Todas', 'Alta', '');
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('Estudiar Angular');
  });

  it('debe buscar por título o descripción', () => {
    const result = filterTasks(tasks, 'Todas', 'Todas', 'errores');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('3');
  });
});

describe('sortTasks', () => {
  it('debe ordenar por fecha reciente', () => {
    const result = sortTasks(tasks, 'recent');
    expect(result[0].id).toBe('3');
  });

  it('debe ordenar por prioridad', () => {
    const result = sortTasks(tasks, 'priority');
    expect(result[0].priority).toBe('Alta');
  });

  it('debe ordenar por fecha límite', () => {
    const result = sortTasks(tasks, 'dueDate');
    expect(result[0].id).toBe('3');
  });
});
