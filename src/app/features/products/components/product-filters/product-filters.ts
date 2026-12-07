import { Component, inject, input, output } from '@angular/core';

import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';

import { ProductFilters as ProductSearchFilters } from '../../models/product';

const MAX_PRICE = 999999999999.99;

/**
 * Valida que el precio mínimo no sea superior al precio máximo.
 */
function priceRangeValidator(
  control: AbstractControl
): ValidationErrors | null {

  const minPrice = control.get('minPrice')?.value;
  const maxPrice = control.get('maxPrice')?.value;

  if (minPrice == null || maxPrice == null) {
    return null;
  }

  return minPrice > maxPrice
    ? { invalidPriceRange: true }
    : null;
}

/**
 * Formulario reutilizable de búsqueda multicriterio de productos.
 *
 * Permite configurar los criterios de consulta y comunica
 * los filtros seleccionados al componente consumidor.
 */
@Component({
  selector: 'app-product-filters',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatButtonModule
  ],
  templateUrl: './product-filters.html',
  styleUrl: './product-filters.scss'
})
export class ProductFilters {

  private readonly fb = inject(FormBuilder);

  /** Habilita la búsqueda de productos inactivos. */
  readonly showInactiveFilter = input(false);

  /** Comunica los criterios de búsqueda seleccionados. */
  readonly filtersChange = output<ProductSearchFilters>();

  readonly form = this.fb.group({

    sku: this.fb.nonNullable.control('', [
      Validators.maxLength(64)
    ]),

    name: this.fb.nonNullable.control('', [
      Validators.maxLength(150)
    ]),

    minPrice: this.fb.control<number | null>(null, [
      Validators.min(0),
      Validators.max(MAX_PRICE),
      Validators.pattern(/^\d+(\.\d{1,2})?$/)
    ]),

    maxPrice: this.fb.control<number | null>(null, [
      Validators.min(0),
      Validators.max(MAX_PRICE),
      Validators.pattern(/^\d+(\.\d{1,2})?$/)
    ]),

    inStock: this.fb.nonNullable.control(false),

    includeInactive: this.fb.nonNullable.control(false)

  }, {
    validators: priceRangeValidator
  });

  /**
   * Valida y comunica los filtros diligenciados.
   */
  applyFilters(): void {

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const values = this.form.getRawValue();

    const filters: ProductSearchFilters = {};

    if (values.sku.trim()) {
      filters.sku = values.sku.trim();
    }

    if (values.name.trim()) {
      filters.name = values.name.trim();
    }

    if (values.minPrice !== null) {
      filters.minPrice = values.minPrice;
    }

    if (values.maxPrice !== null) {
      filters.maxPrice = values.maxPrice;
    }

    if (values.inStock) {
      filters.inStock = true;
    }

    if (this.showInactiveFilter() && values.includeInactive) {
      filters.includeInactive = true;
    }

    this.filtersChange.emit(filters);
  }

  /**
   * Restablece los criterios de búsqueda.
   */
  clearFilters(): void {

    this.form.reset({
      sku: '',
      name: '',
      minPrice: null,
      maxPrice: null,
      inStock: false,
      includeInactive: false
    });

    this.filtersChange.emit({});
  }

}