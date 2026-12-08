import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal, WritableSignal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { UserList } from './user-list';
import { UserService } from '../../../../core/services/user.service';
import { ProjectServiceTs } from '../../../../core/services/project.service';
import { of } from 'rxjs';
import { usersData } from '../../data/users.data';
import { projectsData } from '../../../../project/feature/data/projects.data';
import { Project } from '../../../../project/feature/models/project';

describe('UserList', () => {
  let component: UserList;
  let fixture: ComponentFixture<UserList>;
  let sharedProjects: WritableSignal<Project[]>;

  beforeEach(async () => {
    sharedProjects = signal<Project[]>(projectsData);
    await TestBed.configureTestingModule({
      imports: [UserList],
      providers: [
        provideRouter([]),
        {
          provide: UserService,
          useValue: {
            users: signal(usersData),
            loading: signal(false),
            error: signal<string | null>(null),
            id: 21,
            getUsers: () => of(usersData),
            getUserById: (id: number) => of(usersData.find((u) => u.id === id)),
          },
        },
        {
          provide: ProjectServiceTs,
          useValue: {
            projects: sharedProjects,
            loading: signal(false),
            error: signal<string | null>(null),
            id: 12,
            getProjects: () => of(projectsData),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UserList);
    component = fixture.componentInstance;
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the list of users from UserService', () => {
    const content = fixture.nativeElement.textContent;
    expect(content).toContain('Amira Ben Salah');
    expect(content).toContain('Mohamed Ali');
    expect(content).toContain('Sarra Trabelsi');
  });

  it('should filter users based on search term', async () => {
    const searchInput: HTMLInputElement = fixture.nativeElement.querySelector('#user-search');
    expect(searchInput).not.toBeNull();

    searchInput.value = 'Mohamed';
    searchInput.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    fixture.detectChanges();

    const content = fixture.nativeElement.textContent;
    expect(content).toContain('Mohamed Ali');
    expect(content).not.toContain('Amira Ben Salah');
    expect(content).not.toContain('Sarra Trabelsi');
  });

  it('should display EmptyState when no user matches search', async () => {
    const searchInput: HTMLInputElement = fixture.nativeElement.querySelector('#user-search');
    expect(searchInput).not.toBeNull();

    searchInput.value = 'InexistantXYZ';
    searchInput.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    fixture.detectChanges();

    const emptyState = fixture.nativeElement.querySelector('app-empty-state');
    expect(emptyState).not.toBeNull();
    expect(fixture.nativeElement.textContent).toContain('aucun element trouve');
  });

  it('should reflect project removals from the shared ProjectService state', () => {
    expect(fixture.nativeElement.textContent).toContain('Refonte du site web');

    sharedProjects.update((projects) => projects.filter((project) => project.id !== 1));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).not.toContain('Refonte du site web');
  });
});
