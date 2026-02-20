import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Search, Edit, Trash2, FileText, Package, ArrowLeftRight, Grid, Table, Eye,
  Calendar, TrendingUp, TrendingDown, DollarSign, Filter, Download, Share,
  Building2, CheckCircle, Clock, XCircle, AlertCircle, Truck, RefreshCw
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { getMockData, updateMockData, Vendor, Item, createPurchaseReturn } from '@/lib/mockData';
import { useToast } from '@/hooks/use-toast';
import { useSearchParams } from 'react-router-dom';
import jsPDF from 'jspdf';

interface PurchaseReturnItem {
  itemId: string;
  itemName: string;
  quantity: number;
  cost: number;
  total: number;
  reason: string;
  batchNumber?: string;
  returnReason: string;
}

interface PurchaseReturn {
  id: string;
  returnNumber: string;
  vendorId: string;
  vendorName: string;
  vendorEmail?: string;
  vendorPhone?: string;
  vendorAddress?: string;
  date: string;
  expectedRefundDate?: string;
  actualRefundDate?: string;
  items: PurchaseReturnItem[];
  totalAmount: number;
  refundAmount: number;
  status: 'pending' | 'approved' | 'processed' | 'rejected';
  returnMethod: 'refund' | 'credit' | 'replacement';
  originalInvoice?: string;
  originalPO?: string;
  department: string;
  category: string;
  notes?: string;
  internalNotes?: string;
  approvedBy?: string;
  processedBy?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

const PurchaseReturns = () => {
  const [searchParams] = useSearchParams();
  const [returns, setReturns] = useState<PurchaseReturn[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [editingReturn, setEditingReturn] = useState<PurchaseReturn | null>(null);
  const [selectedReturn, setSelectedReturn] = useState<PurchaseReturn | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterVendor, setFilterVendor] = useState<string>('all');
  const [filterMethod, setFilterMethod] = useState<string>('all');
  const [formData, setFormData] = useState({
    vendorId: '',
    date: '',
    expectedRefundDate: '',
    returnMethod: 'refund' as 'refund' | 'credit' | 'replacement',
    originalInvoice: '',
    originalPO: '',
    department: 'procurement',
    category: 'materials',
    notes: '',
    internalNotes: ''
  });
  const [returnItems, setReturnItems] = useState<PurchaseReturnItem[]>([]);
  const { toast } = useToast();

  const departments = [
    'Procurement', 'Operations', 'Finance', 'Maintenance', 'IT', 'Marketing'
  ];

  const categories = [
    'Materials', 'Services', 'Equipment', 'Utilities', 'Software', 'Office Supplies'
  ];

  const returnMethods = [
    { value: 'refund', label: 'Refund', icon: DollarSign },
    { value: 'credit', label: 'Credit Note', icon: FileText },
    { value: 'replacement', label: 'Replacement', icon: RefreshCw }
  ];

  const returnReasons = [
    'Defective Item', 'Wrong Item Shipped', 'Damaged in Transit', 
    'Quality Issues', 'Expired Product', 'Overstock', 'Order Cancellation',
    'Price Discrepancy', 'Not as Described', 'Other'
  ];

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const id = searchParams.get('id');
    const billId = searchParams.get('billId');

    if (!id && !billId) return;

    const data = getMockData();
    const allReturns = (data.purchaseReturns || []) as any[];

    if (billId) {
      const filtered = allReturns.filter(r => r.billId === billId);
      setReturns(filtered as PurchaseReturn[]);
    }

    if (id) {
      const found = allReturns.find(r => r.id === id);
      if (found) {
        setSelectedReturn(found as PurchaseReturn);
        setIsDetailsDialogOpen(true);
      }
    }
  }, [searchParams]);

  const loadData = () => {
    const data = getMockData();
    setVendors(data.vendors || []);
    setItems(data.items || []);

    // If there are no returns yet, generate one from an existing bill so the page is not empty.
    if ((!data.purchaseReturns || data.purchaseReturns.length === 0) && data.bills && data.bills.length > 0) {
      const bill = data.bills[0];
      const returnItems = (bill.items || []).slice(0, 2).map((it: any) => ({
        itemId: it.itemId,
        quantity: Math.min(1, it.quantity || 1),
        reason: 'Defective items'
      }));

      createPurchaseReturn(bill.id, returnItems);
    }
    
    const refreshed = getMockData();
    const enhancedReturns: PurchaseReturn[] = (refreshed.purchaseReturns || []).map((returnData: any) => {
      const vendor = data.vendors?.find((v: Vendor) => v.id === returnData.vendorId);
      const items = returnData.items || [];
      const totalAmount = returnData.totalAmount ?? items.reduce((sum: number, item: any) => sum + (item.total || 0), 0);

      return {
        ...returnData,
        vendorName: vendor?.name || returnData.vendorName || 'Unknown Vendor',
        vendorEmail: vendor?.email || returnData.vendorEmail,
        vendorPhone: vendor?.phone || returnData.vendorPhone,
        vendorAddress: vendor?.address || returnData.vendorAddress,
        items,
        totalAmount,
        refundAmount: returnData.refundAmount ?? totalAmount,
        expectedRefundDate: returnData.expectedRefundDate,
        actualRefundDate: returnData.actualRefundDate,
        department: returnData.department || departments[0],
        category: returnData.category || categories[0],
        internalNotes: returnData.internalNotes || '',
        updatedAt: new Date().toISOString()
      };
    });
    
    setReturns(enhancedReturns);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = getMockData();
    const vendor = vendors.find(v => v.id === formData.vendorId);
    
    if (!vendor) return;

    const totalAmount = returnItems.reduce((sum, item) => sum + item.total, 0);

    if (editingReturn) {
      // Update existing return
      const updatedReturns = returns.map(returnItem => 
        returnItem.id === editingReturn.id 
          ? { 
              id: returnItem.id,
              returnNumber: returnItem.returnNumber,
              vendorId: formData.vendorId,
              vendorName: vendor.name,
              vendorEmail: vendor.email,
              vendorPhone: vendor.phone,
              vendorAddress: vendor.address,
              date: formData.date,
              expectedRefundDate: formData.expectedRefundDate,
              actualRefundDate: returnItem.actualRefundDate,
              items: returnItems,
              totalAmount,
              refundAmount: totalAmount,
              status: returnItem.status, // Keep existing status
              returnMethod: formData.returnMethod,
              originalInvoice: formData.originalInvoice,
              originalPO: formData.originalPO,
              department: formData.department,
              category: formData.category,
              notes: formData.notes,
              internalNotes: formData.internalNotes,
              approvedBy: returnItem.approvedBy,
              processedBy: returnItem.processedBy,
              createdAt: returnItem.createdAt,
              updatedAt: new Date().toISOString(),
              createdBy: returnItem.createdBy
            }
          : returnItem
      );
      data.purchaseReturns = updatedReturns;
      updateMockData(data);
      setReturns(updatedReturns);
      toast({ title: 'Purchase return updated successfully' });
    } else {
      // Add new return
      const newReturn: PurchaseReturn = {
        id: Date.now().toString(),
        returnNumber: `PR-${String(returns.length + 1).padStart(4, '0')}`,
        vendorId: formData.vendorId,
        vendorName: vendor.name,
        vendorEmail: vendor.email,
        vendorPhone: vendor.phone,
        vendorAddress: vendor.address,
        date: formData.date,
        expectedRefundDate: formData.expectedRefundDate,
        items: returnItems,
        totalAmount,
        refundAmount: totalAmount,
        status: 'pending',
        returnMethod: formData.returnMethod,
        originalInvoice: formData.originalInvoice,
        originalPO: formData.originalPO,
        department: formData.department,
        category: formData.category,
        notes: formData.notes,
        internalNotes: formData.internalNotes,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: 'Current User'
      };
      data.purchaseReturns = [...returns, newReturn];
      updateMockData(data);
      setReturns([...returns, newReturn]);
      toast({ title: 'Purchase return created successfully' });
    }
    
    setIsDialogOpen(false);
    setEditingReturn(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({ 
      vendorId: '', 
      date: '', 
      expectedRefundDate: '',
      returnMethod: 'refund',
      originalInvoice: '',
      originalPO: '',
      department: 'procurement',
      category: 'materials',
      notes: '',
      internalNotes: ''
    });
    setReturnItems([]);
  };

  const handleEdit = (returnItem: PurchaseReturn) => {
    setEditingReturn(returnItem);
    setFormData({
      vendorId: returnItem.vendorId,
      date: returnItem.date,
      expectedRefundDate: returnItem.expectedRefundDate || '',
      returnMethod: returnItem.returnMethod,
      originalInvoice: returnItem.originalInvoice || '',
      originalPO: returnItem.originalPO || '',
      department: returnItem.department,
      category: returnItem.category,
      notes: returnItem.notes || '',
      internalNotes: returnItem.internalNotes || ''
    });
    setReturnItems(returnItem.items);
    setIsDialogOpen(true);
  };

  const handleDelete = (returnId: string) => {
    const data = getMockData();
    const updatedReturns = returns.filter(returnItem => returnItem.id !== returnId);
    data.purchaseReturns = updatedReturns;
    updateMockData(data);
    setReturns(updatedReturns);
    toast({ title: 'Purchase return deleted successfully' });
  };

  const handleViewDetails = (returnItem: PurchaseReturn) => {
    setSelectedReturn(returnItem);
    setIsDetailsDialogOpen(true);
  };

  const handleApprove = (returnId: string) => {
    const data = getMockData();
    const status: 'pending' | 'approved' | 'processed' | 'rejected' = 'approved';
    const updatedReturns = returns.map(returnItem => 
      returnItem.id === returnId 
        ? { 
            id: returnItem.id,
            returnNumber: returnItem.returnNumber,
            vendorId: returnItem.vendorId,
            vendorName: returnItem.vendorName,
            vendorEmail: returnItem.vendorEmail,
            vendorPhone: returnItem.vendorPhone,
            vendorAddress: returnItem.vendorAddress,
            date: returnItem.date,
            expectedRefundDate: returnItem.expectedRefundDate,
            actualRefundDate: returnItem.actualRefundDate,
            items: returnItem.items,
            totalAmount: returnItem.totalAmount,
            refundAmount: returnItem.refundAmount,
            status, // Explicitly set with correct type
            returnMethod: returnItem.returnMethod,
            originalInvoice: returnItem.originalInvoice,
            originalPO: returnItem.originalPO,
            department: returnItem.department,
            category: returnItem.category,
            notes: returnItem.notes,
            internalNotes: returnItem.internalNotes,
            approvedBy: 'Current User',
            processedBy: returnItem.processedBy,
            createdAt: returnItem.createdAt,
            updatedAt: new Date().toISOString(),
            createdBy: returnItem.createdBy
          }
        : returnItem
    );
    data.purchaseReturns = updatedReturns;
    updateMockData(data);
    setReturns(updatedReturns);
    toast({ title: 'Purchase return approved successfully' });
  };

  const handleProcess = (returnId: string) => {
    const data = getMockData();
    const status: 'pending' | 'approved' | 'processed' | 'rejected' = 'processed';
    const updatedReturns = returns.map(returnItem => 
      returnItem.id === returnId 
        ? { 
            id: returnItem.id,
            returnNumber: returnItem.returnNumber,
            vendorId: returnItem.vendorId,
            vendorName: returnItem.vendorName,
            vendorEmail: returnItem.vendorEmail,
            vendorPhone: returnItem.vendorPhone,
            vendorAddress: returnItem.vendorAddress,
            date: returnItem.date,
            expectedRefundDate: returnItem.expectedRefundDate,
            actualRefundDate: new Date().toISOString().split('T')[0],
            items: returnItem.items,
            totalAmount: returnItem.totalAmount,
            refundAmount: returnItem.refundAmount,
            status, // Explicitly set with correct type
            returnMethod: returnItem.returnMethod,
            originalInvoice: returnItem.originalInvoice,
            originalPO: returnItem.originalPO,
            department: returnItem.department,
            category: returnItem.category,
            notes: returnItem.notes,
            internalNotes: returnItem.internalNotes,
            approvedBy: returnItem.approvedBy,
            processedBy: 'Current User',
            createdAt: returnItem.createdAt,
            updatedAt: new Date().toISOString(),
            createdBy: returnItem.createdBy
          }
        : returnItem
    );
    data.purchaseReturns = updatedReturns;
    updateMockData(data);
    setReturns(updatedReturns);
    toast({ title: 'Purchase return processed successfully' });
  };

  const handleReject = (returnId: string) => {
    const data = getMockData();
    const status: 'pending' | 'approved' | 'processed' | 'rejected' = 'rejected';
    const updatedReturns = returns.map(returnItem => 
      returnItem.id === returnId 
        ? { 
            id: returnItem.id,
            returnNumber: returnItem.returnNumber,
            vendorId: returnItem.vendorId,
            vendorName: returnItem.vendorName,
            vendorEmail: returnItem.vendorEmail,
            vendorPhone: returnItem.vendorPhone,
            vendorAddress: returnItem.vendorAddress,
            date: returnItem.date,
            expectedRefundDate: returnItem.expectedRefundDate,
            actualRefundDate: returnItem.actualRefundDate,
            items: returnItem.items,
            totalAmount: returnItem.totalAmount,
            refundAmount: returnItem.refundAmount,
            status, // Explicitly set with correct type
            returnMethod: returnItem.returnMethod,
            originalInvoice: returnItem.originalInvoice,
            originalPO: returnItem.originalPO,
            department: returnItem.department,
            category: returnItem.category,
            notes: returnItem.notes,
            internalNotes: returnItem.internalNotes,
            approvedBy: returnItem.approvedBy,
            processedBy: returnItem.processedBy,
            createdAt: returnItem.createdAt,
            updatedAt: new Date().toISOString(),
            createdBy: returnItem.createdBy
          }
        : returnItem
    );
    data.purchaseReturns = updatedReturns;
    updateMockData(data);
    setReturns(updatedReturns);
    toast({ title: 'Purchase return rejected successfully' });
  };

  const handleDownloadPDF = (returnItem: PurchaseReturn) => {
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
    pdf.text('PURCHASE RETURN', 20, 25);
    
    pdf.setFontSize(headerFontSize);
    pdf.text(`#${returnItem.returnNumber}`, 150, 25);
    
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
    pdf.text('Email: returns@saqrbloom.com', 20, 70);
    pdf.text('TRN: XXXXXXXXXX', 20, 75);
    
    // Return details
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Return Details', 20, 90);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Return Number: ${returnItem.returnNumber}`, 20, 100);
    pdf.text(`Return Date: ${new Date(returnItem.date).toLocaleDateString()}`, 20, 105);
    pdf.text(`Expected Refund: ${new Date(returnItem.expectedRefundDate || '').toLocaleDateString()}`, 20, 110);
    
    // Status with color
    pdf.text(`Status: ${returnItem.status.toUpperCase()}`, 20, 115);
    pdf.text(`Method: ${returnItem.returnMethod.toUpperCase()}`, 20, 120);
    
    // Vendor info
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Vendor:', 120, 90);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(returnItem.vendorName, 120, 100);
    if (returnItem.vendorEmail) pdf.text(returnItem.vendorEmail, 120, 105);
    if (returnItem.vendorPhone) pdf.text(returnItem.vendorPhone, 120, 110);
    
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
    
    returnItem.items.forEach((item, index) => {
      const description = item.itemName;
      pdf.text(description.substring(0, 30), 25, yPosition);
      pdf.text(item.quantity.toString(), 100, yPosition);
      pdf.text(`AED ${item.cost.toFixed(2)}`, 130, yPosition);
      pdf.text(`AED ${item.total.toFixed(2)}`, 165, yPosition);
      yPosition += 8;
      
      // Add reason in smaller font
      pdf.setFontSize(smallFontSize);
      pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
      pdf.text(`Reason: ${item.returnReason}`, 25, yPosition);
      yPosition += 5;
      pdf.setTextColor(0, 0, 0);
      pdf.setFontSize(normalFontSize);
    });
    
    // Summary section
    yPosition += 10;
    pdf.setDrawColor(grayColor[0], grayColor[1], grayColor[2]);
    pdf.line(20, yPosition - 5, 190, yPosition - 5);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Total Items:`, 140, yPosition + 5);
    pdf.text(`${returnItem.items.reduce((sum, item) => sum + item.quantity, 0)}`, 165, yPosition + 5);
    
    yPosition += 8;
    pdf.text(`Refund Amount:`, 140, yPosition + 5);
    pdf.text(`AED ${returnItem.refundAmount.toFixed(2)}`, 165, yPosition + 5);
    
    // Total
    yPosition += 10;
    pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.rect(135, yPosition, 55, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('TOTAL:', 140, yPosition + 5);
    pdf.text(`AED ${returnItem.totalAmount.toFixed(2)}`, 165, yPosition + 5);
    
    // Footer
    const pageHeight = pdf.internal.pageSize.height;
    pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
    pdf.rect(0, pageHeight - 20, 210, 20, 'F');
    
    pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
    pdf.setFontSize(smallFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Return Method: ' + returnItem.returnMethod.toUpperCase(), 20, pageHeight - 15);
    pdf.text('Thank you for your business!', 105, pageHeight - 15, { align: 'center' });
    
    // Save the PDF
    pdf.save(`PurchaseReturn_${returnItem.returnNumber}.pdf`);
    
    toast({
      title: "PDF downloaded",
      description: `Purchase Return ${returnItem.returnNumber} has been downloaded as PDF.`
    });
  };

  const handleShare = async (returnItem: PurchaseReturn) => {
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
      pdf.text('PURCHASE RETURN', 20, 25);
      
      pdf.setFontSize(headerFontSize);
      pdf.text(`#${returnItem.returnNumber}`, 150, 25);
      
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
      pdf.text('Email: returns@saqrbloom.com', 20, 70);
      pdf.text('TRN: XXXXXXXXXX', 20, 75);
      
      // Return details
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Return Details', 20, 90);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Return Number: ${returnItem.returnNumber}`, 20, 100);
      pdf.text(`Return Date: ${new Date(returnItem.date).toLocaleDateString()}`, 20, 105);
      pdf.text(`Expected Refund: ${new Date(returnItem.expectedRefundDate || '').toLocaleDateString()}`, 20, 110);
      
      // Status with color
      pdf.text(`Status: ${returnItem.status.toUpperCase()}`, 20, 115);
      pdf.text(`Method: ${returnItem.returnMethod.toUpperCase()}`, 20, 120);
      
      // Vendor info
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Vendor:', 120, 90);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(returnItem.vendorName, 120, 100);
      if (returnItem.vendorEmail) pdf.text(returnItem.vendorEmail, 120, 105);
      if (returnItem.vendorPhone) pdf.text(returnItem.vendorPhone, 120, 110);
      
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
      
      returnItem.items.forEach((item, index) => {
        const description = item.itemName;
        pdf.text(description.substring(0, 30), 25, yPosition);
        pdf.text(item.quantity.toString(), 100, yPosition);
        pdf.text(`AED ${item.cost.toFixed(2)}`, 130, yPosition);
        pdf.text(`AED ${item.total.toFixed(2)}`, 165, yPosition);
        yPosition += 8;
        
        // Add reason in smaller font
        pdf.setFontSize(smallFontSize);
        pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
        pdf.text(`Reason: ${item.returnReason}`, 25, yPosition);
        yPosition += 5;
        pdf.setTextColor(0, 0, 0);
        pdf.setFontSize(normalFontSize);
      });
      
      // Summary section
      yPosition += 10;
      pdf.setDrawColor(grayColor[0], grayColor[1], grayColor[2]);
      pdf.line(20, yPosition - 5, 190, yPosition - 5);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Total Items:`, 140, yPosition + 5);
      pdf.text(`${returnItem.items.reduce((sum, item) => sum + item.quantity, 0)}`, 165, yPosition + 5);
      
      yPosition += 8;
      pdf.text(`Refund Amount:`, 140, yPosition + 5);
      pdf.text(`AED ${returnItem.refundAmount.toFixed(2)}`, 165, yPosition + 5);
      
      // Total
      yPosition += 10;
      pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      pdf.rect(135, yPosition, 55, 8, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('TOTAL:', 140, yPosition + 5);
      pdf.text(`AED ${returnItem.totalAmount.toFixed(2)}`, 165, yPosition + 5);
      
      // Footer
      const pageHeight = pdf.internal.pageSize.height;
      pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
      pdf.rect(0, pageHeight - 20, 210, 20, 'F');
      
      pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
      pdf.setFontSize(smallFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Return Method: ' + returnItem.returnMethod.toUpperCase(), 20, pageHeight - 15);
      pdf.text('Thank you for your business!', 105, pageHeight - 15, { align: 'center' });
      pdf.text('Page 1 of 1', 105, pageHeight - 10, { align: 'center' });
      
      // Convert PDF to blob
      const pdfBlob = pdf.output('blob');
      const pdfFile = new File([pdfBlob], `PurchaseReturn_${returnItem.returnNumber}.pdf`, { type: 'application/pdf' });
      
      // Check if Web Share API is available and supports file sharing
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          title: `Purchase Return ${returnItem.returnNumber}`,
          text: `Purchase Return ${returnItem.returnNumber} from ${returnItem.vendorName} - Amount: AED ${returnItem.totalAmount.toLocaleString()}`,
          files: [pdfFile]
        });
        
        toast({
          title: "PDF shared successfully",
          description: `Purchase Return ${returnItem.returnNumber} PDF has been shared.`
        });
      } else {
        // Fallback: Download the PDF
        pdf.save(`PurchaseReturn_${returnItem.returnNumber}.pdf`);
        
        toast({
          title: "PDF downloaded",
          description: `Purchase Return ${returnItem.returnNumber} PDF has been downloaded. Share functionality not supported on this device.`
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

  const filteredReturns = returns.filter(returnItem => {
    const matchesSearch = returnItem.returnNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         returnItem.vendorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         returnItem.items.some(item => item.itemName.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = filterStatus === 'all' || returnItem.status === filterStatus;
    const matchesVendor = filterVendor === 'all' || returnItem.vendorId === filterVendor;
    const matchesMethod = filterMethod === 'all' || returnItem.returnMethod === filterMethod;
    
    return matchesSearch && matchesStatus && matchesVendor && matchesMethod;
  });

  const totalReturns = returns.length;
  const pendingReturns = returns.filter(returnItem => returnItem.status === 'pending').length;
  const approvedReturns = returns.filter(returnItem => returnItem.status === 'approved').length;
  const processedReturns = returns.filter(returnItem => returnItem.status === 'processed').length;
  const totalAmount = returns.reduce((sum, returnItem) => sum + returnItem.totalAmount, 0);
  const pendingAmount = returns.filter(returnItem => returnItem.status === 'pending').reduce((sum, returnItem) => sum + returnItem.totalAmount, 0);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'secondary';
      case 'approved': return 'default';
      case 'processed': return 'default';
      case 'rejected': return 'destructive';
      default: return 'secondary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'approved': return <CheckCircle className="w-4 h-4" />;
      case 'processed': return <Truck className="w-4 h-4" />;
      case 'rejected': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'refund': return <DollarSign className="w-4 h-4" />;
      case 'credit': return <FileText className="w-4 h-4" />;
      case 'replacement': return <RefreshCw className="w-4 h-4" />;
      default: return <DollarSign className="w-4 h-4" />;
    }
  };

  const addReturnItem = () => {
    if (items.length > 0) {
      const item = items[0];
      setReturnItems([...returnItems, {
        itemId: item.id,
        itemName: item.name,
        quantity: 1,
        cost: item.cost,
        total: item.cost,
        reason: 'Defective Item',
        batchNumber: `BATCH-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
        returnReason: 'Defective Item'
      }]);
    }
  };

  const updateReturnItem = (index: number, field: keyof PurchaseReturnItem, value: string | number) => {
    const updatedItems = [...returnItems];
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
      updatedItems[index] = { ...updatedItems[index], [field]: value };
    }
    setReturnItems(updatedItems);
  };

  const removeReturnItem = (index: number) => {
    setReturnItems(returnItems.filter((_, i) => i !== index));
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
            <h1 className="text-3xl font-bold gradient-text">Purchase Returns</h1>
            <p className="text-muted-foreground mt-1">Manage product returns and refunds from vendors</p>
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
                  setEditingReturn(null);
                  resetForm();
                }} className="w-full sm:w-auto justify-center" size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">New Return</span>
                  <span className="sm:hidden">Return</span>
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingReturn ? 'Edit Purchase Return' : 'Create New Purchase Return'}</DialogTitle>
                <DialogDescription>
                  {editingReturn ? 'Update purchase return information' : 'Create a new purchase return for vendor'}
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
                    <Label htmlFor="date">Return Date *</Label>
                    <Input
                      id="date"
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="expectedRefundDate">Expected Refund Date</Label>
                    <Input
                      id="expectedRefundDate"
                      type="date"
                      value={formData.expectedRefundDate}
                      onChange={(e) => setFormData({ ...formData, expectedRefundDate: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="returnMethod">Return Method *</Label>
                    <Select value={formData.returnMethod} onValueChange={(value: any) => setFormData({ ...formData, returnMethod: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {returnMethods.map(method => (
                          <SelectItem key={method.value} value={method.value}>
                            {method.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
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
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="originalInvoice">Original Invoice</Label>
                    <Input
                      id="originalInvoice"
                      value={formData.originalInvoice}
                      onChange={(e) => setFormData({ ...formData, originalInvoice: e.target.value })}
                      placeholder="PINV-001"
                    />
                  </div>
                  <div>
                    <Label htmlFor="originalPO">Original Purchase Order</Label>
                    <Input
                      id="originalPO"
                      value={formData.originalPO}
                      onChange={(e) => setFormData({ ...formData, originalPO: e.target.value })}
                      placeholder="PO-001"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-4">
                    <Label className="text-base font-medium">Return Items</Label>
                    <Button type="button" variant="outline" size="sm" onClick={addReturnItem}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Item
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {returnItems.map((item, index) => (
                      <div key={index} className="flex gap-2 items-center">
                        <Select value={item.itemId} onValueChange={(value) => updateReturnItem(index, 'itemId', value)}>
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
                          onChange={(e) => updateReturnItem(index, 'quantity', parseInt(e.target.value) || 0)}
                          className="w-20"
                        />
                        <Input
                          type="number"
                          placeholder="Cost"
                          value={item.cost}
                          onChange={(e) => updateReturnItem(index, 'cost', parseFloat(e.target.value) || 0)}
                          className="w-24"
                        />
                        <Input
                          type="number"
                          placeholder="Total"
                          value={item.total}
                          readOnly
                          className="w-24 bg-muted"
                        />
                        <Select value={item.returnReason} onValueChange={(value) => updateReturnItem(index, 'returnReason', value)}>
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {returnReasons.map(reason => (
                              <SelectItem key={reason} value={reason}>
                                {reason}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Button type="button" variant="outline" size="sm" onClick={() => removeReturnItem(index)}>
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
                    {editingReturn ? 'Update' : 'Create'} Return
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
                  <ArrowLeftRight className="h-8 w-8 text-blue-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Total Returns</p>
                    <p className="text-2xl font-bold">{totalReturns}</p>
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
                    <p className="text-2xl font-bold text-orange-600">{pendingReturns}</p>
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
                    <p className="text-sm font-medium text-muted-foreground">Approved</p>
                    <p className="text-2xl font-bold text-green-600">{approvedReturns}</p>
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
                  <Truck className="h-8 w-8 text-purple-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Processed</p>
                    <p className="text-2xl font-bold text-purple-600">{processedReturns}</p>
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
                    <p className="text-2xl font-bold text-red-600">AED {pendingAmount.toLocaleString()}</p>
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
                placeholder="Search returns by number, vendor, or items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={filterStatus} onValueChange={(value) => setFilterStatus(value)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="processed">Processed</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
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

            <Select value={filterMethod} onValueChange={(value) => setFilterMethod(value)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Methods</SelectItem>
                {returnMethods.map(method => (
                  <SelectItem key={method.value} value={method.value}>
                    {method.label}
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
            {filteredReturns.map((returnItem, i) => (
              <motion.div
                key={returnItem.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <ArrowLeftRight className="w-5 h-5 text-blue-600" />
                          {returnItem.returnNumber}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-1 mt-1">
                          <Building2 className="w-3 h-3" />
                          {returnItem.vendorName}
                        </CardDescription>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Badge variant={getStatusColor(returnItem.status)} className="text-xs">
                          {getStatusIcon(returnItem.status)}
                          <span className="ml-1">{returnItem.status.toUpperCase()}</span>
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {getMethodIcon(returnItem.returnMethod)}
                          <span className="ml-1">{returnItem.returnMethod.toUpperCase()}</span>
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Total Amount:</span>
                        <span className="font-semibold text-blue-600">AED {returnItem.totalAmount.toLocaleString()}</span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Items:</span>
                        <span className="font-medium">{returnItem.items.length} items</span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Return Date:</span>
                        <span className="font-medium">{new Date(returnItem.date).toLocaleDateString()}</span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Department:</span>
                        <Badge variant="outline" className="text-xs">
                          {returnItem.department}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="w-3 h-3" />
                        Expected Refund: {new Date(returnItem.expectedRefundDate || '').toLocaleDateString()}
                      </div>

                      <div className="flex space-x-2 pt-2 border-t">
                        <Button size="sm" variant="outline" onClick={() => handleViewDetails(returnItem)} className="flex-1">
                          <Eye className="w-4 h-4 mr-1" />
                          Details
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(returnItem)}>
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleShare(returnItem)}>
                          <Share className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleEdit(returnItem)}>
                          <Edit className="w-4 h-4" />
                        </Button>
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
                      <th className="text-left p-4 font-medium">Return Number</th>
                      <th className="text-left p-4 font-medium">Vendor</th>
                      <th className="text-left p-4 font-medium">Return Date</th>
                      <th className="text-left p-4 font-medium">Method</th>
                      <th className="text-left p-4 font-medium">Items</th>
                      <th className="text-left p-4 font-medium">Total</th>
                      <th className="text-left p-4 font-medium">Status</th>
                      <th className="text-left p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredReturns.map((returnItem, i) => (
                      <motion.tr
                        key={returnItem.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="border-b hover:bg-muted/30 transition-colors"
                      >
                        <td className="p-4">
                          <div className="font-medium flex items-center gap-2">
                            <ArrowLeftRight className="w-4 h-4 text-blue-600" />
                            {returnItem.returnNumber}
                          </div>
                          <div className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(returnItem.date).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-medium">{returnItem.vendorName}</div>
                          <div className="text-sm text-muted-foreground">
                            {returnItem.department}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="text-sm">{new Date(returnItem.date).toLocaleDateString()}</div>
                          {returnItem.expectedRefundDate && (
                            <div className="text-xs text-muted-foreground">
                              Refund: {new Date(returnItem.expectedRefundDate).toLocaleDateString()}
                            </div>
                          )}
                        </td>
                        <td className="p-4">
                          <Badge variant="outline" className="text-xs">
                            {getMethodIcon(returnItem.returnMethod)}
                            <span className="ml-1">{returnItem.returnMethod.toUpperCase()}</span>
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="text-sm">{returnItem.items.length} items</div>
                        </td>
                        <td className="p-4">
                          <div className="font-semibold text-blue-600">
                            AED {returnItem.totalAmount.toLocaleString()}
                          </div>
                        </td>
                        <td className="p-4">
                          <Badge variant={getStatusColor(returnItem.status)} className="text-xs">
                            {getStatusIcon(returnItem.status)}
                            <span className="ml-1">{returnItem.status.toUpperCase()}</span>
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="flex space-x-2">
                            <Button size="sm" variant="outline" onClick={() => handleViewDetails(returnItem)}>
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(returnItem)}>
                              <Download className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleShare(returnItem)}>
                              <Share className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleEdit(returnItem)}>
                              <Edit className="w-4 h-4" />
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
        )}
      </AnimatePresence>

      {/* Return Details Dialog */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ArrowLeftRight className="w-5 h-5 text-blue-600" />
              Purchase Return Details
            </DialogTitle>
            <DialogDescription>
              Complete purchase return information and item details
            </DialogDescription>
          </DialogHeader>
          
          {selectedReturn && (
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Return Information</h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Return Number</Label>
                      <p className="font-medium">{selectedReturn.returnNumber}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Return Date</Label>
                      <p className="font-medium flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {new Date(selectedReturn.date).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Expected Refund Date</Label>
                      <p className="font-medium flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {new Date(selectedReturn.expectedRefundDate || '').toLocaleDateString()}
                      </p>
                    </div>
                    {selectedReturn.actualRefundDate && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Actual Refund Date</Label>
                        <p className="font-medium flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          {new Date(selectedReturn.actualRefundDate).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Status & Method</h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Status</Label>
                      <p className="font-medium">
                        <Badge variant={getStatusColor(selectedReturn.status)}>
                          {getStatusIcon(selectedReturn.status)}
                          <span className="ml-1">{selectedReturn.status.toUpperCase()}</span>
                        </Badge>
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Return Method</Label>
                      <p className="font-medium">
                        <Badge variant="outline">
                          {getMethodIcon(selectedReturn.returnMethod)}
                          <span className="ml-1">{selectedReturn.returnMethod.toUpperCase()}</span>
                        </Badge>
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Department</Label>
                      <p className="font-medium">
                        <Badge variant="outline">{selectedReturn.department}</Badge>
                      </p>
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
                        {selectedReturn.vendorName}
                      </p>
                    </div>
                    {selectedReturn.vendorEmail && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Email</Label>
                        <p className="font-medium">{selectedReturn.vendorEmail}</p>
                      </div>
                    )}
                  </div>
                  <div className="space-y-3">
                    {selectedReturn.vendorPhone && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Phone</Label>
                        <p className="font-medium">{selectedReturn.vendorPhone}</p>
                      </div>
                    )}
                    <div>
                      <Label className="text-sm text-muted-foreground">Original Invoice</Label>
                      <p className="font-medium">{selectedReturn.originalInvoice || 'N/A'}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Original PO</Label>
                      <p className="font-medium">{selectedReturn.originalPO || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Returned Items</h3>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left p-3 font-medium">Item</th>
                        <th className="text-left p-3 font-medium">Quantity</th>
                        <th className="text-left p-3 font-medium">Unit Cost</th>
                        <th className="text-left p-3 font-medium">Total</th>
                        <th className="text-left p-3 font-medium">Reason</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedReturn.items.map((item, index) => (
                        <tr key={index} className="border-t">
                          <td className="p-3">
                            <div>
                              <div className="font-medium">{item.itemName}</div>
                              {item.batchNumber && (
                                <div className="text-sm text-muted-foreground">Batch: {item.batchNumber}</div>
                              )}
                            </div>
                          </td>
                          <td className="p-3">{item.quantity}</td>
                          <td className="p-3">AED {item.cost.toFixed(2)}</td>
                          <td className="p-3 font-semibold">AED {item.total.toFixed(2)}</td>
                          <td className="p-3">
                            <Badge variant="outline" className="text-xs">
                              {item.returnReason}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-muted/30">
                      <tr className="border-t">
                        <td colSpan={3} className="p-3 font-semibold">Total Items</td>
                        <td className="p-3 font-semibold">{selectedReturn.items.reduce((sum, item) => sum + item.quantity, 0)}</td>
                        <td></td>
                      </tr>
                      <tr className="border-t bg-blue-50">
                        <td colSpan={3} className="p-3 font-bold text-blue-600">Total Amount</td>
                        <td className="p-3 font-bold text-blue-600">AED {selectedReturn.totalAmount.toFixed(2)}</td>
                        <td></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Notes */}
              {selectedReturn.notes && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">Notes</h3>
                  <p className="text-muted-foreground bg-muted/50 p-4 rounded-lg">
                    {selectedReturn.notes}
                  </p>
                </div>
              )}

              {/* Internal Notes */}
              {selectedReturn.internalNotes && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">Internal Notes</h3>
                  <p className="text-muted-foreground bg-muted/50 p-4 rounded-lg">
                    {selectedReturn.internalNotes}
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-between space-x-2 border-t pt-6">
                <div className="flex space-x-2">
                  {selectedReturn.status === 'pending' && (
                    <>
                      <Button onClick={() => handleApprove(selectedReturn.id)}>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Approve
                      </Button>
                      <Button variant="destructive" onClick={() => handleReject(selectedReturn.id)}>
                        <XCircle className="w-4 h-4 mr-2" />
                        Reject
                      </Button>
                    </>
                  )}
                  {selectedReturn.status === 'approved' && (
                    <Button onClick={() => handleProcess(selectedReturn.id)}>
                      <Truck className="w-4 h-4 mr-2" />
                      Process Return
                    </Button>
                  )}
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" onClick={() => setIsDetailsDialogOpen(false)}>
                    Close
                  </Button>
                  <Button onClick={() => handleDownloadPDF(selectedReturn)}>
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </Button>
                  <Button onClick={() => {
                    setIsDetailsDialogOpen(false);
                    handleEdit(selectedReturn);
                  }}>
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Return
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

export default PurchaseReturns;
