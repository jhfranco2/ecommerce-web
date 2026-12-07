import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { PagedState, RequestState } from '../../../../shared/utils/paged-state';
import { PageControls } from '../../../../shared/components/page-controls/page-controls';
import { Product, ProductCreate, ProductFilters as SearchFilters } from '../../models/product';
import { ProductService } from '../../services/product-service';
import { ProductFilters } from '../../components/product-filters/product-filters';

/** Pantalla de product management. */
@Component({selector:'app-product-management',imports:[CommonModule, FormsModule, RouterLink, MatButtonModule, PageControls, ProductFilters],templateUrl:'./product-management.html',styleUrl:'../../../../shared/styles/commerce-pages.scss'})
export class ProductManagement {

  private readonly api=inject(ProductService);
  readonly data=new PagedState<Product>(); readonly action=new RequestState();
  readonly editing=signal(false); readonly selectedId=signal<number|null>(null);
  draft:ProductCreate & {active:boolean}={sku:'',name:'',description:'',currentPrice:0,active:true};
  private filters:SearchFilters={};
  constructor(){this.load();}
  search(filters:SearchFilters){this.filters=filters;this.load();}
  load(page=0){this.data.load((p,size)=>this.api.list({...this.filters,page:p,size}),page);}
  newProduct(){this.selectedId.set(null);this.draft={sku:'',name:'',description:'',currentPrice:0,active:true};this.editing.set(true);}
  edit(p:Product){this.selectedId.set(p.productId);this.draft={sku:p.sku,name:p.name,description:p.description,currentPrice:p.currentPrice,active:p.active};this.editing.set(true);}
  save(){
    const {active,...draft}=this.draft;
    const body={...draft,sku:draft.sku.trim(),name:draft.name.trim(),description:draft.description?.trim()||null};
    if(!body.sku||!body.name||!Number.isFinite(body.currentPrice)||body.currentPrice<0||body.currentPrice>999999999999.99||!/^\d+(\.\d{1,2})?$/.test(String(body.currentPrice))){this.action.error.set('Verifique los datos del producto.');return;}
    const id=this.selectedId();
    this.action.run(id===null?this.api.create(body):this.api.update(id,{...body,active}),()=>{this.editing.set(false);this.load(this.data.page());},'Producto guardado.');
  }
  deactivate(p:Product){if(confirm(`¿Desactivar ${p.name}?`))this.action.run(this.api.deactivate(p.productId),()=>this.load(this.data.page()),'Producto desactivado.');}
  reactivate(p:Product){this.action.run(this.api.update(p.productId,{active:true}),()=>this.load(this.data.page()),'Producto reactivado.');}

}
