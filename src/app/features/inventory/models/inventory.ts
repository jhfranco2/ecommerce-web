/** Contratos de datos correspondientes a la API de comercio electrónico. */
export interface Inventory {
  productId: number;
  availableStock: number;
}

export interface MovementCreate {
  movementType: 'RECEIPT' | 'ADJUSTMENT';
  quantityChange: number;
  reason: string;
}

export interface Movement {
  movementId: number;
  productId: number;
  orderItemId: number | null;
  userId: number | null;
  movementType: 'RECEIPT' | 'SALE' | 'ADJUSTMENT';
  quantityChange: number;
  reason: string | null;
  occurredAt: string;
}
