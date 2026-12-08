import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ProjectServiceTs } from '../../../../core/services/project.service';
import { ProjectFormData } from '../../models/project';
import { ProjectForm } from '../project-form/project-form';

@Component({
  imports: [ProjectForm, RouterLink],
  selector: 'app-project-edit',
  templateUrl: './project-edit.html',
})
export class ProjectEdit implements OnInit {
  protected readonly id = input.required<string>();
  protected readonly projectService = inject(ProjectServiceTs);
  protected readonly project = computed(() =>
    this.projectService.projects().find((item) => item.id === Number(this.id())),
  );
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
    const project = this.project();
    if (!project) {
      return;
    }

    this.projectService.updateProject(project.id, { ...project, ...projectData }).subscribe({
      next: (updatedProject) => {
        this.hasUnsavedChanges.set(false);
        void this.router.navigate(['/projects', updatedProject.id]);
      },
      error: (error: unknown) => console.error('Unable to update project:', error),
    });
  }

  cancel(): void {
    void this.router.navigate(['/projects', this.id()]);
  }

  onUnsavedChanges(isDirty: boolean): void {
    this.hasUnsavedChanges.set(isDirty);
  }
}
