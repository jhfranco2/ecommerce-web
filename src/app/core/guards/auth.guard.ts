import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';

import { AuthService } from '../../features/auth/services/auth-service';

/**
 * Guard funcional encargado de proteger las rutas que requieren
 * una sesión autenticada.
 *
 * Recupera la sesión existente mediante el servicio de autenticación.
 * Si el perfil no se encuentra disponible en memoria, el servicio
 * intenta recuperarlo utilizando el token almacenado.
 *
 * En ausencia de una sesión válida, redirige al usuario hacia
 * la pantalla de inicio de sesión.
 *
 * Este mecanismo controla la navegación del cliente y no sustituye
 * las validaciones de seguridad realizadas por el servidor.
 *
 * @returns Observable que emite true cuando existe una sesión
 * autenticada o un UrlTree hacia la pantalla de inicio de sesión.
 */
export const authGuard: CanActivateFn = () => {

  const auth = inject(AuthService);
  const router = inject(Router);

  return auth.restoreSession().pipe(
    map(user =>
      user
        ? true
        : router.createUrlTree(['/auth/login'])
    )
  );
};