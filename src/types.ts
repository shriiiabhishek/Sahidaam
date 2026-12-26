export type Language = 'en' | 'hi';

export type NavTab =
  | 'overview'
  | 'calculator'
  | 'deal-detective'
  | 'bill-checker'
  | 'weight-checker'
  | 'products';

export type MeasureUnit = 'kg' | 'g' | 'L' | 'ml' | 'pcs';

export type RateUnit = 'kg' | 'L' | 'pcs';

export type ProductCategory =
  | 'dairy'
  | 'grains'
  | 'pulses'
  | 'oil'
  | 'produce'
  | 'spices'
  | 'sweetener'
  | 'other';

export interface Product {
  id: string;
  name: string;
  nameHi: string;
  category: ProductCategory;
  unit: RateUnit;
  pricePerUnit: number;
  updatedAt: string;
}

export interface PriceHistoryEntry {
  id: string;
  productId: string;
  productName: string;
  oldPrice: number;
  newPrice: number;
  unit: RateUnit;
  changedAt: string;
}

export interface BillItem {
  id: string;
  billId: string;
  productId: string | null;
  productName: string;
  quantity: number;
  unit: MeasureUnit;
  rate: number;
  rateUnit: RateUnit;
  lineTotal: number;
}

export interface Bill {
  id: string;
  createdAt: string;
  customerNote: string;
  totalAmount: number;
  amountPaid: number;
  changeAmount: number;
  itemCount: number;
}

export interface BillWithItems extends Bill {
  items: BillItem[];
}
