import { Routes } from '@angular/router';
import { authGuard } from '../guards/auth.guard';
import { adminGuard } from '../guards/admin.guard';

/** Rutas autenticadas. Las operaciones administrativas mantienen su guard. */
export const LAYOUT_ROUTES: Routes = [{
  path:'', loadComponent:()=>import('./app-shell/app-shell').then(m=>m.AppShell), children:[
    {path:'admin', canActivateChild:[adminGuard], children:[
      {path:'',pathMatch:'full',title:'Panel administrativo | Ecommerce',loadComponent:()=>import('../../features/reports/pages/dashboard/dashboard').then(m=>m.Dashboard)},
      {path:'products',title:'Productos | Ecommerce',loadComponent:()=>import('../../features/products/pages/product-management/product-management').then(m=>m.ProductManagement)},
      {path:'inventory',title:'Inventario | Ecommerce',loadComponent:()=>import('../../features/inventory/pages/inventory-management/inventory-management').then(m=>m.InventoryManagement)},
      {path:'users',title:'Usuarios | Ecommerce',loadComponent:()=>import('../../features/users/pages/user-management/user-management').then(m=>m.UserManagement)},
      {path:'promotions',title:'Promociones | Ecommerce',loadComponent:()=>import('../../features/promotions/pages/promotion-management/promotion-management').then(m=>m.PromotionManagement)},
      {path:'orders',title:'Pedidos | Ecommerce',loadComponent:()=>import('../../features/orders/pages/order-history/order-history').then(m=>m.OrderHistory)},
      {path:'reports',title:'Reportes | Ecommerce',loadComponent:()=>import('../../features/reports/pages/reports/reports').then(m=>m.Reports)},
      {path:'audit',title:'Auditoría | Ecommerce',loadComponent:()=>import('../../features/audit/pages/audit/audit').then(m=>m.Audit)}
    ]},
    {path:'',canActivateChild:[authGuard],children:[
      {path:'catalog',title:'Catálogo | Ecommerce',loadComponent:()=>import('../../features/products/pages/catalog/catalog').then(m=>m.Catalog)},
      {path:'catalog/:productId',title:'Detalle | Ecommerce',loadComponent:()=>import('../../features/products/pages/product-detail/product-detail').then(m=>m.ProductDetail)},
      {path:'cart',title:'Carrito | Ecommerce',loadComponent:()=>import('../../features/orders/pages/cart/cart').then(m=>m.Cart)},
      {path:'orders',title:'Pedidos | Ecommerce',loadComponent:()=>import('../../features/orders/pages/order-history/order-history').then(m=>m.OrderHistory)},
      {path:'profile',title:'Mi perfil | Ecommerce',loadComponent:()=>import('../../features/users/pages/profile/profile').then(m=>m.Profile)}
    ]}
  ]
}];
