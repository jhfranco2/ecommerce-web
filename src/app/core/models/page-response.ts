/**
 * Representa una respuesta paginada de la API REST.
 *
 * @template T Tipo de elemento contenido en la página.
 */
export interface PageResponse<T> {
  items: T[];
  page: number;
  size: number;
  totalElements: number;
}