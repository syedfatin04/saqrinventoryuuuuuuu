import { downloadInvoicePDF } from './pdfUtils';
import { Invoice, Customer } from './mockData';

// Test PDF generation with sample data
export const testPDFGeneration = () => {
  const testInvoice: Invoice = {
    id: 'test-1',
    invoiceNumber: 'TEST-001',
    customerId: 'test-customer',
    customerName: 'Test Customer',
    date: '2025-01-15',
    dueDate: '2025-02-15',
    items: [
      {
        itemId: '1',
        itemName: 'Test Product',
        quantity: 2,
        price: 100,
        total: 200
      }
    ],
    subtotal: 200,
    tax: 20,
    total: 220,
    status: 'draft',
    paidAmount: 0
  };

  const testCustomer: Customer = {
    id: 'test-customer',
    name: 'Test Customer',
    email: 'test@example.com',
    phone: '555-1234',
    address: '123 Test Street',
    city: 'Test City',
    state: 'TC',
    zipCode: '12345',
    country: 'Test Country',
    type: 'individual',
    status: 'active',
    notes: 'Test customer'
  };

  try {
    downloadInvoicePDF(testInvoice, testCustomer);
    console.log('PDF generation test successful!');
    return true;
  } catch (error) {
    console.error('PDF generation test failed:', error);
    return false;
  }
};
