import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Search, Edit, Trash2, ShoppingCart, ArrowRight, Grid, Table, Eye, 
  Calendar, TrendingUp, TrendingDown, DollarSign, Package, Filter, Download,
  Share, Building2, CheckCircle, Clock, XCircle, FileText
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { getMockData, updateMockData, Vendor, Item, convertPurchaseOrderToBill, convertPurchaseOrderToGRN, getPurchaseWorkflowStatus } from '@/lib/mockData';
import { useToast } from '@/hooks/use-toast';
import { useNavigate, useSearchParams } from 'react-router-dom';
import jsPDF from 'jspdf';

interface PurchaseOrder {
  id: string;
  poNumber: string;
  vendorId: string;
  vendorName: string;
  date: string;
  expectedDate: string;
  items: { itemId: string; itemName: string; quantity: number; cost: number; total: number }[];
  subtotal: number;
  tax: number;
  total: number;
  status: 'draft' | 'sent' | 'pending' | 'received' | 'cancelled';
  notes: string;
  priority?: 'low' | 'medium' | 'high';
  createdBy?: string;
  approvedBy?: string;
  receivedDate?: string;
}

interface PODetails extends PurchaseOrder {
  vendorEmail?: string;
  vendorPhone?: string;
  vendorAddress?: string;
  paymentTerms?: string;
  deliveryTerms?: string;
  warehouseName?: string;
  department?: string;
}

