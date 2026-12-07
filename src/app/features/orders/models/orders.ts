/** Contratos de datos correspondientes a la API de comercio electrónico. */
export interface ItemInput {
  productId: number;
  quantity: number;
}

export interface StandardOrderInput {
  orderType: 'STANDARD';
  items: ItemInput[];
}

export interface RandomOrderInput {
  orderType: 'RANDOM';
}

export interface OrderItem {
  orderItemId: number;
  productId: number;
  quantity: number;
  unitSalePrice: number;
}

export interface OrderSummary {
  orderId: number;
  userId: number;
  placedAt: string;
  orderType: 'STANDARD' | 'RANDOM';
  promotionWindowId: number | null;
  subtotal: number;
  appliedBaseDiscountPct: number;
  appliedFrequentDiscountPct: number;
  discountAmount: number;
  total: number;
}

export interface Order {
  orderId: number;
  userId: number;
  placedAt: string;
  orderType: 'STANDARD' | 'RANDOM';
  promotionWindowId: number | null;
  subtotal: number;
  appliedBaseDiscountPct: number;
  appliedFrequentDiscountPct: number;
  discountAmount: number;
  total: number;
  items: OrderItem[];
}

export type OrderInput = StandardOrderInput | RandomOrderInput;
