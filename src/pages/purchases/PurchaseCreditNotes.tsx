import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Eye, Download, Share2, Edit, Trash2, Plus, Search, Filter, X, Check, AlertCircle, Package, User, Calendar, DollarSign, FileText, RefreshCw, Building } from 'lucide-react';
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

interface PurchaseCreditNote {
  id: string;
  creditNoteNumber: string;
  vendorId: string;
  vendorName: string;
  date: string;
  items: Array<{
    itemId: string;
    itemName: string;
    quantity: number;
    cost: number;
    total: number;
    reason: string;
  }>;
  subtotal: number;
  tax: number;
  total: number;
  status: 'pending' | 'approved' | 'rejected' | 'processed' | 'credited';
  creditAmount?: number;
  creditDate?: string;
  referenceBill?: string;
  notes?: string;
  createdBy: string;
}

const PurchaseCreditNotes = () => {
  const navigate = useNavigate();
  const [creditNotes, setCreditNotes] = useState<PurchaseCreditNote[]>([]);
  const [vendors, setVendors] = useState<any[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [bills, setBills] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [editingCreditNote, setEditingCreditNote] = useState<PurchaseCreditNote | null>(null);
  const [selectedCreditNote, setSelectedCreditNote] = useState<PurchaseCreditNote | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'processed' | 'credited'>('all');
  const [formData, setFormData] = useState({
    vendorId: '',
    creditDate: new Date().toISOString().split('T')[0],
    referenceBill: '',
    notes: '',
    items: [{ itemId: '', quantity: 1, reason: '' }]
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const data = getMockData();
    setVendors(data.vendors || []);
    setItems(data.items || []);
    setBills(data.bills || []);
    
    // Generate sample purchase credit notes if not present
    if (!data.purchaseCreditNotes || data.purchaseCreditNotes.length === 0) {
      const sampleCreditNotes: PurchaseCreditNote[] = [
        {
          id: 'PCN001',
          creditNoteNumber: 'PCN-2025-001',
          vendorId: 'VEND001',
          vendorName: 'Office Supplies Co',
          date: '2025-02-10',
          items: [
            { itemId: 'ITEM005', itemName: 'USB-C Cable', quantity: 50, cost: 28, total: 1400, reason: 'Defective items' },
            { itemId: 'ITEM002', itemName: 'Wireless Mouse', quantity: 10, cost: 75, total: 750, reason: 'Wrong specifications' }
          ],
          subtotal: 2150,
          tax: 215,
          total: 2365,
          status: 'approved',
          creditAmount: 2365,
          creditDate: '2025-02-12',
          referenceBill: 'BILL-2025-001',
          notes: 'Credit approved for defective supplies',
          createdBy: 'John Smith'
        },
        {
          id: 'PCN002',
          creditNoteNumber: 'PCN-2025-002',
          vendorId: 'VEND002',
          vendorName: 'Tech Distributors',
          date: '2025-02-15',
          items: [
            { itemId: 'ITEM001', itemName: 'Laptop Pro 15"', quantity: 2, cost: 3499, total: 6998, reason: 'Damaged during delivery' }
          ],
          subtotal: 6998,
          tax: 699.8,
          total: 7697.8,
          status: 'pending',
          referenceBill: 'BILL-2025-002',
          notes: 'Credit request pending vendor approval',
          createdBy: 'Sarah Johnson'
        },
        {
          id: 'PCN003',
          creditNoteNumber: 'PCN-2025-003',
          vendorId: 'VEND003',
          vendorName: 'Manufacturing Parts',
          date: '2025-02-18',
          items: [
            { itemId: 'ITEM024', itemName: 'Server Rack 42U', quantity: 1, cost: 6500, total: 6500, reason: 'Incorrect model delivered' }
          ],
          subtotal: 6500,
          tax: 650,
          total: 7150,
          status: 'credited',
          creditAmount: 7150,
          creditDate: '2025-02-20',
          referenceBill: 'BILL-2025-003',
          notes: 'Credit processed and applied to vendor account',
          createdBy: 'Mike Wilson'
        }
      ];
      
      const updatedData = { ...data, purchaseCreditNotes: sampleCreditNotes };
      updateMockData(updatedData);
      setCreditNotes(sampleCreditNotes);
    } else {
      setCreditNotes(data.purchaseCreditNotes || []);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'secondary';
      case 'approved': return 'default';
      case 'rejected': return 'destructive';
      case 'processed': return 'default';
      case 'credited': return 'default';
      default: return 'secondary';
    }
  };

  const handleViewDetails = (creditNote: PurchaseCreditNote) => {
    setSelectedCreditNote(creditNote);
    setIsDetailsDialogOpen(true);
  };

  const handleEdit = (creditNote: PurchaseCreditNote) => {
    setEditingCreditNote(creditNote);
    setFormData({
      vendorId: creditNote.vendorId,
      creditDate: creditNote.date,
      referenceBill: creditNote.referenceBill || '',
      notes: creditNote.notes || '',
      items: creditNote.items.map(item => ({
        itemId: item.itemId,
        quantity: item.quantity,
        reason: item.reason
      }))
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (creditNote: PurchaseCreditNote) => {
    if (window.confirm('Are you sure you want to delete this purchase credit note?')) {
      const updatedCreditNotes = creditNotes.filter(cn => cn.id !== creditNote.id);
      setCreditNotes(updatedCreditNotes);
      const data = getMockData();
      const updatedData = { ...data, purchaseCreditNotes: updatedCreditNotes };
      updateMockData(updatedData);
      toast('Purchase credit note deleted successfully');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const vendor = vendors.find(v => v.id === formData.vendorId);
    if (!vendor) {
      toast('Please select a vendor');
      return;
    }

    const creditNoteItems = formData.items.map(item => {
      const itemData = items.find(i => i.id === item.itemId);
      return {
        itemId: item.itemId,
        itemName: itemData?.name || 'Unknown Item',
        quantity: item.quantity,
        cost: itemData?.cost || 0,
        total: (itemData?.cost || 0) * item.quantity,
        reason: item.reason
      };
    });

    const subtotal = creditNoteItems.reduce((sum, item) => sum + item.total, 0);
    const tax = subtotal * 0.1;
    const total = subtotal + tax;

    const newCreditNote: PurchaseCreditNote = {
      id: editingCreditNote ? editingCreditNote.id : `PCN${String(creditNotes.length + 1).padStart(3, '0')}`,
      creditNoteNumber: editingCreditNote ? editingCreditNote.creditNoteNumber : `PCN-2025-${String(creditNotes.length + 1).padStart(3, '0')}`,
      vendorId: formData.vendorId,
      vendorName: vendor.name,
      date: formData.creditDate,
      items: creditNoteItems,
      subtotal,
      tax,
      total,
      status: 'pending',
      referenceBill: formData.referenceBill,
      notes: formData.notes,
      createdBy: 'Current User'
    };

    if (editingCreditNote) {
      const updatedCreditNotes = creditNotes.map(cn => cn.id === editingCreditNote.id ? newCreditNote : cn);
      setCreditNotes(updatedCreditNotes);
      const data = getMockData();
      const updatedData = { ...data, purchaseCreditNotes: updatedCreditNotes };
      updateMockData(updatedData);
      toast('Purchase credit note updated successfully');
    } else {
      const updatedCreditNotes = [...creditNotes, newCreditNote];
      setCreditNotes(updatedCreditNotes);
      const data = getMockData();
      const updatedData = { ...data, purchaseCreditNotes: updatedCreditNotes };
      updateMockData(updatedData);
      toast('Purchase credit note created successfully');
    }

    setIsDialogOpen(false);
    setEditingCreditNote(null);
    setFormData({
      vendorId: '',
      creditDate: new Date().toISOString().split('T')[0],
      referenceBill: '',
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

  const generatePDF = (creditNote: PurchaseCreditNote) => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('Purchase Credit Note', 20, 20);
    doc.setFontSize(12);
    doc.text(`Credit Note Number: ${creditNote.creditNoteNumber}`, 20, 35);
    doc.text(`Vendor: ${creditNote.vendorName}`, 20, 45);
    doc.text(`Date: ${creditNote.date}`, 20, 55);
    doc.text(`Status: ${creditNote.status}`, 20, 65);
    if (creditNote.referenceBill) {
      doc.text(`Reference Bill: ${creditNote.referenceBill}`, 20, 75);
    }
    
    let yPosition = 95;
    doc.text('Items:', 20, yPosition);
    yPosition += 10;
    
    creditNote.items.forEach(item => {
      doc.text(`${item.itemName} - Qty: ${item.quantity} - ${item.reason}`, 30, yPosition);
      yPosition += 8;
    });
    
    doc.text(`Subtotal: AED ${creditNote.subtotal.toFixed(2)}`, 20, yPosition + 10);
    doc.text(`Tax: AED ${creditNote.tax.toFixed(2)}`, 20, yPosition + 20);
    doc.text(`Total: AED ${creditNote.total.toFixed(2)}`, 20, yPosition + 30);
    
    doc.save(`purchase-credit-note-${creditNote.creditNoteNumber}.pdf`);
    toast('PDF downloaded successfully');
  };

  const handleShare = async (creditNote: PurchaseCreditNote) => {
    const shareData = {
      title: `Purchase Credit Note ${creditNote.creditNoteNumber}`,
      text: `Purchase Credit Note for ${creditNote.vendorName} - Total: AED ${creditNote.total.toFixed(2)}`,
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        toast('Purchase credit note shared successfully');
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      navigator.clipboard.writeText(`${shareData.title}\n${shareData.text}\n${shareData.url}`);
      toast('Purchase credit note details copied to clipboard');
    }
  };

  const filteredCreditNotes = creditNotes.filter(creditNote => {
    const matchesSearch = creditNote.vendorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         creditNote.creditNoteNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || creditNote.status === filterStatus;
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
            <h1 className="text-3xl font-bold text-gray-900">Purchase Credit Notes</h1>
            <p className="text-gray-600 mt-1">Manage vendor credits and refunds</p>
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
                  New Credit Note
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{editingCreditNote ? 'Edit Purchase Credit Note' : 'Create Purchase Credit Note'}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="vendorId">Vendor</Label>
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
                      <Label htmlFor="creditDate">Credit Date</Label>
                      <Input
                        id="creditDate"
                        type="date"
                        value={formData.creditDate}
                        onChange={(e) => setFormData({ ...formData, creditDate: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="referenceBill">Reference Bill</Label>
                      <Select value={formData.referenceBill} onValueChange={(value) => setFormData({ ...formData, referenceBill: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select reference bill" />
                        </SelectTrigger>
                        <SelectContent>
                          {bills.map(bill => (
                            <SelectItem key={bill.id} value={bill.billNumber}>
                              {bill.billNumber}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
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
                      {editingCreditNote ? 'Update Credit Note' : 'Create Credit Note'}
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
                  <p className="text-sm font-medium text-gray-600">Total Credit Notes</p>
                  <p className="text-2xl font-bold text-gray-900">{creditNotes.length}</p>
                </div>
                <FileText className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-orange-600">
                    {creditNotes.filter(cn => cn.status === 'pending').length}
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
                    {creditNotes.filter(cn => cn.status === 'approved').length}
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
                    AED {creditNotes.reduce((sum, cn) => sum + cn.total, 0).toFixed(2)}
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
              placeholder="Search credit notes..."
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
              <SelectItem value="credited">Credited</SelectItem>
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
                      <th className="text-left p-4 font-medium text-gray-700">Credit Note #</th>
                      <th className="text-left p-4 font-medium text-gray-700">Vendor</th>
                      <th className="text-left p-4 font-medium text-gray-700">Date</th>
                      <th className="text-left p-4 font-medium text-gray-700">Reference Bill</th>
                      <th className="text-left p-4 font-medium text-gray-700">Items</th>
                      <th className="text-left p-4 font-medium text-gray-700">Total</th>
                      <th className="text-left p-4 font-medium text-gray-700">Status</th>
                      <th className="text-left p-4 font-medium text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCreditNotes.map((creditNote) => (
                      <tr key={creditNote.id} className="border-b hover:bg-gray-50">
                        <td className="p-4 font-medium">{creditNote.creditNoteNumber}</td>
                        <td className="p-4">{creditNote.vendorName}</td>
                        <td className="p-4">{creditNote.date}</td>
                        <td className="p-4">{creditNote.referenceBill || '-'}</td>
                        <td className="p-4">{creditNote.items.length} items</td>
                        <td className="p-4 font-medium">AED {creditNote.total.toFixed(2)}</td>
                        <td className="p-4">
                          <Badge variant={getStatusColor(creditNote.status)}>
                            {creditNote.status}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => handleViewDetails(creditNote)}>
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => generatePDF(creditNote)}>
                              <Download className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleShare(creditNote)}>
                              <Share2 className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleEdit(creditNote)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleDelete(creditNote)}>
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
            {filteredCreditNotes.map((creditNote) => (
              <Card key={creditNote.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{creditNote.creditNoteNumber}</CardTitle>
                      <p className="text-sm text-gray-600">{creditNote.vendorName}</p>
                    </div>
                    <Badge variant={getStatusColor(creditNote.status)}>
                      {creditNote.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Date:</span>
                      <span className="text-sm font-medium">{creditNote.date}</span>
                    </div>
                    {creditNote.referenceBill && (
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Ref Bill:</span>
                        <span className="text-sm font-medium">{creditNote.referenceBill}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Items:</span>
                      <span className="text-sm font-medium">{creditNote.items.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Total:</span>
                      <span className="text-sm font-bold">AED {creditNote.total.toFixed(2)}</span>
                    </div>
                    <div className="flex gap-2 pt-3">
                      <Button size="sm" variant="outline" onClick={() => handleViewDetails(creditNote)} className="flex-1">
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleEdit(creditNote)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleDelete(creditNote)}>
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
              <DialogTitle>Purchase Credit Note Details</DialogTitle>
            </DialogHeader>
            {selectedCreditNote && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Credit Note Number</Label>
                    <p className="font-medium">{selectedCreditNote.creditNoteNumber}</p>
                  </div>
                  <div>
                    <Label>Vendor</Label>
                    <p className="font-medium">{selectedCreditNote.vendorName}</p>
                  </div>
                  <div>
                    <Label>Date</Label>
                    <p className="font-medium">{selectedCreditNote.date}</p>
                  </div>
                  <div>
                    <Label>Status</Label>
                    <Badge variant={getStatusColor(selectedCreditNote.status)}>
                      {selectedCreditNote.status}
                    </Badge>
                  </div>
                  {selectedCreditNote.referenceBill && (
                    <div>
                      <Label>Reference Bill</Label>
                      <p className="font-medium">{selectedCreditNote.referenceBill}</p>
                    </div>
                  )}
                </div>

                <div>
                  <Label>Items</Label>
                  <div className="mt-2 space-y-2">
                    {selectedCreditNote.items.map((item, index) => (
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
                    <p className="font-medium">AED {selectedCreditNote.subtotal.toFixed(2)}</p>
                  </div>
                  <div>
                    <Label>Tax</Label>
                    <p className="font-medium">AED {selectedCreditNote.tax.toFixed(2)}</p>
                  </div>
                  <div>
                    <Label>Total</Label>
                    <p className="font-bold text-lg">AED {selectedCreditNote.total.toFixed(2)}</p>
                  </div>
                </div>

                {selectedCreditNote.creditAmount && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Credit Amount</Label>
                      <p className="font-medium">AED {selectedCreditNote.creditAmount.toFixed(2)}</p>
                    </div>
                    <div>
                      <Label>Credit Date</Label>
                      <p className="font-medium">{selectedCreditNote.creditDate}</p>
                    </div>
                  </div>
                )}

                {selectedCreditNote.notes && (
                  <div>
                    <Label>Notes</Label>
                    <p className="mt-1 p-3 bg-gray-50 rounded-lg">{selectedCreditNote.notes}</p>
                  </div>
                )}

                <div className="flex justify-between items-center">
                  <div>
                    <Label>Created By</Label>
                    <p className="font-medium">{selectedCreditNote.createdBy}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => generatePDF(selectedCreditNote)}>
                      <Download className="w-4 h-4 mr-2" />
                      Download PDF
                    </Button>
                    <Button variant="outline" onClick={() => handleShare(selectedCreditNote)}>
                      <Share2 className="w-4 h-4 mr-2" />
                      Share
                    </Button>
                    <Button variant="outline" onClick={() => handleEdit(selectedCreditNote)}>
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

export default PurchaseCreditNotes;
