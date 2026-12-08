import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommentForm } from './comment-form';

describe('CommentForm', () => {
  let component: CommentForm;
  let fixture: ComponentFixture<CommentForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommentForm],
    }).compileComponents();

    fixture = TestBed.createComponent(CommentForm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should validate and emit a comment, then reset the form', async () => {
    const comments: unknown[] = [];
    component.commentAdded.subscribe((comment) => comments.push(comment));
    component.form.setValue({
      author: 'Amira',
      email: 'amira@example.com',
      content: 'Commentaire valide',
    });

    await vi.waitFor(() => expect(component.form.valid).toBe(true));
    component.onSubmit();

    expect(comments).toEqual([
      {
        author: 'Amira',
        email: 'amira@example.com',
        content: 'Commentaire valide',
      },
    ]);
    expect(component.form.getRawValue()).toEqual({ author: '', email: '', content: '' });
    expect(component.form.pristine).toBe(true);
  });

  it('should reject an email already used for a submitted comment', async () => {
    component.form.setValue({
      author: 'Amira',
      email: 'amira@example.com',
      content: 'Premier commentaire',
    });
    await vi.waitFor(() => expect(component.form.valid).toBe(true));
    component.onSubmit();

    component.form.setValue({
      author: 'Sarra',
      email: 'AMIRA@example.com',
      content: 'Un autre commentaire',
    });
    await vi.waitFor(() =>
      expect(component.form.controls.email.hasError('emailExists')).toBe(true),
    );
    expect(component.form.invalid).toBe(true);
  });
});
