import { HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { catchError, map, of, throwError } from 'rxjs';
import { ProjectServiceTs } from '../../../core/services/project.service';
import { Project } from '../../../project/feature/models/project';

export const projectResolver: ResolveFn<Project | RedirectCommand> = (route) => {
  const projectService = inject(ProjectServiceTs);
  const router = inject(Router);
  const projectId = Number(route.paramMap.get('id'));
  const notFound = () => new RedirectCommand(router.parseUrl('/not-found'));

  if (!Number.isInteger(projectId) || projectId < 1) {
    return notFound();
  }

  return projectService.getProjectById(projectId).pipe(
    map((project) => project ?? notFound()),
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 404) {
        return of(notFound());
      }

      return throwError(() => error);
    }),
  );
};
