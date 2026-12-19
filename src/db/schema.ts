import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  role: text('role').notNull().default('STAFF'), // 'ADMIN' | 'STAFF'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  category: text('category').notNull(), // রড, সিমেন্ট, টিন, পাইপ, মোটর, অন্যান্য
  brand: text('brand').notNull().default(''),
  baseUnit: text('base_unit').notNull(), // KG, BAG, PIECE, FEET
  currentStock: numeric('current_stock', { precision: 14, scale: 3 })
    .notNull()
    .default('0'),
  alertQty: numeric('alert_qty', { precision: 14, scale: 3 })
    .notNull()
    .default('0'),
  avgPurchasePrice: numeric('avg_purchase_price', { precision: 14, scale: 2 })
    .notNull()
    .default('0'),
  sellingPrice: numeric('selling_price', { precision: 14, scale: 2 })
    .notNull()
    .default('0'),
  warrantyMonths: integer('warranty_months'),
  serialTracking: boolean('serial_tracking').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const productUnits = pgTable('product_units', {
  id: serial('id').primaryKey(),
  productId: integer('product_id')
    .references(() => products.id, { onDelete: 'cascade' })
    .notNull(),
  unitName: text('unit_name').notNull(), // e.g., TON, BUNDLE, DOZEN, COIL
  conversionFactor: numeric('conversion_factor', {
    precision: 14,
    scale: 4,
  }).notNull(),
});

