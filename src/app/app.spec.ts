import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
  TestRequest,
} from '@angular/common/http/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { projectsData } from './project/feature/data/projects.data';
import { usersData } from './user/feature/data/users.data';
import { App } from './app';
import { routes } from './app.routes';
import { AuthService } from './core/services/auth.service';

describe('App', () => {
  let httpTesting: HttpTestingController;

  async function flushWhenRequested(
    url: string,
    body: string | number | boolean | object | null,
    options?: { status: number; statusText: string },
  ): Promise<void> {
    let request: TestRequest | undefined;
    await vi.waitFor(() => {
      request = httpTesting.match(url)[0];
      expect(request).toBeDefined();
    });
    if (!request) {
      throw new Error(`Expected request for ${url}.`);
    }

    request.flush(body, options);
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(routes, withComponentInputBinding()),
      ],
    }).compileComponents();
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the project list', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/projects');
    fixture.detectChanges();
    httpTesting.expectOne('http://localhost:3000/projects').flush(projectsData);
    httpTesting.expectOne('http://localhost:3000/users').flush(usersData);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('TaskFlow');
    expect(compiled.textContent).toContain('Refonte du site web');
    expect(compiled.textContent).toContain('Favoris (0)');

    const favoriteButton: HTMLButtonElement = compiled.querySelector(
      '[aria-label="Ajouter aux favoris"]',
    )!;
    favoriteButton.click();
    fixture.detectChanges();
    expect(compiled.textContent).toContain('Favoris (1)');

    await router.navigateByUrl('/projects?q=application');
    await fixture.whenStable();
    fixture.detectChanges();
    expect((compiled.querySelector('#project-search') as HTMLInputElement).value).toBe(
      'application',
    );
  });

  it('should resolve a project before showing its details and redirect missing projects to 404', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const router = TestBed.inject(Router);

    const projectNavigation = router.navigateByUrl('/projects/1');
    await flushWhenRequested('http://localhost:3000/projects/1', {
      ...projectsData[0],
      id: '1',
    });
    await flushWhenRequested(
      'http://localhost:3000/users',
      usersData.map((user) => ({ ...user, id: String(user.id) })),
    );
    await projectNavigation;
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(projectsData[0].name);

    const missingProjectNavigation = router.navigateByUrl('/projects/987654');
    await flushWhenRequested('http://localhost:3000/projects/987654', null, {
      status: 404,
      statusText: 'Not Found',
    });
    await missingProjectNavigation;
    fixture.detectChanges();
    expect(router.url).toBe('/not-found');
    expect(fixture.nativeElement.textContent).toContain('Page introuvable');
  });

  it('should protect and lazy-load the admin area', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const router = TestBed.inject(Router);

    const blockedNavigation = router.navigateByUrl('/admin');
    await flushWhenRequested('http://localhost:3000/projects', projectsData);
    await flushWhenRequested('http://localhost:3000/users', usersData);
    await blockedNavigation;
    expect(router.url).toBe('/projects');

    TestBed.inject(AuthService).toggleAdmin();
    await router.navigateByUrl('/admin');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Administration');
  });
});
