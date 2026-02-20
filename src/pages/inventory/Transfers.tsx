import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Search, RefreshCw, Package, Truck, Grid, Table, Eye, Filter,
  TrendingUp, TrendingDown, BarChart3, Download, Share, Calendar, MapPin, Building2,
  AlertTriangle, CheckCircle, Clock, ArrowRight, FileText, User, AlertCircle, Trash2, Edit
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

interface StockTransfer {
  id: string;
  transferNumber: string;
  date: string;
  fromWarehouse: string;
  toWarehouse: string;
  items: {
    itemId: string;
    itemName: string;
    quantity: number;
    cost: number;
    totalValue: number;
    batchNumber?: string;
    expiryDate?: string;
  }[];
  status: 'pending' | 'in-transit' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  carrier?: string;
  trackingNumber?: string;
  expectedDelivery?: string;
  actualDelivery?: string;
  notes?: string;
  internalNotes?: string;
  createdBy?: string;
  approvedBy?: string;
  receivedBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

const Transfers = () => {
  const [transfers, setTransfers] = useState<StockTransfer[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [editingTransfer, setEditingTransfer] = useState<StockTransfer | null>(null);
  const [selectedTransfer, setSelectedTransfer] = useState<StockTransfer | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterWarehouse, setFilterWarehouse] = useState<string>('all');
  const [filterDateRange, setFilterDateRange] = useState<string>('all');
  const [transferItems, setTransferItems] = useState<any[]>([]);
  const { toast } = useToast();

  const priorities = [
    { value: 'low', label: 'Low', color: 'secondary' as const },
    { value: 'medium', label: 'Medium', color: 'default' as const },
    { value: 'high', label: 'High', color: 'destructive' as const }
  ];

  const carriers = [
    'DHL Express', 'FedEx', 'UPS', 'Aramex', 'Local Courier', 'Internal Transport'
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const data = getMockData();
    setItems(data.items || []);
    setWarehouses(data.warehouses || []);
    
    // Generate enhanced transfer data
    const enhancedTransfers: StockTransfer[] = Array.from({ length: 15 }, (_, i) => {
      const fromWarehouse = warehouses[Math.floor(Math.random() * warehouses.length)];
      const toWarehouse = warehouses[Math.floor(Math.random() * warehouses.length)];
      const status: 'pending' | 'in-transit' | 'completed' | 'cancelled' = ['pending', 'in-transit', 'completed', 'cancelled'][Math.floor(Math.random() * 4)] as 'pending' | 'in-transit' | 'completed' | 'cancelled';
      const priority: 'low' | 'medium' | 'high' = ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as 'low' | 'medium' | 'high';
      const transferDate = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
      
      return {
        id: `transfer-${i + 1}`,
        transferNumber: `ST-${String(1000 + i).padStart(4, '0')}`,
        date: transferDate.toISOString().split('T')[0],
        fromWarehouse: fromWarehouse?.name || 'Warehouse A',
        toWarehouse: toWarehouse?.name || 'Warehouse B',
        items: Array.from({ length: Math.floor(Math.random() * 3) + 1 }, (_, j) => {
          const item = items[Math.floor(Math.random() * items.length)];
          const quantity = Math.floor(Math.random() * 50) + 1;
          return {
            itemId: item?.id || `item-${j}`,
            itemName: item?.name || `Item ${j + 1}`,
            quantity,
            cost: item?.cost || 100,
            totalValue: (item?.cost || 100) * quantity,
            batchNumber: `BATCH-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
            expiryDate: new Date(Date.now() + Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
          };
        }),
        status,
        priority,
        carrier: carriers[Math.floor(Math.random() * carriers.length)],
        trackingNumber: `TRK-${String(Math.floor(Math.random() * 1000000)).padStart(6, '0')}`,
        expectedDelivery: new Date(transferDate.getTime() + Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        actualDelivery: status === 'completed' ? new Date(transferDate.getTime() + Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] : undefined,
        notes: 'Transfer items between warehouses',
        internalNotes: 'Internal transfer for inventory optimization',
        createdBy: 'Admin User',
        approvedBy: status !== 'pending' ? 'Manager' : undefined,
        receivedBy: status === 'completed' ? 'Receiver' : undefined,
        createdAt: transferDate.toISOString(),
        updatedAt: new Date().toISOString()
      };
    });
    
    setTransfers(enhancedTransfers);
  };

  const filteredTransfers = transfers.filter(transfer => {
    const matchesSearch = searchTerm === '' || 
      transfer.transferNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transfer.fromWarehouse.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transfer.toWarehouse.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || transfer.status === filterStatus;
    const matchesPriority = filterPriority === 'all' || transfer.priority === filterPriority;
    const matchesWarehouse = filterWarehouse === 'all' || 
      transfer.fromWarehouse === filterWarehouse || 
      transfer.toWarehouse === filterWarehouse;
    
    let matchesDateRange = true;
    if (filterDateRange !== 'all') {
      const transferDate = new Date(transfer.date);
      const now = new Date();
      
      switch (filterDateRange) {
        case 'today':
          matchesDateRange = transferDate.toDateString() === now.toDateString();
          break;
        case 'week':
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          matchesDateRange = transferDate >= weekAgo;
          break;
        case 'month':
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          matchesDateRange = transferDate >= monthAgo;
          break;
      }
    }
    
    return matchesSearch && matchesStatus && matchesPriority && matchesWarehouse && matchesDateRange;
  });

  const getStatusColor = (status: string): "default" | "destructive" | "secondary" | "outline" => {
    switch (status) {
      case 'pending': return 'secondary';
      case 'in-transit': return 'default';
      case 'completed': return 'default';
      case 'cancelled': return 'destructive';
      default: return 'secondary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'in-transit': return <Truck className="w-4 h-4" />;
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      case 'cancelled': return <AlertCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getPriorityColor = (priority: string): "default" | "destructive" | "secondary" | "outline" => {
    switch (priority) {
      case 'low': return 'secondary';
      case 'medium': return 'default';
      case 'high': return 'destructive';
      default: return 'secondary';
    }
  };

  const addTransferItem = () => {
    if (items.length > 0) {
      const item = items[0];
      setTransferItems([...transferItems, {
        itemId: item.id,
        itemName: item.name,
        quantity: 1,
        cost: item.cost,
        totalValue: item.cost,
        batchNumber: `BATCH-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
        expiryDate: new Date(Date.now() + Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      }]);
    }
  };

  const updateTransferItem = (index: number, field: string, value: string | number) => {
    const updatedItems = [...transferItems];
    if (field === 'itemId') {
      const item = items.find(i => i.id === value);
      if (item) {
        updatedItems[index] = {
          ...updatedItems[index],
          itemId: item.id,
          itemName: item.name,
          cost: item.cost,
          totalValue: item.cost * updatedItems[index].quantity
        };
      }
    } else if (field === 'quantity') {
      updatedItems[index] = {
        ...updatedItems[index],
        quantity: parseInt(value as string) || 0,
        totalValue: updatedItems[index].cost * (parseInt(value as string) || 0)
      };
    } else {
      updatedItems[index][field] = value;
    }
    setTransferItems(updatedItems);
  };

  const removeTransferItem = (index: number) => {
    setTransferItems(transferItems.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    
    const newTransfer: StockTransfer = {
      id: Date.now().toString(),
      transferNumber: `ST-${String(1000 + transfers.length + 1).padStart(4, '0')}`,
      date: formData.get('date') as string,
      fromWarehouse: formData.get('fromWarehouse') as string,
      toWarehouse: formData.get('toWarehouse') as string,
      items: transferItems,
      status: 'pending',
      priority: formData.get('priority') as 'low' | 'medium' | 'high',
      carrier: formData.get('carrier') as string,
      trackingNumber: formData.get('trackingNumber') as string,
      expectedDelivery: formData.get('expectedDelivery') as string,
      notes: formData.get('notes') as string,
      internalNotes: formData.get('internalNotes') as string,
      createdBy: 'Admin User',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const data = getMockData();
    data.stockTransfers = [...(data.stockTransfers || []), newTransfer];
    updateMockData(data);
    setTransfers([...transfers, newTransfer]);
    
    setIsCreateDialogOpen(false);
    setTransferItems([]);
    toast({ title: 'Stock transfer created successfully' });
  };

  const handleViewDetails = (transfer: StockTransfer) => {
    setSelectedTransfer(transfer);
    setIsDetailsDialogOpen(true);
  };

  const handleEdit = (transfer: StockTransfer) => {
    setEditingTransfer(transfer);
    setTransferItems(transfer.items);
    setIsCreateDialogOpen(true);
  };

  const handleApprove = (transferId: string) => {
    const data = getMockData();
    const updatedTransfers = transfers.map(transfer => 
      transfer.id === transferId 
        ? { 
            ...transfer,
            status: 'in-transit' as 'pending' | 'in-transit' | 'completed' | 'cancelled',
            approvedBy: 'Manager',
            updatedAt: new Date().toISOString()
          }
        : transfer
    );
    data.stockTransfers = updatedTransfers;
    updateMockData(data);
    setTransfers(updatedTransfers);
    toast({ title: 'Stock transfer approved and shipped' });
  };

  const handleComplete = (transferId: string) => {
    const data = getMockData();
    const updatedTransfers = transfers.map(transfer => 
      transfer.id === transferId 
        ? { 
            ...transfer,
            status: 'completed' as 'pending' | 'in-transit' | 'completed' | 'cancelled',
            actualDelivery: new Date().toISOString().split('T')[0],
            receivedBy: 'Receiver',
            updatedAt: new Date().toISOString()
          }
        : transfer
    );
    data.stockTransfers = updatedTransfers;
    updateMockData(data);
    setTransfers(updatedTransfers);
    toast({ title: 'Stock transfer completed successfully' });
  };

  const handleCancel = (transferId: string) => {
    const data = getMockData();
    const updatedTransfers = transfers.map(transfer => 
      transfer.id === transferId 
        ? { 
            ...transfer,
            status: 'cancelled' as 'pending' | 'in-transit' | 'completed' | 'cancelled',
            updatedAt: new Date().toISOString()
          }
        : transfer
    );
    data.stockTransfers = updatedTransfers;
    updateMockData(data);
    setTransfers(updatedTransfers);
    toast({ title: 'Stock transfer cancelled successfully' });
  };

  const handleDelete = (transferId: string) => {
    const data = getMockData();
    const updatedTransfers = transfers.filter(transfer => transfer.id !== transferId);
    data.stockTransfers = updatedTransfers;
    updateMockData(data);
    setTransfers(updatedTransfers);
    toast({ title: 'Stock transfer deleted successfully' });
  };

  const handleDownloadPDF = (transfer: StockTransfer) => {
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
    pdf.text('Stock Transfer', 105, 25, { align: 'center' });
    
    // Transfer Info
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(headerFontSize);
    pdf.text(`Transfer #${transfer.transferNumber}`, 20, 60);
    
    pdf.setFontSize(normalFontSize);
    pdf.text(`Date: ${transfer.date}`, 20, 70);
    pdf.text(`Status: ${transfer.status.toUpperCase()}`, 20, 80);
    pdf.text(`Priority: ${transfer.priority.toUpperCase()}`, 20, 90);
    
    // Route Info
    pdf.setFontSize(headerFontSize);
    pdf.text('Transfer Route', 120, 60);
    pdf.setFontSize(normalFontSize);
    pdf.text(`From: ${transfer.fromWarehouse}`, 120, 70);
    pdf.text(`To: ${transfer.toWarehouse}`, 120, 80);
    
    if (transfer.carrier) {
      pdf.text(`Carrier: ${transfer.carrier}`, 120, 90);
    }
    
    // Items Table
    pdf.setFontSize(headerFontSize);
    pdf.text('Transfer Items', 20, 110);
    
    let yPosition = 120;
    pdf.setFontSize(smallFontSize);
    pdf.text('Item', 20, yPosition);
    pdf.text('Qty', 100, yPosition);
    pdf.text('Cost', 120, yPosition);
    pdf.text('Total', 150, yPosition);
    
    yPosition += 10;
    transfer.items.forEach(item => {
      pdf.text(item.itemName, 20, yPosition);
      pdf.text(item.quantity.toString(), 100, yPosition);
      pdf.text(`$${item.cost.toFixed(2)}`, 120, yPosition);
      pdf.text(`$${item.totalValue.toFixed(2)}`, 150, yPosition);
      yPosition += 8;
    });
    
    // Total
    const totalValue = transfer.items.reduce((sum, item) => sum + item.totalValue, 0);
    pdf.setFontSize(headerFontSize);
    pdf.text(`Total Value: $${totalValue.toFixed(2)}`, 150, yPosition + 10);
    
    // Footer
    pdf.setTextColor(...textGray);
    pdf.setFontSize(smallFontSize);
    pdf.text(`Generated on ${new Date().toLocaleDateString()}`, 105, 280, { align: 'center' });
    
    pdf.save(`stock-transfer-${transfer.transferNumber}.pdf`);
  };

  const handleShare = async (transfer: StockTransfer) => {
    const shareData = {
      title: `Stock Transfer ${transfer.transferNumber}`,
      text: `Transfer from ${transfer.fromWarehouse} to ${transfer.toWarehouse}`,
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        handleDownloadPDF(transfer);
      }
    } else {
      handleDownloadPDF(transfer);
    }
  };

  const stats = {
    total: transfers.length,
    pending: transfers.filter(t => t.status === 'pending').length,
    inTransit: transfers.filter(t => t.status === 'in-transit').length,
    completed: transfers.filter(t => t.status === 'completed').length,
    highPriority: transfers.filter(t => t.priority === 'high').length,
    totalValue: transfers.reduce((sum, t) => sum + t.items.reduce((itemSum, item) => itemSum + item.totalValue, 0), 0)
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
            <h1 className="text-3xl font-bold">Stock Transfers</h1>
            <p className="text-gray-600">Manage inter-warehouse stock transfers</p>
          </div>
          <Button onClick={() => {
            setEditingTransfer(null);
            setTransferItems([]);
            setIsCreateDialogOpen(true);
          }}>
            <Plus className="w-4 h-4 mr-2" />
            New Transfer
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mt-6">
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
                    <p className="text-sm text-gray-600">In Transit</p>
                    <p className="text-2xl font-bold text-blue-500">{stats.inTransit}</p>
                  </div>
                  <Truck className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }}>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Completed</p>
                    <p className="text-2xl font-bold text-green-500">{stats.completed}</p>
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
                    <p className="text-sm text-gray-600">High Priority</p>
                    <p className="text-2xl font-bold text-red-500">{stats.highPriority}</p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-red-500" />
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
                  <TrendingUp className="w-8 h-8 text-green-500" />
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
                    placeholder="Search transfers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in-transit">In Transit</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterPriority} onValueChange={setFilterPriority}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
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

      {/* Transfers Display */}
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
              {filteredTransfers.map((transfer, index) => (
                <motion.div
                  key={transfer.id}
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
                          <CardTitle className="text-lg">{transfer.transferNumber}</CardTitle>
                          <CardDescription className="text-sm">
                            {transfer.date}
                          </CardDescription>
                        </div>
                        <Badge variant={getPriorityColor(transfer.priority)}>
                          {transfer.priority}
                        </Badge>
                      </div>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center text-sm">
                          <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                          <span className="truncate">{transfer.fromWarehouse}</span>
                          <ArrowRight className="w-4 h-4 mx-2 text-gray-400" />
                          <span className="truncate">{transfer.toWarehouse}</span>
                        </div>
                        
                        <div className="flex items-center justify-between text-sm">
                          <Badge variant={getStatusColor(transfer.status)} className="text-xs">
                            {getStatusIcon(transfer.status)}
                            <span className="ml-1">{transfer.status}</span>
                          </Badge>
                          <span className="text-gray-600">
                            {transfer.items.length} items
                          </span>
                        </div>

                        {transfer.carrier && (
                          <div className="flex items-center text-sm text-gray-600">
                            <Truck className="w-4 h-4 mr-2" />
                            {transfer.carrier}
                          </div>
                        )}
                      </div>

                      <div className="flex space-x-2 pt-2 border-t">
                        <Button size="sm" variant="outline" onClick={() => handleViewDetails(transfer)} className="flex-1">
                          <Eye className="w-4 h-4 mr-1" />
                          Details
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(transfer)}>
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleShare(transfer)}>
                          <Share className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleEdit(transfer)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDelete(transfer.id)}>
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
                      <th className="text-left p-4">Transfer #</th>
                      <th className="text-left p-4">Date</th>
                      <th className="text-left p-4">Route</th>
                      <th className="text-left p-4">Items</th>
                      <th className="text-left p-4">Status</th>
                      <th className="text-left p-4">Priority</th>
                      <th className="text-left p-4">Carrier</th>
                      <th className="text-left p-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence>
                      {filteredTransfers.map((transfer, index) => (
                        <motion.tr
                          key={transfer.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          transition={{ delay: index * 0.03 }}
                          className="border-b hover:bg-gray-50"
                        >
                          <td className="p-4">
                            <div>
                              <div className="font-medium">{transfer.transferNumber}</div>
                              <div className="text-sm text-gray-600">
                                ${transfer.items.reduce((sum, item) => sum + item.totalValue, 0).toLocaleString()}
                              </div>
                            </div>
                          </td>
                          <td className="p-4">{transfer.date}</td>
                          <td className="p-4">
                            <div className="flex items-center">
                              <div className="text-sm">
                                <div>{transfer.fromWarehouse}</div>
                                <div className="text-gray-600">{transfer.toWarehouse}</div>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="text-sm">
                              {transfer.items.length} items
                              <div className="text-gray-600">
                                {transfer.items.reduce((sum, item) => sum + item.quantity, 0)} units
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <Badge variant={getStatusColor(transfer.status)} className="text-xs">
                              {getStatusIcon(transfer.status)}
                              <span className="ml-1">{transfer.status}</span>
                            </Badge>
                          </td>
                          <td className="p-4">
                            <Badge variant={getPriorityColor(transfer.priority)} className="text-xs">
                              {transfer.priority}
                            </Badge>
                          </td>
                          <td className="p-4 text-sm">{transfer.carrier || '-'}</td>
                          <td className="p-4">
                            <div className="flex space-x-2">
                              <Button size="sm" variant="outline" onClick={() => handleViewDetails(transfer)}>
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(transfer)}>
                                <Download className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleShare(transfer)}>
                                <Share className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleEdit(transfer)}>
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="destructive" onClick={() => handleDelete(transfer.id)}>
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
              {editingTransfer ? 'Edit Stock Transfer' : 'Create New Stock Transfer'}
            </DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="date">Transfer Date *</Label>
                <Input
                  id="date"
                  name="date"
                  type="date"
                  defaultValue={editingTransfer?.date || new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
              <div>
                <Label htmlFor="priority">Priority *</Label>
                <Select name="priority" defaultValue={editingTransfer?.priority || 'medium'}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {priorities.map(priority => (
                      <SelectItem key={priority.value} value={priority.value}>
                        {priority.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="fromWarehouse">From Warehouse *</Label>
                <Select name="fromWarehouse" defaultValue={editingTransfer?.fromWarehouse}>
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
                <Select name="toWarehouse" defaultValue={editingTransfer?.toWarehouse}>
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

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="carrier">Carrier</Label>
                <Select name="carrier" defaultValue={editingTransfer?.carrier}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select carrier" />
                  </SelectTrigger>
                  <SelectContent>
                    {carriers.map(carrier => (
                      <SelectItem key={carrier} value={carrier}>
                        {carrier}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="expectedDelivery">Expected Delivery</Label>
                <Input
                  id="expectedDelivery"
                  name="expectedDelivery"
                  type="date"
                  defaultValue={editingTransfer?.expectedDelivery}
                />
              </div>
            </div>

            <div>
              <Label>Transfer Items</Label>
              <div className="border rounded-lg p-4 space-y-2">
                {transferItems.map((item, index) => (
                  <div key={index} className="flex gap-2 items-center">
                    <Select 
                      value={item.itemId} 
                      onValueChange={(value) => updateTransferItem(index, 'itemId', value)}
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
                      placeholder="Qty"
                      value={item.quantity}
                      onChange={(e) => updateTransferItem(index, 'quantity', e.target.value)}
                      className="w-20"
                      min="1"
                    />
                    <Input
                      placeholder="Batch"
                      value={item.batchNumber}
                      onChange={(e) => updateTransferItem(index, 'batchNumber', e.target.value)}
                      className="w-24"
                    />
                    <Input
                      type="date"
                      value={item.expiryDate}
                      onChange={(e) => updateTransferItem(index, 'expiryDate', e.target.value)}
                      className="w-32"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeTransferItem(index)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={addTransferItem}
                  className="w-full"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Item
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="trackingNumber">Tracking Number</Label>
                <Input
                  id="trackingNumber"
                  name="trackingNumber"
                  placeholder="TRK-123456"
                  defaultValue={editingTransfer?.trackingNumber}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                name="notes"
                placeholder="Additional notes..."
                defaultValue={editingTransfer?.notes}
              />
            </div>

            <div>
              <Label htmlFor="internalNotes">Internal Notes</Label>
              <Textarea
                id="internalNotes"
                name="internalNotes"
                placeholder="Internal notes..."
                defaultValue={editingTransfer?.internalNotes}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                {editingTransfer ? 'Update Transfer' : 'Create Transfer'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Details Dialog */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Stock Transfer Details</DialogTitle>
          </DialogHeader>
          
          {selectedTransfer && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Transfer Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Transfer #:</span>
                      <span className="font-medium">{selectedTransfer.transferNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Date:</span>
                      <span className="font-medium">{selectedTransfer.date}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Status:</span>
                      <Badge variant={getStatusColor(selectedTransfer.status)}>
                        {getStatusIcon(selectedTransfer.status)}
                        <span className="ml-1">{selectedTransfer.status}</span>
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Priority:</span>
                      <Badge variant={getPriorityColor(selectedTransfer.priority)}>
                        {selectedTransfer.priority}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Route Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">From:</span>
                      <span className="font-medium">{selectedTransfer.fromWarehouse}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">To:</span>
                      <span className="font-medium">{selectedTransfer.toWarehouse}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Carrier:</span>
                      <span className="font-medium">{selectedTransfer.carrier || '-'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tracking:</span>
                      <span className="font-medium">{selectedTransfer.trackingNumber || '-'}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Transfer Items</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-2">Item</th>
                          <th className="text-left p-2">Quantity</th>
                          <th className="text-left p-2">Cost</th>
                          <th className="text-left p-2">Total</th>
                          <th className="text-left p-2">Batch</th>
                          <th className="text-left p-2">Expiry</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedTransfer.items.map((item, index) => (
                          <tr key={index} className="border-b">
                            <td className="p-2">{item.itemName}</td>
                            <td className="p-2">{item.quantity}</td>
                            <td className="p-2">${item.cost.toFixed(2)}</td>
                            <td className="p-2">${item.totalValue.toFixed(2)}</td>
                            <td className="p-2">{item.batchNumber || '-'}</td>
                            <td className="p-2">{item.expiryDate || '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr>
                          <td colSpan={3} className="p-2 font-medium">Total:</td>
                          <td className="p-2 font-medium">
                            ${selectedTransfer.items.reduce((sum, item) => sum + item.totalValue, 0).toFixed(2)}
                          </td>
                          <td colSpan={2}></td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </CardContent>
              </Card>

              {selectedTransfer.notes && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Notes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p>{selectedTransfer.notes}</p>
                  </CardContent>
                </Card>
              )}

              <div className="flex justify-between">
                <div className="flex gap-2">
                  {selectedTransfer.status === 'pending' && (
                    <Button onClick={() => handleApprove(selectedTransfer.id)}>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Approve & Ship
                    </Button>
                  )}
                  {selectedTransfer.status === 'in-transit' && (
                    <Button onClick={() => handleComplete(selectedTransfer.id)}>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Mark as Received
                    </Button>
                  )}
                  {selectedTransfer.status !== 'completed' && selectedTransfer.status !== 'cancelled' && (
                    <Button variant="outline" onClick={() => handleCancel(selectedTransfer.id)}>
                      <AlertCircle className="w-4 h-4 mr-2" />
                      Cancel
                    </Button>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => handleDownloadPDF(selectedTransfer)}>
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </Button>
                  <Button variant="outline" onClick={() => handleShare(selectedTransfer)}>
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

export default Transfers;

const mockTransfers: StockTransfer[] = [
  {
    id: '1',
    transferNumber: 'TRF-2024-001',
    fromWarehouseId: '1',
    toWarehouseId: '2',
    status: 'completed',
    transferDate: new Date('2024-01-15'),
    notes: 'Urgent stock replenishment for Dubai branch',
    createdAt: new Date('2024-01-15'),
    createdBy: '1'
  },
  {
    id: '2',
    transferNumber: 'TRF-2024-002',
    fromWarehouseId: '1',
    toWarehouseId: '3',
    status: 'in-transit',
    transferDate: new Date('2024-01-18'),
    notes: 'Regular inventory rotation',
    createdAt: new Date('2024-01-18'),
    createdBy: '1'
  },
  {
    id: '3',
    transferNumber: 'TRF-2024-003',
    fromWarehouseId: '2',
    toWarehouseId: '1',
    status: 'pending',
    transferDate: new Date('2024-01-20'),
    notes: 'Return of excess stock',
    createdAt: new Date('2024-01-20'),
    createdBy: '1'
  },
];

const mockTransferItems: StockTransferItem[] = [
  {
    id: '1',
    transferId: '1',
    itemId: '1',
    quantity: 25,
    createdAt: new Date('2024-01-15')
  },
  {
    id: '2',
    transferId: '1',
    itemId: '2',
    quantity: 50,
    createdAt: new Date('2024-01-15')
  }
];

const mockWarehouses = [
  { id: '1', name: 'Main Warehouse - Dubai', address: 'Dubai Industrial Area' },
  { id: '2', name: 'Branch Warehouse - Abu Dhabi', address: 'Abu Dhabi Commercial Center' },
  { id: '3', name: 'Branch Warehouse - Sharjah', address: 'Sharjah Free Zone' }
];

const mockItems = [
  { id: '1', name: 'Laptop Dell XPS 15', code: 'LP001', stock: 100 },
  { id: '2', name: 'Mouse Wireless', code: 'MS001', stock: 200 },
  { id: '3', name: 'Keyboard Mechanical', code: 'KB001', stock: 150 }
];

