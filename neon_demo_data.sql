-- Tarif Enterprise ERP — Idempotent Demo Data Script for Neon PostgreSQL
-- Run this script once inside Neon Console -> SQL Editor (after running neon_schema.sql).
-- It safely adds: starter products (if missing), 1 supplier, 1 customer,
-- 1 purchase (PUR-DEMO-001), 1 sale (INV-DEMO-001), ledger entries, and 1 expense.

DO $$
DECLARE
  v_rod_id INTEGER;
  v_cement_id INTEGER;
  v_tin_id INTEGER;
  v_pipe_id INTEGER;
  v_motor_id INTEGER;

  v_rod_old_stock NUMERIC(14, 3);
  v_rod_old_avg NUMERIC(14, 2);
  v_rod_new_avg NUMERIC(14, 2);

  v_cement_old_stock NUMERIC(14, 3);
  v_cement_old_avg NUMERIC(14, 2);
  v_cement_new_avg NUMERIC(14, 2);

  v_supplier_id INTEGER;
  v_customer_id INTEGER;
  v_supplier_bal NUMERIC(14, 2);
  v_customer_bal NUMERIC(14, 2);

  v_purchase_id INTEGER;
  v_sale_id INTEGER;

  v_pur_rod_alloc NUMERIC(14, 2);
  v_pur_cem_alloc NUMERIC(14, 2);
