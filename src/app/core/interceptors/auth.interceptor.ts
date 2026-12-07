import {
  HttpErrorResponse,
  HttpInterceptorFn
} from '@angular/common/http';

import { inject } from '@angular/core';
import { Router } from '@angular/router';

import { catchError, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { SessionStore } from '../../features/auth/services/session-store';

/**
 * Interceptor funcional encargado de incorporar las credenciales
 * de autenticación a las solicitudes HTTP protegidas.
 *
 * Agrega el token JWT mediante la cabecera Authorization,
 * excluyendo los endpoints públicos de autenticación y las
 * solicitudes dirigidas a servicios externos.
 *
 * Cuando el servidor rechaza el token actual mediante una
 * respuesta HTTP 401, elimina la sesión y redirige al usuario
 * hacia la pantalla de inicio de sesión.
 *
 * @param request Solicitud HTTP original.
 * @param next Función que continúa la cadena de interceptores.
 * @returns Observable con los eventos de la solicitud HTTP.
 */
export const authInterceptor: HttpInterceptorFn = (request, next) => {

  const apiUrl = environment.apiUrl;

  const isApiRequest = request.url.startsWith(`${apiUrl}/`);

  const isPublicRequest =
    request.url === `${apiUrl}/auth/login` ||
    request.url === `${apiUrl}/auth/register`;

  if (!isApiRequest || isPublicRequest) {
    return next(request);
  }

  const session = inject(SessionStore);
  const router = inject(Router);

  const token = session.accessToken();

  if (!token) {
    return next(request);
  }

  const authenticatedRequest = request.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });

  return next(authenticatedRequest).pipe(
    catchError((error: HttpErrorResponse) => {

      // Evita eliminar una sesión nueva por una solicitud anterior.
      if (
        error.status === 401 &&
        session.accessToken() === token
      ) {
        session.clear();
        void router.navigateByUrl('/auth/login');
      }

      return throwError(() => error);
    })
  );
};