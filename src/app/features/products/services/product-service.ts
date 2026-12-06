import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { PageResponse } from '../../../core/models/page-response';

import {
  Product,
  ProductCreate,
  ProductPatch,
  ProductFilters
} from '../models/product';

/**
 * Gestiona las operaciones HTTP relacionadas con los productos.
 *
 * Centraliza la búsqueda, consulta, creación, actualización
 * y desactivación de productos.
 */
@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/products`;

  /**
   * Consulta productos utilizando filtros y paginación.
   *
   * @param filters Criterios opcionales de búsqueda.
   * @returns Página de productos que cumplen los criterios.
   */
  list(filters: ProductFilters = {}): Observable<PageResponse<Product>> {

    let params = new HttpParams()
      .set('page', filters.page ?? 0)
      .set('size', filters.size ?? 20);

    if (filters.sku?.trim()) {
      params = params.set('sku', filters.sku.trim());
    }

    if (filters.name?.trim()) {
      params = params.set('name', filters.name.trim());
    }

    if (filters.minPrice !== undefined) {
      params = params.set('minPrice', filters.minPrice);
    }

    if (filters.maxPrice !== undefined) {
      params = params.set('maxPrice', filters.maxPrice);
    }

    if (filters.inStock !== undefined) {
      params = params.set('inStock', filters.inStock);
    }

    if (filters.includeInactive !== undefined) {
      params = params.set('includeInactive', filters.includeInactive);
    }

    return this.http.get<PageResponse<Product>>(
      this.apiUrl,
      { params }
    );
  }

  /**
   * Consulta un producto por su identificador.
   */
  getById(productId: number): Observable<Product> {
    return this.http.get<Product>(
      `${this.apiUrl}/${productId}`
    );
  }

  /**
   * Registra un producto nuevo.
   */
  create(request: ProductCreate): Observable<Product> {
    return this.http.post<Product>(
      this.apiUrl,
      request
    );
  }

  /**
   * Actualiza parcialmente un producto existente.
   */
  update(
    productId: number,
    request: ProductPatch
  ): Observable<Product> {

    return this.http.patch<Product>(
      `${this.apiUrl}/${productId}`,
      request
    );
  }

  /**
   * Desactiva un producto conservando su información histórica.
   */
  deactivate(productId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${productId}`
    );
  }

}