BEGIN
  -- Skip if demo data was already inserted
  IF EXISTS (SELECT 1 FROM sales WHERE invoice_no = 'INV-DEMO-001')
     OR EXISTS (SELECT 1 FROM purchases WHERE invoice_no = 'PUR-DEMO-001') THEN
    RAISE NOTICE 'Demo data already exists. Skipping.';
    RETURN;
  END IF;

  -- 1. Insert starter products if catalog is empty
  IF NOT EXISTS (SELECT 1 FROM products LIMIT 1) THEN
    INSERT INTO products (name, category, brand, base_unit, current_stock, alert_qty, avg_purchase_price, selling_price, warranty_months, serial_tracking)
    VALUES ('BSRM Xtreme 500W Rod (12mm)', 'রড', 'BSRM', 'KG', 2500.000, 500.000, 92.00, 98.00, NULL, FALSE)
    RETURNING id INTO v_rod_id;

    INSERT INTO product_units (product_id, unit_name, conversion_factor)
    VALUES (v_rod_id, 'TON', 1000.0000);

    INSERT INTO products (name, category, brand, base_unit, current_stock, alert_qty, avg_purchase_price, selling_price, warranty_months, serial_tracking)
    VALUES ('Shah Cement Special (50 KG Bag)', 'সিমেন্ট', 'Shah Cement', 'BAG', 120.000, 30.000, 510.00, 545.00, NULL, FALSE)
    RETURNING id INTO v_cement_id;

    INSERT INTO products (name, category, brand, base_unit, current_stock, alert_qty, avg_purchase_price, selling_price, warranty_months, serial_tracking)
    VALUES ('PHP Arabian Horse Corrugated Tin (0.32mm)', 'টিন', 'PHP', 'PIECE', 85.000, 20.000, 720.00, 790.00, NULL, FALSE)
    RETURNING id INTO v_tin_id;

    INSERT INTO product_units (product_id, unit_name, conversion_factor)
    VALUES (v_tin_id, 'BUNDLE', 10.0000);

    INSERT INTO products (name, category, brand, base_unit, current_stock, alert_qty, avg_purchase_price, selling_price, warranty_months, serial_tracking)
    VALUES ('RFL uPVC Water Pipe (1 Inch)', 'পাইপ', 'RFL', 'FEET', 600.000, 100.000, 28.00, 35.00, NULL, FALSE)
    RETURNING id INTO v_pipe_id;

    INSERT INTO product_units (product_id, unit_name, conversion_factor)
    VALUES (v_pipe_id, 'LENGTH_20FT', 20.0000);

    INSERT INTO products (name, category, brand, base_unit, current_stock, alert_qty, avg_purchase_price, selling_price, warranty_months, serial_tracking)
    VALUES ('Pedrollo Water Pump Motor (1 HP)', 'মোটর', 'Pedrollo', 'PIECE', 8.000, 2.000, 9800.00, 11500.00, 24, TRUE)
    RETURNING id INTO v_motor_id;
  ELSE
    SELECT id INTO v_rod_id FROM products WHERE category = 'রড' OR brand = 'BSRM' ORDER BY id LIMIT 1;
    IF v_rod_id IS NULL THEN
      SELECT id INTO v_rod_id FROM products ORDER BY id LIMIT 1;
    END IF;

    SELECT id INTO v_cement_id FROM products WHERE (category = 'সিমেন্ট' OR brand = 'Shah Cement') AND id <> v_rod_id ORDER BY id LIMIT 1;
    SELECT id INTO v_motor_id FROM products WHERE (category = 'মোটর' OR serial_tracking = TRUE) AND id <> v_rod_id AND (v_cement_id IS NULL OR id <> v_cement_id) ORDER BY id LIMIT 1;
  END IF;

  -- 2. Ensure 1 Supplier & 1 Customer exist
  SELECT id, current_balance INTO v_supplier_id, v_supplier_bal
  FROM parties WHERE type = 'SUPPLIER' AND name = 'Meghna Steel & Cement Depot' LIMIT 1;

  IF v_supplier_id IS NULL THEN
    INSERT INTO parties (type, name, phone, address, current_balance)
    VALUES ('SUPPLIER', 'Meghna Steel & Cement Depot', '01711-223344', 'Nawabpur Road, Dhaka', 0.00)
    RETURNING id, current_balance INTO v_supplier_id, v_supplier_bal;
  END IF;

  SELECT id, current_balance INTO v_customer_id, v_customer_bal
  FROM parties WHERE type = 'CUSTOMER' AND name = 'Haji Rahman Construction' LIMIT 1;

  IF v_customer_id IS NULL THEN
    INSERT INTO parties (type, name, phone, address, current_balance)
    VALUES ('CUSTOMER', 'Haji Rahman Construction', '01819-556677', 'Mirpur-10, Dhaka', 0.00)
    RETURNING id, current_balance INTO v_customer_id, v_customer_bal;
  END IF;

  -- 3. Insert 1 Sample Purchase (PUR-DEMO-001): 1 TON Rod + 20 BAG Cement + 1200 transport
  -- Subtotal = 92000 + 10200 = 102200, Transport = 1200, Total = 103400, Paid = 60000, Due = 43400
  v_pur_rod_alloc := ROUND(1200.00 * (92000.00 / 102200.00), 2);
  v_pur_cem_alloc := ROUND(1200.00 * (10200.00 / 102200.00), 2);

  INSERT INTO purchases (invoice_no, supplier_id, subtotal, transport_cost, total_amount, paid_amount, due_amount, note)
  VALUES ('PUR-DEMO-001', v_supplier_id, 102200.00, 1200.00, 103400.00, 60000.00, 43400.00, 'নমুনা ক্রয় (ডেমো): ১ টন রড ও ২০ বস্তা সিমেন্ট')
  RETURNING id INTO v_purchase_id;

  SELECT current_stock, avg_purchase_price INTO v_rod_old_stock, v_rod_old_avg FROM products WHERE id = v_rod_id;
  v_rod_new_avg := ROUND(((v_rod_old_stock * v_rod_old_avg) + (92000.00 + v_pur_rod_alloc)) / NULLIF(v_rod_old_stock + 1000.000, 0), 2);

  INSERT INTO purchase_items (purchase_id, product_id, unit_name, conversion_factor, quantity, base_quantity, unit_price, effective_base_unit_cost, line_total, serial_numbers)
  VALUES (v_purchase_id, v_rod_id, 'TON', 1000.0000, 1.000, 1000.000, 92000.00, ROUND((92000.00 + v_pur_rod_alloc) / 1000.000, 2), 92000.00, '');

  UPDATE products
  SET current_stock = current_stock + 1000.000,
      avg_purchase_price = v_rod_new_avg
  WHERE id = v_rod_id;

  IF v_cement_id IS NOT NULL THEN
    SELECT current_stock, avg_purchase_price INTO v_cement_old_stock, v_cement_old_avg FROM products WHERE id = v_cement_id;
    v_cement_new_avg := ROUND(((v_cement_old_stock * v_cement_old_avg) + (10200.00 + v_pur_cem_alloc)) / NULLIF(v_cement_old_stock + 20.000, 0), 2);

    INSERT INTO purchase_items (purchase_id, product_id, unit_name, conversion_factor, quantity, base_quantity, unit_price, effective_base_unit_cost, line_total, serial_numbers)
    VALUES (v_purchase_id, v_cement_id, 'BAG', 1.0000, 20.000, 20.000, 510.00, ROUND((10200.00 + v_pur_cem_alloc) / 20.000, 2), 10200.00, '');

    UPDATE products
    SET current_stock = current_stock + 20.000,
        avg_purchase_price = v_cement_new_avg
    WHERE id = v_cement_id;
  END IF;

  v_supplier_bal := v_supplier_bal + 43400.00;
  UPDATE parties SET current_balance = v_supplier_bal WHERE id = v_supplier_id;

  INSERT INTO ledger_transactions (party_id, type, reference_no, debit, credit, balance_after, note)
  VALUES (v_supplier_id, 'PURCHASE', 'PUR-DEMO-001', 60000.00, 103400.00, v_supplier_bal, 'নমুনা ক্রয় (ডেমো): PUR-DEMO-001');

  -- 4. Insert 1 Sample Sale (INV-DEMO-001): 0.5 TON Rod (+ 10 BAG Cement + 1 Motor if available)
  INSERT INTO sales (
    invoice_no, customer_id, customer_name, customer_phone, customer_address,
    subtotal, discount, total_amount, paid_amount, due_amount,
    previous_due, current_total_due, payment_method, note
  )
  VALUES (
    'INV-DEMO-001', v_customer_id, 'Haji Rahman Construction', '01819-556677', 'Mirpur-10, Dhaka',
    0.00, 0.00, 0.00, 0.00, 0.00,
    v_customer_bal, v_customer_bal, 'CASH', 'নমুনা বিক্রয় (ডেমো): রড, সিমেন্ট ও মোটর'
  )
  RETURNING id INTO v_sale_id;

  INSERT INTO sale_items (sale_id, product_id, product_name, base_unit, unit_name, conversion_factor, quantity, base_quantity, unit_price, cost_price_per_base, line_total, serial_numbers, warranty_months)
  VALUES (v_sale_id, v_rod_id, 'BSRM Xtreme 500W Rod (12mm)', 'KG', 'TON', 1000.0000, 0.500, 500.000, 98000.00, v_rod_new_avg, 49000.00, '', NULL);

  UPDATE products SET current_stock = current_stock - 500.000 WHERE id = v_rod_id;

  IF v_cement_id IS NOT NULL THEN
    INSERT INTO sale_items (sale_id, product_id, product_name, base_unit, unit_name, conversion_factor, quantity, base_quantity, unit_price, cost_price_per_base, line_total, serial_numbers, warranty_months)
    VALUES (v_sale_id, v_cement_id, 'Shah Cement Special (50 KG Bag)', 'BAG', 'BAG', 1.0000, 10.000, 10.000, 545.00, COALESCE(v_cement_new_avg, 510.00), 5450.00, '', NULL);

    UPDATE products SET current_stock = current_stock - 10.000 WHERE id = v_cement_id;
  END IF;

  IF v_motor_id IS NOT NULL THEN
    INSERT INTO sale_items (sale_id, product_id, product_name, base_unit, unit_name, conversion_factor, quantity, base_quantity, unit_price, cost_price_per_base, line_total, serial_numbers, warranty_months)
    VALUES (v_sale_id, v_motor_id, 'Pedrollo Water Pump Motor (1 HP)', 'PIECE', 'PIECE', 1.0000, 1.000, 1.000, 11500.00, 9800.00, 11500.00, 'PED-2026-001', 24);

    UPDATE products SET current_stock = current_stock - 1.000 WHERE id = v_motor_id;
  END IF;

  -- Compute exact sale header totals from inserted items (matches 65950 / 450 / 65500 / 40000 / 25500 on full catalog)
  DECLARE
    v_sale_subtotal NUMERIC(14, 2);
    v_sale_discount NUMERIC(14, 2);
    v_sale_total NUMERIC(14, 2);
    v_sale_paid NUMERIC(14, 2);
    v_sale_due NUMERIC(14, 2);
  BEGIN
    SELECT COALESCE(SUM(line_total), 0.00) INTO v_sale_subtotal FROM sale_items WHERE sale_id = v_sale_id;
    v_sale_discount := LEAST(450.00, ROUND(v_sale_subtotal * 0.05, 2));
    v_sale_total := v_sale_subtotal - v_sale_discount;
    v_sale_paid := LEAST(40000.00, ROUND(v_sale_total * 0.60, 2));
    -- Keep exact 40,000 paid on full demo invoice
    IF v_sale_total = 65500.00 THEN
      v_sale_paid := 40000.00;
    END IF;
    v_sale_due := v_sale_total - v_sale_paid;

    UPDATE sales
    SET subtotal = v_sale_subtotal,
        discount = v_sale_discount,
        total_amount = v_sale_total,
        paid_amount = v_sale_paid,
        due_amount = v_sale_due,
        previous_due = v_customer_bal,
        current_total_due = v_customer_bal + v_sale_due
    WHERE id = v_sale_id;

    v_customer_bal := v_customer_bal + v_sale_due;
    UPDATE parties SET current_balance = v_customer_bal WHERE id = v_customer_id;

    INSERT INTO ledger_transactions (party_id, type, reference_no, debit, credit, balance_after, note)
    VALUES (v_customer_id, 'SALE', 'INV-DEMO-001', v_sale_total, v_sale_paid, v_customer_bal, 'নমুনা বিক্রয় (ডেমো): INV-DEMO-001');
  END;

  -- 5. Insert 1 Sample Expense
  INSERT INTO expenses (category, amount, description)
  VALUES ('লেবার খরচ', 850.00, 'মাল লোড-আনলোড ও নাস্তা (ডেমো)');
END $$;
