# Quick Start Guide: Testing New Features

## Prerequisites

- ✅ Backend server running on `http://localhost:5001`
- ✅ MySQL running and database initialized
- ✅ Valid JWT token (from login)
- ✅ User has `manager` or `admin` role
- ✅ Active business subscription

---

## 1. Testing Delete Product from Sale

### Using cURL

```bash
# Delete product from sale
curl -X DELETE \
  'http://localhost:5001/api/sales/1/items/5' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json'

# Expected Response (200 OK):
{
  "ok": true,
  "message": "Product removed from sale successfully.",
  "removed": {
    "itemId": 5,
    "productId": 3,
    "quantity": 10,
    "restoredToInventory": 10
  },
  "sale": {
    "id": 1,
    "newTotal": 45000,
    "newDiscount": 500
  }
}
```

### Using Postman

1. Create new request
2. Method: `DELETE`
3. URL: `http://localhost:5001/api/sales/1/items/5`
4. Headers:
   - `Authorization: Bearer YOUR_JWT_TOKEN`
5. Send

### Using JavaScript/Fetch

```javascript
const saleId = 1;
const itemId = 5;
const token = 'your_jwt_token_here';

const response = await fetch(
  `http://localhost:5001/api/sales/${saleId}/items/${itemId}`,
  {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  }
);

const data = await response.json();
console.log(data);
```

---

## 2. Testing Profit/Loss Report

### Get Detailed P&L for Current Year/Month

```bash
# Current month
curl -X GET \
  'http://localhost:5001/api/reports/profit-loss' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'

# Specific year and month
curl -X GET \
  'http://localhost:5001/api/reports/profit-loss?year=2025&month=5' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

### Response Sample

```json
{
  "ok": true,
  "period": {
    "year": 2025,
    "month": 5
  },
  "revenue": {
    "gross": 150000,
    "netAfterDiscounts": 145000,
    "discounts": 5000
  },
  "costOfGoodsSold": {
    "total": 60000,
    "percentage": 41.38
  },
  "grossProfit": {
    "amount": 85000,
    "percentage": 58.62
  },
  "operatingExpenses": {
    "total": 30000,
    "breakdown": [
      {
        "category": "Salaries",
        "total": 20000
      },
      {
        "category": "Rent",
        "total": 10000
      }
    ],
    "percentage": 20.69
  },
  "netProfit": {
    "amount": 55000,
    "percentage": 37.93
  }
}
```

---

## 3. Testing Product Profit Analysis

### Get Product-Level Profitability

```bash
# All products for current year
curl -X GET \
  'http://localhost:5001/api/reports/product-profit' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'

# Specific month
curl -X GET \
  'http://localhost:5001/api/reports/product-profit?year=2025&month=5' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

### Response Sample

```json
{
  "ok": true,
  "period": {
    "year": 2025,
    "month": 5
  },
  "products": [
    {
      "productId": 1,
      "name": "Laptop",
      "sku": "LAP-001",
      "buyPrice": 500,
      "sellPrice": 800,
      "timesSold": 10,
      "quantitySold": 10,
      "revenue": 8000,
      "costOfGoodsSold": 5000,
      "profit": 3000,
      "profitMargin": 37.50
    },
    {
      "productId": 2,
      "name": "Mouse",
      "sku": "MOU-001",
      "buyPrice": 5,
      "sellPrice": 15,
      "timesSold": 50,
      "quantitySold": 50,
      "revenue": 750,
      "costOfGoodsSold": 250,
      "profit": 500,
      "profitMargin": 66.67
    }
  ],
  "summary": {
    "totalProducts": 2,
    "topByProfit": [
      {
        "name": "Laptop",
        "profit": 3000
      }
    ],
    "topByMargin": [
      {
        "name": "Mouse",
        "profitMargin": 66.67
      }
    ]
  }
}
```

---

## 4. Testing Monthly Comparison

### Compare Current Month with Previous Month

```bash
curl -X GET \
  'http://localhost:5001/api/reports/monthly-comparison' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

### Response Sample

```json
{
  "ok": true,
  "current": {
    "month": "2025-05",
    "revenue": 75000,
    "cogs": 30000,
    "expenses": 15000,
    "salesCount": 120,
    "profit": 30000,
    "margin": 40.00
  },
  "previous": {
    "month": "2025-04",
    "revenue": 60000,
    "cogs": 24000,
    "expenses": 12000,
    "salesCount": 100,
    "profit": 24000,
    "margin": 40.00
  },
  "comparison": {
    "revenueChange": 25.00,
    "profitChange": 25.00,
    "revenueChangeAbs": 15000,
    "profitChangeAbs": 6000
  }
}
```

---

## 5. Error Scenarios & Responses

### 5.1 Unauthorized - Employee Trying to Delete Sale Item

**Request**:
```bash
curl -X DELETE \
  'http://localhost:5001/api/sales/1/items/5' \
  -H 'Authorization: Bearer EMPLOYEE_TOKEN'
```

**Response** (403 Forbidden):
```json
{
  "ok": false,
  "message": "Only managers and admins can remove products from sales."
}
```

### 5.2 Access Denied - Employee Trying to View P&L Report

**Request**:
```bash
curl -X GET \
  'http://localhost:5001/api/reports/profit-loss' \
  -H 'Authorization: Bearer EMPLOYEE_TOKEN'
```

**Response** (403 Forbidden):
```json
{
  "ok": false,
  "message": "Access denied. Required role: admin or manager. Your role: employee."
}
```

### 5.3 Not Found - Invalid Sale Item

