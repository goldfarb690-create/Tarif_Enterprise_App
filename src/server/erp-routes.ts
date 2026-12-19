import express, { type Response } from 'express';
import { and, desc, eq, gte, lte, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db/index.ts';
import {
  expenses,
  ledgerTransactions,
  parties,
  productUnits,
  products,
  purchaseItems,
  purchases,
  saleItems,
  sales,
  users,
} from '../db/schema.ts';
import { requireAdmin, requireAuth, type AuthRequest } from '../middleware/auth.ts';
import {
  calculateWeightedAverageCost,
  toBaseQuantity,
} from '../lib/unit-converter.ts';
import {
  saveSiteSettings,
  siteSettingsSchema,
} from './site-settings.ts';

export const erpRouter = express.Router();

// All ERP API routes require Firebase Auth verification
erpRouter.use(requireAuth);

const productUnitSchema = z.object({
  unitName: z.string().trim().min(1).max(30),
  conversionFactor: z.coerce.number().positive(),
});

const createProductSchema = z.object({
  name: z.string().trim().min(1, 'Product name is required').max(150),
  category: z.string().trim().min(1).max(60),
  brand: z.string().trim().max(80).default(''),
  baseUnit: z.enum(['KG', 'BAG', 'PIECE', 'FEET']),
  currentStock: z.coerce.number().min(0).default(0),
  alertQty: z.coerce.number().min(0).default(0),
  avgPurchasePrice: z.coerce.number().min(0).default(0),
  sellingPrice: z.coerce.number().min(0),
  warrantyMonths: z.coerce.number().int().min(0).nullable().optional(),
  serialTracking: z.boolean().default(false),
  units: z.array(productUnitSchema).default([]),
});

const createPartySchema = z.object({
  type: z.enum(['CUSTOMER', 'SUPPLIER']),
  name: z.string().trim().min(1, 'Name is required').max(150),
  phone: z.string().trim().max(30).default(''),
  address: z.string().trim().max(300).default(''),
  openingBalance: z.coerce.number().min(0).default(0),
});

const purchaseItemInputSchema = z.object({
  productId: z.coerce.number().int().positive(),
  unitName: z.string().trim().min(1),
  conversionFactor: z.coerce.number().positive(),
  quantity: z.coerce.number().positive(),
  unitPrice: z.coerce.number().min(0),
  serialNumbers: z.string().trim().max(1000).default(''),
});

const createPurchaseSchema = z.object({
  supplierId: z.coerce.number().int().positive(),
  transportCost: z.coerce.number().min(0).default(0),
  paidAmount: z.coerce.number().min(0).default(0),
  note: z.string().trim().max(500).default(''),
  items: z.array(purchaseItemInputSchema).min(1, 'At least one item required'),
});

const saleItemInputSchema = z.object({
  productId: z.coerce.number().int().positive(),
  unitName: z.string().trim().min(1),
  conversionFactor: z.coerce.number().positive(),
  quantity: z.coerce.number().positive(),
  unitPrice: z.coerce.number().min(0),
  serialNumbers: z.string().trim().max(1000).default(''),
});

const createSaleSchema = z.object({
  customerId: z.coerce.number().int().positive().nullable().optional(),
  customerName: z.string().trim().min(1).max(150).default('Walk-in Customer'),
  customerPhone: z.string().trim().max(30).default(''),
  customerAddress: z.string().trim().max(300).default(''),
  discount: z.coerce.number().min(0).default(0),
  paidAmount: z.coerce.number().min(0).default(0),
  paymentMethod: z.enum(['CASH', 'BKASH', 'NAGAD', 'BANK']).default('CASH'),
  note: z.string().trim().max(500).default(''),
  items: z.array(saleItemInputSchema).min(1, 'At least one item required'),
});

const paymentSchema = z.object({
  amount: z.coerce.number().positive('Payment amount must be greater than 0'),
  note: z.string().trim().max(300).default(''),
});

const expenseSchema = z.object({
  category: z.string().trim().min(1).max(80),
  amount: z.coerce.number().positive('Expense amount must be greater than 0'),
  description: z.string().trim().max(300).default(''),
  expenseDate: z.string().optional(),
});

function handleServerError(res: Response, err: unknown, fallbackMessage: string) {
  console.error(fallbackMessage, err);
  if (err instanceof Error && err.message.startsWith('VALIDATION:')) {
    return res
      .status(400)
      .json({ error: err.message.replace('VALIDATION:', '').trim() });
  }
  return res.status(500).json({ error: fallbackMessage });
}

function generateDocNumber(prefix: string): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${y}${m}${d}-${rand}`;
}

function getTodayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

// 1. Current user & Team RBAC
erpRouter.get('/me', (req: AuthRequest, res) => {
  res.json({ user: req.dbUser });
});

erpRouter.put('/me', async (req: AuthRequest, res) => {
  try {
    if (!req.dbUser) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const parsed = z
      .object({
        name: z.string().trim().min(1, 'Name is required').max(120),
      })
      .safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid profile name.',
      });
    }

    const [updated] = await db
      .update(users)
      .set({ name: parsed.data.name })
      .where(eq(users.id, req.dbUser.id))
      .returning({
        id: users.id,
        uid: users.uid,
        name: users.name,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
      });

    res.json({ user: updated });
  } catch (err) {
    handleServerError(res, err, 'Failed to update profile.');
  }
});

// Admin-only Website & Storefront Settings
erpRouter.put('/settings', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const parsed = siteSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid website settings.',
      });
    }
    const saved = await saveSiteSettings(parsed.data);
    res.json({ settings: saved });
  } catch (err) {
    handleServerError(res, err, 'Failed to save website settings.');
  }
});

erpRouter.get('/users', requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const list = await db
      .select({
        id: users.id,
        uid: users.uid,
        name: users.name,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(users.createdAt);
    res.json({ users: list });
  } catch (err) {
    handleServerError(res, err, 'Failed to fetch team users.');
  }
});

erpRouter.patch(
  '/users/:id/role',
  requireAdmin,
  async (req: AuthRequest, res) => {
    try {
      const targetId = Number(req.params.id);
      const parsed = z.object({ role: z.enum(['ADMIN', 'STAFF']) }).safeParse(req.body);
      if (!parsed.success || !Number.isInteger(targetId)) {
        return res.status(400).json({ error: 'Invalid user ID or role.' });
      }
      if (req.dbUser?.id === targetId && parsed.data.role !== 'ADMIN') {
        return res
          .status(400)
          .json({ error: 'You cannot demote your own admin account.' });
      }
      const updated = await db
        .update(users)
        .set({ role: parsed.data.role })
        .where(eq(users.id, targetId))
        .returning();
      if (updated.length === 0) {
        return res.status(404).json({ error: 'User not found.' });
      }
      res.json({ user: updated[0] });
    } catch (err) {
      handleServerError(res, err, 'Failed to update user role.');
    }
  }
);

const createUserSchema = z.object({
  name: z.string().trim().min(1, 'Staff name is required').max(120),
  email: z.string().trim().email('Valid Google email is required').max(180),
  role: z.enum(['ADMIN', 'STAFF']).default('STAFF'),
});

erpRouter.post('/users', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const parsed = createUserSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid staff details.',
      });
    }

    const normalizedEmail = parsed.data.email.toLowerCase();
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(sql`lower(${users.email}) = ${normalizedEmail}`)
      .limit(1);

    if (existing.length > 0) {
      return res
        .status(409)
        .json({ error: 'এই ইমেইল দিয়ে ইতিমধ্যেই একজন ব্যবহারকারী যুক্ত আছেন।' });
    }

    const [created] = await db
      .insert(users)
      .values({
        uid: `invited:${normalizedEmail}`,
        name: parsed.data.name,
        email: normalizedEmail,
        role: parsed.data.role,
      })
      .returning({
        id: users.id,
        uid: users.uid,
        name: users.name,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
      });

    res.status(201).json({ user: created });
  } catch (err) {
    handleServerError(res, err, 'Failed to add staff member.');
  }
});

erpRouter.delete('/users/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const targetId = Number(req.params.id);
    if (!Number.isInteger(targetId)) {
      return res.status(400).json({ error: 'Invalid user ID.' });
    }
    if (req.dbUser?.id === targetId) {
      return res
        .status(400)
        .json({ error: 'নিজের অ্যাডমিন অ্যাকাউন্ট মুছে ফেলা যাবে না।' });
    }

    const [existing] = await db
      .select()
      .from(users)
      .where(eq(users.id, targetId))
      .limit(1);
    if (!existing) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const [linkedSales, linkedPurchases, linkedExpenses] = await Promise.all([
      db
        .select({ id: sales.id })
        .from(sales)
        .where(eq(sales.userId, targetId))
        .limit(1),
      db
        .select({ id: purchases.id })
        .from(purchases)
        .where(eq(purchases.userId, targetId))
        .limit(1),
      db
        .select({ id: expenses.id })
        .from(expenses)
        .where(eq(expenses.userId, targetId))
        .limit(1),
    ]);

    if (
      linkedSales.length > 0 ||
      linkedPurchases.length > 0 ||
      linkedExpenses.length > 0
    ) {
      return res.status(400).json({
        error:
          'এই ব্যবহারকারীর নামে বিক্রি/খরচের হিসাব থাকায় মুছে ফেলা যাবে না। প্রয়োজনে রোল পরিবর্তন করুন।',
      });
    }

    await db.delete(users).where(eq(users.id, targetId));
    res.json({ ok: true });
  } catch (err) {
    handleServerError(res, err, 'Failed to remove staff member.');
  }
});

// 2. Dashboard Summary
erpRouter.get('/dashboard', async (req: AuthRequest, res) => {
  try {
    const isAdmin = req.dbUser?.role === 'ADMIN';
    const { start, end } = getTodayRange();

    const [allProducts, allParties, todaySalesRows, todayExpensesRows, todayPayments] =
      await Promise.all([
        db.select().from(products),
        db.select().from(parties),
        db
          .select()
          .from(sales)
          .where(and(gte(sales.saleDate, start), lte(sales.saleDate, end))),
        db
          .select()
          .from(expenses)
          .where(and(gte(expenses.expenseDate, start), lte(expenses.expenseDate, end))),
        db
          .select()
          .from(ledgerTransactions)
          .where(
            and(
              gte(ledgerTransactions.createdAt, start),
              lte(ledgerTransactions.createdAt, end)
            )
          ),
      ]);

    const todaySalesTotal = todaySalesRows.reduce(
      (sum, s) => sum + parseFloat(s.totalAmount),
      0
    );
    const todayCashSales = todaySalesRows.reduce(
      (sum, s) => sum + parseFloat(s.paidAmount),
      0
    );
    const todayDueCollection = todayPayments
      .filter((t) => t.type === 'PAYMENT_RECEIVED')
      .reduce((sum, t) => sum + parseFloat(t.credit), 0);
    const todaySupplierPayments = todayPayments
      .filter((t) => t.type === 'PAYMENT_PAID')
      .reduce((sum, t) => sum + parseFloat(t.debit), 0);
    const todayExpenseTotal = todayExpensesRows.reduce(
      (sum, e) => sum + parseFloat(e.amount),
      0
    );

    const cashInHand =
      todayCashSales +
      todayDueCollection -
      todayExpenseTotal -
      todaySupplierPayments;

    const totalReceivables = allParties
      .filter((p) => p.type === 'CUSTOMER')
      .reduce((sum, p) => sum + Math.max(0, parseFloat(p.currentBalance)), 0);

    const totalPayables = allParties
      .filter((p) => p.type === 'SUPPLIER')
      .reduce((sum, p) => sum + Math.max(0, parseFloat(p.currentBalance)), 0);

    const lowStockProducts = allProducts
      .filter((p) => parseFloat(p.currentStock) <= parseFloat(p.alertQty))
      .map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        brand: p.brand,
        baseUnit: p.baseUnit,
        currentStock: parseFloat(p.currentStock),
        alertQty: parseFloat(p.alertQty),
      }));

    let stockValuation: number | null = null;
    let todayProfit: number | null = null;

    if (isAdmin) {
      stockValuation = allProducts.reduce(
        (sum, p) =>
          sum +
          Math.max(0, parseFloat(p.currentStock)) *
            parseFloat(p.avgPurchasePrice),
        0
      );

      if (todaySalesRows.length > 0) {
        const saleIds = todaySalesRows.map((s) => s.id);
        const todayItems = await db
          .select()
          .from(saleItems)
          .where(sql`${saleItems.saleId} IN (${sql.join(saleIds, sql`, `)})`);
        const totalCOGS = todayItems.reduce(
          (sum, item) =>
            sum +
            parseFloat(item.baseQuantity) * parseFloat(item.costPricePerBase),
          0
        );
        todayProfit = Number((todaySalesTotal - totalCOGS - todayExpenseTotal).toFixed(2));
      } else {
        todayProfit = Number((0 - todayExpenseTotal).toFixed(2));
      }
    }

    const recentSales = await db
      .select()
      .from(sales)
      .orderBy(desc(sales.saleDate))
      .limit(8);

    res.json({
      summary: {
        todaySalesTotal: Number(todaySalesTotal.toFixed(2)),
        todayCashSales: Number(todayCashSales.toFixed(2)),
        todayDueCollection: Number(todayDueCollection.toFixed(2)),
        todayExpenseTotal: Number(todayExpenseTotal.toFixed(2)),
        todaySupplierPayments: Number(todaySupplierPayments.toFixed(2)),
        cashInHand: Number(cashInHand.toFixed(2)),
        totalReceivables: Number(totalReceivables.toFixed(2)),
        totalPayables: Number(totalPayables.toFixed(2)),
        totalProducts: allProducts.length,
        lowStockCount: lowStockProducts.length,
        stockValuation:
          stockValuation !== null ? Number(stockValuation.toFixed(2)) : null,
        todayProfit,
      },
      lowStockProducts,
      recentSales: recentSales.map((s) => ({
        id: s.id,
        invoiceNo: s.invoiceNo,
        customerName: s.customerName,
        totalAmount: parseFloat(s.totalAmount),
        paidAmount: parseFloat(s.paidAmount),
        dueAmount: parseFloat(s.dueAmount),
        saleDate: s.saleDate,
      })),
    });
  } catch (err) {
    handleServerError(res, err, 'Failed to load dashboard overview.');
  }
});

// 3. Products & Multi-Unit Conversion
erpRouter.get('/products', async (req: AuthRequest, res) => {
  try {
    const isAdmin = req.dbUser?.role === 'ADMIN';
    const rows = await db.query.products.findMany({
      with: { units: true },
      orderBy: [desc(products.createdAt)],
    });

    const sanitized = rows.map((p) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      brand: p.brand,
      baseUnit: p.baseUnit,
      currentStock: parseFloat(p.currentStock),
      alertQty: parseFloat(p.alertQty),
      avgPurchasePrice: isAdmin ? parseFloat(p.avgPurchasePrice) : null,
      sellingPrice: parseFloat(p.sellingPrice),
      warrantyMonths: p.warrantyMonths,
      serialTracking: p.serialTracking,
      createdAt: p.createdAt,
      units: p.units.map((u) => ({
        id: u.id,
        unitName: u.unitName,
        conversionFactor: parseFloat(u.conversionFactor),
      })),
    }));

    res.json({ products: sanitized });
  } catch (err) {
    handleServerError(res, err, 'Failed to load products.');
  }
});

erpRouter.post('/products', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const parsed = createProductSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || 'Invalid product data' });
    }
    const data = parsed.data;

    const created = await db.transaction(async (tx) => {
      const [inserted] = await tx
        .insert(products)
        .values({
          name: data.name,
          category: data.category,
          brand: data.brand,
          baseUnit: data.baseUnit,
          currentStock: data.currentStock.toFixed(3),
          alertQty: data.alertQty.toFixed(3),
          avgPurchasePrice: data.avgPurchasePrice.toFixed(2),
          sellingPrice: data.sellingPrice.toFixed(2),
          warrantyMonths: data.warrantyMonths ?? null,
          serialTracking: data.serialTracking,
        })
        .returning();

      const filteredUnits = data.units.filter(
        (u) => u.unitName.toUpperCase() !== data.baseUnit.toUpperCase()
      );
      if (filteredUnits.length > 0) {
        await tx.insert(productUnits).values(
          filteredUnits.map((u) => ({
            productId: inserted.id,
            unitName: u.unitName.toUpperCase(),
            conversionFactor: u.conversionFactor.toFixed(4),
          }))
        );
      }

      return inserted;
    });

    res.status(201).json({ product: created });
  } catch (err) {
    handleServerError(res, err, 'Failed to create product.');
  }
});

erpRouter.patch('/products/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Invalid product ID.' });
    }
    const parsed = createProductSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || 'Invalid product data' });
    }
    const data = parsed.data;

    const updated = await db.transaction(async (tx) => {
      const updatePayload: Partial<typeof products.$inferInsert> = {};
      if (data.name !== undefined) updatePayload.name = data.name;
      if (data.category !== undefined) updatePayload.category = data.category;
      if (data.brand !== undefined) updatePayload.brand = data.brand;
      if (data.baseUnit !== undefined) updatePayload.baseUnit = data.baseUnit;
      if (data.alertQty !== undefined)
        updatePayload.alertQty = data.alertQty.toFixed(3);
      if (data.avgPurchasePrice !== undefined)
        updatePayload.avgPurchasePrice = data.avgPurchasePrice.toFixed(2);
      if (data.sellingPrice !== undefined)
        updatePayload.sellingPrice = data.sellingPrice.toFixed(2);
      if (data.warrantyMonths !== undefined)
        updatePayload.warrantyMonths = data.warrantyMonths;
      if (data.serialTracking !== undefined)
        updatePayload.serialTracking = data.serialTracking;

      const [row] = await tx
        .update(products)
        .set(updatePayload)
        .where(eq(products.id, id))
        .returning();

      if (!row) return null;

      if (data.units !== undefined) {
        await tx.delete(productUnits).where(eq(productUnits.productId, id));
        const filteredUnits = data.units.filter(
          (u) => u.unitName.toUpperCase() !== row.baseUnit.toUpperCase()
        );
        if (filteredUnits.length > 0) {
          await tx.insert(productUnits).values(
            filteredUnits.map((u) => ({
              productId: id,
              unitName: u.unitName.toUpperCase(),
              conversionFactor: u.conversionFactor.toFixed(4),
            }))
          );
        }
      }

      return row;
    });

    if (!updated) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    res.json({ product: updated });
  } catch (err) {
    handleServerError(res, err, 'Failed to update product.');
  }
});

// Seed starter hardware catalog (Admin only, helpful for new shops)
erpRouter.post('/products/seed-catalog', requireAdmin, async (_req, res) => {
  try {
    const existing = await db.select({ id: products.id }).from(products).limit(1);
    if (existing.length > 0) {
      return res
        .status(400)
        .json({ error: 'Catalog already has products.' });
    }

    await db.transaction(async (tx) => {
      const starterProducts = [
        {
          name: 'BSRM Xtreme 500W Rod (12mm)',
          category: 'রড',
          brand: 'BSRM',
          baseUnit: 'KG',
          currentStock: '2500.000',
          alertQty: '500.000',
          avgPurchasePrice: '92.00',
          sellingPrice: '98.00',
          warrantyMonths: null,
          serialTracking: false,
          units: [{ unitName: 'TON', conversionFactor: '1000.0000' }],
        },
        {
          name: 'Shah Cement Special (50 KG Bag)',
          category: 'সিমেন্ট',
          brand: 'Shah Cement',
          baseUnit: 'BAG',
          currentStock: '120.000',
          alertQty: '30.000',
          avgPurchasePrice: '510.00',
          sellingPrice: '545.00',
          warrantyMonths: null,
          serialTracking: false,
          units: [],
        },
        {
          name: 'PHP Arabian Horse Corrugated Tin (0.32mm)',
          category: 'টিন',
          brand: 'PHP',
          baseUnit: 'PIECE',
          currentStock: '85.000',
          alertQty: '20.000',
          avgPurchasePrice: '720.00',
          sellingPrice: '790.00',
          warrantyMonths: null,
          serialTracking: false,
          units: [{ unitName: 'BUNDLE', conversionFactor: '10.0000' }],
        },
        {
          name: 'RFL uPVC Water Pipe (1 Inch)',
          category: 'পাইপ',
          brand: 'RFL',
          baseUnit: 'FEET',
          currentStock: '600.000',
          alertQty: '100.000',
          avgPurchasePrice: '28.00',
          sellingPrice: '35.00',
          warrantyMonths: null,
          serialTracking: false,
          units: [{ unitName: 'LENGTH_20FT', conversionFactor: '20.0000' }],
        },
        {
          name: 'Pedrollo Water Pump Motor (1 HP)',
          category: 'মোটর',
          brand: 'Pedrollo',
          baseUnit: 'PIECE',
          currentStock: '8.000',
          alertQty: '2.000',
          avgPurchasePrice: '9800.00',
          sellingPrice: '11500.00',
          warrantyMonths: 24,
          serialTracking: true,
          units: [],
        },
      ];

      for (const item of starterProducts) {
        const [inserted] = await tx
          .insert(products)
          .values({
            name: item.name,
            category: item.category,
            brand: item.brand,
            baseUnit: item.baseUnit,
            currentStock: item.currentStock,
            alertQty: item.alertQty,
            avgPurchasePrice: item.avgPurchasePrice,
            sellingPrice: item.sellingPrice,
            warrantyMonths: item.warrantyMonths,
            serialTracking: item.serialTracking,
          })
          .returning();

        if (item.units.length > 0) {
          await tx.insert(productUnits).values(
            item.units.map((u) => ({
              productId: inserted.id,
              unitName: u.unitName,
              conversionFactor: u.conversionFactor,
            }))
          );
        }
      }

      await tx.insert(parties).values([
        {
          type: 'SUPPLIER',
          name: 'Meghna Steel & Cement Depot',
          phone: '01711-223344',
          address: 'Nawabpur Road, Dhaka',
          currentBalance: '0.00',
        },
        {
          type: 'CUSTOMER',
          name: 'Haji Rahman Construction',
          phone: '01819-556677',
          address: 'Mirpur-10, Dhaka',
          currentBalance: '0.00',
        },
      ]);
    });

    res.status(201).json({ ok: true });
  } catch (err) {
    handleServerError(res, err, 'Failed to load starter catalog.');
  }
});

// Seed linked demo data (Admin only, idempotent for client walkthroughs)
erpRouter.post('/demo/seed', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const existingDemoSale = await db
      .select({ id: sales.id })
      .from(sales)
      .where(eq(sales.invoiceNo, 'INV-DEMO-001'))
      .limit(1);

    const existingDemoPurchase = await db
      .select({ id: purchases.id })
      .from(purchases)
      .where(eq(purchases.invoiceNo, 'PUR-DEMO-001'))
      .limit(1);

    if (existingDemoSale.length > 0 || existingDemoPurchase.length > 0) {
      return res.status(400).json({
        error: 'ডেমো ডাটা ইতিমধ্যেই যুক্ত করা আছে।',
      });
    }

    const summary = await db.transaction(async (tx) => {
      // 1. Ensure starter hardware catalog exists
      let allProducts = await tx.select().from(products);
      if (allProducts.length === 0) {
        const starterProducts = [
          {
            name: 'BSRM Xtreme 500W Rod (12mm)',
            category: 'রড',
            brand: 'BSRM',
            baseUnit: 'KG',
            currentStock: '2500.000',
            alertQty: '500.000',
            avgPurchasePrice: '92.00',
            sellingPrice: '98.00',
            warrantyMonths: null,
            serialTracking: false,
            units: [{ unitName: 'TON', conversionFactor: '1000.0000' }],
          },
          {
            name: 'Shah Cement Special (50 KG Bag)',
            category: 'সিমেন্ট',
            brand: 'Shah Cement',
            baseUnit: 'BAG',
            currentStock: '120.000',
            alertQty: '30.000',
            avgPurchasePrice: '510.00',
            sellingPrice: '545.00',
            warrantyMonths: null,
            serialTracking: false,
            units: [],
          },
          {
            name: 'PHP Arabian Horse Corrugated Tin (0.32mm)',
            category: 'টিন',
            brand: 'PHP',
            baseUnit: 'PIECE',
            currentStock: '85.000',
            alertQty: '20.000',
            avgPurchasePrice: '720.00',
            sellingPrice: '790.00',
            warrantyMonths: null,
            serialTracking: false,
            units: [{ unitName: 'BUNDLE', conversionFactor: '10.0000' }],
          },
          {
            name: 'RFL uPVC Water Pipe (1 Inch)',
            category: 'পাইপ',
            brand: 'RFL',
            baseUnit: 'FEET',
            currentStock: '600.000',
            alertQty: '100.000',
            avgPurchasePrice: '28.00',
            sellingPrice: '35.00',
            warrantyMonths: null,
            serialTracking: false,
            units: [{ unitName: 'LENGTH_20FT', conversionFactor: '20.0000' }],
          },
          {
            name: 'Pedrollo Water Pump Motor (1 HP)',
            category: 'মোটর',
            brand: 'Pedrollo',
            baseUnit: 'PIECE',
            currentStock: '8.000',
            alertQty: '2.000',
            avgPurchasePrice: '9800.00',
            sellingPrice: '11500.00',
            warrantyMonths: 24,
            serialTracking: true,
            units: [],
          },
        ];

        for (const item of starterProducts) {
          const [inserted] = await tx
            .insert(products)
            .values({
              name: item.name,
              category: item.category,
              brand: item.brand,
              baseUnit: item.baseUnit,
              currentStock: item.currentStock,
              alertQty: item.alertQty,
              avgPurchasePrice: item.avgPurchasePrice,
              sellingPrice: item.sellingPrice,
              warrantyMonths: item.warrantyMonths,
              serialTracking: item.serialTracking,
            })
            .returning();

          if (item.units.length > 0) {
            await tx.insert(productUnits).values(
              item.units.map((u) => ({
                productId: inserted.id,
                unitName: u.unitName,
                conversionFactor: u.conversionFactor,
              }))
            );
          }
        }
        allProducts = await tx.select().from(products);
      }

      // 2. Ensure 1 Supplier & 1 Customer exist
      const existingSuppliers = await tx
        .select()
        .from(parties)
        .where(
          and(
            eq(parties.type, 'SUPPLIER'),
            eq(parties.name, 'Meghna Steel & Cement Depot')
          )
        )
        .limit(1);

      let supplier = existingSuppliers[0];
      if (!supplier) {
        const anySupplier = await tx
          .select()
          .from(parties)
          .where(eq(parties.type, 'SUPPLIER'))
          .limit(1);
        supplier = anySupplier[0];
      }
      if (!supplier) {
        const [inserted] = await tx
          .insert(parties)
          .values({
            type: 'SUPPLIER',
            name: 'Meghna Steel & Cement Depot',
            phone: '01711-223344',
            address: 'Nawabpur Road, Dhaka',
            currentBalance: '0.00',
          })
          .returning();
        supplier = inserted;
      }

      const existingCustomers = await tx
        .select()
        .from(parties)
        .where(
          and(
            eq(parties.type, 'CUSTOMER'),
            eq(parties.name, 'Haji Rahman Construction')
          )
        )
        .limit(1);

      let customer = existingCustomers[0];
      if (!customer) {
        const anyCustomer = await tx
          .select()
          .from(parties)
          .where(eq(parties.type, 'CUSTOMER'))
          .limit(1);
        customer = anyCustomer[0];
      }
      if (!customer) {
        const [inserted] = await tx
          .insert(parties)
          .values({
            type: 'CUSTOMER',
            name: 'Haji Rahman Construction',
            phone: '01819-556677',
            address: 'Mirpur-10, Dhaka',
            currentBalance: '0.00',
          })
          .returning();
        customer = inserted;
      }

      // Pick products for demo purchase & sale
      const rodProduct =
        allProducts.find((p) => p.category === 'রড' || p.brand === 'BSRM') ??
        allProducts[0];
      const cementProduct =
        allProducts.find(
          (p) =>
            (p.category === 'সিমেন্ট' || p.brand === 'Shah Cement') &&
            p.id !== rodProduct.id
        ) ??
        allProducts.find((p) => p.id !== rodProduct.id) ??
        null;
      const motorProduct =
        allProducts.find(
          (p) =>
            (p.category === 'মোটর' || p.serialTracking) &&
            p.id !== rodProduct.id &&
            p.id !== cementProduct?.id
        ) ?? null;

      // 3. Create 1 Demo Purchase (Stock-In)
      const purItemsInput: Array<{
        product: typeof products.$inferSelect;
        unitName: string;
        conversionFactor: number;
        quantity: number;
        unitPrice: number;
      }> = [];

      const rodPurchaseFactor = rodProduct.baseUnit === 'KG' ? 1000 : 1;
      purItemsInput.push({
        product: rodProduct,
        unitName: rodPurchaseFactor === 1000 ? 'TON' : rodProduct.baseUnit,
        conversionFactor: rodPurchaseFactor,
        quantity: rodPurchaseFactor === 1000 ? 1 : 50,
        unitPrice:
          rodPurchaseFactor === 1000
            ? Number((parseFloat(rodProduct.avgPurchasePrice || '92') * 1000).toFixed(2))
            : Number(parseFloat(rodProduct.avgPurchasePrice || '92').toFixed(2)),
      });

      if (cementProduct) {
        purItemsInput.push({
          product: cementProduct,
          unitName: cementProduct.baseUnit,
          conversionFactor: 1,
          quantity: 20,
          unitPrice: Number(
            parseFloat(cementProduct.avgPurchasePrice || '510').toFixed(2)
          ),
        });
      }

      const purLineTotals = purItemsInput.map((i) =>
        Number((i.quantity * i.unitPrice).toFixed(2))
      );
      const purSubtotal = Number(
        purLineTotals.reduce((a, b) => a + b, 0).toFixed(2)
      );
      const purTransport = 1200;
      const purTotal = Number((purSubtotal + purTransport).toFixed(2));
      const purPaid = Number(Math.min(60000, purTotal * 0.6).toFixed(2));
      const purDue = Number((purTotal - purPaid).toFixed(2));

      const [demoPurchase] = await tx
        .insert(purchases)
        .values({
          invoiceNo: 'PUR-DEMO-001',
          supplierId: supplier.id,
          userId: req.dbUser?.id ?? null,
          subtotal: purSubtotal.toFixed(2),
          transportCost: purTransport.toFixed(2),
          totalAmount: purTotal.toFixed(2),
          paidAmount: purPaid.toFixed(2),
          dueAmount: purDue.toFixed(2),
          note: 'নমুনা ক্রয় (ডেমো): রড ও সিমেন্ট স্টক ইন',
        })
        .returning();

      const updatedProductMap = new Map<number, typeof products.$inferSelect>();
      for (const p of allProducts) updatedProductMap.set(p.id, p);

      for (let idx = 0; idx < purItemsInput.length; idx++) {
        const item = purItemsInput[idx];
        const lineSubtotal = purLineTotals[idx];
        const baseQuantity = toBaseQuantity(item.quantity, item.conversionFactor);
        const share =
          purSubtotal > 0 ? lineSubtotal / purSubtotal : 1 / purItemsInput.length;
        const allocatedTransport = Number((purTransport * share).toFixed(2));
        const effectiveLineCost = lineSubtotal + allocatedTransport;
        const effectiveBaseUnitCost = Number(
          (effectiveLineCost / baseQuantity).toFixed(2)
        );

        const oldStock = parseFloat(item.product.currentStock);
        const oldAvgCost = parseFloat(item.product.avgPurchasePrice);
        const newAvgCost = calculateWeightedAverageCost(
          oldStock,
          oldAvgCost,
          baseQuantity,
          effectiveLineCost
        );
        const newStock = Number((oldStock + baseQuantity).toFixed(3));

        const [updatedProd] = await tx
          .update(products)
          .set({
            currentStock: newStock.toFixed(3),
            avgPurchasePrice: newAvgCost.toFixed(2),
          })
          .where(eq(products.id, item.product.id))
          .returning();

        updatedProductMap.set(updatedProd.id, updatedProd);

        await tx.insert(purchaseItems).values({
          purchaseId: demoPurchase.id,
          productId: item.product.id,
          unitName: item.unitName,
          conversionFactor: item.conversionFactor.toFixed(4),
          quantity: item.quantity.toFixed(3),
          baseQuantity: baseQuantity.toFixed(3),
          unitPrice: item.unitPrice.toFixed(2),
          effectiveBaseUnitCost: effectiveBaseUnitCost.toFixed(2),
          lineTotal: lineSubtotal.toFixed(2),
          serialNumbers: '',
        });
      }

      const oldSupplierBalance = parseFloat(supplier.currentBalance);
      const newSupplierBalance = Number((oldSupplierBalance + purDue).toFixed(2));
      await tx
        .update(parties)
        .set({ currentBalance: newSupplierBalance.toFixed(2) })
        .where(eq(parties.id, supplier.id));

      await tx.insert(ledgerTransactions).values({
        partyId: supplier.id,
        type: 'PURCHASE',
        referenceNo: 'PUR-DEMO-001',
        debit: purPaid.toFixed(2),
        credit: purTotal.toFixed(2),
        balanceAfter: newSupplierBalance.toFixed(2),
        note: 'নমুনা ক্রয় (ডেমো): PUR-DEMO-001',
      });

      // 4. Create 1 Demo Sale (Invoice / Challan)
      const freshRod = updatedProductMap.get(rodProduct.id) ?? rodProduct;
      const saleItemsInput: Array<{
        product: typeof products.$inferSelect;
        unitName: string;
        conversionFactor: number;
        quantity: number;
        unitPrice: number;
        serialNumbers: string;
      }> = [];

      const rodSaleFactor = freshRod.baseUnit === 'KG' ? 1000 : 1;
      saleItemsInput.push({
        product: freshRod,
        unitName: rodSaleFactor === 1000 ? 'TON' : freshRod.baseUnit,
        conversionFactor: rodSaleFactor,
        quantity: rodSaleFactor === 1000 ? 0.5 : 20,
        unitPrice:
          rodSaleFactor === 1000
            ? Number((parseFloat(freshRod.sellingPrice || '98') * 1000).toFixed(2))
            : Number(parseFloat(freshRod.sellingPrice || '98').toFixed(2)),
        serialNumbers: '',
      });

      if (cementProduct) {
        const freshCement =
          updatedProductMap.get(cementProduct.id) ?? cementProduct;
        if (parseFloat(freshCement.currentStock) >= 10) {
          saleItemsInput.push({
            product: freshCement,
            unitName: freshCement.baseUnit,
            conversionFactor: 1,
            quantity: 10,
            unitPrice: Number(
              parseFloat(freshCement.sellingPrice || '545').toFixed(2)
            ),
            serialNumbers: '',
          });
        }
      }

      if (motorProduct && parseFloat(motorProduct.currentStock) >= 1) {
        saleItemsInput.push({
          product: motorProduct,
          unitName: motorProduct.baseUnit,
          conversionFactor: 1,
          quantity: 1,
          unitPrice: Number(
            parseFloat(motorProduct.sellingPrice || '11500').toFixed(2)
          ),
          serialNumbers: motorProduct.serialTracking ? 'PED-2026-001' : '',
        });
      }

      const saleLineTotals = saleItemsInput.map((i) =>
        Number((i.quantity * i.unitPrice).toFixed(2))
      );
      const saleSubtotal = Number(
        saleLineTotals.reduce((a, b) => a + b, 0).toFixed(2)
      );
      const saleDiscount = Math.min(450, Number((saleSubtotal * 0.05).toFixed(2)));
      const saleTotal = Number((saleSubtotal - saleDiscount).toFixed(2));
      const salePaid = Number(Math.min(40000, saleTotal * 0.6).toFixed(2));
      const saleDue = Number((saleTotal - salePaid).toFixed(2));
      const previousDue = parseFloat(customer.currentBalance);
      const currentTotalDue = Number((previousDue + saleDue).toFixed(2));

      const [demoSale] = await tx
        .insert(sales)
        .values({
          invoiceNo: 'INV-DEMO-001',
          customerId: customer.id,
          customerName: customer.name,
          customerPhone: customer.phone,
          customerAddress: customer.address,
          userId: req.dbUser?.id ?? null,
          subtotal: saleSubtotal.toFixed(2),
          discount: saleDiscount.toFixed(2),
          totalAmount: saleTotal.toFixed(2),
          paidAmount: salePaid.toFixed(2),
          dueAmount: saleDue.toFixed(2),
          previousDue: previousDue.toFixed(2),
          currentTotalDue: currentTotalDue.toFixed(2),
          paymentMethod: 'CASH',
          note: 'নমুনা বিক্রয় (ডেমো): রড, সিমেন্ট ও মোটর',
        })
        .returning();

      for (let idx = 0; idx < saleItemsInput.length; idx++) {
        const item = saleItemsInput[idx];
        const baseQuantity = toBaseQuantity(item.quantity, item.conversionFactor);

        await tx.insert(saleItems).values({
          saleId: demoSale.id,
          productId: item.product.id,
          productName: item.product.name,
          baseUnit: item.product.baseUnit,
          unitName: item.unitName,
          conversionFactor: item.conversionFactor.toFixed(4),
          quantity: item.quantity.toFixed(3),
          baseQuantity: baseQuantity.toFixed(3),
          unitPrice: item.unitPrice.toFixed(2),
          costPricePerBase: item.product.avgPurchasePrice,
          lineTotal: saleLineTotals[idx].toFixed(2),
          serialNumbers: item.serialNumbers,
          warrantyMonths: item.product.warrantyMonths,
        });

        await tx
          .update(products)
          .set({
            currentStock: sql`(${products.currentStock}::numeric - ${baseQuantity.toFixed(3)}::numeric)`,
          })
          .where(eq(products.id, item.product.id));
      }

      await tx
        .update(parties)
        .set({ currentBalance: currentTotalDue.toFixed(2) })
        .where(eq(parties.id, customer.id));

      await tx.insert(ledgerTransactions).values({
        partyId: customer.id,
        type: 'SALE',
        referenceNo: 'INV-DEMO-001',
        debit: saleTotal.toFixed(2),
        credit: salePaid.toFixed(2),
        balanceAfter: currentTotalDue.toFixed(2),
        note: 'নমুনা বিক্রয় (ডেমো): INV-DEMO-001',
      });

      // 5. Record 1 Demo Expense
      await tx.insert(expenses).values({
        category: 'লেবার খরচ',
        amount: '850.00',
        description: 'মাল লোড-আনলোড ও নাস্তা (ডেমো)',
        userId: req.dbUser?.id ?? null,
      });

      return {
        customer: customer.name,
        supplier: supplier.name,
        purchaseNo: 'PUR-DEMO-001',
        invoiceNo: 'INV-DEMO-001',
      };
    });

    res.status(201).json({ ok: true, summary });
  } catch (err) {
    handleServerError(res, err, 'Failed to seed demo data.');
  }
});

// 4. Parties (Customers & Suppliers) + Ledger + Payments
erpRouter.get('/parties', async (req: AuthRequest, res) => {
  try {
    const typeFilter = req.query.type as string | undefined;
    const rows = typeFilter
      ? await db
          .select()
          .from(parties)
          .where(eq(parties.type, typeFilter.toUpperCase()))
          .orderBy(desc(parties.createdAt))
      : await db.select().from(parties).orderBy(desc(parties.createdAt));

    res.json({
      parties: rows.map((p) => ({
        ...p,
        currentBalance: parseFloat(p.currentBalance),
      })),
    });
  } catch (err) {
    handleServerError(res, err, 'Failed to load parties.');
  }
});

erpRouter.post('/parties', async (req: AuthRequest, res) => {
  try {
    const parsed = createPartySchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || 'Invalid party data' });
    }
    const data = parsed.data;

    const created = await db.transaction(async (tx) => {
      const [party] = await tx
        .insert(parties)
        .values({
          type: data.type,
          name: data.name,
          phone: data.phone,
          address: data.address,
          currentBalance: data.openingBalance.toFixed(2),
        })
        .returning();

      if (data.openingBalance > 0) {
        await tx.insert(ledgerTransactions).values({
          partyId: party.id,
          type: data.type === 'CUSTOMER' ? 'SALE' : 'PURCHASE',
          referenceNo: 'OPENING',
          debit:
            data.type === 'CUSTOMER' ? data.openingBalance.toFixed(2) : '0.00',
          credit:
            data.type === 'SUPPLIER' ? data.openingBalance.toFixed(2) : '0.00',
          balanceAfter: data.openingBalance.toFixed(2),
          note: 'Opening balance',
        });
      }

      return party;
    });

    res.status(201).json({
      party: { ...created, currentBalance: parseFloat(created.currentBalance) },
    });
  } catch (err) {
    handleServerError(res, err, 'Failed to create party.');
  }
});

erpRouter.get('/parties/:id/ledger', async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Invalid party ID.' });
    }
    const [party] = await db.select().from(parties).where(eq(parties.id, id));
    if (!party) {
      return res.status(404).json({ error: 'Party not found.' });
    }

    const entries = await db
      .select()
      .from(ledgerTransactions)
      .where(eq(ledgerTransactions.partyId, id))
      .orderBy(desc(ledgerTransactions.createdAt), desc(ledgerTransactions.id));

    res.json({
      party: { ...party, currentBalance: parseFloat(party.currentBalance) },
      ledger: entries.map((e) => ({
        ...e,
        debit: parseFloat(e.debit),
        credit: parseFloat(e.credit),
        balanceAfter: parseFloat(e.balanceAfter),
      })),
    });
  } catch (err) {
    handleServerError(res, err, 'Failed to fetch party ledger.');
  }
});

erpRouter.post('/parties/:id/payments', async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Invalid party ID.' });
    }
    const parsed = paymentSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || 'Invalid payment' });
    }
    const { amount, note } = parsed.data;

    const result = await db.transaction(async (tx) => {
      const [party] = await tx
        .select()
        .from(parties)
        .where(eq(parties.id, id));
      if (!party) {
        throw new Error('VALIDATION: Party not found.');
      }

      const oldBalance = parseFloat(party.currentBalance);
      const newBalance = Number((oldBalance - amount).toFixed(2));
      const refNo = generateDocNumber(
        party.type === 'CUSTOMER' ? 'REC' : 'PAY'
      );

      const [updatedParty] = await tx
        .update(parties)
        .set({ currentBalance: newBalance.toFixed(2) })
        .where(eq(parties.id, id))
        .returning();

      const [ledgerEntry] = await tx
        .insert(ledgerTransactions)
        .values({
          partyId: id,
          type: party.type === 'CUSTOMER' ? 'PAYMENT_RECEIVED' : 'PAYMENT_PAID',
          referenceNo: refNo,
          debit: party.type === 'SUPPLIER' ? amount.toFixed(2) : '0.00',
          credit: party.type === 'CUSTOMER' ? amount.toFixed(2) : '0.00',
          balanceAfter: newBalance.toFixed(2),
          note:
            note ||
            (party.type === 'CUSTOMER'
              ? 'Customer due collection'
              : 'Supplier payment'),
        })
        .returning();

      return { party: updatedParty, ledgerEntry };
    });

    res.status(201).json({
      party: {
        ...result.party,
        currentBalance: parseFloat(result.party.currentBalance),
      },
      ledgerEntry: {
        ...result.ledgerEntry,
        debit: parseFloat(result.ledgerEntry.debit),
        credit: parseFloat(result.ledgerEntry.credit),
        balanceAfter: parseFloat(result.ledgerEntry.balanceAfter),
      },
    });
  } catch (err) {
    handleServerError(res, err, 'Failed to record payment.');
  }
});

// 5. Purchases & Weighted Average Cost (Admin Only)
erpRouter.get('/purchases', requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const rows = await db.query.purchases.findMany({
      with: {
        supplier: true,
        items: {
          with: {
            product: true,
          },
        },
      },
      orderBy: [desc(purchases.purchaseDate)],
      limit: 100,
    });

    res.json({
      purchases: rows.map((p) => ({
        ...p,
        subtotal: parseFloat(p.subtotal),
        transportCost: parseFloat(p.transportCost),
        totalAmount: parseFloat(p.totalAmount),
        paidAmount: parseFloat(p.paidAmount),
        dueAmount: parseFloat(p.dueAmount),
        items: p.items.map((item) => ({
          ...item,
          conversionFactor: parseFloat(item.conversionFactor),
          quantity: parseFloat(item.quantity),
          baseQuantity: parseFloat(item.baseQuantity),
          unitPrice: parseFloat(item.unitPrice),
          effectiveBaseUnitCost: parseFloat(item.effectiveBaseUnitCost),
          lineTotal: parseFloat(item.lineTotal),
        })),
      })),
    });
  } catch (err) {
    handleServerError(res, err, 'Failed to load purchases.');
  }
});

erpRouter.post('/purchases', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const parsed = createPurchaseSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || 'Invalid purchase' });
    }
    const data = parsed.data;

    const created = await db.transaction(async (tx) => {
      const [supplier] = await tx
        .select()
        .from(parties)
        .where(eq(parties.id, data.supplierId));
      if (!supplier || supplier.type !== 'SUPPLIER') {
        throw new Error('VALIDATION: Selected supplier does not exist.');
      }

      const lineTotals = data.items.map((i) =>
        Number((i.quantity * i.unitPrice).toFixed(2))
      );
      const subtotal = Number(
        lineTotals.reduce((a, b) => a + b, 0).toFixed(2)
      );
      const totalAmount = Number((subtotal + data.transportCost).toFixed(2));
      const paidAmount = Number(
        Math.min(data.paidAmount, totalAmount).toFixed(2)
      );
      const dueAmount = Number((totalAmount - paidAmount).toFixed(2));
      const invoiceNo = generateDocNumber('PUR');

      const [purchase] = await tx
        .insert(purchases)
        .values({
          invoiceNo,
          supplierId: supplier.id,
          userId: req.dbUser?.id ?? null,
          subtotal: subtotal.toFixed(2),
          transportCost: data.transportCost.toFixed(2),
          totalAmount: totalAmount.toFixed(2),
          paidAmount: paidAmount.toFixed(2),
          dueAmount: dueAmount.toFixed(2),
          note: data.note,
        })
        .returning();

      for (let idx = 0; idx < data.items.length; idx++) {
        const item = data.items[idx];
        const lineSubtotal = lineTotals[idx];

        const [product] = await tx
          .select()
          .from(products)
          .where(eq(products.id, item.productId));
        if (!product) {
          throw new Error(`VALIDATION: Product ID ${item.productId} not found.`);
        }

        const baseQuantity = toBaseQuantity(item.quantity, item.conversionFactor);
        const share = subtotal > 0 ? lineSubtotal / subtotal : 1 / data.items.length;
        const allocatedTransport = Number(
          (data.transportCost * share).toFixed(2)
        );
        const effectiveLineCost = lineSubtotal + allocatedTransport;
        const effectiveBaseUnitCost = Number(
          (effectiveLineCost / baseQuantity).toFixed(2)
        );

        const oldStock = parseFloat(product.currentStock);
        const oldAvgCost = parseFloat(product.avgPurchasePrice);
        const newAvgCost = calculateWeightedAverageCost(
          oldStock,
          oldAvgCost,
          baseQuantity,
          effectiveLineCost
        );
        const newStock = Number((oldStock + baseQuantity).toFixed(3));

        await tx
          .update(products)
          .set({
            currentStock: newStock.toFixed(3),
            avgPurchasePrice: newAvgCost.toFixed(2),
          })
          .where(eq(products.id, product.id));

        await tx.insert(purchaseItems).values({
          purchaseId: purchase.id,
          productId: product.id,
          unitName: item.unitName,
          conversionFactor: item.conversionFactor.toFixed(4),
          quantity: item.quantity.toFixed(3),
          baseQuantity: baseQuantity.toFixed(3),
          unitPrice: item.unitPrice.toFixed(2),
          effectiveBaseUnitCost: effectiveBaseUnitCost.toFixed(2),
          lineTotal: lineSubtotal.toFixed(2),
          serialNumbers: item.serialNumbers,
        });
      }

      const oldSupplierBalance = parseFloat(supplier.currentBalance);
      const newSupplierBalance = Number(
        (oldSupplierBalance + dueAmount).toFixed(2)
      );

      await tx
        .update(parties)
        .set({ currentBalance: newSupplierBalance.toFixed(2) })
        .where(eq(parties.id, supplier.id));

      await tx.insert(ledgerTransactions).values({
        partyId: supplier.id,
        type: 'PURCHASE',
        referenceNo: invoiceNo,
        debit: paidAmount.toFixed(2),
        credit: totalAmount.toFixed(2),
        balanceAfter: newSupplierBalance.toFixed(2),
        note: data.note || `Purchase ${invoiceNo}`,
      });

      return purchase;
    });

    res.status(201).json({ purchase: created });
  } catch (err) {
    handleServerError(res, err, 'Failed to record purchase.');
  }
});

// 6. Sales (POS) with Atomic Stock & Due Updates
erpRouter.get('/sales', async (req: AuthRequest, res) => {
  try {
    const isAdmin = req.dbUser?.role === 'ADMIN';
    const rows = await db.query.sales.findMany({
      with: {
        items: true,
      },
      orderBy: [desc(sales.saleDate)],
      limit: 100,
    });

    res.json({
      sales: rows.map((s) => ({
        ...s,
        subtotal: parseFloat(s.subtotal),
        discount: parseFloat(s.discount),
        totalAmount: parseFloat(s.totalAmount),
        paidAmount: parseFloat(s.paidAmount),
        dueAmount: parseFloat(s.dueAmount),
        previousDue: parseFloat(s.previousDue),
        currentTotalDue: parseFloat(s.currentTotalDue),
        items: s.items.map((item) => ({
          ...item,
          conversionFactor: parseFloat(item.conversionFactor),
          quantity: parseFloat(item.quantity),
          baseQuantity: parseFloat(item.baseQuantity),
          unitPrice: parseFloat(item.unitPrice),
          costPricePerBase: isAdmin ? parseFloat(item.costPricePerBase) : null,
          lineTotal: parseFloat(item.lineTotal),
        })),
      })),
    });
  } catch (err) {
    handleServerError(res, err, 'Failed to fetch sales history.');
  }
});

erpRouter.post('/sales', async (req: AuthRequest, res) => {
  try {
    const parsed = createSaleSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || 'Invalid sale data' });
    }
    const data = parsed.data;

    const createdSale = await db.transaction(async (tx) => {
      const lineTotals = data.items.map((i) =>
        Number((i.quantity * i.unitPrice).toFixed(2))
      );
      const subtotal = Number(
        lineTotals.reduce((a, b) => a + b, 0).toFixed(2)
      );
      const discount = Math.min(data.discount, subtotal);
      const totalAmount = Number((subtotal - discount).toFixed(2));
      const paidAmount = Number(
        Math.min(data.paidAmount, totalAmount).toFixed(2)
      );
      const dueAmount = Number((totalAmount - paidAmount).toFixed(2));

      let customerParty: typeof parties.$inferSelect | null = null;
      let previousDue = 0;

      if (data.customerId) {
        const [found] = await tx
          .select()
          .from(parties)
          .where(eq(parties.id, data.customerId));
        if (!found || found.type !== 'CUSTOMER') {
          throw new Error('VALIDATION: Selected customer not found.');
        }
        customerParty = found;
        previousDue = parseFloat(found.currentBalance);
      } else if (dueAmount > 0) {
        throw new Error(
          'VALIDATION: Walk-in customers must pay in full. Select or create a registered customer to record due.'
        );
      }

      const currentTotalDue = Number((previousDue + dueAmount).toFixed(2));
      const invoiceNo = generateDocNumber('INV');

      // Validate stock & prepare line items
      const preparedItems: Array<{
        product: typeof products.$inferSelect;
        unitName: string;
        conversionFactor: number;
        quantity: number;
        baseQuantity: number;
        unitPrice: number;
        lineTotal: number;
        serialNumbers: string;
      }> = [];

      // Track cumulative base deduction per product in case same product appears twice
      const pendingDeduction = new Map<number, number>();

      for (let idx = 0; idx < data.items.length; idx++) {
        const item = data.items[idx];
        const [product] = await tx
          .select()
          .from(products)
          .where(eq(products.id, item.productId));
        if (!product) {
          throw new Error(`VALIDATION: Product ID ${item.productId} not found.`);
        }

        const baseQuantity = toBaseQuantity(item.quantity, item.conversionFactor);
        const alreadyPlanned = pendingDeduction.get(product.id) ?? 0;
        const available = parseFloat(product.currentStock);

        if (alreadyPlanned + baseQuantity > available) {
          throw new Error(
            `VALIDATION: Insufficient stock for "${product.name}". Available: ${available} ${product.baseUnit}, Requested: ${alreadyPlanned + baseQuantity} ${product.baseUnit}.`
          );
        }

        pendingDeduction.set(product.id, alreadyPlanned + baseQuantity);
        preparedItems.push({
          product,
          unitName: item.unitName,
          conversionFactor: item.conversionFactor,
          quantity: item.quantity,
          baseQuantity,
          unitPrice: item.unitPrice,
          lineTotal: lineTotals[idx],
          serialNumbers: item.serialNumbers,
        });
      }

      const [sale] = await tx
        .insert(sales)
        .values({
          invoiceNo,
          customerId: customerParty?.id ?? null,
          customerName: customerParty ? customerParty.name : data.customerName,
          customerPhone: customerParty
            ? customerParty.phone
            : data.customerPhone,
          customerAddress: customerParty
            ? customerParty.address
            : data.customerAddress,
          userId: req.dbUser?.id ?? null,
          subtotal: subtotal.toFixed(2),
          discount: discount.toFixed(2),
          totalAmount: totalAmount.toFixed(2),
          paidAmount: paidAmount.toFixed(2),
          dueAmount: dueAmount.toFixed(2),
          previousDue: previousDue.toFixed(2),
          currentTotalDue: currentTotalDue.toFixed(2),
          paymentMethod: data.paymentMethod,
          note: data.note,
        })
        .returning();

      for (const item of preparedItems) {
        await tx.insert(saleItems).values({
          saleId: sale.id,
          productId: item.product.id,
          productName: item.product.name,
          baseUnit: item.product.baseUnit,
          unitName: item.unitName,
          conversionFactor: item.conversionFactor.toFixed(4),
          quantity: item.quantity.toFixed(3),
          baseQuantity: item.baseQuantity.toFixed(3),
          unitPrice: item.unitPrice.toFixed(2),
          costPricePerBase: item.product.avgPurchasePrice,
          lineTotal: item.lineTotal.toFixed(2),
          serialNumbers: item.serialNumbers,
          warrantyMonths: item.product.warrantyMonths,
        });
      }

      // Deduct product stocks atomically
      for (const [productId, totalDeducted] of pendingDeduction.entries()) {
        await tx
          .update(products)
          .set({
            currentStock: sql`(${products.currentStock}::numeric - ${totalDeducted.toFixed(3)}::numeric)`,
          })
          .where(eq(products.id, productId));
      }

      // Update customer balance & ledger
      if (customerParty) {
        await tx
          .update(parties)
          .set({ currentBalance: currentTotalDue.toFixed(2) })
          .where(eq(parties.id, customerParty.id));

        await tx.insert(ledgerTransactions).values({
          partyId: customerParty.id,
          type: 'SALE',
          referenceNo: invoiceNo,
          debit: totalAmount.toFixed(2),
          credit: paidAmount.toFixed(2),
          balanceAfter: currentTotalDue.toFixed(2),
          note: data.note || `Invoice ${invoiceNo}`,
        });
      }

      return tx.query.sales.findFirst({
        where: eq(sales.id, sale.id),
        with: { items: true },
      });
    });

    const isAdmin = req.dbUser?.role === 'ADMIN';
    if (!createdSale) {
      return res.status(500).json({ error: 'Sale creation failed.' });
    }

    res.status(201).json({
      sale: {
        ...createdSale,
        subtotal: parseFloat(createdSale.subtotal),
        discount: parseFloat(createdSale.discount),
        totalAmount: parseFloat(createdSale.totalAmount),
        paidAmount: parseFloat(createdSale.paidAmount),
        dueAmount: parseFloat(createdSale.dueAmount),
        previousDue: parseFloat(createdSale.previousDue),
        currentTotalDue: parseFloat(createdSale.currentTotalDue),
        items: createdSale.items.map((item) => ({
          ...item,
          conversionFactor: parseFloat(item.conversionFactor),
          quantity: parseFloat(item.quantity),
          baseQuantity: parseFloat(item.baseQuantity),
          unitPrice: parseFloat(item.unitPrice),
          costPricePerBase: isAdmin ? parseFloat(item.costPricePerBase) : null,
          lineTotal: parseFloat(item.lineTotal),
        })),
      },
    });
  } catch (err) {
    handleServerError(res, err, 'Failed to process sale.');
  }
});

// 7. Expenses
erpRouter.get('/expenses', async (_req: AuthRequest, res) => {
  try {
    const rows = await db
      .select()
      .from(expenses)
      .orderBy(desc(expenses.expenseDate), desc(expenses.id))
      .limit(100);

    res.json({
      expenses: rows.map((e) => ({
        ...e,
        amount: parseFloat(e.amount),
      })),
    });
  } catch (err) {
    handleServerError(res, err, 'Failed to load expenses.');
  }
});

erpRouter.post('/expenses', async (req: AuthRequest, res) => {
  try {
    const parsed = expenseSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || 'Invalid expense' });
    }
    const data = parsed.data;
    const [created] = await db
      .insert(expenses)
      .values({
        category: data.category,
        amount: data.amount.toFixed(2),
        description: data.description,
        expenseDate: data.expenseDate ? new Date(data.expenseDate) : new Date(),
        userId: req.dbUser?.id ?? null,
      })
      .returning();

    res.status(201).json({
      expense: { ...created, amount: parseFloat(created.amount) },
    });
  } catch (err) {
    handleServerError(res, err, 'Failed to add expense.');
  }
});

erpRouter.delete('/expenses/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Invalid expense ID.' });
    }
    await db.delete(expenses).where(eq(expenses.id, id));
    res.json({ ok: true });
  } catch (err) {
    handleServerError(res, err, 'Failed to delete expense.');
  }
});

// 8. Reports (Cashbook, Profit & Loss, Stock Valuation)
erpRouter.get('/reports/cashbook', async (req: AuthRequest, res) => {
  try {
    const dateParam = (req.query.date as string) || new Date().toISOString().slice(0, 10);
    const start = new Date(`${dateParam}T00:00:00.000`);
    const end = new Date(`${dateParam}T23:59:59.999`);

    const [daySales, dayPayments, dayExpenses] = await Promise.all([
      db
        .select()
        .from(sales)
        .where(and(gte(sales.saleDate, start), lte(sales.saleDate, end)))
        .orderBy(desc(sales.saleDate)),
      db
        .select()
        .from(ledgerTransactions)
        .where(
          and(
            gte(ledgerTransactions.createdAt, start),
            lte(ledgerTransactions.createdAt, end)
          )
        )
        .orderBy(desc(ledgerTransactions.createdAt)),
      db
        .select()
        .from(expenses)
        .where(and(gte(expenses.expenseDate, start), lte(expenses.expenseDate, end)))
        .orderBy(desc(expenses.expenseDate)),
    ]);

    const cashSales = daySales.reduce((s, r) => s + parseFloat(r.paidAmount), 0);
    const dueCollections = dayPayments
      .filter((p) => p.type === 'PAYMENT_RECEIVED')
      .reduce((s, r) => s + parseFloat(r.credit), 0);
    const supplierPayments = dayPayments
      .filter((p) => p.type === 'PAYMENT_PAID')
      .reduce((s, r) => s + parseFloat(r.debit), 0);
    const totalExpenses = dayExpenses.reduce((s, r) => s + parseFloat(r.amount), 0);
    const netCash = cashSales + dueCollections - totalExpenses - supplierPayments;

    res.json({
      date: dateParam,
      cashSales: Number(cashSales.toFixed(2)),
      dueCollections: Number(dueCollections.toFixed(2)),
      totalExpenses: Number(totalExpenses.toFixed(2)),
      supplierPayments: Number(supplierPayments.toFixed(2)),
      netCash: Number(netCash.toFixed(2)),
      salesList: daySales.map((s) => ({
        invoiceNo: s.invoiceNo,
        customerName: s.customerName,
        totalAmount: parseFloat(s.totalAmount),
        paidAmount: parseFloat(s.paidAmount),
        saleDate: s.saleDate,
      })),
      expenseList: dayExpenses.map((e) => ({
        id: e.id,
        category: e.category,
        amount: parseFloat(e.amount),
        description: e.description,
      })),
    });
  } catch (err) {
    handleServerError(res, err, 'Failed to compute daily cashbook.');
  }
});

erpRouter.get(
  '/reports/profit-loss',
  requireAdmin,
  async (req: AuthRequest, res) => {
    try {
      const fromStr = req.query.from as string | undefined;
      const toStr = req.query.to as string | undefined;
      const now = new Date();
      const start = fromStr
        ? new Date(`${fromStr}T00:00:00.000`)
        : new Date(now.getFullYear(), now.getMonth(), 1);
      const end = toStr
        ? new Date(`${toStr}T23:59:59.999`)
        : new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

      const [periodSales, periodExpenses, allProducts] = await Promise.all([
        db.query.sales.findMany({
          where: and(gte(sales.saleDate, start), lte(sales.saleDate, end)),
          with: { items: true },
        }),
        db
          .select()
          .from(expenses)
          .where(and(gte(expenses.expenseDate, start), lte(expenses.expenseDate, end))),
        db.select().from(products),
      ]);

      let totalRevenue = 0;
      let totalCOGS = 0;
      const productProfitMap = new Map<
        number,
        {
          productId: number;
          productName: string;
          baseUnit: string;
          qtySoldBase: number;
          revenue: number;
          cogs: number;
          grossProfit: number;
        }
      >();

      for (const sale of periodSales) {
        totalRevenue += parseFloat(sale.totalAmount);
        const discountRatio =
          parseFloat(sale.subtotal) > 0
            ? parseFloat(sale.totalAmount) / parseFloat(sale.subtotal)
            : 1;

        for (const item of sale.items) {
          const itemRevenue = parseFloat(item.lineTotal) * discountRatio;
          const itemCogs =
            parseFloat(item.baseQuantity) * parseFloat(item.costPricePerBase);
          totalCOGS += itemCogs;

          const current = productProfitMap.get(item.productId) || {
            productId: item.productId,
            productName: item.productName,
            baseUnit: item.baseUnit,
            qtySoldBase: 0,
            revenue: 0,
            cogs: 0,
            grossProfit: 0,
          };
          current.qtySoldBase += parseFloat(item.baseQuantity);
          current.revenue += itemRevenue;
          current.cogs += itemCogs;
          current.grossProfit = current.revenue - current.cogs;
          productProfitMap.set(item.productId, current);
        }
      }

      const totalExpenses = periodExpenses.reduce(
        (sum, e) => sum + parseFloat(e.amount),
        0
      );
      const grossProfit = totalRevenue - totalCOGS;
      const netProfit = grossProfit - totalExpenses;

      const stockValuation = allProducts.map((p) => {
        const stock = parseFloat(p.currentStock);
        const avgCost = parseFloat(p.avgPurchasePrice);
        const sell = parseFloat(p.sellingPrice);
        return {
          id: p.id,
          name: p.name,
          category: p.category,
          baseUnit: p.baseUnit,
          currentStock: stock,
          avgPurchasePrice: avgCost,
          sellingPrice: sell,
          stockValue: Number((stock * avgCost).toFixed(2)),
          potentialRetailValue: Number((stock * sell).toFixed(2)),
        };
      });

      res.json({
        summary: {
          totalRevenue: Number(totalRevenue.toFixed(2)),
          totalCOGS: Number(totalCOGS.toFixed(2)),
          grossProfit: Number(grossProfit.toFixed(2)),
          totalExpenses: Number(totalExpenses.toFixed(2)),
          netProfit: Number(netProfit.toFixed(2)),
          totalStockValue: Number(
            stockValuation
              .reduce((sum, p) => sum + p.stockValue, 0)
              .toFixed(2)
          ),
        },
        productBreakdown: Array.from(productProfitMap.values()).map((r) => ({
          ...r,
          qtySoldBase: Number(r.qtySoldBase.toFixed(3)),
          revenue: Number(r.revenue.toFixed(2)),
          cogs: Number(r.cogs.toFixed(2)),
          grossProfit: Number(r.grossProfit.toFixed(2)),
        })),
        stockValuation,
      });
    } catch (err) {
      handleServerError(res, err, 'Failed to generate profit & loss report.');
    }
  }
);
