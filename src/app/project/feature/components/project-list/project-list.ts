import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProjectCard } from '../project-card/project-card';
import { Project } from '../../models/project';
import { ProjectServiceTs } from '../../../../core/services/project.service';
import { UserService } from '../../../../core/services/user.service';
import { ProjectView, ViewToggle } from '../../../../shared/components/view-toggle/view-toggle';
import { UserList } from '../../../../user/feature/components/user-list/user-list';
import { User } from '../../../../user/feature/models/user';
import { Task, TaskStatus } from '../../models/task';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { ProjectForm } from '../project-form/project-form';

@Component({
  imports: [FormsModule, ProjectCard, ViewToggle, UserList, EmptyState, ProjectForm],
  selector: 'app-project-list',
  styleUrl: './project-list.css',
  templateUrl: './project-list.html',
})
export class ProjectList implements OnInit {
  protected readonly projectService = inject(ProjectServiceTs);
  protected readonly projects = this.projectService.projects;
  protected readonly selectedProject = signal<Project | undefined>(undefined);
  protected readonly users = signal<User[]>([]);
  protected readonly searchTerm = signal('');
  protected readonly view = signal<ProjectView>('task');
  protected readonly userService = inject(UserService);
  protected readonly projectServiceId = this.projectService.id;
  protected readonly userServiceId = this.userService.id;

  ngOnInit(): void {
    console.log('From project list: project service id', this.projectService.id);
    console.log('From project list: user service id', this.userService.id);
    this.projectService.getProjects().subscribe({
      error: (error: unknown) => console.error('Unable to load projects:', error),
    });

    this.userService.getUsers().subscribe({
      next: (users) => this.users.set(users),
      error: (error: unknown) => console.error('Unable to load users:', error),
    });
  }

  protected readonly filteredProjects = computed(() => {
    const searchTerm = this.searchTerm().trim().toLowerCase();

    return this.projects().filter((project) => project.name.toLowerCase().includes(searchTerm));
  });

  onProjectSelected(project: Project): void {
    this.selectedProject.set(project);
  }

  onProjectSaved(projectData: any): void {
    const selectedProject = this.selectedProject();

    if (selectedProject) {
      const updatedProject = { ...selectedProject, ...projectData };
      this.projects.update((projects) =>
        projects.map((project) => (project.id === selectedProject.id ? updatedProject : project)),
      );
      this.selectedProject.set(updatedProject);
      return;
    }

    const id = Math.max(0, ...this.projects().map((project) => project.id)) + 1;
    this.projects.update((projects) => [...projects, { ...projectData, id, tasks: [] }]);
  }

  onViewChange(view: ProjectView): void {
    this.view.set(view);
  }

  onTaskStatusChange(event: { projectId: number; taskId: number; newStatus: TaskStatus }): void {
    this.projects.update((projects) =>
      projects.map((project) => {
        if (project.id !== event.projectId) {
          return project;
        }

        return {
          ...project,
          tasks: project.tasks.map((task) => {
            if (task.id !== event.taskId) {
              return task;
            }

            return {
              ...task,
              status: event.newStatus,
            };
          }),
        };
      }),
    );
  }

  onTaskSaved(event: { projectId: number; taskId?: number; task: Omit<Task, 'id'> }): void {
    this.projects.update((projects) =>
      projects.map((project) => {
        if (project.id !== event.projectId) {
          return project;
        }

        if (event.taskId !== undefined) {
          return {
            ...project,
            tasks: project.tasks.map((task) =>
              task.id === event.taskId ? { ...event.task, id: task.id } : task,
            ),
          };
        }

        const id = Math.max(0, ...project.tasks.map((task) => task.id)) + 1;
        return {
          ...project,
          tasks: [...project.tasks, { ...event.task, id }],
        };
      }),
    );
  }

  onProjectDeleted(projectId: number): void {
    this.projectService.deleteProject(projectId).subscribe({
      error: (error: unknown) => console.error('Unable to delete project:', error),
    });

    if (this.selectedProject()?.id === projectId) {
      this.selectedProject.set(undefined);
    }
  }
}