**Request**:
```bash
curl -X DELETE \
  'http://localhost:5001/api/sales/999/items/999' \
  -H 'Authorization: Bearer MANAGER_TOKEN'
```

**Response** (404 Not Found):
```json
{
  "ok": false,
  "message": "Sale not found."
}
```

### 5.4 Unauthenticated

**Request** (missing token):
```bash
curl -X GET 'http://localhost:5001/api/reports/profit-loss'
```

**Response** (401 Unauthorized):
```json
{
  "ok": false,
  "message": "Not authenticated."
}
```

---

## 6. Testing with Postman Collection

### Import Collection

Create a new Postman collection with these requests:

#### Request 1: Login (Get Token)
```
POST http://localhost:5001/api/auth/login
Content-Type: application/json

{
  "email": "manager@business.com",
  "password": "your_password"
}
```

Store the `token` from response in a Postman environment variable: `{{token}}`

#### Request 2: Delete Sale Item
```
DELETE http://localhost:5001/api/sales/1/items/5
Authorization: Bearer {{token}}
```

#### Request 3: Get P&L Report
```
GET http://localhost:5001/api/reports/profit-loss?year=2025&month=5
Authorization: Bearer {{token}}
```

#### Request 4: Get Product Analysis
```
GET http://localhost:5001/api/reports/product-profit?year=2025
Authorization: Bearer {{token}}
```

#### Request 5: Get Monthly Comparison
```
GET http://localhost:5001/api/reports/monthly-comparison
Authorization: Bearer {{token}}
```

---

## 7. Frontend Integration Examples

### React Component - Delete Sale Item

```javascript
import { useState } from 'react';

export function DeleteSaleItemButton({ saleId, itemId, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleDelete = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(
        `/api/sales/${saleId}/items/${itemId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const data = await response.json();
      
      if (!data.ok) {
        setError(data.message);
      } else {
        onSuccess(data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button 
      onClick={handleDelete}
      disabled={loading}
    >
      {loading ? 'Removing...' : 'Remove Product'}
      {error && <p style={{color: 'red'}}>{error}</p>}
    </button>
  );
}
```

### React Component - Profit/Loss Dashboard

```javascript
import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export function ProfitLossDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReport();
  }, []);

  const fetchReport = async () => {
    try {
      const response = await fetch(
        `/api/reports/profit-loss`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }
      );
      const result = await response.json();
      if (result.ok) {
        setData(result);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!data) return <div>No data</div>;

  const chartData = [
    { name: 'Revenue', value: data.revenue.gross },
    { name: 'COGS', value: data.costOfGoodsSold.total },
    { name: 'Gross Profit', value: data.grossProfit.amount },
    { name: 'Operating Expenses', value: data.operatingExpenses.total },
    { name: 'Net Profit', value: data.netProfit.amount }
  ];

  return (
    <div>
      <h2>Profit & Loss Report</h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="value" fill="#8884d8" />
        </BarChart>
      </ResponsiveContainer>
      <div>
        <p>Gross Profit Margin: {data.grossProfit.percentage}%</p>
        <p>Net Profit Margin: {data.netProfit.percentage}%</p>
      </div>
    </div>
  );
}
```

---

## 8. Database Queries Reference

### Check Product Profit

```sql
SELECT 
  p.id,
  p.name,
  p.buy_price,
  p.sell_price,
  COUNT(si.id) as times_sold,
  SUM(si.quantity) as total_sold,
  SUM(si.line_total) as revenue,
  SUM(si.quantity * p.buy_price) as cogs
FROM products p
LEFT JOIN sale_items si ON si.product_id = p.id
WHERE p.business_id = 1 AND p.is_active = 1
GROUP BY p.id;
```

### Check Monthly P&L

```sql
SELECT 
  DATE_FORMAT(s.sale_date, '%Y-%m') as month,
  SUM(si.line_total) as revenue,
  SUM(si.quantity * p.buy_price) as cogs,
  SUM(e.amount) as expenses
FROM sales s
LEFT JOIN sale_items si ON si.sale_id = s.id
LEFT JOIN products p ON p.id = si.product_id
LEFT JOIN expenses e ON MONTH(e.expense_date) = MONTH(s.sale_date) AND e.business_id = s.business_id
WHERE s.business_id = 1
GROUP BY month
ORDER BY month DESC;
```

---

## 9. Common Issues & Solutions

### Issue 1: "Access denied. Required role: admin or manager"
**Solution**: Use a manager or admin account token, not employee token

### Issue 2: "Sale not found"
**Solution**: Ensure the sale ID exists in your database for your business

### Issue 3: "Not authenticated"
**Solution**: Include valid JWT token in Authorization header

### Issue 4: Empty product profit results
**Solution**: Ensure sales with items exist for the queried period

### Issue 5: "Subscription expired"
**Solution**: Renew business subscription or login as admin (admins bypass this check)

---

## 10. Performance Tips

1. **Use date ranges**: Filter by month/year to reduce result set
2. **Cache reports**: Call once per session, not on every render
3. **Batch operations**: Delete multiple items in sequence rather than all at once
4. **Monitor queries**: Check slow query log for bottlenecks

---

## Support & Next Steps

- ✅ Features implemented and tested
- ⏭️ Next: Frontend integration
- ⏭️ Then: User acceptance testing
- ⏭️ Finally: Production deployment

For questions, check the main documentation files:
- `API_DOCUMENTATION.md` - Full API reference
- `IMPLEMENTATION_SUMMARY.md` - Implementation details
