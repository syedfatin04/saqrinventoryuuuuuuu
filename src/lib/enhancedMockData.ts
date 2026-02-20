// Enhanced Mock Data Generator for Saqr Inventory 2.0
// Data spans from January 2025 to February 2026

import { Customer, Vendor, Item, Invoice, Bill, Quote, CreditNote, BankAccount, Expense } from './mockData';

// Helper functions
const randomBetween = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomDate = (start: Date, end: Date) => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};
const addDays = (date: Date, days: number) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};
const addMonths = (date: Date, months: number) => {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
};

// Date ranges for data generation
const startDate = new Date('2025-01-01');
const endDate = new Date('2026-02-28');

// Enhanced Customers (20 customers)
const customers: Customer[] = [
  { id: 'CUST001', name: 'Acme Corporation', email: 'contact@acme.com', phone: '+971-4-123-4567', balance: 45000, createdAt: '2025-01-15' },
  { id: 'CUST002', name: 'Tech Solutions Inc', email: 'info@techsol.com', phone: '+971-4-234-5678', balance: 28500, createdAt: '2025-02-20' },
  { id: 'CUST003', name: 'Global Traders Ltd', email: 'sales@globaltraders.com', phone: '+971-4-345-6789', balance: 62000, createdAt: '2025-03-10' },
  { id: 'CUST004', name: 'Premier Industries', email: 'contact@premier.com', phone: '+971-4-456-7890', balance: 0, createdAt: '2025-04-05' },
  { id: 'CUST005', name: 'Sunset Enterprises', email: 'info@sunset.com', phone: '+971-4-567-8901', balance: 32500, createdAt: '2025-05-12' },
  { id: 'CUST006', name: 'Digital Dynamics', email: 'hello@digitaldynamics.com', phone: '+971-4-678-9012', balance: 48500, createdAt: '2025-06-01' },
  { id: 'CUST007', name: 'Innovation Labs', email: 'contact@innovationlabs.com', phone: '+971-4-789-0123', balance: 82000, createdAt: '2025-06-15' },
  { id: 'CUST008', name: 'Future Systems', email: 'info@futuresystems.com', phone: '+971-4-890-1234', balance: 19500, createdAt: '2025-07-03' },
  { id: 'CUST009', name: 'Alpha Technologies', email: 'sales@alphatech.com', phone: '+971-4-901-2345', balance: 57500, createdAt: '2025-07-20' },
  { id: 'CUST010', name: 'Beta Solutions', email: 'contact@betasolutions.com', phone: '+971-4-012-3456', balance: 34200, createdAt: '2025-08-10' },
  { id: 'CUST011', name: 'Gamma Industries', email: 'info@gammaindustries.com', phone: '+971-4-123-4568', balance: 16800, createdAt: '2025-08-25' },
  { id: 'CUST012', name: 'Delta Enterprises', email: 'hello@deltaenterprises.com', phone: '+971-4-234-5679', balance: 39800, createdAt: '2025-09-05' },
  { id: 'CUST013', name: 'Omega Corporation', email: 'sales@omega.com', phone: '+971-4-345-6780', balance: 73000, createdAt: '2025-09-20' },
  { id: 'CUST014', name: 'Zenith Technologies', email: 'contact@zenith.com', phone: '+971-4-456-7891', balance: 21000, createdAt: '2025-10-05' },
  { id: 'CUST015', name: 'Apex Solutions', email: 'info@apex.com', phone: '+971-4-567-8902', balance: 55000, createdAt: '2025-10-15' },
  { id: 'CUST016', name: 'Nexus Industries', email: 'hello@nexus.com', phone: '+971-4-678-9013', balance: 41000, createdAt: '2025-11-01' },
  { id: 'CUST017', name: 'Vortex Systems', email: 'sales@vortex.com', phone: '+971-4-789-0124', balance: 29000, createdAt: '2025-11-15' },
  { id: 'CUST018', name: 'Quantum Computing', email: 'contact@quantum.com', phone: '+971-4-890-1235', balance: 95000, createdAt: '2025-12-01' },
  { id: 'CUST019', name: 'Stellar Technologies', email: 'info@stellar.com', phone: '+971-4-901-2346', balance: 37000, createdAt: '2026-01-10' },
  { id: 'CUST020', name: 'Cosmic Solutions', email: 'hello@cosmic.com', phone: '+971-4-012-3457', balance: 18000, createdAt: '2026-01-25' },
];

