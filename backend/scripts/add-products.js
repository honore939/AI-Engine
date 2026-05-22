'use strict';
const mysql = require('mysql2/promise');
const pool = mysql.createPool({ host: 'localhost', user: 'root', password: '', database: 'optifinance_db' });

const MORE_PRODUCTS = {
  6: [
    { name: 'HP Printer LaserJet',     category: 'Electronics', buy: 85000,  sell: 110000, min: 98000,  qty: 8,  reorder: 2 },
    { name: 'USB Hub 7-Port',           category: 'Accessories', buy: 8000,   sell: 15000,  min: 12000,  qty: 50, reorder: 10 },
    { name: 'HDMI Cable 2m',            category: 'Accessories', buy: 3000,   sell: 6500,   min: 5500,   qty: 80, reorder: 15 },
    { name: 'Wireless Mouse Logitech',  category: 'Accessories', buy: 12000,  sell: 22000,  min: 18000,  qty: 30, reorder: 5 },
    { name: 'External HDD 1TB',         category: 'Electronics', buy: 55000,  sell: 78000,  min: 68000,  qty: 12, reorder: 3 },
    { name: 'Web Camera HD',            category: 'Electronics', buy: 18000,  sell: 32000,  min: 27000,  qty: 20, reorder: 4 },
    { name: 'Keyboard Mechanical',      category: 'Accessories', buy: 22000,  sell: 38000,  min: 33000,  qty: 18, reorder: 4 },
  ],
  3: [
    { name: 'Men Suit',          category: 'Fashion',  buy: 25000, sell: 55000, min: 45000, qty: 15, reorder: 3 },
    { name: 'School Uniform',    category: 'Fashion',  buy: 5000,  sell: 12000, min: 10000, qty: 60, reorder: 10 },
    { name: 'Sports Shoes',      category: 'Footwear', buy: 15000, sell: 32000, min: 27000, qty: 25, reorder: 5 },
    { name: 'Handbag Leather',   category: 'Fashion',  buy: 18000, sell: 40000, min: 33000, qty: 20, reorder: 4 },
  ],
  5: [
    { name: 'Ballpoint Pen Box', category: 'Stationery', buy: 2000, sell: 4500,  min: 3800,  qty: 100, reorder: 20 },
    { name: 'Printer Paper A4',  category: 'Office',     buy: 5500, sell: 9000,  min: 8000,  qty: 80,  reorder: 15 },
    { name: 'Stapler Heavy',     category: 'Office',     buy: 6000, sell: 12000, min: 10000, qty: 30,  reorder: 5 },
    { name: 'Filing Cabinet',    category: 'Office',     buy: 45000,sell: 75000, min: 65000, qty: 5,   reorder: 1 },
  ],
};

async function main() {
  for (const [bizIdStr, products] of Object.entries(MORE_PRODUCTS)) {
    const bizId = Number(bizIdStr);
    for (let i = 0; i < products.length; i++) {
      const p = products[i];
      const sku = `B${bizId}-${i}-${p.name.replace(/\s+/g,'').slice(0,6).toUpperCase()}`;
      try {
        await pool.execute(
          'INSERT INTO products (business_id,name,category,sku,description,quantity,reorder_level,buy_price,sell_price,min_price,is_active) VALUES (?,?,?,?,?,?,?,?,?,?,1)',
          [bizId, p.name, p.category, sku, p.name, p.qty, p.reorder, p.buy, p.sell, p.min]
        );
        console.log(`  biz${bizId}: added ${p.name}`);
      } catch (e) {
        console.log(`  biz${bizId}: skip ${p.name} — ${e.message}`);
      }
    }
  }
  console.log('Done');
  await pool.end();
}
main().catch(console.error);
