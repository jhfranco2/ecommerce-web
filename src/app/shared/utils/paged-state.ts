import { DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, Subscription } from 'rxjs';
import { PageResponse } from '../../core/models/page-response';
import { getErrorMessage } from './error-message';

/** Estado paginado reutilizable. Cancela consultas anteriores al cambiar los criterios. */
export class PagedState<T> {
  private readonly destroyRef = inject(DestroyRef);
  private request?: Subscription;
  readonly items = signal<T[]>([]);
  readonly page = signal(0);
  readonly size = signal(20);
  readonly total = signal(0);
  readonly loading = signal(false);
  readonly error = signal('');

  load(query: (page: number, size: number) => Observable<PageResponse<T>>, page = 0): void {
    this.request?.unsubscribe();
    this.page.set(page);
    this.loading.set(true);
    this.error.set('');
    this.request = query(page, this.size()).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: response => {
        this.items.set(response.items);
        this.page.set(response.page);
        this.size.set(response.size);
        this.total.set(response.totalElements);
        this.loading.set(false);
      },
      error: error => {
        this.items.set([]);
        this.total.set(0);
        this.error.set(getErrorMessage(error));
        this.loading.set(false);
      }
    });
  }
}

/** Estado de una operación puntual, con prevención de envíos simultáneos. */
export class RequestState {
  private readonly destroyRef = inject(DestroyRef);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly success = signal('');

  run<T>(request: Observable<T>, onSuccess: (value: T) => void, message = ''): void {
    if (this.loading()) return;
    this.loading.set(true);
    this.error.set('');
    this.success.set('');
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: value => {
        this.loading.set(false);
        this.success.set(message);
        onSuccess(value);
      },
      error: error => {
        this.loading.set(false);
        this.error.set(getErrorMessage(error));
      }
    });
  }
}
