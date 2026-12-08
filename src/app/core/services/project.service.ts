import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, catchError, finalize, map, tap, throwError } from 'rxjs';
import { Project } from '../../project/feature/models/project';

@Injectable({ providedIn: 'root' })
export class ProjectServiceTs {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/projects';

  readonly id = Math.floor(Math.random() * 100);
  readonly projects = signal<Project[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  constructor() {
    console.log('From service: project service id', this.id);
  }

  getProjects(): Observable<Project[]> {
    this.loading.set(true);
    this.error.set(null);

    return this.http.get<Project[]>(this.apiUrl).pipe(
      map((projects) =>
        projects.map((project) => ({
          ...project,
          id: Number(project.id),
          tasks: (project.tasks ?? []).map((task) => ({
            ...task,
            id: Number(task.id),
            assigneeId: task.assigneeId === undefined ? undefined : Number(task.assigneeId),
          })),
        })),
      ),
      tap((projects) => this.projects.set(projects)),
      catchError((error: unknown) => {
        this.error.set(this.getErrorMessage(error));
        return throwError(() => error);
      }),
      finalize(() => this.loading.set(false)),
    );
  }

  deleteProject(id: number): Observable<void> {
    this.loading.set(true);
    this.error.set(null);

    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() =>
        this.projects.update((projects) => projects.filter((project) => project.id !== id)),
      ),
      catchError((error: unknown) => {
        this.error.set(this.getErrorMessage(error));
        return throwError(() => error);
      }),
      finalize(() => this.loading.set(false)),
    );
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      return error.message || `Erreur HTTP ${error.status}`;
    }

    return 'Une erreur inattendue est survenue.';
  }
}
