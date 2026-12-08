import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ProjectServiceTs } from '../../../../core/services/project.service';
import { ProjectFormData } from '../../models/project';
import { ProjectForm } from '../project-form/project-form';

@Component({
  imports: [ProjectForm, RouterLink],
  selector: 'app-project-create',
  templateUrl: './project-create.html',
})
export class ProjectCreate implements OnInit {
  protected readonly projectService = inject(ProjectServiceTs);
  readonly hasUnsavedChanges = signal(false);
  private readonly router = inject(Router);

  ngOnInit(): void {
    if (this.projectService.projects().length === 0) {
      this.projectService.getProjects().subscribe({
        error: (error: unknown) => console.error('Unable to load projects:', error),
      });
    }
  }

  onProjectSaved(projectData: ProjectFormData): void {
    const project = {
      ...projectData,
      id: Math.max(0, ...this.projectService.projects().map((item) => item.id)) + 1,
      tasks: [],
    };

    this.projectService.addProject(project).subscribe({
      next: (createdProject) => {
        this.hasUnsavedChanges.set(false);
        void this.router.navigate(['/projects', createdProject.id]);
      },
      error: (error: unknown) => console.error('Unable to create project:', error),
    });
  }

  cancel(): void {
    void this.router.navigate(['/projects']);
  }

  onUnsavedChanges(isDirty: boolean): void {
    this.hasUnsavedChanges.set(isDirty);
  }
}
