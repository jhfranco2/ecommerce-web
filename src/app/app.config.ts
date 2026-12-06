import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners
} from '@angular/core';

import { provideRouter } from '@angular/router';

import {
  provideHttpClient,
  withInterceptors
} from '@angular/common/http';

import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';

/**
 * Configuración global de dependencias de la aplicación.
 *
 * Registra los proveedores utilizados transversalmente por
 * las funcionalidades del sistema.
 *
 * Incluye la infraestructura de navegación, el cliente HTTP
 * y el interceptor responsable de incorporar las credenciales
 * de autenticación a las solicitudes protegidas.
 */
export const appConfig: ApplicationConfig = {
  providers: [

    // Captura global de errores del navegador.
    provideBrowserGlobalErrorListeners(),

    // Configuración del sistema de navegación.
    provideRouter(routes),

    // Configuración del cliente HTTP y sus interceptores.
    provideHttpClient(
      withInterceptors([authInterceptor])
    )
  ]
};