const PurchaseOrders = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [purchaseOrders, setPurchaseOrders] = useState<PODetails[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [editingPO, setEditingPO] = useState<PODetails | null>(null);
  const [selectedPO, setSelectedPO] = useState<PODetails | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  const [filterStatus, setFilterStatus] = useState<'all' | 'draft' | 'sent' | 'pending' | 'received' | 'cancelled'>('all');
  const [formData, setFormData] = useState({
    vendorId: '',
    expectedDate: '',
    notes: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
    department: 'procurement',
    deliveryTerms: 'Standard Delivery',
    warehouseName: 'Main Warehouse'
  });
  const [poItems, setPoItems] = useState<{ itemId: string; quantity: number; cost: number }[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const id = searchParams.get('id');
    if (!id) return;

    const data = getMockData();
    const po = data.purchaseOrders?.find((p: PODetails) => p.id === id);
    if (po) {
      setSelectedPO(po);
      setIsDetailsDialogOpen(true);
    }
  }, [searchParams]);

  const loadData = () => {
    const data = getMockData();
    setVendors(data.vendors || []);
    setItems(data.items || []);
    setPurchaseOrders(data.purchaseOrders || []);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = getMockData();
    const vendor = vendors.find(v => v.id === formData.vendorId);
    
    if (!vendor) return;

    const subtotal = poItems.reduce((sum, item) => {
      const itemData = items.find(i => i.id === item.itemId);
      return sum + (item.quantity * item.cost);
    }, 0);
    const tax = subtotal * 0.1;
    const total = subtotal + tax;

    if (editingPO) {
      // Update existing purchase order
      const updatedPOs = purchaseOrders.map(po => 
        po.id === editingPO.id 
          ? { 
              ...po, 
              vendorId: formData.vendorId,
              vendorName: vendor.name,
              vendorEmail: vendor.email,
              vendorPhone: vendor.phone,
              vendorAddress: vendor.address,
              expectedDate: formData.expectedDate,
              notes: formData.notes,
              priority: formData.priority,
              department: formData.department,
              deliveryTerms: formData.deliveryTerms,
              warehouseName: formData.warehouseName,
              items: poItems.map(item => {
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
          : po
      );
      data.purchaseOrders = updatedPOs;
      updateMockData(data);
      setPurchaseOrders(updatedPOs);
      toast({ title: 'Purchase order updated successfully' });
    } else {
      // Add new purchase order
      const newPO: PODetails = {
        id: Date.now().toString(),
        poNumber: `PO-${String(purchaseOrders.length + 1).padStart(3, '0')}`,
        vendorId: formData.vendorId,
        vendorName: vendor.name,
        vendorEmail: vendor.email,
        vendorPhone: vendor.phone,
        vendorAddress: vendor.address,
        date: new Date().toISOString().split('T')[0],
        expectedDate: formData.expectedDate,
        items: poItems.map(item => {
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
        status: 'draft',
        notes: formData.notes,
        priority: formData.priority,
        createdBy: 'Current User',
        department: formData.department,
        deliveryTerms: formData.deliveryTerms,
        warehouseName: formData.warehouseName,
        paymentTerms: vendor.paymentTerms || 'Net 30'
      };
      data.purchaseOrders = [...purchaseOrders, newPO];
      updateMockData(data);
      setPurchaseOrders([...purchaseOrders, newPO]);
      toast({ title: 'Purchase order created successfully' });
    }
    
    setIsDialogOpen(false);
    setEditingPO(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({ 
      vendorId: '', 
      expectedDate: '', 
      notes: '', 
      priority: 'medium',
      department: 'procurement',
      deliveryTerms: 'Standard Delivery',
      warehouseName: 'Main Warehouse'
    });
    setPoItems([]);
  };

  const handleEdit = (po: PODetails) => {
    setEditingPO(po);
    setFormData({
      vendorId: po.vendorId,
      expectedDate: po.expectedDate,
      notes: po.notes,
      priority: po.priority || 'medium',
      department: po.department || 'procurement',
      deliveryTerms: po.deliveryTerms || 'Standard Delivery',
      warehouseName: po.warehouseName || 'Main Warehouse'
    });
    setPoItems(po.items.map(item => ({
      itemId: item.itemId,
      quantity: item.quantity,
      cost: item.cost
    })));
    setIsDialogOpen(true);
  };

  const handleDelete = (poId: string) => {
    const data = getMockData();
    const updatedPOs = purchaseOrders.filter(po => po.id !== poId);
    data.purchaseOrders = updatedPOs;
    updateMockData(data);
    setPurchaseOrders(updatedPOs);
    toast({ title: 'Purchase order deleted successfully' });
  };

  const handleViewDetails = (po: PODetails) => {
    setSelectedPO(po);
    setIsDetailsDialogOpen(true);
  };

  const handleConvertToBill = (po: PODetails) => {
    convertPurchaseOrderToBill(po.id);
    toast({ title: 'Purchase order converted to bill successfully' });
  };

  const handleConvertToGRN = (po: any) => {
    const success = convertPurchaseOrderToGRN(po.id);
    if (success) {
      toast({ title: 'Purchase Order converted to GRN successfully' });
      loadData(); // Refresh data to update PO status
      // Navigate to GRN page
      navigate('/purchases/goods-received');
    } else {
      toast({ title: 'Failed to convert to GRN', variant: 'destructive' });
    }
  };

  const handleUpdatePOStatus = (poId: string, newStatus: 'draft' | 'sent' | 'pending' | 'received' | 'cancelled') => {
    const data = getMockData();
    const updatedPOs = data.purchaseOrders?.map(po => 
      po.id === poId ? { ...po, status: newStatus, updatedAt: new Date().toISOString() } : po
    );
    data.purchaseOrders = updatedPOs;
    updateMockData(data);
    setPurchaseOrders(updatedPOs);
    toast({ title: `Purchase Order status updated to ${newStatus.toUpperCase()}` });
  };

  const handleMarkAsSent = (po: any) => {
    handleUpdatePOStatus(po.id, 'sent');
  };

  const handleMarkAsPending = (po: any) => {
    handleUpdatePOStatus(po.id, 'pending');
  };

  const handleMarkAsReceived = (po: any) => {
    handleUpdatePOStatus(po.id, 'received');
  };

  const handleDeletePO = (po: any) => {
    const data = getMockData();
    const updatedPOs = data.purchaseOrders?.filter(p => p.id !== po.id);
    data.purchaseOrders = updatedPOs;
    updateMockData(data);
    setPurchaseOrders(updatedPOs);
    toast({ title: 'Purchase Order deleted successfully' });
  };

  const handleConvertToGRNAndFinalize = (po: any) => {
  // Convert to GRN (this already handles PO status update)
  const grn = convertPurchaseOrderToGRN(po.id);
  if (grn) {
    toast({ title: 'Purchase Order converted to GRN successfully' });
    loadData(); // Refresh data
    navigate(`/purchases/grn?id=${grn.id}`);
  } else {
    toast({ title: 'Failed to convert to GRN', variant: 'destructive' });
  }
};

  const handleViewVendor = (vendorId: string) => {
    navigate(`/purchases/vendors?id=${vendorId}`);
  };

  const handleViewGRN = (poId: string) => {
    const data = getMockData();
    const grn = data.goodsReceived?.find(g => g.purchaseOrderId === poId);
    if (grn) {
      navigate(`/purchases/grn?id=${grn.id}`);
    } else {
      toast({ title: 'No GRN found for this purchase order', variant: 'destructive' });
    }
  };

  const handleViewBill = (poId: string) => {
    const data = getMockData();
    const bill = data.bills?.find(b => b.purchaseOrderId === poId);
    if (bill) {
      navigate(`/purchases/invoices?id=${bill.id}`);
    } else {
      toast({ title: 'No bill found for this purchase order', variant: 'destructive' });
    }
  };

  const getWorkflowStatus = (poId: string) => {
    return getPurchaseWorkflowStatus(poId);
  };

  const handleDownloadPDF = (po: PODetails) => {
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
    pdf.text('PURCHASE ORDER', 20, 25);
    
    pdf.setFontSize(headerFontSize);
    pdf.text(`#${po.poNumber}`, 150, 25);
    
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
    pdf.text('Email: procurement@saqrbloom.com', 20, 70);
    pdf.text('TRN: XXXXXXXXXX', 20, 75);
    
    // PO details
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Purchase Order Details', 20, 90);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`PO Number: ${po.poNumber}`, 20, 100);
    pdf.text(`Order Date: ${new Date(po.date).toLocaleDateString()}`, 20, 105);
    pdf.text(`Expected Date: ${new Date(po.expectedDate).toLocaleDateString()}`, 20, 110);
    
    // Status with color
    pdf.text(`Status: ${po.status.toUpperCase()}`, 20, 115);
    
    // Vendor info
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Vendor:', 120, 90);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(po.vendorName, 120, 100);
    if (po.vendorEmail) pdf.text(po.vendorEmail, 120, 105);
    if (po.vendorPhone) pdf.text(po.vendorPhone, 120, 110);
    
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
    
    po.items.forEach((item, index) => {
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
    pdf.text(`AED ${po.subtotal.toFixed(2)}`, 165, yPosition + 5);
    
    yPosition += 8;
    pdf.text(`Tax (10%):`, 140, yPosition + 5);
    pdf.text(`AED ${po.tax.toFixed(2)}`, 165, yPosition + 5);
    
    // Total
    yPosition += 10;
    pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.rect(135, yPosition, 55, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('TOTAL:', 140, yPosition + 5);
    pdf.text(`AED ${po.total.toFixed(2)}`, 165, yPosition + 5);
    
    // Footer
    const pageHeight = pdf.internal.pageSize.height;
    pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
    pdf.rect(0, pageHeight - 20, 210, 20, 'F');
    
    pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
    pdf.setFontSize(smallFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Thank you for your business!', 105, pageHeight - 15, { align: 'center' });
    
    // Save the PDF
    pdf.save(`PurchaseOrder_${po.poNumber}.pdf`);
    
    toast({
      title: "PDF downloaded",
      description: `Purchase Order ${po.poNumber} has been downloaded as PDF.`
    });
  };

  const handleShare = async (po: PODetails) => {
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
      pdf.text('PURCHASE ORDER', 20, 25);
      
      pdf.setFontSize(headerFontSize);
      pdf.text(`#${po.poNumber}`, 150, 25);
      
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
      pdf.text('Email: procurement@saqrbloom.com', 20, 70);
      pdf.text('TRN: XXXXXXXXXX', 20, 75);
      
      // PO details
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Purchase Order Details', 20, 90);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`PO Number: ${po.poNumber}`, 20, 100);
      pdf.text(`Order Date: ${new Date(po.date).toLocaleDateString()}`, 20, 105);
      pdf.text(`Expected Date: ${new Date(po.expectedDate).toLocaleDateString()}`, 20, 110);
      
      // Status with color
      pdf.text(`Status: ${po.status.toUpperCase()}`, 20, 115);
      
      // Vendor info
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Vendor:', 120, 90);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(po.vendorName, 120, 100);
      if (po.vendorEmail) pdf.text(po.vendorEmail, 120, 105);
      if (po.vendorPhone) pdf.text(po.vendorPhone, 120, 110);
      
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
      
      po.items.forEach((item, index) => {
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
      pdf.text(`AED ${po.subtotal.toFixed(2)}`, 165, yPosition + 5);
      
      yPosition += 8;
      pdf.text(`Tax (10%):`, 140, yPosition + 5);
      pdf.text(`AED ${po.tax.toFixed(2)}`, 165, yPosition + 5);
      
      // Total
      yPosition += 10;
      pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      pdf.rect(135, yPosition, 55, 8, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('TOTAL:', 140, yPosition + 5);
      pdf.text(`AED ${po.total.toFixed(2)}`, 165, yPosition + 5);
      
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
      const pdfFile = new File([pdfBlob], `PurchaseOrder_${po.poNumber}.pdf`, { type: 'application/pdf' });
      
      // Check if Web Share API is available and supports file sharing
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          title: `Purchase Order ${po.poNumber}`,
          text: `Purchase Order ${po.poNumber} from ${po.vendorName} - Amount: AED ${po.total.toLocaleString()}`,
          files: [pdfFile]
        });
        
        toast({
          title: "PDF shared successfully",
          description: `Purchase Order ${po.poNumber} PDF has been shared.`
        });
      } else {
        // Fallback: Download the PDF
        pdf.save(`PurchaseOrder_${po.poNumber}.pdf`);
        
        toast({
          title: "PDF downloaded",
          description: `Purchase Order ${po.poNumber} PDF has been downloaded. Share functionality not supported on this device.`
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

  const filteredPOs = purchaseOrders.filter(po => {
    const matchesSearch = po.poNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         po.vendorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         po.items.some(item => item.itemName.toLowerCase().includes(searchTerm.toLowerCase()));
    
    if (filterStatus !== 'all') {
      return matchesSearch && po.status === filterStatus;
    }
    return matchesSearch;
  });

  const totalPOs = purchaseOrders.length;
  const draftPOs = purchaseOrders.filter(po => po.status === 'draft').length;
  const sentPOs = purchaseOrders.filter(po => po.status === 'sent').length;
  const receivedPOs = purchaseOrders.filter(po => po.status === 'received').length;
  const totalValue = purchaseOrders.reduce((sum, po) => sum + po.total, 0);
  const pendingValue = purchaseOrders.filter(po => po.status !== 'received' && po.status !== 'cancelled').reduce((sum, po) => sum + po.total, 0);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'secondary';
      case 'sent': return 'default';
      case 'received': return 'default';
      case 'cancelled': return 'destructive';
      default: return 'secondary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'draft': return <Clock className="w-4 h-4" />;
      case 'sent': return <ArrowRight className="w-4 h-4" />;
      case 'received': return <CheckCircle className="w-4 h-4" />;
      case 'cancelled': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'secondary';
    }
  };

  const addPOItem = () => {
    if (items.length > 0) {
      setPoItems([...poItems, { itemId: items[0].id, quantity: 1, cost: items[0].cost }]);
    }
  };

  const updatePOItem = (index: number, field: 'itemId' | 'quantity' | 'cost', value: string | number) => {
    const updatedItems = [...poItems];
    if (field === 'itemId') {
      const item = items.find(i => i.id === value);
      if (item) {
        updatedItems[index] = { ...updatedItems[index], itemId: value as string, cost: item.cost };
      }
    } else {
      updatedItems[index] = { ...updatedItems[index], [field]: value };
    }
    setPoItems(updatedItems);
  };

  const removePOItem = (index: number) => {
    setPoItems(poItems.filter((_, i) => i !== index));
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
            <h1 className="text-3xl font-bold gradient-text">Purchase Orders</h1>
            <p className="text-muted-foreground mt-1">Manage purchase orders and track vendor deliveries</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => {
                setEditingPO(null);
                resetForm();
              }} className="w-full sm:w-auto justify-center" size="sm">
                <Plus className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">New Purchase Order</span>
                <span className="sm:hidden">Purchase Order</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingPO ? 'Edit Purchase Order' : 'Create New Purchase Order'}</DialogTitle>
                <DialogDescription>
                  {editingPO ? 'Update purchase order information' : 'Create a new purchase order for vendor procurement'}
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
                    <Label htmlFor="expectedDate">Expected Delivery Date *</Label>
                    <Input
                      id="expectedDate"
                      type="date"
                      value={formData.expectedDate}
                      onChange={(e) => setFormData({ ...formData, expectedDate: e.target.value })}
                      required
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
                    <Label htmlFor="deliveryTerms">Delivery Terms</Label>
                    <Select value={formData.deliveryTerms} onValueChange={(value) => setFormData({ ...formData, deliveryTerms: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Standard Delivery">Standard Delivery</SelectItem>
                        <SelectItem value="Express Delivery">Express Delivery</SelectItem>
                        <SelectItem value="Pickup">Pickup</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="warehouseName">Warehouse</Label>
                    <Select value={formData.warehouseName} onValueChange={(value) => setFormData({ ...formData, warehouseName: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Main Warehouse">Main Warehouse</SelectItem>
                        <SelectItem value="Secondary Warehouse">Secondary Warehouse</SelectItem>
                        <SelectItem value="Distribution Center">Distribution Center</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-4">
                    <Label className="text-base font-medium">Order Items</Label>
                    <Button type="button" variant="outline" size="sm" onClick={addPOItem}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Item
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {poItems.map((item, index) => (
                      <div key={index} className="flex gap-2 items-center">
                        <Select value={item.itemId} onValueChange={(value) => updatePOItem(index, 'itemId', value)}>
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
                          onChange={(e) => updatePOItem(index, 'quantity', parseInt(e.target.value) || 0)}
                          className="w-20"
                        />
                        <Input
                          type="number"
                          placeholder="Cost"
                          value={item.cost}
                          onChange={(e) => updatePOItem(index, 'cost', parseFloat(e.target.value) || 0)}
                          className="w-24"
                        />
                        <Button type="button" variant="outline" size="sm" onClick={() => removePOItem(index)}>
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
                    {editingPO ? 'Update' : 'Create'} Purchase Order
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
                  <ShoppingCart className="h-8 w-8 text-blue-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Total POs</p>
                    <p className="text-2xl font-bold">{totalPOs}</p>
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
                    <p className="text-sm font-medium text-muted-foreground">Draft</p>
                    <p className="text-2xl font-bold text-orange-600">{draftPOs}</p>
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
                  <ArrowRight className="h-8 w-8 text-purple-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Sent</p>
                    <p className="text-2xl font-bold text-purple-600">{sentPOs}</p>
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
                    <p className="text-sm font-medium text-muted-foreground">Received</p>
                    <p className="text-2xl font-bold text-green-600">{receivedPOs}</p>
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
                    <p className="text-sm font-medium text-muted-foreground">Pending Value</p>
                    <p className="text-2xl font-bold text-red-600">AED {pendingValue.toLocaleString()}</p>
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
                placeholder="Search purchase orders by number, vendor, or items..."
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
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="received">Received</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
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
            {filteredPOs.map((po, i) => (
              <motion.div
                key={po.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <ShoppingCart className="w-5 h-5 text-blue-600" />
                          {po.poNumber}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-1 mt-1">
                          <Building2 className="w-3 h-3" />
                          {po.vendorName}
                        </CardDescription>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Badge variant={getPriorityColor(po.priority || 'medium')} className="text-xs">
                          {po.priority?.toUpperCase()}
                        </Badge>
                        <Badge variant={getStatusColor(po.status)} className="text-xs">
                          {getStatusIcon(po.status)}
                          <span className="ml-1">{po.status.replace('_', ' ').toUpperCase()}</span>
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Total Amount:</span>
                        <span className="font-semibold text-blue-600">AED {po.total.toLocaleString()}</span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Items:</span>
                        <span className="font-medium">{po.items.length} items</span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Expected:</span>
                        <span className="font-medium">{new Date(po.expectedDate).toLocaleDateString()}</span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Department:</span>
                        <Badge variant="outline" className="text-xs">
                          {po.department || 'Procurement'}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="w-3 h-3" />
                        Created: {new Date(po.date).toLocaleDateString()}
                      </div>

                      <div className="flex space-x-1 pt-2 border-t">
                        <Button size="sm" variant="outline" onClick={() => handleViewDetails(po)} title="View Details" className="text-xs px-2 py-1 h-6">
                          View
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(po)} title="Download PDF" className="text-xs px-2 py-1 h-6">
                          PDF
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleShare(po)} title="Share" className="text-xs px-2 py-1 h-6">
                          Share
                        </Button>
                        {po.status !== 'received' && po.status !== 'cancelled' && (
                          <Button size="sm" variant="outline" onClick={() => handleEdit(po)} title="Edit" className="text-xs px-2 py-1 h-6">
                            Edit
                          </Button>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1 pt-2 border-t">
                        {po.status === 'draft' && (
                          <Button 
                            size="sm" 
                            onClick={() => handleMarkAsSent(po)}
                            className="text-xs px-2 py-1 h-6 bg-blue-500 hover:bg-blue-600 text-white"
                            title="Update to Sent status"
                          >
                            Update to Sent
                          </Button>
                        )}
                        {po.status === 'sent' && (
                          <Button 
                            size="sm" 
                            onClick={() => handleMarkAsPending(po)}
                            className="text-xs px-2 py-1 h-6 bg-yellow-500 hover:bg-yellow-600 text-white"
                            title="Update to Pending status"
                          >
                            Update to Pending
                          </Button>
                        )}
                        {po.status === 'pending' && (
                          <Button 
                            size="sm" 
                            onClick={() => handleMarkAsReceived(po)}
                            className="text-xs px-2 py-1 h-6 bg-green-500 hover:bg-green-600 text-white"
                            title="Update to Received status"
                          >
                            Update to Received
                          </Button>
                        )}
                        {po.status === 'received' && (
                          <Button 
                            size="sm" 
                            onClick={() => handleConvertToGRNAndFinalize(po)}
                            className="text-xs px-2 py-1 h-6 bg-purple-500 hover:bg-purple-600 text-white"
                            title="Convert to Goods Received Note"
                          >
                            Convert to GRN
                          </Button>
                        )}
                        {(po.status === 'draft' || po.status === 'sent' || po.status === 'pending') && (
                          <Button 
                            size="sm" 
                            onClick={() => handleDeletePO(po)}
                            className="text-xs px-2 py-1 h-6 bg-red-500 hover:bg-red-600 text-white"
                            title="Delete Purchase Order"
                          >
                            Delete PO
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
                      <th className="text-left p-4 font-medium">PO Number</th>
                      <th className="text-left p-4 font-medium">Vendor</th>
                      <th className="text-left p-4 font-medium">Date</th>
                      <th className="text-left p-4 font-medium">Expected</th>
                      <th className="text-left p-4 font-medium">Items</th>
                      <th className="text-left p-4 font-medium">Total</th>
                      <th className="text-left p-4 font-medium">Priority</th>
                      <th className="text-left p-4 font-medium">Status</th>
                      <th className="text-left p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPOs.map((po, i) => (
                      <motion.tr
                        key={po.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="border-b hover:bg-muted/30 transition-colors"
                      >
                        <td className="p-4">
                          <div className="font-medium flex items-center gap-2">
                            <ShoppingCart className="w-4 h-4 text-blue-600" />
                            {po.poNumber}
                          </div>
                          <div className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(po.date).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-medium">{po.vendorName}</div>
                          <div className="text-sm text-muted-foreground">
                            {po.department || 'Procurement'}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="text-sm">{new Date(po.date).toLocaleDateString()}</div>
                        </td>
                        <td className="p-4">
                          <div className="text-sm font-medium">{new Date(po.expectedDate).toLocaleDateString()}</div>
                        </td>
                        <td className="p-4">
                          <div className="text-sm">{po.items.length} items</div>
                        </td>
                        <td className="p-4">
                          <div className="font-semibold text-blue-600">
                            AED {po.total.toLocaleString()}
                          </div>
                        </td>
                        <td className="p-4">
                          <Badge variant={getPriorityColor(po.priority || 'medium')} className="text-xs">
                            {po.priority?.toUpperCase()}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <Badge variant={getStatusColor(po.status)} className="text-xs">
                            {getStatusIcon(po.status)}
                            <span className="ml-1">{po.status.replace('_', ' ').toUpperCase()}</span>
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="flex flex-col space-y-2">
                            <div className="flex space-x-1">
                              <Button size="sm" variant="outline" onClick={() => handleViewDetails(po)} title="View Details" className="text-xs px-2 py-1 h-6">
                                View
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(po)} title="Download PDF" className="text-xs px-2 py-1 h-6">
                                PDF
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleShare(po)} title="Share" className="text-xs px-2 py-1 h-6">
                                Share
                              </Button>
                              {po.status !== 'received' && po.status !== 'cancelled' && (
                                <Button size="sm" variant="outline" onClick={() => handleEdit(po)} title="Edit" className="text-xs px-2 py-1 h-6">
                                  Edit
                                </Button>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {po.status === 'draft' && (
                                <Button 
                                  size="sm" 
                                  onClick={() => handleMarkAsSent(po)}
                                  className="text-xs px-2 py-1 h-6 bg-blue-500 hover:bg-blue-600 text-white"
                                  title="Update to Sent status"
                                >
                                  Update to Sent
                                </Button>
                              )}
                              {po.status === 'sent' && (
                                <Button 
                                  size="sm" 
                                  onClick={() => handleMarkAsPending(po)}
                                  className="text-xs px-2 py-1 h-6 bg-yellow-500 hover:bg-yellow-600 text-white"
                                  title="Update to Pending status"
                                >
                                  Update to Pending
                                </Button>
                              )}
                              {po.status === 'pending' && (
                                <Button 
                                  size="sm" 
                                  onClick={() => handleMarkAsReceived(po)}
                                  className="text-xs px-2 py-1 h-6 bg-green-500 hover:bg-green-600 text-white"
                                  title="Update to Received status"
                                >
                                  Update to Received
                                </Button>
                              )}
                              {po.status === 'received' && (
                                <Button 
                                  size="sm" 
                                  onClick={() => handleConvertToGRNAndFinalize(po)}
                                  className="text-xs px-2 py-1 h-6 bg-purple-500 hover:bg-purple-600 text-white"
                                  title="Convert to Goods Received Note"
                                >
                                  Convert to GRN
                                </Button>
                              )}
                              {(po.status === 'draft' || po.status === 'sent' || po.status === 'pending') && (
                                <Button 
                                  size="sm" 
                                  onClick={() => handleDeletePO(po)}
                                  className="text-xs px-2 py-1 h-6 bg-red-500 hover:bg-red-600 text-white"
                                  title="Delete Purchase Order"
                                >
                                  Delete PO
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

      {/* PO Details Dialog */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-blue-600" />
              Purchase Order Details
            </DialogTitle>
            <DialogDescription>
              Complete purchase order information and item details
            </DialogDescription>
          </DialogHeader>
          
          {selectedPO && (
            <div className="space-y-6">
              {/* Navigation Buttons */}
              <div className="flex flex-wrap gap-2 p-4 bg-gray-50 rounded-lg border">
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => handleViewVendor(selectedPO.vendorId)}
                  className="flex items-center gap-2"
                >
                  <Building2 className="w-4 h-4" />
                  View Vendor
                </Button>
                {selectedPO.status === 'received' && (
                  <>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => handleViewGRN(selectedPO.id)}
                      className="flex items-center gap-2"
                    >
                      <Package className="w-4 h-4" />
                      View GRN
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => handleViewBill(selectedPO.id)}
                      className="flex items-center gap-2"
                    >
                      <FileText className="w-4 h-4" />
                      View Bill
                    </Button>
                  </>
                )}
              </div>

              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Order Information</h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">PO Number</Label>
                      <p className="font-medium">{selectedPO.poNumber}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Order Date</Label>
                      <p className="font-medium flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {new Date(selectedPO.date).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Expected Delivery</Label>
                      <p className="font-medium">{new Date(selectedPO.expectedDate).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Department</Label>
                      <p className="font-medium">
                        <Badge variant="outline">{selectedPO.department || 'Procurement'}</Badge>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Status & Priority</h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Status</Label>
                      <p className="font-medium">
                        <Badge variant={getStatusColor(selectedPO.status)}>
                          {getStatusIcon(selectedPO.status)}
                          <span className="ml-1">{selectedPO.status.replace('_', ' ').toUpperCase()}</span>
                        </Badge>
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Priority</Label>
                      <p className="font-medium">
                        <Badge variant={getPriorityColor(selectedPO.priority || 'medium')}>
                          {selectedPO.priority?.toUpperCase()}
                        </Badge>
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Delivery Terms</Label>
                      <p className="font-medium">{selectedPO.deliveryTerms || 'Standard Delivery'}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Warehouse</Label>
                      <p className="font-medium">{selectedPO.warehouseName || 'Main Warehouse'}</p>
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
                        {selectedPO.vendorName}
                      </p>
                    </div>
                    {selectedPO.vendorEmail && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Email</Label>
                        <p className="font-medium">{selectedPO.vendorEmail}</p>
                      </div>
                    )}
                  </div>
                  <div className="space-y-3">
                    {selectedPO.vendorPhone && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Phone</Label>
                        <p className="font-medium">{selectedPO.vendorPhone}</p>
                      </div>
                    )}
                    {selectedPO.paymentTerms && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Payment Terms</Label>
                        <p className="font-medium">{selectedPO.paymentTerms}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Order Items</h3>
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
                      {selectedPO.items.map((item, index) => (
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
                        <td className="p-3 font-semibold">AED {selectedPO.subtotal.toFixed(2)}</td>
                      </tr>
                      <tr className="border-t">
                        <td colSpan={3} className="p-3 font-semibold">Tax (10%)</td>
                        <td className="p-3 font-semibold">AED {selectedPO.tax.toFixed(2)}</td>
                      </tr>
                      <tr className="border-t bg-blue-50">
                        <td colSpan={3} className="p-3 font-bold text-blue-600">Total</td>
                        <td className="p-3 font-bold text-blue-600">AED {selectedPO.total.toFixed(2)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Notes */}
              {selectedPO.notes && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">Notes</h3>
                  <p className="text-muted-foreground bg-muted/50 p-4 rounded-lg">
                    {selectedPO.notes}
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-between space-x-2 border-t pt-6">
                <div className="flex space-x-2">
                  {selectedPO.status === 'sent' && (
                    <Button onClick={() => handleConvertToBill(selectedPO)}>
                      <ArrowRight className="w-4 h-4 mr-2" />
                      Convert to Bill
                    </Button>
                  )}
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" onClick={() => setIsDetailsDialogOpen(false)}>
                    Close
                  </Button>
                  <Button onClick={() => handleDownloadPDF(selectedPO)}>
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </Button>
                  <Button onClick={() => {
                    setIsDetailsDialogOpen(false);
                    handleEdit(selectedPO);
                  }}>
                    <Edit className="w-4 h-4 mr-2" />
                    Edit PO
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

export default PurchaseOrders;
