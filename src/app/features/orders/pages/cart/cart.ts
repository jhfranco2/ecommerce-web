import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { RequestState } from '../../../../shared/utils/paged-state';
import { CartStore } from '../../services/cart-store';
import { OrderService } from '../../services/orders-service';
import { Order, OrderInput } from '../../models/orders';

/** Pantalla de cart. */
@Component({selector:'app-cart',imports:[CommonModule, FormsModule, RouterLink, MatButtonModule],templateUrl:'./cart.html',styleUrl:'../../../../shared/styles/commerce-pages.scss'})
export class Cart {

  readonly cart=inject(CartStore); private readonly api=inject(OrderService); readonly action=new RequestState(); readonly result=signal<Order|null>(null);
  buy(random=false){if(this.action.loading())return;const lines=this.cart.lines();if(!random&&!lines.length)return;
    if(!confirm(random?'¿Confirmar compra aleatoria? El servidor seleccionará los productos y calculará el total.':'¿Confirmar la compra? El servidor calculará el total y los descuentos vigentes.'))return;
    const body:OrderInput=random?{orderType:'RANDOM'}:{orderType:'STANDARD',items:lines.map(l=>({productId:l.product.productId,quantity:l.quantity}))};
    this.result.set(null);this.action.run(this.api.create(body),order=>{this.result.set(order);if(!random)this.cart.clear();},'Compra registrada correctamente.');}

}
