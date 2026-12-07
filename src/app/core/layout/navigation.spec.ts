import { describe, expect, it } from 'vitest';
import { navigationFor } from './navigation';

/** Verifica la selección de opciones de navegación por rol. */
describe('navigationFor', () => {
  it('no debe mostrar opciones sin sesión', () => {
    expect(navigationFor(null)).toEqual({ admin: [], shop: [] });
  });
  it('debe mostrar únicamente opciones de compra a un cliente', () => {
    const result = navigationFor('CUSTOMER');
    expect(result.admin).toEqual([]);
    expect(result.shop.map(item => item.path)).toEqual(['/catalog', '/cart', '/orders', '/profile']);
  });
  it('debe mostrar opciones administrativas y de compra al administrador', () => {
    const result = navigationFor('ADMIN');
    expect(result.admin.map(item => item.path)).toEqual([
      '/admin', '/admin/products', '/admin/inventory', '/admin/users',
      '/admin/promotions', '/admin/orders', '/admin/reports', '/admin/audit'
    ]);
    expect(result.shop).toHaveLength(4);
  });
});
