import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Login } from './login';
import { AuthService } from '../../services/auth-service';
import { User } from '../../models/auth';

/**
 * Comprueba el formulario de acceso, los estados de carga, los mensajes de
 * error y la redirección por rol. El servicio de autenticación se simula.
 */
describe('Login', () => {
  let fixture: ComponentFixture<Login>;
  let component: Login;
  const auth = { login: vi.fn() };
  const credentials = { email: 'customer@example.test', password: 'test-password-123' };
  const user: User = {
    userId: 1, name: 'Cliente', email: credentials.email, roleName: 'CUSTOMER',
    active: true, createdAt: '2026-12-01T10:00:00Z'
  };
  beforeEach(async () => {
    auth.login.mockReset();
    await TestBed.configureTestingModule({
      imports: [Login], providers: [provideRouter([]), { provide: AuthService, useValue: auth }]
    }).compileComponents();
    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });
  afterEach(() => vi.restoreAllMocks());

  it('debe renderizar los campos de autenticación', () => {
    expect(fixture.nativeElement.querySelector('input[type=email]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('input[type=password]')).not.toBeNull();
  });
  it('debe impedir el envío de un formulario vacío', () => {
    component.submit();
    expect(component.form.invalid).toBe(true);
    expect(component.form.controls.email.touched).toBe(true);
    expect(auth.login).not.toHaveBeenCalled();
  });
  it('debe rechazar un correo con formato incorrecto', () => {
    component.form.setValue({ ...credentials, email: 'incorrecto' });
    component.submit();
    expect(component.form.controls.email.hasError('email')).toBe(true);
    expect(auth.login).not.toHaveBeenCalled();
  });
  it.each([
    { roleName: 'ADMIN' as const, path: '/admin' },
    { roleName: 'CUSTOMER' as const, path: '/catalog' }
  ])('debe redirigir según el rol $roleName', ({ roleName, path }) => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    auth.login.mockReturnValue(of({ ...user, roleName }));
    component.form.setValue(credentials);
    component.submit();
    expect(auth.login).toHaveBeenCalledWith(credentials);
    expect(navigate).toHaveBeenCalledWith(path);
    expect(component.loading()).toBe(false);
  });
  it('debe presentar el mensaje de error devuelto por el servidor', () => {
    auth.login.mockReturnValue(throwError(() => new HttpErrorResponse({
      status: 401, error: { detail: 'Credenciales inválidas' }
    })));
    component.form.setValue(credentials);
    component.submit();
    fixture.detectChanges();
    expect(component.errorMessage()).toBe('Credenciales inválidas');
    expect(fixture.nativeElement.querySelector('[role=alert]').textContent).toContain('Credenciales inválidas');
    expect(component.loading()).toBe(false);
  });
  it('debe evitar envíos simultáneos y desactivar el botón durante la solicitud', () => {
    const pending = new Subject<User>();
    auth.login.mockReturnValue(pending);
    component.form.setValue(credentials);
    component.submit();
    fixture.detectChanges();
    expect(component.loading()).toBe(true);
    expect(fixture.nativeElement.querySelector('button[type=submit]').disabled).toBe(true);
    component.submit();
    expect(auth.login).toHaveBeenCalledTimes(1);
    pending.complete();
    expect(component.loading()).toBe(false);
  });
});
