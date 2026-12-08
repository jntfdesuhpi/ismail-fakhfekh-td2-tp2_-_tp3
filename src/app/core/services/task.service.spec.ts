import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { projectsData } from '../../project/feature/data/projects.data';
import { Task } from '../../project/feature/models/task';
import { ProjectServiceTs } from './project.service';
import { TaskService } from './task.service';

describe('TaskService', () => {
  let service: TaskService;
  let projectService: ProjectServiceTs;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(TaskService);
    projectService = TestBed.inject(ProjectServiceTs);
    projectService.projects.set(projectsData);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should add a task by patching the containing project and update the shared signal', () => {
    const task: Task = {
      id: 0,
      title: 'Nouvelle tâche',
      description: 'Description',
      priority: 'Moyenne',
      status: 'En attente',
    };
    let savedTask: Task | undefined;

    service.addTask(4, task).subscribe((result) => (savedTask = result));

    const request = httpTesting.expectOne('http://localhost:3000/projects/4');
    expect(request.request.method).toBe('PATCH');
    const sentTasks = request.request.body.tasks as Task[];
    expect(sentTasks[sentTasks.length - 1]).toEqual({ ...task, id: 13 });
    request.flush({
      ...projectsData[3],
      id: '4',
      tasks: [{ ...task, id: '13' }],
    });

    expect(savedTask).toEqual({ ...task, id: 13 });
    expect(projectService.projects().find((project) => project.id === 4)?.tasks).toEqual([
      { ...task, id: 13 },
    ]);
    expect(service.loading()).toBe(false);
  });

  it('should update the matching nested task and preserve other projects', () => {
    const projectsBefore = projectService.projects();
    const taskToUpdate = projectsData[0].tasks[0];
    let savedTask: Task | undefined;

    service
      .updateTask(taskToUpdate.id, { ...taskToUpdate, title: 'Titre modifié' })
      .subscribe((result) => (savedTask = result));

    const request = httpTesting.expectOne('http://localhost:3000/projects/1');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body.tasks.find((task: Task) => task.id === taskToUpdate.id).title).toBe(
      'Titre modifié',
    );
    request.flush({
      ...projectsData[0],
      id: '1',
      tasks: projectsData[0].tasks.map((task) => ({
        ...task,
        id: String(task.id),
        title: task.id === taskToUpdate.id ? 'Titre modifié' : task.title,
      })),
    });

    expect(savedTask?.title).toBe('Titre modifié');
    expect(projectService.projects()[0].tasks[0].title).toBe('Titre modifié');
    expect(projectService.projects()[1]).toBe(projectsBefore[1]);
  });

  it('should preserve state and expose the error when the HTTP operation fails', () => {
    const projectsBefore = projectService.projects();
    let receivedError: unknown;

    service
      .updateTask(1, { ...projectsData[0].tasks[0], title: 'Titre modifié' })
      .subscribe({ error: (error: unknown) => (receivedError = error) });
    httpTesting
      .expectOne('http://localhost:3000/projects/1')
      .flush('Erreur serveur', { status: 500, statusText: 'Server Error' });

    expect(receivedError).toBeTruthy();
    expect(service.error()).toContain('500');
    expect(projectService.projects()).toBe(projectsBefore);
  });
});
