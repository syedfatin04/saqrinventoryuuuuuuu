// Mock data initialization and utilities

import { ENHANCED_MOCK_DATA } from './enhancedMockData';

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  balance: number;
  createdAt: string;
}

export interface Vendor {
  id: string;
  name: string;
  email: string;
  phone: string;
  balance: number;
  createdAt: string;
  address?: string;
  paymentTerms?: string;
}

export interface Item {
  id: string;
  name: string;
  sku: string;
  category: string;
  stock: number;
  reorderPoint: number;
  price: number;
  cost: number;
  warehouse: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  date: string;
  dueDate: string;
  items: { itemId: string; itemName: string; quantity: number; price: number; total: number }[];
  subtotal: number;
  tax: number;
  total: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  paidAmount: number;
}

export interface Bill {
  id: string;
  billNumber: string;
  vendorId: string;
  vendorName: string;
  date: string;
  dueDate: string;
  items: { itemId: string; itemName: string; quantity: number; cost: number; total: number }[];
  subtotal: number;
  tax: number;
  total: number;
  status: 'pending' | 'paid' | 'overdue';
  paidAmount: number;
  purchaseOrderId?: string;
  goodsReceivedId?: string;
  purchaseOrderNumber?: string;
  notes?: string;
  createdBy?: string;
  approvedBy?: string;
  department?: string;
  category?: string;
  paymentTerms?: string;
  referenceNumber?: string;
}

