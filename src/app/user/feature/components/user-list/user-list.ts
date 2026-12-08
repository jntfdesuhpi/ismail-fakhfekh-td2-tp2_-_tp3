import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../../core/services/user.service';
import { ProjectServiceTs } from '../../../../core/services/project.service';
import { UserCard } from '../user-card/user-card';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { Project } from '../../../../project/feature/models/project';

@Component({
  imports: [FormsModule, UserCard, EmptyState],
  selector: 'app-user-list',
  templateUrl: './user-list.html',
  styleUrl: './user-list.css',
})
export class UserList implements OnInit {
  projects = input<Project[]>();

  protected readonly userService = inject(UserService);
  protected readonly projectService = inject(ProjectServiceTs);
  protected readonly users = this.userService.users;
  protected readonly searchTerm = signal('');
  protected readonly serviceProjects = this.projectService.projects;
  protected readonly projectServiceId = this.projectService.id;
  protected readonly userServiceId = this.userService.id;

  ngOnInit(): void {
    console.log('From user list: project service id', this.projectService.id);
    console.log('From user list: user service id', this.userService.id);
    if (this.users().length === 0) {
      this.userService.getUsers().subscribe({
        error: (error: unknown) => console.error('Unable to load users:', error),
      });
    }

    if (this.serviceProjects().length === 0) {
      this.projectService.getProjects().subscribe({
        error: (error: unknown) => console.error('Unable to load projects:', error),
      });
    }
  }

  protected readonly currentProjects = computed(() => {
    const fromInput = this.projects();
    return fromInput !== undefined ? fromInput : this.serviceProjects();
  });

  protected readonly filteredUsers = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    if (!term) {
      return this.users();
    }
    return this.users().filter(
      (user) =>
        user.name.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term) ||
        user.role.toLowerCase().includes(term),
    );
  });
}
