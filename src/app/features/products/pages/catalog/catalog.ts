import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { PagedState } from '../../../../shared/utils/paged-state';
import { PageControls } from '../../../../shared/components/page-controls/page-controls';
import { Product, ProductFilters as SearchFilters } from '../../models/product';
import { ProductService } from '../../services/product-service';
import { ProductFilters } from '../../components/product-filters/product-filters';
import { CartStore } from '../../../orders/services/cart-store';

/** Pantalla de catalog. */
@Component({selector:'app-catalog',imports:[CommonModule, RouterLink, MatButtonModule, PageControls, ProductFilters],templateUrl:'./catalog.html',styleUrl:'../../../../shared/styles/commerce-pages.scss'})
export class Catalog {

  private readonly api=inject(ProductService);
  readonly cart=inject(CartStore);
  readonly data=new PagedState<Product>();
  readonly notice=signal('');
  private filters:SearchFilters={};
  constructor(){this.load();}
  search(filters:SearchFilters){this.filters=filters;this.load();}
  load(page=0){this.data.load((p,size)=>this.api.list({...this.filters,page:p,size}),page);}
  add(product:Product){this.notice.set(this.cart.add(product)?'Producto agregado al carrito.':'No hay más unidades disponibles.');}

}
