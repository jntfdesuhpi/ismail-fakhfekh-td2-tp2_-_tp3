import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
} from '@angular/router';
import { AuthService } from '../services/auth.service';
import { adminGuard } from './admin.guard';

describe('adminGuard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('should redirect non-admin users and allow admins', () => {
    const route = {} as ActivatedRouteSnapshot;
    const state = {} as RouterStateSnapshot;
    const router = TestBed.inject(Router);

    const denied = TestBed.runInInjectionContext(() => adminGuard(route, state));
    expect(denied).toEqual(router.createUrlTree(['/projects']));

    TestBed.inject(AuthService).isAdmin.set(true);
    const allowed = TestBed.runInInjectionContext(() => adminGuard(route, state));
    expect(allowed).toBe(true);
  });
});
