// Mock data for products
export const products = [
  {
    id: '1',
    name: 'Telefoni ya Apple iPhone 15',
    category: 'Ibikoresho bya tekinoroji',
    sku: 'IP15-001',
    buyPrice: 800,
    sellPrice: 1200,
    quantity: 25,
    description: 'Telefoni nziza ya iPhone ifite ibintu byinshi',
    supplier: 'Apple Inc.',
    dateAdded: '2024-01-15',
    status: 'Irahari'
  },
  {
    id: '2',
    name: 'Telefoni ya Samsung Galaxy S24',
    category: 'Ibikoresho bya tekinoroji',
    sku: 'SG24-002',
    buyPrice: 700,
    sellPrice: 1100,
    quantity: 18,
    description: 'Telefoni nziza ya Android',
    supplier: 'Samsung Electronics',
    dateAdded: '2024-01-20',
    status: 'Irahari'
  },
  {
    id: '3',
    name: 'Mudasobwa MacBook Air M3',
    category: 'Mudasobwa',
    sku: 'MBA-003',
    buyPrice: 1000,
    sellPrice: 1500,
    quantity: 12,
    description: 'Mudasobwa yoroshye ifite chip ya M3',
    supplier: 'Apple Inc.',
    dateAdded: '2024-02-01',
    status: 'Irahari'
  }
];

// Mock data for transactions
export const transactions = [
  {
    id: '1',
    type: 'igurisha',
    productId: '1',
    productName: 'Telefoni ya Apple iPhone 15',
    quantity: 2,
    unitPrice: 1200,
    totalAmount: 2400,
    customerName: 'ARASUBIZWA Honore',
    date: '2024-01-25',
    status: 'Byarangiye'
  },
  {
    id: '2',
    type: 'kugura',
    productId: '2',
    productName: 'Telefoni ya Samsung Galaxy S24',
    quantity: 10,
    unitPrice: 700,
    totalAmount: 7000,
    supplierName: 'Samsung Electronics',
    date: '2024-01-22',
    status: 'Byarangiye'
  },
  {
    id: '3',
    type: 'igurisha',
    productId: '3',
    productName: 'Mudasobwa MacBook Air M3',
    quantity: 1,
    unitPrice: 1500,
    totalAmount: 1500,
    customerName: 'UWIMANA Marie',
    date: '2024-02-05',
    status: 'Byarangiye'
  }
];

// Mock data for expenses
export const expenses = [
  {
    id: '1',
    category: 'Ubukode',
    description: 'Ubukode bw\'ibiro mu kwezi kwa mbere',
    amount: 2000,
    date: '2024-01-01',
    paymentMethod: 'Kohereza mu banki',
    status: 'Byishyuwe'
  },
  {
    id: '2',
    category: 'Amashanyarazi',
    description: 'Fagitire y\'amashanyarazi',
    amount: 150,
    date: '2024-01-15',
    paymentMethod: 'Ikarita y\'inguzanyo',
    status: 'Byishyuwe'
  },
  {
    id: '3',
    category: 'Kwamamaza',
    description: 'Kwamamaza ku mbuga nkoranyambaga',
    amount: 500,
    date: '2024-01-20',
    paymentMethod: 'PayPal',
    status: 'Byishyuwe'
  },
  {
    id: '4',
    category: 'Ibikoresho',
    description: 'Ibikoresho by\'ibiro n\'impapuro',
    amount: 200,
    date: '2024-02-01',
    paymentMethod: 'Amafaranga',
    status: 'Byishyuwe'
  }
];

// Business types
export const businessTypes = [
  'Ubucuruzi',
  'Serivisi',
  'Ubuhinzi',
  'Inganda',
  'Ubwubatsi',
  'Ibiryo',
  'Ubuvuzi',
  'Uburezi',
  'Ikoranabuhanga',
  'Ubundi'
];

// Currencies
export const currencies = [
  { code: 'RWF', name: 'Amafaranga y\'u Rwanda', symbol: 'RWF' },
  { code: 'USD', name: 'Amadolari y\'Amerika', symbol: '$' },
  { code: 'EUR', name: 'Amayero', symbol: '€' },
  { code: 'KES', name: 'Amafaranga ya Kenya', symbol: 'KSh' },
  { code: 'UGX', name: 'Amafaranga ya Uganda', symbol: 'UGX' },
  { code: 'TZS', name: 'Amafaranga ya Tanzania', symbol: 'TSh' }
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
      type: 'igurisha',
      description: 'Igurisha iPhone 15 kuri ARASUBIZWA Honore',
      amount: 1200,
      timestamp: '2024-02-10T14:32:00'
    },
    {
      id: 2,
      type: 'amafaranga_yasohotse',
      description: 'Kugura ibikoresho by\'ibiro',
      amount: -200,
      timestamp: '2024-02-10T11:15:00'
    },
    {
      id: 3,
      type: 'igurisha',
      description: 'Igurisha MacBook Air kuri UWIMANA Marie',
      amount: 1500,
      timestamp: '2024-02-09T16:45:00'
    }
  ]
};

// Notifications system for manager
export const notifications = [
  {
    id: 1,
    type: 'info',
    title: 'Amakuru mashya',
    message: 'Sisitemu izakorwa maintenance ejo nijoro saa 4.',
    time: '2 amasaha ashize',
    unread: true,
    priority: 'normal',
    recipients: ['all']
  },
  {
    id: 2,
    type: 'success',
    title: 'Igurisha ryagenze neza',
    message: 'Igurisha rya iPhone 15 ryarangiye neza.',
    time: '5 amasaha ashize',
    unread: true,
    priority: 'normal',
    recipients: ['sales_team']
  },
  {
    id: 3,
    type: 'warning',
    title: 'Ibicuruzwa bigiye kurangira',
    message: 'Samsung Galaxy S24 igiye kurangira (18 gusa bisigaye).',
    time: '1 umunsi ushize',
    unread: true,
    priority: 'high',
    recipients: ['inventory_team', 'manager']
  }
];

// Employee data for notifications
export const employees = [
  {
    id: '1',
    name: 'ARASUBIZWA Honore',
    email: 'honore@tradeflow.rw',
    phone: '+250790251138',
    role: 'Umuyobozi',
    department: 'Ubuyobozi',
    avatar: '/kivumu.jpg'
  },
  {
    id: '2',
    name: 'UWIMANA Marie',
    email: 'marie@tradeflow.rw',
    phone: '+250788123456',
    role: 'Umukozi w\'igurisha',
    department: 'Igurisha',
    avatar: 'https://images.pexels.com/photos/2379005/pexels-photo-2379005.jpeg?auto=compress&cs=tinysrgb&w=150'
  },
  {
    id: '3',
    name: 'NIYONZIMA Jean',
    email: 'jean@tradeflow.rw',
    phone: '+250787654321',
    role: 'Umukozi w\'ububiko',
    department: 'Ububiko',
    avatar: 'https://images.pexels.com/photos/2379005/pexels-photo-2379005.jpeg?auto=compress&cs=tinysrgb&w=150'
  }
];