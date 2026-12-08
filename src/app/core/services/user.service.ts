import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, map, tap, throwError } from 'rxjs';
import { User } from '../../user/feature/models/user';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/users';

  readonly id = Math.floor(Math.random() * 100);
  readonly users = signal<User[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  constructor() {
    console.log('From service: user id', this.id);
  }

  getUsers(): Observable<User[]> {
    this.loading.set(true);
    this.error.set(null);

    return this.http.get<User[]>(this.apiUrl).pipe(
      map((users) => users.map((user) => ({ ...user, id: Number(user.id) }))),
      tap((users) => this.users.set(users)),
      catchError((error: unknown) => {
        this.error.set(this.getErrorMessage(error));
        return throwError(() => error);
      }),
      finalize(() => this.loading.set(false)),
    );
  }

  getUserById(id: number): Observable<User | undefined> {
    return this.getUsers().pipe(map((users) => users.find((user) => user.id === id)));
  }

  getUserName(id?: number): string {
    if (!id) {
      return 'Non assignée';
    }

    const user = this.users().find((candidate) => candidate.id === id);
    return user ? user.name : 'Non assignée';
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      return error.message || `Erreur HTTP ${error.status}`;
    }

    return 'Une erreur inattendue est survenue.';
  }
}
