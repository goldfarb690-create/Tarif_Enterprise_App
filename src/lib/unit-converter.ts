export interface UnitConversionOption {
  unitName: string;
  conversionFactor: number;
}

/**
 * Converts a display-unit quantity into base-unit quantity.
 * Example: 2.5 TON * 1000 = 2500 KG
 */
export function toBaseQuantity(
  quantity: number,
  conversionFactor: number
): number {
  if (!Number.isFinite(quantity) || !Number.isFinite(conversionFactor)) {
    throw new Error('Invalid numeric quantity or conversion factor.');
  }
  if (conversionFactor <= 0) {
    throw new Error('Conversion factor must be greater than zero.');
  }
  return Number((quantity * conversionFactor).toFixed(3));
}

/**
 * Converts a base-unit quantity into a selected display unit.
 * Example: 2500 KG / 1000 = 2.5 TON
 */
export function fromBaseQuantity(
  baseQuantity: number,
  conversionFactor: number
): number {
  if (!Number.isFinite(baseQuantity) || !Number.isFinite(conversionFactor)) {
    throw new Error('Invalid numeric quantity or conversion factor.');
  }
  if (conversionFactor <= 0) {
    throw new Error('Conversion factor must be greater than zero.');
  }
  return Number((baseQuantity / conversionFactor).toFixed(3));
}

/**
 * Computes Weighted Average Cost after a new purchase batch.
 * Example: Old 10 bags @ 500 + New 10 bags @ 520 + 200 transport = 10400 / 20 = 520
 */
export function calculateWeightedAverageCost(
  currentStockBase: number,
  currentAvgCostBase: number,
  addedQtyBase: number,
  addedTotalCost: number
): number {
  if (addedQtyBase <= 0) return currentAvgCostBase;
  const effectiveCurrentStock = Math.max(0, currentStockBase);
  const existingValue = effectiveCurrentStock * Math.max(0, currentAvgCostBase);
  const totalQty = effectiveCurrentStock + addedQtyBase;
  if (totalQty <= 0) return 0;
  return Number(((existingValue + addedTotalCost) / totalQty).toFixed(2));
}

export function formatBDT(amount: number | string): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (!Number.isFinite(num)) return '৳0.00';
  return `৳${num.toLocaleString('en-BD', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatQty(qty: number | string): string {
  const num = typeof qty === 'string' ? parseFloat(qty) : qty;
  if (!Number.isFinite(num)) return '0';
  return Number.isInteger(num)
    ? num.toLocaleString('en-US')
    : num.toLocaleString('en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 3,
      });
}
