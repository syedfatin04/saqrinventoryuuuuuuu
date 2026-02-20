import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Package, Edit, Trash2, AlertTriangle, Grid, Table, Eye, Search, Filter,
  TrendingUp, TrendingDown, DollarSign, BarChart3, Download, Share, Calendar,
  Building2, AlertCircle, CheckCircle, Clock
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { getMockData, updateMockData, Item } from '@/lib/mockData';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';

interface ItemDetails extends Item {
  description?: string;
  supplier?: string;
  location?: string;
  lastRestockDate?: string;
  lastSaleDate?: string;
  averageMonthlySales?: number;
  daysOfSupply?: number;
  turnoverRate?: number;
  status?: 'active' | 'inactive' | 'discontinued';
  notes?: string;
  barcode?: string;
  createdAt?: string;
  updatedAt?: string;
}

const Items = () => {
  const [items, setItems] = useState<ItemDetails[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ItemDetails | null>(null);
  const [selectedItem, setSelectedItem] = useState<ItemDetails | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterStock, setFilterStock] = useState<string>('all');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'electronics',
    cost: '',
    price: '',
    stock: '',
    reorderPoint: '',
    warehouse: '',
    supplier: '',
    location: '',
    sku: '',
    barcode: '',
    notes: '',
    status: 'active' as 'active' | 'inactive' | 'discontinued'
  });
  const { toast } = useToast();

  const categories = [
    'Electronics', 'Clothing', 'Food & Beverages', 'Office Supplies', 
    'Furniture', 'Tools', 'Medical', 'Sports', 'Books', 'Toys'
  ];

  const locations = [
    'Warehouse A', 'Warehouse B', 'Main Store', 'Branch 1', 'Branch 2'
  ];

  const suppliers = [
    'Tech Suppliers LLC', 'Global Imports Inc', 'Local Manufacturing Co',
    'Wholesale Distribution', 'Direct Manufacturer'
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const data = getMockData();
    setWarehouses(data.warehouses || []);
    
    // Generate enhanced items data
    const enhancedItems: ItemDetails[] = (data.items || []).map((item: Item) => {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const supplier = suppliers[Math.floor(Math.random() * suppliers.length)];
      const location = locations[Math.floor(Math.random() * locations.length)];
      const status: 'active' | 'inactive' | 'discontinued' = ['active', 'inactive', 'discontinued'][Math.floor(Math.random() * 3)] as 'active' | 'inactive' | 'discontinued';
      const averageMonthlySales = Math.floor(Math.random() * 100) + 10;
      const daysOfSupply = item.stock > 0 ? Math.floor(item.stock / (averageMonthlySales / 30)) : 0;
      const turnoverRate = averageMonthlySales > 0 ? (averageMonthlySales * 12) / (item.stock * item.cost) : 0;
      
      return {
        ...item,
        category,
        supplier,
        location,
        lastRestockDate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        lastSaleDate: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        averageMonthlySales,
        daysOfSupply,
        turnoverRate,
        status,
        notes: 'Standard inventory item',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    });
    
    setItems(enhancedItems);
  };

  const needsReorder = (item: ItemDetails) => item.stock < item.reorderPoint;
  const lowStockItems = items.filter(needsReorder);
  const outOfStockItems = items.filter(item => item.stock === 0);
  const totalStockValue = items.reduce((sum, item) => sum + item.stock * item.cost, 0);
  const totalItems = items.length;
  const activeItems = items.filter(item => item.status === 'active').length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = getMockData();
    
    if (editingItem) {
      // Update existing item
      const updatedItems = items.map(item => 
        item.id === editingItem.id 
          ? { 
              ...item,
              name: formData.name,
              description: formData.description,
              category: formData.category,
              cost: parseFloat(formData.cost),
              price: parseFloat(formData.price),
              stock: parseInt(formData.stock),
              reorderPoint: parseInt(formData.reorderPoint),
              supplier: formData.supplier,
              location: formData.location,
              sku: formData.sku,
              barcode: formData.barcode,
              status: formData.status,
              notes: formData.notes,
              updatedAt: new Date().toISOString()
            }
          : item
      );
      data.items = updatedItems;
      updateMockData(data);
      setItems(updatedItems);
      toast({ title: 'Item updated successfully' });
    } else {
      // Add new item
      const newItem: ItemDetails = {
        id: Date.now().toString(),
        name: formData.name,
        description: formData.description,
        category: formData.category,
        cost: parseFloat(formData.cost),
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        reorderPoint: parseInt(formData.reorderPoint),
        warehouse: formData.warehouse,
        supplier: formData.supplier,
        location: formData.location,
        sku: formData.sku,
        barcode: formData.barcode,
        status: formData.status,
        notes: formData.notes,
        lastRestockDate: new Date().toISOString().split('T')[0],
        lastSaleDate: new Date().toISOString().split('T')[0],
        averageMonthlySales: Math.floor(Math.random() * 100) + 10,
        daysOfSupply: parseInt(formData.stock) > 0 ? Math.floor(parseInt(formData.stock) / ((Math.floor(Math.random() * 100) + 10) / 30)) : 0,
        turnoverRate: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      data.items = [...items, newItem];
      updateMockData(data);
      setItems([...items, newItem]);
      toast({ title: 'Item created successfully' });
    }
    
    setIsCreateDialogOpen(false);
    setEditingItem(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      category: 'electronics',
      cost: '',
      price: '',
      stock: '',
      reorderPoint: '',
      warehouse: '',
      supplier: '',
      location: '',
      sku: '',
      barcode: '',
      notes: '',
      status: 'active'
    });
  };

  const handleEdit = (item: ItemDetails) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      description: item.description,
      category: item.category || 'electronics',
      cost: item.cost.toString(),
      price: item.price.toString(),
      stock: item.stock.toString(),
      reorderPoint: item.reorderPoint.toString(),
      warehouse: item.warehouse || '',
      supplier: item.supplier || '',
      location: item.location || '',
      sku: item.sku || '',
      barcode: item.barcode || '',
      notes: item.notes || '',
      status: item.status || 'active'
    });
    setIsCreateDialogOpen(true);
  };

  const handleDelete = (itemId: string) => {
    const data = getMockData();
    const updatedItems = items.filter(item => item.id !== itemId);
    data.items = updatedItems;
    updateMockData(data);
    setItems(updatedItems);
    toast({ title: 'Item deleted successfully' });
  };

  const handleViewDetails = (item: ItemDetails) => {
    setSelectedItem(item);
    setIsDetailsDialogOpen(true);
  };

  const handleDownloadPDF = (item: ItemDetails) => {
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
    pdf.text('ITEM DETAILS', 20, 25);
    
    pdf.setFontSize(headerFontSize);
    pdf.text(`SKU: ${item.sku || 'N/A'}`, 150, 25);
    
    // Reset text color
    pdf.setTextColor(0, 0, 0);
    
    // Item details
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Item Information', 20, 55);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Name: ${item.name}`, 20, 65);
    pdf.text(`Category: ${item.category || 'N/A'}`, 20, 70);
    pdf.text(`SKU: ${item.sku || 'N/A'}`, 20, 75);
    pdf.text(`Barcode: ${item.barcode || 'N/A'}`, 20, 80);
    
    // Stock information
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Stock Information', 20, 95);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Current Stock: ${item.stock} units`, 20, 105);
    pdf.text(`Reorder Point: ${item.reorderPoint} units`, 20, 110);
    pdf.text(`Location: ${item.location || 'N/A'}`, 20, 115);
    
    // Pricing
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Pricing', 120, 55);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Cost: AED ${item.cost.toFixed(2)}`, 120, 65);
    pdf.text(`Price: AED ${item.price.toFixed(2)}`, 120, 70);
    pdf.text(`Stock Value: AED ${(item.stock * item.cost).toFixed(2)}`, 120, 75);
    
    // Status
    pdf.text(`Status: ${item.status?.toUpperCase() || 'ACTIVE'}`, 120, 85);
    
    // Description
    if (item.description) {
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Description', 20, 130);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      const lines = pdf.splitTextToSize(item.description, 170);
      pdf.text(lines, 20, 140);
    }
    
    // Footer
    const pageHeight = pdf.internal.pageSize.height;
    pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
    pdf.rect(0, pageHeight - 20, 210, 20, 'F');
    
    pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
    pdf.setFontSize(smallFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Generated on ${new Date().toLocaleDateString()}`, 20, pageHeight - 15);
    pdf.text('SAQR BLOOM INVENTORY SYSTEM', 105, pageHeight - 15, { align: 'center' });
    
    // Save the PDF
    pdf.save(`Item_${item.name.replace(/\s+/g, '_')}.pdf`);
    
    toast({
      title: "PDF downloaded",
      description: `Item details for ${item.name} has been downloaded as PDF.`
    });
  };

  const handleShare = async (item: ItemDetails) => {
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
      pdf.text('ITEM DETAILS', 20, 25);
      
      pdf.setFontSize(headerFontSize);
      pdf.text(`SKU: ${item.sku || 'N/A'}`, 150, 25);
      
      // Reset text color
      pdf.setTextColor(0, 0, 0);
      
      // Item details
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Item Information', 20, 55);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Name: ${item.name}`, 20, 65);
      pdf.text(`Category: ${item.category || 'N/A'}`, 20, 70);
      pdf.text(`SKU: ${item.sku || 'N/A'}`, 20, 75);
      pdf.text(`Barcode: ${item.barcode || 'N/A'}`, 20, 80);
      
      // Stock information
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Stock Information', 20, 95);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Current Stock: ${item.stock} units`, 20, 105);
      pdf.text(`Reorder Point: ${item.reorderPoint} units`, 20, 110);
      pdf.text(`Location: ${item.location || 'N/A'}`, 20, 115);
      
      // Pricing
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Pricing', 120, 55);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Cost: AED ${item.cost.toFixed(2)}`, 120, 65);
      pdf.text(`Price: AED ${item.price.toFixed(2)}`, 120, 70);
      pdf.text(`Stock Value: AED ${(item.stock * item.cost).toFixed(2)}`, 120, 75);
      
      // Status
      pdf.text(`Status: ${item.status?.toUpperCase() || 'ACTIVE'}`, 120, 85);
      
      // Description
      if (item.description) {
        pdf.setFontSize(headerFontSize);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Description', 20, 130);
        
        pdf.setFontSize(normalFontSize);
        pdf.setFont('helvetica', 'normal');
        const lines = pdf.splitTextToSize(item.description, 170);
        pdf.text(lines, 20, 140);
      }
      
      // Footer
      const pageHeight = pdf.internal.pageSize.height;
      pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
      pdf.rect(0, pageHeight - 20, 210, 20, 'F');
      
      pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
      pdf.setFontSize(smallFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Generated on ${new Date().toLocaleDateString()}`, 20, pageHeight - 15);
      pdf.text('SAQR BLOOM INVENTORY SYSTEM', 105, pageHeight - 15, { align: 'center' });
      pdf.text('Page 1 of 1', 105, pageHeight - 10, { align: 'center' });
      
      // Convert PDF to blob
      const pdfBlob = pdf.output('blob');
      const pdfFile = new File([pdfBlob], `Item_${item.name.replace(/\s+/g, '_')}.pdf`, { type: 'application/pdf' });
      
      // Check if Web Share API is available and supports file sharing
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          title: `Item Details - ${item.name}`,
          text: `Item: ${item.name} - Stock: ${item.stock} units - Value: AED ${(item.stock * item.cost).toFixed(2)}`,
          files: [pdfFile]
        });
        
        toast({
          title: "PDF shared successfully",
          description: `Item details for ${item.name} PDF has been shared.`
        });
      } else {
        // Fallback: Download the PDF
        pdf.save(`Item_${item.name.replace(/\s+/g, '_')}.pdf`);
        
        toast({
          title: "PDF downloaded",
          description: `Item details for ${item.name} PDF has been downloaded. Share functionality not supported on this device.`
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

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.sku?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    
    let matchesStock = true;
    if (filterStock === 'low') {
      matchesStock = needsReorder(item);
    } else if (filterStock === 'out') {
      matchesStock = item.stock === 0;
    } else if (filterStock === 'available') {
      matchesStock = item.stock > item.reorderPoint;
    }
    
    return matchesSearch && matchesCategory && matchesStatus && matchesStock;
  });

  const getStatusColor = (status: string): "default" | "destructive" | "secondary" | "outline" => {
    switch (status) {
      case 'active': return 'default';
      case 'inactive': return 'secondary';
      case 'discontinued': return 'destructive';
      default: return 'secondary';
    }
  };

  const getStockStatus = (item: ItemDetails) => {
    if (item.stock === 0) return { color: 'destructive' as const, icon: AlertCircle, text: 'Out of Stock' };
    if (item.stock < item.reorderPoint) return { color: 'destructive' as const, icon: AlertTriangle, text: 'Low Stock' };
    return { color: 'default' as const, icon: CheckCircle, text: 'In Stock' };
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
            <h1 className="text-3xl font-bold gradient-text">Inventory Items</h1>
            <p className="text-muted-foreground mt-1">Manage your inventory items and stock levels</p>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => {
                setEditingItem(null);
                resetForm();
              }} className="w-full sm:w-auto justify-center" size="sm">
                <Plus className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">New Item</span>
                <span className="sm:hidden">Item</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingItem ? 'Edit Item' : 'Create New Item'}</DialogTitle>
                <DialogDescription>
                  {editingItem ? 'Update item information' : 'Add a new item to your inventory'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Item Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="category">Category *</Label>
                    <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(category => (
                          <SelectItem key={category} value={category.toLowerCase()}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="cost">Cost (AED) *</Label>
                    <Input
                      id="cost"
                      type="number"
                      step="0.01"
                      value={formData.cost}
                      onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="price">Price (AED) *</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="stock">Stock Quantity *</Label>
                    <Input
                      id="stock"
                      type="number"
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="reorderPoint">Reorder Point *</Label>
                    <Input
                      id="reorderPoint"
                      type="number"
                      value={formData.reorderPoint}
                      onChange={(e) => setFormData({ ...formData, reorderPoint: e.target.value })}
                      required
                    />
                  </div>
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
                    <Label htmlFor="supplier">Supplier</Label>
                    <Select value={formData.supplier} onValueChange={(value) => setFormData({ ...formData, supplier: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select supplier" />
                      </SelectTrigger>
                      <SelectContent>
                        {suppliers.map(supplier => (
                          <SelectItem key={supplier} value={supplier}>
                            {supplier}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="location">Location</Label>
                    <Select value={formData.location} onValueChange={(value) => setFormData({ ...formData, location: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select location" />
                      </SelectTrigger>
                      <SelectContent>
                        {locations.map(location => (
                          <SelectItem key={location} value={location}>
                            {location}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="sku">SKU</Label>
                    <Input
                      id="sku"
                      value={formData.sku}
                      onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                      placeholder="SKU-001"
                    />
                  </div>
                  <div>
                    <Label htmlFor="barcode">Barcode</Label>
                    <Input
                      id="barcode"
                      value={formData.barcode}
                      onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                      placeholder="1234567890123"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select value={formData.status} onValueChange={(value: any) => setFormData({ ...formData, status: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="discontinued">Discontinued</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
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

                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingItem ? 'Update' : 'Create'} Item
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
                  <Package className="h-8 w-8 text-blue-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Total Items</p>
                    <p className="text-2xl font-bold">{totalItems}</p>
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
                    <p className="text-sm font-medium text-muted-foreground">Active Items</p>
                    <p className="text-2xl font-bold text-green-600">{activeItems}</p>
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
                  <AlertTriangle className="h-8 w-8 text-orange-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Low Stock</p>
                    <p className="text-2xl font-bold text-orange-600">{lowStockItems.length}</p>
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
                    <p className="text-sm font-medium text-muted-foreground">Out of Stock</p>
                    <p className="text-2xl font-bold text-red-600">{outOfStockItems.length}</p>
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
                    <p className="text-sm font-medium text-muted-foreground">Total Value</p>
                    <p className="text-2xl font-bold text-purple-600">AED {totalStockValue.toLocaleString()}</p>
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
                placeholder="Search items by name, SKU, or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={filterCategory} onValueChange={(value) => setFilterCategory(value)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(category => (
                  <SelectItem key={category} value={category.toLowerCase()}>
                    {category}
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
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="discontinued">Discontinued</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterStock} onValueChange={(value) => setFilterStock(value)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stock</SelectItem>
                <SelectItem value="available">Available</SelectItem>
                <SelectItem value="low">Low Stock</SelectItem>
                <SelectItem value="out">Out of Stock</SelectItem>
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
            {filteredItems.map((item, i) => {
              const stockStatus = getStockStatus(item);
              const StockIcon = stockStatus.icon;
              
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <CardTitle className="text-lg flex items-center gap-2">
                            <Package className="w-5 h-5 text-blue-600" />
                            {item.name}
                          </CardTitle>
                          <CardDescription className="flex items-center gap-1 mt-1">
                            <Building2 className="w-3 h-3" />
                            {item.category}
                          </CardDescription>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Badge variant={stockStatus.color} className="text-xs">
                            <StockIcon className="w-3 h-3 mr-1" />
                            {stockStatus.text}
                          </Badge>
                          <Badge variant={getStatusColor(item.status || 'active')} className="text-xs">
                            {item.status?.toUpperCase()}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Stock:</span>
                          <span className={`font-medium ${item.stock === 0 ? 'text-red-600' : item.stock < item.reorderPoint ? 'text-orange-600' : 'text-green-600'}`}>
                            {item.stock} units
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Value:</span>
                          <span className="font-semibold text-blue-600">AED {(item.stock * item.cost).toLocaleString()}</span>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Price:</span>
                          <span className="font-medium">AED {item.price.toFixed(2)}</span>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Location:</span>
                          <Badge variant="outline" className="text-xs">
                            {item.location || 'N/A'}
                          </Badge>
                        </div>

                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Calendar className="w-3 h-3" />
                          SKU: {item.sku || 'N/A'}
                        </div>

                        <div className="flex space-x-2 pt-2 border-t">
                          <Button size="sm" variant="outline" onClick={() => handleViewDetails(item)} className="flex-1">
                            <Eye className="w-4 h-4 mr-1" />
                            Details
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(item)}>
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleShare(item)}>
                            <Share className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleEdit(item)}>
                            <Edit className="w-4 h-4" />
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
                      <th className="text-left p-4 font-medium">Item Name</th>
                      <th className="text-left p-4 font-medium">SKU</th>
                      <th className="text-left p-4 font-medium">Category</th>
                      <th className="text-left p-4 font-medium">Stock</th>
                      <th className="text-left p-4 font-medium">Price</th>
                      <th className="text-left p-4 font-medium">Value</th>
                      <th className="text-left p-4 font-medium">Status</th>
                      <th className="text-left p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.map((item, i) => {
                      const stockStatus = getStockStatus(item);
                      const StockIcon = stockStatus.icon;
                      
                      return (
                        <motion.tr
                          key={item.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="border-b hover:bg-muted/30 transition-colors"
                        >
                          <td className="p-4">
                            <div className="font-medium flex items-center gap-2">
                              <Package className="w-4 h-4 text-blue-600" />
                              {item.name}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {item.location || 'N/A'}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="font-mono text-sm">{item.sku || 'N/A'}</div>
                          </td>
                          <td className="p-4">
                            <Badge variant="outline" className="text-xs">
                              {item.category || 'N/A'}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <Badge variant={stockStatus.color} className="text-xs">
                                <StockIcon className="w-3 h-3 mr-1" />
                                {item.stock}
                              </Badge>
                              {item.stock < item.reorderPoint && (
                                <span className="text-xs text-orange-600">
                                  (Min: {item.reorderPoint})
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="font-medium">AED {item.price.toFixed(2)}</div>
                          </td>
                          <td className="p-4">
                            <div className="font-semibold text-blue-600">
                              AED {(item.stock * item.cost).toLocaleString()}
                            </div>
                          </td>
                          <td className="p-4">
                            <Badge variant={getStatusColor(item.status || 'active')} className="text-xs">
                              {item.status?.toUpperCase()}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <div className="flex space-x-2">
                              <Button size="sm" variant="outline" onClick={() => handleViewDetails(item)}>
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(item)}>
                                <Download className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleShare(item)}>
                                <Share className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleEdit(item)}>
                                <Edit className="w-4 h-4" />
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

      {/* Item Details Dialog */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Package className="w-5 h-5 text-blue-600" />
              Item Details
            </DialogTitle>
            <DialogDescription>
              Complete item information and inventory details
            </DialogDescription>
          </DialogHeader>
          
          {selectedItem && (
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Item Information</h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Item Name</Label>
                      <p className="font-medium">{selectedItem.name}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">SKU</Label>
                      <p className="font-medium font-mono">{selectedItem.sku || 'N/A'}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Barcode</Label>
                      <p className="font-medium font-mono">{selectedItem.barcode || 'N/A'}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Category</Label>
                      <p className="font-medium">
                        <Badge variant="outline">{selectedItem.category || 'N/A'}</Badge>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Stock Status</h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Current Stock</Label>
                      <p className="font-medium flex items-center gap-2">
                        {(() => {
                          const stockStatus = getStockStatus(selectedItem);
                          const StockIcon = stockStatus.icon;
                          return (
                            <>
                              <StockIcon className="w-4 h-4" />
                              {selectedItem.stock} units
                              <Badge variant={stockStatus.color} className="text-xs">
                                {stockStatus.text}
                              </Badge>
                            </>
                          );
                        })()}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Reorder Point</Label>
                      <p className="font-medium">{selectedItem.reorderPoint} units</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Location</Label>
                      <p className="font-medium">
                        <Badge variant="outline">{selectedItem.location || 'N/A'}</Badge>
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Status</Label>
                      <p className="font-medium">
                        <Badge variant={getStatusColor(selectedItem.status || 'active')}>
                          {selectedItem.status?.toUpperCase()}
                        </Badge>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pricing Information */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Pricing Information</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                      <span className="text-sm">Cost per Unit:</span>
                      <span className="font-semibold">AED {selectedItem.cost.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                      <span className="text-sm">Selling Price:</span>
                      <span className="font-semibold">AED {selectedItem.price.toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                      <span className="text-sm font-medium">Total Stock Value:</span>
                      <span className="font-bold text-blue-600">AED {(selectedItem.stock * selectedItem.cost).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                      <span className="text-sm font-medium">Potential Revenue:</span>
                      <span className="font-bold text-green-600">AED {(selectedItem.stock * selectedItem.price).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Supplier Information */}
              {selectedItem.supplier && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">Supplier Information</h3>
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <p className="font-medium">{selectedItem.supplier}</p>
                  </div>
                </div>
              )}

              {/* Description */}
              {selectedItem.description && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">Description</h3>
                  <p className="text-muted-foreground bg-muted/50 p-4 rounded-lg">
                    {selectedItem.description}
                  </p>
                </div>
              )}

              {/* Notes */}
              {selectedItem.notes && selectedItem.notes !== selectedItem.description && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">Notes</h3>
                  <p className="text-muted-foreground bg-muted/50 p-4 rounded-lg">
                    {selectedItem.notes}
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
                  <Button onClick={() => handleDownloadPDF(selectedItem)}>
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </Button>
                  <Button onClick={() => {
                    setIsDetailsDialogOpen(false);
                    handleEdit(selectedItem);
                  }}>
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Item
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

export default Items;
