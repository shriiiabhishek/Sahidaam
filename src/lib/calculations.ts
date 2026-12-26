import type { MeasureUnit, RateUnit } from '../types';

/**
 * Formats a number in Indian Rupee format (e.g., ₹1,23,456.00 or ₹60).
 */
export function formatINR(amount: number, showDecimals = true): string {
  if (!Number.isFinite(amount)) return '₹0';
  const rounded = Math.round(amount * 100) / 100;
  const hasFraction = Math.abs(rounded - Math.round(rounded)) > 0.001;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? (hasFraction ? 2 : 0) : 0,
    maximumFractionDigits: 2,
  }).format(rounded);
}

/**
 * Formats a number in Indian Rupee format with always 2 decimal places for bills/ledgers.
 */
export function formatINRExact(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0.00';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.round(amount * 100) / 100);
}

/**
 * Formats a weight/volume value cleanly without trailing zeros.
 */
export function formatNumber(value: number, maxDecimals = 3): string {
  if (!Number.isFinite(value)) return '0';
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  }).format(value);
}

/**
 * Returns the compatible base unit family for a given measurement unit.
 */
export function getUnitFamily(unit: MeasureUnit): 'weight' | 'volume' | 'count' {
  if (unit === 'kg' || unit === 'g') return 'weight';
  if (unit === 'L' || unit === 'ml') return 'volume';
  return 'count';
}

export function getRateUnitFor(unit: MeasureUnit): RateUnit {
  if (unit === 'L' || unit === 'ml') return 'L';
  if (unit === 'pcs') return 'pcs';
  return 'kg';
}

/**
 * Converts a quantity in g/kg/ml/L/pcs into its base rate unit (kg / L / pcs).
 */
export function toBaseQuantity(quantity: number, unit: MeasureUnit): number {
  if (unit === 'g' || unit === 'ml') return quantity / 1000;
  return quantity;
}

/**
 * Feature 1: Smart Price Calculator
 * Example: ₹240/kg × 250g = ₹60.00
 */
export function calculateItemPrice(
  ratePerBaseUnit: number,
  quantity: number,
  unit: MeasureUnit
): { total: number; baseQuantity: number; error?: string } {
  if (!Number.isFinite(ratePerBaseUnit) || ratePerBaseUnit <= 0) {
    return { total: 0, baseQuantity: 0, error: 'invalid_rate' };
  }
  if (!Number.isFinite(quantity) || quantity <= 0) {
    return { total: 0, baseQuantity: 0, error: 'invalid_qty' };
  }
  const baseQuantity = toBaseQuantity(quantity, unit);
  const total = Math.round(ratePerBaseUnit * baseQuantity * 100) / 100;
  return { total, baseQuantity };
}

/**
 * Feature 2: Weight & Volume Converter
 */
export function convertWeight(
  value: number,
  from: 'kg' | 'g' | 'L' | 'ml'
): { primary: number; primaryUnit: string; error?: string } {
  if (!Number.isFinite(value) || value < 0) {
    return { primary: 0, primaryUnit: 'g', error: 'invalid_value' };
  }
  if (from === 'kg') return { primary: Math.round(value * 1000 * 1000) / 1000, primaryUnit: 'g' };
  if (from === 'g') return { primary: Math.round((value / 1000) * 10000) / 10000, primaryUnit: 'kg' };
  if (from === 'L') return { primary: Math.round(value * 1000 * 1000) / 1000, primaryUnit: 'ml' };
  return { primary: Math.round((value / 1000) * 10000) / 10000, primaryUnit: 'L' };
}

/**
 * Feature 3: Deal Detective — Compare two packages of different sizes
 * Example: Product A 1kg for ₹120 vs Product B 500g for ₹70
 * Result: Product A is cheaper by ₹20/kg (14.29% savings)
 */
export interface DealComparisonResult {
  valid: boolean;
  error?: string;
  baseUnit: RateUnit;
  pricePerBaseA: number;
  pricePerBaseB: number;
  baseQtyA: number;
  baseQtyB: number;
  winner: 'A' | 'B' | 'tie';
  savingsPerBase: number;
  savingsPercent: number;
  equivalentCostDiffForLarger: number;
  largerBaseQty: number;
}

