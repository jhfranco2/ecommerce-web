import { ProductService } from '../../features/products/services/product-service';
import { inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BreakpointObserver } from '@angular/cdk/layout';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { routes } from '../../app.routes';
import { AuthService } from '../../features/auth/services/auth-service';
import { SessionStore } from '../../features/auth/services/session-store';
import { RoleName } from '../../features/auth/models/auth';

/**
 * Verifica la configuración real de rutas, incluidos los guards y la
 * carga de páginas dentro del contenedor. No requiere un servidor HTTP.
 */
describe('Rutas del layout', () => {
  let session: SessionStore;
  let router: Router;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [
      provideRouter(routes),
      { provide: ProductService, useValue: { list: () => of({items: [], page: 0, size: 20, totalElements: 0}) } },
      { provide: AuthService, useFactory: () => {
        const store = inject(SessionStore);
        return { restoreSession: () => of(store.user()), logout: () => store.clear() };
      } },
      { provide: BreakpointObserver, useValue: {
        observe: () => of({ matches: false, breakpoints: {} }), isMatched: () => false
      } }
    ] });
    session = TestBed.inject(SessionStore);
    router = TestBed.inject(Router);
  });

  afterEach(() => sessionStorage.clear());

  /** Prepara una sesión simulada con el rol requerido por el escenario. */
  function authenticate(roleName: RoleName): void {
    session.setToken('test-token');
    session.setUser({ userId: 1, name: 'Usuario', email: 'user@example.test',
      roleName, active: true, createdAt: '2026-12-01T10:00:00Z' });
  }

  it('debe redirigir al login al acceder al catálogo sin sesión', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/catalog');
    expect(router.url).toBe('/auth/login');
  });

  it('debe proteger una ruta administrativa hija sin sesión', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/admin/products');
    expect(router.url).toBe('/auth/login');
  });

  it('debe impedir el acceso directo de un cliente al panel', async () => {
    authenticate('CUSTOMER');
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/admin');
    expect(router.url).toBe('/catalog');
  });

  it('debe impedir el acceso de un cliente a una ruta administrativa hija', async () => {
    authenticate('CUSTOMER');
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/admin/audit');
    expect(router.url).toBe('/catalog');
  });

  it('debe permitir al administrador acceder al panel y sus rutas hijas', async () => {
    authenticate('ADMIN');
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/admin');
    expect(router.url).toBe('/admin');
    await harness.navigateByUrl('/admin/products');
    expect(router.url).toBe('/admin/products');
    expect(harness.routeNativeElement?.querySelector('main h1')?.textContent).toContain('Productos');
  });

  it('debe permitir al cliente navegar entre las opciones de compra', async () => {
    authenticate('CUSTOMER');
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/catalog');
    await harness.navigateByUrl('/cart');
    expect(router.url).toBe('/cart');
    expect(harness.routeNativeElement?.querySelector('main h1')?.textContent).toContain('Carrito');
  });

  it('debe redirigir la ruta inicial al catálogo', async () => {
    authenticate('CUSTOMER');
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/');
    expect(router.url).toBe('/catalog');
  });

  it('debe redirigir rutas desconocidas al catálogo', async () => {
    authenticate('CUSTOMER');
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/ruta-inexistente');
    expect(router.url).toBe('/catalog');
  });

  it('debe volver a comprobar el rol al navegar entre rutas administrativas', async () => {
    authenticate('ADMIN');
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/admin/products');
    session.setUser({ ...session.user()!, roleName: 'CUSTOMER' });
    await harness.navigateByUrl('/admin/audit');
    expect(router.url).toBe('/catalog');
  });
});
