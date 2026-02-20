import { jsPDF } from 'jspdf';
import { Invoice, Customer } from './mockData';

export const generateInvoicePDF = (invoice: Invoice, customer: Customer) => {
  try {
    // Validate required data
    if (!invoice || !customer) {
      throw new Error('Invalid invoice or customer data');
    }
    
    const doc = new jsPDF();
  
  // Set up colors
  const primaryColor = '#3B82F6';
  const secondaryColor = '#6B7280';
  const accentColor = '#10B981';
  
  // Company Information
  const companyName = 'Saqr Business Solutions';
  const companyAddress = '123 Business Street\nTech City, TC 12345\nPhone: (555) 123-4567\nEmail: info@saqrbusiness.com';
  
  // Invoice header
  doc.setFillColor(primaryColor);
  doc.rect(0, 0, 210, 30, 'F');
  
  // Company name in header
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text(companyName, 20, 20);
  
  // Invoice title
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('INVOICE', 150, 20);
  
  // Invoice details box
  doc.setFillColor(248, 250, 252);
  doc.rect(120, 35, 80, 40, 'F');
  doc.setDrawColor(primaryColor);
  doc.setLineWidth(0.5);
  doc.rect(120, 35, 80, 40);
  
  // Invoice number and date
  doc.setTextColor(secondaryColor);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Invoice #:', 125, 45);
  doc.text('Date:', 125, 50);
  doc.text('Due Date:', 125, 55);
  doc.text('Status:', 125, 60);
  
  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'bold');
  doc.text(invoice.invoiceNumber || 'N/A', 155, 45);
  doc.text(new Date(invoice.date || new Date()).toLocaleDateString(), 155, 50);
  doc.text(new Date(invoice.dueDate || new Date()).toLocaleDateString(), 155, 55);
  
  // Status with color
  const statusColor = invoice.status === 'paid' ? accentColor : 
                     invoice.status === 'overdue' ? '#EF4444' : 
                     invoice.status === 'sent' ? '#F59E0B' : secondaryColor;
  doc.setTextColor(statusColor);
  doc.text((invoice.status || 'draft').toUpperCase(), 155, 60);
  
  // Customer information
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Bill To:', 20, 45);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(customer.name || 'N/A', 20, 52);
  doc.text(customer.address || 'N/A', 20, 58);
  doc.text(`${customer.city || 'N/A'}, ${customer.state || 'N/A'} ${customer.zipCode || 'N/A'}`, 20, 64);
  doc.text(customer.email || 'N/A', 20, 70);
  
  // Items table header
  doc.setFillColor(primaryColor);
  doc.rect(20, 85, 170, 8, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Description', 25, 91);
  doc.text('Qty', 120, 91);
  doc.text('Price', 140, 91);
  doc.text('Total', 170, 91);
  
  // Items
  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'normal');
  let yPosition = 100;
  
  (invoice.items || []).forEach((item, index) => {
    // Alternate row colors
    if (index % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(20, yPosition - 4, 170, 8, 'F');
    }
    
    doc.text(item.itemName || 'N/A', 25, yPosition);
    doc.text((item.quantity || 0).toString(), 120, yPosition);
    doc.text(`$${(item.price || 0).toFixed(2)}`, 140, yPosition);
    doc.text(`$${(item.total || 0).toFixed(2)}`, 170, yPosition);
    
    yPosition += 8;
  });
  
  // Totals section
  const totalsY = yPosition + 10;
  doc.setFillColor(248, 250, 252);
  doc.rect(120, totalsY, 70, 25, 'F');
  doc.setDrawColor(primaryColor);
  doc.setLineWidth(0.5);
  doc.rect(120, totalsY, 70, 25);
  
  doc.setTextColor(secondaryColor);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Subtotal:', 125, totalsY + 8);
  doc.text('Tax:', 125, totalsY + 13);
  doc.text('Total:', 125, totalsY + 20);
  
  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'bold');
  doc.text(`$${(invoice.subtotal || 0).toFixed(2)}`, 180, totalsY + 8);
  doc.text(`$${(invoice.tax || 0).toFixed(2)}`, 180, totalsY + 13);
  doc.text(`$${(invoice.total || 0).toFixed(2)}`, 180, totalsY + 20);
  
  // Payment information
  const paymentY = totalsY + 35;
  doc.setTextColor(secondaryColor);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Payment Information:', 20, paymentY);
  doc.text('Bank: First National Bank', 20, paymentY + 6);
  doc.text('Account: 1234567890', 20, paymentY + 12);
  doc.text('Routing: 021000021', 20, paymentY + 18);
  
  // Terms and conditions
  doc.text('Terms & Conditions:', 20, paymentY + 30);
  doc.text('• Payment is due within 30 days of invoice date', 20, paymentY + 36);
  doc.text('• Late payments may incur a 1.5% monthly service charge', 20, paymentY + 42);
  doc.text('• Thank you for your business!', 20, paymentY + 48);
  
  // Footer
  doc.setFillColor(primaryColor);
  doc.rect(0, 280, 210, 15, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('Thank you for choosing Saqr Business Solutions', 20, 288);
  doc.text('www.saqrbusiness.com | support@saqrbusiness.com', 20, 293);
  
  return doc;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw new Error('Failed to generate PDF');
  }
};

export const downloadInvoicePDF = (invoice: Invoice, customer: Customer) => {
  try {
    const doc = generateInvoicePDF(invoice, customer);
    const fileName = `Invoice-${invoice.invoiceNumber}.pdf`;
    doc.save(fileName);
  } catch (error) {
    console.error('Error downloading PDF:', error);
    throw error;
  }
};
