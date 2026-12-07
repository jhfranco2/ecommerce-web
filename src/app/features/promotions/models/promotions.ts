/** Contratos de datos correspondientes a la API de comercio electrónico. */
export interface PromotionInput {
  name: string;
  startsAt: string;
  endsAt: string;
  standardDiscountPct: number;
  randomDiscountPct: number;
  frequentCustomerDiscountPct: number;
}

export interface Promotion {
  promotionWindowId: number;
  name: string;
  startsAt: string;
  endsAt: string;
  standardDiscountPct: number;
  randomDiscountPct: number;
  frequentCustomerDiscountPct: number;
}
