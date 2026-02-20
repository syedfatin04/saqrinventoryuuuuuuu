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
  requestedBy: string;
  approvedBy?: string;
  shippedBy?: string;
  receivedBy?: string;
  requestDate: string;
  approvedDate?: string;
  shippedDate?: string;
  expectedDeliveryDate?: string;
  receivedDate?: string;
  trackingNumber?: string;
  carrier?: string;
  notes?: string;
  internalNotes?: string;
  totalItems: number;
  totalValue: number;
  createdAt?: string;
  updatedAt?: string;
}

const StockTransfers = () => {
  const [stockTransfers, setStockTransfers] = useState<StockTransfer[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [selectedTransfer, setSelectedTransfer] = useState<StockTransfer | null>(null);
  const [editingTransfer, setEditingTransfer] = useState<StockTransfer | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterWarehouse, setFilterWarehouse] = useState<string>('all');
  const [filterDateRange, setFilterDateRange] = useState<string>('all');
  const [formData, setFormData] = useState({
    fromWarehouse: '',
    toWarehouse: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
    expectedDeliveryDate: '',
    carrier: '',
    trackingNumber: '',
    notes: '',
    internalNotes: ''
  });
  const [transferItems, setTransferItems] = useState<{
    itemId: string;
    itemName: string;
    quantity: number;
    cost: number;
    totalValue: number;
    batchNumber?: string;
    expiryDate?: string;
  }[]>([]);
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
    
    // Generate enhanced stock transfer data
    const transfers: StockTransfer[] = [];
    let transferCounter = 1;
    
    // Generate sample transfers for the last 30 days
    for (let i = 0; i < 30; i++) {
      const fromWarehouse = data.warehouses?.[Math.floor(Math.random() * (data.warehouses?.length || 1))];
      const toWarehouse = data.warehouses?.[Math.floor(Math.random() * (data.warehouses?.length || 1))];
      const status: 'pending' | 'in-transit' | 'completed' | 'cancelled' = ['pending', 'in-transit', 'completed', 'cancelled'][Math.floor(Math.random() * 4)] as 'pending' | 'in-transit' | 'completed' | 'cancelled';
      const priority: 'low' | 'medium' | 'high' = ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as 'low' | 'medium' | 'high';
      
      const transferDate = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
      
      // Generate transfer items
      const numItems = Math.floor(Math.random() * 5) + 1;
      const transferItemList = [];
      let totalItems = 0;
      let totalValue = 0;
      
      for (let j = 0; j < numItems; j++) {
        const item = data.items?.[Math.floor(Math.random() * (data.items?.length || 1))];
        const quantity = Math.floor(Math.random() * 50) + 1;
        const cost = item?.cost || 10;
        const itemTotal = quantity * cost;
        
        transferItemList.push({
          itemId: item?.id || '1',
          itemName: item?.name || 'Sample Item',
          quantity,
          cost,
          totalValue: itemTotal,
          batchNumber: `BATCH-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
          expiryDate: new Date(Date.now() + Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        });
        
        totalItems += quantity;
        totalValue += itemTotal;
      }
      
      transfers.push({
        id: `TRF${String(transferCounter).padStart(5, '0')}`,
        transferNumber: `TRF-${String(transferCounter).padStart(4, '0')}`,
        fromWarehouse: fromWarehouse?.name || 'Warehouse A',
        toWarehouse: toWarehouse?.name || 'Warehouse B',
        items: transferItemList,
        status,
        priority,
        requestedBy: ['John Smith', 'Sarah Johnson', 'Mike Wilson'][Math.floor(Math.random() * 3)],
        approvedBy: status !== 'pending' ? ['Alice Brown', 'Bob Davis'][Math.floor(Math.random() * 2)] : undefined,
        shippedBy: status === 'in-transit' || status === 'completed' ? ['Carol White', 'David Green'][Math.floor(Math.random() * 2)] : undefined,
        receivedBy: status === 'completed' ? ['Emma Black', 'Frank White'][Math.floor(Math.random() * 2)] : undefined,
        requestDate: transferDate.toISOString().split('T')[0],
        approvedDate: status !== 'pending' ? new Date(transferDate.getTime() + Math.random() * 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] : undefined,
        shippedDate: status === 'in-transit' || status === 'completed' ? new Date(transferDate.getTime() + Math.random() * 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] : undefined,
        expectedDeliveryDate: new Date(transferDate.getTime() + Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        receivedDate: status === 'completed' ? new Date(transferDate.getTime() + Math.random() * 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] : undefined,
        trackingNumber: `TRK${String(Math.floor(Math.random() * 1000000)).padStart(7, '0')}`,
        carrier: carriers[Math.floor(Math.random() * carriers.length)],
        notes: 'Standard stock transfer between warehouses',
        internalNotes: 'Processed through automated system',
        totalItems,
        totalValue,
        createdAt: transferDate.toISOString(),
        updatedAt: transferDate.toISOString()
      });
      
      transferCounter++;
    }
    
    setStockTransfers(transfers.sort((a, b) => new Date(b.requestDate).getTime() - new Date(a.requestDate).getTime()));
  };

  const totalTransfers = stockTransfers.length;
  const pendingTransfers = stockTransfers.filter(t => t.status === 'pending').length;
  const inTransitTransfers = stockTransfers.filter(t => t.status === 'in-transit').length;
  const completedTransfers = stockTransfers.filter(t => t.status === 'completed').length;
  const highPriorityTransfers = stockTransfers.filter(t => t.priority === 'high').length;
  const totalValue = stockTransfers.reduce((sum, t) => sum + t.totalValue, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = getMockData();
    
    if (transferItems.length === 0) {
      toast({ title: 'Please add at least one item to transfer', variant: 'destructive' });
      return;
    }
    
    const totalItems = transferItems.reduce((sum, item) => sum + item.quantity, 0);
    const totalValue = transferItems.reduce((sum, item) => sum + item.totalValue, 0);
    
    const newTransfer: StockTransfer = {
      id: Date.now().toString(),
      transferNumber: `TRF-${String(stockTransfers.length + 1).padStart(4, '0')}`,
      fromWarehouse: formData.fromWarehouse,
      toWarehouse: formData.toWarehouse,
      items: transferItems,
      status: 'pending',
      priority: formData.priority,
      requestedBy: 'Current User',
      requestDate: new Date().toISOString().split('T')[0],
      expectedDeliveryDate: formData.expectedDeliveryDate,
      trackingNumber: formData.trackingNumber,
      carrier: formData.carrier,
      notes: formData.notes,
      internalNotes: formData.internalNotes,
      totalItems,
      totalValue,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    data.stockTransfers = [...stockTransfers, newTransfer];
    updateMockData(data);
    setStockTransfers([...stockTransfers, newTransfer]);
    toast({ title: 'Stock transfer created successfully' });
    
    setIsDialogOpen(false);
    setEditingTransfer(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      fromWarehouse: '',
      toWarehouse: '',
      priority: 'medium',
      expectedDeliveryDate: '',
      carrier: '',
      trackingNumber: '',
      notes: '',
      internalNotes: ''
    });
    setTransferItems([]);
  };

  const handleEdit = (transfer: StockTransfer) => {
    setEditingTransfer(transfer);
    setFormData({
      fromWarehouse: transfer.fromWarehouse,
      toWarehouse: transfer.toWarehouse,
      priority: transfer.priority,
      expectedDeliveryDate: transfer.expectedDeliveryDate || '',
      carrier: transfer.carrier || '',
      trackingNumber: transfer.trackingNumber || '',
      notes: transfer.notes || '',
      internalNotes: transfer.internalNotes || ''
    });
    setTransferItems(transfer.items);
    setIsDialogOpen(true);
  };

  const handleViewDetails = (transfer: StockTransfer) => {
    setSelectedTransfer(transfer);
    setIsDetailsDialogOpen(true);
  };

  const handleApprove = (transferId: string) => {
    const data = getMockData();
    const updatedTransfers = stockTransfers.map(transfer => 
      transfer.id === transferId 
        ? { 
            ...transfer,
            status: 'in-transit' as 'pending' | 'in-transit' | 'completed' | 'cancelled',
            approvedBy: 'Current User',
            approvedDate: new Date().toISOString().split('T')[0],
            shippedBy: 'Current User',
            shippedDate: new Date().toISOString().split('T')[0],
            updatedAt: new Date().toISOString()
          }
        : transfer
    );
    data.stockTransfers = updatedTransfers;
    updateMockData(data);
    setStockTransfers(updatedTransfers);
    toast({ title: 'Stock transfer approved and shipped successfully' });
  };

  const handleComplete = (transferId: string) => {
    const data = getMockData();
    const updatedTransfers = stockTransfers.map(transfer => 
      transfer.id === transferId 
        ? { 
            ...transfer,
            status: 'completed' as 'pending' | 'in-transit' | 'completed' | 'cancelled',
            receivedBy: 'Current User',
            receivedDate: new Date().toISOString().split('T')[0],
            updatedAt: new Date().toISOString()
          }
        : transfer
    );
    data.stockTransfers = updatedTransfers;
    updateMockData(data);
    setStockTransfers(updatedTransfers);
    toast({ title: 'Stock transfer completed successfully' });
  };

  const handleCancel = (transferId: string) => {
    const data = getMockData();
    const updatedTransfers = stockTransfers.map(transfer => 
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
    setStockTransfers(updatedTransfers);
    toast({ title: 'Stock transfer cancelled successfully' });
  };

  const handleDelete = (transferId: string) => {
    const data = getMockData();
    const updatedTransfers = stockTransfers.filter(transfer => transfer.id !== transferId);
    data.stockTransfers = updatedTransfers;
    updateMockData(data);
    setStockTransfers(updatedTransfers);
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
    const primaryColor = [59, 130, 246]; // Blue
    const grayColor = [107, 114, 128];
    const lightGrayColor = [229, 231, 235];
    
    // Add header
    pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.rect(0, 0, 210, 40, 'F');
    
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(titleFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('STOCK TRANSFER', 20, 25);
    
    pdf.setFontSize(headerFontSize);
    pdf.text(`#${transfer.transferNumber}`, 150, 25);
    
    // Reset text color
    pdf.setTextColor(0, 0, 0);
    
    // Transfer details
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Transfer Details', 20, 55);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Transfer Number: ${transfer.transferNumber}`, 20, 65);
    pdf.text(`Status: ${transfer.status.toUpperCase()}`, 20, 70);
    pdf.text(`Priority: ${transfer.priority.toUpperCase()}`, 20, 75);
    pdf.text(`Request Date: ${new Date(transfer.requestDate).toLocaleDateString()}`, 20, 80);
    
    // Warehouse information
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Warehouse Information', 20, 95);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`From: ${transfer.fromWarehouse}`, 20, 105);
    pdf.text(`To: ${transfer.toWarehouse}`, 20, 110);
    
    // Items table
    let yPosition = 125;
    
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
    
    transfer.items.forEach((item, index) => {
      const description = item.itemName;
      pdf.text(description.substring(0, 30), 25, yPosition);
      pdf.text(item.quantity.toString(), 100, yPosition);
      pdf.text(`AED ${item.cost.toFixed(2)}`, 130, yPosition);
      pdf.text(`AED ${item.totalValue.toFixed(2)}`, 165, yPosition);
      yPosition += 8;
      
      // Add batch number in smaller font
      if (item.batchNumber) {
        pdf.setFontSize(smallFontSize);
        pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
        pdf.text(`Batch: ${item.batchNumber}`, 25, yPosition);
        yPosition += 5;
        pdf.setTextColor(0, 0, 0);
        pdf.setFontSize(normalFontSize);
      }
    });
    
    // Summary section
    yPosition += 10;
    pdf.setDrawColor(grayColor[0], grayColor[1], grayColor[2]);
    pdf.line(20, yPosition - 5, 190, yPosition - 5);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Total Items:`, 140, yPosition + 5);
    pdf.text(`${transfer.totalItems}`, 165, yPosition + 5);
    
    yPosition += 8;
    pdf.text(`Total Value:`, 140, yPosition + 5);
    pdf.text(`AED ${transfer.totalValue.toFixed(2)}`, 165, yPosition + 5);
    
    // Total
    yPosition += 10;
    pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.rect(135, yPosition, 55, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('TOTAL:', 140, yPosition + 5);
    pdf.text(`AED ${transfer.totalValue.toFixed(2)}`, 165, yPosition + 5);
    
    // Footer
    const pageHeight = pdf.internal.pageSize.height;
    pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
    pdf.rect(0, pageHeight - 20, 210, 20, 'F');
    
    pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
    pdf.setFontSize(smallFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Generated on ${new Date().toLocaleDateString()}`, 20, pageHeight - 15);
    pdf.text('SAQR BLOOM STOCK TRANSFER SYSTEM', 105, pageHeight - 15, { align: 'center' });
    
    // Save the PDF
    pdf.save(`StockTransfer_${transfer.transferNumber}.pdf`);
    
    toast({
      title: "PDF downloaded",
      description: `Stock transfer ${transfer.transferNumber} has been downloaded as PDF.`
    });
  };

  const handleShare = async (transfer: StockTransfer) => {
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
      pdf.text('STOCK TRANSFER', 20, 25);
      
      pdf.setFontSize(headerFontSize);
      pdf.text(`#${transfer.transferNumber}`, 150, 25);
      
      // Reset text color
      pdf.setTextColor(0, 0, 0);
      
      // Transfer details
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Transfer Details', 20, 55);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Transfer Number: ${transfer.transferNumber}`, 20, 65);
      pdf.text(`Status: ${transfer.status.toUpperCase()}`, 20, 70);
      pdf.text(`Priority: ${transfer.priority.toUpperCase()}`, 20, 75);
      pdf.text(`Request Date: ${new Date(transfer.requestDate).toLocaleDateString()}`, 20, 80);
      
      // Warehouse information
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Warehouse Information', 20, 95);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`From: ${transfer.fromWarehouse}`, 20, 105);
      pdf.text(`To: ${transfer.toWarehouse}`, 20, 110);
      
      // Items table
      let yPosition = 125;
      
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
      
      transfer.items.forEach((item, index) => {
        const description = item.itemName;
        pdf.text(description.substring(0, 30), 25, yPosition);
        pdf.text(item.quantity.toString(), 100, yPosition);
        pdf.text(`AED ${item.cost.toFixed(2)}`, 130, yPosition);
        pdf.text(`AED ${item.totalValue.toFixed(2)}`, 165, yPosition);
        yPosition += 8;
        
        // Add batch number in smaller font
        if (item.batchNumber) {
          pdf.setFontSize(smallFontSize);
          pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
          pdf.text(`Batch: ${item.batchNumber}`, 25, yPosition);
          yPosition += 5;
          pdf.setTextColor(0, 0, 0);
          pdf.setFontSize(normalFontSize);
        }
      });
      
      // Summary section
      yPosition += 10;
      pdf.setDrawColor(grayColor[0], grayColor[1], grayColor[2]);
      pdf.line(20, yPosition - 5, 190, yPosition - 5);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Total Items:`, 140, yPosition + 5);
      pdf.text(`${transfer.totalItems}`, 165, yPosition + 5);
      
      yPosition += 8;
      pdf.text(`Total Value:`, 140, yPosition + 5);
      pdf.text(`AED ${transfer.totalValue.toFixed(2)}`, 165, yPosition + 5);
      
      // Total
      yPosition += 10;
      pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      pdf.rect(135, yPosition, 55, 8, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('TOTAL:', 140, yPosition + 5);
      pdf.text(`AED ${transfer.totalValue.toFixed(2)}`, 165, yPosition + 5);
      
      // Footer
      const pageHeight = pdf.internal.pageSize.height;
      pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
      pdf.rect(0, pageHeight - 20, 210, 20, 'F');
      
      pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
      pdf.setFontSize(smallFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Generated on ${new Date().toLocaleDateString()}`, 20, pageHeight - 15);
      pdf.text('SAQR BLOOM STOCK TRANSFER SYSTEM', 105, pageHeight - 15, { align: 'center' });
      pdf.text('Page 1 of 1', 105, pageHeight - 10, { align: 'center' });
      
      // Convert PDF to blob
      const pdfBlob = pdf.output('blob');
      const pdfFile = new File([pdfBlob], `StockTransfer_${transfer.transferNumber}.pdf`, { type: 'application/pdf' });
      
      // Check if Web Share API is available and supports file sharing
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          title: `Stock Transfer ${transfer.transferNumber}`,
          text: `Stock Transfer ${transfer.transferNumber} from ${transfer.fromWarehouse} to ${transfer.toWarehouse} - ${transfer.totalItems} items`,
          files: [pdfFile]
        });
        
        toast({
          title: "PDF shared successfully",
          description: `Stock transfer ${transfer.transferNumber} PDF has been shared.`
        });
      } else {
        // Fallback: Download the PDF
        pdf.save(`StockTransfer_${transfer.transferNumber}.pdf`);
        
        toast({
          title: "PDF downloaded",
          description: `Stock transfer ${transfer.transferNumber} PDF has been downloaded. Share functionality not supported on this device.`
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

  const filteredTransfers = stockTransfers.filter(transfer => {
    const matchesSearch = transfer.transferNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transfer.fromWarehouse.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transfer.toWarehouse.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transfer.trackingNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || transfer.status === filterStatus;
    const matchesPriority = filterPriority === 'all' || transfer.priority === filterPriority;
    
    let matchesWarehouse = true;
    if (filterWarehouse !== 'all') {
      matchesWarehouse = transfer.fromWarehouse === filterWarehouse || transfer.toWarehouse === filterWarehouse;
    }
    
    let matchesDateRange = true;
    if (filterDateRange !== 'all') {
      const transferDate = new Date(transfer.requestDate);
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
          itemId: value as string, 
          itemName: item.name,
          cost: item.cost,
          totalValue: item.cost * updatedItems[index].quantity
        };
      }
    } else if (field === 'quantity') {
      const quantity = parseInt(value.toString()) || 0;
      updatedItems[index] = { 
        ...updatedItems[index], 
        quantity,
        totalValue: updatedItems[index].cost * quantity
      };
    } else {
      updatedItems[index] = { ...updatedItems[index], [field]: value };
    }
    setTransferItems(updatedItems);
  };

  const removeTransferItem = (index: number) => {
    setTransferItems(transferItems.filter((_, i) => i !== index));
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
            <h1 className="text-3xl font-bold gradient-text">Stock Transfers</h1>
            <p className="text-muted-foreground mt-1">Manage stock transfers between warehouses</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => {
                setEditingTransfer(null);
                resetForm();
              }}>
                <Plus className="w-4 h-4 mr-2" />
                New Transfer
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingTransfer ? 'Edit Stock Transfer' : 'Create New Stock Transfer'}</DialogTitle>
                <DialogDescription>
                  {editingTransfer ? 'Update stock transfer information' : 'Create a new stock transfer between warehouses'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-6">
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

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="priority">Priority *</Label>
                    <Select value={formData.priority} onValueChange={(value: any) => setFormData({ ...formData, priority: value })}>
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
                  <div>
                    <Label htmlFor="expectedDeliveryDate">Expected Delivery Date</Label>
                    <Input
                      id="expectedDeliveryDate"
                      type="date"
                      value={formData.expectedDeliveryDate}
                      onChange={(e) => setFormData({ ...formData, expectedDeliveryDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="carrier">Carrier</Label>
                    <Select value={formData.carrier} onValueChange={(value) => setFormData({ ...formData, carrier: value })}>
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
                </div>

                <div>
                  <Label htmlFor="trackingNumber">Tracking Number</Label>
                  <Input
                    id="trackingNumber"
                    value={formData.trackingNumber}
                    onChange={(e) => setFormData({ ...formData, trackingNumber: e.target.value })}
                    placeholder="TRK1234567"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-4">
                    <Label className="text-base font-medium">Transfer Items</Label>
                    <Button type="button" variant="outline" size="sm" onClick={addTransferItem}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Item
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {transferItems.map((item, index) => (
                      <div key={index} className="flex gap-2 items-center">
                        <Select value={item.itemId} onValueChange={(value) => updateTransferItem(index, 'itemId', value)}>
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
                          onChange={(e) => updateTransferItem(index, 'quantity', parseInt(e.target.value) || 0)}
                          className="w-20"
                        />
                        <Input
                          type="number"
                          placeholder="Cost"
                          value={item.cost}
                          onChange={(e) => updateTransferItem(index, 'cost', parseFloat(e.target.value) || 0)}
                          className="w-24"
                        />
                        <Input
                          type="number"
                          placeholder="Total"
                          value={item.totalValue}
                          readOnly
                          className="w-24 bg-muted"
                        />
                        <Button type="button" variant="outline" size="sm" onClick={() => removeTransferItem(index)}>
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
                    {editingTransfer ? 'Update' : 'Create'} Transfer
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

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
                  <RefreshCw className="h-8 w-8 text-blue-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Total Transfers</p>
                    <p className="text-2xl font-bold">{totalTransfers}</p>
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
                    <p className="text-2xl font-bold text-orange-600">{pendingTransfers}</p>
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
                  <Truck className="h-8 w-8 text-purple-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">In Transit</p>
                    <p className="text-2xl font-bold text-purple-600">{inTransitTransfers}</p>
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
                  <CheckCircle className="h-8 w-8 text-green-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Completed</p>
                    <p className="text-2xl font-bold text-green-600">{completedTransfers}</p>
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
                  <AlertTriangle className="h-8 w-8 text-red-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">High Priority</p>
                    <p className="text-2xl font-bold text-red-600">{highPriorityTransfers}</p>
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
                placeholder="Search transfers by number, warehouse, or tracking..."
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
                <SelectItem value="in-transit">In Transit</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterPriority} onValueChange={(value) => setFilterPriority(value)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priority</SelectItem>
                {priorities.map(priority => (
                  <SelectItem key={priority.value} value={priority.value}>
                    {priority.label}
                  </SelectItem>
                ))}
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
            {filteredTransfers.map((transfer, i) => (
              <motion.div
                key={transfer.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <RefreshCw className="w-5 h-5 text-blue-600" />
                          {transfer.transferNumber}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-1 mt-1">
                          <MapPin className="w-3 h-3" />
                          {transfer.fromWarehouse} → {transfer.toWarehouse}
                        </CardDescription>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Badge variant={getStatusColor(transfer.status)} className="text-xs">
                          {getStatusIcon(transfer.status)}
                          <span className="ml-1">{transfer.status.toUpperCase()}</span>
                        </Badge>
                        <Badge variant={getPriorityColor(transfer.priority)} className="text-xs">
                          {transfer.priority.toUpperCase()}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Items:</span>
                        <span className="font-semibold">{transfer.totalItems} items</span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Value:</span>
                        <span className="font-semibold text-blue-600">AED {transfer.totalValue.toLocaleString()}</span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Request Date:</span>
                        <span className="font-medium">{new Date(transfer.requestDate).toLocaleDateString()}</span>
                      </div>

                      {transfer.expectedDeliveryDate && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Expected:</span>
                          <span className="font-medium">{new Date(transfer.expectedDeliveryDate).toLocaleDateString()}</span>
                        </div>
                      )}

                      {transfer.trackingNumber && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Truck className="w-3 h-3" />
                          Tracking: {transfer.trackingNumber}
                        </div>
                      )}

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
                      <th className="text-left p-4 font-medium">Transfer #</th>
                      <th className="text-left p-4 font-medium">Route</th>
                      <th className="text-left p-4 font-medium">Items</th>
                      <th className="text-left p-4 font-medium">Value</th>
                      <th className="text-left p-4 font-medium">Priority</th>
                      <th className="text-left p-4 font-medium">Date</th>
                      <th className="text-left p-4 font-medium">Status</th>
                      <th className="text-left p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransfers.map((transfer, i) => (
                      <motion.tr
                        key={transfer.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="border-b hover:bg-muted/30 transition-colors"
                      >
                        <td className="p-4">
                          <div className="font-medium flex items-center gap-2">
                            <RefreshCw className="w-4 h-4 text-blue-600" />
                            {transfer.transferNumber}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {transfer.trackingNumber}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="text-sm">
                            <div>{transfer.fromWarehouse}</div>
                            <div className="text-muted-foreground flex items-center gap-1">
                              <ArrowRight className="w-3 h-3" />
                              {transfer.toWarehouse}
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-medium">{transfer.totalItems} items</div>
                        </td>
                        <td className="p-4">
                          <div className="font-semibold text-blue-600">
                            AED {transfer.totalValue.toLocaleString()}
                          </div>
                        </td>
                        <td className="p-4">
                          <Badge variant={getPriorityColor(transfer.priority)} className="text-xs">
                            {transfer.priority.toUpperCase()}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="text-sm">{new Date(transfer.requestDate).toLocaleDateString()}</div>
                          {transfer.expectedDeliveryDate && (
                            <div className="text-xs text-muted-foreground">
                              Expected: {new Date(transfer.expectedDeliveryDate).toLocaleDateString()}
                            </div>
                          )}
                        </td>
                        <td className="p-4">
                          <Badge variant={getStatusColor(transfer.status)} className="text-xs">
                            {getStatusIcon(transfer.status)}
                            <span className="ml-1">{transfer.status.toUpperCase()}</span>
                          </Badge>
                        </td>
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
                  </tbody>
                </table>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Transfer Details Dialog */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-blue-600" />
              Stock Transfer Details
            </DialogTitle>
            <DialogDescription>
              Complete stock transfer information and tracking details
            </DialogDescription>
          </DialogHeader>
          
          {selectedTransfer && (
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Transfer Information</h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Transfer Number</Label>
                      <p className="font-medium">{selectedTransfer.transferNumber}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Status</Label>
                      <p className="font-medium">
                        <Badge variant={getStatusColor(selectedTransfer.status)}>
                          {getStatusIcon(selectedTransfer.status)}
                          <span className="ml-1">{selectedTransfer.status.toUpperCase()}</span>
                        </Badge>
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Priority</Label>
                      <p className="font-medium">
                        <Badge variant={getPriorityColor(selectedTransfer.priority)}>
                          {selectedTransfer.priority.toUpperCase()}
                        </Badge>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Dates & Tracking</h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Request Date</Label>
                      <p className="font-medium flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {new Date(selectedTransfer.requestDate).toLocaleDateString()}
                      </p>
                    </div>
                    {selectedTransfer.expectedDeliveryDate && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Expected Delivery</Label>
                        <p className="font-medium">{new Date(selectedTransfer.expectedDeliveryDate).toLocaleDateString()}</p>
                      </div>
                    )}
                    {selectedTransfer.trackingNumber && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Tracking Number</Label>
                        <p className="font-medium font-mono">{selectedTransfer.trackingNumber}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Route Information */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Route Information</h3>
                <div className="p-4 bg-muted/50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <Building2 className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                        <p className="font-medium">{selectedTransfer.fromWarehouse}</p>
                        <p className="text-sm text-muted-foreground">Source</p>
                      </div>
                      <ArrowRight className="w-6 h-6 text-blue-600" />
                      <div className="text-center">
                        <Building2 className="w-8 h-8 text-green-600 mx-auto mb-2" />
                        <p className="font-medium">{selectedTransfer.toWarehouse}</p>
                        <p className="text-sm text-muted-foreground">Destination</p>
                      </div>
                    </div>
                  </div>
                  {selectedTransfer.carrier && (
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-sm text-muted-foreground">Carrier: {selectedTransfer.carrier}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Items Table */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Transfer Items</h3>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left p-3 font-medium">Item</th>
                        <th className="text-left p-3 font-medium">Quantity</th>
                        <th className="text-left p-3 font-medium">Unit Cost</th>
                        <th className="text-left p-3 font-medium">Total Value</th>
                        <th className="text-left p-3 font-medium">Batch</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedTransfer.items.map((item, index) => (
                        <tr key={index} className="border-t">
                          <td className="p-3">
                            <div className="font-medium">{item.itemName}</div>
                          </td>
                          <td className="p-3">{item.quantity}</td>
                          <td className="p-3">AED {item.cost.toFixed(2)}</td>
                          <td className="p-3 font-semibold">AED {item.totalValue.toFixed(2)}</td>
                          <td className="p-3">
                            <div className="text-sm font-mono">{item.batchNumber || 'N/A'}</div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-muted/30">
                      <tr className="border-t">
                        <td colSpan={2} className="p-3 font-semibold">Total Items</td>
                        <td className="p-3 font-semibold">{selectedTransfer.totalItems}</td>
                        <td></td>
                        <td></td>
                      </tr>
                      <tr className="border-t bg-blue-50">
                        <td colSpan={3} className="p-3 font-bold text-blue-600">Total Value</td>
                        <td className="p-3 font-bold text-blue-600">AED {selectedTransfer.totalValue.toFixed(2)}</td>
                        <td></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* People Information */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">People Information</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Requested By</Label>
                      <p className="font-medium flex items-center gap-2">
                        <User className="w-4 h-4" />
                        {selectedTransfer.requestedBy}
                      </p>
                    </div>
                    {selectedTransfer.approvedBy && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Approved By</Label>
                        <p className="font-medium">{selectedTransfer.approvedBy}</p>
                      </div>
                    )}
                  </div>
                  <div className="space-y-3">
                    {selectedTransfer.shippedBy && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Shipped By</Label>
                        <p className="font-medium">{selectedTransfer.shippedBy}</p>
                      </div>
                    )}
                    {selectedTransfer.receivedBy && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Received By</Label>
                        <p className="font-medium">{selectedTransfer.receivedBy}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Notes */}
              {selectedTransfer.notes && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">Notes</h3>
                  <p className="text-muted-foreground bg-muted/50 p-4 rounded-lg">
                    {selectedTransfer.notes}
                  </p>
                </div>
              )}

              {/* Internal Notes */}
              {selectedTransfer.internalNotes && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">Internal Notes</h3>
                  <p className="text-muted-foreground bg-muted/50 p-4 rounded-lg">
                    {selectedTransfer.internalNotes}
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-between space-x-2 border-t pt-6">
                <div className="flex space-x-2">
                  {selectedTransfer.status === 'pending' && (
                    <>
                      <Button onClick={() => {
                        setIsDetailsDialogOpen(false);
                        handleApprove(selectedTransfer.id);
                      }}>
                        <Truck className="w-4 h-4 mr-2" />
                        Approve & Ship
                      </Button>
                      <Button variant="destructive" onClick={() => {
                        setIsDetailsDialogOpen(false);
                        handleCancel(selectedTransfer.id);
                      }}>
                        <AlertCircle className="w-4 h-4 mr-2" />
                        Cancel
                      </Button>
                    </>
                  )}
                  {selectedTransfer.status === 'in-transit' && (
                    <Button onClick={() => {
                      setIsDetailsDialogOpen(false);
                      handleComplete(selectedTransfer.id);
                    }}>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Mark as Received
                    </Button>
                  )}
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" onClick={() => setIsDetailsDialogOpen(false)}>
                    Close
                  </Button>
                  <Button onClick={() => handleDownloadPDF(selectedTransfer)}>
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </Button>
                  <Button onClick={() => {
                    setIsDetailsDialogOpen(false);
                    handleEdit(selectedTransfer);
                  }}>
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Transfer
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

export default StockTransfers;
