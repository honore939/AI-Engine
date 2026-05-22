'use strict';
/**
 * Seed realistic 12-month historical data for all businesses that have users.
 * Safe to run multiple times — uses INSERT IGNORE / checks before inserting.
 */
const mysql = require('mysql2/promise');

const pool = mysql.createPool({ host: 'localhost', user: 'root', password: '', database: 'optifinance_db' });

// ── helpers ──────────────────────────────────────────────────────────────────
const rand  = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randF = (min, max) => Math.round((Math.random() * (max - min) + min) * 100) / 100;

function monthsAgo(n) {
  const d = new Date();
  d.setMonth(d.getMonth() - n);
  d.setDate(rand(1, 28));
  return d.toISOString().slice(0, 10);
}

// Products per business type
const PRODUCT_TEMPLATES = {
  6: [ // linkerdevsInc (Abdulumadjide) — tech retail
    { name: 'Laptop Dell Inspiron',   category: 'Electronics', buy: 450000, sell: 580000, min: 520000, qty: 15, reorder: 3 },
    { name: 'HP Printer LaserJet',    category: 'Electronics', buy: 85000,  sell: 110000, min: 98000,  qty: 8,  reorder: 2 },
    { name: 'USB Hub 7-Port',         category: 'Accessories', buy: 8000,   sell: 15000,  min: 12000,  qty: 50, reorder: 10 },
    { name: 'HDMI Cable 2m',          category: 'Accessories', buy: 3000,   sell: 6500,   min: 5500,   qty: 80, reorder: 15 },
    { name: 'Wireless Mouse Logitech',category: 'Accessories', buy: 12000,  sell: 22000,  min: 18000,  qty: 30, reorder: 5 },
    { name: 'External HDD 1TB',       category: 'Electronics', buy: 55000,  sell: 78000,  min: 68000,  qty: 12, reorder: 3 },
    { name: 'Web Camera HD',          category: 'Electronics', buy: 18000,  sell: 32000,  min: 27000,  qty: 20, reorder: 4 },
    { name: 'Keyboard Mechanical',    category: 'Accessories', buy: 22000,  sell: 38000,  min: 33000,  qty: 18, reorder: 4 },
  ],
  2: [ // linkerdevsInc (ARASUBIZWA) — electronics
    { name: 'Solar Panel 200W',   category: 'Electronics', buy: 45000, sell: 60000, min: 55000, qty: 20, reorder: 3 },
    { name: 'LED Bulb 12W',       category: 'Electronics', buy: 1500,  sell: 2500,  min: 2100,  qty: 200,reorder: 20 },
    { name: 'Inverter 1000W',     category: 'Electronics', buy: 75000, sell: 98000, min: 88000, qty: 10, reorder: 2 },
    { name: 'Battery 200Ah',      category: 'Electronics', buy: 95000, sell: 130000,min: 115000,qty: 8,  reorder: 2 },
    { name: 'Solar Cable 10m',    category: 'Accessories', buy: 8000,  sell: 14000, min: 12000, qty: 40, reorder: 8 },
  ],
  1: [], // business 1 already has products
  3: [
    { name: 'Ladies Dress',      category: 'Fashion',  buy: 8000,  sell: 18000, min: 14000, qty: 40, reorder: 8 },
    { name: 'Men Suit',          category: 'Fashion',  buy: 25000, sell: 55000, min: 45000, qty: 15, reorder: 3 },
    { name: 'School Uniform',    category: 'Fashion',  buy: 5000,  sell: 12000, min: 10000, qty: 60, reorder: 10 },
    { name: 'Sports Shoes',      category: 'Footwear', buy: 15000, sell: 32000, min: 27000, qty: 25, reorder: 5 },
    { name: 'Handbag Leather',   category: 'Fashion',  buy: 18000, sell: 40000, min: 33000, qty: 20, reorder: 4 },
  ],
  5: [
    { name: 'Notebook A4',      category: 'Stationery', buy: 800,  sell: 1500,  min: 1200,  qty: 200, reorder: 30 },
    { name: 'Ballpoint Pen Box',category: 'Stationery', buy: 2000, sell: 4500,  min: 3800,  qty: 100, reorder: 20 },
    { name: 'Printer Paper A4', category: 'Office',     buy: 5500, sell: 9000,  min: 8000,  qty: 80,  reorder: 15 },
    { name: 'Stapler Heavy',    category: 'Office',     buy: 6000, sell: 12000, min: 10000, qty: 30,  reorder: 5 },
    { name: 'Filing Cabinet',   category: 'Office',     buy: 45000,sell: 75000, min: 65000, qty: 5,   reorder: 1 },
  ],
};

const EXPENSE_CATEGORIES = ['Rent','Utilities','Marketing','Supplies','Transportation','Salaries','Insurance','Other'];

