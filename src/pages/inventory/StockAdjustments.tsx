import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Search, AlertTriangle, Package, Grid, Table, Eye, Filter,
  TrendingUp, TrendingDown, BarChart3, Download, Share, Calendar, MapPin, Building2,
  CheckCircle, Clock, FileText, User, AlertCircle, RefreshCw, Scale, Edit, Trash2
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { getMockData, updateMockData, Item } from '@/lib/mockData';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';

interface StockAdjustment {
  id: string;
  adjustmentNumber: string;
  type: 'increase' | 'decrease' | 'recount' | 'damage' | 'theft' | 'expiry' | 'correction';
  itemId: string;
  itemName: string;
  warehouse: string;
  previousStock: number;
  newStock: number;
  adjustmentQuantity: number;
  reason: string;
  referenceNumber?: string;
  approvedBy?: string;
  date: string;
  approvedDate?: string;
  notes?: string;
  internalNotes?: string;
  cost?: number;
  totalValue?: number;
  status: 'pending' | 'approved' | 'rejected';
  createdBy: string;
  createdAt?: string;
  updatedAt?: string;
}

const StockAdjustments = () => {
  const [stockAdjustments, setStockAdjustments] = useState<StockAdjustment[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [selectedAdjustment, setSelectedAdjustment] = useState<StockAdjustment | null>(null);
  const [editingAdjustment, setEditingAdjustment] = useState<StockAdjustment | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterWarehouse, setFilterWarehouse] = useState<string>('all');
  const [filterDateRange, setFilterDateRange] = useState<string>('all');
  const [formData, setFormData] = useState({
    type: 'correction' as 'increase' | 'decrease' | 'recount' | 'damage' | 'theft' | 'expiry' | 'correction',
    itemId: '',
    warehouse: '',
    reason: '',
    referenceNumber: '',
    notes: '',
    internalNotes: ''
  });
  const { toast } = useToast();

  const adjustmentTypes = [
    { value: 'increase', label: 'Stock Increase', icon: TrendingUp, color: 'default' as const },
    { value: 'decrease', label: 'Stock Decrease', icon: TrendingDown, color: 'destructive' as const },
    { value: 'recount', label: 'Stock Recount', icon: RefreshCw, color: 'secondary' as const },
    { value: 'damage', label: 'Damage', icon: AlertTriangle, color: 'destructive' as const },
    { value: 'theft', label: 'Theft', icon: AlertCircle, color: 'destructive' as const },
    { value: 'expiry', label: 'Expiry', icon: Clock, color: 'secondary' as const },
    { value: 'correction', label: 'Correction', icon: Scale, color: 'outline' as const }
  ];

  const adjustmentReasons = [
    'Stock Count Discrepancy', 'Damage Found', 'Theft Reported', 'Expired Items',
    'System Error', 'Data Entry Error', 'Physical Count', 'Inventory Reconciliation',
    'Quality Control', 'Return Processing', 'Supplier Error', 'Customer Return'
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const data = getMockData();
    setItems(data.items || []);
    setWarehouses(data.warehouses || []);
    
    // Generate enhanced stock adjustment data
    const adjustments: StockAdjustment[] = [];
    let adjustmentCounter = 1;
    
    // Generate sample adjustments for the last 30 days
    for (let i = 0; i < 40; i++) {
      const item = data.items?.[Math.floor(Math.random() * (data.items?.length || 1))];
      const warehouse = data.warehouses?.[Math.floor(Math.random() * (data.warehouses?.length || 1))];
      const type: 'increase' | 'decrease' | 'recount' | 'damage' | 'theft' | 'expiry' | 'correction' = ['increase', 'decrease', 'recount', 'damage', 'theft', 'expiry', 'correction'][Math.floor(Math.random() * 7)] as 'increase' | 'decrease' | 'recount' | 'damage' | 'theft' | 'expiry' | 'correction';
      const status: 'pending' | 'approved' | 'rejected' = ['pending', 'approved', 'rejected'][Math.floor(Math.random() * 3)] as 'pending' | 'approved' | 'rejected';
      
      const adjustmentDate = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
      const previousStock = Math.floor(Math.random() * 100) + 10;
      let newStock = previousStock;
      
      // Calculate new stock based on adjustment type
      if (type === 'increase') {
        newStock = previousStock + Math.floor(Math.random() * 20) + 1;
      } else if (type === 'decrease' || type === 'damage' || type === 'theft') {
        newStock = Math.max(0, previousStock - Math.floor(Math.random() * 20) - 1);
      } else {
        // recount, expiry, correction
        newStock = Math.max(0, previousStock + Math.floor(Math.random() * 21) - 10);
      }
      
      const adjustmentQuantity = newStock - previousStock;
      const cost = item?.cost || 10;
      
      adjustments.push({
        id: `ADJ${String(adjustmentCounter).padStart(5, '0')}`,
        adjustmentNumber: `ADJ-${String(adjustmentCounter).padStart(4, '0')}`,
        type,
        itemId: item?.id || '1',
        itemName: item?.name || 'Sample Item',
        warehouse: warehouse?.name || 'Main Warehouse',
        previousStock,
        newStock,
        adjustmentQuantity,
        reason: adjustmentReasons[Math.floor(Math.random() * adjustmentReasons.length)],
        referenceNumber: `REF-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
        approvedBy: status !== 'pending' ? ['Alice Brown', 'Bob Davis'][Math.floor(Math.random() * 2)] : undefined,
        date: adjustmentDate.toISOString().split('T')[0],
        approvedDate: status !== 'pending' ? new Date(adjustmentDate.getTime() + Math.random() * 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] : undefined,
        notes: 'Standard stock adjustment processed',
        internalNotes: 'Reviewed and verified by inventory team',
        cost,
        totalValue: Math.abs(adjustmentQuantity) * cost,
        status,
        createdBy: ['John Smith', 'Sarah Johnson', 'Mike Wilson'][Math.floor(Math.random() * 3)],
        createdAt: adjustmentDate.toISOString(),
        updatedAt: adjustmentDate.toISOString()
      });
      
      adjustmentCounter++;
    }
    
    setStockAdjustments(adjustments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  };

  const totalAdjustments = stockAdjustments.length;
  const pendingAdjustments = stockAdjustments.filter(a => a.status === 'pending').length;
  const approvedAdjustments = stockAdjustments.filter(a => a.status === 'approved').length;
  const rejectedAdjustments = stockAdjustments.filter(a => a.status === 'rejected').length;
  const increaseAdjustments = stockAdjustments.filter(a => a.type === 'increase').length;
  const decreaseAdjustments = stockAdjustments.filter(a => a.type === 'decrease').length;
  const totalValue = stockAdjustments.reduce((sum, a) => sum + (a.totalValue || 0), 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = getMockData();
    const item = items.find(i => i.id === formData.itemId);
    
    if (!item) return;

    const previousStock = Math.floor(Math.random() * 100) + 10;
    let newStock = previousStock;
    
    // Calculate new stock based on adjustment type
    if (formData.type === 'increase') {
      newStock = previousStock + Math.floor(Math.random() * 20) + 1;
    } else if (formData.type === 'decrease' || formData.type === 'damage' || formData.type === 'theft') {
      newStock = Math.max(0, previousStock - Math.floor(Math.random() * 20) - 1);
    } else {
      // recount, expiry, correction
      newStock = Math.max(0, previousStock + Math.floor(Math.random() * 21) - 10);
    }
    
    const adjustmentQuantity = newStock - previousStock;
    const cost = item.cost;
    const totalValue = Math.abs(adjustmentQuantity) * cost;
    
    const newAdjustment: StockAdjustment = {
      id: Date.now().toString(),
      adjustmentNumber: `ADJ-${String(stockAdjustments.length + 1).padStart(4, '0')}`,
      type: formData.type,
      itemId: formData.itemId,
      itemName: item.name,
      warehouse: formData.warehouse,
      previousStock,
      newStock,
      adjustmentQuantity,
      reason: formData.reason,
      referenceNumber: formData.referenceNumber,
      date: new Date().toISOString().split('T')[0],
      notes: formData.notes,
      internalNotes: formData.internalNotes,
      cost,
      totalValue,
      status: 'pending',
      createdBy: 'Current User',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    data.stockAdjustments = [...stockAdjustments, newAdjustment];
    updateMockData(data);
    setStockAdjustments([...stockAdjustments, newAdjustment]);
    toast({ title: 'Stock adjustment created successfully' });
    
    setIsDialogOpen(false);
    setEditingAdjustment(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      type: 'correction',
      itemId: '',
      warehouse: '',
      reason: '',
      referenceNumber: '',
      notes: '',
      internalNotes: ''
    });
  };

  const handleEdit = (adjustment: StockAdjustment) => {
    setEditingAdjustment(adjustment);
    setFormData({
      type: adjustment.type,
      itemId: adjustment.itemId,
      warehouse: adjustment.warehouse,
      reason: adjustment.reason,
      referenceNumber: adjustment.referenceNumber || '',
      notes: adjustment.notes || '',
      internalNotes: adjustment.internalNotes || ''
    });
    setIsDialogOpen(true);
  };

  const handleViewDetails = (adjustment: StockAdjustment) => {
    setSelectedAdjustment(adjustment);
    setIsDetailsDialogOpen(true);
  };

  const handleApprove = (adjustmentId: string) => {
    const data = getMockData();
    const updatedAdjustments = stockAdjustments.map(adjustment => 
      adjustment.id === adjustmentId 
        ? { 
            ...adjustment,
            status: 'approved' as 'pending' | 'approved' | 'rejected',
            approvedBy: 'Current User',
            approvedDate: new Date().toISOString().split('T')[0],
            updatedAt: new Date().toISOString()
          }
        : adjustment
    );
    data.stockAdjustments = updatedAdjustments;
    updateMockData(data);
    setStockAdjustments(updatedAdjustments);
    toast({ title: 'Stock adjustment approved successfully' });
  };

  const handleReject = (adjustmentId: string) => {
    const data = getMockData();
    const updatedAdjustments = stockAdjustments.map(adjustment => 
      adjustment.id === adjustmentId 
        ? { 
            ...adjustment,
            status: 'rejected' as 'pending' | 'approved' | 'rejected',
            updatedAt: new Date().toISOString()
          }
        : adjustment
    );
    data.stockAdjustments = updatedAdjustments;
    updateMockData(data);
    setStockAdjustments(updatedAdjustments);
    toast({ title: 'Stock adjustment rejected successfully' });
  };

  const handleDelete = (adjustmentId: string) => {
    const data = getMockData();
    const updatedAdjustments = stockAdjustments.filter(adjustment => adjustment.id !== adjustmentId);
    data.stockAdjustments = updatedAdjustments;
    updateMockData(data);
    setStockAdjustments(updatedAdjustments);
    toast({ title: 'Stock adjustment deleted successfully' });
  };

  const handleDownloadPDF = (adjustment: StockAdjustment) => {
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
    pdf.text('STOCK ADJUSTMENT', 20, 25);
    
    pdf.setFontSize(headerFontSize);
    pdf.text(`#${adjustment.adjustmentNumber}`, 150, 25);
    
    // Reset text color
    pdf.setTextColor(0, 0, 0);
    
    // Adjustment details
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Adjustment Details', 20, 55);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Adjustment Number: ${adjustment.adjustmentNumber}`, 20, 65);
    pdf.text(`Type: ${adjustment.type.toUpperCase()}`, 20, 70);
    pdf.text(`Status: ${adjustment.status.toUpperCase()}`, 20, 75);
    pdf.text(`Date: ${new Date(adjustment.date).toLocaleDateString()}`, 20, 80);
    
    // Item information
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Item Information', 20, 95);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Item: ${adjustment.itemName}`, 20, 105);
    pdf.text(`Warehouse: ${adjustment.warehouse}`, 20, 110);
    
    // Stock information
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Stock Information', 120, 55);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Previous Stock: ${adjustment.previousStock} units`, 120, 65);
    pdf.text(`New Stock: ${adjustment.newStock} units`, 120, 70);
    pdf.text(`Adjustment: ${adjustment.adjustmentQuantity > 0 ? '+' : ''}${adjustment.adjustmentQuantity} units`, 120, 75);
    
    // Additional information
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Additional Information', 20, 125);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Reason: ${adjustment.reason}`, 20, 135);
    pdf.text(`Reference: ${adjustment.referenceNumber || 'N/A'}`, 20, 140);
    pdf.text(`Created By: ${adjustment.createdBy}`, 20, 145);
    
    if (adjustment.approvedBy) {
      pdf.text(`Approved By: ${adjustment.approvedBy}`, 20, 150);
    }
    
    // Value information
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Value Information', 20, 165);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Unit Cost: AED ${adjustment.cost?.toFixed(2) || '0.00'}`, 20, 175);
    pdf.text(`Total Value: AED ${adjustment.totalValue?.toFixed(2) || '0.00'}`, 20, 180);
    
    // Notes
    if (adjustment.notes) {
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Notes', 20, 195);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      const lines = pdf.splitTextToSize(adjustment.notes, 170);
      pdf.text(lines, 20, 205);
    }
    
    // Footer
    const pageHeight = pdf.internal.pageSize.height;
    pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
    pdf.rect(0, pageHeight - 20, 210, 20, 'F');
    
    pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
    pdf.setFontSize(smallFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Generated on ${new Date().toLocaleDateString()}`, 20, pageHeight - 15);
    pdf.text('SAQR BLOOM STOCK ADJUSTMENT SYSTEM', 105, pageHeight - 15, { align: 'center' });
    
    // Save the PDF
    pdf.save(`StockAdjustment_${adjustment.adjustmentNumber}.pdf`);
    
    toast({
      title: "PDF downloaded",
      description: `Stock adjustment ${adjustment.adjustmentNumber} has been downloaded as PDF.`
    });
  };

  const handleShare = async (adjustment: StockAdjustment) => {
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
      pdf.text('STOCK ADJUSTMENT', 20, 25);
      
      pdf.setFontSize(headerFontSize);
      pdf.text(`#${adjustment.adjustmentNumber}`, 150, 25);
      
      // Reset text color
      pdf.setTextColor(0, 0, 0);
      
      // Adjustment details
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Adjustment Details', 20, 55);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Adjustment Number: ${adjustment.adjustmentNumber}`, 20, 65);
      pdf.text(`Type: ${adjustment.type.toUpperCase()}`, 20, 70);
      pdf.text(`Status: ${adjustment.status.toUpperCase()}`, 20, 75);
      pdf.text(`Date: ${new Date(adjustment.date).toLocaleDateString()}`, 20, 80);
      
      // Item information
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Item Information', 20, 95);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Item: ${adjustment.itemName}`, 20, 105);
      pdf.text(`Warehouse: ${adjustment.warehouse}`, 20, 110);
      
      // Stock information
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Stock Information', 120, 55);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Previous Stock: ${adjustment.previousStock} units`, 120, 65);
      pdf.text(`New Stock: ${adjustment.newStock} units`, 120, 70);
      pdf.text(`Adjustment: ${adjustment.adjustmentQuantity > 0 ? '+' : ''}${adjustment.adjustmentQuantity} units`, 120, 75);
      
      // Additional information
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Additional Information', 20, 125);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Reason: ${adjustment.reason}`, 20, 135);
      pdf.text(`Reference: ${adjustment.referenceNumber || 'N/A'}`, 20, 140);
      pdf.text(`Created By: ${adjustment.createdBy}`, 20, 145);
      
      if (adjustment.approvedBy) {
        pdf.text(`Approved By: ${adjustment.approvedBy}`, 20, 150);
      }
      
      // Value information
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Value Information', 20, 165);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Unit Cost: AED ${adjustment.cost?.toFixed(2) || '0.00'}`, 20, 175);
      pdf.text(`Total Value: AED ${adjustment.totalValue?.toFixed(2) || '0.00'}`, 20, 180);
      
      // Footer
      const pageHeight = pdf.internal.pageSize.height;
      pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
      pdf.rect(0, pageHeight - 20, 210, 20, 'F');
      
      pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
      pdf.setFontSize(smallFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Generated on ${new Date().toLocaleDateString()}`, 20, pageHeight - 15);
      pdf.text('SAQR BLOOM STOCK ADJUSTMENT SYSTEM', 105, pageHeight - 15, { align: 'center' });
      pdf.text('Page 1 of 1', 105, pageHeight - 10, { align: 'center' });
      
      // Convert PDF to blob
      const pdfBlob = pdf.output('blob');
      const pdfFile = new File([pdfBlob], `StockAdjustment_${adjustment.adjustmentNumber}.pdf`, { type: 'application/pdf' });
      
      // Check if Web Share API is available and supports file sharing
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          title: `Stock Adjustment ${adjustment.adjustmentNumber}`,
          text: `Stock Adjustment ${adjustment.adjustmentNumber} - ${adjustment.itemName} - ${adjustment.adjustmentQuantity > 0 ? '+' : ''}${adjustment.adjustmentQuantity} units`,
          files: [pdfFile]
        });
        
        toast({
          title: "PDF shared successfully",
          description: `Stock adjustment ${adjustment.adjustmentNumber} PDF has been shared.`
        });
      } else {
        // Fallback: Download the PDF
        pdf.save(`StockAdjustment_${adjustment.adjustmentNumber}.pdf`);
        
        toast({
          title: "PDF downloaded",
          description: `Stock adjustment ${adjustment.adjustmentNumber} PDF has been downloaded. Share functionality not supported on this device.`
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

  const filteredAdjustments = stockAdjustments.filter(adjustment => {
    const matchesSearch = adjustment.adjustmentNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         adjustment.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         adjustment.referenceNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'all' || adjustment.type === filterType;
    const matchesStatus = filterStatus === 'all' || adjustment.status === filterStatus;
    const matchesWarehouse = filterWarehouse === 'all' || adjustment.warehouse === filterWarehouse;
    
    let matchesDateRange = true;
    if (filterDateRange !== 'all') {
      const adjustmentDate = new Date(adjustment.date);
      const now = new Date();
      
      switch (filterDateRange) {
        case 'today':
          matchesDateRange = adjustmentDate.toDateString() === now.toDateString();
          break;
        case 'week':
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          matchesDateRange = adjustmentDate >= weekAgo;
          break;
        case 'month':
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          matchesDateRange = adjustmentDate >= monthAgo;
          break;
      }
    }
    
    return matchesSearch && matchesType && matchesStatus && matchesWarehouse && matchesDateRange;
  });

  const getAdjustmentTypeInfo = (type: string) => {
    const typeInfo = adjustmentTypes.find(t => t.value === type);
    return typeInfo || adjustmentTypes[0];
  };

  const getStatusColor = (status: string): "default" | "destructive" | "secondary" | "outline" => {
    switch (status) {
      case 'pending': return 'secondary';
      case 'approved': return 'default';
      case 'rejected': return 'destructive';
      default: return 'secondary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'approved': return <CheckCircle className="w-4 h-4" />;
      case 'rejected': return <AlertCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getAdjustmentColor = (quantity: number) => {
    if (quantity > 0) return 'text-green-600';
    if (quantity < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold gradient-text">Stock Adjustments</h1>
            <p className="text-muted-foreground mt-1">Manage stock adjustments and corrections</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => {
                setEditingAdjustment(null);
                resetForm();
              }}>
                <Plus className="w-4 h-4 mr-2" />
                New Adjustment
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingAdjustment ? 'Edit Stock Adjustment' : 'Create New Stock Adjustment'}</DialogTitle>
                <DialogDescription>
                  {editingAdjustment ? 'Update stock adjustment information' : 'Create a new stock adjustment for inventory correction'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="type">Adjustment Type *</Label>
                    <Select value={formData.type} onValueChange={(value: any) => setFormData({ ...formData, type: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {adjustmentTypes.map(type => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="itemId">Item *</Label>
                    <Select value={formData.itemId} onValueChange={(value) => setFormData({ ...formData, itemId: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select item" />
                      </SelectTrigger>
                      <SelectContent>
                        {items.map(item => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="warehouse">Warehouse *</Label>
                    <Select value={formData.warehouse} onValueChange={(value) => setFormData({ ...formData, warehouse: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select warehouse" />
                      </SelectTrigger>
                      <SelectContent>
                        {warehouses.map(warehouse => (
                          <SelectItem key={warehouse.id} value={warehouse.name}>
                            {warehouse.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="reason">Reason *</Label>
                    <Select value={formData.reason} onValueChange={(value) => setFormData({ ...formData, reason: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select reason" />
                      </SelectTrigger>
                      <SelectContent>
                        {adjustmentReasons.map(reason => (
                          <SelectItem key={reason} value={reason}>
                            {reason}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="referenceNumber">Reference Number</Label>
                  <Input
                    id="referenceNumber"
                    value={formData.referenceNumber}
                    onChange={(e) => setFormData({ ...formData, referenceNumber: e.target.value })}
                    placeholder="REF-001, INV-002, etc."
                  />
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
                    {editingAdjustment ? 'Update' : 'Create'} Adjustment
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-7 gap-6 mt-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <Scale className="h-8 w-8 text-blue-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Total Adjustments</p>
                    <p className="text-2xl font-bold">{totalAdjustments}</p>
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
                    <p className="text-2xl font-bold text-orange-600">{pendingAdjustments}</p>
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
                    <p className="text-2xl font-bold text-green-600">{approvedAdjustments}</p>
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
                    <p className="text-sm font-medium text-muted-foreground">Rejected</p>
                    <p className="text-2xl font-bold text-red-600">{rejectedAdjustments}</p>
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
                  <TrendingUp className="h-8 w-8 text-green-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Increases</p>
                    <p className="text-2xl font-bold text-green-600">{increaseAdjustments}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <TrendingDown className="h-8 w-8 text-red-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Decreases</p>
                    <p className="text-2xl font-bold text-red-600">{decreaseAdjustments}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <BarChart3 className="h-8 w-8 text-indigo-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Total Value</p>
                    <p className="text-2xl font-bold text-indigo-600">AED {totalValue.toLocaleString()}</p>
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
                placeholder="Search adjustments by number, item, or reference..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={filterType} onValueChange={(value) => setFilterType(value)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {adjustmentTypes.map(type => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filterStatus} onValueChange={(value) => setFilterStatus(value)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterWarehouse} onValueChange={(value) => setFilterWarehouse(value)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Warehouses</SelectItem>
                {warehouses.map(warehouse => (
                  <SelectItem key={warehouse.id} value={warehouse.name}>
                    {warehouse.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filterDateRange} onValueChange={(value) => setFilterDateRange(value)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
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
            {filteredAdjustments.map((adjustment, i) => {
              const typeInfo = getAdjustmentTypeInfo(adjustment.type);
              const TypeIcon = typeInfo.icon;
              
              return (
                <motion.div
                  key={adjustment.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <CardTitle className="text-lg flex items-center gap-2">
                            <TypeIcon className="w-5 h-5 text-blue-600" />
                            {adjustment.adjustmentNumber}
                          </CardTitle>
                          <CardDescription className="flex items-center gap-1 mt-1">
                            <Package className="w-3 h-3" />
                            {adjustment.itemName}
                          </CardDescription>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Badge variant={typeInfo.color} className="text-xs">
                            <TypeIcon className="w-3 h-3 mr-1" />
                            {typeInfo.label}
                          </Badge>
                          <Badge variant={getStatusColor(adjustment.status)} className="text-xs">
                            {getStatusIcon(adjustment.status)}
                            <span className="ml-1">{adjustment.status.toUpperCase()}</span>
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Adjustment:</span>
                          <span className={`font-semibold ${getAdjustmentColor(adjustment.adjustmentQuantity)}`}>
                            {adjustment.adjustmentQuantity > 0 ? '+' : ''}{adjustment.adjustmentQuantity} units
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Stock Change:</span>
                          <span className="font-medium">
                            {adjustment.previousStock} → {adjustment.newStock}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Value:</span>
                          <span className="font-semibold text-blue-600">AED {adjustment.totalValue?.toLocaleString()}</span>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Warehouse:</span>
                          <Badge variant="outline" className="text-xs">
                            {adjustment.warehouse}
                          </Badge>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Date:</span>
                          <span className="font-medium">{new Date(adjustment.date).toLocaleDateString()}</span>
                        </div>

                        <div className="flex space-x-2 pt-2 border-t">
                          <Button size="sm" variant="outline" onClick={() => handleViewDetails(adjustment)} className="flex-1">
                            <Eye className="w-4 h-4 mr-1" />
                            Details
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(adjustment)}>
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleShare(adjustment)}>
                            <Share className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleEdit(adjustment)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleDelete(adjustment.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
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
                      <th className="text-left p-4 font-medium">Adjustment #</th>
                      <th className="text-left p-4 font-medium">Type</th>
                      <th className="text-left p-4 font-medium">Item</th>
                      <th className="text-left p-4 font-medium">Adjustment</th>
                      <th className="text-left p-4 font-medium">Stock Change</th>
                      <th className="text-left p-4 font-medium">Value</th>
                      <th className="text-left p-4 font-medium">Warehouse</th>
                      <th className="text-left p-4 font-medium">Date</th>
                      <th className="text-left p-4 font-medium">Status</th>
                      <th className="text-left p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAdjustments.map((adjustment, i) => {
                      const typeInfo = getAdjustmentTypeInfo(adjustment.type);
                      const TypeIcon = typeInfo.icon;
                      
                      return (
                        <motion.tr
                          key={adjustment.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="border-b hover:bg-muted/30 transition-colors"
                        >
                          <td className="p-4">
                            <div className="font-medium flex items-center gap-2">
                              <TypeIcon className="w-4 h-4 text-blue-600" />
                              {adjustment.adjustmentNumber}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              Ref: {adjustment.referenceNumber || 'N/A'}
                            </div>
                          </td>
                          <td className="p-4">
                            <Badge variant={typeInfo.color} className="text-xs">
                              <TypeIcon className="w-3 h-3 mr-1" />
                              {typeInfo.label}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <div className="font-medium">{adjustment.itemName}</div>
                          </td>
                          <td className="p-4">
                            <div className={`font-semibold ${getAdjustmentColor(adjustment.adjustmentQuantity)}`}>
                              {adjustment.adjustmentQuantity > 0 ? '+' : ''}{adjustment.adjustmentQuantity} units
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="text-sm">
                              {adjustment.previousStock} → {adjustment.newStock}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="font-semibold text-blue-600">
                              AED {adjustment.totalValue?.toLocaleString()}
                            </div>
                          </td>
                          <td className="p-4">
                            <Badge variant="outline" className="text-xs">
                              {adjustment.warehouse}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <div className="text-sm">{new Date(adjustment.date).toLocaleDateString()}</div>
                          </td>
                          <td className="p-4">
                            <Badge variant={getStatusColor(adjustment.status)} className="text-xs">
                              {getStatusIcon(adjustment.status)}
                              <span className="ml-1">{adjustment.status.toUpperCase()}</span>
                            </Badge>
                          </td>
                          <td className="p-4">
                            <div className="flex space-x-2">
                              <Button size="sm" variant="outline" onClick={() => handleViewDetails(adjustment)}>
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(adjustment)}>
                                <Download className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleShare(adjustment)}>
                                <Share className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleEdit(adjustment)}>
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="destructive" onClick={() => handleDelete(adjustment.id)}>
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Adjustment Details Dialog */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Scale className="w-5 h-5 text-blue-600" />
              Stock Adjustment Details
            </DialogTitle>
            <DialogDescription>
              Complete stock adjustment information and approval details
            </DialogDescription>
          </DialogHeader>
          
          {selectedAdjustment && (
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Adjustment Information</h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Adjustment Number</Label>
                      <p className="font-medium">{selectedAdjustment.adjustmentNumber}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Type</Label>
                      <p className="font-medium">
                        {(() => {
                          const typeInfo = getAdjustmentTypeInfo(selectedAdjustment.type);
                          const TypeIcon = typeInfo.icon;
                          return (
                            <Badge variant={typeInfo.color}>
                              <TypeIcon className="w-3 h-3 mr-1" />
                              {typeInfo.label}
                            </Badge>
                          );
                        })()}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Status</Label>
                      <p className="font-medium">
                        <Badge variant={getStatusColor(selectedAdjustment.status)}>
                          {getStatusIcon(selectedAdjustment.status)}
                          <span className="ml-1">{selectedAdjustment.status.toUpperCase()}</span>
                        </Badge>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Dates & Reference</h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Adjustment Date</Label>
                      <p className="font-medium flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {new Date(selectedAdjustment.date).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Reference Number</Label>
                      <p className="font-medium">{selectedAdjustment.referenceNumber || 'N/A'}</p>
                    </div>
                    {selectedAdjustment.approvedDate && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Approved Date</Label>
                        <p className="font-medium">{new Date(selectedAdjustment.approvedDate).toLocaleDateString()}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Stock Information */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Stock Information</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                      <span className="text-sm">Item Name:</span>
                      <span className="font-semibold">{selectedAdjustment.itemName}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                      <span className="text-sm">Warehouse:</span>
                      <span className="font-semibold">{selectedAdjustment.warehouse}</span>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                      <span className="text-sm">Previous Stock:</span>
                      <span className="font-semibold">{selectedAdjustment.previousStock} units</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                      <span className="text-sm">New Stock:</span>
                      <span className="font-semibold">{selectedAdjustment.newStock} units</span>
                    </div>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
                    <span className="text-sm font-medium">Adjustment Quantity:</span>
                    <span className={`font-bold text-lg ${getAdjustmentColor(selectedAdjustment.adjustmentQuantity)}`}>
                      {selectedAdjustment.adjustmentQuantity > 0 ? '+' : ''}{selectedAdjustment.adjustmentQuantity} units
                    </span>
                  </div>
                </div>
              </div>

              {/* Value Information */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Value Information</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                      <span className="text-sm">Unit Cost:</span>
                      <span className="font-semibold">AED {selectedAdjustment.cost?.toFixed(2) || '0.00'}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                      <span className="text-sm font-medium">Total Value:</span>
                      <span className="font-bold text-blue-600">AED {selectedAdjustment.totalValue?.toFixed(2) || '0.00'}</span>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Reason</Label>
                      <p className="font-medium">
                        <Badge variant="outline">{selectedAdjustment.reason}</Badge>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* People Information */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">People Information</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Created By</Label>
                      <p className="font-medium flex items-center gap-2">
                        <User className="w-4 h-4" />
                        {selectedAdjustment.createdBy}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {selectedAdjustment.approvedBy && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Approved By</Label>
                        <p className="font-medium">{selectedAdjustment.approvedBy}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Notes */}
              {selectedAdjustment.notes && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">Notes</h3>
                  <p className="text-muted-foreground bg-muted/50 p-4 rounded-lg">
                    {selectedAdjustment.notes}
                  </p>
                </div>
              )}

              {/* Internal Notes */}
              {selectedAdjustment.internalNotes && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">Internal Notes</h3>
                  <p className="text-muted-foreground bg-muted/50 p-4 rounded-lg">
                    {selectedAdjustment.internalNotes}
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-between space-x-2 border-t pt-6">
                <div className="flex space-x-2">
                  {selectedAdjustment.status === 'pending' && (
                    <>
                      <Button onClick={() => {
                        setIsDetailsDialogOpen(false);
                        handleApprove(selectedAdjustment.id);
                      }}>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Approve
                      </Button>
                      <Button variant="destructive" onClick={() => {
                        setIsDetailsDialogOpen(false);
                        handleReject(selectedAdjustment.id);
                      }}>
                        <AlertCircle className="w-4 h-4 mr-2" />
                        Reject
                      </Button>
                    </>
                  )}
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" onClick={() => setIsDetailsDialogOpen(false)}>
                    Close
                  </Button>
                  <Button onClick={() => handleDownloadPDF(selectedAdjustment)}>
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </Button>
                  <Button onClick={() => {
                    setIsDetailsDialogOpen(false);
                    handleEdit(selectedAdjustment);
                  }}>
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Adjustment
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

export default StockAdjustments;