export const parties = pgTable('parties', {
  id: serial('id').primaryKey(),
  type: text('type').notNull(), // 'CUSTOMER' | 'SUPPLIER'
  name: text('name').notNull(),
  phone: text('phone').notNull().default(''),
  address: text('address').notNull().default(''),
  currentBalance: numeric('current_balance', { precision: 14, scale: 2 })
    .notNull()
    .default('0'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const purchases = pgTable('purchases', {
  id: serial('id').primaryKey(),
  invoiceNo: text('invoice_no').notNull().unique(),
  supplierId: integer('supplier_id')
    .references(() => parties.id)
    .notNull(),
  userId: integer('user_id').references(() => users.id),
  subtotal: numeric('subtotal', { precision: 14, scale: 2 }).notNull(),
  transportCost: numeric('transport_cost', { precision: 14, scale: 2 })
    .notNull()
    .default('0'),
  totalAmount: numeric('total_amount', { precision: 14, scale: 2 }).notNull(),
  paidAmount: numeric('paid_amount', { precision: 14, scale: 2 })
    .notNull()
    .default('0'),
  dueAmount: numeric('due_amount', { precision: 14, scale: 2 })
    .notNull()
    .default('0'),
  note: text('note').notNull().default(''),
  purchaseDate: timestamp('purchase_date').defaultNow().notNull(),
});

export const purchaseItems = pgTable('purchase_items', {
  id: serial('id').primaryKey(),
  purchaseId: integer('purchase_id')
    .references(() => purchases.id, { onDelete: 'cascade' })
    .notNull(),
  productId: integer('product_id')
    .references(() => products.id)
    .notNull(),
  unitName: text('unit_name').notNull(),
  conversionFactor: numeric('conversion_factor', {
    precision: 14,
    scale: 4,
  }).notNull(),
  quantity: numeric('quantity', { precision: 14, scale: 3 }).notNull(),
  baseQuantity: numeric('base_quantity', { precision: 14, scale: 3 }).notNull(),
  unitPrice: numeric('unit_price', { precision: 14, scale: 2 }).notNull(),
  effectiveBaseUnitCost: numeric('effective_base_unit_cost', {
    precision: 14,
    scale: 2,
  }).notNull(),
  lineTotal: numeric('line_total', { precision: 14, scale: 2 }).notNull(),
  serialNumbers: text('serial_numbers').notNull().default(''),
});

export const sales = pgTable('sales', {
  id: serial('id').primaryKey(),
  invoiceNo: text('invoice_no').notNull().unique(),
  customerId: integer('customer_id').references(() => parties.id),
  customerName: text('customer_name').notNull(),
  customerPhone: text('customer_phone').notNull().default(''),
  customerAddress: text('customer_address').notNull().default(''),
  userId: integer('user_id').references(() => users.id),
  subtotal: numeric('subtotal', { precision: 14, scale: 2 }).notNull(),
  discount: numeric('discount', { precision: 14, scale: 2 })
    .notNull()
    .default('0'),
  totalAmount: numeric('total_amount', { precision: 14, scale: 2 }).notNull(),
  paidAmount: numeric('paid_amount', { precision: 14, scale: 2 })
    .notNull()
    .default('0'),
  dueAmount: numeric('due_amount', { precision: 14, scale: 2 })
    .notNull()
    .default('0'),
  previousDue: numeric('previous_due', { precision: 14, scale: 2 })
    .notNull()
    .default('0'),
  currentTotalDue: numeric('current_total_due', { precision: 14, scale: 2 })
    .notNull()
    .default('0'),
  paymentMethod: text('payment_method').notNull().default('CASH'),
  note: text('note').notNull().default(''),
  saleDate: timestamp('sale_date').defaultNow().notNull(),
});

export const saleItems = pgTable('sale_items', {
  id: serial('id').primaryKey(),
  saleId: integer('sale_id')
    .references(() => sales.id, { onDelete: 'cascade' })
    .notNull(),
  productId: integer('product_id')
    .references(() => products.id)
    .notNull(),
  productName: text('product_name').notNull(),
  baseUnit: text('base_unit').notNull(),
  unitName: text('unit_name').notNull(),
  conversionFactor: numeric('conversion_factor', {
    precision: 14,
    scale: 4,
  }).notNull(),
  quantity: numeric('quantity', { precision: 14, scale: 3 }).notNull(),
  baseQuantity: numeric('base_quantity', { precision: 14, scale: 3 }).notNull(),
  unitPrice: numeric('unit_price', { precision: 14, scale: 2 }).notNull(),
  costPricePerBase: numeric('cost_price_per_base', {
    precision: 14,
    scale: 2,
  })
    .notNull()
    .default('0'),
  lineTotal: numeric('line_total', { precision: 14, scale: 2 }).notNull(),
  serialNumbers: text('serial_numbers').notNull().default(''),
  warrantyMonths: integer('warranty_months'),
});

export const ledgerTransactions = pgTable('ledger_transactions', {
  id: serial('id').primaryKey(),
  partyId: integer('party_id')
    .references(() => parties.id)
    .notNull(),
  type: text('type').notNull(), // SALE | PURCHASE | PAYMENT_RECEIVED | PAYMENT_PAID
  referenceNo: text('reference_no').notNull().default(''),
  debit: numeric('debit', { precision: 14, scale: 2 }).notNull().default('0'),
  credit: numeric('credit', { precision: 14, scale: 2 }).notNull().default('0'),
  balanceAfter: numeric('balance_after', { precision: 14, scale: 2 }).notNull(),
  note: text('note').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const expenses = pgTable('expenses', {
  id: serial('id').primaryKey(),
  category: text('category').notNull(),
  amount: numeric('amount', { precision: 14, scale: 2 }).notNull(),
  description: text('description').notNull().default(''),
  expenseDate: timestamp('expense_date').defaultNow().notNull(),
  userId: integer('user_id').references(() => users.id),
});

export const siteSettings = pgTable('site_settings', {
  id: integer('id').primaryKey(),
  settingsJson: text('settings_json').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const productsRelations = relations(products, ({ many }) => ({
  units: many(productUnits),
}));

export const productUnitsRelations = relations(productUnits, ({ one }) => ({
  product: one(products, {
    fields: [productUnits.productId],
    references: [products.id],
  }),
}));

export const purchasesRelations = relations(purchases, ({ one, many }) => ({
  supplier: one(parties, {
    fields: [purchases.supplierId],
    references: [parties.id],
  }),
  items: many(purchaseItems),
}));

export const purchaseItemsRelations = relations(purchaseItems, ({ one }) => ({
  purchase: one(purchases, {
    fields: [purchaseItems.purchaseId],
    references: [purchases.id],
  }),
  product: one(products, {
    fields: [purchaseItems.productId],
    references: [products.id],
  }),
}));

export const salesRelations = relations(sales, ({ one, many }) => ({
  customer: one(parties, {
    fields: [sales.customerId],
    references: [parties.id],
  }),
  items: many(saleItems),
}));

export const saleItemsRelations = relations(saleItems, ({ one }) => ({
  sale: one(sales, {
    fields: [saleItems.saleId],
    references: [sales.id],
  }),
  product: one(products, {
    fields: [saleItems.productId],
    references: [products.id],
  }),
}));

export const ledgerTransactionsRelations = relations(
  ledgerTransactions,
  ({ one }) => ({
    party: one(parties, {
      fields: [ledgerTransactions.partyId],
      references: [parties.id],
    }),
  })
);
