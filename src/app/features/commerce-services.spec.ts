import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../environments/environment';
import { InventoryService } from './inventory/services/inventory-service';
import { OrderService } from './orders/services/orders-service';
import { PromotionService } from './promotions/services/promotions-service';
import { UserService } from './users/services/users-service';
import { ReportService } from './reports/services/reports-service';
import { AuditService } from './audit/services/audit-service';
import { Observable } from 'rxjs';

/** Comprueba las rutas, métodos y parámetros de los servicios de negocio. */
describe('Servicios de comercio electrónico',()=>{
  let http:HttpTestingController;
  const base=environment.apiUrl;
  beforeEach(()=>{TestBed.configureTestingModule({providers:[provideHttpClient(),provideHttpClientTesting()]});http=TestBed.inject(HttpTestingController);});
  afterEach(()=>http.verify());
  function check<T>(request:Observable<T>,method:string,path:string,body?:unknown,params?:Record<string,string>){
    request.subscribe();const req=http.expectOne(r=>r.url===base+path);expect(req.request.method).toBe(method);
    if(body!==undefined)expect(req.request.body).toEqual(body);
    if(params)for(const [k,v] of Object.entries(params))expect(req.request.params.get(k)).toBe(v);
    req.flush(method==='DELETE'?null:{});
  }
  it('debe consultar el inventario',()=>check(TestBed.inject(InventoryService).get(1),'GET','/products/1/inventory'));
  it('debe consultar los movimientos',()=>check(TestBed.inject(InventoryService).list(1,2,10),'GET','/products/1/inventory/movements',undefined,{page:'2',size:'10'}));
  it('debe registrar una entrada',()=>{const body={movementType:'RECEIPT' as const,quantityChange:10,reason:'Recepción'};check(TestBed.inject(InventoryService).create(1,body),'POST','/products/1/inventory/movements',body);});
  it('debe consultar órdenes paginadas',()=>check(TestBed.inject(OrderService).list(1,10),'GET','/orders',undefined,{page:'1',size:'10'}));
  it('debe consultar una orden',()=>check(TestBed.inject(OrderService).getById(4),'GET','/orders/4'));
  it('debe registrar una compra normal',()=>{const body={orderType:'STANDARD' as const,items:[{productId:1,quantity:2}]};check(TestBed.inject(OrderService).create(body),'POST','/orders',body);});
  it('debe registrar una compra aleatoria sin líneas',()=>{const body={orderType:'RANDOM' as const};check(TestBed.inject(OrderService).create(body),'POST','/orders',body);});
  const promotion={name:'Promoción',startsAt:'2026-12-06T00:00:00Z',endsAt:'2026-12-07T00:00:00Z',standardDiscountPct:10,randomDiscountPct:50,frequentCustomerDiscountPct:5};
  it('debe listar promociones',()=>check(TestBed.inject(PromotionService).list(),'GET','/promotion-windows'));
  it('debe consultar una promoción',()=>check(TestBed.inject(PromotionService).getById(1),'GET','/promotion-windows/1'));
  it('debe crear una promoción',()=>check(TestBed.inject(PromotionService).create(promotion),'POST','/promotion-windows',promotion));
  it('debe reemplazar una promoción',()=>check(TestBed.inject(PromotionService).update(1,promotion),'PUT','/promotion-windows/1',promotion));
  it('debe listar usuarios',()=>check(TestBed.inject(UserService).list(),'GET','/users'));
  it('debe consultar un usuario',()=>check(TestBed.inject(UserService).getById(2),'GET','/users/2'));
  it('debe modificar un usuario',()=>check(TestBed.inject(UserService).update(2,{active:true}),'PATCH','/users/2',{active:true}));
  it('debe desactivar un usuario',()=>check(TestBed.inject(UserService).deactivate(2),'DELETE','/users/2'));
  it('debe consultar productos activos',()=>check(TestBed.inject(ReportService).activeProducts(),'GET','/reports/active-products'));
  it('debe consultar los productos más vendidos',()=>check(TestBed.inject(ReportService).topSelling(),'GET','/reports/top-selling-products'));
  it('debe consultar compradores frecuentes',()=>check(TestBed.inject(ReportService).frequentCustomers(),'GET','/reports/frequent-customers'));
  it('debe enviar los filtros de auditoría',()=>check(TestBed.inject(AuditService).list({entityName:'PRODUCT',entityId:1,userId:2}),'GET','/audit-events',undefined,{entityName:'PRODUCT',entityId:'1',userId:'2',page:'0',size:'20'}));
  it('debe omitir filtros de auditoría no informados',()=>{TestBed.inject(AuditService).list({}).subscribe();const req=http.expectOne(r=>r.url===base+'/audit-events');expect(req.request.params.keys().sort()).toEqual(['page','size']);req.flush({});});
});
