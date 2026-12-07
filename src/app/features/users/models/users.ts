/** Contratos de datos correspondientes a la API de comercio electrónico. */
export interface UserPatch {
  name?: string;
  email?: string;
  roleName?: 'CUSTOMER' | 'ADMIN';
  active?: boolean;
}
