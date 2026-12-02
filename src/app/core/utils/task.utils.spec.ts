import { describe, expect, it } from 'vitest';
import { isTaskOverdue } from './task.utils';

describe('isTaskOverdue', () => {
  const referenceDate = new Date(2026, 11, 2);

  it('debe devolver false si la tarea no tiene fecha límite', () => {
    expect(
      isTaskOverdue(
        { dueDate: null, completed: false },
        referenceDate
      )
    ).toBe(false);
  });

  it('debe devolver false si la tarea está completada', () => {
    expect(
      isTaskOverdue(
        { dueDate: '2026-11-30', completed: true },
        referenceDate
      )
    ).toBe(false);
  });

  it('debe devolver true si la fecha límite ya pasó', () => {
    expect(
      isTaskOverdue(
        { dueDate: '2026-12-01', completed: false },
        referenceDate
      )
    ).toBe(true);
  });

  it('debe devolver false si la fecha límite es hoy', () => {
    expect(
      isTaskOverdue(
        { dueDate: '2026-12-02', completed: false },
        referenceDate
      )
    ).toBe(false);
  });
});