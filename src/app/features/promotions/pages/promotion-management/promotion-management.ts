import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { PagedState, RequestState } from '../../../../shared/utils/paged-state';
import { PageControls } from '../../../../shared/components/page-controls/page-controls';
import { Promotion, PromotionInput } from '../../models/promotions';
import { PromotionService } from '../../services/promotions-service';

/** Pantalla de promotion management. */
@Component({selector:'app-promotion-management',imports:[CommonModule, FormsModule, MatButtonModule, PageControls],templateUrl:'./promotion-management.html',styleUrl:'../../../../shared/styles/commerce-pages.scss'})
export class PromotionManagement {

  private readonly api=inject(PromotionService); readonly data=new PagedState<Promotion>(); readonly action=new RequestState(); readonly editing=signal(false); readonly id=signal<number|null>(null);
  draft:PromotionInput=this.empty();
  constructor(){this.load();}
  private empty():PromotionInput{return {name:'',startsAt:'',endsAt:'',standardDiscountPct:10,randomDiscountPct:50,frequentCustomerDiscountPct:5};}
  private local(iso:string):string{const date=new Date(iso);return new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16);}
  load(page=0){this.data.load((p,size)=>this.api.list(p,size),page);}
  create(){this.id.set(null);this.draft=this.empty();this.editing.set(true);}
  edit(id:number){this.action.run(this.api.getById(id),p=>{this.id.set(p.promotionWindowId);this.draft={name:p.name,startsAt:this.local(p.startsAt),endsAt:this.local(p.endsAt),standardDiscountPct:p.standardDiscountPct,randomDiscountPct:p.randomDiscountPct,frequentCustomerDiscountPct:p.frequentCustomerDiscountPct};this.editing.set(true);});}
  save(){const d=this.draft;const start=new Date(d.startsAt);const end=new Date(d.endsAt);const values=[d.standardDiscountPct,d.randomDiscountPct,d.frequentCustomerDiscountPct];
    if(!d.name.trim()||!Number.isFinite(start.getTime())||!Number.isFinite(end.getTime())||start>=end||values.some(v=>!Number.isFinite(v)||v<0||v>100||!/^\d+(\.\d{1,2})?$/.test(String(v)))||values[0]+values[2]>100||values[1]+values[2]>100){this.action.error.set('Verifique las fechas y los porcentajes de descuento.');return;}
    const body={...d,name:d.name.trim(),startsAt:start.toISOString(),endsAt:end.toISOString()};const id=this.id();this.action.run(id===null?this.api.create(body):this.api.update(id,body),()=>{this.editing.set(false);this.load(this.data.page());},'Promoción guardada.');}

}