export interface GRN {
  id: string;
  grnNumber: string;
  purchaseOrderId: string;
  purchaseOrderNumber: string;
  vendorId: string;
  vendorName: string;
  vendorEmail: string;
  vendorPhone: string;
  warehouseId: string;
  warehouseName: string;
  receiveDate: string;
  expectedDate: string;
  status: 'received' | 'pending' | 'approved' | 'rejected';
  notes: string;
  deliveryNotes?: string;
  items: Array<{
    itemId: string;
    itemName: string;
    quantityOrdered: number;
    quantityReceived: number;
    unitCost: number;
    total: number;
    batchNumber?: string;
    expiryDate?: string;
  }>;
  totalItems: number;
  totalValue: number;
  subtotal: number;
  tax: number;
  receivedBy: string;
  inspectedBy: string;
  qualityStatus: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface BankAccount {
  id: string;
  name: string;
  accountNumber: string;
  balance: number;
  currency: string;
}

export interface Quote {
  id: string;
  quoteNumber: string;
  customerId: string;
  customerName: string;
  date: string;
  validUntil: string;
  items: { itemId: string; itemName: string; quantity: number; price: number; total: number }[];
  subtotal: number;
  tax: number;
  total: number;
  status: 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired';
  notes: string;
}

export interface CreditNote {
  id: string;
  creditNoteNumber: string;
  customerId: string;
  customerName: string;
  date: string;
  reason: string;
  items: { itemId: string; itemName: string; quantity: number; price: number; total: number }[];
  subtotal: number;
  tax: number;
  total: number;
  status: 'draft' | 'sent' | 'applied';
  notes: string;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  vendorId: string;
  vendorName: string;
  date: string;
  expectedDate: string;
  items: { itemId: string; itemName: string; quantity: number; cost: number; total: number }[];
  subtotal: number;
  tax: number;
  total: number;
  status: 'draft' | 'sent' | 'pending' | 'received' | 'cancelled';
  notes: string;
}

export interface Expense {
  id: string;
  expenseNumber: string;
  category: string;
  description: string;
  amount: number;
  date: string;
  vendor: string;
  status: 'pending' | 'approved' | 'rejected' | 'paid';
  receipt: string;
  notes: string;
  paymentMethod?: string;
  department?: string;
  approvedBy?: string;
  approvedDate?: string;
  reimbursable?: boolean;
  projectCode?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Warehouse {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  capacity: number;
  currentStock: number;
  manager: string;
  phone: string;
  email: string;
  status: 'active' | 'inactive';
  notes: string;
}

export interface StockMovement {
  id: string;
  movementNumber: string;
  type: 'in' | 'out' | 'transfer' | 'adjustment' | 'return';
  itemId: string;
  itemName: string;
  quantity: number;
  fromWarehouse?: string;
  toWarehouse?: string;
  reason: string;
  date: string;
  reference: string;
  notes: string;
  createdBy: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'employee';
  status: 'active' | 'inactive';
  lastLogin: string;
  createdAt: string;
  permissions: string[];
}

const INITIAL_DATA = {
  customers: [
    { id: '1', name: 'Acme Corporation', email: 'contact@acme.com', phone: '+1-555-0101', balance: 15000, createdAt: '2024-01-15' },
    { id: '2', name: 'Tech Solutions Inc', email: 'info@techsol.com', phone: '+1-555-0102', balance: 8500, createdAt: '2024-02-20' },
    { id: '3', name: 'Global Traders Ltd', email: 'sales@globaltraders.com', phone: '+1-555-0103', balance: 22000, createdAt: '2024-03-10' },
    { id: '4', name: 'Premier Industries', email: 'contact@premier.com', phone: '+1-555-0104', balance: 0, createdAt: '2024-04-05' },
    { id: '5', name: 'Sunset Enterprises', email: 'info@sunset.com', phone: '+1-555-0105', balance: 12500, createdAt: '2024-05-12' },
    { id: '6', name: 'Digital Dynamics', email: 'hello@digitaldynamics.com', phone: '+1-555-0106', balance: 18500, createdAt: '2024-06-01' },
    { id: '7', name: 'Innovation Labs', email: 'contact@innovationlabs.com', phone: '+1-555-0107', balance: 32000, createdAt: '2024-06-15' },
    { id: '8', name: 'Future Systems', email: 'info@futuresystems.com', phone: '+1-555-0108', balance: 9500, createdAt: '2024-07-03' },
    { id: '9', name: 'Alpha Technologies', email: 'sales@alphatech.com', phone: '+1-555-0109', balance: 27500, createdAt: '2024-07-20' },
    { id: '10', name: 'Beta Solutions', email: 'contact@betasolutions.com', phone: '+1-555-0110', balance: 14200, createdAt: '2024-08-10' },
    { id: '11', name: 'Gamma Industries', email: 'info@gammaindustries.com', phone: '+1-555-0111', balance: 6800, createdAt: '2024-08-25' },
    { id: '12', name: 'Delta Enterprises', email: 'hello@deltaenterprises.com', phone: '+1-555-0112', balance: 19800, createdAt: '2024-09-05' },
  ] as Customer[],
  
  vendors: [
    { id: '1', name: 'Office Supplies Co', email: 'orders@officesupplies.com', phone: '+1-555-0201', balance: -5000, createdAt: '2024-01-10' },
    { id: '2', name: 'Tech Distributors', email: 'sales@techdist.com', phone: '+1-555-0202', balance: -8500, createdAt: '2024-02-15' },
    { id: '3', name: 'Manufacturing Parts', email: 'info@mfgparts.com', phone: '+1-555-0203', balance: 0, createdAt: '2024-03-20' },
    { id: '4', name: 'Global Electronics', email: 'sales@globalelectronics.com', phone: '+1-555-0204', balance: -12000, createdAt: '2024-04-10' },
    { id: '5', name: 'Industrial Solutions', email: 'orders@industrialsolutions.com', phone: '+1-555-0205', balance: -7500, createdAt: '2024-05-15' },
    { id: '6', name: 'Digital Components', email: 'info@digitalcomponents.com', phone: '+1-555-0206', balance: -9800, createdAt: '2024-06-01' },
    { id: '7', name: 'Advanced Materials', email: 'contact@advancedmaterials.com', phone: '+1-555-0207', balance: -6500, createdAt: '2024-06-20' },
    { id: '8', name: 'Tech Innovations', email: 'sales@techinnovations.com', phone: '+1-555-0208', balance: -11200, createdAt: '2024-07-05' },
  ] as Vendor[],
  
  items: [
    { id: '1', name: 'Laptop Pro 15"', sku: 'LAP-001', category: 'Electronics', stock: 45, reorderPoint: 10, price: 1299, cost: 899, warehouse: 'Main' },
    { id: '2', name: 'Wireless Mouse', sku: 'ACC-002', category: 'Accessories', stock: 8, reorderPoint: 20, price: 49, cost: 25, warehouse: 'Main' },
    { id: '3', name: 'Office Chair Deluxe', sku: 'FUR-003', category: 'Furniture', stock: 120, reorderPoint: 15, price: 399, cost: 250, warehouse: 'Warehouse A' },
    { id: '4', name: 'Standing Desk', sku: 'FUR-004', category: 'Furniture', stock: 30, reorderPoint: 10, price: 599, cost: 400, warehouse: 'Warehouse A' },
    { id: '5', name: 'USB-C Cable', sku: 'ACC-005', category: 'Accessories', stock: 200, reorderPoint: 50, price: 19, cost: 8, warehouse: 'Main' },
    { id: '6', name: '4K Monitor 27"', sku: 'ELE-006', category: 'Electronics', stock: 25, reorderPoint: 8, price: 549, cost: 380, warehouse: 'Main' },
    { id: '7', name: 'Gaming Keyboard RGB', sku: 'KEY-007', category: 'Accessories', stock: 25, reorderPoint: 10, price: 89, cost: 45, warehouse: 'Main' },
    { id: '8', name: 'Bluetooth Headphones', sku: 'AUD-008', category: 'Accessories', stock: 60, reorderPoint: 15, price: 199, cost: 120, warehouse: 'Main' },
    { id: '9', name: 'Webcam HD', sku: 'CAM-009', category: 'Electronics', stock: 30, reorderPoint: 10, price: 129, cost: 75, warehouse: 'Main' },
    { id: '10', name: 'Mechanical Keyboard', sku: 'KEY-010', category: 'Accessories', stock: 42, reorderPoint: 12, price: 149, cost: 85, warehouse: 'Main' },
    { id: '11', name: 'Dual Monitor Stand', sku: 'STA-011', category: 'Accessories', stock: 15, reorderPoint: 5, price: 79, cost: 45, warehouse: 'Main' },
    { id: '12', name: 'USB-C Hub', sku: 'HUB-012', category: 'Accessories', stock: 85, reorderPoint: 20, price: 39, cost: 22, warehouse: 'Main' },
    { id: '13', name: 'Ergonomic Mouse Pad', sku: 'PAD-013', category: 'Accessories', stock: 150, reorderPoint: 30, price: 19, cost: 10, warehouse: 'Main' },
    { id: '14', name: 'Laptop Stand', sku: 'STA-014', category: 'Accessories', stock: 40, reorderPoint: 10, price: 59, cost: 35, warehouse: 'Main' },
    { id: '15', name: 'Noise Cancelling Headphones', sku: 'AUD-015', category: 'Accessories', stock: 20, reorderPoint: 5, price: 299, cost: 180, warehouse: 'Main' },
  ] as Item[],
  
  invoices: [
    {
      id: '1',
      invoiceNumber: 'INV-001',
      customerId: '1',
      customerName: 'Acme Corporation',
      date: '2025-01-05',
      dueDate: '2025-02-05',
      items: [
        { itemId: '1', itemName: 'Laptop Pro 15"', quantity: 10, price: 1299, total: 12990 },
        { itemId: '3', itemName: 'Office Chair Deluxe', quantity: 15, price: 399, total: 5985 },
      ],
      subtotal: 18975,
      tax: 1897.5,
      total: 20872.5,
      status: 'paid',
      paidAmount: 20872.5,
    },
    {
      id: '2',
      invoiceNumber: 'INV-002',
      customerId: '2',
      customerName: 'Tech Solutions Inc',
      date: '2025-01-12',
      dueDate: '2025-02-12',
      items: [
        { itemId: '6', itemName: '4K Monitor 27"', quantity: 20, price: 549, total: 10980 },
      ],
      subtotal: 10980,
      tax: 1098,
      total: 12078,
      status: 'sent',
      paidAmount: 0,
    },
    {
      id: '3',
      invoiceNumber: 'INV-003',
      customerId: '3',
      customerName: 'Global Traders Ltd',
      date: '2025-01-15',
      dueDate: '2025-02-15',
      items: [
        { itemId: '4', itemName: 'Standing Desk', quantity: 50, price: 599, total: 29950 },
      ],
      subtotal: 29950,
      tax: 2995,
      total: 32945,
      status: 'paid',
      paidAmount: 32945,
    },
    {
      id: '4',
      invoiceNumber: 'INV-004',
      customerId: '4',
      customerName: 'Premier Industries',
      date: '2025-01-18',
      dueDate: '2025-02-18',
      items: [
        { itemId: '4', itemName: 'Standing Desk', quantity: 8, price: 599, total: 4792 },
        { itemId: '5', itemName: 'USB-C Cable', quantity: 50, price: 19, total: 950 },
      ],
      subtotal: 5742,
      tax: 574.2,
      total: 6316.2,
      status: 'paid',
      paidAmount: 6316.2,
    },
    {
      id: '5',
      invoiceNumber: 'INV-005',
      customerId: '5',
      customerName: 'Sunset Enterprises',
      date: '2025-01-20',
      dueDate: '2025-02-20',
      items: [
        { itemId: '7', itemName: 'Gaming Keyboard RGB', quantity: 12, price: 89, total: 1068 },
        { itemId: '8', itemName: 'Bluetooth Headphones', quantity: 15, price: 199, total: 2985 },
      ],
      subtotal: 4053,
      tax: 405.3,
      total: 4458.3,
      status: 'overdue',
      paidAmount: 0,
    },
    {
      id: '6',
      invoiceNumber: 'INV-006',
      customerId: '6',
      customerName: 'Digital Dynamics',
      date: '2025-01-22',
      dueDate: '2025-02-22',
      items: [
        { itemId: '9', itemName: 'Webcam HD', quantity: 10, price: 129, total: 1290 },
        { itemId: '10', itemName: 'Mechanical Keyboard', quantity: 8, price: 149, total: 1192 },
      ],
      subtotal: 2482,
      tax: 248.2,
      total: 2730.2,
      status: 'paid',
      paidAmount: 2730.2,
    },
    {
      id: '7',
      invoiceNumber: 'INV-007',
      customerId: '7',
      customerName: 'Innovation Labs',
      date: '2025-01-25',
      dueDate: '2025-02-25',
      items: [
        { itemId: '11', itemName: 'Dual Monitor Stand', quantity: 6, price: 79, total: 474 },
        { itemId: '12', itemName: 'USB-C Hub', quantity: 20, price: 39, total: 780 },
      ],
      subtotal: 1254,
      tax: 125.4,
      total: 1379.4,
      status: 'pending',
      paidAmount: 0,
    },
    {
      id: '8',
      invoiceNumber: 'INV-008',
      customerId: '8',
      customerName: 'Future Systems',
      date: '2025-01-28',
      dueDate: '2025-02-28',
      items: [
        { itemId: '13', itemName: 'Ergonomic Mouse Pad', quantity: 30, price: 19, total: 570 },
        { itemId: '14', itemName: 'Laptop Stand', quantity: 12, price: 59, total: 708 },
      ],
      subtotal: 1278,
      tax: 127.8,
      total: 1405.8,
      status: 'paid',
      paidAmount: 1405.8,
    },
    {
      id: '9',
      invoiceNumber: 'INV-009',
      customerId: '9',
      customerName: 'TechCorp Solutions',
      date: '2025-02-01',
      dueDate: '2025-03-01',
      items: [
        { itemId: '1', itemName: 'Laptop Pro 15"', quantity: 3, price: 1299, total: 3897 },
        { itemId: '6', itemName: '4K Monitor 27"', quantity: 6, price: 549, total: 3294 },
      ],
      subtotal: 7191,
      tax: 719.1,
      total: 7910.1,
      status: 'pending',
      paidAmount: 0,
    },
    {
      id: '10',
      invoiceNumber: 'INV-010',
      customerId: '10',
      customerName: 'Alpha Technologies',
      date: '2025-02-03',
      dueDate: '2025-03-03',
      items: [
        { itemId: '3', itemName: 'Office Chair Deluxe', quantity: 10, price: 399, total: 3990 },
        { itemId: '4', itemName: 'Standing Desk', quantity: 5, price: 599, total: 2995 },
      ],
      subtotal: 6985,
      tax: 698.5,
      total: 7683.5,
      status: 'paid',
      paidAmount: 7683.5,
    },
    {
      id: '11',
      invoiceNumber: 'INV-011',
      customerId: '11',
      customerName: 'Beta Industries',
      date: '2025-02-05',
      dueDate: '2025-03-05',
      items: [
        { itemId: '2', itemName: 'Wireless Mouse', quantity: 40, price: 49, total: 1960 },
        { itemId: '5', itemName: 'USB-C Cable', quantity: 100, price: 19, total: 1900 },
      ],
      subtotal: 3860,
      tax: 386,
      total: 4246,
      status: 'overdue',
      paidAmount: 0,
    },
    {
      id: '12',
      invoiceNumber: 'INV-012',
      customerId: '12',
      customerName: 'Gamma Systems',
      date: '2025-02-08',
      dueDate: '2025-03-08',
      items: [
        { itemId: '7', itemName: 'Gaming Keyboard RGB', quantity: 15, price: 89, total: 1335 },
        { itemId: '8', itemName: 'Bluetooth Headphones', quantity: 20, price: 199, total: 3980 },
      ],
      subtotal: 5315,
      tax: 531.5,
      total: 5846.5,
      status: 'paid',
      paidAmount: 5846.5,
    },
    {
      id: '13',
      invoiceNumber: 'INV-013',
      customerId: '1',
      customerName: 'Acme Corporation',
      date: '2025-02-10',
      dueDate: '2025-03-10',
      items: [
        { itemId: '9', itemName: 'Webcam HD', quantity: 8, price: 129, total: 1032 },
        { itemId: '10', itemName: 'Mechanical Keyboard', quantity: 6, price: 149, total: 894 },
      ],
      subtotal: 1926,
      tax: 192.6,
      total: 2118.6,
      status: 'pending',
      paidAmount: 0,
    },
    {
      id: '14',
      invoiceNumber: 'INV-014',
      customerId: '2',
      customerName: 'Tech Solutions Inc',
      date: '2025-02-12',
      dueDate: '2025-03-12',
      items: [
        { itemId: '11', itemName: 'Dual Monitor Stand', quantity: 10, price: 79, total: 790 },
        { itemId: '12', itemName: 'USB-C Hub', quantity: 25, price: 39, total: 975 },
      ],
      subtotal: 1765,
      tax: 176.5,
      total: 1941.5,
      status: 'paid',
      paidAmount: 1941.5,
    },
    {
      id: '15',
      invoiceNumber: 'INV-015',
      customerId: '3',
      customerName: 'Global Traders Ltd',
      date: '2025-02-15',
      dueDate: '2025-03-15',
      items: [
        { itemId: '13', itemName: 'Ergonomic Mouse Pad', quantity: 50, price: 19, total: 950 },
        { itemId: '14', itemName: 'Laptop Stand', quantity: 15, price: 59, total: 885 },
      ],
      subtotal: 1835,
      tax: 183.5,
      total: 2018.5,
      status: 'overdue',
      paidAmount: 0,
    },
    {
      id: '16',
      invoiceNumber: 'INV-016',
      customerId: '4',
      customerName: 'Premier Industries',
      date: '2025-02-18',
      dueDate: '2025-03-18',
      items: [
        { itemId: '1', itemName: 'Laptop Pro 15"', quantity: 2, price: 1299, total: 2598 },
        { itemId: '6', itemName: '4K Monitor 27"', quantity: 4, price: 549, total: 2196 },
      ],
      subtotal: 4794,
      tax: 479.4,
      total: 5273.4,
      status: 'paid',
      paidAmount: 5273.4,
    },
    {
      id: '17',
      invoiceNumber: 'INV-017',
      customerId: '5',
      customerName: 'Sunset Enterprises',
      date: '2025-02-20',
      dueDate: '2025-03-20',
      items: [
        { itemId: '3', itemName: 'Office Chair Deluxe', quantity: 6, price: 399, total: 2394 },
        { itemId: '4', itemName: 'Standing Desk', quantity: 3, price: 599, total: 1797 },
      ],
      subtotal: 4191,
      tax: 419.1,
      total: 4610.1,
      status: 'pending',
      paidAmount: 0,
    },
    {
      id: '18',
      invoiceNumber: 'INV-018',
      customerId: '6',
      customerName: 'Digital Dynamics',
      date: '2025-02-22',
      dueDate: '2025-03-22',
      items: [
        { itemId: '2', itemName: 'Wireless Mouse', quantity: 30, price: 49, total: 1470 },
        { itemId: '5', itemName: 'USB-C Cable', quantity: 60, price: 19, total: 1140 },
      ],
      subtotal: 2610,
      tax: 261,
      total: 2871,
      status: 'paid',
      paidAmount: 2871,
    },
    {
      id: '19',
      invoiceNumber: 'INV-019',
      customerId: '7',
      customerName: 'Innovation Labs',
      date: '2025-02-25',
      dueDate: '2025-03-25',
      items: [
        { itemId: '7', itemName: 'Gaming Keyboard RGB', quantity: 8, price: 89, total: 712 },
        { itemId: '8', itemName: 'Bluetooth Headphones', quantity: 10, price: 199, total: 1990 },
      ],
      subtotal: 2702,
      tax: 270.2,
      total: 2972.2,
      status: 'overdue',
      paidAmount: 0,
    },
    {
      id: '20',
      invoiceNumber: 'INV-020',
      customerId: '8',
      customerName: 'Future Systems',
      date: '2025-02-28',
      dueDate: '2025-03-28',
      items: [
        { itemId: '9', itemName: 'Webcam HD', quantity: 12, price: 129, total: 1548 },
        { itemId: '10', itemName: 'Mechanical Keyboard', quantity: 10, price: 149, total: 1490 },
      ],
      subtotal: 3038,
      tax: 303.8,
      total: 3341.8,
      status: 'paid',
      paidAmount: 3341.8,
    }
  ] as Invoice[],
  
  bills: [
    {
      id: '1',
      billNumber: 'BILL-001',
      vendorId: '1',
      vendorName: 'Office Supplies Co',
      date: '2025-01-08',
      dueDate: '2025-02-08',
      items: [
        { itemId: '5', itemName: 'USB-C Cable', quantity: 100, cost: 8, total: 800 },
      ],
      subtotal: 800,
      tax: 80,
      total: 880,
      status: 'paid',
      paidAmount: 880,
    },
    {
      id: '2',
      billNumber: 'BILL-002',
      vendorId: '2',
      vendorName: 'Tech Distributors',
      date: '2025-01-10',
      dueDate: '2025-02-10',
      items: [
        { itemId: '1', itemName: 'Laptop Pro 15"', quantity: 30, cost: 899, total: 26970 },
      ],
      subtotal: 26970,
      tax: 2697,
      total: 29667,
      status: 'unpaid',
      paidAmount: 0,
    },
  ] as Bill[],
  
  bankAccounts: [
    { id: '1', name: 'Main Operating Account', accountNumber: '****1234', balance: 125000, currency: 'USD' },
    { id: '2', name: 'Savings Account', accountNumber: '****5678', balance: 50000, currency: 'USD' },
  ] as BankAccount[],
  
  quotes: [
    {
      id: '1',
      quoteNumber: 'QUO-001',
      customerId: '1',
      customerName: 'Acme Corporation',
      date: '2025-01-10',
      validUntil: '2025-02-10',
      items: [
        { itemId: '1', itemName: 'Laptop Pro 15"', quantity: 5, price: 1299, total: 6495 },
        { itemId: '3', itemName: 'Office Chair Deluxe', quantity: 10, price: 399, total: 3990 },
      ],
      subtotal: 10485,
      tax: 1048.5,
      total: 11533.5,
      status: 'sent',
      notes: 'Quote for office equipment upgrade'
    },
    {
      id: '2',
      quoteNumber: 'QUO-002',
      customerId: '2',
      customerName: 'Tech Solutions Inc',
      date: '2025-01-12',
      validUntil: '2025-02-12',
      items: [
        { itemId: '6', itemName: '4K Monitor 27"', quantity: 8, price: 549, total: 4392 },
        { itemId: '7', itemName: 'Gaming Keyboard RGB', quantity: 12, price: 89, total: 1068 },
      ],
      subtotal: 5460,
      tax: 546,
      total: 6006,
      status: 'accepted',
      notes: 'Gaming setup for development team'
    },
    {
      id: '3',
      quoteNumber: 'QUO-003',
      customerId: '3',
      customerName: 'Global Traders Ltd',
      date: '2025-01-15',
      validUntil: '2025-02-15',
      items: [
        { itemId: '1', itemName: 'Laptop Pro 15"', quantity: 15, price: 1299, total: 19485 },
        { itemId: '8', itemName: 'Bluetooth Headphones', quantity: 20, price: 199, total: 3980 },
        { itemId: '9', itemName: 'Webcam HD', quantity: 15, price: 129, total: 1935 },
      ],
      subtotal: 25400,
      tax: 2540,
      total: 27940,
      status: 'pending',
      notes: 'Complete office setup for new branch'
    },
    {
      id: '4',
      quoteNumber: 'QUO-004',
      customerId: '4',
      customerName: 'Premier Industries',
      date: '2025-01-18',
      validUntil: '2025-02-18',
      items: [
        { itemId: '4', itemName: 'Standing Desk', quantity: 6, price: 599, total: 3594 },
        { itemId: '5', itemName: 'USB-C Cable', quantity: 30, price: 19, total: 570 },
      ],
      subtotal: 4164,
      tax: 416.4,
      total: 4580.4,
      status: 'rejected',
      notes: 'Ergonomic office furniture'
    },
    {
      id: '5',
      quoteNumber: 'QUO-005',
      customerId: '5',
      customerName: 'Sunset Enterprises',
      date: '2025-01-20',
      validUntil: '2025-02-20',
      items: [
        { itemId: '10', itemName: 'Mechanical Keyboard', quantity: 10, price: 149, total: 1490 },
        { itemId: '11', itemName: 'Dual Monitor Stand', quantity: 5, price: 79, total: 395 },
      ],
      subtotal: 1885,
      tax: 188.5,
      total: 2073.5,
      status: 'accepted',
      notes: 'Developer workstation accessories'
    },
    {
      id: '6',
      quoteNumber: 'QUO-006',
      customerId: '6',
      customerName: 'Digital Dynamics',
      date: '2025-01-22',
      validUntil: '2025-02-22',
      items: [
        { itemId: '12', itemName: 'USB-C Hub', quantity: 15, price: 39, total: 585 },
        { itemId: '13', itemName: 'Ergonomic Mouse Pad', quantity: 25, price: 19, total: 475 },
        { itemId: '14', itemName: 'Laptop Stand', quantity: 8, price: 59, total: 472 },
      ],
      subtotal: 1532,
      tax: 153.2,
      total: 1685.2,
      status: 'sent',
      notes: 'Accessories for remote work setup'
    }
  ] as Quote[],
  
  creditNotes: [
    {
      id: '1',
      creditNoteNumber: 'CN-001',
      customerId: '2',
      customerName: 'Tech Solutions Inc',
      date: '2025-01-08',
      reason: 'return',
      items: [
        { itemId: '2', itemName: 'Wireless Mouse', quantity: 2, price: 49, total: 98 },
      ],
      subtotal: 98,
      tax: 9.8,
      total: 107.8,
      status: 'applied',
      notes: 'Return of defective mice'
    },
    {
      id: '2',
      creditNoteNumber: 'CN-002',
      customerId: '1',
      customerName: 'Acme Corporation',
      date: '2025-01-12',
      reason: 'damage',
      items: [
        { itemId: '3', itemName: 'Office Chair Deluxe', quantity: 1, price: 399, total: 399 },
        { itemId: '6', itemName: '4K Monitor 27"', quantity: 1, price: 549, total: 549 },
      ],
      subtotal: 948,
      tax: 94.8,
      total: 1042.8,
      status: 'approved',
      notes: 'Items damaged during shipping'
    },
    {
      id: '3',
      creditNoteNumber: 'CN-003',
      customerId: '3',
      customerName: 'Global Traders Ltd',
      date: '2025-01-15',
      reason: 'overcharge',
      items: [
        { itemId: '1', itemName: 'Laptop Pro 15"', quantity: 2, price: 1299, total: 2598 },
      ],
      subtotal: 2598,
      tax: 259.8,
      total: 2857.8,
      status: 'pending',
      notes: 'Price adjustment for bulk discount'
    },
    {
      id: '4',
      creditNoteNumber: 'CN-004',
      customerId: '4',
      customerName: 'Premier Industries',
      date: '2025-01-18',
      reason: 'return',
      items: [
        { itemId: '7', itemName: 'Gaming Keyboard RGB', quantity: 3, price: 89, total: 267 },
        { itemId: '8', itemName: 'Bluetooth Headphones', quantity: 2, price: 199, total: 398 },
      ],
      subtotal: 665,
      tax: 66.5,
      total: 731.5,
      status: 'approved',
      notes: 'Customer changed requirements'
    },
    {
      id: '5',
      creditNoteNumber: 'CN-005',
      customerId: '5',
      customerName: 'Sunset Enterprises',
      date: '2025-01-20',
      reason: 'warranty',
      items: [
        { itemId: '9', itemName: 'Webcam HD', quantity: 1, price: 129, total: 129 },
      ],
      subtotal: 129,
      tax: 12.9,
      total: 141.9,
      status: 'approved',
      notes: 'Warranty claim for faulty webcam'
    }
  ] as CreditNote[],
  
  purchaseOrders: [
    {
      id: '1',
      poNumber: 'PO-001',
      vendorId: '1',
      vendorName: 'Office Supplies Co',
      date: '2025-01-05',
      expectedDate: '2025-01-15',
      items: [
        { itemId: '5', itemName: 'USB-C Cable', quantity: 50, cost: 8, total: 400 },
      ],
      subtotal: 400,
      tax: 40,
      total: 440,
      status: 'sent',
      notes: 'Bulk cable order'
    },
    {
      id: '2',
      poNumber: 'PO-002',
      vendorId: '2',
      vendorName: 'Tech Distributors',
      date: '2025-01-08',
      expectedDate: '2025-01-18',
      items: [
        { itemId: '1', itemName: 'Laptop Pro 15"', quantity: 25, cost: 899, total: 22475 },
        { itemId: '6', itemName: '4K Monitor 27"', quantity: 15, cost: 380, total: 5700 },
      ],
      subtotal: 28175,
      tax: 2817.5,
      total: 30992.5,
      status: 'received',
      notes: 'IT equipment for new office'
    },
    {
      id: '3',
      poNumber: 'PO-003',
      vendorId: '3',
      vendorName: 'Manufacturing Parts',
      date: '2025-01-10',
      expectedDate: '2025-01-20',
      items: [
        { itemId: '3', itemName: 'Office Chair Deluxe', quantity: 20, cost: 250, total: 5000 },
        { itemId: '4', itemName: 'Standing Desk', quantity: 10, cost: 400, total: 4000 },
      ],
      subtotal: 9000,
      tax: 900,
      total: 9900,
      status: 'pending',
      notes: 'Furniture for office renovation'
    },
    {
      id: '4',
      poNumber: 'PO-004',
      vendorId: '4',
      vendorName: 'Global Electronics',
      date: '2025-01-12',
      expectedDate: '2025-01-22',
      items: [
        { itemId: '7', itemName: 'Gaming Keyboard RGB', quantity: 30, cost: 45, total: 1350 },
        { itemId: '8', itemName: 'Bluetooth Headphones', quantity: 25, cost: 120, total: 3000 },
        { itemId: '9', itemName: 'Webcam HD', quantity: 20, cost: 75, total: 1500 },
      ],
      subtotal: 5850,
      tax: 585,
      total: 6435,
      status: 'sent',
      notes: 'Accessories for remote work setup'
    },
    {
      id: '5',
      poNumber: 'PO-005',
      vendorId: '5',
      vendorName: 'Industrial Solutions',
      date: '2025-01-15',
      expectedDate: '2025-01-25',
      items: [
        { itemId: '10', itemName: 'Mechanical Keyboard', quantity: 15, cost: 85, total: 1275 },
        { itemId: '11', itemName: 'Dual Monitor Stand', quantity: 8, cost: 45, total: 360 },
      ],
      subtotal: 1635,
      tax: 163.5,
      total: 1798.5,
      status: 'received',
      notes: 'Developer workstation accessories'
    }
  ] as PurchaseOrder[],
  
  expenses: [
    {
      id: '1',
      expenseNumber: 'EXP-001',
      category: 'Office Supplies',
      description: 'Office stationery',
      amount: 150,
      date: '2025-01-12',
      vendor: 'Office Depot',
      status: 'approved',
      receipt: '',
      notes: 'Monthly office supplies'
    },
    {
      id: '2',
      expenseNumber: 'EXP-002',
      category: 'Utilities',
      description: 'Electricity bill',
      amount: 450,
      date: '2025-01-10',
      vendor: 'Power Company',
      status: 'approved',
      receipt: '',
      notes: 'Monthly electricity bill'
    },
    {
      id: '3',
      expenseNumber: 'EXP-003',
      category: 'Marketing',
      description: 'Digital advertising',
      amount: 1200,
      date: '2025-01-08',
      vendor: 'Google Ads',
      status: 'approved',
      receipt: '',
      notes: 'Online marketing campaign'
    },
    {
      id: '4',
      expenseNumber: 'EXP-004',
      category: 'Travel',
      description: 'Business trip',
      amount: 850,
      date: '2025-01-05',
      vendor: 'Airline Company',
      status: 'pending',
      receipt: '',
      notes: 'Client meeting in New York'
    },
    {
      id: '5',
      expenseNumber: 'EXP-005',
      category: 'Software',
      description: 'Software licenses',
      amount: 300,
      date: '2025-01-03',
      vendor: 'Software Corp',
      status: 'approved',
      receipt: '',
      notes: 'Annual software subscription'
    },
    {
      id: '6',
      expenseNumber: 'EXP-006',
      category: 'Maintenance',
      description: 'Equipment repair',
      amount: 275,
      date: '2025-01-01',
      vendor: 'Tech Repair Co',
      status: 'approved',
      receipt: '',
      notes: 'Printer maintenance'
    }
  ] as Expense[],
  
  warehouses: [
    {
      id: '1',
      name: 'Main Warehouse',
      address: '123 Industrial Blvd',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      country: 'USA',
      capacity: 1000,
      currentStock: 450,
      manager: 'John Smith',
      phone: '+1-555-0301',
      email: 'john@company.com',
      status: 'active',
      notes: 'Primary warehouse location'
    },
    {
      id: '2',
      name: 'West Coast Distribution',
      address: '456 Commerce St',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90210',
      country: 'USA',
      capacity: 800,
      currentStock: 320,
      manager: 'Sarah Johnson',
      phone: '+1-555-0302',
      email: 'sarah@company.com',
      status: 'active',
      notes: 'West coast distribution center'
    },
    {
      id: '3',
      name: 'Central Hub',
      address: '789 Business Ave',
      city: 'Chicago',
      state: 'IL',
      zipCode: '60601',
      country: 'USA',
      capacity: 1200,
      currentStock: 680,
      manager: 'Mike Davis',
      phone: '+1-555-0303',
      email: 'mike@company.com',
      status: 'active',
      notes: 'Central distribution hub'
    },
    {
      id: '4',
      name: 'Southern Depot',
      address: '321 Storage Lane',
      city: 'Houston',
      state: 'TX',
      zipCode: '77001',
      country: 'USA',
      capacity: 600,
      currentStock: 180,
      manager: 'Lisa Wilson',
      phone: '+1-555-0304',
      email: 'lisa@company.com',
      status: 'active',
      notes: 'Southern regional warehouse'
    },
    {
      id: '5',
      name: 'Cold Storage Facility',
      address: '654 Refrigerated Blvd',
      city: 'Seattle',
      state: 'WA',
      zipCode: '98101',
      country: 'USA',
      capacity: 400,
      currentStock: 95,
      manager: 'Tom Brown',
      phone: '+1-555-0305',
      email: 'tom@company.com',
      status: 'active',
      notes: 'Specialized cold storage for electronics'
    }
  ] as Warehouse[],
  
  stockMovements: [
    {
      id: '1',
      movementNumber: 'SM-001',
      type: 'in',
      itemId: '1',
      itemName: 'Laptop Pro 15"',
      quantity: 20,
      reason: 'purchase',
      date: '2025-01-10',
      reference: 'PO-001',
      notes: 'Stock received from purchase order',
      createdBy: 'System'
    },
    {
      id: '2',
      movementNumber: 'SM-002',
      type: 'out',
      itemId: '1',
      itemName: 'Laptop Pro 15"',
      quantity: 5,
      reason: 'sale',
      date: '2025-01-12',
      reference: 'INV-001',
      notes: 'Sold to Acme Corporation',
      createdBy: 'John Doe'
    },
    {
      id: '3',
      movementNumber: 'SM-003',
      type: 'in',
      itemId: '2',
      itemName: 'Wireless Mouse',
      quantity: 50,
      reason: 'purchase',
      date: '2025-01-15',
      reference: 'PO-002',
      notes: 'Bulk mouse order received',
      createdBy: 'System'
    },
    {
      id: '4',
      movementNumber: 'SM-004',
      type: 'out',
      itemId: '2',
      itemName: 'Wireless Mouse',
      quantity: 10,
      reason: 'sale',
      date: '2025-01-18',
      reference: 'INV-002',
      notes: 'Sold to Tech Solutions Inc',
      createdBy: 'Jane Smith'
    },
    {
      id: '5',
      movementNumber: 'SM-005',
      type: 'in',
      itemId: '3',
      itemName: 'Office Chair Deluxe',
      quantity: 25,
      reason: 'purchase',
      date: '2025-01-20',
      reference: 'PO-003',
      notes: 'Furniture delivery received',
      createdBy: 'System'
    },
    {
      id: '6',
      movementNumber: 'SM-006',
      type: 'out',
      itemId: '3',
      itemName: 'Office Chair Deluxe',
      quantity: 8,
      reason: 'sale',
      date: '2025-01-22',
      reference: 'INV-003',
      notes: 'Sold to Global Traders Ltd',
      createdBy: 'Mike Johnson'
    },
    {
      id: '7',
      movementNumber: 'SM-007',
      type: 'adjustment',
      itemId: '4',
      itemName: 'Standing Desk',
      quantity: 2,
      reason: 'damage',
      date: '2025-01-25',
      reference: 'ADJ-001',
      notes: 'Damaged items removed from inventory',
      createdBy: 'Warehouse Manager'
    }
  ] as StockMovement[],
  
  users: [
    {
      id: '1',
      name: 'Admin User',
      email: 'admin@company.com',
      role: 'admin',
      status: 'active',
      lastLogin: '2025-01-15',
      createdAt: '2024-01-01',
      permissions: ['sales.view', 'sales.create', 'sales.edit', 'purchases.view', 'purchases.create', 'purchases.edit', 'inventory.view', 'inventory.edit', 'reports.view', 'users.manage', 'settings.manage']
    },
    {
      id: '2',
      name: 'John Smith',
      email: 'john.smith@company.com',
      role: 'manager',
      status: 'active',
      lastLogin: '2025-01-14',
      createdAt: '2024-02-15',
      permissions: ['sales.view', 'sales.create', 'sales.edit', 'purchases.view', 'purchases.create', 'inventory.view', 'reports.view']
    },
    {
      id: '3',
      name: 'Sarah Johnson',
      email: 'sarah.johnson@company.com',
      role: 'sales',
      status: 'active',
      lastLogin: '2025-01-13',
      createdAt: '2024-03-01',
      permissions: ['sales.view', 'sales.create', 'sales.edit', 'reports.view']
    },
    {
      id: '4',
      name: 'Mike Davis',
      email: 'mike.davis@company.com',
      role: 'purchasing',
      status: 'active',
      lastLogin: '2025-01-12',
      createdAt: '2024-03-15',
      permissions: ['purchases.view', 'purchases.create', 'purchases.edit', 'inventory.view', 'reports.view']
    },
    {
      id: '5',
      name: 'Lisa Wilson',
      email: 'lisa.wilson@company.com',
      role: 'inventory',
      status: 'active',
      lastLogin: '2025-01-11',
      createdAt: '2024-04-01',
      permissions: ['inventory.view', 'inventory.edit', 'reports.view']
    },
    {
      id: '6',
      name: 'Tom Brown',
      email: 'tom.brown@company.com',
      role: 'accountant',
      status: 'active',
      lastLogin: '2025-01-10',
      createdAt: '2024-04-15',
      permissions: ['sales.view', 'purchases.view', 'reports.view', 'reports.create']
    },
    {
      id: '7',
      name: 'Emma Garcia',
      email: 'emma.garcia@company.com',
      role: 'sales',
      status: 'inactive',
      lastLogin: '2024-12-20',
      createdAt: '2024-05-01',
      permissions: ['sales.view', 'sales.create', 'reports.view']
    },
    {
      id: '8',
      name: 'David Lee',
      email: 'david.lee@company.com',
      role: 'warehouse',
      status: 'active',
      lastLogin: '2025-01-09',
      createdAt: '2024-06-01',
      permissions: ['inventory.view', 'inventory.edit']
    }
  ] as User[],
};

export const initializeMockData = () => {
  if (!localStorage.getItem('saqr_data')) {
    localStorage.setItem('saqr_data', JSON.stringify(INITIAL_DATA));
  }
};

export const getMockData = () => {
  initializeMockData();
  const storedData = JSON.parse(localStorage.getItem('saqr_data') || '{}');
  const LIMIT_PER_ENTITY = 25;
  
  // If stored data is empty or minimal, use enhanced data
  if (!storedData.customers || storedData.customers.length < 10) {
    return {
      ...ENHANCED_MOCK_DATA,
      customers: (ENHANCED_MOCK_DATA.customers || []).slice(0, LIMIT_PER_ENTITY),
      vendors: (ENHANCED_MOCK_DATA.vendors || []).slice(0, LIMIT_PER_ENTITY),
      items: (ENHANCED_MOCK_DATA.items || []).slice(0, LIMIT_PER_ENTITY),
      invoices: (ENHANCED_MOCK_DATA.invoices || []).slice(0, LIMIT_PER_ENTITY),
      bills: (ENHANCED_MOCK_DATA.bills || []).slice(0, LIMIT_PER_ENTITY),
      quotes: (ENHANCED_MOCK_DATA.quotes || []).slice(0, LIMIT_PER_ENTITY),
      creditNotes: (ENHANCED_MOCK_DATA.creditNotes || []).slice(0, LIMIT_PER_ENTITY),
      bankAccounts: (ENHANCED_MOCK_DATA.bankAccounts || []).slice(0, LIMIT_PER_ENTITY),
      purchaseOrders: (ENHANCED_MOCK_DATA.purchaseOrders || []).slice(0, LIMIT_PER_ENTITY),
      salesOrders: (ENHANCED_MOCK_DATA.salesOrders || []).slice(0, LIMIT_PER_ENTITY),
      grn: (ENHANCED_MOCK_DATA.grn || []).slice(0, LIMIT_PER_ENTITY),
      expenses: (ENHANCED_MOCK_DATA.expenses || []).slice(0, LIMIT_PER_ENTITY),
      stockMovements: (ENHANCED_MOCK_DATA.stockMovements || []).slice(0, LIMIT_PER_ENTITY),
      users: (ENHANCED_MOCK_DATA.users || []).slice(0, LIMIT_PER_ENTITY),
      warehouses: (ENHANCED_MOCK_DATA.warehouses || []).slice(0, LIMIT_PER_ENTITY),
      purchaseReturns: (ENHANCED_MOCK_DATA.purchaseReturns || []).slice(0, LIMIT_PER_ENTITY),
      stockTransfers: (ENHANCED_MOCK_DATA.stockTransfers || []).slice(0, LIMIT_PER_ENTITY),
      stockAdjustments: (ENHANCED_MOCK_DATA.stockAdjustments || []).slice(0, LIMIT_PER_ENTITY),
      inventoryIntelligence: (ENHANCED_MOCK_DATA.inventoryIntelligence || []).slice(0, LIMIT_PER_ENTITY),
      auditLog: (ENHANCED_MOCK_DATA.auditLog || []).slice(0, LIMIT_PER_ENTITY),
    };
  }

  return {
    ...storedData,
    customers: (storedData.customers || []).slice(0, LIMIT_PER_ENTITY),
    vendors: (storedData.vendors || []).slice(0, LIMIT_PER_ENTITY),
    items: (storedData.items || []).slice(0, LIMIT_PER_ENTITY),
    invoices: (storedData.invoices || []).slice(0, LIMIT_PER_ENTITY),
    bills: (storedData.bills || []).slice(0, LIMIT_PER_ENTITY),
    quotes: (storedData.quotes || []).slice(0, LIMIT_PER_ENTITY),
    creditNotes: (storedData.creditNotes || []).slice(0, LIMIT_PER_ENTITY),
    bankAccounts: (storedData.bankAccounts || []).slice(0, LIMIT_PER_ENTITY),
    purchaseOrders: (storedData.purchaseOrders || []).slice(0, LIMIT_PER_ENTITY),
    salesOrders: (storedData.salesOrders || []).slice(0, LIMIT_PER_ENTITY),
    grn: (storedData.grn || []).slice(0, LIMIT_PER_ENTITY),
    expenses: (storedData.expenses || []).slice(0, LIMIT_PER_ENTITY),
    stockMovements: (storedData.stockMovements || []).slice(0, LIMIT_PER_ENTITY),
    users: (storedData.users || []).slice(0, LIMIT_PER_ENTITY),
    warehouses: (storedData.warehouses || []).slice(0, LIMIT_PER_ENTITY),
    purchaseReturns: (storedData.purchaseReturns || []).slice(0, LIMIT_PER_ENTITY),
    stockTransfers: (storedData.stockTransfers || []).slice(0, LIMIT_PER_ENTITY),
    stockAdjustments: (storedData.stockAdjustments || []).slice(0, LIMIT_PER_ENTITY),
    inventoryIntelligence: (storedData.inventoryIntelligence || []).slice(0, LIMIT_PER_ENTITY),
    auditLog: (storedData.auditLog || []).slice(0, LIMIT_PER_ENTITY),
  };
};

export const updateMockData = (data: any) => {
  localStorage.setItem('saqr_data', JSON.stringify(data));
};

export const resetMockData = () => {
  localStorage.setItem('saqr_data', JSON.stringify(INITIAL_DATA));
};

export const resetToEnhancedData = () => {
  localStorage.setItem('saqr_data', JSON.stringify(ENHANCED_MOCK_DATA));
};

export const forceResetMockData = () => {
  localStorage.removeItem('saqr_data');
  initializeMockData();
};

// Workflow Functions
export const convertQuoteToInvoice = (quoteId: string) => {
  const data = getMockData();
  const quote = data.quotes?.find(q => q.id === quoteId);
  if (!quote) return false;

  const newInvoice: Invoice = {
    id: Date.now().toString(),
    invoiceNumber: `INV-${String((data.invoices?.length || 0) + 1).padStart(3, '0')}`,
    customerId: quote.customerId,
    customerName: quote.customerName,
    date: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    items: quote.items,
    subtotal: quote.subtotal,
    tax: quote.tax,
    total: quote.total,
    status: 'draft',
    paidAmount: 0
  };

  data.invoices = [...(data.invoices || []), newInvoice];
  updateMockData(data);
  return true;
};

export const markInvoiceAsPaid = (invoiceId: string) => {
  const data = getMockData();
  const invoice = data.invoices?.find(i => i.id === invoiceId);
  if (!invoice) return false;

  invoice.status = 'paid';
  invoice.paidAmount = invoice.total;

  // Update bank balance
  const bankAccount = data.bankAccounts?.[0];
  if (bankAccount) {
    bankAccount.balance += invoice.total;
  }

  updateMockData(data);
  return true;
};

export const convertPurchaseOrderToBill = (poId: string) => {
  const data = getMockData();
  const po = data.purchaseOrders?.find(p => p.id === poId);
  if (!po) return false;

  const newBill: Bill = {
    id: Date.now().toString(),
    billNumber: `BILL-${String((data.bills?.length || 0) + 1).padStart(3, '0')}`,
    vendorId: po.vendorId,
    vendorName: po.vendorName,
    date: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    items: po.items,
    subtotal: po.subtotal,
    tax: po.tax,
    total: po.total,
    status: 'pending',
    paidAmount: 0
  };

  data.bills = [...(data.bills || []), newBill];
  updateMockData(data);
  return true;
};

export const markBillAsPaid = (billId: string) => {
  const data = getMockData();
  const bill = data.bills?.find(b => b.id === billId);
  if (!bill) return false;

  bill.status = 'paid';
  bill.paidAmount = bill.total;

  // Update bank balance
  const bankAccount = data.bankAccounts?.[0];
  if (bankAccount) {
    bankAccount.balance -= bill.total;
  }

  updateMockData(data);
  return true;
};

export const adjustStock = (itemId: string, quantity: number, type: 'in' | 'out') => {
  const data = getMockData();
  const item = data.items?.find(i => i.id === itemId);
  if (!item) return false;

  if (type === 'in') {
    item.stock += quantity;
  } else {
    item.stock = Math.max(0, item.stock - quantity);
  }

  updateMockData(data);
  return true;
};

export const createStockMovement = (itemId: string, quantity: number, type: StockMovement['type'], reason: string) => {
  const data = getMockData();
  const item = data.items?.find(i => i.id === itemId);
  if (!item) return false;

  const newMovement: StockMovement = {
    id: Date.now().toString(),
    movementNumber: `SM-${String((data.stockMovements?.length || 0) + 1).padStart(3, '0')}`,
    type,
    itemId,
    itemName: item.name,
    quantity,
    reason,
    date: new Date().toISOString().split('T')[0],
    reference: '',
    notes: '',
    createdBy: 'System'
  };

  data.stockMovements = [...(data.stockMovements || []), newMovement];
  updateMockData(data);
  return true;
};

// Purchase Workflow Functions
export const convertPurchaseOrderToGRN = (poId: string) => {
  const data = getMockData();
  const po = data.purchaseOrders?.find(p => p.id === poId);
  if (!po) return false;

  const newGRN: GRN = {
    id: Date.now().toString(),
    grnNumber: `GRN-${String((data.goodsReceived?.length || 0) + 1).padStart(3, '0')}`,
    purchaseOrderId: po.id,
    purchaseOrderNumber: po.poNumber,
    vendorId: po.vendorId,
    vendorName: po.vendorName,
    vendorEmail: '',
    vendorPhone: '',
    warehouseId: 'WH001',
    warehouseName: 'Main Warehouse',
    receiveDate: new Date().toISOString().split('T')[0],
    expectedDate: po.expectedDate,
    status: 'received', // Initial status
    notes: '',
    deliveryNotes: '',
    items: po.items.map(item => ({
      ...item,
      quantityOrdered: item.quantity,
      quantityReceived: item.quantity,
      unitCost: item.cost,
      batchNumber: `BATCH-${Date.now()}`,
      expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    })),
    totalItems: po.items.length,
    totalValue: po.total,
    subtotal: po.subtotal,
    tax: po.tax,
    receivedBy: 'Current User',
    inspectedBy: '',
    qualityStatus: 'pending', // Initial quality status
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    createdBy: 'Current User'
  };

  // Update PO status to received
  const updatedPOs = data.purchaseOrders.map(p => 
    p.id === poId ? { ...p, status: 'received' as const } : p
  );
  data.purchaseOrders = updatedPOs;

  // Create stock movements
  newGRN.items.forEach(item => {
    createStockMovement(item.itemId, item.quantityReceived, 'in', `GRN: ${newGRN.grnNumber}`);
  });

  data.goodsReceived = [...(data.goodsReceived || []), newGRN];
  updateMockData(data);
  return newGRN;
};

export const convertGRNToBill = (grnId: string) => {
  const data = getMockData();
  const grn = data.goodsReceived?.find(g => g.id === grnId);
  if (!grn) return false;

  // Check if bill already exists for this GRN
  const existingBill = data.bills?.find(b => b.goodsReceivedId === grn.id || b.purchaseOrderId === grn.purchaseOrderId);
  if (existingBill) return existingBill;

  const newBill: Bill = {
    id: Date.now().toString(),
    billNumber: `BILL-${String((data.bills?.length || 0) + 1).padStart(3, '0')}`,
    vendorId: grn.vendorId,
    vendorName: grn.vendorName,
    date: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    purchaseOrderId: grn.purchaseOrderId,
    goodsReceivedId: grn.id,
    items: grn.items.map(item => ({
      itemId: item.itemId,
      itemName: item.itemName,
      quantity: item.quantityReceived,
      cost: item.unitCost || item.total / item.quantity,
      total: item.total
    })),
    subtotal: grn.subtotal,
    tax: grn.tax,
    total: grn.total,
    status: 'pending',
    paidAmount: 0,
    purchaseOrderNumber: grn.purchaseOrderNumber
  };

  data.bills = [...(data.bills || []), newBill];
  updateMockData(data);
  return newBill;
};

export const createPurchaseReturn = (billId: string, items: Array<{itemId: string, quantity: number, reason: string}>) => {
  const data = getMockData();
  const bill = data.bills?.find(b => b.id === billId);
  if (!bill) return false;

  const createdAt = new Date().toISOString();

  const newReturn = {
    id: Date.now().toString(),
    returnNumber: `PR-${String((data.purchaseReturns?.length || 0) + 1).padStart(3, '0')}`,
    vendorId: bill.vendorId,
    vendorName: bill.vendorName,
    billId: bill.id,
    billNumber: bill.billNumber,
    date: new Date().toISOString().split('T')[0],
    expectedRefundDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'pending',
    returnMethod: 'refund' as const,
    originalInvoice: bill.billNumber,
    originalPO: bill.purchaseOrderNumber || '',
    items: items.map(item => {
      const billItem = bill.items.find(bi => bi.itemId === item.itemId);
      return {
        itemId: item.itemId,
        itemName: billItem?.itemName || 'Unknown Item',
        quantity: item.quantity,
        cost: billItem?.cost || 0,
        total: (billItem?.cost || 0) * item.quantity,
        reason: item.reason
      };
    }),
    totalAmount: items.reduce((sum, item) => {
      const billItem = bill.items.find(bi => bi.itemId === item.itemId);
      return sum + ((billItem?.cost || 0) * item.quantity);
    }, 0),
    tax: 0,
    total: 0,
    refundAmount: 0,
    department: 'procurement',
    category: 'materials',
    notes: 'Return of defective/unused items',
    internalNotes: '',
    approvedBy: null,
    processedBy: null,
    createdAt,
    updatedAt: createdAt,
    createdBy: 'Current User'
  };

  newReturn.refundAmount = newReturn.totalAmount;
  newReturn.total = newReturn.totalAmount + newReturn.tax;

  // Update stock levels
  items.forEach(item => {
    adjustStock(item.itemId, item.quantity, 'out');
    createStockMovement(item.itemId, item.quantity, 'return', `Purchase Return: ${newReturn.returnNumber}`);
  });

  data.purchaseReturns = [...(data.purchaseReturns || []), newReturn];
  updateMockData(data);
  return newReturn;
};

export const createExpenseFromBill = (billId: string, category: string) => {
  const data = getMockData();
  const bill = data.bills?.find(b => b.id === billId);
  if (!bill) return false;

  const newExpense = {
    id: Date.now().toString(),
    expenseNumber: `EXP-${String((data.expenses?.length || 0) + 1).padStart(3, '0')}`,
    vendorId: bill.vendorId,
    vendorName: bill.vendorName,
    billId: bill.id,
    billNumber: bill.billNumber,
    date: new Date().toISOString().split('T')[0],
    category,
    amount: bill.total,
    status: 'pending',
    description: `Expense from bill ${bill.billNumber}`,
    approvedBy: null,
    approvedDate: null,
    createdBy: 'Ahmed Hassan',
    paymentMethod: 'Bank Transfer',
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  };

  data.expenses = [...(data.expenses || []), newExpense];
  updateMockData(data);
  return newExpense;
};

export const getPurchaseWorkflowStatus = (poId: string) => {
  const data = getMockData();
  const po = data.purchaseOrders?.find(p => p.id === poId);
  if (!po) return null;

  const grn = data.goodsReceived?.find(g => g.purchaseOrderId === poId);
  const bill = data.bills?.find(b => b.purchaseOrderId === poId);
  const expense = data.expenses?.find(e => e.billId === bill?.id);

  return {
    purchaseOrder: { status: po.status, date: po.date },
    goodsReceived: grn ? { status: grn.status, date: grn.receiveDate } : null,
    bill: bill ? { status: bill.status, date: bill.date } : null,
    expense: expense ? { status: expense.status, date: expense.date } : null
  };
};

export const updateGRNStatus = (grnId: string, status: 'received' | 'pending' | 'approved' | 'rejected') => {
  const data = getMockData();
  const grn = data.goodsReceived?.find(g => g.id === grnId);
  if (!grn) return false;

  grn.status = status;
  grn.updatedAt = new Date().toISOString();
  updateMockData(data);
  return true;
};

export const updateGRNQualityStatus = (grnId: string, qualityStatus: 'pending' | 'approved' | 'rejected') => {
  const data = getMockData();
  const grn = data.goodsReceived?.find(g => g.id === grnId);
  if (!grn) return false;

  grn.qualityStatus = qualityStatus;
  grn.updatedAt = new Date().toISOString();
  updateMockData(data);
  return true;
};

export const approveGRN = (grnId: string) => {
  return updateGRNQualityStatus(grnId, 'approved');
};

export const rejectGRN = (grnId: string) => {
  return updateGRNQualityStatus(grnId, 'rejected');
};

export const getVendorOutstanding = (vendorId: string) => {
  const data = getMockData();
  const vendorBills = data.bills?.filter(b => b.vendorId === vendorId && b.status !== 'paid') || [];
  const vendorExpenses = data.expenses?.filter(e => e.vendorId === vendorId && e.status !== 'paid') || [];
  
  const totalOutstanding = [
    ...vendorBills.map(b => b.total - b.paidAmount),
    ...vendorExpenses.map(e => e.amount)
  ].reduce((sum, amount) => sum + amount, 0);

  return {
    totalOutstanding,
    billCount: vendorBills.length,
    expenseCount: vendorExpenses.length,
    items: [
      ...vendorBills.map(b => ({ type: 'bill', number: b.billNumber, amount: b.total - b.paidAmount, date: b.dueDate })),
      ...vendorExpenses.map(e => ({ type: 'expense', number: e.expenseNumber, amount: e.amount, date: e.dueDate }))
    ]
  };
};
