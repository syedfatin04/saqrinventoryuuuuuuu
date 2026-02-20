import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Search, RefreshCw, Package, Grid, Table, Eye, Filter,
  TrendingUp, TrendingDown, BarChart3, Download, Share, Calendar, MapPin, Building2,
  AlertTriangle, CheckCircle, Clock, ArrowRight, FileText, User, AlertCircle, Trash2, Edit, Scale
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
  date: string;
  warehouse: string;
  items: {
    itemId: string;
    itemName: string;
    quantity: number;
    cost: number;
    totalValue: number;
    batchNumber?: string;
    expiryDate?: string;
    beforeQuantity: number;
    afterQuantity: number;
  }[];
  type: 'increase' | 'decrease' | 'recount' | 'damage' | 'theft' | 'expiry' | 'correction';
  status: 'pending' | 'approved' | 'rejected';
  reason: string;
  notes?: string;
  internalNotes?: string;
  approvedBy?: string;
  reviewedBy?: string;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

const Adjustments = () => {
  const [adjustments, setAdjustments] = useState<StockAdjustment[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [editingAdjustment, setEditingAdjustment] = useState<StockAdjustment | null>(null);
  const [selectedAdjustment, setSelectedAdjustment] = useState<StockAdjustment | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterWarehouse, setFilterWarehouse] = useState<string>('all');
  const [filterDateRange, setFilterDateRange] = useState<string>('all');
  const [adjustmentItems, setAdjustmentItems] = useState<any[]>([]);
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

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const data = getMockData();
    setItems(data.items || []);
    setWarehouses(data.warehouses || []);
    
    // Generate enhanced adjustment data
    const enhancedAdjustments: StockAdjustment[] = Array.from({ length: 15 }, (_, i) => {
      const warehouse = warehouses[Math.floor(Math.random() * warehouses.length)];
      const type: 'increase' | 'decrease' | 'recount' | 'damage' | 'theft' | 'expiry' | 'correction' = adjustmentTypes[Math.floor(Math.random() * adjustmentTypes.length)].value as any;
      const status: 'pending' | 'approved' | 'rejected' = ['pending', 'approved', 'rejected'][Math.floor(Math.random() * 3)] as 'pending' | 'approved' | 'rejected';
      const adjustmentDate = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
      
      return {
        id: `adjustment-${i + 1}`,
        adjustmentNumber: `ADJ-${String(1000 + i).padStart(4, '0')}`,
        date: adjustmentDate.toISOString().split('T')[0],
        warehouse: warehouse?.name || 'Warehouse A',
        items: Array.from({ length: Math.floor(Math.random() * 3) + 1 }, (_, j) => {
          const item = items[Math.floor(Math.random() * items.length)];
          const beforeQuantity = Math.floor(Math.random() * 100) + 10;
          const adjustmentAmount = Math.floor(Math.random() * 20) - 10;
          const afterQuantity = Math.max(0, beforeQuantity + adjustmentAmount);
          const quantity = afterQuantity - beforeQuantity;
          
          return {
            itemId: item?.id || `item-${j}`,
            itemName: item?.name || `Item ${j + 1}`,
            quantity,
            cost: item?.cost || 100,
            totalValue: Math.abs(quantity * (item?.cost || 100)),
            batchNumber: `BATCH-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
            expiryDate: new Date(Date.now() + Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            beforeQuantity,
            afterQuantity
          };
        }),
        type,
        status,
        reason: `${type.charAt(0).toUpperCase() + type.slice(1)} adjustment required`,
        notes: 'Stock adjustment processed',
        internalNotes: 'Internal review completed',
        approvedBy: status !== 'pending' ? 'Manager' : undefined,
        reviewedBy: status !== 'pending' ? 'Supervisor' : undefined,
        createdBy: 'Admin User',
        createdAt: adjustmentDate.toISOString(),
        updatedAt: new Date().toISOString()
      };
    });
    
    setAdjustments(enhancedAdjustments);
  };

  const filteredAdjustments = adjustments.filter(adjustment => {
    const matchesSearch = searchTerm === '' || 
      adjustment.adjustmentNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      adjustment.warehouse.toLowerCase().includes(searchTerm.toLowerCase()) ||
      adjustment.reason.toLowerCase().includes(searchTerm.toLowerCase());
    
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

  const getTypeColor = (type: string): "default" | "destructive" | "secondary" | "outline" => {
    const adjustmentType = adjustmentTypes.find(t => t.value === type);
    return adjustmentType?.color || 'secondary';
  };

  const getTypeIcon = (type: string) => {
    const adjustmentType = adjustmentTypes.find(t => t.value === type);
    const Icon = adjustmentType?.icon || AlertTriangle;
    return <Icon className="w-4 h-4" />;
  };

  const addAdjustmentItem = () => {
    if (items.length > 0) {
      const item = items[0];
      const beforeQuantity = Math.floor(Math.random() * 100) + 10;
      const afterQuantity = beforeQuantity;
      
      setAdjustmentItems([...adjustmentItems, {
        itemId: item.id,
        itemName: item.name,
        quantity: 0,
        cost: item.cost,
        totalValue: 0,
        batchNumber: `BATCH-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
        expiryDate: new Date(Date.now() + Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        beforeQuantity,
        afterQuantity
      }]);
    }
  };

  const updateAdjustmentItem = (index: number, field: string, value: string | number) => {
    const updatedItems = [...adjustmentItems];
    if (field === 'itemId') {
      const item = items.find(i => i.id === value);
      if (item) {
        updatedItems[index] = {
          ...updatedItems[index],
          itemId: item.id,
          itemName: item.name,
          cost: item.cost,
          totalValue: Math.abs(updatedItems[index].quantity * item.cost)
        };
      }
    } else if (field === 'afterQuantity') {
      const newQuantity = parseInt(value as string) || 0;
      const quantityChange = newQuantity - updatedItems[index].beforeQuantity;
      updatedItems[index] = {
        ...updatedItems[index],
        afterQuantity: newQuantity,
        quantity: quantityChange,
        totalValue: Math.abs(quantityChange * updatedItems[index].cost)
      };
    } else {
      updatedItems[index][field] = value;
    }
    setAdjustmentItems(updatedItems);
  };

  const removeAdjustmentItem = (index: number) => {
    setAdjustmentItems(adjustmentItems.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    
    const newAdjustment: StockAdjustment = {
      id: Date.now().toString(),
      adjustmentNumber: `ADJ-${String(1000 + adjustments.length + 1).padStart(4, '0')}`,
      date: formData.get('date') as string,
      warehouse: formData.get('warehouse') as string,
      items: adjustmentItems,
      type: formData.get('type') as any,
      status: 'pending',
      reason: formData.get('reason') as string,
      notes: formData.get('notes') as string,
      internalNotes: formData.get('internalNotes') as string,
      createdBy: 'Admin User',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const data = getMockData();
    data.stockAdjustments = [...(data.stockAdjustments || []), newAdjustment];
    updateMockData(data);
    setAdjustments([...adjustments, newAdjustment]);
    
    setIsCreateDialogOpen(false);
    setAdjustmentItems([]);
    toast({ title: 'Stock adjustment created successfully' });
  };

  const handleViewDetails = (adjustment: StockAdjustment) => {
    setSelectedAdjustment(adjustment);
    setIsDetailsDialogOpen(true);
  };

  const handleEdit = (adjustment: StockAdjustment) => {
    setEditingAdjustment(adjustment);
    setAdjustmentItems(adjustment.items);
    setIsCreateDialogOpen(true);
  };

  const handleApprove = (adjustmentId: string) => {
    const data = getMockData();
    const updatedAdjustments = adjustments.map(adjustment => 
      adjustment.id === adjustmentId 
        ? { 
            ...adjustment,
            status: 'approved' as 'pending' | 'approved' | 'rejected',
            approvedBy: 'Manager',
            reviewedBy: 'Supervisor',
            updatedAt: new Date().toISOString()
          }
        : adjustment
    );
    data.stockAdjustments = updatedAdjustments;
    updateMockData(data);
    setAdjustments(updatedAdjustments);
    toast({ title: 'Stock adjustment approved successfully' });
  };

  const handleReject = (adjustmentId: string) => {
    const data = getMockData();
    const updatedAdjustments = adjustments.map(adjustment => 
      adjustment.id === adjustmentId 
        ? { 
            ...adjustment,
            status: 'rejected' as 'pending' | 'approved' | 'rejected',
            reviewedBy: 'Supervisor',
            updatedAt: new Date().toISOString()
          }
        : adjustment
    );
    data.stockAdjustments = updatedAdjustments;
    updateMockData(data);
    setAdjustments(updatedAdjustments);
    toast({ title: 'Stock adjustment rejected successfully' });
  };

  const handleDelete = (adjustmentId: string) => {
    const data = getMockData();
    const updatedAdjustments = adjustments.filter(adjustment => adjustment.id !== adjustmentId);
    data.stockAdjustments = updatedAdjustments;
    updateMockData(data);
    setAdjustments(updatedAdjustments);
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
    const primaryColor = [59, 130, 246]; // blue-500
    const textGray = [107, 114, 128]; // gray-500
    
    // Header
    pdf.setFillColor(...primaryColor);
    pdf.rect(0, 0, 210, 40, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(titleFontSize);
    pdf.text('Stock Adjustment', 105, 25, { align: 'center' });
    
    // Adjustment Info
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(headerFontSize);
    pdf.text(`Adjustment #${adjustment.adjustmentNumber}`, 20, 60);
    
    pdf.setFontSize(normalFontSize);
    pdf.text(`Date: ${adjustment.date}`, 20, 70);
    pdf.text(`Status: ${adjustment.status.toUpperCase()}`, 20, 80);
    pdf.text(`Type: ${adjustment.type.toUpperCase()}`, 20, 90);
    pdf.text(`Warehouse: ${adjustment.warehouse}`, 20, 100);
    
    // Reason
    pdf.setFontSize(headerFontSize);
    pdf.text('Reason', 120, 60);
    pdf.setFontSize(normalFontSize);
    pdf.text(adjustment.reason, 120, 70);
    
    // Items Table
    pdf.setFontSize(headerFontSize);
    pdf.text('Adjustment Items', 20, 120);
    
    let yPosition = 130;
    pdf.setFontSize(smallFontSize);
    pdf.text('Item', 20, yPosition);
    pdf.text('Before', 60, yPosition);
    pdf.text('After', 85, yPosition);
    pdf.text('Change', 110, yPosition);
    pdf.text('Value', 140, yPosition);
    
    yPosition += 10;
    adjustment.items.forEach(item => {
      pdf.text(item.itemName, 20, yPosition);
      pdf.text(item.beforeQuantity.toString(), 60, yPosition);
      pdf.text(item.afterQuantity.toString(), 85, yPosition);
      pdf.text(`${item.quantity > 0 ? '+' : ''}${item.quantity}`, 110, yPosition);
      pdf.text(`$${item.totalValue.toFixed(2)}`, 140, yPosition);
      yPosition += 8;
    });
    
    // Total
    const totalValue = adjustment.items.reduce((sum, item) => sum + item.totalValue, 0);
    pdf.setFontSize(headerFontSize);
    pdf.text(`Total Value: $${totalValue.toFixed(2)}`, 140, yPosition + 10);
    
    // Footer
    pdf.setTextColor(...textGray);
    pdf.setFontSize(smallFontSize);
    pdf.text(`Generated on ${new Date().toLocaleDateString()}`, 105, 280, { align: 'center' });
    
    pdf.save(`stock-adjustment-${adjustment.adjustmentNumber}.pdf`);
  };

  const handleShare = async (adjustment: StockAdjustment) => {
    const shareData = {
      title: `Stock Adjustment ${adjustment.adjustmentNumber}`,
      text: `${adjustment.type} adjustment at ${adjustment.warehouse}`,
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        handleDownloadPDF(adjustment);
      }
    } else {
      handleDownloadPDF(adjustment);
    }
  };

  const stats = {
    total: adjustments.length,
    pending: adjustments.filter(a => a.status === 'pending').length,
    approved: adjustments.filter(a => a.status === 'approved').length,
    rejected: adjustments.filter(a => a.status === 'rejected').length,
    increases: adjustments.filter(a => a.type === 'increase').length,
    decreases: adjustments.filter(a => a.type === 'decrease').length,
    totalValue: adjustments.reduce((sum, a) => sum + a.items.reduce((itemSum, item) => itemSum + item.totalValue, 0), 0)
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
            <h1 className="text-3xl font-bold">Stock Adjustments</h1>
            <p className="text-gray-600">Manage inventory adjustments and corrections</p>
          </div>
          <Button onClick={() => {
            setEditingAdjustment(null);
            setAdjustmentItems([]);
            setIsCreateDialogOpen(true);
          }}>
            <Plus className="w-4 h-4 mr-2" />
            New Adjustment
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-7 gap-4 mt-6">
          <motion.div whileHover={{ scale: 1.02 }}>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total</p>
                    <p className="text-2xl font-bold">{stats.total}</p>
                  </div>
                  <Package className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }}>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Pending</p>
                    <p className="text-2xl font-bold text-orange-500">{stats.pending}</p>
                  </div>
                  <Clock className="w-8 h-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }}>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Approved</p>
                    <p className="text-2xl font-bold text-green-500">{stats.approved}</p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }}>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Rejected</p>
                    <p className="text-2xl font-bold text-red-500">{stats.rejected}</p>
                  </div>
                  <AlertCircle className="w-8 h-8 text-red-500" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }}>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Increases</p>
                    <p className="text-2xl font-bold text-green-500">{stats.increases}</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }}>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Decreases</p>
                    <p className="text-2xl font-bold text-red-500">{stats.decreases}</p>
                  </div>
                  <TrendingDown className="w-8 h-8 text-red-500" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }}>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Value</p>
                    <p className="text-2xl font-bold">${stats.totalValue.toLocaleString()}</p>
                  </div>
                  <BarChart3 className="w-8 h-8 text-green-500" />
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
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex-1 min-w-64">
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search adjustments..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <Select value={filterType} onValueChange={setFilterType}>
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

              <Select value={filterStatus} onValueChange={setFilterStatus}>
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

              <Select value={filterWarehouse} onValueChange={setFilterWarehouse}>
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

              <Select value={filterDateRange} onValueChange={setFilterDateRange}>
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

              <div className="flex gap-2">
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

              <Button variant="outline" onClick={loadData}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Adjustments Display */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        {viewMode === 'grid' ? (
          <motion.div
            key="grid"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            <AnimatePresence>
              {filteredAdjustments.map((adjustment, index) => (
                <motion.div
                  key={adjustment.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -5 }}
                >
                  <Card className="h-full">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <CardTitle className="text-lg">{adjustment.adjustmentNumber}</CardTitle>
                          <CardDescription className="text-sm">
                            {adjustment.date}
                          </CardDescription>
                        </div>
                        <Badge variant={getTypeColor(adjustment.type)} className="text-xs">
                          {getTypeIcon(adjustment.type)}
                          <span className="ml-1">{adjustment.type}</span>
                        </Badge>
                      </div>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center text-sm">
                          <Building2 className="w-4 h-4 mr-2 text-gray-400" />
                          <span className="truncate">{adjustment.warehouse}</span>
                        </div>
                        
                        <div className="flex items-center justify-between text-sm">
                          <Badge variant={getStatusColor(adjustment.status)} className="text-xs">
                            {getStatusIcon(adjustment.status)}
                            <span className="ml-1">{adjustment.status}</span>
                          </Badge>
                          <span className="text-gray-600">
                            {adjustment.items.length} items
                          </span>
                        </div>

                        <div className="text-sm text-gray-600">
                          <p className="truncate">{adjustment.reason}</p>
                        </div>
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
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div
            key="table"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-4">Adjustment #</th>
                      <th className="text-left p-4">Date</th>
                      <th className="text-left p-4">Warehouse</th>
                      <th className="text-left p-4">Type</th>
                      <th className="text-left p-4">Status</th>
                      <th className="text-left p-4">Items</th>
                      <th className="text-left p-4">Value</th>
                      <th className="text-left p-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence>
                      {filteredAdjustments.map((adjustment, index) => (
                        <motion.tr
                          key={adjustment.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          transition={{ delay: index * 0.03 }}
                          className="border-b hover:bg-gray-50"
                        >
                          <td className="p-4">
                            <div>
                              <div className="font-medium">{adjustment.adjustmentNumber}</div>
                              <div className="text-sm text-gray-600 truncate max-w-32">
                                {adjustment.reason}
                              </div>
                            </div>
                          </td>
                          <td className="p-4">{adjustment.date}</td>
                          <td className="p-4">{adjustment.warehouse}</td>
                          <td className="p-4">
                            <Badge variant={getTypeColor(adjustment.type)} className="text-xs">
                              {getTypeIcon(adjustment.type)}
                              <span className="ml-1">{adjustment.type}</span>
                            </Badge>
                          </td>
                          <td className="p-4">
                            <Badge variant={getStatusColor(adjustment.status)} className="text-xs">
                              {getStatusIcon(adjustment.status)}
                              <span className="ml-1">{adjustment.status}</span>
                            </Badge>
                          </td>
                          <td className="p-4">
                            <div className="text-sm">
                              {adjustment.items.length} items
                              <div className="text-gray-600">
                                {adjustment.items.reduce((sum, item) => sum + Math.abs(item.quantity), 0)} units
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="text-sm font-medium">
                              ${adjustment.items.reduce((sum, item) => sum + item.totalValue, 0).toLocaleString()}
                            </div>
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
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            </Card>
          </motion.div>
        )}
      </motion.div>

      {/* Create/Edit Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingAdjustment ? 'Edit Stock Adjustment' : 'Create New Stock Adjustment'}
            </DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="date">Adjustment Date *</Label>
                <Input
                  id="date"
                  name="date"
                  type="date"
                  defaultValue={editingAdjustment?.date || new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
              <div>
                <Label htmlFor="type">Adjustment Type *</Label>
                <Select name="type" defaultValue={editingAdjustment?.type || 'correction'}>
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
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="warehouse">Warehouse *</Label>
                <Select name="warehouse" defaultValue={editingAdjustment?.warehouse}>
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
                <Input
                  id="reason"
                  name="reason"
                  placeholder="Reason for adjustment"
                  defaultValue={editingAdjustment?.reason}
                  required
                />
              </div>
            </div>

            <div>
              <Label>Adjustment Items</Label>
              <div className="border rounded-lg p-4 space-y-2">
                {adjustmentItems.map((item, index) => (
                  <div key={index} className="flex gap-2 items-center">
                    <Select 
                      value={item.itemId} 
                      onValueChange={(value) => updateAdjustmentItem(index, 'itemId', value)}
                    >
                      <SelectTrigger className="flex-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {items.map(item => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      type="number"
                      placeholder="Before"
                      value={item.beforeQuantity}
                      disabled
                      className="w-20"
                    />
                    <Input
                      type="number"
                      placeholder="After"
                      value={item.afterQuantity}
                      onChange={(e) => updateAdjustmentItem(index, 'afterQuantity', e.target.value)}
                      className="w-20"
                      min="0"
                    />
                    <Input
                      placeholder="Batch"
                      value={item.batchNumber}
                      onChange={(e) => updateAdjustmentItem(index, 'batchNumber', e.target.value)}
                      className="w-24"
                    />
                    <Input
                      type="date"
                      value={item.expiryDate}
                      onChange={(e) => updateAdjustmentItem(index, 'expiryDate', e.target.value)}
                      className="w-32"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeAdjustmentItem(index)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={addAdjustmentItem}
                  className="w-full"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Item
                </Button>
              </div>
            </div>

            <div>
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                name="notes"
                placeholder="Additional notes..."
                defaultValue={editingAdjustment?.notes}
              />
            </div>

            <div>
              <Label htmlFor="internalNotes">Internal Notes</Label>
              <Textarea
                id="internalNotes"
                name="internalNotes"
                placeholder="Internal notes..."
                defaultValue={editingAdjustment?.internalNotes}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                {editingAdjustment ? 'Update Adjustment' : 'Create Adjustment'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Details Dialog */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Stock Adjustment Details</DialogTitle>
          </DialogHeader>
          
          {selectedAdjustment && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Adjustment Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Adjustment #:</span>
                      <span className="font-medium">{selectedAdjustment.adjustmentNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Date:</span>
                      <span className="font-medium">{selectedAdjustment.date}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Status:</span>
                      <Badge variant={getStatusColor(selectedAdjustment.status)}>
                        {getStatusIcon(selectedAdjustment.status)}
                        <span className="ml-1">{selectedAdjustment.status}</span>
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Type:</span>
                      <Badge variant={getTypeColor(selectedAdjustment.type)}>
                        {getTypeIcon(selectedAdjustment.type)}
                        <span className="ml-1">{selectedAdjustment.type}</span>
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Location & Reason</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Warehouse:</span>
                      <span className="font-medium">{selectedAdjustment.warehouse}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Reason:</span>
                      <span className="font-medium text-right">{selectedAdjustment.reason}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Created By:</span>
                      <span className="font-medium">{selectedAdjustment.createdBy}</span>
                    </div>
                    {selectedAdjustment.approvedBy && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Approved By:</span>
                        <span className="font-medium">{selectedAdjustment.approvedBy}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Adjustment Items</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-2">Item</th>
                          <th className="text-left p-2">Before</th>
                          <th className="text-left p-2">After</th>
                          <th className="text-left p-2">Change</th>
                          <th className="text-left p-2">Value</th>
                          <th className="text-left p-2">Batch</th>
                          <th className="text-left p-2">Expiry</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedAdjustment.items.map((item, index) => (
                          <tr key={index} className="border-b">
                            <td className="p-2">{item.itemName}</td>
                            <td className="p-2">{item.beforeQuantity}</td>
                            <td className="p-2">{item.afterQuantity}</td>
                            <td className="p-2">
                              <span className={item.quantity > 0 ? 'text-green-600' : 'text-red-600'}>
                                {item.quantity > 0 ? '+' : ''}{item.quantity}
                              </span>
                            </td>
                            <td className="p-2">${item.totalValue.toFixed(2)}</td>
                            <td className="p-2">{item.batchNumber || '-'}</td>
                            <td className="p-2">{item.expiryDate || '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr>
                          <td colSpan={4} className="p-2 font-medium">Total Value:</td>
                          <td className="p-2 font-medium">
                            ${selectedAdjustment.items.reduce((sum, item) => sum + item.totalValue, 0).toFixed(2)}
                          </td>
                          <td colSpan={2}></td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </CardContent>
              </Card>

              {selectedAdjustment.notes && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Notes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p>{selectedAdjustment.notes}</p>
                  </CardContent>
                </Card>
              )}

              <div className="flex justify-between">
                <div className="flex gap-2">
                  {selectedAdjustment.status === 'pending' && (
                    <>
                      <Button onClick={() => handleApprove(selectedAdjustment.id)}>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Approve
                      </Button>
                      <Button variant="outline" onClick={() => handleReject(selectedAdjustment.id)}>
                        <AlertCircle className="w-4 h-4 mr-2" />
                        Reject
                      </Button>
                    </>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => handleDownloadPDF(selectedAdjustment)}>
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </Button>
                  <Button variant="outline" onClick={() => handleShare(selectedAdjustment)}>
                    <Share className="w-4 h-4 mr-2" />
                    Share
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

export default Adjustments;

const mockAdjustments: InventoryAdjustment[] = [
  {
    id: '1',
    adjustmentNumber: 'ADJ-2024-001',
    date: new Date('2024-01-15'),
    warehouseId: '1',
    itemId: '1',
    quantity: -5,
    reason: 'Damaged',
    notes: 'Items damaged during shipping',
    createdAt: new Date('2024-01-15'),
    createdBy: '1'
  },
  {
    id: '2',
    adjustmentNumber: 'ADJ-2024-002',
    date: new Date('2024-01-16'),
    warehouseId: '1',
    itemId: '2',
    quantity: 10,
    reason: 'Manual Correction',
    notes: 'System error corrected',
    createdAt: new Date('2024-01-16'),
    createdBy: '1'
  },
  {
    id: '3',
    adjustmentNumber: 'ADJ-2024-003',
    date: new Date('2024-01-17'),
    warehouseId: '1',
    itemId: '3',
    quantity: -2,
    reason: 'Expired',
    notes: 'Items expired',
    createdAt: new Date('2024-01-17'),
    createdBy: '1'
  }
];
