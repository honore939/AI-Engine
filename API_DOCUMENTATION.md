# OptiFinance API Documentation

## New Features Implementation

### 1. Delete Product from Sale (Role-Based Access)

**Endpoint**: `DELETE /api/sales/:saleId/items/:itemId`

**Authorization**: `manager`, `admin` only

**Description**: Removes a product from a recorded sale and restores the inventory quantity.

**Request Parameters**:
- `saleId` (path) - ID of the sale
- `itemId` (path) - ID of the sale item to remove

**Response**:
```json
{
  "ok": true,
  "message": "Product removed from sale successfully.",
  "removed": {
    "itemId": 1,
    "productId": 5,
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

**Features**:
- ✅ Restores product quantity to inventory
- ✅ Updates sale totals and discounts
- ✅ Deletes related price negotiation records
- ✅ Soft-deletes sale if no items remain
- ✅ Transaction-based for data integrity

---

### 2. Profit/Loss Reports

#### A. Income Statement

**Endpoint**: `GET /api/reports/income-statement`

**Authorization**: `manager`, `admin` only

**Query Parameters**:
- `year` (optional) - Filter by year (default: current year)
- `month` (optional) - Filter by month (1-12)

**Response**:
```json
{
  "ok": true,
  "revenue": 150000,
  "netRevenue": 145000,
  "discounts": 5000,
  "cogs": 60000,
  "grossProfit": 85000,
  "expenses": [
    { "category": "Salaries", "total": 20000 },
    { "category": "Rent", "total": 10000 }
  ],
  "operatingExpenses": 30000,
  "totalExpenses": 90000,
  "netProfit": 55000,
  "totalProducts": 25,
  "margin": 37
}
```

#### B. Detailed Profit/Loss Report

**Endpoint**: `GET /api/reports/profit-loss`

**Authorization**: `manager`, `admin` only

**Query Parameters**:
- `year` (optional) - Filter by year
- `month` (optional) - Filter by month

**Response**:
```json
{
  "ok": true,
  "period": { "year": 2025, "month": "full-year" },
  "revenue": {
    "gross": 150000,
    "netAfterDiscounts": 145000,
    "discounts": 5000
  },
  "costOfGoodsSold": {
    "total": 60000,
    "percentage": 40.00
  },
  "grossProfit": {
    "amount": 85000,
    "percentage": 58.62
  },
  "operatingExpenses": {
    "total": 30000,
    "breakdown": [
      { "category": "Salaries", "total": 20000 },
      { "category": "Rent", "total": 10000 }
    ],
    "percentage": 20.69
  },
  "netProfit": {
    "amount": 55000,
    "percentage": 37.93
  }
}
```

#### C. Product Profit Analysis

**Endpoint**: `GET /api/reports/product-profit`

**Authorization**: `manager`, `admin` only

**Query Parameters**:
- `year` (optional) - Filter by year
- `month` (optional) - Filter by month

**Response**:
```json
{
  "ok": true,
  "period": { "year": 2025, "month": "full-year" },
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
    }
  ],
  "summary": {
    "totalProducts": 5,
    "topByProfit": [
      { "name": "Laptop", "profit": 3000 }
    ],
    "topByMargin": [
      { "name": "Software", "profitMargin": 75.00 }
    ]
  }
}
```

#### D. Monthly Comparison

**Endpoint**: `GET /api/reports/monthly-comparison`

**Authorization**: `manager`, `admin` only

**Response**:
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

### 3. Role-Based Access Control Summary

| Endpoint | Employee | Manager | Admin |
|----------|----------|---------|-------|
| DELETE /api/sales/:saleId/items/:itemId | ❌ | ✅ | ✅ |
| GET /api/reports/dashboard | ✅ | ✅ | ✅ |
| GET /api/reports/profit-loss | ❌ | ✅ | ✅ |
| GET /api/reports/income-statement | ❌ | ✅ | ✅ |
| GET /api/reports/product-profit | ❌ | ✅ | ✅ |
| GET /api/reports/monthly-comparison | ❌ | ✅ | ✅ |
| GET /api/reports/ai-analysis | ❌ | ✅ | ✅ |
| GET /api/reports/blockchain-audit | ❌ | ❌ | ✅ |
| POST /api/reports/send-whatsapp | ❌ | ❌ | ✅ |

---

### 4. Database Schema Changes

No new tables were added. The implementation uses existing tables:
- `sales` - Sale header records
- `sale_items` - Individual line items with pricing
- `products` - Product inventory with buy/sell prices
- `expenses` - Operating expense tracking
- `price_negotiations` - Price negotiation history
- `business_analytics` - Analytics cache

**Key Calculations**:
- **COGS (Cost of Goods Sold)**: `SUM(quantity * product.buy_price)`
- **Gross Profit**: `Revenue - COGS`
- **Net Profit**: `Gross Profit - Operating Expenses`
- **Profit Margin**: `(Net Profit / Revenue) * 100`

---

### 5. Transaction Safety

All operations that modify multiple tables are wrapped in transactions:
- Delete sale item ✅
- Create sale ✅
- Sync offline sales ✅

This ensures data consistency and prevents partial failures.

---

### 6. Features Overview

✅ **Delete Products from Sales**
- Removes line items from sales records
- Automatically restores inventory
- Updates sale totals and discounts
- Manager/Admin only access

✅ **Comprehensive Profit/Loss Calculations**
- Income statement (revenue, expenses, profit)
- Product profitability analysis by SKU
- Monthly comparisons with trend analysis
- Breakdown by expense category

✅ **Role-Based Report Access**
- Employees see only dashboard
- Managers see financial reports & analytics
- Admins see blockchain audit trails & distribution

✅ **Accurate COGS Tracking**
- Uses product buy_price for cost calculation
- Tracks per-item during sales recording
- Considers negotiated pricing

---

## Usage Examples

### 1. Delete a Product from a Sale

```bash
curl -X DELETE \
  http://localhost:5001/api/sales/1/items/5 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 2. Get Profit/Loss Report

```bash
curl -X GET \
  "http://localhost:5001/api/reports/profit-loss?year=2025&month=5" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 3. Get Product Profit Analysis

```bash
curl -X GET \
  "http://localhost:5001/api/reports/product-profit?year=2025" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 4. Compare Months

```bash
curl -X GET \
  "http://localhost:5001/api/reports/monthly-comparison" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Error Handling

All endpoints return consistent error responses:

```json
{
  "ok": false,
  "message": "Descriptive error message"
}
```

Status codes:
- `200` - Success
- `400` - Bad request
- `401` - Not authenticated
- `403` - Access denied (insufficient role)
- `404` - Resource not found
- `500` - Server error

---

## Subscription & Access

All endpoints require:
1. Valid JWT authentication token
2. Active business subscription
3. Appropriate role permissions

The `requireActiveSubscription` middleware checks:
- Subscription exists
- Subscription is not expired (unless user is admin)
- Returns 402 if subscription expired

---

## Performance Considerations

- Reports use indexed columns: `business_id`, `business_id + sale_date`
- Queries include `LIMIT` clauses where appropriate
- Aggregation queries use efficient GROUP BY
- Results are cached in `business_analytics` table

---

## Future Enhancements

- [ ] PDF report generation and download
- [ ] Email report delivery
- [ ] Custom date range selection
- [ ] Export to Excel/CSV
- [ ] Real-time profit margin alerts
- [ ] Inventory valuation (FIFO/LIFO)
- [ ] Budget vs Actual comparison
