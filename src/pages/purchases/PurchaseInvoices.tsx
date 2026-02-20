import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Search, Edit, Trash2, FileText, Check, Grid, Table, Eye, 
  Calendar, TrendingUp, TrendingDown, DollarSign, Package, Filter, Download,
  Share, Building2, CheckCircle, Clock, XCircle, AlertCircle, CreditCard, ShoppingCart
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { getMockData, updateMockData, Vendor, Item, Bill, createPurchaseReturn } from '@/lib/mockData';
import { useToast } from '@/hooks/use-toast';
import { useNavigate, useSearchParams } from 'react-router-dom';
import jsPDF from 'jspdf';

interface PurchaseInvoice extends Bill {
  vendorEmail?: string;
  vendorPhone?: string;
  vendorAddress?: string;
  paymentTerms?: string;
  invoiceDate?: string;
  createdBy?: string;
  approvedBy?: string;
  department?: string;
  category?: string;
  referenceNumber?: string;
  purchaseOrderNumber?: string;
  taxRate?: number;
  discountAmount?: number;
  shippingAmount?: number;
  notes?: string;
  internalNotes?: string;
  createdAt?: string;
  updatedAt?: string;
}

const PurchaseInvoices = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [invoices, setInvoices] = useState<PurchaseInvoice[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<PurchaseInvoice | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<PurchaseInvoice | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'paid' | 'overdue'>('all');
  const [filterVendor, setFilterVendor] = useState<string>('all');
  const [formData, setFormData] = useState({
    vendorId: '',
    dueDate: '',
    invoiceDate: '',
    notes: '',
    internalNotes: '',
    department: 'procurement',
    category: 'materials',
    referenceNumber: '',
    purchaseOrderNumber: '',
    taxRate: 10,
    discountAmount: 0,
    shippingAmount: 0
  });
  const [invoiceItems, setInvoiceItems] = useState<{ itemId: string; itemName: string; quantity: number; cost: number; total: number }[]>([]);
  const { toast } = useToast();

  const departments = [
    'Procurement', 'Operations', 'Finance', 'Maintenance', 'IT', 'Marketing'
  ];

  const categories = [
    'Materials', 'Services', 'Equipment', 'Utilities', 'Software', 'Office Supplies'
  ];

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const id = searchParams.get('id');
    if (!id) return;

    const data = getMockData();
    const bill = (data.bills || []).find((b: any) => b.id === id);
    if (bill) {
      // loadData() also enriches vendors/etc. but we want to open immediately
      setSelectedInvoice(bill as PurchaseInvoice);
      setIsDetailsDialogOpen(true);
    }
  }, [searchParams]);

  const loadData = () => {
    const data = getMockData();
    setVendors(data.vendors || []);
    setItems(data.items || []);
    
    const enhancedInvoices: PurchaseInvoice[] = (data.bills || []).map((bill: Bill) => {
      const vendor = data.vendors?.find((v: Vendor) => v.id === bill.vendorId);
      const status: 'pending' | 'paid' | 'overdue' = bill.status;

      return {
        id: bill.id,
        billNumber: bill.billNumber,
        vendorId: bill.vendorId,
        vendorName: bill.vendorName,
        date: bill.date,
        dueDate: bill.dueDate,
        items: bill.items,
        subtotal: Number(bill.subtotal ?? 0),
        tax: Number(bill.tax ?? 0),
        total: Number(bill.total ?? 0),
        paidAmount: Number(bill.paidAmount ?? 0),
        status, // Explicitly set with correct type
        vendorEmail: vendor?.email,
        vendorPhone: vendor?.phone,
        vendorAddress: vendor?.address,
        paymentTerms: vendor?.paymentTerms || 'Net 30',
        invoiceDate: bill.date || new Date().toISOString().split('T')[0],
        createdBy: bill.createdBy || 'Current User',
        approvedBy: bill.approvedBy,
        department: bill.department || departments[0],
        category: bill.category || categories[0],
        referenceNumber: bill.billNumber,
        purchaseOrderNumber: bill.purchaseOrderNumber || '',
        taxRate: 10,
        discountAmount: 0,
        shippingAmount: 0,
        notes: bill.notes || 'Standard purchase invoice terms and conditions apply',
        internalNotes: 'Processed through automated system',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    });
    
    setInvoices(enhancedInvoices);
  };

  const formatAED = (value: unknown) => {
    const n = typeof value === 'number' ? value : Number(value ?? 0);
    return (Number.isFinite(n) ? n : 0).toLocaleString();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = getMockData();
    const vendor = vendors.find(v => v.id === formData.vendorId);
    
    if (!vendor) return;

    const subtotal = invoiceItems.reduce((sum, item) => sum + item.total, 0);
    const discountAmount = formData.discountAmount;
    const shippingAmount = formData.shippingAmount;
    const taxableAmount = subtotal - discountAmount;
    const tax = (taxableAmount * formData.taxRate) / 100;
    const total = taxableAmount + tax + shippingAmount;

    if (editingInvoice) {
      // Update existing invoice
      const updatedInvoices = invoices.map(invoice => 
        invoice.id === editingInvoice.id 
          ? { 
              id: invoice.id,
              billNumber: invoice.billNumber,
              vendorId: formData.vendorId,
              vendorName: vendor.name,
              vendorEmail: vendor.email,
              vendorPhone: vendor.phone,
              vendorAddress: vendor.address,
              dueDate: formData.dueDate,
              date: formData.invoiceDate,
              items: invoiceItems,
              subtotal,
              tax,
              total,
              paidAmount: invoice.paidAmount,
              status: invoice.status, // Keep existing status
              notes: formData.notes,
              internalNotes: formData.internalNotes,
              department: formData.department,
              category: formData.category,
              referenceNumber: formData.referenceNumber,
              purchaseOrderNumber: formData.purchaseOrderNumber,
              taxRate: formData.taxRate,
              discountAmount: formData.discountAmount,
              shippingAmount: formData.shippingAmount,
              paymentTerms: invoice.paymentTerms,
              invoiceDate: formData.invoiceDate,
              createdBy: invoice.createdBy,
              approvedBy: invoice.approvedBy,
              createdAt: invoice.createdAt,
              updatedAt: new Date().toISOString()
            }
          : invoice
      );
      data.bills = updatedInvoices;
      updateMockData(data);
      setInvoices(updatedInvoices);
      toast({ title: 'Purchase invoice updated successfully' });
    } else {
      // Add new invoice
      const newInvoice: PurchaseInvoice = {
        id: Date.now().toString(),
        billNumber: `PINV-${String(invoices.length + 1).padStart(3, '0')}`,
        vendorId: formData.vendorId,
        vendorName: vendor.name,
        vendorEmail: vendor.email,
        vendorPhone: vendor.phone,
        vendorAddress: vendor.address,
        date: formData.invoiceDate,
        dueDate: formData.dueDate,
        items: invoiceItems,
        subtotal,
        tax,
        total,
        status: 'pending',
        notes: formData.notes,
        internalNotes: formData.internalNotes,
        department: formData.department,
        category: formData.category,
        referenceNumber: formData.referenceNumber,
        purchaseOrderNumber: formData.purchaseOrderNumber,
        taxRate: formData.taxRate,
        discountAmount: formData.discountAmount,
        shippingAmount: formData.shippingAmount,
        createdBy: 'Current User',
        paymentTerms: vendor.paymentTerms || 'Net 30',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        paidAmount: 0
      };
      data.bills = [...invoices, newInvoice];
      updateMockData(data);
      setInvoices([...invoices, newInvoice]);
      toast({ title: 'Purchase invoice created successfully' });
    }
    
    setIsDialogOpen(false);
    setEditingInvoice(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({ 
      vendorId: '', 
      dueDate: '', 
      invoiceDate: '',
      notes: '',
      internalNotes: '',
      department: 'procurement',
      category: 'materials',
      referenceNumber: '',
      purchaseOrderNumber: '',
      taxRate: 10,
      discountAmount: 0,
      shippingAmount: 0
    });
    setInvoiceItems([]);
  };

  const handleEdit = (invoice: PurchaseInvoice) => {
    setEditingInvoice(invoice);
    setFormData({
      vendorId: invoice.vendorId,
      dueDate: invoice.dueDate,
      invoiceDate: invoice.date || '',
      notes: invoice.notes || '',
      internalNotes: invoice.internalNotes || '',
      department: invoice.department || 'procurement',
      category: invoice.category || 'materials',
      referenceNumber: invoice.referenceNumber || '',
      purchaseOrderNumber: invoice.purchaseOrderNumber || '',
      taxRate: invoice.taxRate || 10,
      discountAmount: invoice.discountAmount || 0,
      shippingAmount: invoice.shippingAmount || 0
    });
    setInvoiceItems(invoice.items);
    setIsDialogOpen(true);
  };

  const handleDelete = (invoiceId: string) => {
    const data = getMockData();
    const updatedInvoices = invoices.filter(invoice => invoice.id !== invoiceId);
    data.bills = updatedInvoices;
    updateMockData(data);
    setInvoices(updatedInvoices);
    toast({ title: 'Purchase invoice deleted successfully' });
  };

  const handleViewDetails = (invoice: PurchaseInvoice) => {
    setSelectedInvoice(invoice);
    setIsDetailsDialogOpen(true);
  };

  const handleMarkAsPaid = (invoiceId: string) => {
    const data = getMockData();
    const status: 'pending' | 'paid' | 'overdue' = 'paid';
    const updatedInvoices = invoices.map(invoice => 
      invoice.id === invoiceId 
        ? { 
            id: invoice.id,
            billNumber: invoice.billNumber,
            vendorId: invoice.vendorId,
            vendorName: invoice.vendorName,
            date: invoice.date,
            dueDate: invoice.dueDate,
            items: invoice.items,
            subtotal: invoice.subtotal,
            tax: invoice.tax,
            total: invoice.total,
            paidAmount: invoice.total,
            status, // Explicitly set with correct type
            taxRate: invoice.taxRate,
            discountAmount: invoice.discountAmount,
            shippingAmount: invoice.shippingAmount,
            notes: invoice.notes,
            internalNotes: invoice.internalNotes,
            createdAt: invoice.createdAt,
            updatedAt: new Date().toISOString()
          }
        : invoice
    );
    data.bills = updatedInvoices;
    updateMockData(data);
    setInvoices(updatedInvoices);
    toast({ title: 'Purchase invoice marked as paid successfully' });
  };

  const handleCreatePurchaseReturn = (invoice: PurchaseInvoice) => {
    // Create a simple return with all items for demo
    const returnItems = invoice.items.map(item => ({
      itemId: item.itemId,
      quantity: Math.min(1, item.quantity), // Return 1 unit of each item for demo
      reason: 'Defective items'
    }));
    
    const newReturn = createPurchaseReturn(invoice.id, returnItems);
    if (newReturn) {
      toast({ title: 'Purchase return created successfully' });
      // Navigate to purchase returns page
      navigate(`/purchases/returns?billId=${invoice.id}&id=${newReturn.id}`);
    } else {
      toast({ title: 'Failed to create purchase return', variant: 'destructive' });
    }
  };

  const handleViewRelatedPO = (invoice: PurchaseInvoice) => {
    const data = getMockData();
    const poId = invoice.purchaseOrderId;

    if (poId) {
      navigate(`/purchases/orders?id=${poId}`);
      return;
    }

    const poNumber = invoice.purchaseOrderNumber;
    if (poNumber) {
      const po = data.purchaseOrders?.find((p: any) => p.poNumber === poNumber);
      if (po) {
        navigate(`/purchases/orders?id=${po.id}`);
        return;
      }
    }

    toast({ title: 'No related purchase order found', variant: 'destructive' });
  };

  const handleViewVendor = (vendorId: string) => {
    navigate(`/purchases/vendors?id=${vendorId}`);
  };

  const handleViewReturns = (invoiceId: string) => {
    const data = getMockData();
    const returns = data.purchaseReturns?.filter(r => r.billId === invoiceId) || [];
    if (returns.length > 0) {
      navigate(`/purchases/returns?billId=${invoiceId}`);
    } else {
      toast({ title: 'No returns found for this invoice', variant: 'destructive' });
    }
  };

  const handleDownloadPDF = (invoice: PurchaseInvoice) => {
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
    
    // Add header
    pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.rect(0, 0, 210, 40, 'F');
    
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(titleFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('PURCHASE INVOICE', 20, 25);
    
    pdf.setFontSize(headerFontSize);
    pdf.text(`#${invoice.billNumber}`, 150, 25);
    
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
    pdf.text('Email: billing@saqrbloom.com', 20, 70);
    pdf.text('TRN: XXXXXXXXXX', 20, 75);
    
    // Invoice details
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Invoice Details', 20, 90);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Invoice Number: ${invoice.billNumber}`, 20, 100);
    pdf.text(`Invoice Date: ${new Date(invoice.date || invoice.invoiceDate || '').toLocaleDateString()}`, 20, 105);
    pdf.text(`Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}`, 20, 110);
    
    // Status with color
    pdf.text(`Status: ${invoice.status.toUpperCase()}`, 20, 115);
    
    // Vendor info
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Vendor:', 120, 90);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(invoice.vendorName, 120, 100);
    if (invoice.vendorEmail) pdf.text(invoice.vendorEmail, 120, 105);
    if (invoice.vendorPhone) pdf.text(invoice.vendorPhone, 120, 110);
    
    // Items table
    let yPosition = 145;
    
    pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
    pdf.rect(20, yPosition - 5, 170, 8, 'F');
    
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Description', 25, yPosition);
    pdf.text('Qty', 100, yPosition);
    pdf.text('Cost', 130, yPosition);
    pdf.text('Total', 165, yPosition);
    
    yPosition += 10;
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    
    invoice.items.forEach((item, index) => {
      const description = item.itemName;
      pdf.text(description.substring(0, 35), 25, yPosition);
      pdf.text(item.quantity.toString(), 100, yPosition);
      pdf.text(`AED ${item.cost.toFixed(2)}`, 130, yPosition);
      pdf.text(`AED ${item.total.toFixed(2)}`, 165, yPosition);
      yPosition += 8;
    });
    
    // Summary section
    yPosition += 10;
    pdf.setDrawColor(grayColor[0], grayColor[1], grayColor[2]);
    pdf.line(20, yPosition - 5, 190, yPosition - 5);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Subtotal:`, 140, yPosition + 5);
    pdf.text(`AED ${invoice.subtotal.toFixed(2)}`, 165, yPosition + 5);
    
    if (invoice.discountAmount && invoice.discountAmount > 0) {
      yPosition += 8;
      pdf.text(`Discount:`, 140, yPosition + 5);
      pdf.text(`-AED ${invoice.discountAmount.toFixed(2)}`, 165, yPosition + 5);
    }
    
    yPosition += 8;
    pdf.text(`Tax (${invoice.taxRate || 10}%):`, 140, yPosition + 5);
    pdf.text(`AED ${invoice.tax.toFixed(2)}`, 165, yPosition + 5);
    
    if (invoice.shippingAmount && invoice.shippingAmount > 0) {
      yPosition += 8;
      pdf.text(`Shipping:`, 140, yPosition + 5);
      pdf.text(`AED ${invoice.shippingAmount.toFixed(2)}`, 165, yPosition + 5);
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
    
    // Footer
    const pageHeight = pdf.internal.pageSize.height;
    pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
    pdf.rect(0, pageHeight - 20, 210, 20, 'F');
    
    pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
    pdf.setFontSize(smallFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Payment Terms: ' + (invoice.paymentTerms || 'Net 30'), 20, pageHeight - 15);
    pdf.text('Thank you for your business!', 105, pageHeight - 15, { align: 'center' });
    
    // Save the PDF
    pdf.save(`PurchaseInvoice_${invoice.billNumber}.pdf`);
    
    toast({
      title: "PDF downloaded",
      description: `Purchase Invoice ${invoice.billNumber} has been downloaded as PDF.`
    });
  };

  const handleShare = async (invoice: PurchaseInvoice) => {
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
      
      // Add header
      pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      pdf.rect(0, 0, 210, 40, 'F');
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(titleFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('PURCHASE INVOICE', 20, 25);
      
      pdf.setFontSize(headerFontSize);
      pdf.text(`#${invoice.billNumber}`, 150, 25);
      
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
      pdf.text('Email: billing@saqrbloom.com', 20, 70);
      pdf.text('TRN: XXXXXXXXXX', 20, 75);
      
      // Invoice details
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Invoice Details', 20, 90);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Invoice Number: ${invoice.billNumber}`, 20, 100);
      pdf.text(`Invoice Date: ${new Date(invoice.date || invoice.invoiceDate || '').toLocaleDateString()}`, 20, 105);
      pdf.text(`Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}`, 20, 110);
      
      // Status with color
      pdf.text(`Status: ${invoice.status.toUpperCase()}`, 20, 115);
      
      // Vendor info
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Vendor:', 120, 90);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(invoice.vendorName, 120, 100);
      if (invoice.vendorEmail) pdf.text(invoice.vendorEmail, 120, 105);
      if (invoice.vendorPhone) pdf.text(invoice.vendorPhone, 120, 110);
      
      // Items table
      let yPosition = 145;
      
      pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
      pdf.rect(20, yPosition - 5, 170, 8, 'F');
      
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Description', 25, yPosition);
      pdf.text('Qty', 100, yPosition);
      pdf.text('Cost', 130, yPosition);
      pdf.text('Total', 165, yPosition);
      
      yPosition += 10;
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      
      invoice.items.forEach((item, index) => {
        const description = item.itemName;
        pdf.text(description.substring(0, 35), 25, yPosition);
        pdf.text(item.quantity.toString(), 100, yPosition);
        pdf.text(`AED ${item.cost.toFixed(2)}`, 130, yPosition);
        pdf.text(`AED ${item.total.toFixed(2)}`, 165, yPosition);
        yPosition += 8;
      });
      
      // Summary section
      yPosition += 10;
      pdf.setDrawColor(grayColor[0], grayColor[1], grayColor[2]);
      pdf.line(20, yPosition - 5, 190, yPosition - 5);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Subtotal:`, 140, yPosition + 5);
      pdf.text(`AED ${invoice.subtotal.toFixed(2)}`, 165, yPosition + 5);
      
      if (invoice.discountAmount && invoice.discountAmount > 0) {
        yPosition += 8;
        pdf.text(`Discount:`, 140, yPosition + 5);
        pdf.text(`-AED ${invoice.discountAmount.toFixed(2)}`, 165, yPosition + 5);
      }
      
      yPosition += 8;
      pdf.text(`Tax (${invoice.taxRate || 10}%):`, 140, yPosition + 5);
      pdf.text(`AED ${invoice.tax.toFixed(2)}`, 165, yPosition + 5);
      
      if (invoice.shippingAmount && invoice.shippingAmount > 0) {
        yPosition += 8;
        pdf.text(`Shipping:`, 140, yPosition + 5);
        pdf.text(`AED ${invoice.shippingAmount.toFixed(2)}`, 165, yPosition + 5);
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
      
      // Footer
      const pageHeight = pdf.internal.pageSize.height;
      pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
      pdf.rect(0, pageHeight - 20, 210, 20, 'F');
      
      pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
      pdf.setFontSize(smallFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Payment Terms: ' + (invoice.paymentTerms || 'Net 30'), 20, pageHeight - 15);
      pdf.text('Thank you for your business!', 105, pageHeight - 15, { align: 'center' });
      pdf.text('Page 1 of 1', 105, pageHeight - 10, { align: 'center' });
      
      // Convert PDF to blob
      const pdfBlob = pdf.output('blob');
      const pdfFile = new File([pdfBlob], `PurchaseInvoice_${invoice.billNumber}.pdf`, { type: 'application/pdf' });
      
      // Check if Web Share API is available and supports file sharing
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          title: `Purchase Invoice ${invoice.billNumber}`,
          text: `Purchase Invoice ${invoice.billNumber} from ${invoice.vendorName} - Amount: AED ${invoice.total.toLocaleString()}`,
          files: [pdfFile]
        });
        
        toast({
          title: "PDF shared successfully",
          description: `Purchase Invoice ${invoice.billNumber} PDF has been shared.`
        });
      } else {
        // Fallback: Download the PDF
        pdf.save(`PurchaseInvoice_${invoice.billNumber}.pdf`);
        
        toast({
          title: "PDF downloaded",
          description: `Purchase Invoice ${invoice.billNumber} PDF has been downloaded. Share functionality not supported on this device.`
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

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = invoice.billNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         invoice.vendorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         invoice.items.some(item => item.itemName.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = filterStatus === 'all' || invoice.status === filterStatus;
    const matchesVendor = filterVendor === 'all' || invoice.vendorId === filterVendor;
    
    return matchesSearch && matchesStatus && matchesVendor;
  });

  const totalInvoices = invoices.length;
  const pendingInvoices = invoices.filter(invoice => invoice.status === 'pending').length;
  const paidInvoices = invoices.filter(invoice => invoice.status === 'paid').length;
  const overdueInvoices = invoices.filter(invoice => {
    return new Date(invoice.dueDate) < new Date() && invoice.status === 'pending';
  }).length;
  const totalAmount = invoices.reduce((sum, invoice) => sum + invoice.total, 0);
  const pendingAmount = invoices.filter(invoice => invoice.status === 'pending').reduce((sum, invoice) => sum + invoice.total, 0);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'secondary';
      case 'paid': return 'default';
      case 'overdue': return 'destructive';
      default: return 'secondary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'paid': return <CheckCircle className="w-4 h-4" />;
      case 'overdue': return <AlertCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const isOverdue = (dueDate: string, status: string) => {
    return new Date(dueDate) < new Date() && status === 'pending';
  };

  const addInvoiceItem = () => {
    if (items.length > 0) {
      const item = items[0];
      setInvoiceItems([...invoiceItems, {
        itemId: item.id,
        itemName: item.name,
        quantity: 1,
        cost: item.cost,
        total: item.cost
      }]);
    }
  };

  const updateInvoiceItem = (index: number, field: 'itemId' | 'quantity' | 'cost', value: string | number) => {
    const updatedItems = [...invoiceItems];
    if (field === 'itemId') {
      const item = items.find(i => i.id === value);
      if (item) {
        updatedItems[index] = { 
          ...updatedItems[index], 
          itemId: value as string, 
          itemName: item.name,
          cost: item.cost,
          total: item.cost * updatedItems[index].quantity
        };
      }
    } else if (field === 'quantity') {
      const quantity = parseInt(value.toString()) || 0;
      updatedItems[index] = { 
        ...updatedItems[index], 
        quantity,
        total: updatedItems[index].cost * quantity
      };
    } else {
      const cost = parseFloat(value.toString()) || 0;
      updatedItems[index] = { 
        ...updatedItems[index], 
        cost,
        total: updatedItems[index].quantity * cost
      };
    }
    setInvoiceItems(updatedItems);
  };

  const removeInvoiceItem = (index: number) => {
    setInvoiceItems(invoiceItems.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold gradient-text">Purchase Invoices</h1>
            <p className="text-muted-foreground mt-1">Manage vendor purchase invoices and payments</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            {/* View Toggle Buttons - Mobile Optimized */}
            <div className="flex bg-muted rounded-lg p-1">
              <Button
                variant={viewMode === 'table' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('table')}
                className="h-8 px-3 text-xs sm:text-sm"
              >
                <Table className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Table</span>
              </Button>
              <Button
                variant={viewMode === 'card' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('card')}
                className="h-8 px-3 text-xs sm:text-sm"
              >
                <Grid className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Card</span>
              </Button>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => {
                  setEditingInvoice(null);
                  resetForm();
                }} className="w-full sm:w-auto justify-center" size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">New Invoice</span>
                  <span className="sm:hidden">Invoice</span>
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingInvoice ? 'Edit Purchase Invoice' : 'Create New Purchase Invoice'}</DialogTitle>
                <DialogDescription>
                  {editingInvoice ? 'Update purchase invoice information' : 'Create a new purchase invoice for vendor'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="vendorId">Vendor *</Label>
                    <Select value={formData.vendorId} onValueChange={(value) => setFormData({ ...formData, vendorId: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select vendor" />
                      </SelectTrigger>
                      <SelectContent>
                        {vendors.map(vendor => (
                          <SelectItem key={vendor.id} value={vendor.id}>
                            {vendor.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="invoiceDate">Invoice Date *</Label>
                    <Input
                      id="invoiceDate"
                      type="date"
                      value={formData.invoiceDate}
                      onChange={(e) => setFormData({ ...formData, invoiceDate: e.target.value })}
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

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="department">Department</Label>
                    <Select value={formData.department} onValueChange={(value) => setFormData({ ...formData, department: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {departments.map(dept => (
                          <SelectItem key={dept} value={dept}>
                            {dept}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(category => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="referenceNumber">Reference Number</Label>
                    <Input
                      id="referenceNumber"
                      value={formData.referenceNumber}
                      onChange={(e) => setFormData({ ...formData, referenceNumber: e.target.value })}
                      placeholder="REF-12345"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="purchaseOrderNumber">Purchase Order Number</Label>
                    <Input
                      id="purchaseOrderNumber"
                      value={formData.purchaseOrderNumber}
                      onChange={(e) => setFormData({ ...formData, purchaseOrderNumber: e.target.value })}
                      placeholder="PO-001"
                    />
                  </div>
                  <div>
                    <Label htmlFor="taxRate">Tax Rate (%)</Label>
                    <Input
                      id="taxRate"
                      type="number"
                      value={formData.taxRate}
                      onChange={(e) => setFormData({ ...formData, taxRate: parseFloat(e.target.value) || 0 })}
                      min="0"
                      max="100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="discountAmount">Discount Amount</Label>
                    <Input
                      id="discountAmount"
                      type="number"
                      value={formData.discountAmount}
                      onChange={(e) => setFormData({ ...formData, discountAmount: parseFloat(e.target.value) || 0 })}
                      min="0"
                    />
                  </div>
                  <div>
                    <Label htmlFor="shippingAmount">Shipping Amount</Label>
                    <Input
                      id="shippingAmount"
                      type="number"
                      value={formData.shippingAmount}
                      onChange={(e) => setFormData({ ...formData, shippingAmount: parseFloat(e.target.value) || 0 })}
                      min="0"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-4">
                    <Label className="text-base font-medium">Invoice Items</Label>
                    <Button type="button" variant="outline" size="sm" onClick={addInvoiceItem}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Item
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {invoiceItems.map((item, index) => (
                      <div key={index} className="flex gap-2 items-center">
                        <Select value={item.itemId} onValueChange={(value) => updateInvoiceItem(index, 'itemId', value)}>
                          <SelectTrigger className="flex-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {items.map(item => (
                              <SelectItem key={item.id} value={item.id}>
                                {item.name} (AED {item.cost})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Input
                          type="number"
                          placeholder="Qty"
                          value={item.quantity}
                          onChange={(e) => updateInvoiceItem(index, 'quantity', parseInt(e.target.value) || 0)}
                          className="w-20"
                        />
                        <Input
                          type="number"
                          placeholder="Cost"
                          value={item.cost}
                          onChange={(e) => updateInvoiceItem(index, 'cost', parseFloat(e.target.value) || 0)}
                          className="w-24"
                        />
                        <Input
                          type="number"
                          placeholder="Total"
                          value={item.total}
                          readOnly
                          className="w-24 bg-muted"
                        />
                        <Button type="button" variant="outline" size="sm" onClick={() => removeInvoiceItem(index)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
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
                  />
                </div>

                <div>
                  <Label htmlFor="internalNotes">Internal Notes</Label>
                  <Textarea
                    id="internalNotes"
                    value={formData.internalNotes}
                    onChange={(e) => setFormData({ ...formData, internalNotes: e.target.value })}
                    rows={3}
                  />
                </div>

                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingInvoice ? 'Update' : 'Create'} Invoice
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mt-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <FileText className="h-8 w-8 text-blue-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Total Invoices</p>
                    <p className="text-2xl font-bold">{totalInvoices}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <Clock className="h-8 w-8 text-orange-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Pending</p>
                    <p className="text-2xl font-bold text-orange-600">{pendingInvoices}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Paid</p>
                    <p className="text-2xl font-bold text-green-600">{paidInvoices}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <AlertCircle className="h-8 w-8 text-red-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Overdue</p>
                    <p className="text-2xl font-bold text-red-600">{overdueInvoices}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <img
                    src="/new-dirham-symbol-main/svg/UAE_Dirham_Symbol.svg"
                    alt="AED"
                    className="h-8 w-8 object-contain"
                  />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Pending Amount</p>
                    <p className="text-2xl font-bold text-purple-600">AED {pendingAmount.toLocaleString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

      {/* Filters and Search */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="flex items-center justify-between space-x-4">
          <div className="flex items-center space-x-4 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search invoices by number, vendor, or items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={filterStatus} onValueChange={(value: any) => setFilterStatus(value)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterVendor} onValueChange={(value) => setFilterVendor(value)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Vendors</SelectItem>
                {vendors.map(vendor => (
                  <SelectItem key={vendor.id} value={vendor.id}>
                    {vendor.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant={viewMode === 'card' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('card')}
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'table' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('table')}
            >
              <Table className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Content */}
      <AnimatePresence mode="wait">
        {viewMode === 'card' ? (
          <motion.div
            key="grid"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredInvoices.map((invoice, i) => (
              <motion.div
                key={invoice.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <FileText className="w-5 h-5 text-blue-600" />
                          {invoice.billNumber}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-1 mt-1">
                          <Building2 className="w-3 h-3" />
                          {invoice.vendorName}
                        </CardDescription>
                      </div>
                      <div className="flex flex-col gap-2">
                        {isOverdue(invoice.dueDate, invoice.status) && (
                          <Badge variant="destructive" className="text-xs">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            OVERDUE
                          </Badge>
                        )}
                        <Badge variant={getStatusColor(invoice.status)} className="text-xs">
                          {getStatusIcon(invoice.status)}
                          <span className="ml-1">{invoice.status.toUpperCase()}</span>
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Total Amount:</span>
                        <span className="font-semibold text-blue-600">AED {invoice.total.toLocaleString()}</span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Items:</span>
                        <span className="font-medium">{invoice.items.length} items</span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Due Date:</span>
                        <span className={`font-medium ${isOverdue(invoice.dueDate, invoice.status) ? 'text-red-600' : ''}`}>
                          {new Date(invoice.dueDate).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Department:</span>
                        <Badge variant="outline" className="text-xs">
                          {invoice.department || 'Procurement'}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="w-3 h-3" />
                        Invoice Date: {new Date(invoice.date || invoice.invoiceDate || '').toLocaleDateString()}
                      </div>

                      <div className="flex space-x-1 pt-2 border-t">
                        <Button size="sm" variant="outline" onClick={() => handleViewDetails(invoice)} title="View Details" className="text-xs px-2 py-1 h-6">
                          View
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(invoice)} title="Download PDF" className="text-xs px-2 py-1 h-6">
                          PDF
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleShare(invoice)} title="Share" className="text-xs px-2 py-1 h-6">
                          Share
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleEdit(invoice)} title="Edit" className="text-xs px-2 py-1 h-6">
                          Edit
                        </Button>
                      </div>

                      <div className="flex flex-wrap gap-1 pt-2 border-t">
                        {invoice.status === 'pending' && (
                          <Button 
                            size="sm" 
                            onClick={() => handleMarkAsPaid(invoice.id)}
                            className="text-xs px-2 py-1 h-6 bg-green-500 hover:bg-green-600 text-white"
                            title="Mark Invoice as Paid"
                          >
                            Mark as Paid
                          </Button>
                        )}
                        {invoice.status === 'paid' && (
                          <>
                            <Button 
                              size="sm" 
                              onClick={() => handleCreatePurchaseReturn(invoice)}
                              className="text-xs px-2 py-1 h-6 bg-orange-500 hover:bg-orange-600 text-white"
                              title="Create Purchase Return"
                            >
                              Create Return
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              onClick={() => handleViewReturns(invoice.id)}
                              className="text-xs px-2 py-1 h-6 bg-purple-500 hover:bg-purple-600 text-white"
                              title="View Purchase Returns"
                            >
                              View Returns
                            </Button>
                          </>
                        )}
                        {invoice.status === 'overdue' && (
                          <Button 
                            size="sm" 
                            onClick={() => handleMarkAsPaid(invoice.id)}
                            className="text-xs px-2 py-1 h-6 bg-red-500 hover:bg-red-600 text-white"
                            title="Pay Overdue Invoice"
                          >
                            Pay Overdue
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="table"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left p-4 font-medium">Invoice Number</th>
                      <th className="text-left p-4 font-medium">Vendor</th>
                      <th className="text-left p-4 font-medium">Invoice Date</th>
                      <th className="text-left p-4 font-medium">Due Date</th>
                      <th className="text-left p-4 font-medium">Items</th>
                      <th className="text-left p-4 font-medium">Total</th>
                      <th className="text-left p-4 font-medium">Status</th>
                      <th className="text-left p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInvoices.map((invoice, i) => (
                      <motion.tr
                        key={invoice.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="border-b hover:bg-muted/30 transition-colors"
                      >
                        <td className="p-4">
                          <div className="font-medium flex items-center gap-2">
                            <FileText className="w-4 h-4 text-blue-600" />
                            {invoice.billNumber}
                          </div>
                          <div className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(invoice.date || invoice.invoiceDate || '').toLocaleDateString()}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-medium">{invoice.vendorName}</div>
                          <div className="text-sm text-muted-foreground">
                            {invoice.department || 'Procurement'}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="text-sm">{new Date(invoice.date || invoice.invoiceDate || '').toLocaleDateString()}</div>
                        </td>
                        <td className="p-4">
                          <div className={`text-sm font-medium ${isOverdue(invoice.dueDate, invoice.status) ? 'text-red-600' : ''}`}>
                            {new Date(invoice.dueDate).toLocaleDateString()}
                          </div>
                          {isOverdue(invoice.dueDate, invoice.status) && (
                            <Badge variant="destructive" className="text-xs mt-1">
                              <AlertCircle className="w-3 h-3 mr-1" />
                              Overdue
                            </Badge>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="text-sm">{invoice.items.length} items</div>
                        </td>
                        <td className="p-4">
                          <div className="font-semibold text-blue-600">
                            AED {formatAED(invoice.total)}
                          </div>
                        </td>
                        <td className="p-4">
                          <Badge variant={getStatusColor(invoice.status)} className="text-xs">
                            {getStatusIcon(invoice.status)}
                            <span className="ml-1">{invoice.status.toUpperCase()}</span>
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="flex flex-col space-y-2">
                            <div className="flex space-x-1">
                              <Button size="sm" variant="outline" onClick={() => handleViewDetails(invoice)} title="View Details" className="text-xs px-2 py-1 h-6">
                                View
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(invoice)} title="Download PDF" className="text-xs px-2 py-1 h-6">
                                PDF
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleShare(invoice)} title="Share" className="text-xs px-2 py-1 h-6">
                                Share
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleEdit(invoice)} title="Edit" className="text-xs px-2 py-1 h-6">
                                Edit
                              </Button>
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {invoice.status === 'pending' && (
                                <Button 
                                  size="sm" 
                                  onClick={() => handleMarkAsPaid(invoice.id)}
                                  className="text-xs px-2 py-1 h-6 bg-green-500 hover:bg-green-600 text-white"
                                  title="Mark Invoice as Paid"
                                >
                                  Mark as Paid
                                </Button>
                              )}
                              {invoice.status === 'paid' && (
                                <>
                                  <Button 
                                    size="sm" 
                                    onClick={() => handleCreatePurchaseReturn(invoice)}
                                    className="text-xs px-2 py-1 h-6 bg-orange-500 hover:bg-orange-600 text-white"
                                    title="Create Purchase Return"
                                  >
                                    Create Return
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline" 
                                    onClick={() => handleViewReturns(invoice.id)}
                                    className="text-xs px-2 py-1 h-6 bg-purple-500 hover:bg-purple-600 text-white"
                                    title="View Purchase Returns"
                                  >
                                    View Returns
                                  </Button>
                                </>
                              )}
                              {invoice.status === 'overdue' && (
                                <Button 
                                  size="sm" 
                                  onClick={() => handleMarkAsPaid(invoice.id)}
                                  className="text-xs px-2 py-1 h-6 bg-red-500 hover:bg-red-600 text-white"
                                  title="Pay Overdue Invoice"
                                >
                                  Pay Overdue
                                </Button>
                              )}
                            </div>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Invoice Details Dialog */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              Purchase Invoice Details
            </DialogTitle>
            <DialogDescription>
              Complete purchase invoice information and item details
            </DialogDescription>
          </DialogHeader>
          
          {selectedInvoice && (
            <div className="space-y-6">
              {/* Navigation Buttons */}
              <div className="flex flex-wrap gap-2 p-4 bg-gray-50 rounded-lg border">
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => handleViewVendor(selectedInvoice.vendorId)}
                  className="flex items-center gap-2"
                >
                  <Building2 className="w-4 h-4" />
                  View Vendor
                </Button>
                {selectedInvoice.status === 'paid' && (
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => handleViewReturns(selectedInvoice.id)}
                    className="flex items-center gap-2"
                  >
                    <FileText className="w-4 h-4" />
                    View Returns
                  </Button>
                )}
                {selectedInvoice.purchaseOrderNumber && (
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => handleViewRelatedPO(selectedInvoice)}
                    className="flex items-center gap-2"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    View Purchase Order
                  </Button>
                )}
              </div>

              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Invoice Information</h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Invoice Number</Label>
                      <p className="font-medium">{selectedInvoice.billNumber}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Invoice Date</Label>
                      <p className="font-medium flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {new Date(selectedInvoice.date || selectedInvoice.invoiceDate || '').toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Due Date</Label>
                      <p className={`font-medium flex items-center gap-2 ${isOverdue(selectedInvoice.dueDate, selectedInvoice.status) ? 'text-red-600' : ''}`}>
                        <Calendar className="w-4 h-4" />
                        {new Date(selectedInvoice.dueDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Department</Label>
                      <p className="font-medium">
                        <Badge variant="outline">{selectedInvoice.department || 'Procurement'}</Badge>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Status & Category</h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Status</Label>
                      <p className="font-medium">
                        <Badge variant={getStatusColor(selectedInvoice.status)}>
                          {getStatusIcon(selectedInvoice.status)}
                          <span className="ml-1">{selectedInvoice.status.toUpperCase()}</span>
                        </Badge>
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Category</Label>
                      <p className="font-medium">
                        <Badge variant="outline">{selectedInvoice.category || 'Materials'}</Badge>
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Reference Number</Label>
                      <p className="font-medium">{selectedInvoice.referenceNumber || 'N/A'}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Purchase Order</Label>
                      <p className="font-medium">{selectedInvoice.purchaseOrderNumber || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Vendor Information */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Vendor Information</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Vendor Name</Label>
                      <p className="font-medium flex items-center gap-2">
                        <Building2 className="w-4 h-4" />
                        {selectedInvoice.vendorName}
                      </p>
                    </div>
                    {selectedInvoice.vendorEmail && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Email</Label>
                        <p className="font-medium">{selectedInvoice.vendorEmail}</p>
                      </div>
                    )}
                  </div>
                  <div className="space-y-3">
                    {selectedInvoice.vendorPhone && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Phone</Label>
                        <p className="font-medium">{selectedInvoice.vendorPhone}</p>
                      </div>
                    )}
                    {selectedInvoice.paymentTerms && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Payment Terms</Label>
                        <p className="font-medium">{selectedInvoice.paymentTerms}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Invoice Items</h3>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left p-3 font-medium">Item</th>
                        <th className="text-left p-3 font-medium">Quantity</th>
                        <th className="text-left p-3 font-medium">Unit Cost</th>
                        <th className="text-left p-3 font-medium">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedInvoice.items.map((item, index) => (
                        <tr key={index} className="border-t">
                          <td className="p-3">{item.itemName}</td>
                          <td className="p-3">{item.quantity}</td>
                          <td className="p-3">AED {item.cost.toFixed(2)}</td>
                          <td className="p-3 font-semibold">AED {item.total.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-muted/30">
                      <tr className="border-t">
                        <td colSpan={3} className="p-3 font-semibold">Subtotal</td>
                        <td className="p-3 font-semibold">AED {selectedInvoice.subtotal.toFixed(2)}</td>
                      </tr>
                      {selectedInvoice.discountAmount && selectedInvoice.discountAmount > 0 && (
                        <tr className="border-t">
                          <td colSpan={3} className="p-3 font-semibold">Discount</td>
                          <td className="p-3 font-semibold text-red-600">-AED {selectedInvoice.discountAmount.toFixed(2)}</td>
                        </tr>
                      )}
                      <tr className="border-t">
                        <td colSpan={3} className="p-3 font-semibold">Tax ({selectedInvoice.taxRate || 10}%)</td>
                        <td className="p-3 font-semibold">AED {selectedInvoice.tax.toFixed(2)}</td>
                      </tr>
                      {selectedInvoice.shippingAmount && selectedInvoice.shippingAmount > 0 && (
                        <tr className="border-t">
                          <td colSpan={3} className="p-3 font-semibold">Shipping</td>
                          <td className="p-3 font-semibold">AED {selectedInvoice.shippingAmount.toFixed(2)}</td>
                        </tr>
                      )}
                      <tr className="border-t bg-blue-50">
                        <td colSpan={3} className="p-3 font-bold text-blue-600">Total</td>
                        <td className="p-3 font-bold text-blue-600">AED {selectedInvoice.total.toFixed(2)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Notes */}
              {selectedInvoice.notes && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">Notes</h3>
                  <p className="text-muted-foreground bg-muted/50 p-4 rounded-lg">
                    {selectedInvoice.notes}
                  </p>
                </div>
              )}

              {/* Internal Notes */}
              {selectedInvoice.internalNotes && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">Internal Notes</h3>
                  <p className="text-muted-foreground bg-muted/50 p-4 rounded-lg">
                    {selectedInvoice.internalNotes}
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-between space-x-2 border-t pt-6">
                <div className="flex space-x-2">
                  {selectedInvoice.status === 'pending' && (
                    <Button onClick={() => handleMarkAsPaid(selectedInvoice.id)}>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Mark as Paid
                    </Button>
                  )}
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" onClick={() => setIsDetailsDialogOpen(false)}>
                    Close
                  </Button>
                  <Button onClick={() => handleDownloadPDF(selectedInvoice)}>
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </Button>
                  <Button onClick={() => {
                    setIsDetailsDialogOpen(false);
                    handleEdit(selectedInvoice);
                  }}>
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Invoice
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PurchaseInvoices;
