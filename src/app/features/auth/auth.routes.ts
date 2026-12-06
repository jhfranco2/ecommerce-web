import { Routes } from '@angular/router';

/**
 * Configuración de rutas públicas de autenticación.
 *
 * Agrupa las páginas de inicio de sesión y registro de clientes.
 * Los componentes se cargan bajo demanda mediante Lazy Loading,
 * reduciendo el código requerido durante la carga inicial.
 *
 * La ruta predeterminada de esta funcionalidad corresponde
 * a la pantalla de inicio de sesión.
 */
export const AUTH_ROUTES: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login')
        .then(m => m.Login)
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./pages/register/register')
        .then(m => m.Register)
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  }
];