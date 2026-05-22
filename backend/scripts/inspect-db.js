'use strict';
const mysql = require('mysql2/promise');

async function main() {
  const pool = await mysql.createPool({ host: 'localhost', user: 'root', password: '', database: 'optifinance_db' });

  const [b6] = await pool.execute('SELECT * FROM businesses WHERE id = 6');
  console.log('=== BUSINESS 6 ===');
  console.log(JSON.stringify(b6, null, 2));

  const [si] = await pool.execute('SELECT * FROM sale_items LIMIT 10');
  console.log('\n=== SALE ITEMS ===');
  console.log(JSON.stringify(si, null, 2));

  const [m] = await pool.execute(
    'SELECT business_id, DATE_FORMAT(sale_date, \'%Y-%m\') as month, COUNT(*) as cnt, SUM(total_amount) as rev FROM sales GROUP BY business_id, month ORDER BY business_id, month'
  );
  console.log('\n=== MONTHLY SALES ===');
  console.log(JSON.stringify(m, null, 2));

  const [exp] = await pool.execute(
    'SELECT business_id, DATE_FORMAT(expense_date, \'%Y-%m\') as month, SUM(amount) as total FROM expenses GROUP BY business_id, month ORDER BY business_id, month'
  );
  console.log('\n=== MONTHLY EXPENSES ===');
  console.log(JSON.stringify(exp, null, 2));

  pool.end();
}

main().catch(console.error);
