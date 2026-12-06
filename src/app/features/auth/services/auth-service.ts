import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import {
  catchError,
  Observable,
  of,
  switchMap,
  tap,
  throwError
} from 'rxjs';

import { environment } from '../../../../environments/environment';

import {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  User
} from '../models/auth';

import { SessionStore } from './session-store';

/**
 * Servicio responsable de gestionar las operaciones de autenticación,
 * registro de usuarios y recuperación de sesiones.
 *
 * Centraliza la comunicación con los endpoints de autenticación
 * de la API REST y delega el almacenamiento del estado de sesión
 * al componente SessionStore.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly http = inject(HttpClient);
  private readonly session = inject(SessionStore);

  private readonly apiUrl = environment.apiUrl;

  /**
   * Autentica las credenciales y recupera el perfil del usuario.
   *
   * El token recibido se almacena antes de consultar el perfil,
   * permitiendo que el interceptor autentique la segunda solicitud.
   *
   * Si alguna de las operaciones falla, se elimina la sesión.
   *
   * @param request Credenciales de autenticación.
   * @returns Observable con el perfil del usuario autenticado.
   */
  login(request: LoginRequest): Observable<User> {

    this.session.clear();

    return this.http.post<LoginResponse>(
      `${this.apiUrl}/auth/login`,
      request
    ).pipe(
      switchMap(response => {
        this.session.setToken(response.accessToken);

        return this.getCurrentUser();
      }),
      catchError(error => {
        this.session.clear();
        return throwError(() => error);
      })
    );
  }

  /**
   * Registra una nueva cuenta de cliente.
   *
   * La asignación del rol y la protección de la contraseña
   * son responsabilidad del servidor.
   *
   * @param request Datos requeridos para el registro.
   * @returns Observable con la información de la cuenta creada.
   */
  register(request: RegisterRequest): Observable<User> {

    return this.http.post<User>(
      `${this.apiUrl}/auth/register`,
      request
    );
  }

  /**
   * Consulta el perfil asociado al token de autenticación.
   *
   * Actualiza el estado de sesión con la información
   * proporcionada por el servidor.
   *
   * @returns Observable con el perfil del usuario.
   */
  getCurrentUser(): Observable<User> {

    return this.http.get<User>(
      `${this.apiUrl}/users/me`
    ).pipe(
      tap(user => this.session.setUser(user))
    );
  }

  /**
   * Recupera una sesión previamente almacenada.
   *
   * Reutiliza el perfil disponible en memoria cuando existe.
   * En caso contrario, consulta la API utilizando el token
   * almacenado en la sesión del navegador.
   *
   * Si no existe un token o la recuperación falla,
   * retorna null.
   *
   * @returns Observable con el perfil recuperado o null.
   */
  restoreSession(): Observable<User | null> {

    if (!this.session.accessToken()) {
      return of(null);
    }

    const currentUser = this.session.user();

    if (currentUser) {
      return of(currentUser);
    }

    return this.getCurrentUser().pipe(
      catchError(() => {
        this.session.clear();
        return of(null);
      })
    );
  }

  /**
   * Finaliza la sesión local del usuario.
   *
   * Elimina el token almacenado y el perfil en memoria.
   * Esta operación no revoca el token emitido por el servidor.
   */
  logout(): void {
    this.session.clear();
  }
}