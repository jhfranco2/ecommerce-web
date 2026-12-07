import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Register } from './register';
import { AuthService } from '../../services/auth-service';
import { User } from '../../models/auth';

/**
 * Verifica las restricciones del registro, incluyendo el límite de BCrypt
 * en bytes UTF-8, y el tratamiento de los resultados del servicio.
 */
describe('Register', () => {
  let fixture: ComponentFixture<Register>;
  let component: Register;
  const auth = { register: vi.fn() };
  const payload = { name: 'Cliente de prueba', email: 'customer@example.test', password: 'test-password-123' };
  const user: User = {
    userId: 1, name: payload.name, email: payload.email, roleName: 'CUSTOMER',
    active: true, createdAt: '2026-12-01T10:00:00Z'
  };
  beforeEach(async () => {
    auth.register.mockReset();
    await TestBed.configureTestingModule({
      imports: [Register], providers: [provideRouter([]), { provide: AuthService, useValue: auth }]
    }).compileComponents();
    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });
  afterEach(() => vi.restoreAllMocks());

  it('debe renderizar el formulario sin permitir seleccionar el rol', () => {
    expect(fixture.nativeElement.querySelector('[formControlName=name]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('[formControlName=roleName]')).toBeNull();
  });
  it('debe impedir el registro sin campos obligatorios', () => {
    component.submit();
    expect(component.form.invalid).toBe(true);
    expect(auth.register).not.toHaveBeenCalled();
  });
  it('debe rechazar contraseñas inferiores a 12 caracteres', () => {
    component.form.setValue({ ...payload, password: '12345' });
    expect(component.form.controls.password.hasError('minlength')).toBe(true);
  });
  it('debe rechazar contraseñas superiores a 72 bytes UTF-8', () => {
    component.form.setValue({ ...payload, password: 'á'.repeat(37) });
    expect(component.form.controls.password.hasError('passwordByteLength')).toBe(true);
  });
  it('debe admitir el límite exacto de 72 bytes UTF-8', () => {
    component.form.setValue({ ...payload, password: 'á'.repeat(36) });
    expect(component.form.controls.password.valid).toBe(true);
  });
  it('debe rechazar nombres superiores a 150 caracteres', () => {
    component.form.setValue({ ...payload, name: 'a'.repeat(151) });
    expect(component.form.controls.name.hasError('maxlength')).toBe(true);
  });
  it('debe registrar al cliente y dirigirlo al login', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    auth.register.mockReturnValue(of(user));
    component.form.setValue(payload);
    component.submit();
    expect(auth.register).toHaveBeenCalledWith(payload);
    expect(navigate).toHaveBeenCalledWith('/auth/login');
    expect(component.loading()).toBe(false);
  });
  it('debe mostrar el error de correo duplicado', () => {
    auth.register.mockReturnValue(throwError(() => new HttpErrorResponse({
      status: 409, error: { detail: 'El correo electrónico ya está registrado.' }
    })));
    component.form.setValue(payload);
    component.submit();
    fixture.detectChanges();
    expect(component.errorMessage()).toBe('El correo electrónico ya está registrado.');
    expect(fixture.nativeElement.querySelector('[role=alert]').textContent).toContain('ya está registrado');
    expect(component.loading()).toBe(false);
  });
  it('debe impedir solicitudes simultáneas de registro', () => {
    const pending = new Subject<User>();
    auth.register.mockReturnValue(pending);
    component.form.setValue(payload);
    component.submit();
    fixture.detectChanges();
    expect(component.loading()).toBe(true);
    expect(fixture.nativeElement.querySelector('button[type=submit]').disabled).toBe(true);
    component.submit();
    expect(auth.register).toHaveBeenCalledTimes(1);
    pending.complete();
    expect(component.loading()).toBe(false);
  });
});
