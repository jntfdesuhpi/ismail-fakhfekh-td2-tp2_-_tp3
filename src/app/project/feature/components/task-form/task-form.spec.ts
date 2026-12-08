import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { UserService } from '../../../../core/services/user.service';
import { usersData } from '../../../../user/feature/data/users.data';
import { projectsData } from '../../data/projects.data';
import { TaskForm } from './task-form';

describe('TaskForm', () => {
  let component: TaskForm;
  let fixture: ComponentFixture<TaskForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskForm],
      providers: [{ provide: UserService, useValue: { getUsers: () => of(usersData) } }],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize empty fields and load assignees from UserService', () => {
    expect(component.taskForm.getRawValue()).toEqual({
      titre: '',
      description: '',
      priorite: '',
      status: '',
      dateDecheance: '',
      assignedUser: null,
    });
    expect(component.users().map((user) => user.name)).toContain('Amira Ben Salah');
    expect(component.taskForm.controls.assignedUser.valid).toBe(true);
  });

  it('should validate required fields and length limits and display touched errors', () => {
    component.taskForm.controls.titre.setValue('ab');
    component.taskForm.controls.titre.markAsTouched();
    component.taskForm.controls.description.setValue('x'.repeat(201));
    component.taskForm.controls.description.markAsTouched();
    component.taskForm.controls.dateDecheance.markAsTouched();
    fixture.detectChanges();

    expect(component.taskForm.controls.titre.hasError('minlength')).toBe(true);
    expect(component.taskForm.controls.description.hasError('maxlength')).toBe(true);
    expect(component.taskForm.controls.priorite.hasError('required')).toBe(true);
    expect(component.taskForm.controls.status.hasError('required')).toBe(true);
    expect(component.taskForm.controls.dateDecheance.hasError('required')).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('au moins 3 caractères');
    expect(fixture.nativeElement.textContent).toContain('ne peut pas dépasser 200 caractères');
    expect(fixture.nativeElement.textContent).toContain("La date d'échéance est obligatoire");
  });

  it('should patch the form when a task is supplied for editing', async () => {
    fixture.componentRef.setInput('task', projectsData[0].tasks[0]);
    await fixture.whenStable();

    expect(component.taskForm.getRawValue()).toEqual({
      titre: 'Maquettes de l’accueil',
      description:
        'Créer les maquettes haute fidélité de la page d’accueil pour validation par le client avant l’intégration.',
      priorite: 'Haute',
      status: 'Terminé',
      dateDecheance: '2026-09-10',
      assignedUser: 2,
    });
  });

  it('should keep values until the parent confirms success and then allow reset', () => {
    const submittedTasks: unknown[] = [];
    const consoleLog = vi.spyOn(console, 'log').mockImplementation(() => {});
    component.taskSaved.subscribe((task) => submittedTasks.push(task));
    component.taskForm.patchValue({
      titre: 'Préparer la présentation',
      priorite: 'Haute',
      status: 'En cours',
      dateDecheance: '2026-12-10',
      assignedUser: 1,
    });

    component.onSubmit();

    const submittedTask = {
      title: 'Préparer la présentation',
      description: '',
      priority: 'Haute',
      status: 'En cours',
      dueDate: '2026-12-10',
      assigneeId: 1,
    };
    expect(submittedTasks).toEqual([submittedTask]);
    expect(consoleLog).toHaveBeenCalledWith('Task form submitted:', submittedTask);
    expect(component.taskForm.controls.titre.value).toBe('Préparer la présentation');

    component.resetForm();
    expect(component.taskForm.getRawValue()).toEqual({
      titre: '',
      description: '',
      priorite: '',
      status: '',
      dateDecheance: '',
      assignedUser: null,
    });
  });
});
