/**
 * Representa una infracción de validación.
 */
export interface FieldViolation {
  field: string;
  message: string;
}

/**
 * Representa una respuesta de error de la API REST.
 */
export interface ApiError {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance: string;
  code: string;
  violations?: FieldViolation[];
}