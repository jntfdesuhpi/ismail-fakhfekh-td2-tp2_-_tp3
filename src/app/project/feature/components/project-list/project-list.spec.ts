import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { projectsData } from '../../data/projects.data';
import { ProjectList } from './project-list';
import { usersData } from '../../../../user/feature/data/users.data';

describe('ProjectList', () => {
  let component: ProjectList;
  let fixture: ComponentFixture<ProjectList>;
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectList],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    httpTesting = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ProjectList);
    component = fixture.componentInstance;
    fixture.detectChanges();
    httpTesting.expectOne('http://localhost:3000/projects').flush(
      projectsData.map((project) => ({
        ...project,
        id: String(project.id),
        tasks: project.tasks.map((task) => ({
          ...task,
          id: String(task.id),
          assigneeId: task.assigneeId === undefined ? undefined : String(task.assigneeId),
        })),
      })),
    );
    httpTesting
      .expectOne('http://localhost:3000/users')
      .flush(usersData.map((user) => ({ ...user, id: String(user.id) })));
    await fixture.whenStable();
    fixture.detectChanges();
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display project cards from the project data', () => {
    expect(fixture.nativeElement.textContent).toContain('Refonte du site web');
    expect(fixture.nativeElement.textContent).toContain('Application mobile');
    expect(fixture.nativeElement.textContent).toContain('Migration base de données');
  });

  it('should filter project cards by name as the search term changes', async () => {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('#project-search');

    input.value = 'application mobile';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    fixture.detectChanges();

    const content = fixture.nativeElement.textContent;
    expect(content).toContain('Application mobile');
    expect(content).not.toContain('Refonte du site web');
    expect(content).not.toContain('Migration base de données');
  });

  it('should display EmptyState when no project matches search', async () => {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('#project-search');

    input.value = 'InexistantXYZ';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    fixture.detectChanges();

    const emptyState = fixture.nativeElement.querySelector('app-empty-state');
    expect(emptyState).not.toBeNull();
    expect(fixture.nativeElement.textContent).toContain('aucun element trouve');
  });

  it('should delete the project from the shared service state after the API confirms deletion', () => {
    component.onProjectDeleted(1);
    const request = httpTesting.expectOne('http://localhost:3000/projects/1');
    expect(request.request.method).toBe('DELETE');
    request.flush(null);

    const projects = (component as unknown as { projects: () => typeof projectsData }).projects();
    expect(projects.map((project) => project.id)).not.toContain(1);
  });

  it('should link to the project creation route', () => {
    const link: HTMLAnchorElement | null =
      fixture.nativeElement.querySelector('a[href="/projects/new"]');

    expect(link).not.toBeNull();
  });

  it('should immutably persist task status changes through the nested project endpoint', () => {
    const initialProjects = (
      component as unknown as { projects: () => typeof projectsData }
    ).projects();
    const initialProject1 = initialProjects.find((p) => p.id === 1);
    const initialTask3 = initialProject1?.tasks.find((t) => t.id === 3);

    expect(initialTask3?.status).toBe('En cours');

    component.onTaskStatusChange({ projectId: 1, taskId: 3, newStatus: 'Terminé' });
    const request = httpTesting.expectOne('http://localhost:3000/projects/1');
    expect(request.request.method).toBe('PATCH');
    const responseProject = {
      ...initialProject1!,
      id: '1',
      tasks: initialProject1!.tasks.map((task) => ({
        ...task,
        id: String(task.id),
        status: task.id === 3 ? 'Terminé' : task.status,
      })),
    };
    request.flush(responseProject);

    const updatedProjects = (
      component as unknown as { projects: () => typeof projectsData }
    ).projects();
    const updatedProject1 = updatedProjects.find((p) => p.id === 1);
    const updatedTask3 = updatedProject1?.tasks.find((t) => t.id === 3);

    expect(updatedTask3?.status).toBe('Terminé');
    // Immutability checks: new references created
    expect(updatedProjects).not.toBe(initialProjects);
    expect(updatedProject1).not.toBe(initialProject1);
    expect(updatedTask3).not.toBe(initialTask3);
    // Unchanged project reference is preserved
    const initialProject2 = initialProjects.find((p) => p.id === 2);
    const updatedProject2 = updatedProjects.find((p) => p.id === 2);
    expect(updatedProject2).toBe(initialProject2);
  });
});
