import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';

import { AuthService } from '../../features/auth/services/auth-service';

/**
 * Guard funcional encargado de restringir el acceso a las
 * funcionalidades administrativas de la aplicación.
 *
 * Comprueba que exista una sesión autenticada y que el perfil
 * del usuario tenga asignado el rol ADMIN.
 *
 * Los usuarios no autenticados son redirigidos al inicio de sesión.
 * Los usuarios autenticados sin permisos administrativos son
 * redirigidos al catálogo de productos.
 *
 * La autorización definitiva de las operaciones administrativas
 * corresponde al servidor.
 *
 * @returns Observable que emite true cuando el usuario tiene
 * permisos administrativos o un UrlTree con la ruta alternativa.
 */
export const adminGuard: CanActivateFn = () => {

  const auth = inject(AuthService);
  const router = inject(Router);

  return auth.restoreSession().pipe(
    map(user => {

      if (!user) {
        return router.createUrlTree(['/auth/login']);
      }

      if (user.roleName !== 'ADMIN') {
        return router.createUrlTree(['/catalog']);
      }

      return true;
    })
  );
};