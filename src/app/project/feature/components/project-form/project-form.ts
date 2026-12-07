import { Component, computed, effect, input, output } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Project, ProjectStatus } from '../../models/project';

@Component({
  imports: [FormsModule],
  selector: 'app-project-form',
  styleUrl: './project-form.css',
  templateUrl: './project-form.html',
})
export class ProjectForm {
  readonly project = input<Project | undefined>();
  readonly projectSaved = output<any>();
  readonly isEditing = computed(() => this.project() !== undefined);

  projectObj = {
    projectName: '',
    description: '',
    startDate: '',
    budget: 0,
    status: '' as ProjectStatus | '',
  }

  projectStatusOptions: ProjectStatus[] = ['En attente', 'En cours', 'Terminé'];

  constructor() {
    effect(() => {
      const project = this.project();
      this.projectObj = project
        ? {
            projectName: project.name,
            description: project.description,
            startDate: project.startDate,
            budget: project.budget,
            status: project.status,
          }
        : this.emptyProjectForm();
    });
  }

  onSubmit(form: NgForm): void {
    if (form.valid && this.projectObj.status) {
      this.projectSaved.emit({
        name: this.projectObj.projectName,
        description: this.projectObj.description,
        startDate: this.projectObj.startDate,
        budget: this.projectObj.budget,
        status: this.projectObj.status,
      });
    }
  }

  private emptyProjectForm() {
    return {
      projectName: '',
      description: '',
      startDate: '',
      budget: 0,
      status: '' as ProjectStatus | '',
    };
  }
}
