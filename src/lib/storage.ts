import type {
  Bill,
  BillItem,
  BillWithItems,
  Language,
  PriceHistoryEntry,
  Product,
  ProductCategory,
  RateUnit,
} from '../types';

const KEYS = {
  products: 'sahidaam_products_v1',
  priceHistory: 'sahidaam_price_history_v1',
  bills: 'sahidaam_bills_v1',
  billItems: 'sahidaam_bill_items_v1',
  language: 'sahidaam_lang_v1',
} as const;

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

const nowIso = () => new Date().toISOString();

export const DEFAULT_PRODUCTS: Product[] = [
  { id: 'prod_paneer', name: 'Paneer', nameHi: 'पनीर', category: 'dairy', unit: 'kg', pricePerUnit: 240, updatedAt: '2026-12-20T09:00:00.000Z' },
  { id: 'prod_khoya', name: 'Khoya', nameHi: 'खोया', category: 'dairy', unit: 'kg', pricePerUnit: 300, updatedAt: '2026-12-20T09:00:00.000Z' },
  { id: 'prod_rice', name: 'Basmati Rice', nameHi: 'बासमती चावल', category: 'grains', unit: 'kg', pricePerUnit: 120, updatedAt: '2026-12-21T10:30:00.000Z' },
  { id: 'prod_sugar', name: 'Sugar', nameHi: 'चीनी', category: 'sweetener', unit: 'kg', pricePerUnit: 50, updatedAt: '2026-12-22T08:15:00.000Z' },
  { id: 'prod_atta', name: 'Wheat Flour (Atta)', nameHi: 'गेहूं का आटा', category: 'grains', unit: 'kg', pricePerUnit: 42, updatedAt: '2026-12-22T11:00:00.000Z' },
  { id: 'prod_toor', name: 'Toor Dal', nameHi: 'तूर दाल', category: 'pulses', unit: 'kg', pricePerUnit: 150, updatedAt: '2026-12-23T09:45:00.000Z' },
  { id: 'prod_oil', name: 'Mustard Oil', nameHi: 'सरसों का तेल', category: 'oil', unit: 'L', pricePerUnit: 165, updatedAt: '2026-12-23T14:20:00.000Z' },
  { id: 'prod_milk', name: 'Full Cream Milk', nameHi: 'फुल क्रीम दूध', category: 'dairy', unit: 'L', pricePerUnit: 66, updatedAt: '2026-12-24T07:00:00.000Z' },
  { id: 'prod_potato', name: 'Potatoes', nameHi: 'आलू', category: 'produce', unit: 'kg', pricePerUnit: 30, updatedAt: '2026-12-25T08:00:00.000Z' },
  { id: 'prod_onion', name: 'Onions', nameHi: 'प्याज', category: 'produce', unit: 'kg', pricePerUnit: 40, updatedAt: '2026-12-25T08:00:00.000Z' },
];

const DEFAULT_PRICE_HISTORY: PriceHistoryEntry[] = [
  { id: 'ph_1', productId: 'prod_toor', productName: 'Toor Dal', oldPrice: 142, newPrice: 150, unit: 'kg', changedAt: '2026-12-23T09:45:00.000Z' },
  { id: 'ph_2', productId: 'prod_onion', productName: 'Onions', oldPrice: 35, newPrice: 40, unit: 'kg', changedAt: '2026-12-25T08:00:00.000Z' },
  { id: 'ph_3', productId: 'prod_oil', productName: 'Mustard Oil', oldPrice: 170, newPrice: 165, unit: 'L', changedAt: '2026-12-23T14:20:00.000Z' },
];

const DEFAULT_BILLS: Bill[] = [
  {
    id: 'bill_sample_1',
    createdAt: '2026-12-25T11:30:00.000Z',
    customerNote: 'Dairy Counter Sample',
    totalAmount: 105,
    amountPaid: 200,
    changeAmount: 95,
    itemCount: 2,
  },
];

const DEFAULT_BILL_ITEMS: BillItem[] = [
  {
    id: 'bi_sample_1',
    billId: 'bill_sample_1',
    productId: 'prod_paneer',
    productName: 'Paneer',
    quantity: 250,
    unit: 'g',
    rate: 240,
    rateUnit: 'kg',
    lineTotal: 60,
  },
  {
    id: 'bi_sample_2',
    billId: 'bill_sample_1',
    productId: 'prod_khoya',
    productName: 'Khoya',
    quantity: 150,
    unit: 'g',
    rate: 300,
    rateUnit: 'kg',
    lineTotal: 45,
  },
];

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function initializeStore(): void {
  if (!window.localStorage.getItem(KEYS.products)) {
    writeJson(KEYS.products, DEFAULT_PRODUCTS);
  }
  if (!window.localStorage.getItem(KEYS.priceHistory)) {
    writeJson(KEYS.priceHistory, DEFAULT_PRICE_HISTORY);
  }
  if (!window.localStorage.getItem(KEYS.bills)) {
    writeJson(KEYS.bills, DEFAULT_BILLS);
  }
  if (!window.localStorage.getItem(KEYS.billItems)) {
    writeJson(KEYS.billItems, DEFAULT_BILL_ITEMS);
  }
}

export function getSavedLanguage(): Language {
  const saved = window.localStorage.getItem(KEYS.language);
  return saved === 'hi' ? 'hi' : 'en';
}

