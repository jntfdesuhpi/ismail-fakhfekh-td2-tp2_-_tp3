import { Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { ProjectServiceTs } from '../../../../core/services/project.service';
import { TaskService } from '../../../../core/services/task.service';
import { TaskForm } from '../task-form/task-form';
import { Task } from '../../models/task';

@Component({
  imports: [TaskForm],
  selector: 'app-task-edit',
  templateUrl: './task-edit.html',
})
export class TaskEdit {
  protected readonly id = input.required<string>();
  protected readonly taskId = input.required<string>();
  protected readonly taskService = inject(TaskService);
  protected readonly projectService = inject(ProjectServiceTs);
  protected readonly task = computed(() => {
    const project = this.projectService.projects().find((item) => item.id === Number(this.id()));
    return project?.tasks.find((item) => item.id === Number(this.taskId()));
  });
  protected readonly saving = computed(
    () => this.projectService.loading() || this.taskService.loading() || this.task() === undefined,
  );
  private readonly router = inject(Router);

  onTaskSaved(task: Omit<Task, 'id'>): void {
    const existingTask = this.task();
    if (!existingTask) {
      return;
    }

    this.taskService.updateTask(existingTask.id, { ...task, id: existingTask.id }).subscribe({
      next: () => this.returnToProject(),
      error: (error: unknown) => console.error('Unable to update task:', error),
    });
  }

  cancel(): void {
    this.returnToProject();
  }

  private returnToProject(): void {
    void this.router.navigate(['/projects', this.id()]);
  }
}
