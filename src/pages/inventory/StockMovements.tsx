import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Search, ArrowUpDown, Package, ArrowUp, ArrowDown, Grid, Table, Eye, Filter,
  TrendingUp, TrendingDown, BarChart3, Download, Share, Calendar, MapPin, Building2,
  AlertTriangle, CheckCircle, Clock, RefreshCw, Truck, FileText, User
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

interface StockMovement {
  id: string;
  movementNumber: string;
  type: 'in' | 'out' | 'transfer' | 'adjustment';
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
  status?: 'pending' | 'completed' | 'cancelled';
  approvedBy?: string;
  approvedDate?: string;
  cost?: number;
  totalValue?: number;
  batchNumber?: string;
  expiryDate?: string;
  createdAt?: string;
  updatedAt?: string;
}

const StockMovements = () => {
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [selectedMovement, setSelectedMovement] = useState<StockMovement | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterWarehouse, setFilterWarehouse] = useState<string>('all');
  const [filterDateRange, setFilterDateRange] = useState<string>('all');
  const [formData, setFormData] = useState({
    type: 'in' as 'in' | 'out' | 'transfer' | 'adjustment',
    itemId: '',
    quantity: '',
    fromWarehouse: '',
    toWarehouse: '',
    reason: '',
    reference: '',
    notes: '',
    batchNumber: '',
    expiryDate: '',
    cost: ''
  });
  const { toast } = useToast();

  const movementTypes = [
    { value: 'in', label: 'Stock In', icon: ArrowDown, color: 'default' as const },
    { value: 'out', label: 'Stock Out', icon: ArrowUp, color: 'destructive' as const },
    { value: 'transfer', label: 'Transfer', icon: RefreshCw, color: 'secondary' as const },
    { value: 'adjustment', label: 'Adjustment', icon: AlertTriangle, color: 'outline' as const }
  ];

  const movementReasons = [
    'Purchase Order', 'Sales Order', 'Return', 'Damage', 'Theft', 'Loss',
    'Stock Count', 'Transfer', 'Adjustment', 'Expiry', 'Recall', 'Promotion'
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const data = getMockData();
    setItems(data.items || []);
    setWarehouses(data.warehouses || []);
    
    // Generate enhanced stock movement data
    const movements: StockMovement[] = [];
    let movementCounter = 1;
    
    // Generate sample movements for the last 30 days
    for (let i = 0; i < 50; i++) {
      const item = data.items?.[Math.floor(Math.random() * (data.items?.length || 1))];
      const warehouse = data.warehouses?.[Math.floor(Math.random() * (data.warehouses?.length || 1))];
      const type: 'in' | 'out' | 'transfer' | 'adjustment' = ['in', 'out', 'transfer', 'adjustment'][Math.floor(Math.random() * 4)] as 'in' | 'out' | 'transfer' | 'adjustment';
      const status: 'pending' | 'completed' | 'cancelled' = ['pending', 'completed', 'cancelled'][Math.floor(Math.random() * 3)] as 'pending' | 'completed' | 'cancelled';
      
      const movementDate = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
      const quantity = Math.floor(Math.random() * 100) + 1;
      const cost = item?.cost || 10;
      
      movements.push({
        id: `MOV${String(movementCounter).padStart(5, '0')}`,
        movementNumber: `MOV-${String(movementCounter).padStart(4, '0')}`,
        type,
        itemId: item?.id || '1',
        itemName: item?.name || 'Sample Item',
        quantity: type === 'out' ? -quantity : quantity,
        fromWarehouse: type === 'transfer' ? warehouse?.name : undefined,
        toWarehouse: type === 'transfer' ? data.warehouses?.[Math.floor(Math.random() * (data.warehouses?.length || 1))]?.name : warehouse?.name,
        reason: movementReasons[Math.floor(Math.random() * movementReasons.length)],
        date: movementDate.toISOString().split('T')[0],
        reference: `REF-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
        notes: 'Standard stock movement processed',
        createdBy: ['John Smith', 'Sarah Johnson', 'Mike Wilson'][Math.floor(Math.random() * 3)],
        status,
        approvedBy: status === 'completed' ? ['Alice Brown', 'Bob Davis'][Math.floor(Math.random() * 2)] : undefined,
        approvedDate: status === 'completed' ? new Date(movementDate.getTime() + Math.random() * 24 * 60 * 60 * 1000).toISOString().split('T')[0] : undefined,
        cost,
        totalValue: Math.abs(quantity) * cost,
        batchNumber: `BATCH-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
        expiryDate: new Date(Date.now() + Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        createdAt: movementDate.toISOString(),
        updatedAt: movementDate.toISOString()
      });
      
      movementCounter++;
    }
    
    setStockMovements(movements.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  };

  const totalMovements = stockMovements.length;
  const inMovements = stockMovements.filter(m => m.type === 'in').length;
  const outMovements = stockMovements.filter(m => m.type === 'out').length;
  const transferMovements = stockMovements.filter(m => m.type === 'transfer').length;
  const adjustmentMovements = stockMovements.filter(m => m.type === 'adjustment').length;
  const totalValue = stockMovements.reduce((sum, m) => sum + (m.totalValue || 0), 0);
  const pendingMovements = stockMovements.filter(m => m.status === 'pending').length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = getMockData();
    const item = items.find(i => i.id === formData.itemId);
    
    if (!item) return;

    const quantity = parseInt(formData.quantity);
    const cost = parseFloat(formData.cost) || item.cost;
    const totalValue = Math.abs(quantity) * cost;
    
    const newMovement: StockMovement = {
      id: Date.now().toString(),
      movementNumber: `MOV-${String(stockMovements.length + 1).padStart(4, '0')}`,
      type: formData.type,
      itemId: formData.itemId,
      itemName: item.name,
      quantity: formData.type === 'out' ? -quantity : quantity,
      fromWarehouse: formData.type === 'transfer' ? formData.fromWarehouse : undefined,
      toWarehouse: formData.type === 'transfer' ? formData.toWarehouse : warehouses[0]?.name,
      reason: formData.reason,
      date: new Date().toISOString().split('T')[0],
      reference: formData.reference || `REF-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
      notes: formData.notes,
      createdBy: 'Current User',
      status: 'pending',
      cost,
      totalValue,
      batchNumber: formData.batchNumber,
      expiryDate: formData.expiryDate,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    data.stockMovements = [...stockMovements, newMovement];
    updateMockData(data);
    setStockMovements([...stockMovements, newMovement]);
    toast({ title: 'Stock movement created successfully' });
    
    setIsDialogOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      type: 'in',
      itemId: '',
      quantity: '',
      fromWarehouse: '',
      toWarehouse: '',
      reason: '',
      reference: '',
      notes: '',
      batchNumber: '',
      expiryDate: '',
      cost: ''
    });
  };

  const handleViewDetails = (movement: StockMovement) => {
    setSelectedMovement(movement);
    setIsDetailsDialogOpen(true);
  };

  const handleApprove = (movementId: string) => {
    const data = getMockData();
    const updatedMovements = stockMovements.map(movement => 
      movement.id === movementId 
        ? { 
            ...movement,
            status: 'completed' as 'pending' | 'completed' | 'cancelled',
            approvedBy: 'Current User',
            approvedDate: new Date().toISOString().split('T')[0],
            updatedAt: new Date().toISOString()
          }
        : movement
    );
    data.stockMovements = updatedMovements;
    updateMockData(data);
    setStockMovements(updatedMovements);
    toast({ title: 'Stock movement approved successfully' });
  };

  const handleCancel = (movementId: string) => {
    const data = getMockData();
    const updatedMovements = stockMovements.map(movement => 
      movement.id === movementId 
        ? { 
            ...movement,
            status: 'cancelled' as 'pending' | 'completed' | 'cancelled',
            updatedAt: new Date().toISOString()
          }
        : movement
    );
    data.stockMovements = updatedMovements;
    updateMockData(data);
    setStockMovements(updatedMovements);
    toast({ title: 'Stock movement cancelled successfully' });
  };

  const handleDownloadPDF = (movement: StockMovement) => {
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
    pdf.text('STOCK MOVEMENT', 20, 25);
    
    pdf.setFontSize(headerFontSize);
    pdf.text(`#${movement.movementNumber}`, 150, 25);
    
    // Reset text color
    pdf.setTextColor(0, 0, 0);
    
    // Movement details
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Movement Details', 20, 55);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Movement Number: ${movement.movementNumber}`, 20, 65);
    pdf.text(`Type: ${movement.type.toUpperCase()}`, 20, 70);
    pdf.text(`Date: ${new Date(movement.date).toLocaleDateString()}`, 20, 75);
    pdf.text(`Status: ${movement.status?.toUpperCase() || 'PENDING'}`, 20, 80);
    
    // Item information
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Item Information', 20, 95);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Item: ${movement.itemName}`, 20, 105);
    pdf.text(`Quantity: ${Math.abs(movement.quantity)} units`, 20, 110);
    pdf.text(`Unit Cost: AED ${movement.cost?.toFixed(2) || '0.00'}`, 20, 115);
    pdf.text(`Total Value: AED ${movement.totalValue?.toFixed(2) || '0.00'}`, 20, 120);
    
    // Warehouse information
    if (movement.fromWarehouse || movement.toWarehouse) {
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Warehouse Information', 120, 55);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      if (movement.fromWarehouse) {
        pdf.text(`From: ${movement.fromWarehouse}`, 120, 65);
      }
      if (movement.toWarehouse) {
        pdf.text(`To: ${movement.toWarehouse}`, 120, 70);
      }
    }
    
    // Additional information
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Additional Information', 20, 135);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Reason: ${movement.reason}`, 20, 145);
    pdf.text(`Reference: ${movement.reference}`, 20, 150);
    pdf.text(`Created By: ${movement.createdBy}`, 20, 155);
    
    if (movement.batchNumber) {
      pdf.text(`Batch Number: ${movement.batchNumber}`, 20, 160);
    }
    
    if (movement.expiryDate) {
      pdf.text(`Expiry Date: ${movement.expiryDate}`, 20, 165);
    }
    
    // Notes
    if (movement.notes) {
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Notes', 20, 180);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      const lines = pdf.splitTextToSize(movement.notes, 170);
      pdf.text(lines, 20, 190);
    }
    
    // Footer
    const pageHeight = pdf.internal.pageSize.height;
    pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
    pdf.rect(0, pageHeight - 20, 210, 20, 'F');
    
    pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
    pdf.setFontSize(smallFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Generated on ${new Date().toLocaleDateString()}`, 20, pageHeight - 15);
    pdf.text('SAQR BLOOM STOCK MOVEMENT SYSTEM', 105, pageHeight - 15, { align: 'center' });
    
    // Save the PDF
    pdf.save(`StockMovement_${movement.movementNumber}.pdf`);
    
    toast({
      title: "PDF downloaded",
      description: `Stock movement ${movement.movementNumber} has been downloaded as PDF.`
    });
  };

  const handleShare = async (movement: StockMovement) => {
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
      pdf.text('STOCK MOVEMENT', 20, 25);
      
      pdf.setFontSize(headerFontSize);
      pdf.text(`#${movement.movementNumber}`, 150, 25);
      
      // Reset text color
      pdf.setTextColor(0, 0, 0);
      
      // Movement details
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Movement Details', 20, 55);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Movement Number: ${movement.movementNumber}`, 20, 65);
      pdf.text(`Type: ${movement.type.toUpperCase()}`, 20, 70);
      pdf.text(`Date: ${new Date(movement.date).toLocaleDateString()}`, 20, 75);
      pdf.text(`Status: ${movement.status?.toUpperCase() || 'PENDING'}`, 20, 80);
      
      // Item information
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Item Information', 20, 95);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Item: ${movement.itemName}`, 20, 105);
      pdf.text(`Quantity: ${Math.abs(movement.quantity)} units`, 20, 110);
      pdf.text(`Unit Cost: AED ${movement.cost?.toFixed(2) || '0.00'}`, 20, 115);
      pdf.text(`Total Value: AED ${movement.totalValue?.toFixed(2) || '0.00'}`, 20, 120);
      
      // Warehouse information
      if (movement.fromWarehouse || movement.toWarehouse) {
        pdf.setFontSize(headerFontSize);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Warehouse Information', 120, 55);
        
        pdf.setFontSize(normalFontSize);
        pdf.setFont('helvetica', 'normal');
        if (movement.fromWarehouse) {
          pdf.text(`From: ${movement.fromWarehouse}`, 120, 65);
        }
        if (movement.toWarehouse) {
          pdf.text(`To: ${movement.toWarehouse}`, 120, 70);
        }
      }
      
      // Additional information
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Additional Information', 20, 135);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Reason: ${movement.reason}`, 20, 145);
      pdf.text(`Reference: ${movement.reference}`, 20, 150);
      pdf.text(`Created By: ${movement.createdBy}`, 20, 155);
      
      if (movement.batchNumber) {
        pdf.text(`Batch Number: ${movement.batchNumber}`, 20, 160);
      }
      
      if (movement.expiryDate) {
        pdf.text(`Expiry Date: ${movement.expiryDate}`, 20, 165);
      }
      
      // Footer
      const pageHeight = pdf.internal.pageSize.height;
      pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
      pdf.rect(0, pageHeight - 20, 210, 20, 'F');
      
      pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
      pdf.setFontSize(smallFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Generated on ${new Date().toLocaleDateString()}`, 20, pageHeight - 15);
      pdf.text('SAQR BLOOM STOCK MOVEMENT SYSTEM', 105, pageHeight - 15, { align: 'center' });
      pdf.text('Page 1 of 1', 105, pageHeight - 10, { align: 'center' });
      
      // Convert PDF to blob
      const pdfBlob = pdf.output('blob');
      const pdfFile = new File([pdfBlob], `StockMovement_${movement.movementNumber}.pdf`, { type: 'application/pdf' });
      
      // Check if Web Share API is available and supports file sharing
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          title: `Stock Movement ${movement.movementNumber}`,
          text: `Stock Movement ${movement.movementNumber} - ${movement.itemName} - ${Math.abs(movement.quantity)} units`,
          files: [pdfFile]
        });
        
        toast({
          title: "PDF shared successfully",
          description: `Stock movement ${movement.movementNumber} PDF has been shared.`
        });
      } else {
        // Fallback: Download the PDF
        pdf.save(`StockMovement_${movement.movementNumber}.pdf`);
        
        toast({
          title: "PDF downloaded",
          description: `Stock movement ${movement.movementNumber} PDF has been downloaded. Share functionality not supported on this device.`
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

  const filteredMovements = stockMovements.filter(movement => {
    const matchesSearch = movement.movementNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         movement.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         movement.reference.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'all' || movement.type === filterType;
    const matchesStatus = filterStatus === 'all' || movement.status === filterStatus;
    
    let matchesWarehouse = true;
    if (filterWarehouse !== 'all') {
      matchesWarehouse = movement.fromWarehouse === filterWarehouse || movement.toWarehouse === filterWarehouse;
    }
    
    let matchesDateRange = true;
    if (filterDateRange !== 'all') {
      const movementDate = new Date(movement.date);
      const now = new Date();
      
      switch (filterDateRange) {
        case 'today':
          matchesDateRange = movementDate.toDateString() === now.toDateString();
          break;
        case 'week':
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          matchesDateRange = movementDate >= weekAgo;
          break;
        case 'month':
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          matchesDateRange = movementDate >= monthAgo;
          break;
      }
    }
    
    return matchesSearch && matchesType && matchesStatus && matchesWarehouse && matchesDateRange;
  });

  const getMovementTypeInfo = (type: string) => {
    const typeInfo = movementTypes.find(t => t.value === type);
    return typeInfo || movementTypes[0];
  };

  const getStatusColor = (status: string): "default" | "destructive" | "secondary" | "outline" => {
    switch (status) {
      case 'pending': return 'secondary';
      case 'completed': return 'default';
      case 'cancelled': return 'destructive';
      default: return 'secondary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      case 'cancelled': return <AlertTriangle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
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
            <h1 className="text-3xl font-bold gradient-text">Stock Movements</h1>
            <p className="text-muted-foreground mt-1">Track all inventory movements and transfers</p>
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
                  resetForm();
                }} className="w-full sm:w-auto justify-center" size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">New Movement</span>
                  <span className="sm:hidden">Movement</span>
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create Stock Movement</DialogTitle>
                <DialogDescription>
                  Record a new stock movement or transfer
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="type">Movement Type *</Label>
                    <Select value={formData.type} onValueChange={(value: any) => setFormData({ ...formData, type: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {movementTypes.map(type => (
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
                    <Label htmlFor="quantity">Quantity *</Label>
                    <Input
                      id="quantity"
                      type="number"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="cost">Unit Cost (AED)</Label>
                    <Input
                      id="cost"
                      type="number"
                      step="0.01"
                      value={formData.cost}
                      onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                      placeholder="Auto-calculated from item"
                    />
                  </div>
                </div>

                {formData.type === 'transfer' && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="fromWarehouse">From Warehouse *</Label>
                      <Select value={formData.fromWarehouse} onValueChange={(value) => setFormData({ ...formData, fromWarehouse: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select source warehouse" />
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
                      <Label htmlFor="toWarehouse">To Warehouse *</Label>
                      <Select value={formData.toWarehouse} onValueChange={(value) => setFormData({ ...formData, toWarehouse: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select destination warehouse" />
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
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="reason">Reason *</Label>
                    <Select value={formData.reason} onValueChange={(value) => setFormData({ ...formData, reason: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select reason" />
                      </SelectTrigger>
                      <SelectContent>
                        {movementReasons.map(reason => (
                          <SelectItem key={reason} value={reason}>
                            {reason}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="reference">Reference</Label>
                    <Input
                      id="reference"
                      value={formData.reference}
                      onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                      placeholder="PO-001, SO-002, etc."
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="batchNumber">Batch Number</Label>
                    <Input
                      id="batchNumber"
                      value={formData.batchNumber}
                      onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                      placeholder="BATCH-001"
                    />
                  </div>
                  <div>
                    <Label htmlFor="expiryDate">Expiry Date</Label>
                    <Input
                      id="expiryDate"
                      type="date"
                      value={formData.expiryDate}
                      onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    />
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
                    Create Movement
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-6 mt-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <ArrowUpDown className="h-8 w-8 text-blue-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Total Movements</p>
                    <p className="text-2xl font-bold">{totalMovements}</p>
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
                  <ArrowDown className="h-8 w-8 text-green-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Stock In</p>
                    <p className="text-2xl font-bold text-green-600">{inMovements}</p>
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
                  <ArrowUp className="h-8 w-8 text-red-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Stock Out</p>
                    <p className="text-2xl font-bold text-red-600">{outMovements}</p>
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
                  <RefreshCw className="h-8 w-8 text-purple-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Transfers</p>
                    <p className="text-2xl font-bold text-purple-600">{transferMovements}</p>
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
                  <AlertTriangle className="h-8 w-8 text-orange-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Pending</p>
                    <p className="text-2xl font-bold text-orange-600">{pendingMovements}</p>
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
                placeholder="Search movements by number, item, or reference..."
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
                {movementTypes.map(type => (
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
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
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
            {filteredMovements.map((movement, i) => {
              const typeInfo = getMovementTypeInfo(movement.type);
              const TypeIcon = typeInfo.icon;
              
              return (
                <motion.div
                  key={movement.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <CardTitle className="text-lg flex items-center gap-2">
                            <TypeIcon className={`w-5 h-5 ${movement.type === 'in' ? 'text-green-600' : movement.type === 'out' ? 'text-red-600' : 'text-blue-600'}`} />
                            {movement.movementNumber}
                          </CardTitle>
                          <CardDescription className="flex items-center gap-1 mt-1">
                            <Package className="w-3 h-3" />
                            {movement.itemName}
                          </CardDescription>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Badge variant={typeInfo.color} className="text-xs">
                            <TypeIcon className="w-3 h-3 mr-1" />
                            {typeInfo.label}
                          </Badge>
                          <Badge variant={getStatusColor(movement.status || 'pending')} className="text-xs">
                            {getStatusIcon(movement.status || 'pending')}
                            <span className="ml-1">{movement.status?.toUpperCase()}</span>
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Quantity:</span>
                          <span className={`font-semibold ${movement.quantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {Math.abs(movement.quantity)} units
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Value:</span>
                          <span className="font-semibold text-blue-600">AED {movement.totalValue?.toLocaleString()}</span>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Reason:</span>
                          <Badge variant="outline" className="text-xs">
                            {movement.reason}
                          </Badge>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Date:</span>
                          <span className="font-medium">{new Date(movement.date).toLocaleDateString()}</span>
                        </div>

                        {movement.fromWarehouse && movement.toWarehouse && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="w-3 h-3" />
                            {movement.fromWarehouse} → {movement.toWarehouse}
                          </div>
                        )}

                        <div className="flex space-x-2 pt-2 border-t">
                          <Button size="sm" variant="outline" onClick={() => handleViewDetails(movement)} className="flex-1">
                            <Eye className="w-4 h-4 mr-1" />
                            Details
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(movement)}>
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleShare(movement)}>
                            <Share className="w-4 h-4" />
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
                      <th className="text-left p-4 font-medium">Movement #</th>
                      <th className="text-left p-4 font-medium">Type</th>
                      <th className="text-left p-4 font-medium">Item</th>
                      <th className="text-left p-4 font-medium">Quantity</th>
                      <th className="text-left p-4 font-medium">Value</th>
                      <th className="text-left p-4 font-medium">Warehouse</th>
                      <th className="text-left p-4 font-medium">Date</th>
                      <th className="text-left p-4 font-medium">Status</th>
                      <th className="text-left p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMovements.map((movement, i) => {
                      const typeInfo = getMovementTypeInfo(movement.type);
                      const TypeIcon = typeInfo.icon;
                      
                      return (
                        <motion.tr
                          key={movement.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="border-b hover:bg-muted/30 transition-colors"
                        >
                          <td className="p-4">
                            <div className="font-medium flex items-center gap-2">
                              <TypeIcon className={`w-4 h-4 ${movement.type === 'in' ? 'text-green-600' : movement.type === 'out' ? 'text-red-600' : 'text-blue-600'}`} />
                              {movement.movementNumber}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              Ref: {movement.reference}
                            </div>
                          </td>
                          <td className="p-4">
                            <Badge variant={typeInfo.color} className="text-xs">
                              <TypeIcon className="w-3 h-3 mr-1" />
                              {typeInfo.label}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <div className="font-medium">{movement.itemName}</div>
                          </td>
                          <td className="p-4">
                            <div className={`font-semibold ${movement.quantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {Math.abs(movement.quantity)} units
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="font-semibold text-blue-600">
                              AED {movement.totalValue?.toLocaleString()}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="text-sm">
                              {movement.fromWarehouse && movement.toWarehouse ? (
                                <div>
                                  <div>{movement.fromWarehouse}</div>
                                  <div className="text-muted-foreground">→ {movement.toWarehouse}</div>
                                </div>
                              ) : (
                                movement.toWarehouse || movement.fromWarehouse || 'N/A'
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="text-sm">{new Date(movement.date).toLocaleDateString()}</div>
                          </td>
                          <td className="p-4">
                            <Badge variant={getStatusColor(movement.status || 'pending')} className="text-xs">
                              {getStatusIcon(movement.status || 'pending')}
                              <span className="ml-1">{movement.status?.toUpperCase()}</span>
                            </Badge>
                          </td>
                          <td className="p-4">
                            <div className="flex space-x-2">
                              <Button size="sm" variant="outline" onClick={() => handleViewDetails(movement)}>
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(movement)}>
                                <Download className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleShare(movement)}>
                                <Share className="w-4 h-4" />
                              </Button>
                              {movement.status === 'pending' && (
                                <>
                                  <Button size="sm" variant="outline" onClick={() => handleApprove(movement.id)}>
                                    <CheckCircle className="w-4 h-4" />
                                  </Button>
                                  <Button size="sm" variant="outline" onClick={() => handleCancel(movement.id)}>
                                    <AlertTriangle className="w-4 h-4" />
                                  </Button>
                                </>
                              )}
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

      {/* Movement Details Dialog */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ArrowUpDown className="w-5 h-5 text-blue-600" />
              Stock Movement Details
            </DialogTitle>
            <DialogDescription>
              Complete stock movement information and tracking details
            </DialogDescription>
          </DialogHeader>
          
          {selectedMovement && (
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Movement Information</h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Movement Number</Label>
                      <p className="font-medium">{selectedMovement.movementNumber}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Type</Label>
                      <p className="font-medium">
                        {(() => {
                          const typeInfo = getMovementTypeInfo(selectedMovement.type);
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
                        <Badge variant={getStatusColor(selectedMovement.status || 'pending')}>
                          {getStatusIcon(selectedMovement.status || 'pending')}
                          <span className="ml-1">{selectedMovement.status?.toUpperCase()}</span>
                        </Badge>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Dates & Reference</h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Movement Date</Label>
                      <p className="font-medium flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {new Date(selectedMovement.date).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Reference</Label>
                      <p className="font-medium">{selectedMovement.reference}</p>
                    </div>
                    {selectedMovement.approvedDate && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Approved Date</Label>
                        <p className="font-medium">{new Date(selectedMovement.approvedDate).toLocaleDateString()}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Item Information */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Item Information</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                      <span className="text-sm">Item Name:</span>
                      <span className="font-semibold">{selectedMovement.itemName}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                      <span className="text-sm">Quantity:</span>
                      <span className={`font-semibold ${selectedMovement.quantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {Math.abs(selectedMovement.quantity)} units
                      </span>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                      <span className="text-sm">Unit Cost:</span>
                      <span className="font-semibold">AED {selectedMovement.cost?.toFixed(2) || '0.00'}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                      <span className="text-sm font-medium">Total Value:</span>
                      <span className="font-bold text-blue-600">AED {selectedMovement.totalValue?.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Warehouse Information */}
              {(selectedMovement.fromWarehouse || selectedMovement.toWarehouse) && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">Warehouse Information</h3>
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-4">
                      {selectedMovement.fromWarehouse && (
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4" />
                          <span className="font-medium">From:</span>
                          <span>{selectedMovement.fromWarehouse}</span>
                        </div>
                      )}
                      {selectedMovement.fromWarehouse && selectedMovement.toWarehouse && (
                        <RefreshCw className="w-4 h-4 text-blue-600" />
                      )}
                      {selectedMovement.toWarehouse && (
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4" />
                          <span className="font-medium">To:</span>
                          <span>{selectedMovement.toWarehouse}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Additional Information */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Additional Information</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Reason</Label>
                      <p className="font-medium">
                        <Badge variant="outline">{selectedMovement.reason}</Badge>
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Created By</Label>
                      <p className="font-medium flex items-center gap-2">
                        <User className="w-4 h-4" />
                        {selectedMovement.createdBy}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {selectedMovement.batchNumber && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Batch Number</Label>
                        <p className="font-medium font-mono">{selectedMovement.batchNumber}</p>
                      </div>
                    )}
                    {selectedMovement.expiryDate && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Expiry Date</Label>
                        <p className="font-medium">{new Date(selectedMovement.expiryDate).toLocaleDateString()}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Notes */}
              {selectedMovement.notes && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">Notes</h3>
                  <p className="text-muted-foreground bg-muted/50 p-4 rounded-lg">
                    {selectedMovement.notes}
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-between space-x-2 border-t pt-6">
                <div className="flex space-x-2">
                  {selectedMovement.status === 'pending' && (
                    <>
                      <Button onClick={() => {
                        setIsDetailsDialogOpen(false);
                        handleApprove(selectedMovement.id);
                      }}>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Approve
                      </Button>
                      <Button variant="destructive" onClick={() => {
                        setIsDetailsDialogOpen(false);
                        handleCancel(selectedMovement.id);
                      }}>
                        <AlertTriangle className="w-4 h-4 mr-2" />
                        Cancel
                      </Button>
                    </>
                  )}
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" onClick={() => setIsDetailsDialogOpen(false)}>
                    Close
                  </Button>
                  <Button onClick={() => handleDownloadPDF(selectedMovement)}>
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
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

export default StockMovements;
