import { Injectable, computed, inject, signal } from '@angular/core';
import { SessionStore } from '../../auth/services/session-store';
import { Product } from '../../products/models/product';
export interface CartLine { product: Product; quantity: number; }
/** Carrito temporal en memoria, aislado por identificador de usuario. */
@Injectable({providedIn:'root'})
export class CartStore {
  private readonly session = inject(SessionStore);
  private readonly state = signal<{userId:number;token:string|null;lines:CartLine[]} | null>(null);
  readonly lines = computed(() => {
    const state=this.state();
    return state && state.userId===this.session.user()?.userId && state.token===this.session.accessToken() ? state.lines : [];
  });
  readonly subtotal = computed(()=>this.lines().reduce((sum,line)=>sum+line.quantity*line.product.currentPrice,0));
  add(product:Product): boolean {
    const userId=this.session.user()?.userId;
    if(!userId || !product.active || product.availableStock<1) return false;
    const lines=this.lines(); const old=lines.find(l=>l.product.productId===product.productId);
    const quantity=(old?.quantity ?? 0)+1;
    if(quantity>product.availableStock) return false;
    this.state.set({userId,token:this.session.accessToken(),lines:old?lines.map(l=>l.product.productId===product.productId?{product,quantity}:l):[...lines,{product,quantity}]});
    return true;
  }
  setQuantity(id:number,quantity:number):void {
    const userId=this.session.user()?.userId; if(!userId) return;
    const lines=this.lines(); const line=lines.find(l=>l.product.productId===id);
    if(!line || !Number.isInteger(quantity) || quantity<1 || quantity>line.product.availableStock) return;
    this.state.set({userId,token:this.session.accessToken(),lines:lines.map(l=>l.product.productId===id?{...l,quantity}:l)});
  }
  remove(id:number):void {const userId=this.session.user()?.userId; if(userId) this.state.set({userId,token:this.session.accessToken(),lines:this.lines().filter(l=>l.product.productId!==id)});}
  clear():void {this.state.set(null);}
}
