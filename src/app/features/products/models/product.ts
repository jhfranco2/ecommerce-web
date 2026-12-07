/**
 * Representación de un producto consultado desde la API.
 * Incluye las existencias actuales informadas por el servidor.
 */
export interface Product {
  productId: number;
  sku: string;
  name: string;
  description: string | null;
  currentPrice: number;
  active: boolean;
  availableStock: number;
}

/**
 * Datos requeridos para registrar un producto.
 * El servidor asigna el identificador, estado y existencias iniciales.
 */
export interface ProductCreate {
  sku: string;
  name: string;
  description?: string | null;
  currentPrice: number;
}

/**
 * Campos modificables de un producto existente.
 * Únicamente se envían los campos que se desean actualizar.
 */
export interface ProductPatch {
  sku?: string;
  name?: string;
  description?: string | null;
  currentPrice?: number;
  active?: boolean;
}

/**
 * Criterios de búsqueda y paginación de productos.
 */
export interface ProductFilters {
  sku?: string;
  name?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  includeInactive?: boolean;
  page?: number;
  size?: number;
}