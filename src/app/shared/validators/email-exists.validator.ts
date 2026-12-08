import { AsyncValidatorFn } from '@angular/forms';
import { map, timer } from 'rxjs';

export function emailExistsValidator(existingEmails: () => ReadonlySet<string>): AsyncValidatorFn {
  return (control) =>
    timer(250).pipe(
      map(() => {
        const email = String(control.value ?? '')
          .trim()
          .toLowerCase();
        return email && existingEmails().has(email) ? { emailExists: true } : null;
      }),
    );
}
