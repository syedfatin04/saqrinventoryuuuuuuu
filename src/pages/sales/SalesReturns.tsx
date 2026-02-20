import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Eye, Download, Share2, Edit, Trash2, Plus, Search, Filter, X, Check, AlertCircle, Package, User, Calendar, DollarSign, FileText, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { getMockData, updateMockData } from '@/lib/mockData';
import { toast } from 'sonner';
import jsPDF from 'jspdf';

interface SalesReturn {
  id: string;
  returnNumber: string;
  customerId: string;
  customerName: string;
  date: string;
  items: Array<{
    itemId: string;
    itemName: string;
    quantity: number;
    price: number;
    total: number;
    reason: string;
  }>;
  subtotal: number;
  tax: number;
  total: number;
  status: 'pending' | 'approved' | 'rejected' | 'processed' | 'refunded';
  refundAmount?: number;
  refundDate?: string;
  notes?: string;
  createdBy: string;
}

const SalesReturns = () => {
  const navigate = useNavigate();
  const [returns, setReturns] = useState<SalesReturn[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [editingReturn, setEditingReturn] = useState<SalesReturn | null>(null);
  const [selectedReturn, setSelectedReturn] = useState<SalesReturn | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'processed' | 'refunded'>('all');
  const [formData, setFormData] = useState({
    customerId: '',
    returnDate: new Date().toISOString().split('T')[0],
    notes: '',
    items: [{ itemId: '', quantity: 1, reason: '' }]
  });
  
  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const data = getMockData();
    setCustomers(data.customers || []);
    setItems(data.items || []);
    
    // Generate sample sales returns if not present
    if (!data.salesReturns || data.salesReturns.length === 0) {
      const sampleReturns: SalesReturn[] = [
        {
          id: 'SR001',
          returnNumber: 'SR-2025-001',
          customerId: 'CUST001',
          customerName: 'Acme Corporation',
          date: '2025-02-10',
          items: [
            { itemId: 'ITEM001', itemName: 'Laptop Pro 15"', quantity: 2, price: 4999, total: 9998, reason: 'Defective product' },
            { itemId: 'ITEM002', itemName: 'Wireless Mouse', quantity: 5, price: 149, total: 745, reason: 'Wrong item delivered' }
          ],
          subtotal: 10743,
          tax: 1074.3,
          total: 11817.3,
          status: 'approved',
          refundAmount: 11817.3,
          refundDate: '2025-02-12',
          notes: 'Customer returned defective items',
          createdBy: 'John Smith'
        },
        {
          id: 'SR002',
          returnNumber: 'SR-2025-002',
          customerId: 'CUST002',
          customerName: 'Tech Solutions Inc',
          date: '2025-02-15',
          items: [
            { itemId: 'ITEM003', itemName: 'Office Chair Deluxe', quantity: 1, price: 1299, total: 1299, reason: 'Damaged during shipping' }
          ],
          subtotal: 1299,
          tax: 129.9,
          total: 1428.9,
          status: 'pending',
          notes: 'Return request pending approval',
          createdBy: 'Sarah Johnson'
        },
        {
          id: 'SR003',
          returnNumber: 'SR-2025-003',
          customerId: 'CUST003',
          customerName: 'Global Traders Ltd',
          date: '2025-02-18',
          items: [
            { itemId: 'ITEM004', itemName: 'Standing Desk', quantity: 3, price: 1999, total: 5997, reason: 'Product not as described' }
          ],
          subtotal: 5997,
          tax: 599.7,
          total: 6596.7,
          status: 'processed',
          refundAmount: 6596.7,
          refundDate: '2025-02-20',
          notes: 'Refund processed via bank transfer',
          createdBy: 'Mike Wilson'
        }
      ];
      
      const updatedData = { ...data, salesReturns: sampleReturns };
      updateMockData(updatedData);
      setReturns(sampleReturns);
    } else {
      setReturns(data.salesReturns || []);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'secondary';
      case 'approved': return 'default';
      case 'rejected': return 'destructive';
      case 'processed': return 'default';
      case 'refunded': return 'default';
      default: return 'secondary';
    }
  };

  const handleViewDetails = (returnItem: SalesReturn) => {
    setSelectedReturn(returnItem);
    setIsDetailsDialogOpen(true);
  };

  const handleEdit = (returnItem: SalesReturn) => {
    setEditingReturn(returnItem);
    setFormData({
      customerId: returnItem.customerId,
      returnDate: returnItem.date,
      notes: returnItem.notes || '',
      items: returnItem.items.map(item => ({
        itemId: item.itemId,
        quantity: item.quantity,
        reason: item.reason
      }))
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (returnItem: SalesReturn) => {
    if (window.confirm('Are you sure you want to delete this sales return?')) {
      const updatedReturns = returns.filter(r => r.id !== returnItem.id);
      setReturns(updatedReturns);
      const data = getMockData();
      const updatedData = { ...data, salesReturns: updatedReturns };
      updateMockData(updatedData);
      toast('Sales return deleted successfully');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const customer = customers.find(c => c.id === formData.customerId);
    if (!customer) {
      toast('Please select a customer');
      return;
    }

    const returnItems = formData.items.map(item => {
      const itemData = items.find(i => i.id === item.itemId);
      return {
        itemId: item.itemId,
        itemName: itemData?.name || 'Unknown Item',
        quantity: item.quantity,
        price: itemData?.price || 0,
        total: (itemData?.price || 0) * item.quantity,
        reason: item.reason
      };
    });

    const subtotal = returnItems.reduce((sum, item) => sum + item.total, 0);
    const tax = subtotal * 0.1;
    const total = subtotal + tax;

    const newReturn: SalesReturn = {
      id: editingReturn ? editingReturn.id : `SR${String(returns.length + 1).padStart(3, '0')}`,
      returnNumber: editingReturn ? editingReturn.returnNumber : `SR-2025-${String(returns.length + 1).padStart(3, '0')}`,
      customerId: formData.customerId,
      customerName: customer.name,
      date: formData.returnDate,
      items: returnItems,
      subtotal,
      tax,
      total,
      status: 'pending',
      notes: formData.notes,
      createdBy: 'Current User'
    };

    if (editingReturn) {
      const updatedReturns = returns.map(r => r.id === editingReturn.id ? newReturn : r);
      setReturns(updatedReturns);
      const data = getMockData();
      const updatedData = { ...data, salesReturns: updatedReturns };
      updateMockData(updatedData);
      toast('Sales return updated successfully');
    } else {
      const updatedReturns = [...returns, newReturn];
      setReturns(updatedReturns);
      const data = getMockData();
      const updatedData = { ...data, salesReturns: updatedReturns };
      updateMockData(updatedData);
      toast('Sales return created successfully');
    }

    setIsDialogOpen(false);
    setEditingReturn(null);
    setFormData({
      customerId: '',
      returnDate: new Date().toISOString().split('T')[0],
      notes: '',
      items: [{ itemId: '', quantity: 1, reason: '' }]
    });
  };

  const handleAddItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { itemId: '', quantity: 1, reason: '' }]
    });
  };

  const handleRemoveItem = (index: number) => {
    const updatedItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: updatedItems });
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    const updatedItems = formData.items.map((item, i) => 
      i === index ? { ...item, [field]: value } : item
    );
    setFormData({ ...formData, items: updatedItems });
  };

  const generatePDF = (returnItem: SalesReturn) => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('Sales Return', 20, 20);
    doc.setFontSize(12);
    doc.text(`Return Number: ${returnItem.returnNumber}`, 20, 35);
    doc.text(`Customer: ${returnItem.customerName}`, 20, 45);
    doc.text(`Date: ${returnItem.date}`, 20, 55);
    doc.text(`Status: ${returnItem.status}`, 20, 65);
    
    let yPosition = 85;
    doc.text('Items:', 20, yPosition);
    yPosition += 10;
    
    returnItem.items.forEach(item => {
      doc.text(`${item.itemName} - Qty: ${item.quantity} - ${item.reason}`, 30, yPosition);
      yPosition += 8;
    });
    
    doc.text(`Subtotal: AED ${returnItem.subtotal.toFixed(2)}`, 20, yPosition + 10);
    doc.text(`Tax: AED ${returnItem.tax.toFixed(2)}`, 20, yPosition + 20);
    doc.text(`Total: AED ${returnItem.total.toFixed(2)}`, 20, yPosition + 30);
    
    doc.save(`sales-return-${returnItem.returnNumber}.pdf`);
    toast('PDF downloaded successfully');
  };

  const handleShare = async (returnItem: SalesReturn) => {
    const shareData = {
      title: `Sales Return ${returnItem.returnNumber}`,
      text: `Sales Return for ${returnItem.customerName} - Total: AED ${returnItem.total.toFixed(2)}`,
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        toast('Sales return shared successfully');
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      navigator.clipboard.writeText(`${shareData.title}\n${shareData.text}\n${shareData.url}`);
      toast('Sales return details copied to clipboard');
    }
  };

  const filteredReturns = returns.filter(returnItem => {
    const matchesSearch = returnItem.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         returnItem.returnNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || returnItem.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-gray-50 p-4 lg:p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Sales Returns</h1>
            <p className="text-gray-600 mt-1">Manage customer returns and refunds</p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setViewMode(viewMode === 'table' ? 'grid' : 'table')}
              className="flex items-center gap-2"
            >
              {viewMode === 'table' ? <Package className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
              {viewMode === 'table' ? 'Grid View' : 'Table View'}
            </Button>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  New Return
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{editingReturn ? 'Edit Sales Return' : 'Create Sales Return'}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="customerId">Customer</Label>
                      <Select value={formData.customerId} onValueChange={(value) => setFormData({ ...formData, customerId: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select customer" />
                        </SelectTrigger>
                        <SelectContent>
                          {customers.map(customer => (
                            <SelectItem key={customer.id} value={customer.id}>
                              {customer.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="returnDate">Return Date</Label>
                      <Input
                        id="returnDate"
                        type="date"
                        value={formData.returnDate}
                        onChange={(e) => setFormData({ ...formData, returnDate: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Items</Label>
                    <div className="space-y-3 mt-2">
                      {formData.items.map((item, index) => (
                        <div key={index} className="flex gap-3 items-end">
                          <div className="flex-1">
                            <Select value={item.itemId} onValueChange={(value) => handleItemChange(index, 'itemId', value)}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select item" />
                              </SelectTrigger>
                              <SelectContent>
                                {items.map(itemData => (
                                  <SelectItem key={itemData.id} value={itemData.id}>
                                    {itemData.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="w-24">
                            <Input
                              type="number"
                              placeholder="Qty"
                              value={item.quantity}
                              onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value) || 0)}
                              min="1"
                            />
                          </div>
                          <div className="flex-1">
                            <Input
                              placeholder="Reason"
                              value={item.reason}
                              onChange={(e) => handleItemChange(index, 'reason', e.target.value)}
                            />
                          </div>
                          {formData.items.length > 1 && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleRemoveItem(index)}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                      <Button type="button" variant="outline" onClick={handleAddItem} className="w-full">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Item
                      </Button>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="notes">Notes</Label>
                    <textarea
                      id="notes"
                      className="w-full p-3 border rounded-lg resize-vertical min-h-[100px]"
                      placeholder="Enter any additional notes..."
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    />
                  </div>

                  <div className="flex justify-end gap-3">
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">
                      {editingReturn ? 'Update Return' : 'Create Return'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Returns</p>
                  <p className="text-2xl font-bold text-gray-900">{returns.length}</p>
                </div>
                <Package className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-orange-600">
                    {returns.filter(r => r.status === 'pending').length}
                  </p>
                </div>
                <AlertCircle className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Approved</p>
                  <p className="text-2xl font-bold text-green-600">
                    {returns.filter(r => r.status === 'approved').length}
                  </p>
                </div>
                <Check className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Value</p>
                  <p className="text-2xl font-bold text-gray-900">
                    AED {returns.reduce((sum, r) => sum + r.total, 0).toFixed(2)}
                  </p>
                </div>
                <DollarSign className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search returns..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={filterStatus} onValueChange={(value: any) => setFilterStatus(value)}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="processed">Processed</SelectItem>
              <SelectItem value="refunded">Refunded</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table View */}
        {viewMode === 'table' && (
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="text-left p-4 font-medium text-gray-700">Return #</th>
                      <th className="text-left p-4 font-medium text-gray-700">Customer</th>
                      <th className="text-left p-4 font-medium text-gray-700">Date</th>
                      <th className="text-left p-4 font-medium text-gray-700">Items</th>
                      <th className="text-left p-4 font-medium text-gray-700">Total</th>
                      <th className="text-left p-4 font-medium text-gray-700">Status</th>
                      <th className="text-left p-4 font-medium text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredReturns.map((returnItem, index) => (
                      <tr key={returnItem.id} className="border-b hover:bg-gray-50">
                        <td className="p-4 font-medium">{returnItem.returnNumber}</td>
                        <td className="p-4">{returnItem.customerName}</td>
                        <td className="p-4">{returnItem.date}</td>
                        <td className="p-4">{returnItem.items.length} items</td>
                        <td className="p-4 font-medium">AED {returnItem.total.toFixed(2)}</td>
                        <td className="p-4">
                          <Badge variant={getStatusColor(returnItem.status)}>
                            {returnItem.status}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => handleViewDetails(returnItem)}>
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => generatePDF(returnItem)}>
                              <Download className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleShare(returnItem)}>
                              <Share2 className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleEdit(returnItem)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleDelete(returnItem)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Grid View */}
        {viewMode === 'grid' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReturns.map((returnItem) => (
              <Card key={returnItem.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{returnItem.returnNumber}</CardTitle>
                      <p className="text-sm text-gray-600">{returnItem.customerName}</p>
                    </div>
                    <Badge variant={getStatusColor(returnItem.status)}>
                      {returnItem.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Date:</span>
                      <span className="text-sm font-medium">{returnItem.date}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Items:</span>
                      <span className="text-sm font-medium">{returnItem.items.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Total:</span>
                      <span className="text-sm font-bold">AED {returnItem.total.toFixed(2)}</span>
                    </div>
                    <div className="flex gap-2 pt-3">
                      <Button size="sm" variant="outline" onClick={() => handleViewDetails(returnItem)} className="flex-1">
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleEdit(returnItem)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleDelete(returnItem)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Details Dialog */}
        <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Sales Return Details</DialogTitle>
            </DialogHeader>
            {selectedReturn && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Return Number</Label>
                    <p className="font-medium">{selectedReturn.returnNumber}</p>
                  </div>
                  <div>
                    <Label>Customer</Label>
                    <p className="font-medium">{selectedReturn.customerName}</p>
                  </div>
                  <div>
                    <Label>Date</Label>
                    <p className="font-medium">{selectedReturn.date}</p>
                  </div>
                  <div>
                    <Label>Status</Label>
                    <Badge variant={getStatusColor(selectedReturn.status)}>
                      {selectedReturn.status}
                    </Badge>
                  </div>
                </div>

                <div>
                  <Label>Items</Label>
                  <div className="mt-2 space-y-2">
                    {selectedReturn.items.map((item, index) => (
                      <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium">{item.itemName}</p>
                          <p className="text-sm text-gray-600">Reason: {item.reason}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">Qty: {item.quantity}</p>
                          <p className="text-sm">AED {item.total.toFixed(2)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label>Subtotal</Label>
                    <p className="font-medium">AED {selectedReturn.subtotal.toFixed(2)}</p>
                  </div>
                  <div>
                    <Label>Tax</Label>
                    <p className="font-medium">AED {selectedReturn.tax.toFixed(2)}</p>
                  </div>
                  <div>
                    <Label>Total</Label>
                    <p className="font-bold text-lg">AED {selectedReturn.total.toFixed(2)}</p>
                  </div>
                </div>

                {selectedReturn.refundAmount && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Refund Amount</Label>
                      <p className="font-medium">AED {selectedReturn.refundAmount.toFixed(2)}</p>
                    </div>
                    <div>
                      <Label>Refund Date</Label>
                      <p className="font-medium">{selectedReturn.refundDate}</p>
                    </div>
                  </div>
                )}

                {selectedReturn.notes && (
                  <div>
                    <Label>Notes</Label>
                    <p className="mt-1 p-3 bg-gray-50 rounded-lg">{selectedReturn.notes}</p>
                  </div>
                )}

                <div className="flex justify-between items-center">
                  <div>
                    <Label>Created By</Label>
                    <p className="font-medium">{selectedReturn.createdBy}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => generatePDF(selectedReturn)}>
                      <Download className="w-4 h-4 mr-2" />
                      Download PDF
                    </Button>
                    <Button variant="outline" onClick={() => handleShare(selectedReturn)}>
                      <Share2 className="w-4 h-4 mr-2" />
                      Share
                    </Button>
                    <Button variant="outline" onClick={() => handleEdit(selectedReturn)}>
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </motion.div>
    </div>
  );
};

export default SalesReturns;
