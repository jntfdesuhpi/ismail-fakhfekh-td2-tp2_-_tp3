import { Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { ProjectServiceTs } from '../../../../core/services/project.service';
import { TaskService } from '../../../../core/services/task.service';
import { TaskForm } from '../task-form/task-form';
import { Task } from '../../models/task';

@Component({
  imports: [TaskForm],
  selector: 'app-task-create',
  templateUrl: './task-create.html',
})
export class TaskCreate {
  protected readonly id = input.required<string>();
  protected readonly taskService = inject(TaskService);
  protected readonly projectService = inject(ProjectServiceTs);
  protected readonly saving = computed(
    () => this.taskService.loading() || this.projectService.loading(),
  );
  private readonly router = inject(Router);

  onTaskSaved(task: Omit<Task, 'id'>): void {
    this.taskService.addTask(Number(this.id()), { ...task, id: 0 }).subscribe({
      next: () => this.returnToProject(),
      error: (error: unknown) => console.error('Unable to create task:', error),
    });
  }

  cancel(): void {
    this.returnToProject();
  }

  private returnToProject(): void {
    void this.router.navigate(['/projects', this.id()]);
  }
}
