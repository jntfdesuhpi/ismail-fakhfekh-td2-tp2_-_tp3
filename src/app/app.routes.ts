import { Routes } from '@angular/router';
import { ProjectList } from './project/feature/components/project-list/project-list';
import { ProjectCreate } from './project/feature/components/project-create/project-create';
import { ProjectEdit } from './project/feature/components/project-edit/project-edit';
import { ProjectDetails } from './project/feature/components/project-details/project-details';
import { TaskCreate } from './project/feature/components/task-create/task-create';
import { TaskEdit } from './project/feature/components/task-edit/task-edit';
import { UserList } from './user/feature/components/user-list/user-list';
import { UserDetails } from './user/feature/components/user-details/user-details';
import { FavoritesPage } from './favorites/feature/components/favorites-page/favorites-page';
import { NotFound } from './shared/components/not-found/not-found';
import { adminGuard } from './core/guards/admin.guard';
import { unsavedChangesGuard } from './core/guards/unsaved-changes.guard';
import { projectResolver } from './features/projects/resolvers/project.resolver';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'projects' },
  { path: 'projects', component: ProjectList },
  { path: 'projects/new', component: ProjectCreate, canDeactivate: [unsavedChangesGuard] },
  {
    path: 'projects/:id/edit',
    component: ProjectEdit,
    canDeactivate: [unsavedChangesGuard],
  },
  {
    path: 'projects/:id',
    component: ProjectDetails,
    resolve: { project: projectResolver },
    runGuardsAndResolvers: 'always',
    children: [
      { path: 'tasks/new', component: TaskCreate },
      { path: 'tasks/:taskId/edit', component: TaskEdit },
    ],
  },
  { path: 'not-found', component: NotFound },
  { path: 'users', component: UserList },
  { path: 'users/:id', component: UserDetails },
  { path: 'favorites', component: FavoritesPage },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadChildren: () =>
      import('./features/admin/admin.routes').then((adminModule) => adminModule.ADMIN_ROUTES),
  },
  { path: '**', component: NotFound },
];
