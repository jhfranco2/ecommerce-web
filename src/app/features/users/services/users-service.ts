import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { PageResponse } from '../../../core/models/page-response';
import { User } from '../../auth/models/auth';
import { UserPatch } from '../models/users';
/** Operaciones HTTP de users; los permisos se validan en el servidor. */
@Injectable({providedIn:'root'})
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  list(page=0,size=20) { return this.http.get<PageResponse<User>>(`${this.base}/users`,{params:{page,size}}); }
  getById(id:number) { return this.http.get<User>(`${this.base}/users/${id}`); }
  update(id:number,body:UserPatch) { return this.http.patch<User>(`${this.base}/users/${id}`,body); }
  deactivate(id:number) { return this.http.delete<void>(`${this.base}/users/${id}`); }
}
