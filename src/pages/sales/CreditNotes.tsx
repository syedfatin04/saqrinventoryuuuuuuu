import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Search, Edit, Trash2, FileText, Download, Eye,
  Calendar, DollarSign, TrendingUp, Grid, Table, CheckCircle,
  Clock, AlertCircle, User, Mail, Phone, MapPin, Receipt,
  ArrowLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { getMockData, updateMockData, Customer, Item } from '@/lib/mockData';
import { useToast } from '@/hooks/use-toast';

interface CreditNoteDetails {
  id: string;
  creditNoteNumber: string;
  customerId: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  customerAddress?: string;
  date: string;
  reason: string;
  items: { 
    itemId: string; 
    itemName: string; 
    quantity: number; 
    price: number; 
    total: number;
    description?: string;
  }[];
  subtotal: number;
  tax: number;
  taxRate: number;
  total: number;
  status: 'draft' | 'sent' | 'applied' | 'cancelled';
  notes: string;
  salesRep?: string;
  priority?: 'low' | 'medium' | 'high';
  tags?: string[];
  shippingCost?: number;
  discount?: number;
  originalInvoiceId?: string;
  originalInvoiceNumber?: string;
  appliedAmount?: number;
  appliedDate?: string;
}

const CreditNotes = () => {
  const [creditNotes, setCreditNotes] = useState<CreditNoteDetails[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedCreditNote, setSelectedCreditNote] = useState<CreditNoteDetails | null>(null);
  const [formData, setFormData] = useState({
    customerId: '',
    date: new Date().toISOString().split('T')[0],
    reason: '',
    notes: '',
    salesRep: '',
    taxRate: 5,
    discount: 0,
    shippingCost: 0,
    priority: 'medium' as 'low' | 'medium' | 'high',
    originalInvoiceId: ''
  });
  const [creditNoteItems, setCreditNoteItems] = useState<{ 
    itemId: string; 
    quantity: number; 
    price: number; 
    description?: string;
  }[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const data = getMockData();
    const customersData = data.customers || [];
    const itemsData = data.items || [];
    const invoicesData = data.invoices || [];
    
    const creditNotesData = (data.creditNotes || []).map((creditNote, index) => ({
      ...creditNote,
      customerEmail: customersData.find(c => c.id === creditNote.customerId)?.email,
      customerPhone: customersData.find(c => c.id === creditNote.customerId)?.phone,
      customerAddress: `${getRandomAddress()}, ${getRandomCity()}`,
      taxRate: 5,
      salesRep: ['John Smith', 'Sarah Johnson', 'Mike Davis', 'Lisa Wilson'][randomBetween(0, 3)],
      discount: randomBetween(0, 500),
      shippingCost: randomBetween(0, 200),
      priority: ['low', 'medium', 'high'][randomBetween(0, 2)] as 'low' | 'medium' | 'high',
      tags: generateRandomTags(),
      originalInvoiceId: randomBetween(0, invoicesData.length - 1) > invoicesData.length / 2 ? invoicesData[randomBetween(0, invoicesData.length - 1)]?.id : undefined,
      originalInvoiceNumber: randomBetween(0, invoicesData.length - 1) > invoicesData.length / 2 ? invoicesData[randomBetween(0, invoicesData.length - 1)]?.invoiceNumber : undefined,
      items: creditNote.items.map(item => ({
        ...item,
        description: `Credit for ${item.itemName.toLowerCase()} - quality issue resolved`
      }))
    }));
    
    setCustomers(customersData);
    setItems(itemsData);
    setInvoices(invoicesData);
    setCreditNotes(creditNotesData);
  };

  const getRandomAddress = () => {
    const addresses = ['Sheikh Zayed Road', 'Al Quoz Street', 'Business Bay', 'Dubai Marina', 'Jumeirah Road'];
    return addresses[randomBetween(0, addresses.length - 1)];
  };

  const getRandomCity = () => {
    const cities = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah'];
    return cities[randomBetween(0, cities.length - 1)];
  };

  const generateRandomTags = () => {
    const allTags = ['Urgent', 'Regular', 'VIP', 'Express', 'Standard', 'Priority', 'Bulk Order'];
    const numTags = randomBetween(1, 2);
    const tags = [];
    for (let i = 0; i < numTags; i++) {
      const tag = allTags[randomBetween(0, allTags.length - 1)];
      if (!tags.includes(tag)) tags.push(tag);
    }
    return tags;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AE', {
      style: 'currency',
      currency: 'AED',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const randomBetween = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = getMockData();
    const customer = customers.find(c => c.id === formData.customerId);
    
    if (!customer) return;

    const subtotal = creditNoteItems.reduce((sum, item) => {
      return sum + (item.quantity * item.price);
    }, 0);
    const discountAmount = subtotal * (formData.discount / 100);
    const afterDiscount = subtotal - discountAmount;
    const tax = afterDiscount * (formData.taxRate / 100);
    const total = afterDiscount + tax + formData.shippingCost;

    if (selectedCreditNote && isEditDialogOpen) {
      // Update existing credit note
      const updatedCreditNotes = creditNotes.map(creditNote => 
        creditNote.id === selectedCreditNote.id 
          ? { 
              ...creditNote, 
              customerId: formData.customerId,
              customerName: customer.name,
              customerEmail: customer.email,
              customerPhone: customer.phone,
              date: formData.date,
              reason: formData.reason,
              notes: formData.notes,
              salesRep: formData.salesRep,
              taxRate: formData.taxRate,
              discount: formData.discount,
              shippingCost: formData.shippingCost,
              priority: formData.priority,
              originalInvoiceId: formData.originalInvoiceId,
              items: creditNoteItems.map(item => {
                const itemData = items.find(i => i.id === item.itemId);
                return {
                  itemId: item.itemId,
                  itemName: itemData?.name || '',
                  quantity: item.quantity,
                  price: item.price,
                  total: item.quantity * item.price,
                  description: item.description
                };
              }),
              subtotal,
              tax,
              total
            }
          : creditNote
      );
      data.creditNotes = updatedCreditNotes;
      updateMockData(data);
      setCreditNotes(updatedCreditNotes);
      toast({
        title: "Credit note updated",
        description: "Credit note has been updated successfully."
      });
    } else {
      // Create new credit note
      const newCreditNote: CreditNoteDetails = {
        id: `CN${Date.now()}`,
        creditNoteNumber: `CN-${String(creditNotes.length + 1).padStart(3, '0')}`,
        customerId: formData.customerId,
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: customer.phone,
        customerAddress: `${getRandomAddress()}, ${getRandomCity()}`,
        date: formData.date,
        reason: formData.reason,
        items: creditNoteItems.map(item => {
          const itemData = items.find(i => i.id === item.itemId);
          return {
            itemId: item.itemId,
            itemName: itemData?.name || '',
            quantity: item.quantity,
            price: item.price,
            total: item.quantity * item.price,
            description: item.description
          };
        }),
        subtotal,
        tax,
        taxRate: formData.taxRate,
        total,
        status: 'draft',
        notes: formData.notes,
        salesRep: formData.salesRep,
        discount: formData.discount,
        shippingCost: formData.shippingCost,
        priority: formData.priority,
        tags: generateRandomTags(),
        originalInvoiceId: formData.originalInvoiceId
      };
      data.creditNotes = [...creditNotes, newCreditNote];
      updateMockData(data);
      setCreditNotes([...creditNotes, newCreditNote]);
      toast({
        title: "Credit note created",
        description: "New credit note has been created successfully."
      });
    }
    
    resetForm();
  };

  const handleEdit = (creditNote: CreditNoteDetails) => {
    setSelectedCreditNote(creditNote);
    setFormData({
      customerId: creditNote.customerId,
      date: creditNote.date,
      reason: creditNote.reason,
      notes: creditNote.notes,
      salesRep: creditNote.salesRep || '',
      taxRate: creditNote.taxRate,
      discount: creditNote.discount || 0,
      shippingCost: creditNote.shippingCost || 0,
      priority: creditNote.priority || 'medium',
      originalInvoiceId: creditNote.originalInvoiceId || ''
    });
    setCreditNoteItems(creditNote.items.map(item => ({
      itemId: item.itemId,
      quantity: item.quantity,
      price: item.price,
      description: item.description
    })));
    setIsEditDialogOpen(true);
  };

  const handleView = (creditNote: CreditNoteDetails) => {
    setSelectedCreditNote(creditNote);
    setIsViewDialogOpen(true);
  };

  const handleDelete = (creditNote: CreditNoteDetails) => {
    setSelectedCreditNote(creditNote);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (!selectedCreditNote) return;
    
    const data = getMockData();
    const updatedCreditNotes = creditNotes.filter(creditNote => creditNote.id !== selectedCreditNote.id);
    data.creditNotes = updatedCreditNotes;
    updateMockData(data);
    setCreditNotes(updatedCreditNotes);
    
    toast({
      title: "Credit note deleted",
      description: "Credit note has been deleted successfully."
    });
    
    setIsDeleteDialogOpen(false);
    setSelectedCreditNote(null);
  };

  const handleStatusChange = (creditNoteId: string, newStatus: CreditNoteDetails['status']) => {
    const data = getMockData();
    const updatedCreditNotes = creditNotes.map(creditNote => {
      if (creditNote.id === creditNoteId) {
        const updatedCreditNote = { ...creditNote, status: newStatus };
        if (newStatus === 'applied') {
          updatedCreditNote.appliedAmount = creditNote.total;
          updatedCreditNote.appliedDate = new Date().toISOString().split('T')[0];
        }
        return updatedCreditNote;
      }
      return creditNote;
    });
    data.creditNotes = updatedCreditNotes;
    updateMockData(data);
    setCreditNotes(updatedCreditNotes);
    
    toast({
      title: "Status updated",
      description: `Credit note status changed to ${newStatus}.`
    });
  };

  const handleSendCreditNote = (creditNote: CreditNoteDetails) => {
    handleStatusChange(creditNote.id, 'sent');
    toast({
      title: "Credit note sent",
      description: `Credit note ${creditNote.creditNoteNumber} has been sent to the customer.`
    });
  };

  const resetForm = () => {
    setFormData({
      customerId: '',
      date: new Date().toISOString().split('T')[0],
      reason: '',
      notes: '',
      salesRep: '',
      taxRate: 5,
      discount: 0,
      shippingCost: 0,
      priority: 'medium',
      originalInvoiceId: ''
    });
    setCreditNoteItems([]);
    setSelectedCreditNote(null);
    setIsCreateDialogOpen(false);
    setIsEditDialogOpen(false);
  };

  const exportToExcel = () => {
    const csvContent = [
      ['Credit Note #', 'Customer', 'Date', 'Reason', 'Status', 'Subtotal', 'Tax', 'Total', 'Sales Rep'],
      ...creditNotes.map(creditNote => [
        creditNote.creditNoteNumber,
        creditNote.customerName,
        creditNote.date,
        creditNote.reason,
        creditNote.status,
        creditNote.subtotal.toString(),
        creditNote.tax.toString(),
        creditNote.total.toString(),
        creditNote.salesRep || ''
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `credit_notes_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Export successful",
      description: "Credit note data has been exported to Excel."
    });
  };

  const addCreditNoteItem = () => {
    setCreditNoteItems([...creditNoteItems, { itemId: '', quantity: 1, price: 0, description: '' }]);
  };

  const removeCreditNoteItem = (index: number) => {
    setCreditNoteItems(creditNoteItems.filter((_, i) => i !== index));
  };

  const updateCreditNoteItem = (index: number, field: string, value: any) => {
    const updated = [...creditNoteItems];
    updated[index] = { ...updated[index], [field]: value };
    if (field === 'itemId') {
      const item = items.find(i => i.id === value);
      if (item) {
        updated[index].price = item.price;
      }
    }
    setCreditNoteItems(updated);
  };

  const filteredCreditNotes = creditNotes.filter(creditNote =>
    creditNote.creditNoteNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    creditNote.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    creditNote.salesRep?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'sent': return 'bg-blue-100 text-blue-800';
      case 'applied': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'draft': return <FileText className="w-4 h-4" />;
      case 'sent': return <ArrowLeft className="w-4 h-4" />;
      case 'applied': return <CheckCircle className="w-4 h-4" />;
      case 'cancelled': return <AlertCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const totalCreditNotes = creditNotes.length;
  const draftCreditNotes = creditNotes.filter(c => c.status === 'draft').length;
  const sentCreditNotes = creditNotes.filter(c => c.status === 'sent').length;
  const appliedCreditNotes = creditNotes.filter(c => c.status === 'applied').length;
  const totalValue = creditNotes.reduce((sum, c) => sum + c.total, 0);
  const outstandingAmount = creditNotes.filter(c => c.status !== 'applied').reduce((sum, c) => sum + c.total, 0);

  const reasons = [
    { value: 'return', label: 'Product Return' },
    { value: 'defective', label: 'Defective Product' },
    { value: 'overcharge', label: 'Overcharge' },
    { value: 'discount', label: 'Special Discount' },
    { value: 'damaged', label: 'Damaged in Transit' },
    { value: 'wrong_item', label: 'Wrong Item Sent' },
    { value: 'price_adjustment', label: 'Price Adjustment' },
    { value: 'other', label: 'Other' }
  ];

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold gradient-text">Credit Notes</h1>
            <p className="text-muted-foreground mt-1">Manage customer credit notes and returns</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <Button variant="outline" onClick={exportToExcel} className="w-full sm:w-auto justify-center" size="sm">
              <Download className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Export to Excel</span>
              <span className="sm:hidden">Export</span>
            </Button>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="w-full sm:w-auto justify-center" size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">New Credit Note</span>
                  <span className="sm:hidden">Credit Note</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create New Credit Note</DialogTitle>
                  <DialogDescription>Create a professional credit note for your customer</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="customerId">Customer *</Label>
                      <Select value={formData.customerId} onValueChange={(value) => {
                        setFormData({ ...formData, customerId: value });
                        // Reset invoice selection when customer changes
                        setFormData(prev => ({ ...prev, originalInvoiceId: '' }));
                      }}>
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
                      <Label htmlFor="originalInvoiceId">Original Invoice (Optional)</Label>
                      <Select 
                        value={formData.originalInvoiceId} 
                        onValueChange={(value) => setFormData({ ...formData, originalInvoiceId: value })}
                        disabled={!formData.customerId}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select invoice" />
                        </SelectTrigger>
                        <SelectContent>
                          {formData.customerId && invoices
                            .filter(inv => inv.customerId === formData.customerId && inv.status === 'paid')
                            .map(invoice => (
                              <SelectItem key={invoice.id} value={invoice.id}>
                                {invoice.invoiceNumber} - {formatCurrency(invoice.total)} ({invoice.date})
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="date">Credit Note Date *</Label>
                      <Input
                        id="date"
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="reason">Reason *</Label>
                      <Select value={formData.reason} onValueChange={(value) => setFormData({ ...formData, reason: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select reason" />
                        </SelectTrigger>
                        <SelectContent>
                          {reasons.map(reason => (
                            <SelectItem key={reason.value} value={reason.value}>
                              {reason.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="salesRep">Sales Representative</Label>
                      <Input
                        id="salesRep"
                        value={formData.salesRep}
                        onChange={(e) => setFormData({ ...formData, salesRep: e.target.value })}
                        placeholder="Enter sales rep name"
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

                  {/* Auto-fill items from selected invoice */}
                  {formData.originalInvoiceId && (
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <Label className="text-blue-800 font-medium">Items from Original Invoice</Label>
                        <Button 
                          type="button" 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            const selectedInvoice = invoices.find(inv => inv.id === formData.originalInvoiceId);
                            if (selectedInvoice) {
                              const invoiceItems = selectedInvoice.items.map(item => ({
                                itemId: item.itemId,
                                itemName: item.itemName,
                                quantity: item.quantity,
                                price: item.price,
                                total: item.total,
                                description: `Return from invoice ${selectedInvoice.invoiceNumber}`
                              }));
                              setFormData(prev => ({ ...prev, items: invoiceItems }));
                            }
                          }}
                        >
                          Auto-fill Items
                        </Button>
                      </div>
                      <p className="text-sm text-blue-600">
                        Click "Auto-fill Items" to populate items from the selected invoice, or add items manually below.
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="taxRate">Tax Rate (%)</Label>
                      <Input
                        id="taxRate"
                        type="number"
                        step="0.1"
                        value={formData.taxRate}
                        onChange={(e) => setFormData({ ...formData, taxRate: parseFloat(e.target.value) || 0 })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="discount">Discount (%)</Label>
                      <Input
                        id="discount"
                        type="number"
                        step="0.1"
                        value={formData.discount}
                        onChange={(e) => setFormData({ ...formData, discount: parseFloat(e.target.value) || 0 })}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="shippingCost">Shipping Cost (AED)</Label>
                    <Input
                      id="shippingCost"
                      type="number"
                      step="0.01"
                      value={formData.shippingCost}
                      onChange={(e) => setFormData({ ...formData, shippingCost: parseFloat(e.target.value) || 0 })}
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <Label className="text-base font-medium">Credit Note Items</Label>
                      <Button type="button" variant="outline" size="sm" onClick={addCreditNoteItem}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Item
                      </Button>
                    </div>
                    <div className="space-y-3">
                      {creditNoteItems.map((item, index) => (
                        <div key={index} className="grid grid-cols-12 gap-2 items-end border p-3 rounded-lg">
                          <div className="col-span-4">
                            <Label>Item</Label>
                            <Select value={item.itemId} onValueChange={(value) => updateCreditNoteItem(index, 'itemId', value)}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select item" />
                              </SelectTrigger>
                              <SelectContent>
                                {items.map(itemOption => (
                                  <SelectItem key={itemOption.id} value={itemOption.id}>
                                    {itemOption.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="col-span-2">
                            <Label>Quantity</Label>
                            <Input
                              type="number"
                              value={item.quantity}
                              onChange={(e) => updateCreditNoteItem(index, 'quantity', parseInt(e.target.value) || 0)}
                            />
                          </div>
                          <div className="col-span-2">
                            <Label>Price (AED)</Label>
                            <Input
                              type="number"
                              step="0.01"
                              value={item.price}
                              onChange={(e) => updateCreditNoteItem(index, 'price', parseFloat(e.target.value) || 0)}
                            />
                          </div>
                          <div className="col-span-3">
                            <Label>Description</Label>
                            <Input
                              value={item.description}
                              onChange={(e) => updateCreditNoteItem(index, 'description', e.target.value)}
                              placeholder="Credit note description"
                            />
                          </div>
                          <div className="col-span-1">
                            <Button type="button" variant="outline" size="sm" onClick={() => removeCreditNoteItem(index)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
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
                      placeholder="Additional notes for this credit note"
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={resetForm}>
                      Cancel
                    </Button>
                    <Button type="submit">
                      Create Credit Note
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-5 gap-4"
      >
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Credit Notes</p>
                <p className="text-2xl font-bold">{totalCreditNotes}</p>
              </div>
              <Receipt className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Draft</p>
                <p className="text-2xl font-bold text-gray-600">{draftCreditNotes}</p>
              </div>
              <FileText className="h-8 w-8 text-gray-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Sent</p>
                <p className="text-2xl font-bold text-blue-600">{sentCreditNotes}</p>
              </div>
              <ArrowLeft className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Applied</p>
                <p className="text-2xl font-bold text-green-600">{appliedCreditNotes}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Value</p>
                <p className="text-2xl font-bold">AED {totalValue.toLocaleString()}</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Outstanding Amount Card */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-700">Outstanding Credit</p>
                <p className="text-3xl font-bold text-purple-800">AED {outstandingAmount.toLocaleString()}</p>
                <p className="text-sm text-purple-600 mt-1">Total unapplied credit notes</p>
              </div>
              <AlertCircle className="h-12 w-12 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Search and View Controls */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex flex-col sm:flex-row gap-4 items-center justify-between"
      >
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search credit notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={viewMode === 'table' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('table')}
          >
            <Table className="w-4 h-4 mr-2" />
            Table
          </Button>
          <Button
            variant={viewMode === 'card' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('card')}
          >
            <Grid className="w-4 h-4 mr-2" />
            Cards
          </Button>
        </div>
      </motion.div>

      {/* Table View */}
      <AnimatePresence mode="wait">
        {viewMode === 'table' ? (
          <motion.div
            key="table"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-4 font-medium">Credit Note #</th>
                      <th className="text-left p-4 font-medium">Customer</th>
                      <th className="text-left p-4 font-medium">Date</th>
                      <th className="text-left p-4 font-medium">Reason</th>
                      <th className="text-left p-4 font-medium">Total</th>
                      <th className="text-left p-4 font-medium">Status</th>
                      <th className="text-left p-4 font-medium">Sales Rep</th>
                      <th className="text-left p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCreditNotes.map((creditNote, index) => (
                      <motion.tr
                        key={creditNote.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="border-b hover:bg-muted/50"
                      >
                        <td className="p-4">
                          <div className="font-medium">{creditNote.creditNoteNumber}</div>
                          {creditNote.priority && creditNote.priority !== 'medium' && (
                            <Badge className={getPriorityColor(creditNote.priority)}>
                              {creditNote.priority}
                            </Badge>
                          )}
                        </td>
                        <td className="p-4">
                          <div>
                            <div className="font-medium">{creditNote.customerName}</div>
                            <div className="text-sm text-muted-foreground">{creditNote.customerEmail}</div>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            <span>{new Date(creditNote.date).toLocaleDateString()}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="text-sm">{creditNote.reason}</div>
                          {creditNote.originalInvoiceNumber && (
                            <div className="text-xs text-muted-foreground">Ref: {creditNote.originalInvoiceNumber}</div>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="font-medium">AED {creditNote.total.toLocaleString()}</div>
                          <div className="text-sm text-muted-foreground">{creditNote.items.length} items</div>
                        </td>
                        <td className="p-4">
                          <Badge className={getStatusColor(creditNote.status)}>
                            <div className="flex items-center gap-1">
                              {getStatusIcon(creditNote.status)}
                              <span>{creditNote.status}</span>
                            </div>
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="text-sm">{creditNote.salesRep || 'Unassigned'}</div>
                        </td>
                        <td className="p-4">
                          <div className="flex gap-1">
                            <Button size="sm" variant="ghost" onClick={() => handleView(creditNote)}>
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => handleEdit(creditNote)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            {creditNote.status === 'draft' && (
                              <Button size="sm" variant="ghost" onClick={() => handleSendCreditNote(creditNote)}>
                                <ArrowLeft className="w-4 h-4" />
                              </Button>
                            )}
                            <Button size="sm" variant="ghost" onClick={() => handleDelete(creditNote)}>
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
        ) : (
          /* Card View */
          <motion.div
            key="cards"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCreditNotes.map((creditNote, index) => (
                <motion.div
                  key={creditNote.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">{creditNote.creditNoteNumber}</CardTitle>
                          <CardDescription>{creditNote.customerName}</CardDescription>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Badge className={getStatusColor(creditNote.status)}>
                            <div className="flex items-center gap-1">
                              {getStatusIcon(creditNote.status)}
                              <span>{creditNote.status}</span>
                            </div>
                          </Badge>
                          {creditNote.priority && creditNote.priority !== 'medium' && (
                            <Badge className={getPriorityColor(creditNote.priority)}>
                              {creditNote.priority}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">{new Date(creditNote.date).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">{creditNote.reason}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">{creditNote.salesRep || 'Unassigned'}</span>
                        </div>
                        {creditNote.originalInvoiceNumber && (
                          <div className="text-xs text-muted-foreground">
                            Ref: {creditNote.originalInvoiceNumber}
                          </div>
                        )}
                        <div className="pt-3 border-t">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">Total</span>
                            <span className="font-bold text-lg">AED {creditNote.total.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between items-center mt-1">
                            <span className="text-sm text-muted-foreground">Items</span>
                            <span className="text-sm">{creditNote.items.length}</span>
                          </div>
                          {creditNote.appliedAmount && creditNote.appliedAmount > 0 && (
                            <div className="flex justify-between items-center mt-1">
                              <span className="text-sm text-green-600">Applied</span>
                              <span className="text-sm text-green-600">AED {creditNote.appliedAmount.toLocaleString()}</span>
                            </div>
                          )}
                        </div>
                        {creditNote.tags && creditNote.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {creditNote.tags.map((tag, tagIndex) => (
                              <Badge key={tagIndex} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                        <div className="flex gap-1 pt-3">
                          <Button size="sm" variant="outline" className="flex-1" onClick={() => handleView(creditNote)}>
                            <Eye className="w-4 h-4 mr-1" />
                            View
                          </Button>
                          <Button size="sm" variant="outline" className="flex-1" onClick={() => handleEdit(creditNote)}>
                            <Edit className="w-4 h-4 mr-1" />
                            Edit
                          </Button>
                          {creditNote.status === 'draft' && (
                            <Button size="sm" variant="outline" onClick={() => handleSendCreditNote(creditNote)}>
                              <ArrowLeft className="w-4 h-4" />
                            </Button>
                          )}
                          <Button size="sm" variant="ghost" onClick={() => handleDelete(creditNote)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Credit Note</DialogTitle>
            <DialogDescription>Update credit note information and items</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="edit-customerId">Customer *</Label>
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
                <Label htmlFor="edit-date">Credit Note Date *</Label>
                <Input
                  id="edit-date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-reason">Reason *</Label>
                <Select value={formData.reason} onValueChange={(value) => setFormData({ ...formData, reason: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select reason" />
                  </SelectTrigger>
                  <SelectContent>
                    {reasons.map(reason => (
                      <SelectItem key={reason.value} value={reason.value}>
                        {reason.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div>
                <Label htmlFor="edit-salesRep">Sales Representative</Label>
                <Input
                  id="edit-salesRep"
                  value={formData.salesRep}
                  onChange={(e) => setFormData({ ...formData, salesRep: e.target.value })}
                  placeholder="Enter sales rep name"
                />
              </div>
              <div>
                <Label htmlFor="edit-priority">Priority</Label>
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
              <div>
                <Label htmlFor="edit-taxRate">Tax Rate (%)</Label>
                <Input
                  id="edit-taxRate"
                  type="number"
                  step="0.1"
                  value={formData.taxRate}
                  onChange={(e) => setFormData({ ...formData, taxRate: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div>
                <Label htmlFor="edit-discount">Discount (%)</Label>
                <Input
                  id="edit-discount"
                  type="number"
                  step="0.1"
                  value={formData.discount}
                  onChange={(e) => setFormData({ ...formData, discount: parseFloat(e.target.value) || 0 })}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="edit-shippingCost">Shipping Cost (AED)</Label>
              <Input
                id="edit-shippingCost"
                type="number"
                step="0.01"
                value={formData.shippingCost}
                onChange={(e) => setFormData({ ...formData, shippingCost: parseFloat(e.target.value) || 0 })}
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-4">
                <Label className="text-base font-medium">Credit Note Items</Label>
                <Button type="button" variant="outline" size="sm" onClick={addCreditNoteItem}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Item
                </Button>
              </div>
              <div className="space-y-3">
                {creditNoteItems.map((item, index) => (
                  <div key={index} className="grid grid-cols-12 gap-2 items-end border p-3 rounded-lg">
                    <div className="col-span-4">
                      <Label>Item</Label>
                      <Select value={item.itemId} onValueChange={(value) => updateCreditNoteItem(index, 'itemId', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select item" />
                        </SelectTrigger>
                        <SelectContent>
                          {items.map(itemOption => (
                            <SelectItem key={itemOption.id} value={itemOption.id}>
                              {itemOption.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-2">
                      <Label>Quantity</Label>
                      <Input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updateCreditNoteItem(index, 'quantity', parseInt(e.target.value) || 0)}
                      />
                    </div>
                    <div className="col-span-2">
                      <Label>Price (AED)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={item.price}
                        onChange={(e) => updateCreditNoteItem(index, 'price', parseFloat(e.target.value) || 0)}
                      />
                    </div>
                    <div className="col-span-3">
                      <Label>Description</Label>
                      <Input
                        value={item.description}
                        onChange={(e) => updateCreditNoteItem(index, 'description', e.target.value)}
                        placeholder="Credit note description"
                      />
                    </div>
                    <div className="col-span-1">
                      <Button type="button" variant="outline" size="sm" onClick={() => removeCreditNoteItem(index)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="edit-notes">Notes</Label>
              <Textarea
                id="edit-notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
                placeholder="Additional notes for this credit note"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
              <Button type="submit">
                Update Credit Note
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Credit Note Details</DialogTitle>
          </DialogHeader>
          {selectedCreditNote && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold">{selectedCreditNote.creditNoteNumber}</h3>
                  <p className="text-muted-foreground">{selectedCreditNote.customerName}</p>
                </div>
                <div className="flex gap-2">
                  <Badge className={getStatusColor(selectedCreditNote.status)}>
                    <div className="flex items-center gap-1">
                      {getStatusIcon(selectedCreditNote.status)}
                      <span>{selectedCreditNote.status}</span>
                    </div>
                  </Badge>
                  {selectedCreditNote.priority && selectedCreditNote.priority !== 'medium' && (
                    <Badge className={getPriorityColor(selectedCreditNote.priority)}>
                      {selectedCreditNote.priority}
                    </Badge>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Credit Note Date</Label>
                  <p className="mt-1">{new Date(selectedCreditNote.date).toLocaleDateString()}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Reason</Label>
                  <p className="mt-1">{selectedCreditNote.reason}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Sales Rep</Label>
                  <p className="mt-1">{selectedCreditNote.salesRep || 'Unassigned'}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Applied Date</Label>
                  <p className="mt-1">{selectedCreditNote.appliedDate || 'N/A'}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Customer Email</Label>
                  <p className="mt-1 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    {selectedCreditNote.customerEmail || 'N/A'}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Customer Phone</Label>
                  <p className="mt-1 flex items-center gap-2">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    {selectedCreditNote.customerPhone || 'N/A'}
                  </p>
                </div>
              </div>

              {selectedCreditNote.originalInvoiceNumber && (
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Original Invoice</Label>
                  <p className="mt-1">{selectedCreditNote.originalInvoiceNumber}</p>
                </div>
              )}

              <div>
                <Label className="text-sm font-medium text-muted-foreground">Items</Label>
                <div className="mt-2 border rounded-lg">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="text-left p-3">Item</th>
                        <th className="text-left p-3">Description</th>
                        <th className="text-right p-3">Qty</th>
                        <th className="text-right p-3">Price</th>
                        <th className="text-right p-3">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedCreditNote.items.map((item, index) => (
                        <tr key={index} className="border-t">
                          <td className="p-3">{item.itemName}</td>
                          <td className="p-3 text-sm text-muted-foreground">{item.description || '-'}</td>
                          <td className="p-3 text-right">{item.quantity}</td>
                          <td className="p-3 text-right">AED {item.price.toLocaleString()}</td>
                          <td className="p-3 text-right">AED {item.total.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div>
                  {selectedCreditNote.notes && (
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Notes</Label>
                      <p className="mt-1 text-sm">{selectedCreditNote.notes}</p>
                    </div>
                  )}
                </div>
                <div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span>AED {selectedCreditNote.subtotal.toLocaleString()}</span>
                    </div>
                    {selectedCreditNote.discount && selectedCreditNote.discount > 0 && (
                      <div className="flex justify-between text-red-600">
                        <span>Discount ({selectedCreditNote.discount}%):</span>
                        <span>-AED {(selectedCreditNote.subtotal * selectedCreditNote.discount / 100).toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Tax ({selectedCreditNote.taxRate}%):</span>
                      <span>AED {selectedCreditNote.tax.toLocaleString()}</span>
                    </div>
                    {selectedCreditNote.shippingCost && selectedCreditNote.shippingCost > 0 && (
                      <div className="flex justify-between">
                        <span>Shipping:</span>
                        <span>AED {selectedCreditNote.shippingCost.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-lg font-bold border-t pt-2">
                      <span>Total:</span>
                      <span>AED {selectedCreditNote.total.toLocaleString()}</span>
                    </div>
                    {selectedCreditNote.appliedAmount && selectedCreditNote.appliedAmount > 0 && (
                      <div className="flex justify-between text-green-600 border-t pt-2">
                        <span>Applied:</span>
                        <span>AED {selectedCreditNote.appliedAmount.toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {selectedCreditNote.tags && selectedCreditNote.tags.length > 0 && (
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Tags</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedCreditNote.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Credit Note</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{selectedCreditNote?.creditNoteNumber}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete Credit Note
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CreditNotes;
