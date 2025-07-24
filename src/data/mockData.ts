// Mock data for products
export const products = [
  {
    id: '1',
    name: 'Apple iPhone 15',
    category: 'Electronics',
    sku: 'IP15-001',
    buyPrice: 800,
    sellPrice: 1200,
    quantity: 25,
    description: 'Latest iPhone model with advanced features',
    supplier: 'Apple Inc.',
    dateAdded: '2024-01-15',
    status: 'Active'
  },
  {
    id: '2',
    name: 'Samsung Galaxy S24',
    category: 'Electronics',
    sku: 'SG24-002',
    buyPrice: 700,
    sellPrice: 1100,
    quantity: 18,
    description: 'Premium Android smartphone',
    supplier: 'Samsung Electronics',
    dateAdded: '2024-01-20',
    status: 'Active'
  },
  {
    id: '3',
    name: 'MacBook Air M3',
    category: 'Computers',
    sku: 'MBA-003',
    buyPrice: 1000,
    sellPrice: 1500,
    quantity: 12,
    description: 'Lightweight laptop with M3 chip',
    supplier: 'Apple Inc.',
    dateAdded: '2024-02-01',
    status: 'Active'
  }
];

// Mock data for transactions
export const transactions = [
  {
    id: '1',
    type: 'sale',
    productId: '1',
    productName: 'Apple iPhone 15',
    quantity: 2,
    unitPrice: 1200,
    totalAmount: 2400,
    customerName: 'John Doe',
    date: '2024-01-25',
    status: 'Completed'
  },
  {
    id: '2',
    type: 'purchase',
    productId: '2',
    productName: 'Samsung Galaxy S24',
    quantity: 10,
    unitPrice: 700,
    totalAmount: 7000,
    supplierName: 'Samsung Electronics',
    date: '2024-01-22',
    status: 'Completed'
  },
  {
    id: '3',
    type: 'sale',
    productId: '3',
    productName: 'MacBook Air M3',
    quantity: 1,
    unitPrice: 1500,
    totalAmount: 1500,
    customerName: 'Jane Smith',
    date: '2024-02-05',
    status: 'Completed'
  }
];

// Mock data for expenses
export const expenses = [
  {
    id: '1',
    category: 'Rent',
    description: 'Office rent for January',
    amount: 2000,
    date: '2024-01-01',
    paymentMethod: 'Bank Transfer',
    status: 'Paid'
  },
  {
    id: '2',
    category: 'Utilities',
    description: 'Electricity bill',
    amount: 150,
    date: '2024-01-15',
    paymentMethod: 'Credit Card',
    status: 'Paid'
  },
  {
    id: '3',
    category: 'Marketing',
    description: 'Social media advertising',
    amount: 500,
    date: '2024-01-20',
    paymentMethod: 'PayPal',
    status: 'Paid'
  },
  {
    id: '4',
    category: 'Supplies',
    description: 'Office supplies and stationery',
    amount: 200,
    date: '2024-02-01',
    paymentMethod: 'Cash',
    status: 'Paid'
  }
];

// Dashboard statistics
export const dashboardStats = {
  totalRevenue: 45600,
  totalExpenses: 12850,
  netProfit: 32750,
  totalProducts: 55,
  totalTransactions: 128,
  monthlyGrowth: 12.5,
  recentTransactions: [
    {
      id: 1,
      type: 'sale',
      description: 'Sale of iPhone 15 to John Doe',
      amount: 1200,
      timestamp: '2024-02-10T14:32:00'
    },
    {
      id: 2,
      type: 'expense',
      description: 'Office supplies purchase',
      amount: -200,
      timestamp: '2024-02-10T11:15:00'
    },
    {
      id: 3,
      type: 'sale',
      description: 'MacBook Air sale to Jane Smith',
      amount: 1500,
      timestamp: '2024-02-09T16:45:00'
    }
  ]
};