// Enhanced Vendors (15 vendors)
const vendors: Vendor[] = [
  { id: 'VEND001', name: 'Office Supplies Co', email: 'orders@officesupplies.com', phone: '+971-4-111-2222', balance: -15000, createdAt: '2025-01-10' },
  { id: 'VEND002', name: 'Tech Distributors', email: 'sales@techdist.com', phone: '+971-4-222-3333', balance: -28500, createdAt: '2025-02-15' },
  { id: 'VEND003', name: 'Manufacturing Parts', email: 'info@mfgparts.com', phone: '+971-4-333-4444', balance: 0, createdAt: '2025-03-20' },
  { id: 'VEND004', name: 'Global Electronics', email: 'sales@globalelectronics.com', phone: '+971-4-444-5555', balance: -32000, createdAt: '2025-04-10' },
  { id: 'VEND005', name: 'Industrial Solutions', email: 'orders@industrialsolutions.com', phone: '+971-4-555-6666', balance: -17500, createdAt: '2025-05-15' },
  { id: 'VEND006', name: 'Digital Components', email: 'info@digitalcomponents.com', phone: '+971-4-666-7777', balance: -19800, createdAt: '2025-06-01' },
  { id: 'VEND007', name: 'Advanced Materials', email: 'contact@advancedmaterials.com', phone: '+971-4-777-8888', balance: -16500, createdAt: '2025-06-20' },
  { id: 'VEND008', name: 'Tech Innovations', email: 'sales@techinnovations.com', phone: '+971-4-888-9999', balance: -21200, createdAt: '2025-07-05' },
  { id: 'VEND009', name: 'Smart Devices Ltd', email: 'info@smartdevices.com', phone: '+971-4-999-0000', balance: -24000, createdAt: '2025-07-20' },
  { id: 'VEND010', name: 'Precision Tools', email: 'sales@precisiontools.com', phone: '+971-4-000-1111', balance: -13000, createdAt: '2025-08-10' },
  { id: 'VEND011', name: 'Power Systems Inc', email: 'orders@powersystems.com', phone: '+971-4-111-2223', balance: -28000, createdAt: '2025-09-01' },
  { id: 'VEND012', name: 'Network Solutions', email: 'info@networksolutions.com', phone: '+971-4-222-3334', balance: -19000, createdAt: '2025-09-15' },
  { id: 'VEND013', name: 'Cloud Services Ltd', email: 'sales@cloudservices.com', phone: '+971-4-333-4445', balance: -35000, createdAt: '2025-10-01' },
  { id: 'VEND014', name: 'Security Systems', email: 'contact@securitysystems.com', phone: '+971-4-444-5556', balance: -22000, createdAt: '2025-11-01' },
  { id: 'VEND015', name: 'AI Solutions', email: 'info@aisolutions.com', phone: '+971-4-555-6667', balance: -41000, createdAt: '2025-12-01' },
];

