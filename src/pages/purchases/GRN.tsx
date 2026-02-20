import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Search, Edit, Trash2, FileText, ArrowRight, Grid, Table, Eye, 
  Calendar, TrendingUp, TrendingDown, DollarSign, Package, Filter, Download,
  Share, Building2, CheckCircle, Clock, XCircle, ShoppingCart, AlertCircle
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { getMockData, updateMockData, Vendor, Item, convertGRNToBill, approveGRN, rejectGRN } from '@/lib/mockData';
import { useToast } from '@/hooks/use-toast';
import { useNavigate, useSearchParams } from 'react-router-dom';
import jsPDF from 'jspdf';

interface GRNItem {
  itemId: string;
  itemName: string;
  quantityOrdered: number;
  quantityReceived: number;
  unitCost: number;
  total: number;
  batchNumber?: string;
  expiryDate?: string;
}

interface GRN {
  id: string;
  grnNumber: string;
  purchaseOrderId: string;
  purchaseOrderNumber: string;
  vendorId: string;
  vendorName: string;
  vendorEmail?: string;
  vendorPhone?: string;
  warehouseId: string;
  warehouseName: string;
  receiveDate: string;
  expectedDate: string;
  status: 'received' | 'pending' | 'approved' | 'rejected';
  notes: string;
  items: GRNItem[];
  totalItems: number;
  totalValue: number;
  subtotal: number;
  tax: number;
  deliveryNotes?: string;
  receivedBy: string;
  inspectedBy: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  qualityStatus: 'approved' | 'rejected' | 'pending';
}

const GRNPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [grns, setGrns] = useState<GRN[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [editingGRN, setEditingGRN] = useState<GRN | null>(null);
  const [selectedGRN, setSelectedGRN] = useState<GRN | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterWarehouse, setFilterWarehouse] = useState<string>('all');
  const [formData, setFormData] = useState({
    purchaseOrderId: '',
    vendorId: '',
    warehouseId: '',
    receiveDate: '',
    expectedDate: '',
    notes: '',
    deliveryNotes: '',
    qualityStatus: 'approved' as 'approved' | 'rejected' | 'pending',
    receivedBy: '',
    inspectedBy: ''
  });
  const [grnItems, setGrnItems] = useState<GRNItem[]>([]);
  const { toast } = useToast();

  const warehouses = [
    { id: 'WH001', name: 'Main Warehouse' },
    { id: 'WH002', name: 'Warehouse A' },
    { id: 'WH003', name: 'Warehouse B' }
  ];

  const qualityStatuses = [
    { value: 'approved', label: 'Approved', color: 'default' },
    { value: 'rejected', label: 'Rejected', color: 'destructive' },
    { value: 'pending', label: 'Pending', color: 'secondary' }
  ];

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const id = searchParams.get('id');
    if (!id) return;

    const data = getMockData();
    const grn = (data.goodsReceived || []).find((g: any) => g.id === id);
    if (grn) {
      setSelectedGRN(grn as GRN);
      setIsDetailsDialogOpen(true);
    }
  }, [searchParams]);

  const loadData = () => {
    const data = getMockData();
    setVendors(data.vendors || []);
    setItems(data.items || []);

    let grnsData = (data.goodsReceived || []) as GRN[];
    
    // If no GRNs exist, create sample data from existing Purchase Orders
    if (grnsData.length === 0 && data.purchaseOrders && data.purchaseOrders.length > 0) {
      const sampleGRNs = createSampleGRNs(data.purchaseOrders.slice(0, 3));
      grnsData = sampleGRNs;
      data.goodsReceived = sampleGRNs;
      updateMockData(data);
    }
    
    setGrns(grnsData);
  };

  const createSampleGRNs = (purchaseOrders: any[]): GRN[] => {
    return purchaseOrders.map((po, index) => ({
      id: `GRN-${Date.now()}-${index}`,
      grnNumber: `GRN-${String(index + 1).padStart(3, '0')}`,
      purchaseOrderId: po.id,
      purchaseOrderNumber: po.poNumber,
      vendorId: po.vendorId,
      vendorName: po.vendorName,
      vendorEmail: 'vendor@example.com',
      vendorPhone: '+971-50-123-4567',
      warehouseId: 'WH001',
      warehouseName: 'Main Warehouse',
      receiveDate: new Date(Date.now() - index * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      expectedDate: po.expectedDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: (index === 0 ? 'approved' : index === 1 ? 'pending' : 'received') as 'received' | 'pending' | 'approved' | 'rejected',
      notes: `Goods received against ${po.poNumber}`,
      deliveryNotes: 'All items in good condition',
      items: po.items.map((item: any) => ({
        itemId: item.itemId,
        itemName: item.itemName,
        quantityOrdered: item.quantity,
        quantityReceived: item.quantity,
        unitCost: item.cost,
        total: item.total,
        batchNumber: `BATCH-${Date.now()}-${item.itemId}`,
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      })),
      totalItems: po.items.length,
      totalValue: po.total,
      subtotal: po.subtotal,
      tax: po.tax,
      receivedBy: 'John Smith',
      inspectedBy: index === 0 ? 'Sarah Johnson' : '',
      qualityStatus: (index === 0 ? 'approved' : index === 1 ? 'pending' : 'received') as 'approved' | 'rejected' | 'pending',
      createdAt: new Date(Date.now() - index * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'Current User'
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = getMockData();
    const vendor = vendors.find(v => v.id === formData.vendorId);
    const warehouse = warehouses.find(w => w.id === formData.warehouseId);
    
    if (!vendor || !warehouse) return;

    const totalValue = grnItems.reduce((sum, item) => sum + item.total, 0);
    const totalItems = grnItems.reduce((sum, item) => sum + item.quantityReceived, 0);

    if (editingGRN) {
      // Update existing GRN
      const updatedGRNs = grns.map(grn => 
        grn.id === editingGRN.id 
          ? { 
              ...grn, 
              vendorId: formData.vendorId,
              vendorName: vendor.name,
              vendorEmail: vendor.email,
              vendorPhone: vendor.phone,
              warehouseId: formData.warehouseId,
              warehouseName: warehouse.name,
              receiveDate: formData.receiveDate,
              expectedDate: formData.expectedDate,
              notes: formData.notes,
              deliveryNotes: formData.deliveryNotes,
              qualityStatus: formData.qualityStatus,
              receivedBy: formData.receivedBy,
              inspectedBy: formData.inspectedBy,
              items: grnItems,
              totalItems,
              totalValue,
              updatedAt: new Date().toISOString()
            }
          : grn
      );
      data.goodsReceived = updatedGRNs as any;
      updateMockData(data);
      setGrns(updatedGRNs);
      toast({ title: 'GRN updated successfully' });
    } else {
      // Add new GRN
      const newGRN: GRN = {
        id: Date.now().toString(),
        grnNumber: `GRN-${String(grns.length + 1).padStart(3, '0')}`,
        purchaseOrderId: formData.purchaseOrderId,
        purchaseOrderNumber: `PO-${String(Math.floor(Math.random() * 100) + 1).padStart(3, '0')}`,
        vendorId: formData.vendorId,
        vendorName: vendor.name,
        vendorEmail: vendor.email,
        vendorPhone: vendor.phone,
        warehouseId: formData.warehouseId,
        warehouseName: warehouse.name,
        receiveDate: formData.receiveDate,
        expectedDate: formData.expectedDate,
        status: 'received',
        notes: formData.notes,
        deliveryNotes: formData.deliveryNotes,
        items: grnItems,
        totalItems,
        totalValue,
        subtotal: totalValue,
        tax: 0,
        receivedBy: formData.receivedBy,
        inspectedBy: formData.inspectedBy,
        qualityStatus: formData.qualityStatus,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: 'Current User'
      };
      data.goodsReceived = [...(data.goodsReceived || []), newGRN] as any;
      updateMockData(data);
      setGrns([...grns, newGRN]);
      toast({ title: 'GRN created successfully' });
    }
    
    setIsDialogOpen(false);
    setEditingGRN(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      purchaseOrderId: '',
      vendorId: '',
      warehouseId: '',
      receiveDate: '',
      expectedDate: '',
      notes: '',
      deliveryNotes: '',
      qualityStatus: 'approved',
      receivedBy: '',
      inspectedBy: ''
    });
    setGrnItems([]);
  };

  const handleEdit = (grn: GRN) => {
    setEditingGRN(grn);
    setFormData({
      purchaseOrderId: grn.purchaseOrderId,
      vendorId: grn.vendorId,
      warehouseId: grn.warehouseId,
      receiveDate: grn.receiveDate,
      expectedDate: grn.expectedDate,
      notes: grn.notes,
      deliveryNotes: grn.deliveryNotes || '',
      qualityStatus: grn.qualityStatus,
      receivedBy: grn.receivedBy,
      inspectedBy: grn.inspectedBy
    });
    setGrnItems(grn.items);
    setIsDialogOpen(true);
  };

  const handleDelete = (grnId: string) => {
    const data = getMockData();
    const updatedGRNs = grns.filter(grn => grn.id !== grnId);
    data.goodsReceived = updatedGRNs as any;
    updateMockData(data);
    setGrns(updatedGRNs);
    toast({ title: 'GRN deleted successfully' });
  };

  const handleViewDetails = (grn: GRN) => {
    setSelectedGRN(grn);
    setIsDetailsDialogOpen(true);
  };

  const handleConvertToBill = (grn: GRN) => {
    const bill = convertGRNToBill(grn.id);
    if (bill) {
      toast({ title: 'GRN converted to bill successfully' });
      loadData(); // Refresh data to update GRN status
      // Navigate to Purchase Invoices page
      navigate(`/purchases/invoices?id=${bill.id}`);
    } else {
      toast({ title: 'Failed to convert to bill', variant: 'destructive' });
    }
  };

  const handleViewVendor = (vendorId: string) => {
    navigate(`/purchases/vendors?id=${vendorId}`);
  };

  const handleViewPO = (poId: string) => {
    navigate(`/purchases/orders?id=${poId}`);
  };

  const handleViewBill = (grnId: string) => {
    const data = getMockData();
    const bill = data.bills?.find(b => b.goodsReceivedId === grnId);
    if (bill) {
      navigate(`/purchases/invoices?id=${bill.id}`);
    } else {
      toast({ title: 'No bill found for this GRN', variant: 'destructive' });
    }
  };

  const handleApproveGRN = (grn: any) => {
    const success = approveGRN(grn.id);
    if (success) {
      toast({ title: 'GRN approved successfully' });
      loadData(); // Refresh data to update status
    } else {
      toast({ title: 'Failed to approve GRN', variant: 'destructive' });
    }
  };

  const handleRejectGRN = (grn: any) => {
    const success = rejectGRN(grn.id);
    if (success) {
      toast({ title: 'GRN rejected successfully' });
      loadData(); // Refresh data to update status
    } else {
      toast({ title: 'Failed to reject GRN', variant: 'destructive' });
    }
  };

  const handleDownloadPDF = (grn: GRN) => {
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
    pdf.text('GOODS RECEIVED NOTE', 20, 25);
    
    pdf.setFontSize(headerFontSize);
    pdf.text(`#${grn.grnNumber}`, 150, 25);
    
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
    pdf.text('Email: receiving@saqrbloom.com', 20, 70);
    pdf.text('TRN: XXXXXXXXXX', 20, 75);
    
    // GRN details
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('GRN Details', 20, 90);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`GRN Number: ${grn.grnNumber}`, 20, 100);
    pdf.text(`PO Number: ${grn.purchaseOrderNumber}`, 20, 105);
    pdf.text(`Receive Date: ${new Date(grn.receiveDate).toLocaleDateString()}`, 20, 110);
    pdf.text(`Expected Date: ${new Date(grn.expectedDate).toLocaleDateString()}`, 20, 115);
    
    // Status with color
    pdf.text(`Status: ${grn.status.replace('-', ' ').toUpperCase()}`, 20, 120);
    
    // Vendor info
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Vendor:', 120, 90);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(grn.vendorName, 120, 100);
    if (grn.vendorEmail) pdf.text(grn.vendorEmail, 120, 105);
    if (grn.vendorPhone) pdf.text(grn.vendorPhone, 120, 110);
    
    // Items table
    let yPosition = 145;
    
    pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
    pdf.rect(20, yPosition - 5, 170, 8, 'F');
    
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Description', 25, yPosition);
    pdf.text('Ordered', 90, yPosition);
    pdf.text('Received', 120, yPosition);
    pdf.text('Total', 165, yPosition);
    
    yPosition += 10;
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    
    grn.items.forEach((item) => {
      const description = item.itemName;
      pdf.text(description.substring(0, 30), 25, yPosition);
      pdf.text(item.quantityOrdered.toString(), 90, yPosition);
      pdf.text(item.quantityReceived.toString(), 120, yPosition);
      pdf.text(`AED ${item.total.toFixed(2)}`, 165, yPosition);
      yPosition += 8;
    });
    
    // Summary section
    yPosition += 10;
    pdf.setDrawColor(grayColor[0], grayColor[1], grayColor[2]);
    pdf.line(20, yPosition - 5, 190, yPosition - 5);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Total Items:`, 140, yPosition + 5);
    pdf.text(`${grn.totalItems}`, 165, yPosition + 5);
    
    yPosition += 8;
    pdf.text(`Total Value:`, 140, yPosition + 5);
    pdf.text(`AED ${grn.totalValue.toFixed(2)}`, 165, yPosition + 5);
    
    // Total
    yPosition += 10;
    pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.rect(135, yPosition, 55, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('TOTAL:', 140, yPosition + 5);
    pdf.text(`AED ${grn.totalValue.toFixed(2)}`, 165, yPosition + 5);
    
    // Footer
    const pageHeight = pdf.internal.pageSize.height;
    pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
    pdf.rect(0, pageHeight - 20, 210, 20, 'F');
    
    pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
    pdf.setFontSize(smallFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Received By: ' + grn.receivedBy, 20, pageHeight - 15);
    pdf.text('Inspected By: ' + grn.inspectedBy, 120, pageHeight - 15);
    
    // Save the PDF
    pdf.save(`GRN_${grn.grnNumber}.pdf`);
    
    toast({
      title: "PDF downloaded",
      description: `GRN ${grn.grnNumber} has been downloaded as PDF.`
    });
  };

  const handleShare = async (grn: GRN) => {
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
      pdf.text('GOODS RECEIVED NOTE', 20, 25);
      
      pdf.setFontSize(headerFontSize);
      pdf.text(`#${grn.grnNumber}`, 150, 25);
      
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
      pdf.text('Email: receiving@saqrbloom.com', 20, 70);
      pdf.text('TRN: XXXXXXXXXX', 20, 75);
      
      // GRN details
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('GRN Details', 20, 90);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`GRN Number: ${grn.grnNumber}`, 20, 100);
      pdf.text(`PO Number: ${grn.purchaseOrderNumber}`, 20, 105);
      pdf.text(`Receive Date: ${new Date(grn.receiveDate).toLocaleDateString()}`, 20, 110);
      pdf.text(`Expected Date: ${new Date(grn.expectedDate).toLocaleDateString()}`, 20, 115);
      
      // Status with color
      pdf.text(`Status: ${grn.status.replace('-', ' ').toUpperCase()}`, 20, 120);
      
      // Vendor info
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Vendor:', 120, 90);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(grn.vendorName, 120, 100);
      if (grn.vendorEmail) pdf.text(grn.vendorEmail, 120, 105);
      if (grn.vendorPhone) pdf.text(grn.vendorPhone, 120, 110);
      
      // Items table
      let yPosition = 145;
      
      pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
      pdf.rect(20, yPosition - 5, 170, 8, 'F');
      
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Description', 25, yPosition);
      pdf.text('Ordered', 90, yPosition);
      pdf.text('Received', 120, yPosition);
      pdf.text('Total', 165, yPosition);
      
      yPosition += 10;
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      
      grn.items.forEach((item) => {
        const description = item.itemName;
        pdf.text(description.substring(0, 30), 25, yPosition);
        pdf.text(item.quantityOrdered.toString(), 90, yPosition);
        pdf.text(item.quantityReceived.toString(), 120, yPosition);
        pdf.text(`AED ${item.total.toFixed(2)}`, 165, yPosition);
        yPosition += 8;
      });
      
      // Summary section
      yPosition += 10;
      pdf.setDrawColor(grayColor[0], grayColor[1], grayColor[2]);
      pdf.line(20, yPosition - 5, 190, yPosition - 5);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Total Items:`, 140, yPosition + 5);
      pdf.text(`${grn.totalItems}`, 165, yPosition + 5);
      
      yPosition += 8;
      pdf.text(`Total Value:`, 140, yPosition + 5);
      pdf.text(`AED ${grn.totalValue.toFixed(2)}`, 165, yPosition + 5);
      
      // Total
      yPosition += 10;
      pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      pdf.rect(135, yPosition, 55, 8, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('TOTAL:', 140, yPosition + 5);
      pdf.text(`AED ${grn.totalValue.toFixed(2)}`, 165, yPosition + 5);
      
      // Footer
      const pageHeight = pdf.internal.pageSize.height;
      pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
      pdf.rect(0, pageHeight - 20, 210, 20, 'F');
      
      pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
      pdf.setFontSize(smallFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Received By: ' + grn.receivedBy, 20, pageHeight - 15);
      pdf.text('Inspected By: ' + grn.inspectedBy, 120, pageHeight - 15);
      
      // Save the PDF
      pdf.save(`GRN_${grn.grnNumber}.pdf`);
      
      toast({
        title: "PDF downloaded",
        description: `GRN ${grn.grnNumber} has been downloaded as PDF.`
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate PDF",
        variant: "destructive"
      });
    }
  };

  const filteredGRNs = grns.filter(grn => {
    const matchesSearch = grn.grnNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         grn.vendorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         grn.purchaseOrderNumber.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || grn.status === filterStatus;
    const matchesWarehouse = filterWarehouse === 'all' || grn.warehouseId === filterWarehouse;
    
    return matchesSearch && matchesStatus && matchesWarehouse;
  });

  const totalGRNs = grns.length;
  const receivedCount = grns.filter(grn => grn.status === 'received').length;
  const approvedCount = grns.filter(grn => grn.status === 'approved').length;
  const pending = grns.filter(grn => grn.status === 'pending').length;
  const totalValue = grns.reduce((sum, grn) => sum + grn.totalValue, 0);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'received': return 'default';
      case 'approved': return 'default';
      case 'pending': return 'secondary';
      case 'rejected': return 'destructive';
      default: return 'secondary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'received': return <Package className="w-4 h-4" />;
      case 'approved': return <CheckCircle className="w-4 h-4" />;
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'rejected': return <AlertCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getQualityStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'default';
      case 'rejected': return 'destructive';
      case 'pending': return 'secondary';
      default: return 'secondary';
    }
  };

  const handleViewPurchaseOrder = (grn: GRN) => {
    navigate(`/purchases/purchase-orders?id=${grn.purchaseOrderId}`);
  };

  const addGRNItem = () => {
    if (items.length > 0) {
      const item = items[0];
      setGrnItems([...grnItems, {
        itemId: item.id,
        itemName: item.name,
        quantityOrdered: Math.floor(Math.random() * 100) + 10,
        quantityReceived: Math.floor(Math.random() * 100) + 10,
        unitCost: item.cost,
        total: item.cost * (Math.floor(Math.random() * 100) + 10),
        batchNumber: `BATCH-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
        expiryDate: new Date(Date.now() + Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      }]);
    }
  };

  const updateGRNItem = (index: number, field: keyof GRNItem, value: string | number) => {
    const updatedItems = [...grnItems];
    if (field === 'quantityReceived' || field === 'unitCost') {
      updatedItems[index] = {
        ...updatedItems[index],
        [field]: value,
        total: updatedItems[index].unitCost * updatedItems[index].quantityReceived
      };
    } else {
      updatedItems[index] = {
        ...updatedItems[index],
        [field]: value
      };
    }
    setGrnItems(updatedItems);
  };

  const removeGRNItem = (index: number) => {
    setGrnItems(grnItems.filter((_, i) => i !== index));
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
            <h1 className="text-3xl font-bold gradient-text">Goods Received Notes</h1>
            <p className="text-muted-foreground mt-1">Manage incoming goods and inventory receipts</p>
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
                  setEditingGRN(null);
                  resetForm();
                }} className="w-full sm:w-auto justify-center" size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">New GRN</span>
                  <span className="sm:hidden">GRN</span>
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingGRN ? 'Edit GRN' : 'Create New GRN'}</DialogTitle>
                <DialogDescription>
                  {editingGRN ? 'Update goods received note information' : 'Create a new goods received note'}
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
                    <Label htmlFor="warehouseId">Warehouse *</Label>
                    <Select value={formData.warehouseId} onValueChange={(value) => setFormData({ ...formData, warehouseId: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select warehouse" />
                      </SelectTrigger>
                      <SelectContent>
                        {warehouses.map(warehouse => (
                          <SelectItem key={warehouse.id} value={warehouse.id}>
                            {warehouse.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="receiveDate">Receive Date *</Label>
                    <Input
                      id="receiveDate"
                      type="date"
                      value={formData.receiveDate}
                      onChange={(e) => setFormData({ ...formData, receiveDate: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="expectedDate">Expected Date</Label>
                    <Input
                      id="expectedDate"
                      type="date"
                      value={formData.expectedDate}
                      onChange={(e) => setFormData({ ...formData, expectedDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="receivedBy">Received By *</Label>
                    <Input
                      id="receivedBy"
                      value={formData.receivedBy}
                      onChange={(e) => setFormData({ ...formData, receivedBy: e.target.value })}
                      placeholder="Name of receiver"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="inspectedBy">Inspected By *</Label>
                    <Input
                      id="inspectedBy"
                      value={formData.inspectedBy}
                      onChange={(e) => setFormData({ ...formData, inspectedBy: e.target.value })}
                      placeholder="Name of inspector"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="qualityStatus">Quality Status</Label>
                    <Select value={formData.qualityStatus} onValueChange={(value: any) => setFormData({ ...formData, qualityStatus: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {qualityStatuses.map(status => (
                          <SelectItem key={status.value} value={status.value}>
                            {status.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="purchaseOrderId">Purchase Order</Label>
                    <Input
                      id="purchaseOrderId"
                      value={formData.purchaseOrderId}
                      onChange={(e) => setFormData({ ...formData, purchaseOrderId: e.target.value })}
                      placeholder="PO-001"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-4">
                    <Label className="text-base font-medium">Received Items</Label>
                    <Button type="button" variant="outline" size="sm" onClick={addGRNItem}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Item
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {grnItems.map((item, index) => (
                      <div key={index} className="flex gap-2 items-center">
                        <Select value={item.itemId} onValueChange={(value) => updateGRNItem(index, 'itemId', value)}>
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
                          placeholder="Ordered"
                          value={item.quantityOrdered}
                          onChange={(e) => updateGRNItem(index, 'quantityOrdered', parseInt(e.target.value) || 0)}
                          className="w-20"
                        />
                        <Input
                          type="number"
                          placeholder="Received"
                          value={item.quantityReceived}
                          onChange={(e) => updateGRNItem(index, 'quantityReceived', parseInt(e.target.value) || 0)}
                          className="w-20"
                        />
                        <Button type="button" variant="outline" size="sm" onClick={() => removeGRNItem(index)}>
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
                  <Label htmlFor="deliveryNotes">Delivery Notes</Label>
                  <Textarea
                    id="deliveryNotes"
                    value={formData.deliveryNotes}
                    onChange={(e) => setFormData({ ...formData, deliveryNotes: e.target.value })}
                    rows={3}
                  />
                </div>

                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingGRN ? 'Update' : 'Create'} GRN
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
                    <p className="text-sm font-medium text-muted-foreground">Total GRNs</p>
                    <p className="text-2xl font-bold">{totalGRNs}</p>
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
                  <CheckCircle className="h-8 w-8 text-green-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Approved</p>
                    <p className="text-2xl font-bold text-green-600">{approvedCount}</p>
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
                  <Clock className="h-8 w-8 text-purple-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Pending</p>
                    <p className="text-2xl font-bold text-purple-600">{pending}</p>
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
                  <img
                    src="/new-dirham-symbol-main/svg/UAE_Dirham_Symbol.svg"
                    alt="AED"
                    className="h-8 w-8 object-contain"
                  />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Total Value</p>
                    <p className="text-2xl font-bold text-red-600">AED {totalValue.toLocaleString()}</p>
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
                  <Package className="h-8 w-8 text-orange-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Received</p>
                    <p className="text-2xl font-bold text-orange-600">{receivedCount}</p>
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
                placeholder="Search GRNs by number, vendor, or PO..."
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
                <SelectItem value="received">Received</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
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
                  <SelectItem key={warehouse.id} value={warehouse.id}>
                    {warehouse.name}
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
            {filteredGRNs.map((grn, i) => (
              <motion.div
                key={grn.id}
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
                          {grn.grnNumber}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-1 mt-1">
                          <Building2 className="w-3 h-3" />
                          {grn.vendorName}
                        </CardDescription>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Badge variant={getStatusColor(grn.status)} className="text-xs">
                          {getStatusIcon(grn.status)}
                          <span className="ml-1">{grn.status.replace('-', ' ').toUpperCase()}</span>
                        </Badge>
                        <Badge variant={getQualityStatusColor(grn.qualityStatus)} className="text-xs">
                          {grn.qualityStatus.toUpperCase()}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Total Value:</span>
                        <span className="font-semibold text-blue-600">AED {grn.totalValue.toLocaleString()}</span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Total Items:</span>
                        <span className="font-medium">{grn.totalItems} items</span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Warehouse:</span>
                        <Badge variant="outline" className="text-xs">
                          {grn.warehouseName}
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Receive Date:</span>
                        <span className="font-medium">{new Date(grn.receiveDate).toLocaleDateString()}</span>
                      </div>

                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="w-3 h-3" />
                        PO: {grn.purchaseOrderNumber}
                      </div>

                      <div className="flex space-x-1 pt-2 border-t">
                        <Button size="sm" variant="outline" onClick={() => handleViewDetails(grn)} title="View Details" className="text-xs px-2 py-1 h-6">
                          View
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleViewPurchaseOrder(grn)} title="View Purchase Order" className="text-xs px-2 py-1 h-6">
                          View PO
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(grn)} title="Download PDF" className="text-xs px-2 py-1 h-6">
                          PDF
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleShare(grn)} title="Share" className="text-xs px-2 py-1 h-6">
                          Share
                        </Button>
                        {grn.qualityStatus !== 'approved' && grn.qualityStatus !== 'rejected' && (
                          <Button size="sm" variant="outline" onClick={() => handleEdit(grn)} title="Edit" className="text-xs px-2 py-1 h-6">
                            Edit
                          </Button>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1 pt-2 border-t">
                        {grn.qualityStatus === 'pending' && (
                          <>
                            <Button 
                              size="sm" 
                              onClick={() => handleApproveGRN(grn)}
                              className="text-xs px-2 py-1 h-6 bg-green-500 hover:bg-green-600 text-white"
                              title="Approve GRN Quality Check"
                            >
                              Approve GRN
                            </Button>
                            <Button 
                              size="sm" 
                              onClick={() => handleRejectGRN(grn)}
                              className="text-xs px-2 py-1 h-6 bg-red-500 hover:bg-red-600 text-white"
                              title="Reject GRN Quality Check"
                            >
                              Reject GRN
                            </Button>
                          </>
                        )}
                        {grn.qualityStatus === 'approved' && (
                          <Button 
                            size="sm" 
                            onClick={() => handleConvertToBill(grn)}
                            className="text-xs px-2 py-1 h-6 bg-blue-500 hover:bg-blue-600 text-white"
                            title="Convert to Purchase Bill"
                          >
                            Convert to Bill
                          </Button>
                        )}
                        {grn.qualityStatus === 'rejected' && (
                          <Button 
                            size="sm" 
                            variant="outline" 
                            disabled
                            className="text-xs px-2 py-1 h-6 bg-gray-400 text-white"
                            title="GRN Rejected"
                          >
                            GRN Rejected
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
                      <th className="text-left p-4 font-medium">GRN Number</th>
                      <th className="text-left p-4 font-medium">Vendor</th>
                      <th className="text-left p-4 font-medium">PO Number</th>
                      <th className="text-left p-4 font-medium">Receive Date</th>
                      <th className="text-left p-4 font-medium">Warehouse</th>
                      <th className="text-left p-4 font-medium">Items</th>
                      <th className="text-left p-4 font-medium">Total Value</th>
                      <th className="text-left p-4 font-medium">Status</th>
                      <th className="text-left p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredGRNs.map((grn, i) => (
                      <motion.tr
                        key={grn.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="border-b hover:bg-muted/30 transition-colors"
                      >
                        <td className="p-4">
                          <div className="font-medium flex items-center gap-2">
                            <FileText className="w-4 h-4 text-blue-600" />
                            {grn.grnNumber}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {new Date(grn.receiveDate).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-medium">{grn.vendorName}</div>
                          <div className="text-sm text-muted-foreground">
                            {grn.warehouseName}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-medium">{grn.purchaseOrderNumber}</div>
                        </td>
                        <td className="p-4">
                          <div className="text-sm">{new Date(grn.receiveDate).toLocaleDateString()}</div>
                        </td>
                        <td className="p-4">
                          <Badge variant="outline" className="text-xs">
                            {grn.warehouseName}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="text-sm">{grn.totalItems} items</div>
                        </td>
                        <td className="p-4">
                          <div className="font-semibold text-blue-600">
                            AED {grn.totalValue.toLocaleString()}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex flex-col gap-1">
                            <Badge variant={getStatusColor(grn.status)} className="text-xs">
                              {getStatusIcon(grn.status)}
                              <span className="ml-1">{grn.status.replace('-', ' ').toUpperCase()}</span>
                            </Badge>
                            <Badge variant={getQualityStatusColor(grn.qualityStatus)} className="text-xs">
                              {grn.qualityStatus.toUpperCase()}
                            </Badge>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex flex-col space-y-2">
                            <div className="flex space-x-1">
                              <Button size="sm" variant="outline" onClick={() => handleViewDetails(grn)} title="View Details" className="text-xs px-2 py-1 h-6">
                                View
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleViewPurchaseOrder(grn)} title="View Purchase Order" className="text-xs px-2 py-1 h-6">
                                View PO
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(grn)} title="Download PDF" className="text-xs px-2 py-1 h-6">
                                PDF
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleShare(grn)} title="Share" className="text-xs px-2 py-1 h-6">
                                Share
                              </Button>
                              {grn.qualityStatus !== 'approved' && grn.qualityStatus !== 'rejected' && (
                                <Button size="sm" variant="outline" onClick={() => handleEdit(grn)} title="Edit" className="text-xs px-2 py-1 h-6">
                                  Edit
                                </Button>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {grn.qualityStatus === 'pending' && (
                                <>
                                  <Button 
                                    size="sm" 
                                    onClick={() => handleApproveGRN(grn)}
                                    className="text-xs px-2 py-1 h-6 bg-green-500 hover:bg-green-600 text-white"
                                    title="Approve GRN Quality Check"
                                  >
                                    Approve GRN
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    onClick={() => handleRejectGRN(grn)}
                                    className="text-xs px-2 py-1 h-6 bg-red-500 hover:bg-red-600 text-white"
                                    title="Reject GRN Quality Check"
                                  >
                                    Reject GRN
                                  </Button>
                                </>
                              )}
                              {grn.qualityStatus === 'approved' && (
                                <Button 
                                  size="sm" 
                                  onClick={() => handleConvertToBill(grn)}
                                  className="text-xs px-2 py-1 h-6 bg-blue-500 hover:bg-blue-600 text-white"
                                  title="Convert to Purchase Bill"
                                >
                                  Convert to Bill
                                </Button>
                              )}
                              {grn.qualityStatus === 'rejected' && (
                                <Button 
                                  size="sm" 
                                  variant="outline" 
                                  disabled
                                  className="text-xs px-2 py-1 h-6 bg-gray-400 text-white"
                                  title="GRN Rejected"
                                >
                                  GRN Rejected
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

      {/* GRN Details Dialog */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              GRN Details
            </DialogTitle>
            <DialogDescription>
              Complete goods received note information and item details
            </DialogDescription>
          </DialogHeader>
          
          {selectedGRN && (
            <div className="space-y-6">
              {/* Navigation Buttons */}
              <div className="flex flex-wrap gap-2 p-4 bg-gray-50 rounded-lg border">
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => handleViewVendor(selectedGRN.vendorId)}
                  className="flex items-center gap-2"
                >
                  <Building2 className="w-4 h-4" />
                  View Vendor
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => handleViewPO(selectedGRN.purchaseOrderId)}
                  className="flex items-center gap-2"
                >
                  <ShoppingCart className="w-4 h-4" />
                  View Purchase Order
                </Button>
                {selectedGRN.qualityStatus === 'approved' && (
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => handleViewBill(selectedGRN.id)}
                    className="flex items-center gap-2"
                  >
                    <FileText className="w-4 h-4" />
                    View Bill
                  </Button>
                )}
              </div>

              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">GRN Information</h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">GRN Number</Label>
                      <p className="font-medium">{selectedGRN.grnNumber}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Purchase Order</Label>
                      <p className="font-medium">{selectedGRN.purchaseOrderNumber}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Receive Date</Label>
                      <p className="font-medium flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {new Date(selectedGRN.receiveDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Expected Date</Label>
                      <p className="font-medium flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {new Date(selectedGRN.expectedDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Status & Quality</h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Status</Label>
                      <p className="font-medium">
                        <Badge variant={getStatusColor(selectedGRN.status)}>
                          {getStatusIcon(selectedGRN.status)}
                          <span className="ml-1">{selectedGRN.status.replace('-', ' ').toUpperCase()}</span>
                        </Badge>
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Quality Status</Label>
                      <p className="font-medium">
                        <Badge variant={getQualityStatusColor(selectedGRN.qualityStatus)}>
                          {selectedGRN.qualityStatus.toUpperCase()}
                        </Badge>
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Warehouse</Label>
                      <p className="font-medium">
                        <Badge variant="outline">{selectedGRN.warehouseName}</Badge>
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
                        {selectedGRN.vendorName}
                      </p>
                    </div>
                    {selectedGRN.vendorEmail && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Email</Label>
                        <p className="font-medium">{selectedGRN.vendorEmail}</p>
                      </div>
                    )}
                  </div>
                  <div className="space-y-3">
                    {selectedGRN.vendorPhone && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Phone</Label>
                        <p className="font-medium">{selectedGRN.vendorPhone}</p>
                      </div>
                    )}
                    <div>
                      <Label className="text-sm text-muted-foreground">Received By</Label>
                      <p className="font-medium">{selectedGRN.receivedBy}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Inspected By</Label>
                      <p className="font-medium">{selectedGRN.inspectedBy}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Received Items</h3>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left p-3 font-medium">Item</th>
                        <th className="text-left p-3 font-medium">Ordered</th>
                        <th className="text-left p-3 font-medium">Received</th>
                        <th className="text-left p-3 font-medium">Unit Cost</th>
                        <th className="text-left p-3 font-medium">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedGRN.items.map((item, index) => (
                        <tr key={index} className="border-t">
                          <td className="p-3">
                            <div>
                              <div className="font-medium">{item.itemName}</div>
                              {item.batchNumber && (
                                <div className="text-sm text-muted-foreground">Batch: {item.batchNumber}</div>
                              )}
                              {item.expiryDate && (
                                <div className="text-sm text-muted-foreground">Expiry: {item.expiryDate}</div>
                              )}
                            </div>
                          </td>
                          <td className="p-3">{item.quantityOrdered}</td>
                          <td className="p-3">{item.quantityReceived}</td>
                          <td className="p-3">AED {item.unitCost.toFixed(2)}</td>
                          <td className="p-3 font-semibold">AED {item.total.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-muted/30">
                      <tr className="border-t">
                        <td colSpan={4} className="p-3 font-semibold">Total Items</td>
                        <td className="p-3 font-semibold">{selectedGRN.totalItems}</td>
                      </tr>
                      <tr className="border-t bg-blue-50">
                        <td colSpan={4} className="p-3 font-bold text-blue-600">Total Value</td>
                        <td className="p-3 font-bold text-blue-600">AED {selectedGRN.totalValue.toFixed(2)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Notes */}
              {selectedGRN.notes && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">Notes</h3>
                  <p className="text-muted-foreground bg-muted/50 p-4 rounded-lg">
                    {selectedGRN.notes}
                  </p>
                </div>
              )}

              {/* Delivery Notes */}
              {selectedGRN.deliveryNotes && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">Delivery Notes</h3>
                  <p className="text-muted-foreground bg-muted/50 p-4 rounded-lg">
                    {selectedGRN.deliveryNotes}
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-between space-x-2 border-t pt-6">
                <div className="flex space-x-2">
                  {/* Add any specific actions here */}
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" onClick={() => setIsDetailsDialogOpen(false)}>
                    Close
                  </Button>
                  <Button onClick={() => handleDownloadPDF(selectedGRN)}>
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </Button>
                  <Button onClick={() => {
                    setIsDetailsDialogOpen(false);
                    handleEdit(selectedGRN);
                  }}>
                    <Edit className="w-4 h-4 mr-2" />
                    Edit GRN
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

export default GRNPage;
