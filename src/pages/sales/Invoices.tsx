import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, FileText, Eye, Edit, Trash2, Download, Send, Search,
  Calendar, DollarSign, TrendingUp, Grid, Table, CheckCircle,
  Clock, AlertCircle, User, Mail, Phone, MapPin, Receipt, Package, CreditCard
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { getMockData, updateMockData, Customer, Item, Invoice } from '@/lib/mockData';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';

interface InvoiceDetails {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  customerAddress?: string;
  date: string;
  dueDate: string;
  items: { 
    itemId: string; 
    itemName: string; 
    quantity: number; 
    price: number; 
    total: number;
    description?: string;
  }[];
  subtotal: number;
  tax: number;
  taxRate: number;
  total: number;
  status: 'draft' | 'sent' | 'pending_payment' | 'partially_paid' | 'paid' | 'overdue' | 'cancelled';
  notes?: string;
  terms?: string;
  salesRep?: string;
  discount?: number;
  shippingCost?: number;
  priority?: 'low' | 'medium' | 'high';
  tags?: string[];
  paidAmount?: number;
  paymentDate?: string;
  paymentMethod?: 'cash' | 'credit_card' | 'bank_transfer' | 'check' | 'other';
  // Workflow tracking fields
  salesOrderId?: string;
  salesOrderNumber?: string;
  quoteId?: string;
  quoteNumber?: string;
  isReadOnly?: boolean;
}