// Enhanced Items (25 items with realistic data)
const items: Item[] = [
  { id: 'ITEM001', name: 'Laptop Pro 15"', sku: 'LAP-001', category: 'Electronics', stock: 45, reorderPoint: 10, price: 4999, cost: 3499, warehouse: 'Main' },
  { id: 'ITEM002', name: 'Wireless Mouse', sku: 'ACC-002', category: 'Accessories', stock: 8, reorderPoint: 20, price: 149, cost: 75, warehouse: 'Main' },
  { id: 'ITEM003', name: 'Office Chair Deluxe', sku: 'FUR-003', category: 'Furniture', stock: 120, reorderPoint: 15, price: 1299, cost: 850, warehouse: 'Warehouse A' },
  { id: 'ITEM004', name: 'Standing Desk', sku: 'FUR-004', category: 'Furniture', stock: 30, reorderPoint: 10, price: 1999, cost: 1400, warehouse: 'Warehouse A' },
  { id: 'ITEM005', name: 'USB-C Cable', sku: 'ACC-005', category: 'Accessories', stock: 200, reorderPoint: 50, price: 59, cost: 28, warehouse: 'Main' },
  { id: 'ITEM006', name: '4K Monitor 27"', sku: 'ELE-006', category: 'Electronics', stock: 25, reorderPoint: 8, price: 1899, cost: 1300, warehouse: 'Main' },
  { id: 'ITEM007', name: 'Gaming Keyboard RGB', sku: 'KEY-007', category: 'Accessories', stock: 25, reorderPoint: 10, price: 289, cost: 165, warehouse: 'Main' },
  { id: 'ITEM008', name: 'Bluetooth Headphones', sku: 'AUD-008', category: 'Accessories', stock: 60, reorderPoint: 15, price: 599, cost: 380, warehouse: 'Main' },
  { id: 'ITEM009', name: 'Webcam HD', sku: 'CAM-009', category: 'Electronics', stock: 30, reorderPoint: 10, price: 399, cost: 250, warehouse: 'Main' },
  { id: 'ITEM010', name: 'Mechanical Keyboard', sku: 'KEY-010', category: 'Accessories', stock: 42, reorderPoint: 12, price: 499, cost: 285, warehouse: 'Main' },
  { id: 'ITEM011', name: 'Dual Monitor Stand', sku: 'STA-011', category: 'Accessories', stock: 15, reorderPoint: 5, price: 249, cost: 145, warehouse: 'Main' },
  { id: 'ITEM012', name: 'USB-C Hub', sku: 'HUB-012', category: 'Accessories', stock: 85, reorderPoint: 20, price: 129, cost: 72, warehouse: 'Main' },
  { id: 'ITEM013', name: 'Ergonomic Mouse Pad', sku: 'PAD-013', category: 'Accessories', stock: 150, reorderPoint: 30, price: 59, cost: 30, warehouse: 'Main' },
  { id: 'ITEM014', name: 'Laptop Stand', sku: 'STA-014', category: 'Accessories', stock: 40, reorderPoint: 10, price: 189, cost: 105, warehouse: 'Main' },
  { id: 'ITEM015', name: 'Noise Cancelling Headphones', sku: 'AUD-015', category: 'Accessories', stock: 20, reorderPoint: 5, price: 899, cost: 580, warehouse: 'Main' },
  { id: 'ITEM016', name: 'Tablet Pro 12"', sku: 'TAB-016', category: 'Electronics', stock: 35, reorderPoint: 8, price: 2999, cost: 2100, warehouse: 'Main' },
  { id: 'ITEM017', name: 'Smartphone Flagship', sku: 'PHO-017', category: 'Electronics', stock: 50, reorderPoint: 15, price: 3999, cost: 2800, warehouse: 'Main' },
  { id: 'ITEM018', name: 'Wireless Charger', sku: 'ACC-018', category: 'Accessories', stock: 120, reorderPoint: 25, price: 99, cost: 55, warehouse: 'Main' },
  { id: 'ITEM019', name: 'External SSD 1TB', sku: 'STO-019', category: 'Electronics', stock: 65, reorderPoint: 12, price: 799, cost: 500, warehouse: 'Main' },
  { id: 'ITEM020', name: 'Graphics Card RTX', sku: 'GPU-020', category: 'Electronics', stock: 12, reorderPoint: 5, price: 4999, cost: 3500, warehouse: 'Main' },
  { id: 'ITEM021', name: 'Gaming Chair', sku: 'FUR-021', category: 'Furniture', stock: 28, reorderPoint: 8, price: 1599, cost: 1100, warehouse: 'Warehouse B' },
  { id: 'ITEM022', name: 'Desk Lamp LED', sku: 'LIG-022', category: 'Accessories', stock: 95, reorderPoint: 20, price: 79, cost: 45, warehouse: 'Main' },
  { id: 'ITEM023', name: 'Cable Management', sku: 'ACC-023', category: 'Accessories', stock: 200, reorderPoint: 40, price: 29, cost: 15, warehouse: 'Main' },
  { id: 'ITEM024', name: 'Server Rack 42U', sku: 'SRV-024', category: 'Equipment', stock: 8, reorderPoint: 3, price: 8999, cost: 6500, warehouse: 'Warehouse B' },
  { id: 'ITEM025', name: 'Network Switch 24P', sku: 'NET-025', category: 'Equipment', stock: 15, reorderPoint: 5, price: 2499, cost: 1800, warehouse: 'Warehouse B' },
];

// Bank Accounts
const bankAccounts: BankAccount[] = [
  { id: 'BANK001', name: 'Main Business Account', accountNumber: 'AE1234567890123456', balance: 1250000, currency: 'AED' },
  { id: 'BANK002', name: 'Operations Account', accountNumber: 'AE9876543210987654', balance: 450000, currency: 'AED' },
  { id: 'BANK003', name: 'Reserve Account', accountNumber: 'AE5555666677778888', balance: 750000, currency: 'AED' },
];

