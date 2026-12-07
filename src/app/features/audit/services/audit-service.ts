import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { PageResponse } from '../../../core/models/page-response';
import { AuditEvent } from '../models/audit';
/** Operaciones HTTP de audit; los permisos se validan en el servidor. */
@Injectable({providedIn:'root'})
export class AuditService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  list(filters:{entityName?:string;entityId?:number;userId?:number},page=0,size=20) {
    let params = new HttpParams().set('page',page).set('size',size);
    if(filters.entityName?.trim()) params=params.set('entityName',filters.entityName.trim());
    if(filters.entityId!==undefined) params=params.set('entityId',filters.entityId);
    if(filters.userId!==undefined) params=params.set('userId',filters.userId);
    return this.http.get<PageResponse<AuditEvent>>(`${this.base}/audit-events`,{params});
  }
}
