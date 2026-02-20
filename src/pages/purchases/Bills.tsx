import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Search, Edit, Trash2, FileText, Check, Grid, Table, Eye, 
  Calendar, TrendingUp, TrendingDown, DollarSign, Package, Filter, Download,
  Share, Building2, CheckCircle, Clock, XCircle, AlertCircle, CreditCard
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { getMockData, updateMockData, Vendor, Item, Bill, markBillAsPaid } from '@/lib/mockData';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';

interface BillDetails extends Bill {
  vendorEmail?: string;
  vendorPhone?: string;
  vendorAddress?: string;
  paymentTerms?: string;
  billDate?: string;
  createdBy?: string;
  approvedBy?: string;
  department?: string;
  category?: string;
  referenceNumber?: string;
  purchaseOrderNumber?: string;
}

const Bills = () => {
  const [bills, setBills] = useState<BillDetails[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [editingBill, setEditingBill] = useState<BillDetails | null>(null);
  const [selectedBill, setSelectedBill] = useState<BillDetails | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'paid' | 'overdue'>('all');
  const [formData, setFormData] = useState({
    vendorId: '',
    dueDate: '',
    notes: '',
    billDate: '',
    department: 'procurement',
    category: 'materials',
    referenceNumber: '',
    purchaseOrderNumber: ''
  });
  const [billItems, setBillItems] = useState<{ itemId: string; quantity: number; cost: number }[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const data = getMockData();
    setVendors(data.vendors || []);
    setItems(data.items || []);
    setBills(data.bills || []);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = getMockData();
    const vendor = vendors.find(v => v.id === formData.vendorId);
    
    if (!vendor) return;

    const subtotal = billItems.reduce((sum, item) => {
      const itemData = items.find(i => i.id === item.itemId);
      return sum + (item.quantity * item.cost);
    }, 0);
    const tax = subtotal * 0.1;
    const total = subtotal + tax;

    if (editingBill) {
      // Update existing bill
      const updatedBills = bills.map(bill => 
        bill.id === editingBill.id 
          ? { 
              ...bill, 
              vendorId: formData.vendorId,
              vendorName: vendor.name,
              vendorEmail: vendor.email,
              vendorPhone: vendor.phone,
              vendorAddress: vendor.address,
              dueDate: formData.dueDate,
              date: formData.billDate,
              notes: formData.notes,
              department: formData.department,
              category: formData.category,
              referenceNumber: formData.referenceNumber,
              purchaseOrderNumber: formData.purchaseOrderNumber,
              items: billItems.map(item => {
                const itemData = items.find(i => i.id === item.itemId);
                return {
                  itemId: item.itemId,
                  itemName: itemData?.name || '',
                  quantity: item.quantity,
                  cost: item.cost,
                  total: item.quantity * item.cost
                };
              }),
              subtotal,
              tax,
              total
            }
          : bill
      );
      data.bills = updatedBills;
      updateMockData(data);
      setBills(updatedBills);
      toast({ title: 'Bill updated successfully' });
    } else {
      // Add new bill
      const newBill: BillDetails = {
        id: Date.now().toString(),
        billNumber: `BILL-${String(bills.length + 1).padStart(3, '0')}`,
        vendorId: formData.vendorId,
        vendorName: vendor.name,
        vendorEmail: vendor.email,
        vendorPhone: vendor.phone,
        vendorAddress: vendor.address,
        date: formData.billDate,
        dueDate: formData.dueDate,
        items: billItems.map(item => {
          const itemData = items.find(i => i.id === item.itemId);
          return {
            itemId: item.itemId,
            itemName: itemData?.name || '',
            quantity: item.quantity,
            cost: item.cost,
            total: item.quantity * item.cost
          };
        }),
        subtotal,
        tax,
        total,
        status: 'pending',
        paidAmount: 0,
        notes: formData.notes,
        department: formData.department,
        category: formData.category,
        referenceNumber: formData.referenceNumber,
        purchaseOrderNumber: formData.purchaseOrderNumber,
        createdBy: 'Current User',
        paymentTerms: vendor.paymentTerms || 'Net 30'
      };
      data.bills = [...bills, newBill];
      updateMockData(data);
      setBills([...bills, newBill]);
      toast({ title: 'Bill created successfully' });
    }
    
    setIsDialogOpen(false);
    setEditingBill(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({ 
      vendorId: '', 
      dueDate: '', 
      notes: '', 
      billDate: '',
      department: 'procurement',
      category: 'materials',
      referenceNumber: '',
      purchaseOrderNumber: ''
    });
    setBillItems([]);
  };

  const handleEdit = (bill: BillDetails) => {
    setEditingBill(bill);
    setFormData({
      vendorId: bill.vendorId,
      dueDate: bill.dueDate,
      notes: bill.notes,
      billDate: bill.date || '',
      department: bill.department || 'procurement',
      category: bill.category || 'materials',
      referenceNumber: bill.referenceNumber || '',
      purchaseOrderNumber: bill.purchaseOrderNumber || ''
    });
    setBillItems(bill.items.map(item => ({
      itemId: item.itemId,
      quantity: item.quantity,
      cost: item.cost
    })));
    setIsDialogOpen(true);
  };

  const handleDelete = (billId: string) => {
    const data = getMockData();
    const updatedBills = bills.filter(bill => bill.id !== billId);
    data.bills = updatedBills;
    updateMockData(data);
    setBills(updatedBills);
    toast({ title: 'Bill deleted successfully' });
  };

  const handleViewDetails = (bill: BillDetails) => {
    setSelectedBill(bill);
    setIsDetailsDialogOpen(true);
  };

  const handleMarkAsPaid = (billId: string) => {
    markBillAsPaid(billId);
    loadData();
    toast({ title: 'Bill marked as paid successfully' });
  };

  const handleDownloadPDF = (bill: BillDetails) => {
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
    pdf.text('BILL', 20, 25);
    
    pdf.setFontSize(headerFontSize);
    pdf.text(`#${bill.billNumber}`, 150, 25);
    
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
    
    // Bill details
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Bill Details', 20, 90);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Bill Number: ${bill.billNumber}`, 20, 100);
    pdf.text(`Bill Date: ${new Date(bill.date || bill.billDate || '').toLocaleDateString()}`, 20, 105);
    pdf.text(`Due Date: ${new Date(bill.dueDate).toLocaleDateString()}`, 20, 110);
    
    // Status with color
    pdf.text(`Status: ${bill.status.toUpperCase()}`, 20, 115);
    
    // Vendor info
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Vendor:', 120, 90);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(bill.vendorName, 120, 100);
    if (bill.vendorEmail) pdf.text(bill.vendorEmail, 120, 105);
    if (bill.vendorPhone) pdf.text(bill.vendorPhone, 120, 110);
    
    // Items table
    let yPosition = 145;
    
    pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
    pdf.rect(20, yPosition - 5, 170, 8, 'F');
    
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Description', 25, yPosition);
    pdf.text('Qty', 120, yPosition);
    pdf.text('Cost', 140, yPosition);
    pdf.text('Total', 165, yPosition);
    
    yPosition += 10;
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    
    bill.items.forEach((item, index) => {
      const description = item.itemName;
      pdf.text(description, 25, yPosition);
      pdf.text(item.quantity.toString(), 120, yPosition);
      pdf.text(`AED ${item.cost.toFixed(2)}`, 140, yPosition);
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
    pdf.text(`AED ${bill.subtotal.toFixed(2)}`, 165, yPosition + 5);
    
    yPosition += 8;
    pdf.text(`Tax (10%):`, 140, yPosition + 5);
    pdf.text(`AED ${bill.tax.toFixed(2)}`, 165, yPosition + 5);
    
    // Total
    yPosition += 10;
    pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.rect(135, yPosition, 55, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('TOTAL:', 140, yPosition + 5);
    pdf.text(`AED ${bill.total.toFixed(2)}`, 165, yPosition + 5);
    
    // Footer
    const pageHeight = pdf.internal.pageSize.height;
    pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
    pdf.rect(0, pageHeight - 20, 210, 20, 'F');
    
    pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
    pdf.setFontSize(smallFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Thank you for your business!', 105, pageHeight - 15, { align: 'center' });
    
    // Save the PDF
    pdf.save(`Bill_${bill.billNumber}.pdf`);
    
    toast({
      title: "PDF downloaded",
      description: `Bill ${bill.billNumber} has been downloaded as PDF.`
    });
  };

  const handleShare = async (bill: BillDetails) => {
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
      pdf.text('BILL', 20, 25);
      
      pdf.setFontSize(headerFontSize);
      pdf.text(`#${bill.billNumber}`, 150, 25);
      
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
      
      // Bill details
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Bill Details', 20, 90);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Bill Number: ${bill.billNumber}`, 20, 100);
      pdf.text(`Bill Date: ${new Date(bill.date || bill.billDate || '').toLocaleDateString()}`, 20, 105);
      pdf.text(`Due Date: ${new Date(bill.dueDate).toLocaleDateString()}`, 20, 110);
      
      // Status with color
      pdf.text(`Status: ${bill.status.toUpperCase()}`, 20, 115);
      
      // Vendor info
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Vendor:', 120, 90);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(bill.vendorName, 120, 100);
      if (bill.vendorEmail) pdf.text(bill.vendorEmail, 120, 105);
      if (bill.vendorPhone) pdf.text(bill.vendorPhone, 120, 110);
      
      // Items table
      let yPosition = 145;
      
      pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
      pdf.rect(20, yPosition - 5, 170, 8, 'F');
      
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Description', 25, yPosition);
      pdf.text('Qty', 120, yPosition);
      pdf.text('Cost', 140, yPosition);
      pdf.text('Total', 165, yPosition);
      
      yPosition += 10;
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      
      bill.items.forEach((item, index) => {
        const description = item.itemName;
        pdf.text(description, 25, yPosition);
        pdf.text(item.quantity.toString(), 120, yPosition);
        pdf.text(`AED ${item.cost.toFixed(2)}`, 140, yPosition);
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
      pdf.text(`AED ${bill.subtotal.toFixed(2)}`, 165, yPosition + 5);
      
      yPosition += 8;
      pdf.text(`Tax (10%):`, 140, yPosition + 5);
      pdf.text(`AED ${bill.tax.toFixed(2)}`, 165, yPosition + 5);
      
      // Total
      yPosition += 10;
      pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      pdf.rect(135, yPosition, 55, 8, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('TOTAL:', 140, yPosition + 5);
      pdf.text(`AED ${bill.total.toFixed(2)}`, 165, yPosition + 5);
      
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
      const pdfFile = new File([pdfBlob], `Bill_${bill.billNumber}.pdf`, { type: 'application/pdf' });
      
      // Check if Web Share API is available and supports file sharing
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          title: `Bill ${bill.billNumber}`,
          text: `Bill ${bill.billNumber} from ${bill.vendorName} - Amount: AED ${bill.total.toLocaleString()}`,
          files: [pdfFile]
        });
        
        toast({
          title: "PDF shared successfully",
          description: `Bill ${bill.billNumber} PDF has been shared.`
        });
      } else {
        // Fallback: Download the PDF
        pdf.save(`Bill_${bill.billNumber}.pdf`);
        
        toast({
          title: "PDF downloaded",
          description: `Bill ${bill.billNumber} PDF has been downloaded. Share functionality not supported on this device.`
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

  const filteredBills = bills.filter(bill => {
    const matchesSearch = bill.billNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         bill.vendorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         bill.items.some(item => item.itemName.toLowerCase().includes(searchTerm.toLowerCase()));
    
    if (filterStatus !== 'all') {
      if (filterStatus === 'overdue') {
        const isOverdue = new Date(bill.dueDate) < new Date() && bill.status === 'pending';
        return matchesSearch && isOverdue;
      }
      return matchesSearch && bill.status === filterStatus;
    }
    return matchesSearch;
  });

  const totalBills = bills.length;
  const pendingBills = bills.filter(bill => bill.status === 'pending').length;
  const paidBills = bills.filter(bill => bill.status === 'paid').length;
  const overdueBills = bills.filter(bill => {
    return new Date(bill.dueDate) < new Date() && bill.status === 'pending';
  }).length;
  const totalAmount = bills.reduce((sum, bill) => sum + bill.total, 0);
  const pendingAmount = bills.filter(bill => bill.status === 'pending').reduce((sum, bill) => sum + bill.total, 0);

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

  const addBillItem = () => {
    if (items.length > 0) {
      setBillItems([...billItems, { itemId: items[0].id, quantity: 1, cost: items[0].cost }]);
    }
  };

  const updateBillItem = (index: number, field: 'itemId' | 'quantity' | 'cost', value: string | number) => {
    const updatedItems = [...billItems];
    if (field === 'itemId') {
      const item = items.find(i => i.id === value);
      if (item) {
        updatedItems[index] = { ...updatedItems[index], itemId: value as string, cost: item.cost };
      }
    } else {
      updatedItems[index] = { ...updatedItems[index], [field]: value };
    }
    setBillItems(updatedItems);
  };

  const removeBillItem = (index: number) => {
    setBillItems(billItems.filter((_, i) => i !== index));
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
            <h1 className="text-3xl font-bold gradient-text">Bills</h1>
            <p className="text-muted-foreground mt-1">Manage vendor bills and track payment status</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => {
                setEditingBill(null);
                resetForm();
              }} className="w-full sm:w-auto justify-center" size="sm">
                <Plus className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">New Bill</span>
                <span className="sm:hidden">Bill</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingBill ? 'Edit Bill' : 'Create New Bill'}</DialogTitle>
                <DialogDescription>
                  {editingBill ? 'Update bill information' : 'Create a new bill for vendor payment'}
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
                    <Label htmlFor="billDate">Bill Date *</Label>
                    <Input
                      id="billDate"
                      type="date"
                      value={formData.billDate}
                      onChange={(e) => setFormData({ ...formData, billDate: e.target.value })}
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
                        <SelectItem value="procurement">Procurement</SelectItem>
                        <SelectItem value="operations">Operations</SelectItem>
                        <SelectItem value="finance">Finance</SelectItem>
                        <SelectItem value="maintenance">Maintenance</SelectItem>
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
                        <SelectItem value="materials">Materials</SelectItem>
                        <SelectItem value="services">Services</SelectItem>
                        <SelectItem value="equipment">Equipment</SelectItem>
                        <SelectItem value="utilities">Utilities</SelectItem>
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
                  <div className="flex justify-between items-center mb-4">
                    <Label className="text-base font-medium">Bill Items</Label>
                    <Button type="button" variant="outline" size="sm" onClick={addBillItem}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Item
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {billItems.map((item, index) => (
                      <div key={index} className="flex gap-2 items-center">
                        <Select value={item.itemId} onValueChange={(value) => updateBillItem(index, 'itemId', value)}>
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
                          onChange={(e) => updateBillItem(index, 'quantity', parseInt(e.target.value) || 0)}
                          className="w-20"
                        />
                        <Input
                          type="number"
                          placeholder="Cost"
                          value={item.cost}
                          onChange={(e) => updateBillItem(index, 'cost', parseFloat(e.target.value) || 0)}
                          className="w-24"
                        />
                        <Button type="button" variant="outline" size="sm" onClick={() => removeBillItem(index)}>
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

                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingBill ? 'Update' : 'Create'} Bill
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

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
                    <p className="text-sm font-medium text-muted-foreground">Total Bills</p>
                    <p className="text-2xl font-bold">{totalBills}</p>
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
                    <p className="text-2xl font-bold text-orange-600">{pendingBills}</p>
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
                    <p className="text-2xl font-bold text-green-600">{paidBills}</p>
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
                    <p className="text-2xl font-bold text-red-600">{overdueBills}</p>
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
      </motion.div>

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
                placeholder="Search bills by number, vendor, or items..."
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
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('grid')}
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
        {viewMode === 'grid' ? (
          <motion.div
            key="grid"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredBills.map((bill, i) => (
              <motion.div
                key={bill.id}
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
                          {bill.billNumber}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-1 mt-1">
                          <Building2 className="w-3 h-3" />
                          {bill.vendorName}
                        </CardDescription>
                      </div>
                      <div className="flex flex-col gap-2">
                        {isOverdue(bill.dueDate, bill.status) && (
                          <Badge variant="destructive" className="text-xs">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            OVERDUE
                          </Badge>
                        )}
                        <Badge variant={getStatusColor(bill.status)} className="text-xs">
                          {getStatusIcon(bill.status)}
                          <span className="ml-1">{bill.status.toUpperCase()}</span>
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Total Amount:</span>
                        <span className="font-semibold text-blue-600">AED {bill.total.toLocaleString()}</span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Items:</span>
                        <span className="font-medium">{bill.items.length} items</span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Due Date:</span>
                        <span className={`font-medium ${isOverdue(bill.dueDate, bill.status) ? 'text-red-600' : ''}`}>
                          {new Date(bill.dueDate).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Department:</span>
                        <Badge variant="outline" className="text-xs">
                          {bill.department || 'Procurement'}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="w-3 h-3" />
                        Bill Date: {new Date(bill.date || bill.billDate || '').toLocaleDateString()}
                      </div>

                      <div className="flex space-x-2 pt-2 border-t">
                        <Button size="sm" variant="outline" onClick={() => handleViewDetails(bill)} className="flex-1">
                          <Eye className="w-4 h-4 mr-1" />
                          Details
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(bill)}>
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleShare(bill)}>
                          <Share className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleEdit(bill)}>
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
                      <th className="text-left p-4 font-medium">Bill Number</th>
                      <th className="text-left p-4 font-medium">Vendor</th>
                      <th className="text-left p-4 font-medium">Bill Date</th>
                      <th className="text-left p-4 font-medium">Due Date</th>
                      <th className="text-left p-4 font-medium">Items</th>
                      <th className="text-left p-4 font-medium">Total</th>
                      <th className="text-left p-4 font-medium">Status</th>
                      <th className="text-left p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBills.map((bill, i) => (
                      <motion.tr
                        key={bill.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="border-b hover:bg-muted/30 transition-colors"
                      >
                        <td className="p-4">
                          <div className="font-medium flex items-center gap-2">
                            <FileText className="w-4 h-4 text-blue-600" />
                            {bill.billNumber}
                          </div>
                          <div className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(bill.date || bill.billDate || '').toLocaleDateString()}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-medium">{bill.vendorName}</div>
                          <div className="text-sm text-muted-foreground">
                            {bill.department || 'Procurement'}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="text-sm">{new Date(bill.date || bill.billDate || '').toLocaleDateString()}</div>
                        </td>
                        <td className="p-4">
                          <div className={`text-sm font-medium ${isOverdue(bill.dueDate, bill.status) ? 'text-red-600' : ''}`}>
                            {new Date(bill.dueDate).toLocaleDateString()}
                          </div>
                          {isOverdue(bill.dueDate, bill.status) && (
                            <Badge variant="destructive" className="text-xs mt-1">
                              <AlertCircle className="w-3 h-3 mr-1" />
                              Overdue
                            </Badge>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="text-sm">{bill.items.length} items</div>
                        </td>
                        <td className="p-4">
                          <div className="font-semibold text-blue-600">
                            AED {bill.total.toLocaleString()}
                          </div>
                        </td>
                        <td className="p-4">
                          <Badge variant={getStatusColor(bill.status)} className="text-xs">
                            {getStatusIcon(bill.status)}
                            <span className="ml-1">{bill.status.toUpperCase()}</span>
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="flex space-x-2">
                            <Button size="sm" variant="outline" onClick={() => handleViewDetails(bill)}>
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(bill)}>
                              <Download className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleShare(bill)}>
                              <Share className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleEdit(bill)}>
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

      {/* Bill Details Dialog */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              Bill Details
            </DialogTitle>
            <DialogDescription>
              Complete bill information and item details
            </DialogDescription>
          </DialogHeader>
          
          {selectedBill && (
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Bill Information</h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Bill Number</Label>
                      <p className="font-medium">{selectedBill.billNumber}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Bill Date</Label>
                      <p className="font-medium flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {new Date(selectedBill.date || selectedBill.billDate || '').toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Due Date</Label>
                      <p className={`font-medium flex items-center gap-2 ${isOverdue(selectedBill.dueDate, selectedBill.status) ? 'text-red-600' : ''}`}>
                        <Calendar className="w-4 h-4" />
                        {new Date(selectedBill.dueDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Department</Label>
                      <p className="font-medium">
                        <Badge variant="outline">{selectedBill.department || 'Procurement'}</Badge>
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
                        <Badge variant={getStatusColor(selectedBill.status)}>
                          {getStatusIcon(selectedBill.status)}
                          <span className="ml-1">{selectedBill.status.toUpperCase()}</span>
                        </Badge>
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Category</Label>
                      <p className="font-medium">
                        <Badge variant="outline">{selectedBill.category || 'Materials'}</Badge>
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Reference Number</Label>
                      <p className="font-medium">{selectedBill.referenceNumber || 'N/A'}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Purchase Order</Label>
                      <p className="font-medium">{selectedBill.purchaseOrderNumber || 'N/A'}</p>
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
                        {selectedBill.vendorName}
                      </p>
                    </div>
                    {selectedBill.vendorEmail && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Email</Label>
                        <p className="font-medium">{selectedBill.vendorEmail}</p>
                      </div>
                    )}
                  </div>
                  <div className="space-y-3">
                    {selectedBill.vendorPhone && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Phone</Label>
                        <p className="font-medium">{selectedBill.vendorPhone}</p>
                      </div>
                    )}
                    {selectedBill.paymentTerms && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Payment Terms</Label>
                        <p className="font-medium">{selectedBill.paymentTerms}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Bill Items</h3>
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
                      {selectedBill.items.map((item, index) => (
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
                        <td className="p-3 font-semibold">AED {selectedBill.subtotal.toFixed(2)}</td>
                      </tr>
                      <tr className="border-t">
                        <td colSpan={3} className="p-3 font-semibold">Tax (10%)</td>
                        <td className="p-3 font-semibold">AED {selectedBill.tax.toFixed(2)}</td>
                      </tr>
                      <tr className="border-t bg-blue-50">
                        <td colSpan={3} className="p-3 font-bold text-blue-600">Total</td>
                        <td className="p-3 font-bold text-blue-600">AED {selectedBill.total.toFixed(2)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Notes */}
              {selectedBill.notes && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">Notes</h3>
                  <p className="text-muted-foreground bg-muted/50 p-4 rounded-lg">
                    {selectedBill.notes}
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-between space-x-2 border-t pt-6">
                <div className="flex space-x-2">
                  {selectedBill.status === 'pending' && (
                    <Button onClick={() => handleMarkAsPaid(selectedBill.id)}>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Mark as Paid
                    </Button>
                  )}
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" onClick={() => setIsDetailsDialogOpen(false)}>
                    Close
                  </Button>
                  <Button onClick={() => handleDownloadPDF(selectedBill)}>
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </Button>
                  <Button onClick={() => {
                    setIsDetailsDialogOpen(false);
                    handleEdit(selectedBill);
                  }}>
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Bill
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

export default Bills;