// Generate invoices
const generateInvoices = (): Invoice[] => {
  const invoices: Invoice[] = [];
  let invoiceCounter = 1;
  
  // Generate invoices for each month from Jan 2025 to Feb 2026
  let currentDate = new Date('2025-01-01');
  
  while (currentDate <= endDate) {
    const monthInvoices = randomBetween(8, 15); // 8-15 invoices per month
    
    for (let i = 0; i < monthInvoices; i++) {
      const invoiceDate = randomDate(
        new Date(currentDate.getFullYear(), currentDate.getMonth(), 1),
        new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
      );
      
      const customer = customers[randomBetween(0, customers.length - 1)];
      const numItems = randomBetween(1, 5);
      const invoiceItems = [];
      let subtotal = 0;
      
      for (let j = 0; j < numItems; j++) {
        const item = items[randomBetween(0, items.length - 1)];
        const quantity = randomBetween(1, 10);
        const total = item.price * quantity;
        subtotal += total;
        
        invoiceItems.push({
          itemId: item.id,
          itemName: item.name,
          quantity,
          price: item.price,
          total
        });
      }
      
      const tax = subtotal * 0.1; // 10% VAT
      const total = subtotal + tax;
      const dueDate = addDays(invoiceDate, randomBetween(15, 45));
      
      const statuses: Invoice['status'][] = ['draft', 'sent', 'paid', 'overdue'];
      const weights = [0.05, 0.15, 0.70, 0.10]; // 70% paid, 15% sent, 10% overdue, 5% draft
      const status = weightedRandom(statuses, weights);
      
      invoices.push({
        id: `INV${String(invoiceCounter).padStart(5, '0')}`,
        invoiceNumber: `INV-2025-${String(invoiceCounter).padStart(4, '0')}`,
        customerId: customer.id,
        customerName: customer.name,
        date: invoiceDate.toISOString(),
        dueDate: dueDate.toISOString(),
        items: invoiceItems,
        subtotal,
        tax,
        total,
        status,
        paidAmount: status === 'paid' ? total : (status === 'overdue' ? total * 0.3 : 0)
      });
      
      invoiceCounter++;
    }
    
    currentDate = addMonths(currentDate, 1);
  }
  
  return invoices;
};

// Generate bills
const generateBills = (): Bill[] => {
  const bills: Bill[] = [];
  let billCounter = 1;
  
  let currentDate = new Date('2025-01-01');
  
  while (currentDate <= endDate) {
    const monthBills = randomBetween(6, 12); // 6-12 bills per month
    
    for (let i = 0; i < monthBills; i++) {
      const billDate = randomDate(
        new Date(currentDate.getFullYear(), currentDate.getMonth(), 1),
        new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
      );
      
      const vendor = vendors[randomBetween(0, vendors.length - 1)];
      const numItems = randomBetween(1, 8);
      const billItems = [];
      let subtotal = 0;
      
      for (let j = 0; j < numItems; j++) {
        const item = items[randomBetween(0, items.length - 1)];
        const quantity = randomBetween(5, 50);
        const total = item.cost * quantity;
        subtotal += total;
        
        billItems.push({
          itemId: item.id,
          itemName: item.name,
          quantity,
          cost: item.cost,
          total
        });
      }
      
      const tax = subtotal * 0.1; // 10% VAT
      const total = subtotal + tax;
      const dueDate = addDays(billDate, randomBetween(20, 60));
      
      const statuses: Bill['status'][] = ['pending', 'paid', 'overdue'];
      const weights = [0.20, 0.65, 0.15]; // 65% paid, 20% pending, 15% overdue
      const status = weightedRandom(statuses, weights);
      
      bills.push({
        id: `BILL${String(billCounter).padStart(5, '0')}`,
        billNumber: `BILL-2025-${String(billCounter).padStart(4, '0')}`,
        vendorId: vendor.id,
        vendorName: vendor.name,
        date: billDate.toISOString(),
        dueDate: dueDate.toISOString(),
        items: billItems,
        subtotal,
        tax,
        total,
        status,
        paidAmount: status === 'paid' ? total : 0,
        purchaseOrderNumber: `PO-${String(randomBetween(1, 200)).padStart(3, '0')}`,
        notes: `Bill generated for ${vendor.name} in ${currentDate.toLocaleString('default', { month: 'long' })} ${currentDate.getFullYear()}`
      });
      
      billCounter++;
    }
    
    currentDate = addMonths(currentDate, 1);
  }
  
  return bills;
};

