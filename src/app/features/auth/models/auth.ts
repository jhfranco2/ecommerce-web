/**
 * Roles de usuario reconocidos por la API.
 */
export type RoleName = 'ADMIN' | 'CUSTOMER';

/**
 * Credenciales de autenticación.
 */
export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * Datos requeridos para registrar un cliente.
 */
export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

/**
 * Respuesta de autenticación emitida por la API.
 */
export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
}

/**
 * Información pública de una cuenta de usuario.
 */
export interface User {
  userId: number;
  name: string;
  email: string;
  roleName: RoleName;
  active: boolean;
  createdAt: string;
}