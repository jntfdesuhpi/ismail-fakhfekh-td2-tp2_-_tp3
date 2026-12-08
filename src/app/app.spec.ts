import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { projectsData } from './project/feature/data/projects.data';
import { usersData } from './user/feature/data/users.data';
import { App } from './app';

describe('App', () => {
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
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
  });
});
