import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

/**
 * Configuración principal de navegación de la aplicación.
 *
 * Define los puntos de entrada de las funcionalidades y establece
 * las restricciones de acceso mediante guards.
 *
 * Las funcionalidades se cargan bajo demanda para reducir
 * el tamaño del código requerido durante la carga inicial.
 *
 * Las rutas no reconocidas son redirigidas al catálogo.
 */
export const routes: Routes = [

  /**
   * Funcionalidad pública de autenticación y registro.
   */
  {
    path: 'auth',
    loadChildren: () =>
      import('./features/auth/auth.routes')
        .then(m => m.AUTH_ROUTES)
  },

  /**
   * Catálogo disponible para usuarios autenticados.
   */
  {
    path: 'catalog',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/auth/pages/session-home/session-home')
        .then(m => m.SessionHome)
  },

  /**
   * Panel restringido a usuarios con rol administrativo.
   */
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./features/auth/pages/session-home/session-home')
        .then(m => m.SessionHome)
  },

  /**
   * Ruta predeterminada de la aplicación.
   */
  {
    path: '',
    redirectTo: 'catalog',
    pathMatch: 'full'
  },

  /**
   * Tratamiento de rutas no reconocidas.
   */
  {
    path: '**',
    redirectTo: 'catalog'
  }
];