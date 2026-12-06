export type UserRole = 'ADMIN' | 'STAFF';

export interface AppUser {
  id: number;
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt?: string;
}

export interface ProductUnit {
  id?: number;
  unitName: string;
  conversionFactor: number;
}

export interface Product {
  id: number;
  name: string;
  category: string;
  brand: string;
  baseUnit: 'KG' | 'BAG' | 'PIECE' | 'FEET';
  currentStock: number;
  alertQty: number;
  avgPurchasePrice: number | null;
  sellingPrice: number;
  warrantyMonths: number | null;
  serialTracking: boolean;
  createdAt: string;
  units: ProductUnit[];
}

export interface Party {
  id: number;
  type: 'CUSTOMER' | 'SUPPLIER';
  name: string;
  phone: string;
  address: string;
  currentBalance: number;
  createdAt: string;
}

export interface LedgerEntry {
  id: number;
  partyId: number;
  type: 'SALE' | 'PURCHASE' | 'PAYMENT_RECEIVED' | 'PAYMENT_PAID';
  referenceNo: string;
  debit: number;
  credit: number;
  balanceAfter: number;
  note: string;
  createdAt: string;
}

export interface SaleItem {
  id: number;
  productId: number;
  productName: string;
  baseUnit: string;
  unitName: string;
  conversionFactor: number;
  quantity: number;
  baseQuantity: number;
  unitPrice: number;
  costPricePerBase: number | null;
  lineTotal: number;
  serialNumbers: string;
  warrantyMonths: number | null;
}

export interface SaleRecord {
  id: number;
  invoiceNo: string;
  customerId: number | null;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  subtotal: number;
  discount: number;
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  previousDue: number;
  currentTotalDue: number;
  paymentMethod: string;
  note: string;
  saleDate: string;
  items: SaleItem[];
}

export interface PurchaseItem {
  id: number;
  productId: number;
  unitName: string;
  conversionFactor: number;
  quantity: number;
  baseQuantity: number;
  unitPrice: number;
  effectiveBaseUnitCost: number;
  lineTotal: number;
  serialNumbers: string;
  product?: {
    id: number;
    name: string;
    baseUnit: string;
  };
}

export interface PurchaseRecord {
  id: number;
  invoiceNo: string;
  supplierId: number;
  subtotal: number;
  transportCost: number;
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  note: string;
  purchaseDate: string;
  supplier?: Party;
  items: PurchaseItem[];
}

export interface ExpenseRecord {
  id: number;
  category: string;
  amount: number;
  description: string;
  expenseDate: string;
}

export interface DashboardData {
  summary: {
    todaySalesTotal: number;
    todayCashSales: number;
    todayDueCollection: number;
    todayExpenseTotal: number;
    todaySupplierPayments: number;
    cashInHand: number;
    totalReceivables: number;
    totalPayables: number;
    totalProducts: number;
    lowStockCount: number;
    stockValuation: number | null;
    todayProfit: number | null;
  };
  lowStockProducts: Array<{
    id: number;
    name: string;
    category: string;
    brand: string;
    baseUnit: string;
    currentStock: number;
    alertQty: number;
  }>;
  recentSales: Array<{
    id: number;
    invoiceNo: string;
    customerName: string;
    totalAmount: number;
    paidAmount: number;
    dueAmount: number;
    saleDate: string;
  }>;
}
