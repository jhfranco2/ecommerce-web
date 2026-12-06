import { HttpErrorResponse } from '@angular/common/http';
import { ApiError } from '../../core/models/api-error';

/**
 * Obtiene un mensaje de error comprensible para el usuario
 * a partir de una excepción.
 *
 * Cuando la excepción corresponde a una respuesta HTTP,
 * intenta recuperar el detalle proporcionado por la API REST.
 *
 * Los errores de conexión y las excepciones que no contienen
 * información descriptiva reciben un mensaje predeterminado.
 *
 * @param error Excepción generada durante una operación.
 * @returns Mensaje descriptivo apto para su presentación
 * en la interfaz de usuario.
 */
export function getErrorMessage(error: unknown): string {

  if (error instanceof HttpErrorResponse) {

    if (error.status === 0) {
      return 'No fue posible establecer conexión con el servidor.';
    }

    const body = error.error as ApiError | null;

    if (typeof body?.detail === 'string' && body.detail.trim()) {
      return body.detail;
    }
  }

  return 'Ocurrió un error inesperado. Intente nuevamente.';
}