import { Component, effect, inject, input, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../../../core/services/user.service';
import { Task, TaskPriority, TaskStatus } from '../../models/task';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule],
  selector: 'app-task-form',
  styleUrl: './task-form.css',
  templateUrl: './task-form.html',
})
export class TaskForm {
  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);

  readonly priorities: TaskPriority[] = ['Haute', 'Moyenne', 'Basse'];
  readonly statuses: TaskStatus[] = ['En attente', 'En cours', 'Terminé'];
  readonly users = toSignal(this.userService.getUsers(), {
    initialValue: [],
  });
  readonly task = input<Task>();
  readonly saving = input(false);
  readonly taskSaved = output<Omit<Task, 'id'>>();
  readonly taskCancelled = output<void>();

  readonly taskForm = this.fb.nonNullable.group({
    titre: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', Validators.maxLength(200)],
    priorite: this.fb.control<TaskPriority | ''>('', Validators.required),
    status: this.fb.control<TaskStatus | ''>('', Validators.required),
    dateDecheance: ['', Validators.required],
    assignedUser: this.fb.control<number | null>(null),
  });

  constructor() {
    effect(() => {
      const task = this.task();
      if (task) {
        this.taskForm.patchValue({
          titre: task.title,
          description: task.description ?? '',
          priorite: task.priority,
          status: task.status,
          dateDecheance: task.dueDate ?? '',
          assignedUser: task.assigneeId ?? null,
        });
      } else {
        this.resetForm();
      }
    });
  }

  onSubmit(): void {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    const value = this.taskForm.getRawValue();
    if (!value.priorite || !value.status) {
      return;
    }

    const taskData: Omit<Task, 'id'> = {
      title: value.titre,
      description: value.description,
      priority: value.priorite,
      status: value.status,
      dueDate: value.dateDecheance || undefined,
      assigneeId: value.assignedUser ?? undefined,
    };

    console.log('Task form submitted:', taskData);
    this.taskSaved.emit(taskData);
  }

  resetForm(): void {
    this.taskForm.reset({
      titre: '',
      description: '',
      priorite: '',
      status: '',
      dateDecheance: '',
      assignedUser: null,
    });
  }
}
