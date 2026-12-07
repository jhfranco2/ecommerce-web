import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { PageResponse } from '../../../core/models/page-response';
import { Product } from '../../products/models/product';
import { ProductSales, CustomerFrequency } from '../models/reports';
/** Operaciones HTTP de reports; los permisos se validan en el servidor. */
@Injectable({providedIn:'root'})
export class ReportService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  activeProducts(page=0,size=20) { return this.http.get<PageResponse<Product>>(`${this.base}/reports/active-products`,{params:{page,size}}); }
  topSelling() { return this.http.get<ProductSales[]>(`${this.base}/reports/top-selling-products`); }
  frequentCustomers() { return this.http.get<CustomerFrequency[]>(`${this.base}/reports/frequent-customers`); }
}
