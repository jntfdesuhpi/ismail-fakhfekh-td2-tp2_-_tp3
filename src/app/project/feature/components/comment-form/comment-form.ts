import { Component, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProjectComment } from '../../models/comment';
import { ShowErrorDirective } from '../../../../shared/directives/show-error.directive';
import { emailExistsValidator } from '../../../../shared/validators/email-exists.validator';

@Component({
  imports: [ReactiveFormsModule, ShowErrorDirective],
  selector: 'app-comment-form',
  templateUrl: './comment-form.html',
})
export class CommentForm {
  private readonly formBuilder = inject(FormBuilder);
  private readonly existingEmails = signal<ReadonlySet<string>>(new Set());

  readonly projectId = input<number>();
  readonly commentAdded = output<ProjectComment>();
  readonly form = this.formBuilder.nonNullable.group({
    author: ['', Validators.required],
    email: this.formBuilder.nonNullable.control('', {
      validators: [Validators.required, Validators.email],
      asyncValidators: [emailExistsValidator(() => this.existingEmails())],
      updateOn: 'blur',
    }),
    content: ['', [Validators.required, Validators.minLength(10)]],
  });

  constructor() {
    effect(() => {
      if (this.projectId() !== undefined) {
        this.existingEmails.set(new Set());
        this.form.reset({ author: '', email: '', content: '' });
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid || this.form.pending) {
      this.form.markAllAsTouched();
      return;
    }

    const comment = this.form.getRawValue();
    const normalizedEmail = comment.email.trim().toLowerCase();
    this.existingEmails.update((emails) => new Set([...emails, normalizedEmail]));
    this.commentAdded.emit(comment);
    this.form.reset({ author: '', email: '', content: '' });
  }
}
