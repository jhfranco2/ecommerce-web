import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { PageResponse } from '../../../core/models/page-response';
import { Promotion, PromotionInput } from '../models/promotions';
/** Operaciones HTTP de promotions; los permisos se validan en el servidor. */
@Injectable({providedIn:'root'})
export class PromotionService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  list(page=0,size=20) { return this.http.get<PageResponse<Promotion>>(`${this.base}/promotion-windows`,{params:{page,size}}); }
  getById(id:number) { return this.http.get<Promotion>(`${this.base}/promotion-windows/${id}`); }
  create(body:PromotionInput) { return this.http.post<Promotion>(`${this.base}/promotion-windows`,body); }
  update(id:number,body:PromotionInput) { return this.http.put<Promotion>(`${this.base}/promotion-windows/${id}`,body); }
}
