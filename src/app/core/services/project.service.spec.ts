import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProjectServiceTs } from './project.service';
import { projectsData } from '../../project/feature/data/projects.data';

describe('ProjectServiceTs', () => {
  let httpTesting: HttpTestingController;
  let service: ProjectServiceTs;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    httpTesting = TestBed.inject(HttpTestingController);
    service = TestBed.inject(ProjectServiceTs);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should fetch, normalize, and store a project by id', () => {
    let result: number | undefined;
    service.getProjectById(2).subscribe((project) => {
      result = project.id;
    });

    const request = httpTesting.expectOne('http://localhost:3000/projects/2');
    expect(request.request.method).toBe('GET');
    request.flush({ ...projectsData[1], id: '2' });

    expect(result).toBe(2);
    expect(service.projects().some((project) => project.id === 2)).toBe(true);
    expect(service.loading()).toBe(false);
  });
});