// Generate quotes
const generateQuotes = (): Quote[] => {
  const quotes: Quote[] = [];
  let quoteCounter = 1;
  
  let currentDate = new Date('2025-01-01');
  
  while (currentDate <= endDate) {
    const monthQuotes = randomBetween(5, 10); // 5-10 quotes per month
    
    for (let i = 0; i < monthQuotes; i++) {
      const quoteDate = randomDate(
        new Date(currentDate.getFullYear(), currentDate.getMonth(), 1),
        new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
      );
      
      const customer = customers[randomBetween(0, customers.length - 1)];
      const numItems = randomBetween(1, 4);
      const quoteItems = [];
      let subtotal = 0;
      
      for (let j = 0; j < numItems; j++) {
        const item = items[randomBetween(0, items.length - 1)];
        const quantity = randomBetween(1, 8);
        const total = item.price * quantity;
        subtotal += total;
        
        quoteItems.push({
          itemId: item.id,
          itemName: item.name,
          quantity,
          price: item.price,
          total
        });
      }
      
      const tax = subtotal * 0.1;
      const total = subtotal + tax;
      const validUntil = addDays(quoteDate, randomBetween(15, 45));
      
      const statuses: Quote['status'][] = ['draft', 'sent', 'accepted', 'rejected', 'expired'];
      const weights = [0.10, 0.25, 0.35, 0.20, 0.10]; // 35% accepted, 25% sent, 20% rejected, 10% each draft/expired
      const status = weightedRandom(statuses, weights);
      
      quotes.push({
        id: `QUOTE${String(quoteCounter).padStart(5, '0')}`,
        quoteNumber: `QUOTE-2025-${String(quoteCounter).padStart(4, '0')}`,
        customerId: customer.id,
        customerName: customer.name,
        date: quoteDate.toISOString(),
        validUntil: validUntil.toISOString(),
        items: quoteItems,
        subtotal,
        tax,
        total,
        status,
        notes: `Quote for ${customer.name} - ${status === 'accepted' ? 'Accepted and ready for invoicing' : 'Pending response'}`
      });
      
      quoteCounter++;
    }
    
    currentDate = addMonths(currentDate, 1);
  }
  
  return quotes;
};

// Generate credit notes
const generateCreditNotes = (): CreditNote[] => {
  const creditNotes: CreditNote[] = [];
  let creditCounter = 1;
  
  let currentDate = new Date('2025-01-01');
  
  while (currentDate <= endDate) {
    const monthCredits = randomBetween(2, 6); // 2-6 credit notes per month
    
    for (let i = 0; i < monthCredits; i++) {
      const creditDate = randomDate(
        new Date(currentDate.getFullYear(), currentDate.getMonth(), 1),
        new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
      );
      
      const customer = customers[randomBetween(0, customers.length - 1)];
      const numItems = randomBetween(1, 3);
      const creditItems = [];
      let subtotal = 0;
      
      const reasons = ['Product return', 'Price adjustment', 'Damaged goods', 'Wrong item delivered', 'Service credit'];
      const reason = reasons[randomBetween(0, reasons.length - 1)];
      
      for (let j = 0; j < numItems; j++) {
        const item = items[randomBetween(0, items.length - 1)];
        const quantity = randomBetween(1, 5);
        const total = item.price * quantity;
        subtotal += total;
        
        creditItems.push({
          itemId: item.id,
          itemName: item.name,
          quantity,
          price: item.price,
          total
        });
      }
      
      const tax = subtotal * 0.1;
      const total = subtotal + tax;
      
      const statuses: CreditNote['status'][] = ['draft', 'sent', 'applied'];
      const weights = [0.10, 0.30, 0.60]; // 60% applied, 30% sent, 10% draft
      const status = weightedRandom(statuses, weights);
      
      creditNotes.push({
        id: `CN${String(creditCounter).padStart(5, '0')}`,
        creditNoteNumber: `CN-2025-${String(creditCounter).padStart(4, '0')}`,
        customerId: customer.id,
        customerName: customer.name,
        date: creditDate.toISOString(),
        reason,
        items: creditItems,
        subtotal,
        tax,
        total,
        status,
        notes: `Credit note for ${reason} - ${status === 'applied' ? 'Applied to customer account' : 'Pending processing'}`
      });
      
      creditCounter++;
    }
    
    currentDate = addMonths(currentDate, 1);
  }
  
  return creditNotes;
};

