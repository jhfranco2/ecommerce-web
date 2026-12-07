import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';

import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { ProductService } from './product-service';
import { Product, ProductCreate, ProductPatch } from '../models/product';
import { PageResponse } from '../../../core/models/page-response';
import { environment } from '../../../../environments/environment';

/**
 * Verifica las operaciones HTTP del servicio de productos,
 * incluyendo filtros, paginación y manejo de respuestas.
 */
describe('ProductService', () => {

  let service: ProductService;
  let httpMock: HttpTestingController;

  const apiUrl = `${environment.apiUrl}/products`;

  const product: Product = {
    productId: 1,
    sku: 'TEC-001',
    name: 'Teclado',
    description: 'Teclado mecánico',
    currentPrice: 100000,
    active: true,
    availableStock: 10
  };

  const page: PageResponse<Product> = {
    items: [product],
    page: 0,
    size: 20,
    totalElements: 1
  };

  beforeEach(() => {

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe consultar productos con la paginación predeterminada', () => {

    service.list().subscribe(response => {
      expect(response).toEqual(page);
    });

    const request = httpMock.expectOne(
      req => req.url === apiUrl
    );

    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('page')).toBe('0');
    expect(request.request.params.get('size')).toBe('20');

    request.flush(page);
  });

  it('debe enviar todos los filtros de búsqueda', () => {

    service.list({
      sku: 'TEC-001',
      name: 'Teclado',
      minPrice: 50000,
      maxPrice: 200000,
      inStock: true,
      includeInactive: true,
      page: 1,
      size: 10
    }).subscribe();

    const request = httpMock.expectOne(
      req => req.url === apiUrl
    );

    const params = request.request.params;

    expect(params.get('sku')).toBe('TEC-001');
    expect(params.get('name')).toBe('Teclado');
    expect(params.get('minPrice')).toBe('50000');
    expect(params.get('maxPrice')).toBe('200000');
    expect(params.get('inStock')).toBe('true');
    expect(params.get('includeInactive')).toBe('true');
    expect(params.get('page')).toBe('1');
    expect(params.get('size')).toBe('10');

    request.flush(page);
  });

  it('debe conservar los filtros con valores cero y falso', () => {

    service.list({
      minPrice: 0,
      maxPrice: 0,
      inStock: false,
      includeInactive: false
    }).subscribe();

    const request = httpMock.expectOne(
      req => req.url === apiUrl
    );

    expect(request.request.params.get('minPrice')).toBe('0');
    expect(request.request.params.get('maxPrice')).toBe('0');
    expect(request.request.params.get('inStock')).toBe('false');
    expect(request.request.params.get('includeInactive')).toBe('false');

    request.flush(page);
  });

  it('debe omitir filtros de texto vacíos', () => {

    service.list({
      sku: '   ',
      name: ''
    }).subscribe();

    const request = httpMock.expectOne(
      req => req.url === apiUrl
    );

    expect(request.request.params.has('sku')).toBe(false);
    expect(request.request.params.has('name')).toBe(false);

    request.flush(page);
  });

  it('debe consultar un producto por su identificador', () => {

    service.getById(1).subscribe(response => {
      expect(response).toEqual(product);
    });

    const request = httpMock.expectOne(`${apiUrl}/1`);

    expect(request.request.method).toBe('GET');

    request.flush(product);
  });

  it('debe registrar un producto nuevo', () => {

    const body: ProductCreate = {
      sku: 'TEC-001',
      name: 'Teclado',
      description: 'Teclado mecánico',
      currentPrice: 100000
    };

    const created: Product = {
      ...product,
      availableStock: 0
    };

    service.create(body).subscribe(response => {
      expect(response).toEqual(created);
    });

    const request = httpMock.expectOne(apiUrl);

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(body);

    request.flush(created, {
      status: 201,
      statusText: 'Created'
    });
  });

  it('debe actualizar parcialmente un producto', () => {

    const body: ProductPatch = {
      currentPrice: 120000
    };

    service.update(1, body).subscribe(response => {
      expect(response.currentPrice).toBe(120000);
    });

    const request = httpMock.expectOne(`${apiUrl}/1`);

    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual(body);

    request.flush({
      ...product,
      currentPrice: 120000
    });
  });

  it('debe permitir eliminar la descripción de un producto', () => {

    service.update(1, {
      description: null
    }).subscribe(response => {
      expect(response.description).toBeNull();
    });

    const request = httpMock.expectOne(`${apiUrl}/1`);

    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({
      description: null
    });

    request.flush({
      ...product,
      description: null
    });
  });

  it('debe desactivar un producto', () => {

    service.deactivate(1).subscribe();

    const request = httpMock.expectOne(`${apiUrl}/1`);

    expect(request.request.method).toBe('DELETE');

    request.flush(null, {
      status: 204,
      statusText: 'No Content'
    });
  });

  it('debe propagar el error cuando el SKU está duplicado', () => {

    let status: number | undefined;

    service.create({
      sku: 'TEC-001',
      name: 'Teclado',
      currentPrice: 100000
    }).subscribe({
      error: error => {
        status = error.status;
      }
    });

    const request = httpMock.expectOne(apiUrl);

    request.flush(
      { detail: 'El SKU ya se encuentra registrado.' },
      {
        status: 409,
        statusText: 'Conflict'
      }
    );

    expect(status).toBe(409);
  });

});