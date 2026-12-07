import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { RequestState } from '../../../../shared/utils/paged-state';
import { Product } from '../../models/product';
import { ProductService } from '../../services/product-service';
import { CartStore } from '../../../orders/services/cart-store';

/** Pantalla de product detail. */
@Component({selector:'app-product-detail',imports:[CommonModule, RouterLink, MatButtonModule],templateUrl:'./product-detail.html',styleUrl:'../../../../shared/styles/commerce-pages.scss'})
export class ProductDetail {

  private readonly api=inject(ProductService); private readonly route=inject(ActivatedRoute);
  readonly cart=inject(CartStore); readonly action=new RequestState();
  readonly product=signal<Product|null>(null); readonly notice=signal('');
  constructor(){const id=Number(this.route.snapshot.paramMap.get('productId'));this.action.run(this.api.getById(id),p=>this.product.set(p));}
  add(p:Product){this.notice.set(this.cart.add(p)?'Producto agregado al carrito.':'No hay más unidades disponibles.');}

}
