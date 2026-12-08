import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ProjectServiceTs } from '../../../../core/services/project.service';
import { TaskService } from '../../../../core/services/task.service';
import { UserService } from '../../../../core/services/user.service';
import { FavoritesService } from '../../../../core/services/favorites.service';
import { ProjectCard } from '../../../../project/feature/components/project-card/project-card';
import { TaskStatus } from '../../../../project/feature/models/task';
import { User } from '../../../../user/feature/models/user';

@Component({
  imports: [ProjectCard],
  selector: 'app-favorites-page',
  templateUrl: './favorites-page.html',
})
export class FavoritesPage implements OnInit {
  protected readonly projectService = inject(ProjectServiceTs);
  protected readonly userService = inject(UserService);
  protected readonly taskService = inject(TaskService);
  protected readonly favoritesService = inject(FavoritesService);
  protected readonly users = signal<User[]>([]);

  protected readonly favoriteProjects = computed(() =>
    this.projectService
      .projects()
      .filter((project) => this.favoritesService.isFavorite(project.id)),
  );

  ngOnInit(): void {
    if (this.projectService.projects().length === 0) {
      this.projectService.getProjects().subscribe({
        error: (error: unknown) => console.error('Unable to load projects:', error),
      });
    }

    if (this.userService.users().length === 0) {
      this.userService.getUsers().subscribe({
        next: (users) => this.users.set(users),
        error: (error: unknown) => console.error('Unable to load users:', error),
      });
    } else {
      this.users.set(this.userService.users());
    }
  }

  onProjectDeleted(projectId: number): void {
    this.projectService.deleteProject(projectId).subscribe({
      error: (error: unknown) => console.error('Unable to delete project:', error),
    });
  }

  onTaskStatusChange(event: { projectId: number; taskId: number; newStatus: TaskStatus }): void {
    const project = this.projectService.projects().find((item) => item.id === event.projectId);
    const task = project?.tasks.find((item) => item.id === event.taskId);
    if (!task) {
      console.error(`Unable to find task ${event.taskId} in project ${event.projectId}.`);
      return;
    }

    this.taskService.updateTask(task.id, { ...task, status: event.newStatus }).subscribe({
      error: (error: unknown) => console.error('Unable to update task status:', error),
    });
  }
}
