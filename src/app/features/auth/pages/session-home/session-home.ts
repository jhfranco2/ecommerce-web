import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { MatButtonModule } from '@angular/material/button';

import { SessionStore } from '../../services/session-store';
import { AuthService } from '../../services/auth-service';

/**
 * Página temporal de presentación del perfil autenticado.
 *
 * Permite comprobar la recuperación de la sesión, la información
 * del usuario y la disponibilidad del rol administrativo.
 *
 * Esta página será sustituida por las funcionalidades de catálogo
 * y administración cuando se integren sus respectivos layouts.
 */
@Component({
  selector: 'app-session-home',
  imports: [MatButtonModule],
  templateUrl: './session-home.html',
  styleUrl: './session-home.scss'
})
export class SessionHome {

  private readonly session = inject(SessionStore);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  /**
   * Perfil del usuario autenticado.
   */
  readonly user = this.session.user;

  /**
   * Indica si el usuario posee el rol administrativo.
   */
  readonly isAdmin = this.session.isAdmin;

  /**
   * Finaliza la sesión del usuario.
   *
   * Elimina las credenciales almacenadas mediante AuthService
   * y redirige hacia la pantalla de inicio de sesión.
   *
   * El cierre de sesión es local y no implica la revocación
   * inmediata del token en el servidor.
   */
  logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/auth/login');
  }
}