// Helper function for weighted random selection
function weightedRandom<T>(items: T[], weights: number[]): T {
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  let random = Math.random() * totalWeight;
  
  for (let i = 0; i < items.length; i++) {
    random -= weights[i];
    if (random <= 0) {
      return items[i];
    }
  }
  
  return items[items.length - 1];
}

// Generate Purchase Orders
const generatePurchaseOrders = () => {
  const purchaseOrders = [];
  let poCounter = 1;
  
  let currentDate = new Date('2025-01-01');
  
  while (currentDate <= endDate) {
    const monthPOs = randomBetween(4, 8);
    
    for (let i = 0; i < monthPOs; i++) {
      const poDate = randomDate(
        new Date(currentDate.getFullYear(), currentDate.getMonth(), 1),
        new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
      );
      
      const vendor = vendors[randomBetween(0, vendors.length - 1)];
      const numItems = randomBetween(2, 6);
      const poItems = [];
      let subtotal = 0;
      
      for (let j = 0; j < numItems; j++) {
        const item = items[randomBetween(0, items.length - 1)];
        const quantity = randomBetween(10, 100);
        const total = item.cost * quantity;
        subtotal += total;
        
        poItems.push({
          itemId: item.id,
          itemName: item.name,
          quantity,
          cost: item.cost,
          total
        });
      }
      
      const tax = subtotal * 0.1;
      const total = subtotal + tax;
      const expectedDate = addDays(poDate, randomBetween(7, 21));
      
      purchaseOrders.push({
        id: `PO${String(poCounter).padStart(5, '0')}`,
        poNumber: `PO-2025-${String(poCounter).padStart(4, '0')}`,
        vendorId: vendor.id,
        vendorName: vendor.name,
        date: poDate.toISOString(),
        expectedDate: expectedDate.toISOString(),
        items: poItems,
        subtotal,
        tax,
        total,
        status: randomBetween(0, 2) === 0 ? 'received' : 'pending'
      });
      
      poCounter++;
    }
    
    currentDate = addMonths(currentDate, 1);
  }
  
  return purchaseOrders;
};

// Generate Sales Orders
const generateSalesOrders = () => {
  const salesOrders = [];
  let soCounter = 1;
  
  let currentDate = new Date('2025-01-01');
  
  while (currentDate <= endDate) {
    const monthSOs = randomBetween(5, 10);
    
    for (let i = 0; i < monthSOs; i++) {
      const soDate = randomDate(
        new Date(currentDate.getFullYear(), currentDate.getMonth(), 1),
        new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
      );
      
      const customer = customers[randomBetween(0, customers.length - 1)];
      const numItems = randomBetween(1, 5);
      const soItems = [];
      let subtotal = 0;
      
      for (let j = 0; j < numItems; j++) {
        const item = items[randomBetween(0, items.length - 1)];
        const quantity = randomBetween(1, 20);
        const total = item.price * quantity;
        subtotal += total;
        
        soItems.push({
          itemId: item.id,
          itemName: item.name,
          quantity,
          price: item.price,
          total
        });
      }
      
      const tax = subtotal * 0.1;
      const total = subtotal + tax;
      
      salesOrders.push({
        id: `SO${String(soCounter).padStart(5, '0')}`,
        soNumber: `SO-2025-${String(soCounter).padStart(4, '0')}`,
        customerId: customer.id,
        customerName: customer.name,
        date: soDate.toISOString(),
        items: soItems,
        subtotal,
        tax,
        total,
        status: randomBetween(0, 2) === 0 ? 'fulfilled' : 'pending'
      });
      
      soCounter++;
    }
    
    currentDate = addMonths(currentDate, 1);
  }
  
  return salesOrders;
};

// Generate GRN (Goods Received Notes)
const generateGRN = () => {
  const grn = [];
  let grnCounter = 1;
  
  let currentDate = new Date('2025-01-01');
  
  while (currentDate <= endDate) {
    const monthGRNs = randomBetween(3, 7);
    
    for (let i = 0; i < monthGRNs; i++) {
      const grnDate = randomDate(
        new Date(currentDate.getFullYear(), currentDate.getMonth(), 1),
        new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
      );
      
      const vendor = vendors[randomBetween(0, vendors.length - 1)];
      const numItems = randomBetween(2, 5);
      const grnItems = [];
      
      for (let j = 0; j < numItems; j++) {
        const item = items[randomBetween(0, items.length - 1)];
        const quantityOrdered = randomBetween(20, 100);
        const quantityReceived = Math.floor(quantityOrdered * (0.9 + Math.random() * 0.2)); // 90-110% of ordered
        
        grnItems.push({
          itemId: item.id,
          itemName: item.name,
          quantityOrdered,
          quantityReceived,
          cost: item.cost
        });
      }
      
      grn.push({
        id: `GRN${String(grnCounter).padStart(5, '0')}`,
        grnNumber: `GRN-2025-${String(grnCounter).padStart(4, '0')}`,
        vendorId: vendor.id,
        vendorName: vendor.name,
        date: grnDate.toISOString(),
        items: grnItems,
        status: 'received'
      });
      
      grnCounter++;
    }
    
    currentDate = addMonths(currentDate, 1);
  }
  
  return grn;
};