export function saveLanguage(lang: Language): void {
  try {
    window.localStorage.setItem(KEYS.language, lang);
  } catch {
    // Ignore
  }
}

// --- Products CRUD ---
export function getProducts(): Product[] {
  initializeStore();
  return readJson<Product[]>(KEYS.products, DEFAULT_PRODUCTS);
}

export function addProduct(input: {
  name: string;
  nameHi: string;
  category: ProductCategory;
  unit: RateUnit;
  pricePerUnit: number;
}): Product[] {
  const products = getProducts();
  const created: Product = {
    id: makeId('prod'),
    name: input.name.trim(),
    nameHi: input.nameHi.trim(),
    category: input.category,
    unit: input.unit,
    pricePerUnit: Math.round(input.pricePerUnit * 100) / 100,
    updatedAt: nowIso(),
  };
  const updated = [created, ...products];
  writeJson(KEYS.products, updated);
  return updated;
}

export function updateProduct(
  id: string,
  input: {
    name: string;
    nameHi: string;
    category: ProductCategory;
    unit: RateUnit;
    pricePerUnit: number;
  }
): { products: Product[]; priceHistory: PriceHistoryEntry[] } {
  const products = getProducts();
  const history = getPriceHistory();
  const existing = products.find((p) => p.id === id);
  const nextPrice = Math.round(input.pricePerUnit * 100) / 100;

  let updatedHistory = history;
  if (existing && Math.abs(existing.pricePerUnit - nextPrice) >= 0.01) {
    const entry: PriceHistoryEntry = {
      id: makeId('ph'),
      productId: id,
      productName: input.name.trim(),
      oldPrice: existing.pricePerUnit,
      newPrice: nextPrice,
      unit: input.unit,
      changedAt: nowIso(),
    };
    updatedHistory = [entry, ...history].slice(0, 50);
    writeJson(KEYS.priceHistory, updatedHistory);
  }

  const updatedProducts = products.map((p) =>
    p.id === id
      ? {
          ...p,
          name: input.name.trim(),
          nameHi: input.nameHi.trim(),
          category: input.category,
          unit: input.unit,
          pricePerUnit: nextPrice,
          updatedAt: nowIso(),
        }
      : p
  );
  writeJson(KEYS.products, updatedProducts);
  return { products: updatedProducts, priceHistory: updatedHistory };
}

export function deleteProduct(id: string): Product[] {
  const products = getProducts().filter((p) => p.id !== id);
  writeJson(KEYS.products, products);
  return products;
}

export function resetProductsToDefaults(): {
  products: Product[];
  priceHistory: PriceHistoryEntry[];
} {
  writeJson(KEYS.products, DEFAULT_PRODUCTS);
  writeJson(KEYS.priceHistory, DEFAULT_PRICE_HISTORY);
  return { products: DEFAULT_PRODUCTS, priceHistory: DEFAULT_PRICE_HISTORY };
}

// --- Price History ---
export function getPriceHistory(): PriceHistoryEntry[] {
  initializeStore();
  return readJson<PriceHistoryEntry[]>(KEYS.priceHistory, DEFAULT_PRICE_HISTORY);
}

// --- Bills & Bill Items ---
export function getBillsWithItems(): BillWithItems[] {
  initializeStore();
  const bills = readJson<Bill[]>(KEYS.bills, DEFAULT_BILLS);
  const allItems = readJson<BillItem[]>(KEYS.billItems, DEFAULT_BILL_ITEMS);
  return bills
    .slice()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((bill) => ({
      ...bill,
      items: allItems.filter((item) => item.billId === bill.id),
    }));
}

export function saveBill(input: {
  customerNote: string;
  items: Omit<BillItem, 'id' | 'billId'>[];
  totalAmount: number;
  amountPaid: number;
  changeAmount: number;
}): BillWithItems[] {
  const bills = readJson<Bill[]>(KEYS.bills, DEFAULT_BILLS);
  const allItems = readJson<BillItem[]>(KEYS.billItems, DEFAULT_BILL_ITEMS);

  const billId = makeId('bill');
  const newBill: Bill = {
    id: billId,
    createdAt: nowIso(),
    customerNote: input.customerNote.trim(),
    totalAmount: Math.round(input.totalAmount * 100) / 100,
    amountPaid: Math.round(input.amountPaid * 100) / 100,
    changeAmount: Math.round(input.changeAmount * 100) / 100,
    itemCount: input.items.length,
  };

  const newItems: BillItem[] = input.items.map((item) => ({
    ...item,
    id: makeId('bi'),
    billId,
  }));

  writeJson(KEYS.bills, [newBill, ...bills].slice(0, 50));
  writeJson(KEYS.billItems, [...newItems, ...allItems].slice(0, 400));

  return getBillsWithItems();
}

export function deleteBill(billId: string): BillWithItems[] {
  const bills = readJson<Bill[]>(KEYS.bills, DEFAULT_BILLS).filter((b) => b.id !== billId);
  const items = readJson<BillItem[]>(KEYS.billItems, DEFAULT_BILL_ITEMS).filter(
    (i) => i.billId !== billId
  );
  writeJson(KEYS.bills, bills);
  writeJson(KEYS.billItems, items);
  return getBillsWithItems();
}
