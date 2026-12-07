import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { PagedState, RequestState } from '../../../../shared/utils/paged-state';
import { PageControls } from '../../../../shared/components/page-controls/page-controls';
import { Inventory, Movement, MovementCreate } from '../../models/inventory';
import { InventoryService } from '../../services/inventory-service';
import { ProductService } from '../../../products/services/product-service';
import { Product } from '../../../products/models/product';

/** Pantalla de inventory management. */
@Component({selector:'app-inventory-management',imports:[CommonModule, FormsModule, MatButtonModule, PageControls],templateUrl:'./inventory-management.html',styleUrl:'../../../../shared/styles/commerce-pages.scss'})
export class InventoryManagement {

  private readonly api=inject(InventoryService); private readonly products=inject(ProductService); private readonly route=inject(ActivatedRoute);
  readonly catalog=new PagedState<Product>(); readonly data=new PagedState<Movement>();
  readonly action=new RequestState(); readonly balance=new RequestState(); readonly stock=signal<Inventory|null>(null);
  productId:number|null=null; name=''; selectedId=signal<number|null>(null);
  draft:MovementCreate={movementType:'RECEIPT',quantityChange:1,reason:''};
  constructor(){this.search();const id=Number(this.route.snapshot.queryParamMap.get('productId'));if(id>0)this.select(id);}
  search(page=0){this.catalog.load((p,size)=>this.products.list({name:this.name,includeInactive:true,page:p,size}),page);}
  select(id:number){if(!Number.isInteger(id)||id<1||this.balance.loading()||this.action.loading())return;this.productId=id;this.selectedId.set(id);this.stock.set(null);this.refresh();}
  refresh(){const id=this.selectedId();if(id===null)return;this.balance.run(this.api.get(id),s=>this.stock.set(s));this.load();}
  load(page=0){const id=this.selectedId();if(id!==null)this.data.load((p,size)=>this.api.list(id,p,size),page);}
  save(){const id=this.selectedId();const body={...this.draft,reason:this.draft.reason.trim()};if(id===null||!body.reason||!Number.isInteger(body.quantityChange)||body.quantityChange===0||(body.movementType==='RECEIPT'&&body.quantityChange<1)){this.action.error.set('Verifique la cantidad y el motivo del movimiento.');return;}
    this.action.run(this.api.create(id,body),()=>{this.draft={movementType:'RECEIPT',quantityChange:1,reason:''};this.refresh();this.search(this.catalog.page());},'Movimiento registrado.');}

}
