import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { signal } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ProjectServiceTs } from '../../../../core/services/project.service';
import { projectsData } from '../../data/projects.data';
import { ProjectForm } from './project-form';

describe('ProjectForm', () => {
  let component: ProjectForm;
  let fixture: ComponentFixture<ProjectForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectForm],
      providers: [
        {
          provide: ProjectServiceTs,
          useValue: { loading: signal(false), error: signal<string | null>(null) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectForm);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show an empty form in create mode', () => {
    expect(component.isEditing()).toBe(false);
    expect(fixture.nativeElement.querySelector('#projectName').value).toBe('');
    expect(fixture.nativeElement.textContent).toContain('Ajouter le projet');
  });

  it('should prefill the form in edit mode', async () => {
    fixture.componentRef.setInput('project', projectsData[0]);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('#projectName').value).toBe(projectsData[0].name);
    expect(fixture.nativeElement.querySelector('#budget').value).toBe('12000');
    expect(fixture.nativeElement.textContent).toContain('Modifier le projet');
  });

  it('should emit valid project data to the parent', async () => {
    component.projectObj = {
      projectName: 'New project',
      description: 'A valid project description',
      startDate: '2026-04-15',
      budget: 10,
      status: 'En cours',
    };
    fixture.detectChanges();
    await fixture.whenStable();

    const form = fixture.debugElement.query(By.directive(NgForm)).injector.get(NgForm);
    const savedProjects: unknown[] = [];
    component.projectSaved.subscribe((project) => savedProjects.push(project));

    expect(form.valid).toBe(true);
    component.onSubmit(form);

    expect(savedProjects).toEqual([
      {
        name: 'New project',
        description: 'A valid project description',
        startDate: '2026-04-15',
        budget: 10,
        status: 'En cours',
      },
    ]);
  });

  it('should report general and financial group validity independently', async () => {
    component.projectObj = {
      projectName: 'New project',
      description: 'A valid project description',
      startDate: '2026-04-15',
      budget: 0,
      status: 'En cours',
    };
    fixture.detectChanges();
    await fixture.whenStable();

    const form = fixture.debugElement.query(By.directive(NgForm)).injector.get(NgForm);
    expect(form.form.get('general')?.valid).toBe(true);
    expect(form.form.get('financial')?.valid).toBe(false);

    component.projectObj.projectName = '';
    component.projectObj.budget = 10;
    fixture.detectChanges();
    await fixture.whenStable();

    expect(form.form.get('general')?.valid).toBe(false);
    expect(form.form.get('financial')?.valid).toBe(true);
  });
});
