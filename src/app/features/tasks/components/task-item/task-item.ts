import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Task } from '../../../../core/models/task.model';

@Component({
  selector: 'app-task-item',
  standalone: true,
  templateUrl: './task-item.html',
  styleUrl: './task-item.scss',
  imports: [DatePipe]
})
export class TaskItem {

  @Input({ required: true }) task!: Task;

  @Output() edit = new EventEmitter<Task>();
  @Output() delete = new EventEmitter<number>();
  @Output() toggle = new EventEmitter<number>();

  get priorityClass(): string {
    switch (this.task.priority) {
      case 'Alta': return 'bg-danger-subtle text-danger';
      case 'Media': return 'bg-warning-subtle text-warning-emphasis';
      default: return 'bg-success-subtle text-success';
    }
  }

  /** La regla de vencimiento se calcula en Oracle (PKG_TASK.FN_IS_OVERDUE). */
  get isOverdue(): boolean {
    return this.task.overdue;
  }
}
