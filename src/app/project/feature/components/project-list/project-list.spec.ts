import { ComponentFixture, TestBed } from '@angular/core/testing';
import { projectsData } from '../../data/projects.data';
import { Task } from '../../models/task';
import { ProjectList } from './project-list';

describe('ProjectList', () => {
  let component: ProjectList;
  let fixture: ComponentFixture<ProjectList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectList],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectList);
    component = fixture.componentInstance;
    await fixture.whenStable();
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

  it('should load a selected project into the form for editing', async () => {
    const button: HTMLButtonElement | null =
      fixture.nativeElement.querySelector('app-project-card button');

    expect(button).not.toBeNull();
    button?.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('#projectName').value).toBe(projectsData[0].name);
    expect(fixture.nativeElement.textContent).toContain('Modifier le projet');
  });

  it('should show projects grouped by assignee when the user view is selected', () => {
    const button: HTMLButtonElement | null = fixture.nativeElement.querySelector(
      'app-view-toggle button:nth-child(2)',
    );

    expect(button).not.toBeNull();
    button?.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Amira Ben Salah');
    expect(fixture.nativeElement.textContent).toContain('Maquettes de l’accueil');
  });

  it('should immutably update the project and task status on taskStatusChange', () => {
    const initialProjects = (
      component as unknown as { projects: () => typeof projectsData }
    ).projects();
    const initialProject1 = initialProjects.find((p) => p.id === 1);
    const initialTask3 = initialProject1?.tasks.find((t) => t.id === 3);

    expect(initialTask3?.status).toBe('En cours');

    component.onTaskStatusChange({ projectId: 1, taskId: 3, newStatus: 'Terminé' });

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

  it('should add a task to a project and update it by id', () => {
    const taskData: Omit<Task, 'id'> = {
      title: 'Nouvelle tâche',
      description: 'Description',
      priority: 'Moyenne',
      status: 'En attente',
      dueDate: '2026-12-20',
    };

    component.onTaskSaved({ projectId: 1, task: taskData });
    let projects = (component as unknown as { projects: () => typeof projectsData }).projects();
    let project = projects.find((entry) => entry.id === 1);
    const addedTask = project?.tasks.find((task) => task.title === taskData.title);

    expect(addedTask?.id).toBe(6);

    component.onTaskSaved({
      projectId: 1,
      taskId: 6,
      task: { ...taskData, title: 'Tâche modifiée', status: 'En cours' },
    });
    projects = (component as unknown as { projects: () => typeof projectsData }).projects();
    project = projects.find((entry) => entry.id === 1);

    expect(project?.tasks).toContainEqual({
      id: 6,
      ...taskData,
      title: 'Tâche modifiée',
      status: 'En cours',
    });
    expect(project?.tasks.filter((task) => task.id === 6)).toHaveLength(1);
  });
});
