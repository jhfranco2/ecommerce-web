import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { CartStore } from './cart-store';
import { SessionStore } from '../../auth/services/session-store';
import { Product } from '../../products/models/product';

describe('CartStore',()=>{
  const product:Product={productId:1,sku:'TEC',name:'Teclado',description:null,currentPrice:100,active:true,availableStock:2};
  const user=signal<{userId:number}|null>(null);const token=signal<string|null>(null);let cart:CartStore;
  beforeEach(()=>{user.set({userId:1});token.set('token1');TestBed.configureTestingModule({providers:[{provide:SessionStore,useValue:{user,accessToken:token}}]});cart=TestBed.inject(CartStore);});
  it('debe acumular cantidades y calcular el subtotal',()=>{expect(cart.add(product)).toBe(true);expect(cart.add(product)).toBe(true);expect(cart.lines().length).toBe(1);expect(cart.subtotal()).toBe(200);});
  it('debe impedir superar el stock',()=>{cart.add(product);cart.add(product);expect(cart.add(product)).toBe(false);cart.setQuantity(1,3);expect(cart.lines()[0].quantity).toBe(2);});
  it('debe modificar y retirar una línea',()=>{cart.add(product);cart.setQuantity(1,2);expect(cart.subtotal()).toBe(200);cart.remove(1);expect(cart.lines()).toEqual([]);});
  it('debe aislar el carrito al cambiar de usuario o sesión',()=>{cart.add(product);user.set({userId:2});expect(cart.lines()).toEqual([]);user.set({userId:1});token.set('token2');expect(cart.lines()).toEqual([]);});
  it('debe rechazar productos inactivos o agotados',()=>{expect(cart.add({...product,active:false})).toBe(false);expect(cart.add({...product,availableStock:0})).toBe(false);});
  it('debe limpiar las líneas',()=>{cart.add(product);cart.clear();expect(cart.lines()).toEqual([]);});
});
