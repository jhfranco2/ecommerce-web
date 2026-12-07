import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { PageResponse } from '../../../core/models/page-response';
import { Inventory, Movement, MovementCreate } from '../models/inventory';
/** Operaciones HTTP de inventory; los permisos se validan en el servidor. */
@Injectable({providedIn:'root'})
export class InventoryService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  get(productId:number) { return this.http.get<Inventory>(`${this.base}/products/${productId}/inventory`); }
  list(productId:number,page=0,size=20) { return this.http.get<PageResponse<Movement>>(`${this.base}/products/${productId}/inventory/movements`,{params:{page,size}}); }
  create(productId:number,body:MovementCreate) { return this.http.post<Movement>(`${this.base}/products/${productId}/inventory/movements`,body); }
}
