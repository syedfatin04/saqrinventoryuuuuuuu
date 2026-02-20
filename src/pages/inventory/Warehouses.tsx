import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Search, Edit, Trash2, Warehouse, Grid, Table, Eye, Filter, MapPin,
  Phone, Mail, Building2, TrendingUp, TrendingDown, BarChart3, Download,
  Share, Calendar, AlertTriangle, CheckCircle, Clock, Users, Package
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getMockData, updateMockData } from '@/lib/mockData';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';

interface Warehouse {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  capacity: number;
  currentStock: number;
  manager: string;
  phone: string;
  email: string;
  status: 'active' | 'inactive' | 'maintenance';
  notes: string;
  totalItems?: number;
  lastInventoryDate?: string;
  nextInventoryDate?: string;
  operatingHours?: string;
  type?: 'main' | 'branch' | 'distribution' | 'storage';
  temperature?: string;
  securityLevel?: 'low' | 'medium' | 'high';
  createdAt?: string;
  updatedAt?: string;
}

const Warehouses = () => {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState<Warehouse | null>(null);
  const [selectedWarehouse, setSelectedWarehouse] = useState<Warehouse | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterCapacity, setFilterCapacity] = useState<string>('all');
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    capacity: '',
    manager: '',
    phone: '',
    email: '',
    operatingHours: '',
    type: 'main' as 'main' | 'branch' | 'distribution' | 'storage',
    temperature: '',
    securityLevel: 'medium' as 'low' | 'medium' | 'high',
    status: 'active' as 'active' | 'inactive' | 'maintenance',
    notes: ''
  });
  const { toast } = useToast();

  const warehouseTypes = [
    { value: 'main', label: 'Main Warehouse' },
    { value: 'branch', label: 'Branch Warehouse' },
    { value: 'distribution', label: 'Distribution Center' },
    { value: 'storage', label: 'Storage Facility' }
  ];

  const securityLevels = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' }
  ];

  const temperatures = [
    'Ambient (15-25°C)', 'Cold Storage (2-8°C)', 'Freezer (-18°C)', 
    'Climate Controlled (20-22°C)', 'Refrigerated (0-4°C)'
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const data = getMockData();
    
    // Generate enhanced warehouse data
    const enhancedWarehouses: Warehouse[] = (data.warehouses || []).map((warehouse: Warehouse) => {
      const type: 'main' | 'branch' | 'distribution' | 'storage' = ['main', 'branch', 'distribution', 'storage'][Math.floor(Math.random() * 4)] as 'main' | 'branch' | 'distribution' | 'storage';
      const status: 'active' | 'inactive' | 'maintenance' = ['active', 'inactive', 'maintenance'][Math.floor(Math.random() * 3)] as 'active' | 'inactive' | 'maintenance';
      const securityLevel: 'low' | 'medium' | 'high' = ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as 'low' | 'medium' | 'high';
      
      return {
        ...warehouse,
        type,
        status,
        totalItems: Math.floor(Math.random() * 500) + 50,
        lastInventoryDate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        nextInventoryDate: new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        operatingHours: '24/7',
        temperature: temperatures[Math.floor(Math.random() * temperatures.length)],
        securityLevel,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    });
    
    setWarehouses(enhancedWarehouses);
  };

  const totalWarehouses = warehouses.length;
  const activeWarehouses = warehouses.filter(w => w.status === 'active').length;
  const totalCapacity = warehouses.reduce((sum, w) => sum + w.capacity, 0);
  const totalStock = warehouses.reduce((sum, w) => sum + w.currentStock, 0);
  const averageUtilization = totalCapacity > 0 ? ((totalStock / totalCapacity) * 100).toFixed(1) : '0';
  const lowCapacityWarehouses = warehouses.filter(w => (w.currentStock / w.capacity) > 0.9).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = getMockData();
    
    if (editingWarehouse) {
      // Update existing warehouse
      const updatedWarehouses = warehouses.map(warehouse => 
        warehouse.id === editingWarehouse.id 
          ? { 
              ...warehouse,
              name: formData.name,
              address: formData.address,
              city: formData.city,
              state: formData.state,
              zipCode: formData.zipCode,
              country: formData.country,
              capacity: parseInt(formData.capacity),
              manager: formData.manager,
              phone: formData.phone,
              email: formData.email,
              operatingHours: formData.operatingHours,
              type: formData.type,
              temperature: formData.temperature,
              securityLevel: formData.securityLevel,
              status: formData.status,
              notes: formData.notes,
              updatedAt: new Date().toISOString()
            }
          : warehouse
      );
      data.warehouses = updatedWarehouses;
      updateMockData(data);
      setWarehouses(updatedWarehouses);
      toast({ title: 'Warehouse updated successfully' });
    } else {
      // Add new warehouse
      const newWarehouse: Warehouse = {
        id: Date.now().toString(),
        name: formData.name,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        zipCode: formData.zipCode,
        country: formData.country,
        capacity: parseInt(formData.capacity),
        currentStock: 0,
        manager: formData.manager,
        phone: formData.phone,
        email: formData.email,
        operatingHours: formData.operatingHours,
        type: formData.type,
        temperature: formData.temperature,
        securityLevel: formData.securityLevel,
        status: formData.status,
        notes: formData.notes,
        totalItems: 0,
        lastInventoryDate: new Date().toISOString().split('T')[0],
        nextInventoryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      data.warehouses = [...warehouses, newWarehouse];
      updateMockData(data);
      setWarehouses([...warehouses, newWarehouse]);
      toast({ title: 'Warehouse created successfully' });
    }
    
    setIsDialogOpen(false);
    setEditingWarehouse(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      address: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
      capacity: '',
      manager: '',
      phone: '',
      email: '',
      operatingHours: '',
      type: 'main',
      temperature: '',
      securityLevel: 'medium',
      status: 'active',
      notes: ''
    });
  };

  const handleEdit = (warehouse: Warehouse) => {
    setEditingWarehouse(warehouse);
    setFormData({
      name: warehouse.name,
      address: warehouse.address,
      city: warehouse.city,
      state: warehouse.state,
      zipCode: warehouse.zipCode,
      country: warehouse.country,
      capacity: warehouse.capacity.toString(),
      manager: warehouse.manager,
      phone: warehouse.phone,
      email: warehouse.email,
      operatingHours: warehouse.operatingHours || '',
      type: warehouse.type || 'main',
      temperature: warehouse.temperature || '',
      securityLevel: warehouse.securityLevel || 'medium',
      status: warehouse.status,
      notes: warehouse.notes
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (warehouseId: string) => {
    const data = getMockData();
    const updatedWarehouses = warehouses.filter(warehouse => warehouse.id !== warehouseId);
    data.warehouses = updatedWarehouses;
    updateMockData(data);
    setWarehouses(updatedWarehouses);
    toast({ title: 'Warehouse deleted successfully' });
  };

  const handleViewDetails = (warehouse: Warehouse) => {
    setSelectedWarehouse(warehouse);
    setIsDetailsDialogOpen(true);
  };

  const handleDownloadPDF = (warehouse: Warehouse) => {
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
    pdf.text('WAREHOUSE DETAILS', 20, 25);
    
    pdf.setFontSize(headerFontSize);
    pdf.text(`ID: ${warehouse.id}`, 150, 25);
    
    // Reset text color
    pdf.setTextColor(0, 0, 0);
    
    // Warehouse information
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Warehouse Information', 20, 55);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Name: ${warehouse.name}`, 20, 65);
    pdf.text(`Type: ${warehouse.type?.toUpperCase() || 'MAIN'}`, 20, 70);
    pdf.text(`Status: ${warehouse.status.toUpperCase()}`, 20, 75);
    
    // Address
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Address', 20, 90);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`${warehouse.address}`, 20, 100);
    pdf.text(`${warehouse.city}, ${warehouse.state} ${warehouse.zipCode}`, 20, 105);
    pdf.text(`${warehouse.country}`, 20, 110);
    
    // Contact Information
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Contact Information', 120, 55);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Manager: ${warehouse.manager}`, 120, 65);
    pdf.text(`Phone: ${warehouse.phone}`, 120, 70);
    pdf.text(`Email: ${warehouse.email}`, 120, 75);
    
    // Capacity Information
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Capacity Information', 20, 125);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Total Capacity: ${warehouse.capacity.toLocaleString()} units`, 20, 135);
    pdf.text(`Current Stock: ${warehouse.currentStock.toLocaleString()} units`, 20, 140);
    const utilization = warehouse.capacity > 0 ? ((warehouse.currentStock / warehouse.capacity) * 100).toFixed(1) : '0';
    pdf.text(`Utilization: ${utilization}%`, 20, 145);
    
    // Additional Information
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Additional Information', 120, 125);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Operating Hours: ${warehouse.operatingHours || '24/7'}`, 120, 135);
    pdf.text(`Temperature: ${warehouse.temperature || 'Ambient'}`, 120, 140);
    pdf.text(`Security Level: ${warehouse.securityLevel?.toUpperCase() || 'MEDIUM'}`, 120, 145);
    
    // Footer
    const pageHeight = pdf.internal.pageSize.height;
    pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
    pdf.rect(0, pageHeight - 20, 210, 20, 'F');
    
    pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
    pdf.setFontSize(smallFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Generated on ${new Date().toLocaleDateString()}`, 20, pageHeight - 15);
    pdf.text('SAQR BLOOM WAREHOUSE SYSTEM', 105, pageHeight - 15, { align: 'center' });
    
    // Save the PDF
    pdf.save(`Warehouse_${warehouse.name.replace(/\s+/g, '_')}.pdf`);
    
    toast({
      title: "PDF downloaded",
      description: `Warehouse details for ${warehouse.name} has been downloaded as PDF.`
    });
  };

  const handleShare = async (warehouse: Warehouse) => {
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
      pdf.text('WAREHOUSE DETAILS', 20, 25);
      
      pdf.setFontSize(headerFontSize);
      pdf.text(`ID: ${warehouse.id}`, 150, 25);
      
      // Reset text color
      pdf.setTextColor(0, 0, 0);
      
      // Warehouse information
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Warehouse Information', 20, 55);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Name: ${warehouse.name}`, 20, 65);
      pdf.text(`Type: ${warehouse.type?.toUpperCase() || 'MAIN'}`, 20, 70);
      pdf.text(`Status: ${warehouse.status.toUpperCase()}`, 20, 75);
      
      // Address
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Address', 20, 90);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`${warehouse.address}`, 20, 100);
      pdf.text(`${warehouse.city}, ${warehouse.state} ${warehouse.zipCode}`, 20, 105);
      pdf.text(`${warehouse.country}`, 20, 110);
      
      // Contact Information
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Contact Information', 120, 55);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Manager: ${warehouse.manager}`, 120, 65);
      pdf.text(`Phone: ${warehouse.phone}`, 120, 70);
      pdf.text(`Email: ${warehouse.email}`, 120, 75);
      
      // Capacity Information
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Capacity Information', 20, 125);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Total Capacity: ${warehouse.capacity.toLocaleString()} units`, 20, 135);
      pdf.text(`Current Stock: ${warehouse.currentStock.toLocaleString()} units`, 20, 140);
      const utilization = warehouse.capacity > 0 ? ((warehouse.currentStock / warehouse.capacity) * 100).toFixed(1) : '0';
      pdf.text(`Utilization: ${utilization}%`, 20, 145);
      
      // Additional Information
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Additional Information', 120, 125);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Operating Hours: ${warehouse.operatingHours || '24/7'}`, 120, 135);
      pdf.text(`Temperature: ${warehouse.temperature || 'Ambient'}`, 120, 140);
      pdf.text(`Security Level: ${warehouse.securityLevel?.toUpperCase() || 'MEDIUM'}`, 120, 145);
      
      // Footer
      const pageHeight = pdf.internal.pageSize.height;
      pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
      pdf.rect(0, pageHeight - 20, 210, 20, 'F');
      
      pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
      pdf.setFontSize(smallFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Generated on ${new Date().toLocaleDateString()}`, 20, pageHeight - 15);
      pdf.text('SAQR BLOOM WAREHOUSE SYSTEM', 105, pageHeight - 15, { align: 'center' });
      pdf.text('Page 1 of 1', 105, pageHeight - 10, { align: 'center' });
      
      // Convert PDF to blob
      const pdfBlob = pdf.output('blob');
      const pdfFile = new File([pdfBlob], `Warehouse_${warehouse.name.replace(/\s+/g, '_')}.pdf`, { type: 'application/pdf' });
      
      // Check if Web Share API is available and supports file sharing
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          title: `Warehouse Details - ${warehouse.name}`,
          text: `Warehouse: ${warehouse.name} - Capacity: ${warehouse.capacity} units - Current Stock: ${warehouse.currentStock} units`,
          files: [pdfFile]
        });
        
        toast({
          title: "PDF shared successfully",
          description: `Warehouse details for ${warehouse.name} PDF has been shared.`
        });
      } else {
        // Fallback: Download the PDF
        pdf.save(`Warehouse_${warehouse.name.replace(/\s+/g, '_')}.pdf`);
        
        toast({
          title: "PDF downloaded",
          description: `Warehouse details for ${warehouse.name} PDF has been downloaded. Share functionality not supported on this device.`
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

  const filteredWarehouses = warehouses.filter(warehouse => {
    const matchesSearch = warehouse.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         warehouse.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         warehouse.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         warehouse.manager.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || warehouse.status === filterStatus;
    const matchesType = filterType === 'all' || warehouse.type === filterType;
    
    let matchesCapacity = true;
    if (filterCapacity === 'low') {
      matchesCapacity = (warehouse.currentStock / warehouse.capacity) > 0.9;
    } else if (filterCapacity === 'medium') {
      matchesCapacity = (warehouse.currentStock / warehouse.capacity) >= 0.5 && (warehouse.currentStock / warehouse.capacity) <= 0.9;
    } else if (filterCapacity === 'high') {
      matchesCapacity = (warehouse.currentStock / warehouse.capacity) < 0.5;
    }
    
    return matchesSearch && matchesStatus && matchesType && matchesCapacity;
  });

  const getStatusColor = (status: string): "default" | "destructive" | "secondary" | "outline" => {
    switch (status) {
      case 'active': return 'default';
      case 'inactive': return 'secondary';
      case 'maintenance': return 'destructive';
      default: return 'secondary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-4 h-4" />;
      case 'inactive': return <Clock className="w-4 h-4" />;
      case 'maintenance': return <AlertTriangle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getCapacityStatus = (warehouse: Warehouse) => {
    const utilization = (warehouse.currentStock / warehouse.capacity) * 100;
    if (utilization > 90) return { color: 'destructive' as const, icon: AlertTriangle, text: 'Near Capacity' };
    if (utilization > 75) return { color: 'secondary' as const, icon: TrendingUp, text: 'High Usage' };
    if (utilization > 50) return { color: 'default' as const, icon: BarChart3, text: 'Moderate Usage' };
    return { color: 'default' as const, icon: TrendingDown, text: 'Low Usage' };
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
            <h1 className="text-3xl font-bold gradient-text">Warehouses</h1>
            <p className="text-muted-foreground mt-1">Manage your warehouse locations and capacity</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => {
                setEditingWarehouse(null);
                resetForm();
              }} className="w-full sm:w-auto justify-center" size="sm">
                <Plus className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">New Warehouse</span>
                <span className="sm:hidden">Warehouse</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingWarehouse ? 'Edit Warehouse' : 'Create New Warehouse'}</DialogTitle>
                <DialogDescription>
                  {editingWarehouse ? 'Update warehouse information' : 'Add a new warehouse to your network'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Warehouse Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="type">Type *</Label>
                    <Select value={formData.type} onValueChange={(value: any) => setFormData({ ...formData, type: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {warehouseTypes.map(type => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="manager">Manager *</Label>
                    <Input
                      id="manager"
                      value={formData.manager}
                      onChange={(e) => setFormData({ ...formData, manager: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone *</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="address">Address *</Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-4 gap-4">
                  <div>
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="state">State *</Label>
                    <Input
                      id="state"
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="zipCode">Zip Code *</Label>
                    <Input
                      id="zipCode"
                      value={formData.zipCode}
                      onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="country">Country *</Label>
                    <Input
                      id="country"
                      value={formData.country}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="capacity">Capacity (units) *</Label>
                    <Input
                      id="capacity"
                      type="number"
                      value={formData.capacity}
                      onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="operatingHours">Operating Hours</Label>
                    <Input
                      id="operatingHours"
                      value={formData.operatingHours}
                      onChange={(e) => setFormData({ ...formData, operatingHours: e.target.value })}
                      placeholder="24/7"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="temperature">Temperature</Label>
                    <Select value={formData.temperature} onValueChange={(value) => setFormData({ ...formData, temperature: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select temperature" />
                      </SelectTrigger>
                      <SelectContent>
                        {temperatures.map(temp => (
                          <SelectItem key={temp} value={temp}>
                            {temp}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="securityLevel">Security Level</Label>
                    <Select value={formData.securityLevel} onValueChange={(value: any) => setFormData({ ...formData, securityLevel: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {securityLevels.map(level => (
                          <SelectItem key={level.value} value={level.value}>
                            {level.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
                        <SelectItem value="maintenance">Maintenance</SelectItem>
                      </SelectContent>
                    </Select>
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
                    {editingWarehouse ? 'Update' : 'Create'} Warehouse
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
                  <Warehouse className="h-8 w-8 text-blue-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Total Warehouses</p>
                    <p className="text-2xl font-bold">{totalWarehouses}</p>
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
                    <p className="text-sm font-medium text-muted-foreground">Active</p>
                    <p className="text-2xl font-bold text-green-600">{activeWarehouses}</p>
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
                  <Package className="h-8 w-8 text-purple-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Total Capacity</p>
                    <p className="text-2xl font-bold text-purple-600">{totalCapacity.toLocaleString()}</p>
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
                  <BarChart3 className="h-8 w-8 text-orange-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Avg Utilization</p>
                    <p className="text-2xl font-bold text-orange-600">{averageUtilization}%</p>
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
                    <p className="text-sm font-medium text-muted-foreground">Near Capacity</p>
                    <p className="text-2xl font-bold text-red-600">{lowCapacityWarehouses}</p>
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
                placeholder="Search warehouses by name, address, or manager..."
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
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="maintenance">Maintenance</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterType} onValueChange={(value) => setFilterType(value)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {warehouseTypes.map(type => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filterCapacity} onValueChange={(value) => setFilterCapacity(value)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Capacity</SelectItem>
                <SelectItem value="low">Low Usage</SelectItem>
                <SelectItem value="medium">Moderate Usage</SelectItem>
                <SelectItem value="high">High Usage</SelectItem>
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
            {filteredWarehouses.map((warehouse, i) => {
              const capacityStatus = getCapacityStatus(warehouse);
              const CapacityIcon = capacityStatus.icon;
              
              return (
                <motion.div
                  key={warehouse.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <CardTitle className="text-lg flex items-center gap-2">
                            <Warehouse className="w-5 h-5 text-blue-600" />
                            {warehouse.name}
                          </CardTitle>
                          <CardDescription className="flex items-center gap-1 mt-1">
                            <MapPin className="w-3 h-3" />
                            {warehouse.city}, {warehouse.state}
                          </CardDescription>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Badge variant={getStatusColor(warehouse.status)} className="text-xs">
                            {getStatusIcon(warehouse.status)}
                            <span className="ml-1">{warehouse.status.toUpperCase()}</span>
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {warehouse.type?.toUpperCase()}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Capacity:</span>
                          <span className="font-semibold text-blue-600">
                            {warehouse.currentStock.toLocaleString()} / {warehouse.capacity.toLocaleString()}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Utilization:</span>
                          <Badge variant={capacityStatus.color} className="text-xs">
                            <CapacityIcon className="w-3 h-3 mr-1" />
                            {((warehouse.currentStock / warehouse.capacity) * 100).toFixed(1)}%
                          </Badge>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Manager:</span>
                          <span className="font-medium">{warehouse.manager}</span>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Security:</span>
                          <Badge variant="outline" className="text-xs">
                            {warehouse.securityLevel?.toUpperCase()}
                          </Badge>
                        </div>

                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Phone className="w-3 h-3" />
                          {warehouse.phone}
                        </div>

                        <div className="flex space-x-2 pt-2 border-t">
                          <Button size="sm" variant="outline" onClick={() => handleViewDetails(warehouse)} className="flex-1">
                            <Eye className="w-4 h-4 mr-1" />
                            Details
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(warehouse)}>
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleShare(warehouse)}>
                            <Share className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleEdit(warehouse)}>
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
                      <th className="text-left p-4 font-medium">Warehouse</th>
                      <th className="text-left p-4 font-medium">Location</th>
                      <th className="text-left p-4 font-medium">Manager</th>
                      <th className="text-left p-4 font-medium">Capacity</th>
                      <th className="text-left p-4 font-medium">Utilization</th>
                      <th className="text-left p-4 font-medium">Type</th>
                      <th className="text-left p-4 font-medium">Status</th>
                      <th className="text-left p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredWarehouses.map((warehouse, i) => {
                      const capacityStatus = getCapacityStatus(warehouse);
                      const CapacityIcon = capacityStatus.icon;
                      
                      return (
                        <motion.tr
                          key={warehouse.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="border-b hover:bg-muted/30 transition-colors"
                        >
                          <td className="p-4">
                            <div className="font-medium flex items-center gap-2">
                              <Warehouse className="w-4 h-4 text-blue-600" />
                              {warehouse.name}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {warehouse.type}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="text-sm">{warehouse.city}, {warehouse.state}</div>
                            <div className="text-xs text-muted-foreground">
                              {warehouse.country}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="font-medium">{warehouse.manager}</div>
                            <div className="text-sm text-muted-foreground">
                              {warehouse.phone}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="font-medium">
                              {warehouse.currentStock.toLocaleString()} / {warehouse.capacity.toLocaleString()}
                            </div>
                          </td>
                          <td className="p-4">
                            <Badge variant={capacityStatus.color} className="text-xs">
                              <CapacityIcon className="w-3 h-3 mr-1" />
                              {((warehouse.currentStock / warehouse.capacity) * 100).toFixed(1)}%
                            </Badge>
                          </td>
                          <td className="p-4">
                            <Badge variant="outline" className="text-xs">
                              {warehouse.type?.toUpperCase()}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <Badge variant={getStatusColor(warehouse.status)} className="text-xs">
                              {getStatusIcon(warehouse.status)}
                              <span className="ml-1">{warehouse.status.toUpperCase()}</span>
                            </Badge>
                          </td>
                          <td className="p-4">
                            <div className="flex space-x-2">
                              <Button size="sm" variant="outline" onClick={() => handleViewDetails(warehouse)}>
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(warehouse)}>
                                <Download className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleShare(warehouse)}>
                                <Share className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleEdit(warehouse)}>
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

      {/* Warehouse Details Dialog */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Warehouse className="w-5 h-5 text-blue-600" />
              Warehouse Details
            </DialogTitle>
            <DialogDescription>
              Complete warehouse information and capacity details
            </DialogDescription>
          </DialogHeader>
          
          {selectedWarehouse && (
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Warehouse Information</h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Warehouse Name</Label>
                      <p className="font-medium">{selectedWarehouse.name}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Type</Label>
                      <p className="font-medium">
                        <Badge variant="outline">{selectedWarehouse.type?.toUpperCase() || 'MAIN'}</Badge>
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Status</Label>
                      <p className="font-medium">
                        <Badge variant={getStatusColor(selectedWarehouse.status)}>
                          {getStatusIcon(selectedWarehouse.status)}
                          <span className="ml-1">{selectedWarehouse.status.toUpperCase()}</span>
                        </Badge>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Contact Information</h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Manager</Label>
                      <p className="font-medium flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        {selectedWarehouse.manager}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Phone</Label>
                      <p className="font-medium flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        {selectedWarehouse.phone}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Email</Label>
                      <p className="font-medium flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        {selectedWarehouse.email}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Address Information */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Address Information</h3>
                <div className="p-4 bg-muted/50 rounded-lg">
                  <p className="font-medium mb-2 flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    {selectedWarehouse.address}
                  </p>
                  <p className="text-muted-foreground">
                    {selectedWarehouse.city}, {selectedWarehouse.state} {selectedWarehouse.zipCode}
                  </p>
                  <p className="text-muted-foreground">
                    {selectedWarehouse.country}
                  </p>
                </div>
              </div>

              {/* Capacity Information */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Capacity Information</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                      <span className="text-sm">Total Capacity:</span>
                      <span className="font-semibold">{selectedWarehouse.capacity.toLocaleString()} units</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                      <span className="text-sm">Current Stock:</span>
                      <span className="font-semibold">{selectedWarehouse.currentStock.toLocaleString()} units</span>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                      <span className="text-sm font-medium">Utilization Rate:</span>
                      <span className="font-bold text-blue-600">
                        {((selectedWarehouse.currentStock / selectedWarehouse.capacity) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                      <span className="text-sm font-medium">Available Space:</span>
                      <span className="font-bold text-green-600">
                        {(selectedWarehouse.capacity - selectedWarehouse.currentStock).toLocaleString()} units
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Additional Information */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Additional Information</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Operating Hours</Label>
                      <p className="font-medium">{selectedWarehouse.operatingHours || '24/7'}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Temperature</Label>
                      <p className="font-medium">{selectedWarehouse.temperature || 'Ambient'}</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Security Level</Label>
                      <p className="font-medium">
                        <Badge variant="outline">{selectedWarehouse.securityLevel?.toUpperCase() || 'MEDIUM'}</Badge>
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Total Items</Label>
                      <p className="font-medium">{selectedWarehouse.totalItems || 0} items</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Notes */}
              {selectedWarehouse.notes && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">Notes</h3>
                  <p className="text-muted-foreground bg-muted/50 p-4 rounded-lg">
                    {selectedWarehouse.notes}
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
                  <Button onClick={() => handleDownloadPDF(selectedWarehouse)}>
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </Button>
                  <Button onClick={() => {
                    setIsDetailsDialogOpen(false);
                    handleEdit(selectedWarehouse);
                  }}>
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Warehouse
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

export default Warehouses;