async function seedBusiness(bizId, adminId, products) {
  console.log(`\n── Seeding business ${bizId} ──`);

  // 1. Insert products if not already there
  const [existing] = await pool.execute('SELECT id FROM products WHERE business_id = ?', [bizId]);
  if (existing.length === 0 && products.length > 0) {
    for (const p of products) {
      const sku = `BIZ${bizId}-${p.name.replace(/\s+/g,'').slice(0,8).toUpperCase()}-${Date.now() % 10000}`;
      await pool.execute(
        'INSERT INTO products (business_id,name,category,sku,description,quantity,reorder_level,buy_price,sell_price,min_price,is_active) VALUES (?,?,?,?,?,?,?,?,?,?,1)',
        [bizId, p.name, p.category, sku, p.name, p.qty, p.reorder, p.buy, p.sell, p.min]
      );
    }
    console.log(`  ✓ Inserted ${products.length} products`);
  } else {
    console.log(`  · Products already exist (${existing.length})`);
  }

  // Re-fetch products
  const [prods] = await pool.execute('SELECT * FROM products WHERE business_id = ? AND is_active = 1', [bizId]);
  if (prods.length === 0) { console.log('  ! No products to sell'); return; }

  // 2. Check existing sales count
  const [[{ cnt }]] = await pool.execute('SELECT COUNT(*) as cnt FROM sales WHERE business_id = ?', [bizId]);
  if (cnt >= 24) { console.log(`  · Already has ${cnt} sales, skipping`); return; }

  // 3. Generate 12 months of sales (5-15 sales per month with upward trend)
  let salesCount = 0;
  for (let mo = 11; mo >= 0; mo--) {
    const salesThisMonth = rand(5, 15);
    const growthFactor   = 1 + (11 - mo) * 0.04; // ~4% growth per month
    for (let s = 0; s < salesThisMonth; s++) {
      const saleDate = monthsAgo(mo);
      // Pick 1-3 random products
      const numItems = rand(1, Math.min(3, prods.length));
      let totalAmount = 0;
      const items = [];
      const usedIdx = new Set();
      for (let i = 0; i < numItems; i++) {
        let pi;
        do { pi = rand(0, prods.length - 1); } while (usedIdx.has(pi));
        usedIdx.add(pi);
        const prod = prods[pi];
        const qty = rand(1, 5);
        const price = Math.round(Number(prod.sell_price) * growthFactor);
        const lineTotal = qty * price;
        totalAmount += lineTotal;
        items.push({ product_id: prod.id, qty, price, lineTotal });
      }
      const [saleResult] = await pool.execute(
        'INSERT INTO sales (business_id,recorded_by,total_amount,discount_total,sale_date,payment_method,notes) VALUES (?,?,?,0,?,?,?)',
        [bizId, adminId, totalAmount, saleDate, 'Cash', `Sale #${salesCount + 1}`]
      );
      const saleId = saleResult.insertId;
      for (const it of items) {
        await pool.execute(
          'INSERT INTO sale_items (sale_id,product_id,quantity,original_price,negotiated_price,discount_pct,line_total) VALUES (?,?,?,?,?,0,?)',
          [saleId, it.product_id, it.qty, it.price, it.price, it.lineTotal]
        );
      }
      salesCount++;
    }
  }
  console.log(`  ✓ Inserted ${salesCount} sales`);

  // 4. Generate 12 months of expenses (2-5 per month)
  let expCount = 0;
  const [[{ eCnt }]] = await pool.execute('SELECT COUNT(*) as eCnt FROM expenses WHERE business_id = ?', [bizId]);
  if (eCnt < 10) {
    for (let mo = 11; mo >= 0; mo--) {
      const expPerMonth = rand(2, 5);
      for (let e = 0; e < expPerMonth; e++) {
        const cat    = EXPENSE_CATEGORIES[rand(0, EXPENSE_CATEGORIES.length - 1)];
        const amount = rand(3000, 50000);
        const date   = monthsAgo(mo);
        await pool.execute(
          'INSERT INTO expenses (business_id,category,amount,payment_method,expense_date,recorded_by) VALUES (?,?,?,?,?,?)',
          [bizId, cat, amount, 'Cash', date, adminId]
        );
        expCount++;
      }
    }
    console.log(`  ✓ Inserted ${expCount} expenses`);
  } else {
    console.log(`  · Expenses already exist (${eCnt})`);
  }
}

async function main() {
  console.log('Starting seed...\n');

  // Business configs: [bizId, adminUserId, products]
  const configs = [
    [6, 7, PRODUCT_TEMPLATES[6]],  // Abdulumadjide — linkerdevsInc
    [2, 2, PRODUCT_TEMPLATES[2]],  // ARASUBIZWA
    [3, 4, PRODUCT_TEMPLATES[3]],  // igisubizo fashion
    [5, 6, PRODUCT_TEMPLATES[5]],  // Honoline Ltd
    [1, 1, PRODUCT_TEMPLATES[1]],  // Demo Business (products exist)
  ];

  for (const [bizId, adminId, prods] of configs) {
    try {
      await seedBusiness(bizId, adminId, prods);
    } catch (err) {
      console.error(`  ✗ Error seeding business ${bizId}:`, err.message);
    }
  }

  console.log('\n✅ Seed complete!');
  await pool.end();
}

main().catch(err => { console.error(err); process.exit(1); });
