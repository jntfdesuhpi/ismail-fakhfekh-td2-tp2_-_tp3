import { computed, Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly favoriteIds = signal<ReadonlySet<number>>(new Set());

  readonly count = computed(() => this.favoriteIds().size);

  isFavorite(projectId: number): boolean {
    return this.favoriteIds().has(projectId);
  }

  toggle(projectId: number): void {
    this.favoriteIds.update((ids) => {
      const updatedIds = new Set(ids);
      if (updatedIds.has(projectId)) {
        updatedIds.delete(projectId);
      } else {
        updatedIds.add(projectId);
      }

      return updatedIds;
    });
  }
}
