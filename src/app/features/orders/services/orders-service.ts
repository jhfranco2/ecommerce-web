import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { PageResponse } from '../../../core/models/page-response';
import { Order, OrderInput, OrderSummary } from '../models/orders';
/** Operaciones HTTP de orders; los permisos se validan en el servidor. */
@Injectable({providedIn:'root'})
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  list(page=0,size=20) { return this.http.get<PageResponse<OrderSummary>>(`${this.base}/orders`,{params:{page,size}}); }
  getById(id:number) { return this.http.get<Order>(`${this.base}/orders/${id}`); }
  create(body:OrderInput) { return this.http.post<Order>(`${this.base}/orders`,body); }
}
