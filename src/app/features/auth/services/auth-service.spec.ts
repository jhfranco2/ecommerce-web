import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthService } from './auth-service';
import { SessionStore } from './session-store';
import { User } from '../models/auth';
import { authInterceptor } from '../../../core/interceptors/auth.interceptor';

/**
 * Comprueba el contrato HTTP de autenticación y su interacción con la sesión.
 * El backend se sustituye por HttpTestingController; el interceptor real
 * permite verificar que el token del login se envía al recuperar el perfil.
 */
describe('AuthService', () => {
  let service: AuthService;
  let session: SessionStore;
  let http: HttpTestingController;
  const key = 'ecommerce.access-token';
  const user: User = {
    userId: 1, name: 'Cliente', email: 'customer@example.test',
    roleName: 'CUSTOMER', active: true, createdAt: '2026-12-01T10:00:00Z'
  };
  const credentials = { email: user.email, password: 'test-password-123' };
  const tokenResponse = { accessToken: 'test-token', tokenType: 'Bearer', expiresIn: 3600 };
  const unauthorized = { status: 401, statusText: 'Unauthorized' };

  beforeEach(() => {
    sessionStorage.removeItem(key);
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()]
    });
    service = TestBed.inject(AuthService);
    session = TestBed.inject(SessionStore);
    http = TestBed.inject(HttpTestingController);
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
  });
  afterEach(() => {
    http.verify();
    sessionStorage.removeItem(key);
    vi.restoreAllMocks();
  });

  it('debe autenticar y recuperar el perfil con el token recibido', async () => {
    const result = firstValueFrom(service.login(credentials));
    const login = http.expectOne('/api/v1/auth/login');
    expect(login.request.method).toBe('POST');
    expect(login.request.body).toEqual(credentials);
    expect(login.request.headers.has('Authorization')).toBe(false);
    login.flush(tokenResponse);
    expect(session.accessToken()).toBe('test-token');
    const profile = http.expectOne('/api/v1/users/me');
    expect(profile.request.method).toBe('GET');
    expect(profile.request.headers.get('Authorization')).toBe('Bearer test-token');
    profile.flush(user);
    expect(await result).toEqual(user);
    expect(session.isAuthenticated()).toBe(true);
  });
  it('debe limpiar la sesión y propagar credenciales inválidas', () => {
    session.setToken('old-token');
    session.setUser(user);
    const onError = vi.fn();
    service.login(credentials).subscribe({ error: onError });
    http.expectOne('/api/v1/auth/login').flush({ detail: 'Credenciales inválidas' }, unauthorized);
    expect(onError).toHaveBeenCalledOnce();
    expect(session.accessToken()).toBeNull();
    expect(session.user()).toBeNull();
    http.expectNone('/api/v1/users/me');
  });
  it('debe eliminar el token si falla la recuperación del perfil tras el login', () => {
    const onError = vi.fn();
    service.login(credentials).subscribe({ error: onError });
    http.expectOne('/api/v1/auth/login').flush(tokenResponse);
    http.expectOne('/api/v1/users/me').flush({}, unauthorized);
    expect(onError).toHaveBeenCalledOnce();
    expect(session.accessToken()).toBeNull();
    expect(session.user()).toBeNull();
  });
  it('debe registrar un cliente sin iniciar sesión', async () => {
    const payload = { name: user.name, ...credentials };
    const result = firstValueFrom(service.register(payload));
    const request = http.expectOne('/api/v1/auth/register');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(payload);
    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush(user, { status: 201, statusText: 'Created' });
    expect(await result).toEqual(user);
    expect(session.isAuthenticated()).toBe(false);
  });
  it('debe propagar el conflicto de un correo ya registrado', () => {
    const onError = vi.fn();
    service.register({ name: user.name, ...credentials }).subscribe({ error: onError });
    http.expectOne('/api/v1/auth/register').flush({}, { status: 409, statusText: 'Conflict' });
    expect(onError.mock.calls[0][0].status).toBe(409);
    expect(session.accessToken()).toBeNull();
  });
  it('debe retornar null sin consultar la API cuando no existe token', async () => {
    expect(await firstValueFrom(service.restoreSession())).toBeNull();
    http.expectNone('/api/v1/users/me');
  });
  it('debe recuperar el perfil de una sesión almacenada', async () => {
    session.setToken('stored-token');
    const result = firstValueFrom(service.restoreSession());
    const request = http.expectOne('/api/v1/users/me');
    expect(request.request.headers.get('Authorization')).toBe('Bearer stored-token');
    request.flush(user);
    expect(await result).toEqual(user);
    expect(session.user()).toEqual(user);
  });
  it('debe reutilizar el perfil disponible en memoria', async () => {
    session.setToken('stored-token');
    session.setUser(user);
    expect(await firstValueFrom(service.restoreSession())).toEqual(user);
    http.expectNone('/api/v1/users/me');
  });
  it('debe eliminar una sesión rechazada por el servidor', async () => {
    session.setToken('expired-token');
    const result = firstValueFrom(service.restoreSession());
    http.expectOne('/api/v1/users/me').flush({}, unauthorized);
    expect(await result).toBeNull();
    expect(session.accessToken()).toBeNull();
  });
  it('debe cerrar la sesión sin realizar solicitudes HTTP', () => {
    session.setToken('test-token');
    session.setUser(user);
    service.logout();
    expect(session.accessToken()).toBeNull();
    expect(session.user()).toBeNull();
  });
});
