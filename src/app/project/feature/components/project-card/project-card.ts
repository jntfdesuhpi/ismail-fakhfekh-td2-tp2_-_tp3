import { Component, computed, inject, input, output, signal } from '@angular/core';
import { Project } from '../../models/project';
import { TaskList } from '../task-list/task-list';
import { TaskForm } from '../task-form/task-form';
import { FavoritesService } from '../../../../core/services/favorites.service';
import {
  CurrencyPipe,
  DecimalPipe,
  NgStyle,
  PercentPipe,
  registerLocaleData,
  SlicePipe,
  UpperCasePipe,
} from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { HighlightDirective } from '../../../../shared/directives/highlight-directive';
import { Task, TaskStatus } from '../../models/task';
import { User } from '../../../../user/feature/models/user';

registerLocaleData(localeFr, 'fr');

@Component({
  imports: [
    TaskList,
    TaskForm,
    CurrencyPipe,
    DecimalPipe,
    HighlightDirective,
    NgStyle,
    PercentPipe,
    SlicePipe,
    UpperCasePipe,
  ],
  selector: 'app-project-card',
  styleUrl: './project-card.css',
  templateUrl: './project-card.html',
})
export class ProjectCard {
  project = input.required<Project>();
  users = input<User[]>([]);
  projectSelected = output<Project>();
  projectDeleted = output<number>();
  taskStatusChange = output<{ projectId: number; taskId: number; newStatus: TaskStatus }>();
  taskSaved = output<{ projectId: number; taskId?: number; task: Omit<Task, 'id'> }>();
  readonly taskFormVisible = signal(false);
  readonly taskBeingEdited = signal<Task | undefined>(undefined);
  readonly favoritesService = inject(FavoritesService);

  readonly completedTasksCount = computed(() => {
    return this.project().tasks.filter((task) => task.status === 'Terminé').length;
  });

  readonly totalTasksCount = computed(() => {
    return this.project().tasks.length;
  });

  readonly completionRate = computed(() => {
    const totalTasks = this.totalTasksCount();
    return totalTasks > 0 ? this.completedTasksCount() / totalTasks : 0;
  });

  readonly averageCostPerTask = computed(() => {
    const totalTasks = this.totalTasksCount();
    return totalTasks > 0 ? this.project().budget / totalTasks : 0;
  });

  selectProject(): void {
    this.projectSelected.emit(this.project());
  }

  onTaskStatusChange(event: { taskId: number; newStatus: TaskStatus; projectId?: number }): void {
    this.taskStatusChange.emit({
      projectId: event.projectId ?? this.project().id,
      taskId: event.taskId,
      newStatus: event.newStatus,
    });
  }

  addTask(): void {
    this.taskBeingEdited.set(undefined);
    this.taskFormVisible.set(true);
  }

  editTask(task: Task): void {
    this.taskBeingEdited.set(task);
    this.taskFormVisible.set(true);
  }

  onTaskSaved(task: Omit<Task, 'id'>): void {
    this.taskSaved.emit({
      projectId: this.project().id,
      taskId: this.taskBeingEdited()?.id,
      task,
    });
    this.taskBeingEdited.set(undefined);
    this.taskFormVisible.set(false);
  }

  cancelTaskForm(): void {
    this.taskBeingEdited.set(undefined);
    this.taskFormVisible.set(false);
  }
}
