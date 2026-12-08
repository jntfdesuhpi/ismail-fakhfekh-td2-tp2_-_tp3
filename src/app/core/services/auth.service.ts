import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly isAdmin = signal(false);

  toggleAdmin(): void {
    this.isAdmin.update((isAdmin) => !isAdmin);
  }
}
