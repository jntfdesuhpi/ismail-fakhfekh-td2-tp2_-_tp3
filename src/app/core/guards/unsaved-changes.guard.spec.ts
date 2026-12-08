import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { UnsavedChangesAware, unsavedChangesGuard } from './unsaved-changes.guard';

describe('unsavedChangesGuard', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should skip confirmation when the form is clean', () => {
    const confirm = vi.spyOn(window, 'confirm');
    const component: UnsavedChangesAware = { hasUnsavedChanges: () => false };
    const result = TestBed.runInInjectionContext(() =>
      unsavedChangesGuard(
        component,
        {} as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
        {} as RouterStateSnapshot,
      ),
    );

    expect(result).toBe(true);
    expect(confirm).not.toHaveBeenCalled();
  });

  it('should use the browser confirmation for a dirty form', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    const component: UnsavedChangesAware = { hasUnsavedChanges: () => true };
    const result = TestBed.runInInjectionContext(() =>
      unsavedChangesGuard(
        component,
        {} as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
        {} as RouterStateSnapshot,
      ),
    );

    expect(result).toBe(false);
    expect(window.confirm).toHaveBeenCalled();
  });
});