const Invoices = () => {
  const [invoices, setInvoices] = useState<InvoiceDetails[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceDetails | null>(null);
  const [paymentData, setPaymentData] = useState({
    amount: 0,
    method: undefined as 'cash' | 'credit_card' | 'bank_transfer' | 'check' | 'other' | undefined
  });
  const [formData, setFormData] = useState({
    customerId: '',
    date: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    notes: '',
    terms: '',
    salesRep: '',
    taxRate: 5,
    discount: 0,
    shippingCost: 0,
    priority: 'medium' as 'low' | 'medium' | 'high',
    paymentMethod: '' as 'cash' | 'credit_card' | 'bank_transfer' | 'check' | 'other' | ''
  });
  const [invoiceItems, setInvoiceItems] = useState<{ 
    itemId: string; 
    quantity: number; 
    price: number; 
    description?: string;
  }[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const data = getMockData();
    const customersData = data.customers || [];
    const itemsData = data.items || [];
    
    const invoicesData = (data.invoices || []).map((invoice, index) => ({
      ...invoice,
      customerEmail: customersData.find(c => c.id === invoice.customerId)?.email,
      customerPhone: customersData.find(c => c.id === invoice.customerId)?.phone,
      customerAddress: `${getRandomAddress()}, ${getRandomCity()}`,
      taxRate: 5,
      salesRep: ['John Smith', 'Sarah Johnson', 'Mike Davis', 'Lisa Wilson'][randomBetween(0, 3)],
      discount: randomBetween(0, 500),
      shippingCost: randomBetween(0, 200),
      priority: ['low', 'medium', 'high'][randomBetween(0, 2)] as 'low' | 'medium' | 'high',
      tags: generateRandomTags(),
      items: invoice.items.map(item => ({
        ...item,
        description: `High quality ${item.itemName.toLowerCase()} with warranty`
      }))
    }));
    
    setCustomers(customersData);
    setItems(itemsData);
    setInvoices(invoicesData);
  };

  const getRandomAddress = () => {
    const addresses = ['Sheikh Zayed Road', 'Al Quoz Street', 'Business Bay', 'Dubai Marina', 'Jumeirah Road'];
    return addresses[randomBetween(0, addresses.length - 1)];
  };

  const getRandomCity = () => {
    const cities = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah'];
    return cities[randomBetween(0, cities.length - 1)];
  };

  const generateRandomTags = () => {
    const allTags = ['Urgent', 'Regular', 'VIP', 'Express', 'Standard', 'Priority', 'Bulk Order'];
    const numTags = randomBetween(1, 2);
    const tags = [];
    for (let i = 0; i < numTags; i++) {
      const tag = allTags[randomBetween(0, allTags.length - 1)];
      if (!tags.includes(tag)) tags.push(tag);
    }
    return tags;
  };

  const randomBetween = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = getMockData();
    const customer = customers.find(c => c.id === formData.customerId);
    
    if (!customer) return;

    const subtotal = invoiceItems.reduce((sum, item) => {
      return sum + (item.quantity * item.price);
    }, 0);
    const discountAmount = subtotal * (formData.discount / 100);
    const afterDiscount = subtotal - discountAmount;
    const tax = afterDiscount * (formData.taxRate / 100);
    const total = afterDiscount + tax + formData.shippingCost;

    if (selectedInvoice && isEditDialogOpen) {
      // Update existing invoice
      const updatedInvoices = invoices.map(invoice => 
        invoice.id === selectedInvoice.id 
          ? { 
              ...invoice, 
              customerId: formData.customerId,
              customerName: customer.name,
              customerEmail: customer.email,
              customerPhone: customer.phone,
              date: formData.date,
              dueDate: formData.dueDate,
              notes: formData.notes,
              terms: formData.terms,
              salesRep: formData.salesRep,
              taxRate: formData.taxRate,
              discount: formData.discount,
              shippingCost: formData.shippingCost,
              priority: formData.priority,
              paymentMethod: formData.paymentMethod || undefined,
              items: invoiceItems.map(item => {
                const itemData = items.find(i => i.id === item.itemId);
                return {
                  itemId: item.itemId,
                  itemName: itemData?.name || '',
                  quantity: item.quantity,
                  price: item.price,
                  total: item.quantity * item.price,
                  description: item.description
                };
              }),
              subtotal,
              tax,
              total
            }
          : invoice
      );
      data.invoices = updatedInvoices;
      updateMockData(data);
      setInvoices(updatedInvoices);
      toast({
        title: "Invoice updated",
        description: "Invoice has been updated successfully."
      });
    } else {
      // Create new invoice
      const newInvoice: InvoiceDetails = {
        id: `INV${Date.now()}`,
        invoiceNumber: `INV-${String(invoices.length + 1).padStart(3, '0')}`,
        customerId: formData.customerId,
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: customer.phone,
        customerAddress: `${getRandomAddress()}, ${getRandomCity()}`,
        date: formData.date,
        dueDate: formData.dueDate,
        items: invoiceItems.map(item => {
          const itemData = items.find(i => i.id === item.itemId);
          return {
            itemId: item.itemId,
            itemName: itemData?.name || '',
            quantity: item.quantity,
            price: item.price,
            total: item.quantity * item.price,
            description: item.description
          };
        }),
        subtotal,
        tax,
        taxRate: formData.taxRate,
        total,
        status: 'draft',
        notes: formData.notes,
        terms: formData.terms,
        salesRep: formData.salesRep,
        discount: formData.discount,
        shippingCost: formData.shippingCost,
        priority: formData.priority,
        paymentMethod: formData.paymentMethod || undefined,
        tags: generateRandomTags(),
        paidAmount: 0
      };
      data.invoices = [...invoices, newInvoice];
      updateMockData(data);
      setInvoices([...invoices, newInvoice]);
      toast({
        title: "Invoice created",
        description: "New invoice has been created successfully."
      });
    }
    
    resetForm();
  };

  const handleEdit = (invoice: InvoiceDetails) => {
    setSelectedInvoice(invoice);
    setFormData({
      customerId: invoice.customerId,
      date: invoice.date,
      dueDate: invoice.dueDate,
      notes: invoice.notes || '',
      terms: invoice.terms || '',
      salesRep: invoice.salesRep || '',
      taxRate: invoice.taxRate,
      discount: invoice.discount || 0,
      shippingCost: invoice.shippingCost || 0,
      priority: invoice.priority || 'medium',
      paymentMethod: invoice.paymentMethod || ''
    });
    setInvoiceItems(invoice.items.map(item => ({
      itemId: item.itemId,
      quantity: item.quantity,
      price: item.price,
      description: item.description
    })));
    setIsEditDialogOpen(true);
  };

  const handleView = (invoice: InvoiceDetails) => {
    setSelectedInvoice(invoice);
    setIsViewDialogOpen(true);
  };

  const handleDelete = (invoice: InvoiceDetails) => {
    setSelectedInvoice(invoice);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (!selectedInvoice) return;
    
    const data = getMockData();
    const updatedInvoices = invoices.filter(invoice => invoice.id !== selectedInvoice.id);
    data.invoices = updatedInvoices;
    updateMockData(data);
    setInvoices(updatedInvoices);
    
    toast({
      title: "Invoice deleted",
      description: "Invoice has been deleted successfully."
    });
    
    setIsDeleteDialogOpen(false);
    setSelectedInvoice(null);
  };

  const resetForm = () => {
    setFormData({
      customerId: '',
      date: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      notes: '',
      terms: '',
      salesRep: '',
      taxRate: 5,
      discount: 0,
      shippingCost: 0,
      priority: 'medium',
      paymentMethod: ''
    });
    setInvoiceItems([]);
    setSelectedInvoice(null);
    setIsCreateDialogOpen(false);
    setIsEditDialogOpen(false);
  };

  const exportToExcel = () => {
    const csvContent = [
      ['Invoice Number', 'Customer', 'Date', 'Due Date', 'Status', 'Subtotal', 'Tax', 'Total', 'Sales Rep'],
      ...invoices.map(invoice => [
        invoice.invoiceNumber,
        invoice.customerName,
        invoice.date,
        invoice.dueDate,
        invoice.status,
        invoice.subtotal.toString(),
        invoice.tax.toString(),
        invoice.total.toString(),
        invoice.salesRep || ''
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoices_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Export successful",
      description: "Invoice data has been exported to Excel."
    });
  };

  const addInvoiceItem = () => {
    setInvoiceItems([...invoiceItems, { itemId: '', quantity: 1, price: 0, description: '' }]);
  };

  const removeInvoiceItem = (index: number) => {
    setInvoiceItems(invoiceItems.filter((_, i) => i !== index));
  };

  const updateInvoiceItem = (index: number, field: string, value: any) => {
    const updated = [...invoiceItems];
    updated[index] = { ...updated[index], [field]: value };
    if (field === 'itemId') {
      const item = items.find(i => i.id === value);
      if (item) {
        updated[index].price = item.price;
      }
    }
    setInvoiceItems(updated);
  };

  const filteredInvoices = invoices.filter(invoice =>
    invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    invoice.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    invoice.salesRep?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'sent': return 'bg-blue-100 text-blue-800';
      case 'pending_payment': return 'bg-yellow-100 text-yellow-800';
      case 'partially_paid': return 'bg-orange-100 text-orange-800';
      case 'paid': return 'bg-green-100 text-green-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'draft': return <FileText className="w-4 h-4" />;
      case 'sent': return <Send className="w-4 h-4" />;
      case 'pending_payment': return <Clock className="w-4 h-4" />;
      case 'partially_paid': return <TrendingUp className="w-4 h-4" />;
      case 'paid': return <CheckCircle className="w-4 h-4" />;
      case 'overdue': return <AlertCircle className="w-4 h-4" />;
      case 'cancelled': return <AlertCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleStatusChange = (invoice: InvoiceDetails, newStatus: string) => {
    const data = getMockData();
    const updatedInvoices = invoices.map(inv => 
      inv.id === invoice.id ? { ...inv, status: newStatus as any } : inv
    );
    data.invoices = updatedInvoices;
    updateMockData(data);
    setInvoices(updatedInvoices);
    
    toast({
      title: "Status updated",
      description: `Invoice status changed to ${newStatus.replace('_', ' ')}.`
    });
  };

  const handleSendInvoice = (invoice: InvoiceDetails) => {
    handleStatusChange(invoice, 'sent');
  };

  const handleMarkAsPendingPayment = (invoice: InvoiceDetails) => {
    handleStatusChange(invoice, 'pending_payment');
  };

  const handlePartialPayment = (invoice: InvoiceDetails, amount: number) => {
    const data = getMockData();
    const updatedInvoices = invoices.map(inv => 
      inv.id === invoice.id 
        ? { 
            ...inv, 
            status: 'partially_paid' as const,
            paidAmount: (inv.paidAmount || 0) + amount,
            paymentDate: new Date().toISOString().split('T')[0]
          } 
        : inv
    );
    data.invoices = updatedInvoices;
    updateMockData(data);
    setInvoices(updatedInvoices);
    
    toast({
      title: "Partial payment recorded",
      description: `Payment of AED ${amount.toLocaleString()} recorded.`
    });
  };

  const handleMarkAsPaid = (invoice: InvoiceDetails) => {
    setSelectedInvoice(invoice);
    setPaymentData({
      amount: invoice.total - (invoice.paidAmount || 0),
      method: invoice.paymentMethod || 'cash'
    });
    setIsPaymentDialogOpen(true);
  };

  const handlePaymentSubmit = () => {
    if (!selectedInvoice) return;
    
    const data = getMockData();
    const updatedInvoices = invoices.map(inv => 
      inv.id === selectedInvoice.id 
        ? { 
            ...inv, 
            status: (paymentData.amount + (inv.paidAmount || 0)) >= inv.total ? 'paid' as const : 'partially_paid' as const,
            paidAmount: (inv.paidAmount || 0) + paymentData.amount,
            paymentDate: new Date().toISOString().split('T')[0],
            paymentMethod: paymentData.method || inv.paymentMethod
          } 
        : inv
    );
    data.invoices = updatedInvoices;
    updateMockData(data);
    setInvoices(updatedInvoices);
    
    const isFullyPaid = (paymentData.amount + (selectedInvoice.paidAmount || 0)) >= selectedInvoice.total;
    
    toast({
      title: isFullyPaid ? "Invoice paid" : "Partial payment recorded",
      description: isFullyPaid 
        ? `Invoice ${selectedInvoice.invoiceNumber} has been marked as paid.`
        : `Payment of AED ${paymentData.amount.toLocaleString()} recorded.`
    });
    
    setIsPaymentDialogOpen(false);
    setSelectedInvoice(null);
    setPaymentData({ amount: 0, method: undefined });
  };

  const handleDownloadPDF = (invoice: InvoiceDetails) => {
    // Create professional PDF
    const pdf = new jsPDF();
    
    // Set font sizes
    const titleFontSize = 20;
    const headerFontSize = 14;
    const normalFontSize = 11;
    const smallFontSize = 9;
    
    // Colors
    const primaryColor = [59, 130, 246]; // Blue
    const grayColor = [107, 114, 128];
    const lightGrayColor = [229, 231, 235];
    const greenColor = [34, 197, 94]; // Green for paid status
    
    // Add header
    pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.rect(0, 0, 210, 40, 'F');
    
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(titleFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('INVOICE', 20, 25);
    
    pdf.setFontSize(headerFontSize);
    pdf.text(`#${invoice.invoiceNumber}`, 150, 25);
    
    // Reset text color
    pdf.setTextColor(0, 0, 0);
    
    // Company info section
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('SAQR BLOOM TRADING', 20, 55);
    
    pdf.setFontSize(smallFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Dubai, United Arab Emirates', 20, 60);
    pdf.text('Phone: +971 4 XXX XXXX', 20, 65);
    pdf.text('Email: info@saqrbloom.com', 20, 70);
    pdf.text('TRN: XXXXXXXXXX', 20, 75);
    
    // Invoice details
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Invoice Details', 20, 90);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Invoice Number: ${invoice.invoiceNumber}`, 20, 100);
    pdf.text(`Invoice Date: ${new Date(invoice.date).toLocaleDateString()}`, 20, 105);
    pdf.text(`Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}`, 20, 110);
    
    // Status with color
    if (invoice.status === 'paid') {
      pdf.setTextColor(greenColor[0], greenColor[1], greenColor[2]);
      pdf.text(`Status: PAID`, 20, 115);
    } else {
      pdf.setTextColor(0, 0, 0);
      pdf.text(`Status: ${invoice.status.replace('_', ' ').toUpperCase()}`, 20, 115);
    }
    
    // Customer info
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Bill To:', 120, 90);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(invoice.customerName, 120, 100);
    if (invoice.customerEmail) pdf.text(invoice.customerEmail, 120, 105);
    if (invoice.customerPhone) pdf.text(invoice.customerPhone, 120, 110);
    if (invoice.customerAddress) {
      const addressLines = pdf.splitTextToSize(invoice.customerAddress, 70);
      addressLines.forEach((line: string, index: number) => {
        pdf.text(line, 120, 115 + (index * 5));
      });
    }
    
    // Sales Representative
    if (invoice.salesRep) {
      pdf.text(`Sales Rep: ${invoice.salesRep}`, 20, 125);
    }
    
    // Items table
    let yPosition = 145;
    
    pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
    pdf.rect(20, yPosition - 5, 170, 8, 'F');
    
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Description', 25, yPosition);
    pdf.text('Qty', 120, yPosition);
    pdf.text('Price', 140, yPosition);
    pdf.text('Total', 165, yPosition);
    
    yPosition += 10;
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    
    invoice.items.forEach((item, index) => {
      if (yPosition > 250) {
        pdf.addPage();
        yPosition = 30;
      }
      
      const description = item.itemName + (item.description ? ` - ${item.description}` : '');
      const descriptionLines = pdf.splitTextToSize(description, 85);
      
      descriptionLines.forEach((line: string, lineIndex: number) => {
        pdf.text(line, 25, yPosition + (lineIndex * 5));
      });
      
      const maxDescriptionHeight = descriptionLines.length * 5;
      pdf.text(item.quantity.toString(), 120, yPosition);
      pdf.text(`AED ${item.price.toFixed(2)}`, 140, yPosition);
      pdf.text(`AED ${item.total.toFixed(2)}`, 165, yPosition);
      
      yPosition += Math.max(maxDescriptionHeight, 8) + 3;
    });
    
    // Summary section
    yPosition += 10;
    if (yPosition > 270) {
      pdf.addPage();
      yPosition = 30;
    }
    
    // Draw line before summary
    pdf.setDrawColor(grayColor[0], grayColor[1], grayColor[2]);
    pdf.line(20, yPosition - 5, 190, yPosition - 5);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Subtotal:`, 140, yPosition + 5);
    pdf.text(`AED ${invoice.subtotal.toFixed(2)}`, 165, yPosition + 5);
    
    if (invoice.discount && invoice.discount > 0) {
      yPosition += 8;
      pdf.text(`Discount (${invoice.discount}%):`, 140, yPosition + 5);
      pdf.text(`-AED ${((invoice.subtotal * invoice.discount) / 100).toFixed(2)}`, 165, yPosition + 5);
    }
    
    yPosition += 8;
    pdf.text(`Tax (${invoice.taxRate}%):`, 140, yPosition + 5);
    pdf.text(`AED ${invoice.tax.toFixed(2)}`, 165, yPosition + 5);
    
    if (invoice.shippingCost && invoice.shippingCost > 0) {
      yPosition += 8;
      pdf.text(`Shipping:`, 140, yPosition + 5);
      pdf.text(`AED ${invoice.shippingCost.toFixed(2)}`, 165, yPosition + 5);
    }
    
    // Total
    yPosition += 10;
    pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.rect(135, yPosition, 55, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('TOTAL:', 140, yPosition + 5);
    pdf.text(`AED ${invoice.total.toFixed(2)}`, 165, yPosition + 5);
    
    // Payment information
    pdf.setTextColor(0, 0, 0);
    yPosition += 20;
    
    if (invoice.paidAmount && invoice.paidAmount > 0) {
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Payment Information:', 20, yPosition);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Paid Amount: AED ${invoice.paidAmount.toFixed(2)}`, 20, yPosition + 8);
      pdf.text(`Remaining: AED ${(invoice.total - invoice.paidAmount).toFixed(2)}`, 20, yPosition + 13);
      pdf.text(`Payment Method: ${invoice.paymentMethod || 'Not specified'}`, 20, yPosition + 18);
      pdf.text(`Payment Date: ${invoice.paymentDate || 'Not paid'}`, 20, yPosition + 23);
      yPosition += 28;
    }
    
    // Notes and Terms
    if (invoice.notes) {
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Notes:', 20, yPosition);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      const noteLines = pdf.splitTextToSize(invoice.notes, 170);
      noteLines.forEach((line: string, index: number) => {
        pdf.text(line, 20, yPosition + 8 + (index * 5));
      });
      yPosition += 8 + (noteLines.length * 5);
    }
    
    if (invoice.terms) {
      yPosition += 10;
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Terms & Conditions:', 20, yPosition);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      const termLines = pdf.splitTextToSize(invoice.terms, 170);
      termLines.forEach((line: string, index: number) => {
        pdf.text(line, 20, yPosition + 8 + (index * 5));
      });
    }
    
    // Footer
    const pageHeight = pdf.internal.pageSize.height;
    pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
    pdf.rect(0, pageHeight - 20, 210, 20, 'F');
    
    pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
    pdf.setFontSize(smallFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Thank you for your business!', 105, pageHeight - 15, { align: 'center' });
    pdf.text('Page 1 of 1', 105, pageHeight - 10, { align: 'center' });
    
    // Save the PDF
    pdf.save(`Invoice_${invoice.invoiceNumber}.pdf`);
    
    toast({
      title: "PDF downloaded",
      description: `Invoice ${invoice.invoiceNumber} has been downloaded as PDF.`
    });
  };

  const handleShare = async (invoice: InvoiceDetails) => {
    try {
      // Create professional PDF
      const pdf = new jsPDF();
      
      // Set font sizes
      const titleFontSize = 20;
      const headerFontSize = 14;
      const normalFontSize = 11;
      const smallFontSize = 9;
      
      // Colors
      const primaryColor = [59, 130, 246]; // Blue
      const grayColor = [107, 114, 128];
      const lightGrayColor = [229, 231, 235];
      const greenColor = [34, 197, 94]; // Green for paid status
      
      // Add header
      pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      pdf.rect(0, 0, 210, 40, 'F');
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(titleFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('INVOICE', 20, 25);
      
      pdf.setFontSize(headerFontSize);
      pdf.text(`#${invoice.invoiceNumber}`, 150, 25);
      
      // Reset text color
      pdf.setTextColor(0, 0, 0);
      
      // Company info section
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('SAQR BLOOM TRADING', 20, 55);
      
      pdf.setFontSize(smallFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Dubai, United Arab Emirates', 20, 60);
      pdf.text('Phone: +971 4 XXX XXXX', 20, 65);
      pdf.text('Email: info@saqrbloom.com', 20, 70);
      pdf.text('TRN: XXXXXXXXXX', 20, 75);
      
      // Invoice details
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Invoice Details', 20, 90);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Invoice Number: ${invoice.invoiceNumber}`, 20, 100);
      pdf.text(`Invoice Date: ${new Date(invoice.date).toLocaleDateString()}`, 20, 105);
      pdf.text(`Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}`, 20, 110);
      
      // Status with color
      if (invoice.status === 'paid') {
        pdf.setTextColor(greenColor[0], greenColor[1], greenColor[2]);
        pdf.text(`Status: PAID`, 20, 115);
      } else {
        pdf.setTextColor(0, 0, 0);
        pdf.text(`Status: ${invoice.status.replace('_', ' ').toUpperCase()}`, 20, 115);
      }
      
      // Customer info
      pdf.setTextColor(0, 0, 0);
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Bill To:', 120, 90);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(invoice.customerName, 120, 100);
      if (invoice.customerEmail) pdf.text(invoice.customerEmail, 120, 105);
      if (invoice.customerPhone) pdf.text(invoice.customerPhone, 120, 110);
      if (invoice.customerAddress) {
        const addressLines = pdf.splitTextToSize(invoice.customerAddress, 70);
        addressLines.forEach((line: string, index: number) => {
          pdf.text(line, 120, 115 + (index * 5));
        });
      }
      
      // Sales Representative
      if (invoice.salesRep) {
        pdf.text(`Sales Rep: ${invoice.salesRep}`, 20, 125);
      }
      
      // Items table
      let yPosition = 145;
      
      pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
      pdf.rect(20, yPosition - 5, 170, 8, 'F');
      
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Description', 25, yPosition);
      pdf.text('Qty', 120, yPosition);
      pdf.text('Price', 140, yPosition);
      pdf.text('Total', 165, yPosition);
      
      yPosition += 10;
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      
      invoice.items.forEach((item, index) => {
        if (yPosition > 250) {
          pdf.addPage();
          yPosition = 30;
        }
        
        const description = item.itemName + (item.description ? ` - ${item.description}` : '');
        const descriptionLines = pdf.splitTextToSize(description, 85);
        
        descriptionLines.forEach((line: string, lineIndex: number) => {
          pdf.text(line, 25, yPosition + (lineIndex * 5));
        });
        
        const maxDescriptionHeight = descriptionLines.length * 5;
        pdf.text(item.quantity.toString(), 120, yPosition);
        pdf.text(`AED ${item.price.toFixed(2)}`, 140, yPosition);
        pdf.text(`AED ${item.total.toFixed(2)}`, 165, yPosition);
        
        yPosition += Math.max(maxDescriptionHeight, 8) + 3;
      });
      
      // Summary section
      yPosition += 10;
      if (yPosition > 270) {
        pdf.addPage();
        yPosition = 30;
      }
      
      // Draw line before summary
      pdf.setDrawColor(grayColor[0], grayColor[1], grayColor[2]);
      pdf.line(20, yPosition - 5, 190, yPosition - 5);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Subtotal:`, 140, yPosition + 5);
      pdf.text(`AED ${invoice.subtotal.toFixed(2)}`, 165, yPosition + 5);
      
      if (invoice.discount && invoice.discount > 0) {
        yPosition += 8;
        pdf.text(`Discount (${invoice.discount}%):`, 140, yPosition + 5);
        pdf.text(`-AED ${((invoice.subtotal * invoice.discount) / 100).toFixed(2)}`, 165, yPosition + 5);
      }
      
      yPosition += 8;
      pdf.text(`Tax (${invoice.taxRate}%):`, 140, yPosition + 5);
      pdf.text(`AED ${invoice.tax.toFixed(2)}`, 165, yPosition + 5);
      
      if (invoice.shippingCost && invoice.shippingCost > 0) {
        yPosition += 8;
        pdf.text(`Shipping:`, 140, yPosition + 5);
        pdf.text(`AED ${invoice.shippingCost.toFixed(2)}`, 165, yPosition + 5);
      }
      
      // Total
      yPosition += 10;
      pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      pdf.rect(135, yPosition, 55, 8, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('TOTAL:', 140, yPosition + 5);
      pdf.text(`AED ${invoice.total.toFixed(2)}`, 165, yPosition + 5);
      
      // Payment information
      pdf.setTextColor(0, 0, 0);
      yPosition += 20;
      
      if (invoice.paidAmount && invoice.paidAmount > 0) {
        pdf.setFontSize(headerFontSize);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Payment Information:', 20, yPosition);
        
        pdf.setFontSize(normalFontSize);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`Paid Amount: AED ${invoice.paidAmount.toFixed(2)}`, 20, yPosition + 8);
        pdf.text(`Remaining: AED ${(invoice.total - invoice.paidAmount).toFixed(2)}`, 20, yPosition + 13);
        pdf.text(`Payment Method: ${invoice.paymentMethod || 'Not specified'}`, 20, yPosition + 18);
        pdf.text(`Payment Date: ${invoice.paymentDate || 'Not paid'}`, 20, yPosition + 23);
      }
      
      // Footer
      const pageHeight = pdf.internal.pageSize.height;
      pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
      pdf.rect(0, pageHeight - 20, 210, 20, 'F');
      
      pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
      pdf.setFontSize(smallFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Thank you for your business!', 105, pageHeight - 15, { align: 'center' });
      pdf.text('Page 1 of 1', 105, pageHeight - 10, { align: 'center' });
      
      // Convert PDF to blob
      const pdfBlob = pdf.output('blob');
      const pdfFile = new File([pdfBlob], `Invoice_${invoice.invoiceNumber}.pdf`, { type: 'application/pdf' });
      
      // Check if Web Share API is available and supports file sharing
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          title: `Invoice ${invoice.invoiceNumber}`,
          text: `Invoice ${invoice.invoiceNumber} for ${invoice.customerName} - Amount: AED ${invoice.total.toLocaleString()}${invoice.paidAmount ? ` (Paid: AED ${invoice.paidAmount.toLocaleString()})` : ''}`,
          files: [pdfFile]
        });
        
        toast({
          title: "PDF shared successfully",
          description: `Invoice ${invoice.invoiceNumber} PDF has been shared.`
        });
      } else {
        // Fallback: Download the PDF
        pdf.save(`Invoice_${invoice.invoiceNumber}.pdf`);
        
        toast({
          title: "PDF downloaded",
          description: `Invoice ${invoice.invoiceNumber} PDF has been downloaded. Share functionality not supported on this device.`
        });
      }
    } catch (error) {
      console.error('Share failed:', error);
      toast({
        title: "Share failed",
        description: "Failed to share PDF. Please try downloading instead.",
        variant: "destructive"
      });
    }
  };

  const copyToClipboard = (text: string, documentNumber: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({
        title: "Copied to clipboard",
        description: `${documentNumber} details copied to clipboard.`
      });
    }).catch(() => {
      toast({
        title: "Copy failed",
        description: "Failed to copy to clipboard.",
        variant: "destructive"
      });
    });
  };

  const totalInvoices = invoices.length;
  const draftInvoices = invoices.filter(i => i.status === 'draft').length;
  const sentInvoices = invoices.filter(i => i.status === 'sent').length;
  const pendingPaymentInvoices = invoices.filter(i => i.status === 'pending_payment').length;
  const partiallyPaidInvoices = invoices.filter(i => i.status === 'partially_paid').length;
  const paidInvoices = invoices.filter(i => i.status === 'paid').length;
  const totalValue = invoices.reduce((sum, i) => sum + i.total, 0);
  const outstandingAmount = invoices.filter(i => i.status !== 'paid').reduce((sum, i) => sum + i.total, 0);

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold gradient-text">Invoices</h1>
            <p className="text-muted-foreground mt-1">Manage customer invoices and payments</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <Button variant="outline" onClick={exportToExcel} className="w-full sm:w-auto justify-center" size="sm">
              <Download className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Export to Excel</span>
              <span className="sm:hidden">Export</span>
            </Button>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="w-full sm:w-auto justify-center" size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">New Invoice</span>
                  <span className="sm:hidden">Invoice</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create New Invoice</DialogTitle>
                  <DialogDescription>Create a professional invoice for your customer</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="customerId">Customer *</Label>
                      <Select value={formData.customerId} onValueChange={(value) => setFormData({ ...formData, customerId: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select customer" />
                        </SelectTrigger>
                        <SelectContent>
                          {customers.map(customer => (
                            <SelectItem key={customer.id} value={customer.id}>
                              {customer.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="date">Invoice Date *</Label>
                      <Input
                        id="date"
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="dueDate">Due Date *</Label>
                      <Input
                        id="dueDate"
                        type="date"
                        value={formData.dueDate}
                        onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-4">
                    <div>
                      <Label htmlFor="salesRep">Sales Representative</Label>
                      <Input
                        id="salesRep"
                        value={formData.salesRep}
                        onChange={(e) => setFormData({ ...formData, salesRep: e.target.value })}
                        placeholder="Enter sales rep name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="priority">Priority</Label>
                      <Select value={formData.priority} onValueChange={(value: 'low' | 'medium' | 'high') => setFormData({ ...formData, priority: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="paymentMethod">Payment Method</Label>
                      <Select value={formData.paymentMethod} onValueChange={(value: 'cash' | 'credit_card' | 'bank_transfer' | 'check' | 'other') => setFormData({ ...formData, paymentMethod: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select payment method" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cash">Cash</SelectItem>
                          <SelectItem value="credit_card">Credit Card</SelectItem>
                          <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                          <SelectItem value="check">Check</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="taxRate">Tax Rate (%)</Label>
                      <Input
                        id="taxRate"
                        type="number"
                        step="0.1"
                        value={formData.taxRate}
                        onChange={(e) => setFormData({ ...formData, taxRate: parseFloat(e.target.value) || 0 })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="discount">Discount (%)</Label>
                      <Input
                        id="discount"
                        type="number"
                        step="0.1"
                        value={formData.discount}
                        onChange={(e) => setFormData({ ...formData, discount: parseFloat(e.target.value) || 0 })}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="shippingCost">Shipping Cost (AED)</Label>
                    <Input
                      id="shippingCost"
                      type="number"
                      step="0.01"
                      value={formData.shippingCost}
                      onChange={(e) => setFormData({ ...formData, shippingCost: parseFloat(e.target.value) || 0 })}
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <Label className="text-base font-medium">Invoice Items</Label>
                      <Button type="button" variant="outline" size="sm" onClick={addInvoiceItem}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Item
                      </Button>
                    </div>
                    <div className="space-y-3">
                      {invoiceItems.map((item, index) => (
                        <div key={index} className="grid grid-cols-12 gap-2 items-end border p-3 rounded-lg">
                          <div className="col-span-4">
                            <Label>Item</Label>
                            <Select value={item.itemId} onValueChange={(value) => updateInvoiceItem(index, 'itemId', value)}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select item" />
                              </SelectTrigger>
                              <SelectContent>
                                {items.map(itemOption => (
                                  <SelectItem key={itemOption.id} value={itemOption.id}>
                                    {itemOption.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="col-span-2">
                            <Label>Quantity</Label>
                            <Input
                              type="number"
                              value={item.quantity}
                              onChange={(e) => updateInvoiceItem(index, 'quantity', parseInt(e.target.value) || 0)}
                            />
                          </div>
                          <div className="col-span-2">
                            <Label>Price (AED)</Label>
                            <Input
                              type="number"
                              step="0.01"
                              value={item.price}
                              onChange={(e) => updateInvoiceItem(index, 'price', parseFloat(e.target.value) || 0)}
                            />
                          </div>
                          <div className="col-span-3">
                            <Label>Description</Label>
                            <Input
                              value={item.description}
                              onChange={(e) => updateInvoiceItem(index, 'description', e.target.value)}
                              placeholder="Item description"
                            />
                          </div>
                          <div className="col-span-1">
                            <Button type="button" variant="outline" size="sm" onClick={() => removeInvoiceItem(index)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      rows={3}
                      placeholder="Additional notes for this invoice"
                    />
                  </div>

                  <div>
                    <Label htmlFor="terms">Terms & Conditions</Label>
                    <Textarea
                      id="terms"
                      value={formData.terms}
                      onChange={(e) => setFormData({ ...formData, terms: e.target.value })}
                      rows={3}
                      placeholder="Payment terms and conditions"
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={resetForm}>
                      Cancel
                    </Button>
                    <Button type="submit">
                      Create Invoice
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-5 gap-4"
      >
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Invoices</p>
                <p className="text-2xl font-bold">{totalInvoices}</p>
              </div>
              <Receipt className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Draft</p>
                <p className="text-2xl font-bold text-gray-600">{draftInvoices}</p>
              </div>
              <FileText className="h-8 w-8 text-gray-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Sent</p>
                <p className="text-2xl font-bold text-blue-600">{sentInvoices}</p>
              </div>
              <Send className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Paid</p>
                <p className="text-2xl font-bold text-green-600">{paidInvoices}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending Payment</p>
                <p className="text-2xl font-bold text-yellow-600">{pendingPaymentInvoices}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Partially Paid</p>
                <p className="text-2xl font-bold text-orange-600">{partiallyPaidInvoices}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Value</p>
                <p className="text-2xl font-bold">AED {totalValue.toLocaleString()}</p>
              </div>
              <img
                src="/new-dirham-symbol-main/svg/UAE_Dirham_Symbol.svg"
                alt="AED"
                className="h-8 w-8 object-contain"
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Outstanding Amount Card */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <Card className="bg-gradient-to-r from-orange-50 to-red-50 border-orange-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-700">Outstanding Amount</p>
                <p className="text-3xl font-bold text-orange-800">AED {outstandingAmount.toLocaleString()}</p>
                <p className="text-sm text-orange-600 mt-1">Total unpaid invoices</p>
              </div>
              <AlertCircle className="h-12 w-12 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Search and View Controls */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex flex-col sm:flex-row gap-4 items-center justify-between"
      >
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search invoices..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={viewMode === 'table' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('table')}
          >
            <Table className="w-4 h-4 mr-2" />
            Table
          </Button>
          <Button
            variant={viewMode === 'card' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('card')}
          >
            <Grid className="w-4 h-4 mr-2" />
            Cards
          </Button>
        </div>
      </motion.div>

      {/* Table View */}
      <AnimatePresence mode="wait">
        {viewMode === 'table' ? (
          <motion.div
            key="table"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-4 font-medium">Invoice #</th>
                      <th className="text-left p-4 font-medium">Customer</th>
                      <th className="text-left p-4 font-medium">Date</th>
                      <th className="text-left p-4 font-medium">Due Date</th>
                      <th className="text-left p-4 font-medium">Total</th>
                      <th className="text-left p-4 font-medium">Status</th>
                      <th className="text-left p-4 font-medium">Sales Rep</th>
                      <th className="text-left p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInvoices.map((invoice, index) => (
                      <motion.tr
                        key={invoice.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="border-b hover:bg-muted/50"
                      >
                        <td className="p-4">
                          <div className="font-medium">{invoice.invoiceNumber}</div>
                          {invoice.priority && invoice.priority !== 'medium' && (
                            <Badge className={getPriorityColor(invoice.priority)}>
                              {invoice.priority}
                            </Badge>
                          )}
                        </td>
                        <td className="p-4">
                          <div>
                            <div className="font-medium">{invoice.customerName}</div>
                            <div className="text-sm text-muted-foreground">{invoice.customerEmail}</div>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            <span>{new Date(invoice.date).toLocaleDateString()}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-muted-foreground" />
                            <span>{new Date(invoice.dueDate).toLocaleDateString()}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-medium">AED {invoice.total.toLocaleString()}</div>
                          <div className="text-sm text-muted-foreground">{invoice.items.length} items</div>
                        </td>
                        <td className="p-4">
                          <Badge className={getStatusColor(invoice.status)}>
                            <div className="flex items-center gap-1">
                              {getStatusIcon(invoice.status)}
                              <span>{invoice.status.replace('_', ' ')}</span>
                            </div>
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="text-sm">{invoice.salesRep || 'Unassigned'}</div>
                        </td>
                        <td className="p-4">
                          <div className="flex gap-1 flex-wrap">
                            <Button size="sm" variant="outline" onClick={() => handleView(invoice)}>
                              View
                            </Button>
                            <Button size="sm" variant="secondary" onClick={() => handleEdit(invoice)}>
                              Edit
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(invoice)}>
                              <Download className="w-4 h-4 mr-1" />
                              PDF
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleShare(invoice)}>
                              Share
                            </Button>
                            {invoice.status === 'draft' && (
                              <Button size="sm" variant="default" onClick={() => handleSendInvoice(invoice)}>
                                Send
                              </Button>
                            )}
                            {invoice.status === 'sent' && (
                              <Button size="sm" className="bg-orange-600 hover:bg-orange-700" onClick={() => handleMarkAsPendingPayment(invoice)}>
                                Mark Pending
                              </Button>
                            )}
                            {(invoice.status === 'pending_payment' || invoice.status === 'partially_paid') && (
                              <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleMarkAsPaid(invoice)}>
                                Mark Paid
                              </Button>
                            )}
                            <Button size="sm" variant="destructive" onClick={() => handleDelete(invoice)}>
                              Delete
                            </Button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </motion.div>
        ) : (
          /* Card View */
          <motion.div
            key="cards"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredInvoices.map((invoice, index) => (
                <motion.div
                  key={invoice.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">{invoice.invoiceNumber}</CardTitle>
                          <CardDescription>{invoice.customerName}</CardDescription>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Badge className={getStatusColor(invoice.status)}>
                            <div className="flex items-center gap-1">
                              {getStatusIcon(invoice.status)}
                              <span>{invoice.status.replace('_', ' ')}</span>
                            </div>
                          </Badge>
                          {invoice.priority && invoice.priority !== 'medium' && (
                            <Badge className={getPriorityColor(invoice.priority)}>
                              {invoice.priority}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">{new Date(invoice.date).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">Due: {new Date(invoice.dueDate).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">{invoice.salesRep || 'Unassigned'}</span>
                        </div>
                        <div className="pt-3 border-t">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">Total</span>
                            <span className="font-bold text-lg">AED {invoice.total.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between items-center mt-1">
                            <span className="text-sm text-muted-foreground">Items</span>
                            <span className="text-sm">{invoice.items.length}</span>
                          </div>
                          {invoice.paidAmount && invoice.paidAmount > 0 && (
                            <div className="flex justify-between items-center mt-1">
                              <span className="text-sm text-green-600">Paid</span>
                              <span className="text-sm text-green-600">AED {invoice.paidAmount.toLocaleString()}</span>
                            </div>
                          )}
                        </div>
                        {invoice.tags && invoice.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {invoice.tags.map((tag, tagIndex) => (
                              <Badge key={tagIndex} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                        <div className="flex gap-1 pt-3">
                          <Button size="sm" variant="outline" className="flex-1" onClick={() => handleView(invoice)}>
                            View
                          </Button>
                          <Button size="sm" variant="secondary" className="flex-1" onClick={() => handleEdit(invoice)}>
                            Edit
                          </Button>
                          <div className="flex gap-1 flex-wrap">
                            <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(invoice)}>
                              <Download className="w-4 h-4 mr-1" />
                              PDF
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleShare(invoice)}>
                              Share
                            </Button>
                            {invoice.status === 'draft' && (
                              <Button size="sm" variant="default" onClick={() => handleSendInvoice(invoice)}>
                                Send
                              </Button>
                            )}
                            {invoice.status === 'sent' && (
                              <Button size="sm" className="bg-orange-600 hover:bg-orange-700" onClick={() => handleMarkAsPendingPayment(invoice)}>
                                Mark Pending
                              </Button>
                            )}
                            {(invoice.status === 'pending_payment' || invoice.status === 'partially_paid') && (
                              <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleMarkAsPaid(invoice)}>
                                Mark Paid
                              </Button>
                            )}
                            <Button size="sm" variant="destructive" onClick={() => handleDelete(invoice)}>
                              Delete
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Invoice</DialogTitle>
            <DialogDescription>Update invoice information and items</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="edit-customerId">Customer *</Label>
                <Select value={formData.customerId} onValueChange={(value) => setFormData({ ...formData, customerId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select customer" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map(customer => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-date">Invoice Date *</Label>
                <Input
                  id="edit-date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-dueDate">Due Date *</Label>
                <Input
                  id="edit-dueDate"
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div>
                <Label htmlFor="edit-salesRep">Sales Representative</Label>
                <Input
                  id="edit-salesRep"
                  value={formData.salesRep}
                  onChange={(e) => setFormData({ ...formData, salesRep: e.target.value })}
                  placeholder="Enter sales rep name"
                />
              </div>
              <div>
                <Label htmlFor="edit-priority">Priority</Label>
                <Select value={formData.priority} onValueChange={(value: 'low' | 'medium' | 'high') => setFormData({ ...formData, priority: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-paymentMethod">Payment Method</Label>
                <Select value={formData.paymentMethod} onValueChange={(value: 'cash' | 'credit_card' | 'bank_transfer' | 'check' | 'other') => setFormData({ ...formData, paymentMethod: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select payment method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="credit_card">Credit Card</SelectItem>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="check">Check</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-taxRate">Tax Rate (%)</Label>
                <Input
                  id="edit-taxRate"
                  type="number"
                  step="0.1"
                  value={formData.taxRate}
                  onChange={(e) => setFormData({ ...formData, taxRate: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div>
                <Label htmlFor="edit-discount">Discount (%)</Label>
                <Input
                  id="edit-discount"
                  type="number"
                  step="0.1"
                  value={formData.discount}
                  onChange={(e) => setFormData({ ...formData, discount: parseFloat(e.target.value) || 0 })}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="edit-shippingCost">Shipping Cost (AED)</Label>
              <Input
                id="edit-shippingCost"
                type="number"
                step="0.01"
                value={formData.shippingCost}
                onChange={(e) => setFormData({ ...formData, shippingCost: parseFloat(e.target.value) || 0 })}
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-4">
                <Label className="text-base font-medium">Invoice Items</Label>
                <Button type="button" variant="outline" size="sm" onClick={addInvoiceItem}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Item
                </Button>
              </div>
              <div className="space-y-3">
                {invoiceItems.map((item, index) => (
                  <div key={index} className="grid grid-cols-12 gap-2 items-end border p-3 rounded-lg">
                    <div className="col-span-4">
                      <Label>Item</Label>
                      <Select value={item.itemId} onValueChange={(value) => updateInvoiceItem(index, 'itemId', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select item" />
                        </SelectTrigger>
                        <SelectContent>
                          {items.map(itemOption => (
                            <SelectItem key={itemOption.id} value={itemOption.id}>
                              {itemOption.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-2">
                      <Label>Quantity</Label>
                      <Input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updateInvoiceItem(index, 'quantity', parseInt(e.target.value) || 0)}
                      />
                    </div>
                    <div className="col-span-2">
                      <Label>Price (AED)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={item.price}
                        onChange={(e) => updateInvoiceItem(index, 'price', parseFloat(e.target.value) || 0)}
                      />
                    </div>
                    <div className="col-span-3">
                      <Label>Description</Label>
                      <Input
                        value={item.description}
                        onChange={(e) => updateInvoiceItem(index, 'description', e.target.value)}
                        placeholder="Item description"
                      />
                    </div>
                    <div className="col-span-1">
                      <Button type="button" variant="outline" size="sm" onClick={() => removeInvoiceItem(index)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="edit-notes">Notes</Label>
              <Textarea
                id="edit-notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
                placeholder="Additional notes for this invoice"
              />
            </div>

            <div>
              <Label htmlFor="edit-terms">Terms & Conditions</Label>
              <Textarea
                id="edit-terms"
                value={formData.terms}
                onChange={(e) => setFormData({ ...formData, terms: e.target.value })}
                rows={3}
                placeholder="Payment terms and conditions"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
              <Button type="submit">
                Update Invoice
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Invoice Details</DialogTitle>
          </DialogHeader>
          {selectedInvoice && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold">{selectedInvoice.invoiceNumber}</h3>
                  <p className="text-muted-foreground">{selectedInvoice.customerName}</p>
                </div>
                <div className="flex gap-2">
                  <Badge className={getStatusColor(selectedInvoice.status)}>
                    <div className="flex items-center gap-1">
                      {getStatusIcon(selectedInvoice.status)}
                      <span>{selectedInvoice.status}</span>
                    </div>
                  </Badge>
                  {selectedInvoice.priority && selectedInvoice.priority !== 'medium' && (
                    <Badge className={getPriorityColor(selectedInvoice.priority)}>
                      {selectedInvoice.priority}
                    </Badge>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Invoice Date</Label>
                  <p className="mt-1">{new Date(selectedInvoice.date).toLocaleDateString()}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Due Date</Label>
                  <p className="mt-1">{new Date(selectedInvoice.dueDate).toLocaleDateString()}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Sales Rep</Label>
                  <p className="mt-1">{selectedInvoice.salesRep || 'Unassigned'}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Payment Method</Label>
                  <p className="mt-1">{selectedInvoice.paymentMethod || 'N/A'}</p>
                </div>
              </div>

              {/* Reference Information */}
              {(selectedInvoice.salesOrderNumber || selectedInvoice.quoteNumber) && (
                <div className="bg-muted/50 p-4 rounded-lg">
                  <Label className="text-sm font-medium text-muted-foreground mb-2 block">References</Label>
                  <div className="flex flex-wrap gap-4">
                    {selectedInvoice.quoteNumber && (
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-blue-600" />
                        <span className="text-sm">Quote: <strong>{selectedInvoice.quoteNumber}</strong></span>
                      </div>
                    )}
                    {selectedInvoice.salesOrderNumber && (
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-orange-600" />
                        <span className="text-sm">Sales Order: <strong>{selectedInvoice.salesOrderNumber}</strong></span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Customer Email</Label>
                  <p className="mt-1 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    {selectedInvoice.customerEmail || 'N/A'}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Customer Phone</Label>
                  <p className="mt-1 flex items-center gap-2">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    {selectedInvoice.customerPhone || 'N/A'}
                  </p>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium text-muted-foreground">Items</Label>
                <div className="mt-2 border rounded-lg">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="text-left p-3">Item</th>
                        <th className="text-left p-3">Description</th>
                        <th className="text-right p-3">Qty</th>
                        <th className="text-right p-3">Price</th>
                        <th className="text-right p-3">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedInvoice.items.map((item, index) => (
                        <tr key={index} className="border-t">
                          <td className="p-3">{item.itemName}</td>
                          <td className="p-3 text-sm text-muted-foreground">{item.description || '-'}</td>
                          <td className="p-3 text-right">{item.quantity}</td>
                          <td className="p-3 text-right">AED {item.price.toLocaleString()}</td>
                          <td className="p-3 text-right">AED {item.total.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div>
                  {selectedInvoice.notes && (
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Notes</Label>
                      <p className="mt-1 text-sm">{selectedInvoice.notes}</p>
                    </div>
                  )}
                  {selectedInvoice.terms && (
                    <div className="mt-4">
                      <Label className="text-sm font-medium text-muted-foreground">Terms & Conditions</Label>
                      <p className="mt-1 text-sm">{selectedInvoice.terms}</p>
                    </div>
                  )}
                </div>
                <div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span>AED {selectedInvoice.subtotal.toLocaleString()}</span>
                    </div>
                    {selectedInvoice.discount && selectedInvoice.discount > 0 && (
                      <div className="flex justify-between text-red-600">
                        <span>Discount ({selectedInvoice.discount}%):</span>
                        <span>-AED {(selectedInvoice.subtotal * selectedInvoice.discount / 100).toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Tax ({selectedInvoice.taxRate}%):</span>
                      <span>AED {selectedInvoice.tax.toLocaleString()}</span>
                    </div>
                    {selectedInvoice.shippingCost && selectedInvoice.shippingCost > 0 && (
                      <div className="flex justify-between">
                        <span>Shipping:</span>
                        <span>AED {selectedInvoice.shippingCost.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-lg font-bold border-t pt-2">
                      <span>Total:</span>
                      <span>AED {selectedInvoice.total.toLocaleString()}</span>
                    </div>
                    {selectedInvoice.paidAmount && selectedInvoice.paidAmount > 0 && (
                      <div className="flex justify-between text-green-600 border-t pt-2">
                        <span>Paid:</span>
                        <span>AED {selectedInvoice.paidAmount.toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {selectedInvoice.tags && selectedInvoice.tags.length > 0 && (
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Tags</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedInvoice.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Invoice</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{selectedInvoice?.invoiceNumber}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete Invoice
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Payment Dialog */}
      <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
            <DialogDescription>
              {selectedInvoice && (
                <div className="space-y-2">
                  <p>Invoice: {selectedInvoice.invoiceNumber}</p>
                  <p>Total Amount: AED {selectedInvoice.total.toLocaleString()}</p>
                  <p>Already Paid: AED {(selectedInvoice.paidAmount || 0).toLocaleString()}</p>
                  <p>Remaining: AED {(selectedInvoice.total - (selectedInvoice.paidAmount || 0)).toLocaleString()}</p>
                </div>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="paymentAmount">Payment Amount</Label>
              <Input
                id="paymentAmount"
                type="number"
                value={paymentData.amount}
                onChange={(e) => setPaymentData({ ...paymentData, amount: parseFloat(e.target.value) || 0 })}
                placeholder="Enter payment amount"
                max={selectedInvoice ? selectedInvoice.total - (selectedInvoice.paidAmount || 0) : 0}
              />
            </div>
            <div>
              <Label htmlFor="paymentMethod">Payment Method</Label>
              <Select value={paymentData.method} onValueChange={(value: 'cash' | 'credit_card' | 'bank_transfer' | 'check' | 'other') => setPaymentData({ ...paymentData, method: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select payment method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="credit_card">Credit Card</SelectItem>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  <SelectItem value="check">Check</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsPaymentDialogOpen(false)} className="flex-1">
                Cancel
              </Button>
              <Button type="button" onClick={handlePaymentSubmit} className="flex-1" disabled={!paymentData.amount || paymentData.amount <= 0}>
                Record Payment
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Invoices;
