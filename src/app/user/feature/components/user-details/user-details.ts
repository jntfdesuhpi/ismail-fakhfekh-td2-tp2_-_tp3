import { Component, computed, inject, input, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserService } from '../../../../core/services/user.service';

@Component({
  imports: [RouterLink],
  selector: 'app-user-details',
  templateUrl: './user-details.html',
})
export class UserDetails implements OnInit {
  protected readonly id = input.required<string>();
  protected readonly userService = inject(UserService);
  protected readonly user = computed(() =>
    this.userService.users().find((item) => item.id === Number(this.id())),
  );

  ngOnInit(): void {
    if (this.userService.users().length === 0) {
      this.userService.getUsers().subscribe({
        error: (error: unknown) => console.error('Unable to load users:', error),
      });
    }
  }
}
