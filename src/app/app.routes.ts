import { Routes } from '@angular/router';

/**
 * Configuración principal de navegación de la aplicación.
 *
 * Separa las rutas públicas de las funcionalidades autenticadas
 * y permite la carga diferida de sus configuraciones.
 */
export const routes: Routes = [

  /**
   * Redirección predeterminada de la aplicación.
   */
  {
    path: '',
    redirectTo: 'catalog',
    pathMatch: 'full'
  },

  /**
   * Funcionalidades públicas de autenticación y registro.
   */
  {
    path: 'auth',
    loadChildren: () =>
      import('./features/auth/auth.routes')
        .then(m => m.AUTH_ROUTES)
  },

  /**
   * Contenedor de las funcionalidades autenticadas.
   */
  {
    path: '',
    loadChildren: () =>
      import('./core/layout/layout.routes')
        .then(m => m.LAYOUT_ROUTES)
  },

  /**
   * Redirección de rutas no reconocidas.
   */
  {
    path: '**',
    redirectTo: 'catalog'
  }

];