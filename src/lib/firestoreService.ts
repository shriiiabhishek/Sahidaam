import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';
import type {
  BillItem,
  BillWithItems,
  Language,
  PriceHistoryEntry,
  Product,
  ProductCategory,
  RateUnit,
} from '../types';

const VALID_CATEGORIES = new Set<ProductCategory>([
  'dairy',
  'grains',
  'pulses',
  'oil',
  'produce',
  'spices',
  'sweetener',
  'other',
]);

const VALID_RATE_UNITS = new Set<RateUnit>(['kg', 'L', 'pcs']);

function safeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function clampStr(value: string, max: number): string {
  return value.trim().slice(0, max);
}

export async function syncUserProfile(user: User, preferredLang: Language): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    const displayName = clampStr(user.displayName || user.email?.split('@')[0] || 'Shopper', 120);
    const payload: Record<string, unknown> = {
      uid: user.uid,
      displayName,
      preferredLang,
      updatedAt: serverTimestamp(),
    };
    if (user.email) {
      payload.email = clampStr(user.email, 200);
    }
    if (user.photoURL) {
      payload.photoURL = clampStr(user.photoURL, 500);
    }
    if (snap.exists()) {
      const updatePayload: Record<string, unknown> = {
        displayName,
        preferredLang,
        updatedAt: serverTimestamp(),
      };
      if (user.email) updatePayload.email = clampStr(user.email, 200);
      if (user.photoURL) updatePayload.photoURL = clampStr(user.photoURL, 500);
      await updateDoc(ref, updatePayload);
    } else {
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updatePreferredLanguage(userId: string, lang: Language): Promise<void> {
  const path = `users/${userId}`;
  try {
    await updateDoc(doc(db, 'users', userId), {
      preferredLang: lang,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchUserProducts(userId: string): Promise<Product[]> {
  const path = `users/${userId}/products`;
  try {
    const q = query(
      collection(db, 'users', userId, 'products'),
      where('ownerId', '==', userId),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: String(data.name ?? ''),
          nameHi: String(data.nameHi ?? ''),
          category: VALID_CATEGORIES.has(data.category) ? data.category : 'other',
          unit: VALID_RATE_UNITS.has(data.unit) ? data.unit : 'kg',
          pricePerUnit: Number(data.pricePerUnit ?? 0),
          updatedAt: toIsoString(data.updatedAt),
        };
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCloudProduct(
  userId: string,
  input: {
    name: string;
    nameHi: string;
    category: ProductCategory;
    unit: RateUnit;
    pricePerUnit: number;
  }
): Promise<Product> {
  const id = safeId('prod');
  const path = `users/${userId}/products/${id}`;
  const cleanName = clampStr(input.name, 100);
  const cleanNameHi = clampStr(input.nameHi, 100);
  const cleanPrice = Math.min(10000000, Math.max(0.01, Math.round(input.pricePerUnit * 100) / 100));
  try {
    await setDoc(doc(db, 'users', userId, 'products', id), {
      ownerId: userId,
      name: cleanName,
      nameHi: cleanNameHi,
      category: input.category,
      unit: input.unit,
      pricePerUnit: cleanPrice,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      id,
      name: cleanName,
      nameHi: cleanNameHi,
      category: input.category,
      unit: input.unit,
      pricePerUnit: cleanPrice,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCloudProduct(
  userId: string,
  productId: string,
  oldPrice: number,
  input: {
    name: string;
    nameHi: string;
    category: ProductCategory;
    unit: RateUnit;
    pricePerUnit: number;
  }
): Promise<{ product: Product; historyEntry: PriceHistoryEntry | null }> {
  const path = `users/${userId}/products/${productId}`;
  const cleanName = clampStr(input.name, 100);
  const cleanNameHi = clampStr(input.nameHi, 100);
  const cleanPrice = Math.min(10000000, Math.max(0.01, Math.round(input.pricePerUnit * 100) / 100));

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', userId, 'products', productId), {
      name: cleanName,
      nameHi: cleanNameHi,
      category: input.category,
      unit: input.unit,
      pricePerUnit: cleanPrice,
      updatedAt: serverTimestamp(),
    });

    let historyEntry: PriceHistoryEntry | null = null;
    if (Math.abs(oldPrice - cleanPrice) >= 0.01) {
      const entryId = safeId('ph');
      batch.set(doc(db, 'users', userId, 'priceHistory', entryId), {
        ownerId: userId,
        productId,
        productName: cleanName,
        oldPrice: Math.max(0, Math.round(oldPrice * 100) / 100),
        newPrice: cleanPrice,
        unit: input.unit,
        changedAt: serverTimestamp(),
      });
      historyEntry = {
        id: entryId,
        productId,
        productName: cleanName,
        oldPrice,
        newPrice: cleanPrice,
        unit: input.unit,
        changedAt: new Date().toISOString(),
      };
    }

    await batch.commit();
    return {
      product: {
        id: productId,
        name: cleanName,
        nameHi: cleanNameHi,
        category: input.category,
        unit: input.unit,
        pricePerUnit: cleanPrice,
        updatedAt: new Date().toISOString(),
      },
      historyEntry,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudProduct(userId: string, productId: string): Promise<void> {
  const path = `users/${userId}/products/${productId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedStarterProducts(
  userId: string,
  starters: Array<{
    id: string;
    name: string;
    nameHi: string;
    category: ProductCategory;
    unit: RateUnit;
    pricePerUnit: number;
  }>
): Promise<Product[]> {
  const path = `users/${userId}/products`;
  try {
    const batch = writeBatch(db);
    const items = starters.slice(0, 10);
    for (const p of items) {
      batch.set(doc(db, 'users', userId, 'products', p.id), {
        ownerId: userId,
        name: clampStr(p.name, 100),
        nameHi: clampStr(p.nameHi, 100),
        category: p.category,
        unit: p.unit,
        pricePerUnit: p.pricePerUnit,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return items.map((p) => ({
      ...p,
      updatedAt: new Date().toISOString(),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchUserPriceHistory(userId: string): Promise<PriceHistoryEntry[]> {
  const path = `users/${userId}/priceHistory`;
  try {
    const q = query(
      collection(db, 'users', userId, 'priceHistory'),
      where('ownerId', '==', userId),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          productId: String(data.productId ?? ''),
          productName: String(data.productName ?? ''),
          oldPrice: Number(data.oldPrice ?? 0),
          newPrice: Number(data.newPrice ?? 0),
          unit: VALID_RATE_UNITS.has(data.unit) ? data.unit : 'kg',
          changedAt: toIsoString(data.changedAt),
        };
      })
      .sort((a, b) => b.changedAt.localeCompare(a.changedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchUserBills(userId: string): Promise<BillWithItems[]> {
  const path = `users/${userId}/bills`;
  try {
    const q = query(
      collection(db, 'users', userId, 'bills'),
      where('ownerId', '==', userId),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        const summaryNames = String(data.itemsSummary ?? '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        const placeholderItems: BillItem[] = summaryNames.map((name, idx) => ({
          id: `${d.id}_sum_${idx}`,
          billId: d.id,
          productId: null,
          productName: name,
          quantity: 0,
          unit: 'kg',
          rate: 0,
          rateUnit: 'kg',
          lineTotal: 0,
        }));
        return {
          id: d.id,
          createdAt: toIsoString(data.createdAt),
          customerNote: String(data.customerNote ?? ''),
          totalAmount: Number(data.totalAmount ?? 0),
          amountPaid: Number(data.amountPaid ?? 0),
          changeAmount: Number(data.changeAmount ?? 0),
          itemCount: Number(data.itemCount ?? 1),
          items: placeholderItems,
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCloudBill(
  userId: string,
  input: {
    customerNote: string;
    items: Omit<BillItem, 'id' | 'billId'>[];
    totalAmount: number;
    amountPaid: number;
    changeAmount: number;
  }
): Promise<BillWithItems> {
  const billId = safeId('bill');
  const path = `users/${userId}/bills/${billId}`;
  const cleanNote = clampStr(input.customerNote, 120);
  const summary = clampStr(
    input.items.map((i) => i.productName).join(', '),
    500
  );
  const totalAmount = Math.max(0, Math.round(input.totalAmount * 100) / 100);
  const amountPaid = Math.max(0, Math.round(input.amountPaid * 100) / 100);
  const changeAmount = Math.max(0, Math.round(input.changeAmount * 100) / 100);
  const itemsToSave = input.items.slice(0, 100);

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'users', userId, 'bills', billId), {
      ownerId: userId,
      customerNote: cleanNote,
      totalAmount,
      amountPaid,
      changeAmount,
      itemCount: Math.max(1, itemsToSave.length),
      itemsSummary: summary,
      createdAt: serverTimestamp(),
    });

    const createdItems: BillItem[] = itemsToSave.map((item) => {
      const itemId = safeId('bi');
      const itemPayload: Record<string, unknown> = {
        ownerId: userId,
        productName: clampStr(item.productName, 100),
        quantity: item.quantity,
        unit: item.unit,
        rate: item.rate,
        rateUnit: item.rateUnit,
        lineTotal: Math.max(0, Math.round(item.lineTotal * 100) / 100),
      };
      if (item.productId) {
        itemPayload.productId = clampStr(item.productId, 128);
      }
      batch.set(doc(db, 'users', userId, 'bills', billId, 'items', itemId), itemPayload);
      return {
        ...item,
        id: itemId,
        billId,
      };
    });

    await batch.commit();
    return {
      id: billId,
      createdAt: new Date().toISOString(),
      customerNote: cleanNote,
      totalAmount,
      amountPaid,
      changeAmount,
      itemCount: createdItems.length,
      items: createdItems,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCloudBill(userId: string, billId: string): Promise<void> {
  const path = `users/${userId}/bills/${billId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'bills', billId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
