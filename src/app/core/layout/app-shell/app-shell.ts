import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BreakpointObserver } from '@angular/cdk/layout';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { map } from 'rxjs';

import { AuthService } from '../../../features/auth/services/auth-service';
import { SessionStore } from '../../../features/auth/services/session-store';
import { navigationFor } from '../navigation';

/**
 * Contenedor de navegación de las funcionalidades autenticadas.
 *
 * Presenta las opciones correspondientes al perfil activo y mantiene
 * un outlet para las rutas hijas. En escritorio, los administradores
 * disponen de un menú lateral; los clientes utilizan navegación horizontal.
 * En pantallas pequeñas, ambos roles disponen de un menú desplegable.
 */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatToolbarModule,
    MatSidenavModule, MatButtonModule, MatListModule],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.scss'
})
export class AppShell {
  private readonly session = inject(SessionStore);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly breakpoints = inject(BreakpointObserver);
  private readonly mobileMenuOpen = signal(false);

  /** Perfil actualizado mediante el estado reactivo de sesión. */
  readonly user = this.session.user;
  readonly isAdmin = this.session.isAdmin;

  /** Convierte los cambios de tamaño de pantalla en un Signal. */
  readonly isMobile = toSignal(
    this.breakpoints.observe('(max-width: 767px)').pipe(map(result => result.matches)),
    { initialValue: this.breakpoints.isMatched('(max-width: 767px)') }
  );

  /** Recalcula las opciones cuando cambia el rol del usuario. */
  readonly navigation = computed(() => navigationFor(this.user()?.roleName ?? null));

  /** El menú es permanente para administradores en escritorio. */
  readonly drawerOpened = computed(() =>
    this.isMobile() ? this.mobileMenuOpen() : this.isAdmin()
  );

  /** Abre o cierra el menú únicamente en pantallas pequeñas. */
  toggleMobileMenu(): void {
    if (this.isMobile()) {
      this.mobileMenuOpen.update(open => !open);
    }
  }

  /** Cierra el menú móvil después de seleccionar una opción. */
  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  /** Sincroniza el cierre mediante Escape o pulsación fuera del menú. */
  onDrawerOpenedChange(open: boolean): void {
    if (this.isMobile()) {
      this.mobileMenuOpen.set(open);
    }
  }

  /** Elimina las credenciales locales y retorna a la pantalla pública. */
  logout(): void {
    this.closeMobileMenu();
    this.auth.logout();
    void this.router.navigateByUrl('/auth/login');
  }
}
