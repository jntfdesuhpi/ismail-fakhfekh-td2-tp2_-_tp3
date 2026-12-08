import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, catchError, finalize, map, tap, throwError } from 'rxjs';
import { ProjectServiceTs } from './project.service';
import { Project } from '../../project/feature/models/project';
import { Task } from '../../project/feature/models/task';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly http = inject(HttpClient);
  private readonly projectService = inject(ProjectServiceTs);
  private readonly apiUrl = 'http://localhost:3000/projects';

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  addTask(projectId: number, task: Task): Observable<Task> {
    const project = this.projectService.projects().find((candidate) => candidate.id === projectId);
    if (!project) {
      return this.fail(`Le projet ${projectId} est introuvable.`);
    }

    const existingIds = this.projectService
      .projects()
      .flatMap((candidate) => candidate.tasks.map((existingTask) => existingTask.id));
    const id =
      task.id > 0 && !existingIds.includes(task.id) ? task.id : Math.max(0, ...existingIds) + 1;
    const taskToAdd = { ...task, id };

    return this.patchProjectTasks(project, [...project.tasks, taskToAdd], id);
  }

  updateTask(id: number, task: Task): Observable<Task> {
    const project = this.projectService
      .projects()
      .find((candidate) => candidate.tasks.some((existingTask) => existingTask.id === id));
    if (!project) {
      return this.fail(`La tâche ${id} est introuvable.`);
    }

    const updatedTasks = project.tasks.map((existingTask) =>
      existingTask.id === id ? { ...task, id } : existingTask,
    );

    return this.patchProjectTasks(project, updatedTasks, id);
  }

  private patchProjectTasks(
    project: Project,
    tasks: Task[],
    savedTaskId: number,
  ): Observable<Task> {
    this.loading.set(true);
    this.error.set(null);

    return this.http.patch<Project>(`${this.apiUrl}/${project.id}`, { tasks }).pipe(
      map((response) => {
        const updatedProject = this.normalizeProject(response);
        const savedTask = updatedProject.tasks.find((candidate) => candidate.id === savedTaskId);
        if (!savedTask) {
          throw new Error(`La réponse du serveur ne contient pas la tâche ${savedTaskId}.`);
        }

        return { updatedProject, savedTask };
      }),
      tap(({ updatedProject }) =>
        this.projectService.projects.update((projects) =>
          projects.map((candidate) =>
            candidate.id === updatedProject.id ? updatedProject : candidate,
          ),
        ),
      ),
      map(({ savedTask }) => savedTask),
      catchError((error: unknown) => {
        this.error.set(this.getErrorMessage(error));
        return throwError(() => error);
      }),
      finalize(() => this.loading.set(false)),
    );
  }

  private fail(message: string): Observable<never> {
    const error = new Error(message);
    this.error.set(message);
    return throwError(() => error);
  }

  private normalizeProject(project: Project): Project {
    return {
      ...project,
      id: Number(project.id),
      tasks: (project.tasks ?? []).map((task) => ({
        ...task,
        id: Number(task.id),
        assigneeId: task.assigneeId === undefined ? undefined : Number(task.assigneeId),
      })),
    };
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      return error.message || `Erreur HTTP ${error.status}`;
    }

    return error instanceof Error ? error.message : 'Une erreur inattendue est survenue.';
  }
}
