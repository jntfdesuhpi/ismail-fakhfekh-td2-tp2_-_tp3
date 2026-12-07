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
  protected readonly projects = signal<Project[]>([]);
  protected readonly selectedProject = signal<Project | undefined>(undefined);
  protected readonly users = signal<User[]>([]);
  protected readonly searchTerm = signal('');
  protected readonly view = signal<ProjectView>('task');
  private readonly projectService = inject(ProjectServiceTs);
  private readonly userService = inject(UserService);
  private id = this.userService.id;

  ngOnInit(): void {
    console.log('From project list: user id', this.userService.id);
    this.projectService.getProjects().subscribe((projects) => {
      this.projects.set(projects);
    });

    this.userService.getUsers().subscribe((users) => {
      this.users.set(users);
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
}
