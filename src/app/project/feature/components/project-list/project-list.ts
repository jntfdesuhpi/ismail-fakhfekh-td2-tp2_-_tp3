import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProjectCard } from '../project-card/project-card';
import { ProjectServiceTs } from '../../../../core/services/project.service';
import { TaskService } from '../../../../core/services/task.service';
import { UserService } from '../../../../core/services/user.service';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { User } from '../../../../user/feature/models/user';
import { TaskStatus } from '../../models/task';

@Component({
  imports: [FormsModule, RouterLink, ProjectCard, EmptyState],
  selector: 'app-project-list',
  styleUrl: './project-list.css',
  templateUrl: './project-list.html',
})
export class ProjectList implements OnInit {
  protected readonly projectService = inject(ProjectServiceTs);
  protected readonly projects = this.projectService.projects;
  protected readonly users = signal<User[]>([]);
  protected readonly searchTerm = signal('');
  protected readonly userService = inject(UserService);
  protected readonly taskService = inject(TaskService);
  protected readonly projectServiceId = this.projectService.id;
  protected readonly userServiceId = this.userService.id;
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  ngOnInit(): void {
    console.log('From project list: project service id', this.projectService.id);
    console.log('From project list: user service id', this.userService.id);

    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.searchTerm.set(params.get('q') ?? '');
    });

    if (this.projects().length === 0) {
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

  protected readonly filteredProjects = computed(() => {
    const searchTerm = this.searchTerm().trim().toLowerCase();

    return this.projects().filter((project) => project.name.toLowerCase().includes(searchTerm));
  });

  onSearchTermChange(searchTerm: string): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { q: searchTerm || null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  onTaskStatusChange(event: { projectId: number; taskId: number; newStatus: TaskStatus }): void {
    const project = this.projects().find((candidate) => candidate.id === event.projectId);
    const task = project?.tasks.find((candidate) => candidate.id === event.taskId);
    if (!task) {
      console.error(`Unable to find task ${event.taskId} in project ${event.projectId}.`);
      return;
    }

    this.taskService.updateTask(task.id, { ...task, status: event.newStatus }).subscribe({
      error: (error: unknown) => console.error('Unable to update task status:', error),
    });
  }

  onProjectDeleted(projectId: number): void {
    this.projectService.deleteProject(projectId).subscribe({
      error: (error: unknown) => console.error('Unable to delete project:', error),
    });
  }
}
