import { HttpErrorResponse } from '@angular/common/http';
import { describe, expect, it } from 'vitest';
import { getErrorMessage } from './error-message';

/** Verifica la traducción de excepciones a mensajes aptos para la interfaz. */
describe('getErrorMessage', () => {
  const fallback = 'Ocurrió un error inesperado. Intente nuevamente.';
  it('debe informar los errores de conexión', () => {
    expect(getErrorMessage(new HttpErrorResponse({ status: 0 })))
      .toBe('No fue posible establecer conexión con el servidor.');
  });
  it('debe utilizar el detalle proporcionado por la API', () => {
    expect(getErrorMessage(new HttpErrorResponse({ status: 400, error: { detail: 'Solicitud inválida' } })))
      .toBe('Solicitud inválida');
  });
  it('debe utilizar el mensaje predeterminado para excepciones no HTTP', () => {
    expect(getErrorMessage(new Error('Error interno'))).toBe(fallback);
  });
  it.each([null, {}, { detail: '   ' }, { detail: 123 }, 'Error interno'])('debe manejar detalles ausentes o inválidos: %j', error => {
    expect(getErrorMessage(new HttpErrorResponse({ status: 500, error }))).toBe(fallback);
  });
});
