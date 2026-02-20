import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Search, Edit, Trash2, Building2, Grid, Table, Eye, Mail, Phone,
  MapPin, Calendar, TrendingUp, TrendingDown, DollarSign, Filter
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getMockData, updateMockData, Vendor } from '@/lib/mockData';
import { useToast } from '@/hooks/use-toast';

interface VendorDetails extends Vendor {
  address?: string;
  paymentTerms?: string;
  totalPurchases?: number;
  pendingPayments?: number;
  lastOrderDate?: string;
  rating?: number;
  category?: string;
  notes?: string;
}

const Vendors = () => {
  const [vendors, setVendors] = useState<VendorDetails[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<VendorDetails | null>(null);
  const [selectedVendor, setSelectedVendor] = useState<VendorDetails | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  const [filterStatus, setFilterStatus] = useState<'all' | 'credit' | 'balanced'>('all');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    notes: '',
    paymentTerms: '',
    category: 'general'
  });
  const { toast } = useToast();

  useEffect(() => {
    loadVendors();
  }, []);

  const loadVendors = () => {
    const data = getMockData();
    const enhancedVendors: VendorDetails[] = (data.vendors || []).map((vendor: Vendor) => ({
      ...vendor,
      totalPurchases: Math.floor(Math.random() * 500000) + 50000,
      pendingPayments: vendor.balance < 0 ? Math.abs(vendor.balance) : 0,
      lastOrderDate: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      paymentTerms: ['Net 30', 'Net 60', 'COD', 'Advance'][Math.floor(Math.random() * 4)],
      category: ['General', 'Electronics', 'Raw Materials', 'Services', 'Office Supplies'][Math.floor(Math.random() * 5)],
      rating: Math.floor(Math.random() * 3) + 3
    }));
    setVendors(enhancedVendors);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = getMockData();
    
    if (editingVendor) {
      // Update existing vendor
      const updatedVendors = vendors.map(vendor => 
        vendor.id === editingVendor.id 
          ? { ...vendor, ...formData, address: formData.address, notes: formData.notes }
          : vendor
      );
      data.vendors = updatedVendors;
      updateMockData(data);
      setVendors(updatedVendors);
      toast({ title: 'Vendor updated successfully' });
    } else {
      // Add new vendor
      const newVendor: VendorDetails = {
        id: Date.now().toString(),
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        balance: 0,
        createdAt: new Date().toISOString().split('T')[0],
        totalPurchases: 0,
        pendingPayments: 0,
        paymentTerms: formData.paymentTerms,
        category: formData.category,
        rating: 5
      };
      data.vendors = [...vendors, newVendor];
      updateMockData(data);
      setVendors([...vendors, newVendor]);
      toast({ title: 'Vendor added successfully' });
    }
    
    setIsDialogOpen(false);
    setEditingVendor(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({ 
      name: '', 
      email: '', 
      phone: '', 
      address: '', 
      notes: '', 
      paymentTerms: '',
      category: 'general'
    });
  };

  const handleEdit = (vendor: VendorDetails) => {
    setEditingVendor(vendor);
    setFormData({
      name: vendor.name,
      email: vendor.email,
      phone: vendor.phone,
      address: vendor.address || '',
      notes: vendor.notes || '',
      paymentTerms: vendor.paymentTerms || '',
      category: vendor.category || 'general'
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (vendorId: string) => {
    const data = getMockData();
    const updatedVendors = vendors.filter(v => v.id !== vendorId);
    data.vendors = updatedVendors;
    updateMockData(data);
    setVendors(updatedVendors);
    toast({ title: 'Vendor deleted successfully' });
  };

  const handleViewDetails = (vendor: VendorDetails) => {
    setSelectedVendor(vendor);
    setIsDetailsDialogOpen(true);
  };

  const filteredVendors = vendors.filter(vendor => {
    const matchesSearch = vendor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         vendor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (vendor.phone && vendor.phone.includes(searchTerm));
    
    if (filterStatus === 'credit') {
      return matchesSearch && vendor.balance < 0;
    } else if (filterStatus === 'balanced') {
      return matchesSearch && vendor.balance >= 0;
    }
    return matchesSearch;
  });

  const totalVendors = vendors.length;
  const creditVendors = vendors.filter(v => v.balance < 0).length;
  const totalBalance = vendors.reduce((sum, v) => sum + Math.abs(v.balance), 0);
  const totalPurchases = vendors.reduce((sum, v) => sum + (v.totalPurchases || 0), 0);

  const getStatusColor = (balance: number) => {
    if (balance < 0) return 'destructive';
    if (balance > 0) return 'default';
    return 'secondary';
  };

  const getStatusText = (balance: number) => {
    if (balance < 0) return 'Credit';
    if (balance > 0) return 'Advance';
    return 'Balanced';
  };

  const getRatingStars = (rating: number) => {
    return '⭐'.repeat(rating) + '☆'.repeat(5 - rating);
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
            <h1 className="text-3xl font-bold gradient-text">Vendor Management</h1>
            <p className="text-muted-foreground mt-1">Manage your vendor relationships and track payment balances</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => {
                setEditingVendor(null);
                resetForm();
              }} className="w-full sm:w-auto justify-center" size="sm">
                <Plus className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Add New Vendor</span>
                <span className="sm:hidden">Vendor</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{editingVendor ? 'Edit Vendor' : 'Add New Vendor'}</DialogTitle>
                <DialogDescription>
                  {editingVendor ? 'Update vendor information and payment terms' : 'Enter vendor details and establish payment terms'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Company Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">General</SelectItem>
                        <SelectItem value="electronics">Electronics</SelectItem>
                        <SelectItem value="raw_materials">Raw Materials</SelectItem>
                        <SelectItem value="services">Services</SelectItem>
                        <SelectItem value="office_supplies">Office Supplies</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="paymentTerms">Payment Terms</Label>
                  <Select value={formData.paymentTerms} onValueChange={(value) => setFormData({ ...formData, paymentTerms: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select payment terms" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="COD">Cash on Delivery</SelectItem>
                      <SelectItem value="Advance">Advance Payment</SelectItem>
                      <SelectItem value="Net 30">Net 30 Days</SelectItem>
                      <SelectItem value="Net 60">Net 60 Days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="address">Address</Label>
                  <Textarea
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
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
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingVendor ? 'Update' : 'Add'} Vendor
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <Building2 className="h-8 w-8 text-blue-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Total Vendors</p>
                    <p className="text-2xl font-bold">{totalVendors}</p>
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
                  <TrendingDown className="h-8 w-8 text-red-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Credit Balance</p>
                    <p className="text-2xl font-bold text-red-600">AED {totalBalance.toLocaleString()}</p>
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
                  <img
                    src="/new-dirham-symbol-main/svg/UAE_Dirham_Symbol.svg"
                    alt="AED"
                    className="h-8 w-8 object-contain"
                  />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Total Purchases</p>
                    <p className="text-2xl font-bold text-green-600">AED {totalPurchases.toLocaleString()}</p>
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
                  <TrendingUp className="h-8 w-8 text-orange-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Credit Vendors</p>
                    <p className="text-2xl font-bold text-orange-600">{creditVendors}</p>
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
                placeholder="Search vendors by name, email, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={filterStatus} onValueChange={(value: 'all' | 'credit' | 'balanced') => setFilterStatus(value)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Vendors</SelectItem>
                <SelectItem value="credit">Credit Balance</SelectItem>
                <SelectItem value="balanced">Balanced</SelectItem>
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
            {filteredVendors.map((vendor, i) => (
              <motion.div
                key={vendor.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Building2 className="w-5 h-5 text-blue-600" />
                          {vendor.name}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-1 mt-1">
                          <Mail className="w-3 h-3" />
                          {vendor.email}
                        </CardDescription>
                      </div>
                      <Badge variant={getStatusColor(vendor.balance)}>
                        {getStatusText(vendor.balance)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {vendor.phone && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Phone className="w-3 h-3" />
                          {vendor.phone}
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Balance:</span>
                        <span className={`font-semibold ${vendor.balance < 0 ? 'text-red-600' : 'text-green-600'}`}>
                          AED {Math.abs(vendor.balance).toLocaleString()}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Total Purchases:</span>
                        <span className="font-semibold">AED {(vendor.totalPurchases || 0).toLocaleString()}</span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Rating:</span>
                        <span className="text-xs">{getRatingStars(vendor.rating || 5)}</span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Payment Terms:</span>
                        <Badge variant="outline" className="text-xs">
                          {vendor.paymentTerms || 'Not set'}
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Category:</span>
                        <Badge variant="secondary" className="text-xs">
                          {vendor.category || 'General'}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="w-3 h-3" />
                        Created: {new Date(vendor.createdAt).toLocaleDateString()}
                      </div>

                      <div className="flex space-x-2 pt-2 border-t">
                        <Button size="sm" variant="outline" onClick={() => handleViewDetails(vendor)} className="flex-1">
                          <Eye className="w-4 h-4 mr-1" />
                          Details
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleEdit(vendor)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleDelete(vendor.id)}>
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
                      <th className="text-left p-4 font-medium">Vendor</th>
                      <th className="text-left p-4 font-medium">Contact</th>
                      <th className="text-left p-4 font-medium">Category</th>
                      <th className="text-left p-4 font-medium">Balance</th>
                      <th className="text-left p-4 font-medium">Total Purchases</th>
                      <th className="text-left p-4 font-medium">Payment Terms</th>
                      <th className="text-left p-4 font-medium">Rating</th>
                      <th className="text-left p-4 font-medium">Status</th>
                      <th className="text-left p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredVendors.map((vendor, i) => (
                      <motion.tr
                        key={vendor.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="border-b hover:bg-muted/30 transition-colors"
                      >
                        <td className="p-4">
                          <div>
                            <div className="font-medium flex items-center gap-2">
                              <Building2 className="w-4 h-4 text-blue-600" />
                              {vendor.name}
                            </div>
                            <div className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                              <Calendar className="w-3 h-3" />
                              {new Date(vendor.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1 text-sm">
                              <Mail className="w-3 h-3" />
                              {vendor.email}
                            </div>
                            {vendor.phone && (
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Phone className="w-3 h-3" />
                                {vendor.phone}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="p-4">
                          <Badge variant="secondary" className="text-xs">
                            {vendor.category || 'General'}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className={`font-semibold ${vendor.balance < 0 ? 'text-red-600' : 'text-green-600'}`}>
                            AED {Math.abs(vendor.balance).toLocaleString()}
                          </div>
                          {vendor.pendingPayments && vendor.pendingPayments > 0 && (
                            <div className="text-xs text-red-600">
                              Pending: AED {vendor.pendingPayments.toLocaleString()}
                            </div>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="font-semibold">
                            AED {(vendor.totalPurchases || 0).toLocaleString()}
                          </div>
                          {vendor.lastOrderDate && (
                            <div className="text-xs text-muted-foreground">
                              Last: {new Date(vendor.lastOrderDate).toLocaleDateString()}
                            </div>
                          )}
                        </td>
                        <td className="p-4">
                          <Badge variant="outline" className="text-xs">
                            {vendor.paymentTerms || 'Not set'}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="text-xs">
                            {getRatingStars(vendor.rating || 5)}
                          </div>
                        </td>
                        <td className="p-4">
                          <Badge variant={getStatusColor(vendor.balance)}>
                            {getStatusText(vendor.balance)}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="flex space-x-2">
                            <Button size="sm" variant="outline" onClick={() => handleViewDetails(vendor)}>
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleEdit(vendor)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleDelete(vendor.id)}>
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

      {/* Vendor Details Dialog */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-blue-600" />
              Vendor Details
            </DialogTitle>
            <DialogDescription>
              Complete vendor information and transaction history
            </DialogDescription>
          </DialogHeader>
          
          {selectedVendor && (
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Basic Information</h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Company Name</Label>
                      <p className="font-medium">{selectedVendor.name}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Email</Label>
                      <p className="font-medium flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        {selectedVendor.email}
                      </p>
                    </div>
                    {selectedVendor.phone && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Phone</Label>
                        <p className="font-medium flex items-center gap-2">
                          <Phone className="w-4 h-4" />
                          {selectedVendor.phone}
                        </p>
                      </div>
                    )}
                    {selectedVendor.address && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Address</Label>
                        <p className="font-medium flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          {selectedVendor.address}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Business Details</h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Category</Label>
                      <p className="font-medium">
                        <Badge variant="secondary">{selectedVendor.category || 'General'}</Badge>
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Payment Terms</Label>
                      <p className="font-medium">
                        <Badge variant="outline">{selectedVendor.paymentTerms || 'Not set'}</Badge>
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Rating</Label>
                      <p className="font-medium">{getRatingStars(selectedVendor.rating || 5)}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Status</Label>
                      <p className="font-medium">
                        <Badge variant={getStatusColor(selectedVendor.balance)}>
                          {getStatusText(selectedVendor.balance)}
                        </Badge>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Financial Summary */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Financial Summary</h3>
                <div className="grid grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="p-4 text-center">
                      <p className="text-sm text-muted-foreground">Current Balance</p>
                      <p className={`text-xl font-bold ${selectedVendor.balance < 0 ? 'text-red-600' : 'text-green-600'}`}>
                        AED {Math.abs(selectedVendor.balance).toLocaleString()}
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <p className="text-sm text-muted-foreground">Total Purchases</p>
                      <p className="text-xl font-bold text-blue-600">
                        AED {(selectedVendor.totalPurchases || 0).toLocaleString()}
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <p className="text-sm text-muted-foreground">Pending Payments</p>
                      <p className="text-xl font-bold text-orange-600">
                        AED {(selectedVendor.pendingPayments || 0).toLocaleString()}
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <p className="text-sm text-muted-foreground">Relationship</p>
                      <p className="text-xl font-bold text-green-600">
                        {Math.floor((Date.now() - new Date(selectedVendor.createdAt).getTime()) / (1000 * 60 * 60 * 24))} days
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Notes */}
              {selectedVendor.notes && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">Notes</h3>
                  <p className="text-muted-foreground bg-muted/50 p-4 rounded-lg">
                    {selectedVendor.notes}
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-end space-x-2 border-t pt-6">
                <Button variant="outline" onClick={() => setIsDetailsDialogOpen(false)}>
                  Close
                </Button>
                <Button onClick={() => {
                  setIsDetailsDialogOpen(false);
                  handleEdit(selectedVendor);
                }}>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Vendor
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Vendors;