export function compareTwoDeals(
  priceA: number,
  qtyA: number,
  unitA: MeasureUnit,
  priceB: number,
  qtyB: number,
  unitB: MeasureUnit
): DealComparisonResult {
  const familyA = getUnitFamily(unitA);
  const familyB = getUnitFamily(unitB);
  const baseUnit = getRateUnitFor(unitA);

  if (familyA !== familyB) {
    return {
      valid: false,
      error: 'unit_mismatch',
      baseUnit,
      pricePerBaseA: 0,
      pricePerBaseB: 0,
      baseQtyA: 0,
      baseQtyB: 0,
      winner: 'tie',
      savingsPerBase: 0,
      savingsPercent: 0,
      equivalentCostDiffForLarger: 0,
      largerBaseQty: 0,
    };
  }

  if (
    !Number.isFinite(priceA) ||
    priceA <= 0 ||
    !Number.isFinite(priceB) ||
    priceB <= 0 ||
    !Number.isFinite(qtyA) ||
    qtyA <= 0 ||
    !Number.isFinite(qtyB) ||
    qtyB <= 0
  ) {
    return {
      valid: false,
      error: 'invalid_inputs',
      baseUnit,
      pricePerBaseA: 0,
      pricePerBaseB: 0,
      baseQtyA: 0,
      baseQtyB: 0,
      winner: 'tie',
      savingsPerBase: 0,
      savingsPercent: 0,
      equivalentCostDiffForLarger: 0,
      largerBaseQty: 0,
    };
  }

  const baseQtyA = toBaseQuantity(qtyA, unitA);
  const baseQtyB = toBaseQuantity(qtyB, unitB);
  const pricePerBaseA = Math.round((priceA / baseQtyA) * 100) / 100;
  const pricePerBaseB = Math.round((priceB / baseQtyB) * 100) / 100;

  const diff = Math.abs(pricePerBaseA - pricePerBaseB);
  const higher = Math.max(pricePerBaseA, pricePerBaseB);
  const savingsPercent = higher > 0 ? Math.round((diff / higher) * 10000) / 100 : 0;
  const largerBaseQty = Math.max(baseQtyA, baseQtyB);
  const equivalentCostDiffForLarger = Math.round(diff * largerBaseQty * 100) / 100;

  let winner: 'A' | 'B' | 'tie' = 'tie';
  if (diff >= 0.005) {
    winner = pricePerBaseA < pricePerBaseB ? 'A' : 'B';
  }

  return {
    valid: true,
    baseUnit,
    pricePerBaseA,
    pricePerBaseB,
    baseQtyA,
    baseQtyB,
    winner,
    savingsPerBase: Math.round(diff * 100) / 100,
    savingsPercent,
    equivalentCostDiffForLarger,
    largerBaseQty,
  };
}

/**
 * Feature 4: Bill Change Calculator
 */
export function calculateBillSummary(
  lineTotals: number[],
  amountPaid: number
): { total: number; change: number; isPaidEnough: boolean; shortfall: number } {
  const rawTotal = lineTotals.reduce((acc, v) => acc + (Number.isFinite(v) ? v : 0), 0);
  const total = Math.round(rawTotal * 100) / 100;
  const paid = Number.isFinite(amountPaid) ? Math.max(0, amountPaid) : 0;
  const diff = Math.round((paid - total) * 100) / 100;
  return {
    total,
    change: diff >= 0 ? diff : 0,
    isPaidEnough: diff >= 0,
    shortfall: diff < 0 ? Math.abs(diff) : 0,
  };
}

/**
 * Feature 5: Weight Verification (neutral mathematical difference only)
 * Example: Expected 1000g, Received 900g, Rate ₹50/kg -> Shortfall 100g, Value diff ₹5.00
 */
export interface WeightVerificationResult {
  valid: boolean;
  error?: string;
  expectedGrams: number;
  receivedGrams: number;
  diffGrams: number; // negative = less than expected, positive = extra
  expectedValue: number;
  receivedValue: number;
  valueDifference: number; // absolute ₹ difference
  percentDifference: number;
  status: 'short' | 'match' | 'extra';
}

export function verifyWeight(
  expectedQty: number,
  expectedUnit: 'g' | 'kg' | 'ml' | 'L',
  receivedQty: number,
  receivedUnit: 'g' | 'kg' | 'ml' | 'L',
  ratePerBase: number
): WeightVerificationResult {
  const expIsVol = expectedUnit === 'L' || expectedUnit === 'ml';
  const recIsVol = receivedUnit === 'L' || receivedUnit === 'ml';

  if (expIsVol !== recIsVol) {
    return {
      valid: false,
      error: 'unit_mismatch',
      expectedGrams: 0,
      receivedGrams: 0,
      diffGrams: 0,
      expectedValue: 0,
      receivedValue: 0,
      valueDifference: 0,
      percentDifference: 0,
      status: 'match',
    };
  }

  if (
    !Number.isFinite(expectedQty) ||
    expectedQty <= 0 ||
    !Number.isFinite(receivedQty) ||
    receivedQty < 0 ||
    !Number.isFinite(ratePerBase) ||
    ratePerBase <= 0
  ) {
    return {
      valid: false,
      error: 'invalid_inputs',
      expectedGrams: 0,
      receivedGrams: 0,
      diffGrams: 0,
      expectedValue: 0,
      receivedValue: 0,
      valueDifference: 0,
      percentDifference: 0,
      status: 'match',
    };
  }

  const expectedGrams =
    expectedUnit === 'kg' || expectedUnit === 'L' ? expectedQty * 1000 : expectedQty;
  const receivedGrams =
    receivedUnit === 'kg' || receivedUnit === 'L' ? receivedQty * 1000 : receivedQty;

  const diffGrams = Math.round((receivedGrams - expectedGrams) * 100) / 100;
  const expectedValue = Math.round((expectedGrams / 1000) * ratePerBase * 100) / 100;
  const receivedValue = Math.round((receivedGrams / 1000) * ratePerBase * 100) / 100;
  const valueDifference = Math.round(Math.abs(receivedValue - expectedValue) * 100) / 100;
  const percentDifference =
    expectedGrams > 0 ? Math.round((Math.abs(diffGrams) / expectedGrams) * 10000) / 100 : 0;

  let status: 'short' | 'match' | 'extra' = 'match';
  if (diffGrams < -0.01) status = 'short';
  else if (diffGrams > 0.01) status = 'extra';

  return {
    valid: true,
    expectedGrams,
    receivedGrams,
    diffGrams,
    expectedValue,
    receivedValue,
    valueDifference,
    percentDifference,
    status,
  };
}