// Generate Expenses
const generateExpenses = () => {
  const expenses = [];
  let expCounter = 1;
  
  const categories = ['Office Supplies', 'Utilities', 'Rent', 'Marketing', 'Travel', 'Training', 'Maintenance', 'Insurance'];
  const descriptions = [
    'Monthly office supplies purchase',
    'Electricity bill payment',
    'Office rent for the month',
    'Digital marketing campaign',
    'Business travel expenses',
    'Employee training program',
    'Equipment maintenance',
    'Insurance premium payment'
  ];
  
  const statuses: ('pending' | 'approved' | 'rejected' | 'paid')[] = ['pending', 'approved', 'rejected', 'paid'];
  const paymentMethods = ['Cash', 'Credit Card', 'Bank Transfer', 'Company Card', 'Personal Card'];
  const departments = ['Operations', 'Sales', 'Marketing', 'Finance', 'HR', 'IT', 'Procurement'];
  const vendors = ['Office Depot', 'DEWA', 'Emaar', 'Google Ads', 'Emirates Airlines', 'Coursera', 'Maintenance Co', 'AXA Insurance'];
  
  let currentDate = new Date('2025-01-01');
  
  while (currentDate <= endDate) {
    const monthExpenses = randomBetween(8, 15);
    
    for (let i = 0; i < monthExpenses; i++) {
      const expDate = randomDate(
        new Date(currentDate.getFullYear(), currentDate.getMonth(), 1),
        new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
      );
      
      const category = categories[randomBetween(0, categories.length - 1)];
      const amount = randomBetween(500, 15000);
      const status = statuses[randomBetween(0, statuses.length - 1)];
      
      const expense: Expense = {
        id: `EXP${String(expCounter).padStart(5, '0')}`,
        expenseNumber: `EXP-2025-${String(expCounter).padStart(4, '0')}`,
        date: expDate.toISOString(),
        category,
        description: descriptions[randomBetween(0, descriptions.length - 1)],
        amount,
        status,
        vendor: vendors[randomBetween(0, vendors.length - 1)],
        receipt: `RCP-${String(expCounter).padStart(6, '0')}`,
        notes: `Expense generated for ${category.toLowerCase()} in ${currentDate.toLocaleString('default', { month: 'long' })} ${currentDate.getFullYear()}`,
        paymentMethod: paymentMethods[randomBetween(0, paymentMethods.length - 1)],
        department: departments[randomBetween(0, departments.length - 1)],
        reimbursable: randomBetween(0, 1) === 1,
        projectCode: `PRJ-${String(randomBetween(1, 100)).padStart(3, '0')}`
      };
      
      // Add approvedBy and approvedDate for approved/paid expenses
      if (status === 'approved' || status === 'paid') {
        expense.approvedBy = ['John Smith', 'Sarah Johnson', 'Mike Wilson'][randomBetween(0, 2)];
        expense.approvedDate = new Date(expDate.getTime() + randomBetween(1, 7) * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      }
      
      expenses.push(expense);
      expCounter++;
    }
    
    currentDate.setMonth(currentDate.getMonth() + 1);
  }
  
  return expenses;
};

const generateStockMovements = () => {
  const movements = [];
  let moveCounter = 1;
  
  let currentDate = new Date('2025-01-01');
  
  while (currentDate <= endDate) {
    const monthMoves = randomBetween(10, 20);
    
    for (let i = 0; i < monthMoves; i++) {
      const moveDate = randomDate(
        new Date(currentDate.getFullYear(), currentDate.getMonth(), 1),
        new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
      );
      
      const item = items[randomBetween(0, items.length - 1)];
      const types = ['in', 'out', 'adjustment'];
      const type = types[randomBetween(0, types.length - 1)];
      const quantity = randomBetween(1, 50);
      
      const reasons = {
        in: ['Purchase', 'Return', 'Transfer In', 'Correction'],
        out: ['Sale', 'Damage', 'Transfer Out', 'Theft'],
        adjustment: ['Stock Count', 'Damage', 'Expiration', 'Correction']
      };
      
      movements.push({
        id: `MOV${String(moveCounter).padStart(5, '0')}`,
        movementNumber: `MOV-2025-${String(moveCounter).padStart(4, '0')}`,
        type,
        itemId: item.id,
        itemName: item.name,
        quantity,
        reason: reasons[type as keyof typeof reasons][randomBetween(0, reasons[type as keyof typeof reasons].length - 1)],
        date: moveDate.toISOString(),
        reference: `REF-${randomBetween(1000, 9999)}`,
        notes: `Stock ${type} movement`,
        createdBy: 'System'
      });
      
      moveCounter++;
    }
    
    currentDate = addMonths(currentDate, 1);
  }
  
  return movements;
};

// Generate all data
const LIMIT_PER_ENTITY = 25;

const invoices = generateInvoices().slice(0, LIMIT_PER_ENTITY);
const bills = generateBills().slice(0, LIMIT_PER_ENTITY);
const quotes = generateQuotes().slice(0, LIMIT_PER_ENTITY);
const creditNotes = generateCreditNotes().slice(0, LIMIT_PER_ENTITY);
const purchaseOrders = generatePurchaseOrders().slice(0, LIMIT_PER_ENTITY);
const salesOrders = generateSalesOrders().slice(0, LIMIT_PER_ENTITY);
const grn = generateGRN().slice(0, LIMIT_PER_ENTITY);
const expenses = generateExpenses().slice(0, LIMIT_PER_ENTITY);
const stockMovements = generateStockMovements().slice(0, LIMIT_PER_ENTITY);

// Export the enhanced data
export const ENHANCED_MOCK_DATA = {
  customers,
  vendors,
  items,
  invoices,
  bills,
  quotes,
  creditNotes,
  bankAccounts,
  purchaseOrders,
  salesOrders,
  grn,
  expenses,
  stockMovements,
  // Additional data for other modules
  users: [
    { id: '1', name: 'Admin User', email: 'admin@saqr.com', role: 'admin', lastLogin: new Date().toISOString(), createdAt: '2025-01-01', permissions: ['all'] },
    { id: '2', name: 'John Smith', email: 'john@saqr.com', role: 'manager', lastLogin: new Date().toISOString(), createdAt: '2025-01-15', permissions: ['read', 'write'] },
    { id: '3', name: 'Sarah Johnson', email: 'sarah@saqr.com', role: 'user', lastLogin: new Date().toISOString(), createdAt: '2025-02-01', permissions: ['read'] },
  ],
  warehouses: [
    { id: 'WH001', name: 'Main Warehouse', location: 'Dubai Industrial Area', capacity: 10000, currentStock: 6500 },
    { id: 'WH002', name: 'Warehouse A', location: 'Sharjah Free Zone', capacity: 8000, currentStock: 4200 },
    { id: 'WH003', name: 'Warehouse B', location: 'Abu Dhabi Logistics', capacity: 12000, currentStock: 7800 },
  ],
  purchaseReturns: [],
  stockTransfers: [],
  stockAdjustments: [],
  inventoryIntelligence: [],
  auditLog: [],
  reports: {
    profitLoss: [],
    balanceSheet: [],
    vatReports: [],
    inventorySummary: [],
    topCustomers: [],
    income: [],
    expenses: [],
    auditLog: [],
  }
};

console.log('Enhanced Mock Data Generated:');
console.log(`- Customers: ${customers.length}`);
console.log(`- Vendors: ${vendors.length}`);
console.log(`- Items: ${items.length}`);
console.log(`- Invoices: ${invoices.length}`);
console.log(`- Bills: ${bills.length}`);
console.log(`- Quotes: ${quotes.length}`);
console.log(`- Credit Notes: ${creditNotes.length}`);
console.log(`- Bank Accounts: ${bankAccounts.length}`);
console.log(`- Purchase Orders: ${purchaseOrders.length}`);
console.log(`- Sales Orders: ${salesOrders.length}`);
console.log(`- GRN: ${grn.length}`);
console.log(`- Expenses: ${expenses.length}`);
console.log(`- Stock Movements: ${stockMovements.length}`);
