import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { provideRouter, Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AppShell } from './app-shell';
import { AuthService } from '../../../features/auth/services/auth-service';
import { SessionStore } from '../../../features/auth/services/session-store';
import { User } from '../../../features/auth/models/auth';

/**
 * Verifica la presentación de las opciones de navegación según el rol,
 * el comportamiento responsive del menú y el cierre de sesión.
 */
describe('AppShell', () => {

  let fixture: ComponentFixture<AppShell>;
  let component: AppShell;
  let session: SessionStore;
  let viewport: BehaviorSubject<BreakpointState>;

  const auth = {
    logout: vi.fn()
  };

  const customer: User = {
    userId: 1,
    name: 'Cliente de prueba',
    email: 'customer@example.test',
    roleName: 'CUSTOMER',
    active: true,
    createdAt: '2026-12-01T10:00:00Z'
  };

  beforeEach(async () => {

    sessionStorage.clear();
    auth.logout.mockReset();

    // Simula inicialmente una pantalla de escritorio.
    viewport = new BehaviorSubject<BreakpointState>({
      matches: false,
      breakpoints: {}
    });

    await TestBed.configureTestingModule({
      imports: [AppShell],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: auth
        },
        {
          provide: BreakpointObserver,
          useValue: {
            observe: () => viewport.asObservable(),
            isMatched: () => viewport.value.matches
          }
        }
      ]
    }).compileComponents();

    session = TestBed.inject(SessionStore);

    // Inicializa una sesión autenticada para los escenarios de prueba.
    session.setToken('test-token');
    session.setUser(customer);

    auth.logout.mockImplementation(() => session.clear());

    fixture = TestBed.createComponent(AppShell);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  afterEach(() => {
    sessionStorage.clear();
    vi.restoreAllMocks();
  });

  it('debe mostrar el nombre y la navegación horizontal del cliente', () => {

    const element: HTMLElement = fixture.nativeElement;

    expect(element.textContent)
      .toContain(customer.name);

    expect(element.querySelector('.desktop-navigation')?.textContent)
      .toContain('Catálogo');

    expect(element.querySelector('a[href="/admin/products"]'))
      .toBeNull();

    expect(component.drawerOpened())
      .toBe(false);
  });

  it('debe actualizar la navegación al cambiar el rol', () => {

    session.setUser({
      ...customer,
      roleName: 'ADMIN'
    });

    fixture.detectChanges();

    expect(component.navigation().admin)
      .toHaveLength(8);

    expect(component.drawerOpened())
      .toBe(true);

    expect(fixture.nativeElement.querySelector('a[href="/admin/products"]'))
      .not.toBeNull();

    expect(fixture.nativeElement.querySelector('.desktop-navigation'))
      .toBeNull();
  });

  it('debe mantener cerrado el menú móvil inicialmente', () => {

    viewport.next({
      matches: true,
      breakpoints: {}
    });

    expect(component.isMobile())
      .toBe(true);

    expect(component.drawerOpened())
      .toBe(false);
  });

  it('debe abrir y cerrar el menú móvil', () => {

    viewport.next({
      matches: true,
      breakpoints: {}
    });

    component.toggleMobileMenu();

    expect(component.drawerOpened())
      .toBe(true);

    component.toggleMobileMenu();

    expect(component.drawerOpened())
      .toBe(false);
  });

  it('debe cerrar el menú móvil al seleccionar una opción', () => {

    viewport.next({
      matches: true,
      breakpoints: {}
    });

    component.toggleMobileMenu();
    component.closeMobileMenu();

    expect(component.drawerOpened())
      .toBe(false);
  });

  it('debe sincronizar el cierre externo del menú móvil', () => {

    viewport.next({
      matches: true,
      breakpoints: {}
    });

    component.toggleMobileMenu();
    component.onDrawerOpenedChange(false);

    expect(component.drawerOpened())
      .toBe(false);
  });

  it('no debe alterar la navegación de escritorio mediante el control móvil', () => {

    session.setUser({
      ...customer,
      roleName: 'ADMIN'
    });

    component.toggleMobileMenu();
    component.onDrawerOpenedChange(false);

    expect(component.drawerOpened())
      .toBe(true);
  });

  it('debe cerrar la sesión y redirigir al login', () => {

    const router = TestBed.inject(Router);

    const navigate = vi.spyOn(router, 'navigateByUrl')
      .mockResolvedValue(true);

    const element: HTMLElement = fixture.nativeElement;

    const button = Array.from(element.querySelectorAll('button'))
      .find(element => element.textContent?.includes('Cerrar sesión'));

    expect(button).toBeDefined();

    button!.click();

    expect(auth.logout)
      .toHaveBeenCalledOnce();

    expect(session.isAuthenticated())
      .toBe(false);

    expect(navigate)
      .toHaveBeenCalledWith('/auth/login');
  });

});