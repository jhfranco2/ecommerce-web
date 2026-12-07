import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SessionStore } from './session-store';
import { User } from '../models/auth';

/**
 * Verifica la persistencia temporal del token y el estado reactivo de sesión.
 * Cada escenario elimina el token de prueba para evitar dependencias entre casos.
 */
describe('SessionStore', () => {
  const key = 'ecommerce.access-token';
  const user: User = {
    userId: 1, name: 'Administrador', email: 'admin@example.test',
    roleName: 'ADMIN', active: true, createdAt: '2026-12-01T10:00:00Z'
  };
  beforeEach(() => {
    sessionStorage.removeItem(key);
    TestBed.configureTestingModule({});
  });
  afterEach(() => sessionStorage.removeItem(key));

  it('debe iniciar sin sesión autenticada', () => {
    const store = TestBed.inject(SessionStore);
    expect(store.accessToken()).toBeNull();
    expect(store.user()).toBeNull();
    expect(store.isAuthenticated()).toBe(false);
    expect(store.isAdmin()).toBe(false);
  });
  it('debe almacenar el token y reconocer al administrador', () => {
    const store = TestBed.inject(SessionStore);
    store.setToken('test-token');
    store.setUser(user);
    expect(sessionStorage.getItem(key)).toBe('test-token');
    expect(store.accessToken()).toBe('test-token');
    expect(store.user()).toEqual(user);
    expect(store.isAuthenticated()).toBe(true);
    expect(store.isAdmin()).toBe(true);
  });
  it('debe recuperar el token almacenado sin asumir un perfil', () => {
    sessionStorage.setItem(key, 'stored-token');
    const store = TestBed.inject(SessionStore);
    expect(store.accessToken()).toBe('stored-token');
    expect(store.user()).toBeNull();
    expect(store.isAuthenticated()).toBe(false);
  });
  it('debe identificar el rol de cliente', () => {
    const store = TestBed.inject(SessionStore);
    store.setToken('test-token');
    store.setUser({ ...user, roleName: 'CUSTOMER' });
    expect(store.isAuthenticated()).toBe(true);
    expect(store.isAdmin()).toBe(false);
  });
  it('debe eliminar el perfil anterior al sustituir el token', () => {
    const store = TestBed.inject(SessionStore);
    store.setToken('old-token');
    store.setUser(user);
    store.setToken('new-token');
    expect(store.user()).toBeNull();
    expect(store.isAuthenticated()).toBe(false);
    expect(sessionStorage.getItem(key)).toBe('new-token');
  });
  it('debe eliminar completamente la sesión local', () => {
    const store = TestBed.inject(SessionStore);
    store.setToken('test-token');
    store.setUser(user);
    store.clear();
    expect(store.accessToken()).toBeNull();
    expect(store.user()).toBeNull();
    expect(store.isAuthenticated()).toBe(false);
    expect(sessionStorage.getItem(key)).toBeNull();
  });
});
