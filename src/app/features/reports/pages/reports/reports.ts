import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { PagedState, RequestState } from '../../../../shared/utils/paged-state';
import { PageControls } from '../../../../shared/components/page-controls/page-controls';
import { Product } from '../../../products/models/product';
import { ProductSales, CustomerFrequency } from '../../models/reports';
import { ReportService } from '../../services/reports-service';

/** Pantalla de reports. */
@Component({selector:'app-reports',imports:[CommonModule, MatButtonModule, PageControls],templateUrl:'./reports.html',styleUrl:'../../../../shared/styles/commerce-pages.scss'})
export class Reports {

  private readonly api=inject(ReportService); readonly data=new PagedState<Product>(); readonly salesRequest=new RequestState(); readonly customersRequest=new RequestState();
  readonly sales=signal<ProductSales[]>([]); readonly customers=signal<CustomerFrequency[]>([]);
  constructor(){this.refresh();}
  load(page=0){this.data.load((p,size)=>this.api.activeProducts(p,size),page);}
  refresh(){this.load();this.salesRequest.run(this.api.topSelling(),v=>this.sales.set(v));this.customersRequest.run(this.api.frequentCustomers(),v=>this.customers.set(v));}

}
