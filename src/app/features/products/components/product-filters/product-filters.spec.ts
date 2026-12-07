import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ProductFilters } from './product-filters';

/**
 * Verifica la validación y emisión de los criterios
 * de búsqueda de productos.
 */
describe('ProductFilters', () => {

  let fixture: ComponentFixture<ProductFilters>;
  let component: ProductFilters;

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      imports: [ProductFilters]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductFilters);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('debe crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('debe emitir los filtros diligenciados', () => {

    const emit = vi.spyOn(component.filtersChange, 'emit');

    component.form.patchValue({
      sku: ' TEC-001 ',
      name: ' Teclado ',
      minPrice: 50000,
      maxPrice: 200000,
      inStock: true
    });

    component.applyFilters();

    expect(emit).toHaveBeenCalledWith({
      sku: 'TEC-001',
      name: 'Teclado',
      minPrice: 50000,
      maxPrice: 200000,
      inStock: true
    });
  });

  it('debe emitir un objeto vacío cuando no existen filtros', () => {

    const emit = vi.spyOn(component.filtersChange, 'emit');

    component.applyFilters();

    expect(emit).toHaveBeenCalledWith({});
  });

  it('debe permitir utilizar cero como precio mínimo', () => {

    const emit = vi.spyOn(component.filtersChange, 'emit');

    component.form.patchValue({
      minPrice: 0
    });

    component.applyFilters();

    expect(emit).toHaveBeenCalledWith({
      minPrice: 0
    });
  });

  it('debe rechazar un rango de precios incorrecto', () => {

    const emit = vi.spyOn(component.filtersChange, 'emit');

    component.form.patchValue({
      minPrice: 200000,
      maxPrice: 100000
    });

    component.applyFilters();

    expect(component.form.hasError('invalidPriceRange'))
      .toBe(true);

    expect(component.form.touched).toBe(true);

    expect(emit).not.toHaveBeenCalled();
  });

  it('debe rechazar precios negativos', () => {

    component.form.patchValue({
      minPrice: -1000
    });

    expect(component.form.invalid).toBe(true);

    expect(component.form.controls.minPrice.hasError('min'))
      .toBe(true);
  });

  it('debe rechazar precios con más de dos decimales', () => {

    component.form.patchValue({
      maxPrice: 100.123
    });

    expect(component.form.controls.maxPrice.hasError('pattern'))
      .toBe(true);
  });

  it('debe rechazar precios superiores al límite permitido', () => {

    component.form.patchValue({
      maxPrice: 1000000000000
    });

    expect(component.form.controls.maxPrice.hasError('max'))
      .toBe(true);
  });

  it('debe rechazar un SKU superior a 64 caracteres', () => {

    component.form.patchValue({
      sku: 'A'.repeat(65)
    });

    expect(component.form.controls.sku.hasError('maxlength'))
      .toBe(true);
  });

  it('debe ocultar el filtro de productos inactivos por defecto', () => {

    const element: HTMLElement = fixture.nativeElement;

    expect(element.textContent)
      .not.toContain('Incluir productos inactivos');
  });

  it('debe mostrar y emitir el filtro de inactivos cuando está habilitado', () => {

    fixture.componentRef.setInput('showInactiveFilter', true);

    fixture.detectChanges();

    const emit = vi.spyOn(component.filtersChange, 'emit');

    component.form.patchValue({
      includeInactive: true
    });

    component.applyFilters();

    const element: HTMLElement = fixture.nativeElement;

    expect(element.textContent)
      .toContain('Incluir productos inactivos');

    expect(emit).toHaveBeenCalledWith({
      includeInactive: true
    });
  });

  it('no debe emitir el filtro de inactivos cuando está deshabilitado', () => {

    const emit = vi.spyOn(component.filtersChange, 'emit');

    component.form.patchValue({
      includeInactive: true
    });

    component.applyFilters();

    expect(emit).toHaveBeenCalledWith({});
  });

  it('debe restablecer el formulario y emitir filtros vacíos', () => {

    const emit = vi.spyOn(component.filtersChange, 'emit');

    component.form.patchValue({
      sku: 'TEC-001',
      name: 'Teclado',
      minPrice: 100000,
      maxPrice: 200000,
      inStock: true,
      includeInactive: true
    });

    component.clearFilters();

    expect(component.form.getRawValue()).toEqual({
      sku: '',
      name: '',
      minPrice: null,
      maxPrice: null,
      inStock: false,
      includeInactive: false
    });

    expect(emit).toHaveBeenCalledWith({});
  });

});