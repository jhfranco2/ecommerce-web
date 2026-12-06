import { Route, Routes } from '@angular/router';
import { authGuard } from '../guards/auth.guard';
import { adminGuard } from '../guards/admin.guard';

/** Crea una ruta provisional que será sustituida por la funcionalidad real. */
function placeholder(path: string, heading: string, description: string): Route {
  return {
    path,
    title: `${heading} | Ecommerce`,
    data: { heading, description },
    loadComponent: () => import('./page-placeholder/page-placeholder').then(m => m.PagePlaceholder)
  };
}

/**
 * Rutas del contenedor autenticado.
 * Los grupos sin componente aplican los guards a todas sus rutas hijas,
 * incluso al navegar entre funcionalidades dentro del mismo contenedor.
 */
export const LAYOUT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./app-shell/app-shell').then(m => m.AppShell),
    children: [
      {
        path: 'admin',
        canActivateChild: [adminGuard],
        children: [
          placeholder('', 'Panel administrativo', 'Acceso a las funcionalidades de administración.'),
          placeholder('products', 'Productos', 'Creación, edición y desactivación de productos.'),
          placeholder('inventory', 'Inventario', 'Consulta de existencias y movimientos.'),
          placeholder('users', 'Usuarios', 'Administración de cuentas de usuario.'),
          placeholder('promotions', 'Promociones', 'Configuración de ventanas de descuento.'),
          placeholder('orders', 'Pedidos', 'Consulta administrativa de pedidos.'),
          placeholder('reports', 'Reportes', 'Indicadores de productos y compradores.'),
          placeholder('audit', 'Auditoría', 'Consulta de eventos registrados por el servidor.')
        ]
      },
      {
        path: '',
        canActivateChild: [authGuard],
        children: [
          placeholder('catalog', 'Catálogo', 'Consulta y búsqueda de productos.'),
          placeholder('cart', 'Carrito', 'Selección de productos y cantidades.'),
          placeholder('orders', 'Mis pedidos', 'Consulta de compras realizadas.'),
          placeholder('profile', 'Mi perfil', 'Consulta de la información de la cuenta.')
        ]
      }
    ]
  }
];
