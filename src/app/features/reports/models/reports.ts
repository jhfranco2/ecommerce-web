/** Contratos de datos correspondientes a la API de comercio electrónico. */
export interface ProductSales {
  productId: number;
  sku: string;
  name: string;
  unitsSold: number;
}

export interface CustomerFrequency {
  userId: number;
  name: string;
  orderCount: number;
}
