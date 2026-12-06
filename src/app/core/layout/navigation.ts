import { RoleName } from '../../features/auth/models/auth';

/** Opción de navegación interna de la aplicación. */
export interface NavigationItem {
  readonly label: string;
  readonly path: string;
  readonly exact?: boolean;
}

/** Opciones comunes para las cuentas autenticadas. */
const SHOP_ITEMS: readonly NavigationItem[] = [
  { label: 'Catálogo', path: '/catalog' },
  { label: 'Carrito', path: '/cart' },
  { label: 'Mis pedidos', path: '/orders' },
  { label: 'Mi perfil', path: '/profile' }
];

/** Opciones reservadas al rol administrativo. */
const ADMIN_ITEMS: readonly NavigationItem[] = [
  { label: 'Inicio', path: '/admin', exact: true },
  { label: 'Productos', path: '/admin/products' },
  { label: 'Inventario', path: '/admin/inventory' },
  { label: 'Usuarios', path: '/admin/users' },
  { label: 'Promociones', path: '/admin/promotions' },
  { label: 'Pedidos', path: '/admin/orders' },
  { label: 'Reportes', path: '/admin/reports' },
  { label: 'Auditoría', path: '/admin/audit' }
];

/**
 * Determina las opciones visibles según el rol de la sesión.
 * La visibilidad de enlaces no reemplaza los guards ni la autorización del servidor.
 * @param role Rol del usuario autenticado, o null si no existe sesión.
 * @returns Opciones administrativas y de compra disponibles.
 */
export function navigationFor(role: RoleName | null): {
  admin: readonly NavigationItem[];
  shop: readonly NavigationItem[];
} {
  if (role === null) {
    return { admin: [], shop: [] };
  }
  return { admin: role === 'ADMIN' ? ADMIN_ITEMS : [], shop: SHOP_ITEMS };
}
