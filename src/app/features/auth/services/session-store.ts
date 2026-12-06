import { computed, Injectable, signal } from '@angular/core';
import { User } from '../models/auth';

/**
 * Administra el estado de la sesión autenticada.
 */
@Injectable({ providedIn: 'root' })
export class SessionStore {

  private readonly storageKey = 'ecommerce.access-token';

  private readonly tokenState = signal<string | null>(
    sessionStorage.getItem(this.storageKey)
  );

  private readonly userState = signal<User | null>(null);

  readonly accessToken = this.tokenState.asReadonly();
  readonly user = this.userState.asReadonly();

  readonly isAuthenticated = computed(() =>
    this.accessToken() !== null && this.user() !== null
  );

  readonly isAdmin = computed(() =>
    this.user()?.roleName === 'ADMIN'
  );

  /**
   * Almacena el token de una nueva sesión.
   */
  setToken(token: string): void {
    sessionStorage.setItem(this.storageKey, token);
    this.userState.set(null);
    this.tokenState.set(token);
  }

  /**
   * Actualiza el perfil autenticado.
   */
  setUser(user: User): void {
    this.userState.set(user);
  }

  /**
   * Elimina las credenciales y el estado de la sesión.
   */
  clear(): void {
    sessionStorage.removeItem(this.storageKey);
    this.tokenState.set(null);
    this.userState.set(null);
  }
}