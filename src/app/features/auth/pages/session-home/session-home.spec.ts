import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SessionHome } from './session-home';
import { SessionStore } from '../../services/session-store';
import { User } from '../../models/auth';

/**
 * Comprueba la presentación del perfil según el rol y el cierre local
 * de sesión mediante los servicios reales, sin solicitudes al backend.
 */
describe('SessionHome', () => {
  let session: SessionStore;
  const key = 'ecommerce.access-token';
  const user: User = {
    userId: 1, name: 'Usuario de prueba', email: 'user@example.test',
    roleName: 'ADMIN', active: true, createdAt: '2026-12-01T10:00:00Z'
  };
  beforeEach(async () => {
    sessionStorage.removeItem(key);
    await TestBed.configureTestingModule({
      imports: [SessionHome], providers: [provideHttpClient(), provideRouter([])]
    }).compileComponents();
    session = TestBed.inject(SessionStore);
    session.setToken('test-token');
  });
  afterEach(() => {
    sessionStorage.removeItem(key);
    vi.restoreAllMocks();
  });
  it.each([
    { roleName: 'ADMIN' as const, title: 'Panel administrativo' },
    { roleName: 'CUSTOMER' as const, title: 'Catálogo de productos' }
  ])('debe presentar el perfil correspondiente al rol $roleName', ({ roleName, title }) => {
    session.setUser({ ...user, roleName });
    const fixture = TestBed.createComponent(SessionHome);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(user.name);
    expect(fixture.nativeElement.textContent).toContain(title);
  });
  it('debe eliminar la sesión al pulsar cerrar sesión', () => {
    session.setUser(user);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(SessionHome);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button').click();
    expect(session.isAuthenticated()).toBe(false);
    expect(session.accessToken()).toBeNull();
    expect(sessionStorage.getItem(key)).toBeNull();
    expect(navigate).toHaveBeenCalledWith('/auth/login');
  });
});
