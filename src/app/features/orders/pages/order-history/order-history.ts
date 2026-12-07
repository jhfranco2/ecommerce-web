import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { PagedState, RequestState } from '../../../../shared/utils/paged-state';
import { PageControls } from '../../../../shared/components/page-controls/page-controls';
import { Order, OrderSummary } from '../../models/orders';
import { OrderService } from '../../services/orders-service';
import { SessionStore } from '../../../auth/services/session-store';

/** Pantalla de order history. */
@Component({selector:'app-order-history',imports:[CommonModule, MatButtonModule, PageControls],templateUrl:'./order-history.html',styleUrl:'../../../../shared/styles/commerce-pages.scss'})
export class OrderHistory {

  private readonly api=inject(OrderService); readonly session=inject(SessionStore); readonly data=new PagedState<OrderSummary>(); readonly action=new RequestState(); readonly selected=signal<Order|null>(null);
  constructor(){this.load();}
  load(page=0){this.data.load((p,size)=>this.api.list(p,size),page);}
  detail(id:number){this.selected.set(null);this.action.run(this.api.getById(id),order=>this.selected.set(order));}

}
