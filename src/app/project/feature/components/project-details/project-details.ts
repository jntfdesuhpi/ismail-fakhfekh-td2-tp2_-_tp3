import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { TaskService } from '../../../../core/services/task.service';
import { UserService } from '../../../../core/services/user.service';
import { TaskList } from '../task-list/task-list';
import { User } from '../../../../user/feature/models/user';
import { TaskStatus } from '../../models/task';
import { Project } from '../../models/project';
import { ProjectComment } from '../../models/comment';
import { CommentForm } from '../comment-form/comment-form';

@Component({
  imports: [RouterLink, RouterOutlet, TaskList, CommentForm],
  selector: 'app-project-details',
  templateUrl: './project-details.html',
})
export class ProjectDetails implements OnInit {
  protected readonly id = input.required<string>();
  protected readonly project = input.required<Project>();
  protected readonly userService = inject(UserService);
  protected readonly taskService = inject(TaskService);
  protected readonly users = signal<User[]>([]);
  private readonly commentsByProject = signal(new Map<number, ProjectComment[]>());
  protected readonly comments = computed(
    () => this.commentsByProject().get(this.project().id) ?? [],
  );

  ngOnInit(): void {
    if (this.userService.users().length === 0) {
      this.userService.getUsers().subscribe({
        next: (users) => this.users.set(users),
        error: (error: unknown) => console.error('Unable to load users:', error),
      });
    } else {
      this.users.set(this.userService.users());
    }
  }

  onTaskStatusChange(event: { taskId: number; newStatus: TaskStatus }): void {
    const project = this.project();
    const task = project.tasks.find((candidate) => candidate.id === event.taskId);
    if (!task) {
      console.error(`Unable to find task ${event.taskId} in project ${this.id()}.`);
      return;
    }

    this.taskService.updateTask(task.id, { ...task, status: event.newStatus }).subscribe({
      error: (error: unknown) => console.error('Unable to update task status:', error),
    });
  }

  onCommentAdded(comment: ProjectComment): void {
    const projectId = this.project().id;
    this.commentsByProject.update((commentsByProject) => {
      const updatedComments = new Map(commentsByProject);
      updatedComments.set(projectId, [...(updatedComments.get(projectId) ?? []), comment]);
      return updatedComments;
    });
  }
}
