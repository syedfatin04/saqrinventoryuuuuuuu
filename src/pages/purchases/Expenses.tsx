import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Search, Edit, Trash2, Receipt, Grid, Table, Eye, 
  Calendar, TrendingUp, TrendingDown, DollarSign, Package, Filter, Download,
  Share, Building2, CheckCircle, Clock, XCircle, AlertCircle, CreditCard, FileText
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { getMockData, updateMockData } from '@/lib/mockData';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';

interface Expense {
  id: string;
  expenseNumber: string;
  category: string;
  description: string;
  amount: number;
  date: string;
  vendor: string;
  status: 'pending' | 'approved' | 'rejected' | 'paid';
  receipt: string;
  notes: string;
  paymentMethod?: string;
  department?: string;
  approvedBy?: string;
  approvedDate?: string;
  reimbursable?: boolean;
  projectCode?: string;
  createdAt?: string;
  updatedAt?: string;
}

const Expenses = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'paid'>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [formData, setFormData] = useState({
    category: '',
    description: '',
    amount: '',
    date: '',
    vendor: '',
    receipt: '',
    notes: '',
    paymentMethod: 'cash',
    department: 'operations',
    reimbursable: false,
    projectCode: ''
  });
  const { toast } = useToast();

  const categories = [
    'Travel', 'Meals', 'Office Supplies', 'Utilities', 'Marketing', 
    'Training', 'Equipment', 'Software', 'Insurance', 'Maintenance', 'Other'
  ];

  const departments = [
    'Operations', 'Sales', 'Marketing', 'Finance', 'HR', 'IT', 'Procurement'
  ];

  const paymentMethods = [
    'Cash', 'Credit Card', 'Bank Transfer', 'Company Card', 'Personal Card'
  ];

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = () => {
    const data = getMockData();
    const enhancedExpenses: Expense[] = (data.expenses || []).map((expense: Expense) => {
      const status: 'pending' | 'approved' | 'rejected' | 'paid' = ['pending', 'approved', 'rejected', 'paid'][Math.floor(Math.random() * 4)] as 'pending' | 'approved' | 'rejected' | 'paid';
      
      return {
        id: expense.id,
        expenseNumber: expense.expenseNumber,
        category: expense.category,
        description: expense.description,
        amount: expense.amount,
        date: expense.date,
        vendor: expense.vendor,
        status, // Explicitly set with correct type
        receipt: expense.receipt,
        notes: expense.notes,
        paymentMethod: expense.paymentMethod || paymentMethods[Math.floor(Math.random() * paymentMethods.length)] as string,
        department: expense.department || departments[Math.floor(Math.random() * departments.length)] as string,
        approvedBy: status === 'approved' || status === 'paid' 
          ? ['John Smith', 'Sarah Johnson', 'Mike Wilson'][Math.floor(Math.random() * 3)]
          : undefined,
        approvedDate: status === 'approved' || status === 'paid'
          ? new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
          : undefined,
        reimbursable: expense.reimbursable !== undefined ? expense.reimbursable : Math.random() > 0.5,
        projectCode: expense.projectCode || `PRJ-${String(Math.floor(Math.random() * 100) + 1).padStart(3, '0')}`
      };
    });
    setExpenses(enhancedExpenses);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = getMockData();

    if (editingExpense) {
      // Update existing expense
      const updatedExpenses = expenses.map(expense => 
        expense.id === editingExpense.id 
          ? { 
              ...expense, 
              category: formData.category,
              description: formData.description,
              amount: parseFloat(formData.amount),
              date: formData.date,
              vendor: formData.vendor,
              receipt: formData.receipt,
              notes: formData.notes,
              paymentMethod: formData.paymentMethod,
              department: formData.department,
              reimbursable: formData.reimbursable,
              projectCode: formData.projectCode,
              updatedAt: new Date().toISOString()
            }
          : expense
      );
      data.expenses = updatedExpenses;
      updateMockData(data);
      setExpenses(updatedExpenses);
      toast({ title: 'Expense updated successfully' });
    } else {
      // Add new expense
      const status: 'pending' | 'approved' | 'rejected' | 'paid' = 'pending';
      const newExpense: Expense = {
        id: Date.now().toString(),
        expenseNumber: `EXP-${String(expenses.length + 1).padStart(4, '0')}`,
        category: formData.category,
        description: formData.description,
        amount: parseFloat(formData.amount),
        date: formData.date,
        vendor: formData.vendor,
        status, // Explicitly set with correct type
        receipt: formData.receipt,
        notes: formData.notes,
        paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)] as string,
        department: departments[Math.floor(Math.random() * departments.length)] as string,
        reimbursable: Math.random() > 0.5,
        projectCode: `PRJ-${String(Math.floor(Math.random() * 100) + 1).padStart(3, '0')}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      data.expenses = [...expenses, newExpense];
      updateMockData(data);
      setExpenses([...expenses, newExpense]);
      toast({ title: 'Expense created successfully' });
    }
    
    setIsDialogOpen(false);
    setEditingExpense(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      category: '',
      description: '',
      amount: '',
      date: '',
      vendor: '',
      receipt: '',
      notes: '',
      paymentMethod: 'cash',
      department: 'operations',
      reimbursable: false,
      projectCode: ''
    });
  };

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense);
    setFormData({
      category: expense.category,
      description: expense.description,
      amount: expense.amount.toString(),
      date: expense.date,
      vendor: expense.vendor,
      receipt: expense.receipt,
      notes: expense.notes,
      paymentMethod: expense.paymentMethod || 'cash',
      department: expense.department || 'operations',
      reimbursable: expense.reimbursable || false,
      projectCode: expense.projectCode || ''
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (expenseId: string) => {
    const data = getMockData();
    const updatedExpenses = expenses.filter(expense => expense.id !== expenseId);
    data.expenses = updatedExpenses;
    updateMockData(data);
    setExpenses(updatedExpenses);
    toast({ title: 'Expense deleted successfully' });
  };

  const handleViewDetails = (expense: Expense) => {
    setSelectedExpense(expense);
    setIsDetailsDialogOpen(true);
  };

  const handleApprove = (expenseId: string) => {
    const data = getMockData();
    const status: 'pending' | 'approved' | 'rejected' | 'paid' = 'approved';
    const updatedExpenses = expenses.map(expense => 
      expense.id === expenseId 
        ? { 
            ...expense, 
            status, // Explicitly set with correct type
            approvedBy: 'Current User',
            approvedDate: new Date().toISOString().split('T')[0],
            updatedAt: new Date().toISOString()
          }
        : expense
    );
    data.expenses = updatedExpenses;
    updateMockData(data);
    setExpenses(updatedExpenses);
    toast({ title: 'Expense approved successfully' });
  };

  const handleReject = (expenseId: string) => {
    const data = getMockData();
    const status: 'pending' | 'approved' | 'rejected' | 'paid' = 'rejected';
    const updatedExpenses = expenses.map(expense => 
      expense.id === expenseId 
        ? { 
            ...expense, 
            status, // Explicitly set with correct type
            updatedAt: new Date().toISOString()
          }
        : expense
    );
    data.expenses = updatedExpenses;
    updateMockData(data);
    setExpenses(updatedExpenses);
    toast({ title: 'Expense rejected successfully' });
  };

  const handleMarkAsPaid = (expenseId: string) => {
    const data = getMockData();
    const status: 'pending' | 'approved' | 'rejected' | 'paid' = 'paid';
    const updatedExpenses = expenses.map(expense => 
      expense.id === expenseId 
        ? { 
            ...expense, 
            status, // Explicitly set with correct type
            approvedBy: 'Current User',
            approvedDate: new Date().toISOString().split('T')[0],
            updatedAt: new Date().toISOString()
          }
        : expense
    );
    data.expenses = updatedExpenses;
    updateMockData(data);
    setExpenses(updatedExpenses);
    toast({ title: 'Expense marked as paid successfully' });
  };

  const handleDownloadPDF = (expense: Expense) => {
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
    pdf.text('EXPENSE REPORT', 20, 25);
    
    pdf.setFontSize(headerFontSize);
    pdf.text(`#${expense.expenseNumber}`, 150, 25);
    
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
    pdf.text('Email: finance@saqrbloom.com', 20, 70);
    pdf.text('TRN: XXXXXXXXXX', 20, 75);
    
    // Expense details
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Expense Details', 20, 90);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Expense Number: ${expense.expenseNumber}`, 20, 100);
    pdf.text(`Date: ${new Date(expense.date).toLocaleDateString()}`, 20, 105);
    pdf.text(`Category: ${expense.category}`, 20, 110);
    
    // Status with color
    pdf.text(`Status: ${expense.status.toUpperCase()}`, 20, 115);
    
    // Expense info
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Expense Information:', 120, 90);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Vendor: ${expense.vendor}`, 120, 100);
    pdf.text(`Amount: AED ${expense.amount.toFixed(2)}`, 120, 105);
    pdf.text(`Payment Method: ${expense.paymentMethod || 'N/A'}`, 120, 110);
    
    // Description
    let yPosition = 135;
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Description:', 20, yPosition);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    const splitDescription = pdf.splitTextToSize(expense.description, 170);
    pdf.text(splitDescription, 20, yPosition + 5);
    
    yPosition += splitDescription.length * 5 + 15;
    
    // Additional info
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Additional Information:', 20, yPosition);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Department: ${expense.department || 'Operations'}`, 20, yPosition + 5);
    pdf.text(`Reimbursable: ${expense.reimbursable ? 'Yes' : 'No'}`, 20, yPosition + 10);
    pdf.text(`Project Code: ${expense.projectCode || 'N/A'}`, 20, yPosition + 15);
    
    if (expense.approvedBy) {
      pdf.text(`Approved By: ${expense.approvedBy}`, 20, yPosition + 20);
      pdf.text(`Approved Date: ${expense.approvedDate || 'N/A'}`, 20, yPosition + 25);
    }
    
    // Notes
    if (expense.notes) {
      yPosition += 35;
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Notes:', 20, yPosition);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      const splitNotes = pdf.splitTextToSize(expense.notes, 170);
      pdf.text(splitNotes, 20, yPosition + 5);
    }
    
    // Footer
    const pageHeight = pdf.internal.pageSize.height;
    pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
    pdf.rect(0, pageHeight - 20, 210, 20, 'F');
    
    pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
    pdf.setFontSize(smallFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Thank you for your business!', 105, pageHeight - 15, { align: 'center' });
    
    // Save the PDF
    pdf.save(`Expense_${expense.expenseNumber}.pdf`);
    
    toast({
      title: "PDF downloaded",
      description: `Expense ${expense.expenseNumber} has been downloaded as PDF.`
    });
  };

  const handleShare = async (expense: Expense) => {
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
      pdf.text('EXPENSE REPORT', 20, 25);
      
      pdf.setFontSize(headerFontSize);
      pdf.text(`#${expense.expenseNumber}`, 150, 25);
      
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
      pdf.text('Email: finance@saqrbloom.com', 20, 70);
      pdf.text('TRN: XXXXXXXXXX', 20, 75);
      
      // Expense details
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Expense Details', 20, 90);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Expense Number: ${expense.expenseNumber}`, 20, 100);
      pdf.text(`Date: ${new Date(expense.date).toLocaleDateString()}`, 20, 105);
      pdf.text(`Category: ${expense.category}`, 20, 110);
      
      // Status with color
      pdf.text(`Status: ${expense.status.toUpperCase()}`, 20, 115);
      
      // Expense info
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Expense Information:', 120, 90);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Vendor: ${expense.vendor}`, 120, 100);
      pdf.text(`Amount: AED ${expense.amount.toFixed(2)}`, 120, 105);
      pdf.text(`Payment Method: ${expense.paymentMethod || 'N/A'}`, 120, 110);
      
      // Description
      let yPosition = 135;
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Description:', 20, yPosition);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      const splitDescription = pdf.splitTextToSize(expense.description, 170);
      pdf.text(splitDescription, 20, yPosition + 5);
      
      yPosition += splitDescription.length * 5 + 15;
      
      // Additional info
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Additional Information:', 20, yPosition);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Department: ${expense.department || 'Operations'}`, 20, yPosition + 5);
      pdf.text(`Reimbursable: ${expense.reimbursable ? 'Yes' : 'No'}`, 20, yPosition + 10);
      pdf.text(`Project Code: ${expense.projectCode || 'N/A'}`, 20, yPosition + 15);
      
      if (expense.approvedBy) {
        pdf.text(`Approved By: ${expense.approvedBy}`, 20, yPosition + 20);
        pdf.text(`Approved Date: ${expense.approvedDate || 'N/A'}`, 20, yPosition + 25);
      }
      
      // Notes
      if (expense.notes) {
        yPosition += 35;
        pdf.setFontSize(headerFontSize);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Notes:', 20, yPosition);
        
        pdf.setFontSize(normalFontSize);
        pdf.setFont('helvetica', 'normal');
        const splitNotes = pdf.splitTextToSize(expense.notes, 170);
        pdf.text(splitNotes, 20, yPosition + 5);
      }
      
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
      const pdfFile = new File([pdfBlob], `Expense_${expense.expenseNumber}.pdf`, { type: 'application/pdf' });
      
      // Check if Web Share API is available and supports file sharing
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          title: `Expense ${expense.expenseNumber}`,
          text: `Expense ${expense.expenseNumber} - ${expense.category} - Amount: AED ${expense.amount.toLocaleString()}`,
          files: [pdfFile]
        });
        
        toast({
          title: "PDF shared successfully",
          description: `Expense ${expense.expenseNumber} PDF has been shared.`
        });
      } else {
        // Fallback: Download the PDF
        pdf.save(`Expense_${expense.expenseNumber}.pdf`);
        
        toast({
          title: "PDF downloaded",
          description: `Expense ${expense.expenseNumber} PDF has been downloaded. Share functionality not supported on this device.`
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

  const filteredExpenses = expenses.filter(expense => {
    const matchesSearch = expense.expenseNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         expense.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         expense.vendor.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         expense.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || expense.status === filterStatus;
    const matchesCategory = filterCategory === 'all' || expense.category === filterCategory;
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const totalExpenses = expenses.length;
  const pendingExpenses = expenses.filter(expense => expense.status === 'pending').length;
  const approvedExpenses = expenses.filter(expense => expense.status === 'approved').length;
  const paidExpenses = expenses.filter(expense => expense.status === 'paid').length;
  const totalAmount = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const pendingAmount = expenses.filter(expense => expense.status === 'pending').reduce((sum, expense) => sum + expense.amount, 0);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'secondary';
      case 'approved': return 'default';
      case 'rejected': return 'destructive';
      case 'paid': return 'default';
      default: return 'secondary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'approved': return <CheckCircle className="w-4 h-4" />;
      case 'rejected': return <XCircle className="w-4 h-4" />;
      case 'paid': return <CreditCard className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'travel': return <Receipt className="w-4 h-4" />;
      case 'meals': return <Receipt className="w-4 h-4" />;
      case 'office supplies': return <Package className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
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
            <h1 className="text-3xl font-bold gradient-text">Expenses</h1>
            <p className="text-muted-foreground mt-1">Manage and track business expenses</p>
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
                  setEditingExpense(null);
                  resetForm();
                }} className="w-full sm:w-auto justify-center" size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">New Expense</span>
                  <span className="sm:hidden">Expense</span>
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingExpense ? 'Edit Expense' : 'Create New Expense'}</DialogTitle>
                <DialogDescription>
                  {editingExpense ? 'Update expense information' : 'Create a new expense record'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="category">Category *</Label>
                    <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(category => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="date">Date *</Label>
                    <Input
                      id="date"
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="vendor">Vendor *</Label>
                    <Input
                      id="vendor"
                      value={formData.vendor}
                      onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
                      placeholder="Vendor name"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="amount">Amount (AED) *</Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      placeholder="0.00"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="paymentMethod">Payment Method</Label>
                    <Select value={formData.paymentMethod} onValueChange={(value) => setFormData({ ...formData, paymentMethod: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {paymentMethods.map(method => (
                          <SelectItem key={method} value={method}>
                            {method}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="department">Department</Label>
                    <Select value={formData.department} onValueChange={(value) => setFormData({ ...formData, department: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {departments.map(department => (
                          <SelectItem key={department} value={department}>
                            {department}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="projectCode">Project Code</Label>
                    <Input
                      id="projectCode"
                      value={formData.projectCode}
                      onChange={(e) => setFormData({ ...formData, projectCode: e.target.value })}
                      placeholder="PRJ-001"
                    />
                  </div>
                  <div className="flex items-center space-x-2 mt-6">
                    <input
                      type="checkbox"
                      id="reimbursable"
                      checked={formData.reimbursable}
                      onChange={(e) => setFormData({ ...formData, reimbursable: e.target.checked })}
                      className="rounded border-gray-300"
                    />
                    <Label htmlFor="reimbursable">Reimbursable</Label>
                  </div>
                </div>

                <div>
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="receipt">Receipt/Reference</Label>
                  <Input
                    id="receipt"
                    value={formData.receipt}
                    onChange={(e) => setFormData({ ...formData, receipt: e.target.value })}
                    placeholder="Receipt number or reference"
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
                    {editingExpense ? 'Update' : 'Create'} Expense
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
                  <Receipt className="h-8 w-8 text-blue-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Total Expenses</p>
                    <p className="text-2xl font-bold">{totalExpenses}</p>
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
                    <p className="text-2xl font-bold text-orange-600">{pendingExpenses}</p>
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
                  <CheckCircle className="h-8 w-8 text-green-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Approved</p>
                    <p className="text-2xl font-bold text-green-600">{approvedExpenses}</p>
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
                  <CreditCard className="h-8 w-8 text-purple-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Paid</p>
                    <p className="text-2xl font-bold text-purple-600">{paidExpenses}</p>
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
                    <p className="text-sm font-medium text-muted-foreground">Total Amount</p>
                    <p className="text-2xl font-bold text-red-600">AED {totalAmount.toLocaleString()}</p>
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
                placeholder="Search expenses by number, description, vendor, or category..."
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
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterCategory} onValueChange={(value) => setFilterCategory(value)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(category => (
                  <SelectItem key={category} value={category}>
                    {category}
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
            {filteredExpenses.map((expense, i) => (
              <motion.div
                key={expense.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-lg flex items-center gap-2">
                          {getCategoryIcon(expense.category)}
                          {expense.expenseNumber}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-1 mt-1">
                          <Building2 className="w-3 h-3" />
                          {expense.vendor}
                        </CardDescription>
                      </div>
                      <Badge variant={getStatusColor(expense.status)} className="text-xs">
                        {getStatusIcon(expense.status)}
                        <span className="ml-1">{expense.status.toUpperCase()}</span>
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Amount:</span>
                        <span className="font-semibold text-blue-600">AED {expense.amount.toLocaleString()}</span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Category:</span>
                        <Badge variant="outline" className="text-xs">
                          {expense.category}
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Date:</span>
                        <span className="font-medium">{new Date(expense.date).toLocaleDateString()}</span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Department:</span>
                        <Badge variant="outline" className="text-xs">
                          {expense.department || 'Operations'}
                        </Badge>
                      </div>

                      {expense.reimbursable && (
                        <div className="flex items-center gap-1 text-xs text-green-600">
                          <CheckCircle className="w-3 h-3" />
                          Reimbursable
                        </div>
                      )}

                      <div className="flex space-x-2 pt-2 border-t">
                        <Button size="sm" variant="outline" onClick={() => handleViewDetails(expense)} className="flex-1">
                          <Eye className="w-4 h-4 mr-1" />
                          Details
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(expense)}>
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleShare(expense)}>
                          <Share className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleEdit(expense)}>
                          <Edit className="w-4 h-4" />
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
                      <th className="text-left p-4 font-medium">Expense Number</th>
                      <th className="text-left p-4 font-medium">Date</th>
                      <th className="text-left p-4 font-medium">Category</th>
                      <th className="text-left p-4 font-medium">Vendor</th>
                      <th className="text-left p-4 font-medium">Amount</th>
                      <th className="text-left p-4 font-medium">Status</th>
                      <th className="text-left p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredExpenses.map((expense, i) => (
                      <motion.tr
                        key={expense.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="border-b hover:bg-muted/30 transition-colors"
                      >
                        <td className="p-4">
                          <div className="font-medium flex items-center gap-2">
                            {getCategoryIcon(expense.category)}
                            {expense.expenseNumber}
                          </div>
                          {expense.reimbursable && (
                            <Badge variant="outline" className="text-xs mt-1">
                              Reimbursable
                            </Badge>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="text-sm">{new Date(expense.date).toLocaleDateString()}</div>
                        </td>
                        <td className="p-4">
                          <Badge variant="outline" className="text-xs">
                            {expense.category}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="font-medium">{expense.vendor}</div>
                          <div className="text-sm text-muted-foreground">
                            {expense.department || 'Operations'}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-semibold text-blue-600">
                            AED {expense.amount.toLocaleString()}
                          </div>
                        </td>
                        <td className="p-4">
                          <Badge variant={getStatusColor(expense.status)} className="text-xs">
                            {getStatusIcon(expense.status)}
                            <span className="ml-1">{expense.status.toUpperCase()}</span>
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="flex space-x-2">
                            <Button size="sm" variant="outline" onClick={() => handleViewDetails(expense)}>
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(expense)}>
                              <Download className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleShare(expense)}>
                              <Share className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleEdit(expense)}>
                              <Edit className="w-4 h-4" />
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

      {/* Expense Details Dialog */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Receipt className="w-5 h-5 text-blue-600" />
              Expense Details
            </DialogTitle>
            <DialogDescription>
              Complete expense information and details
            </DialogDescription>
          </DialogHeader>
          
          {selectedExpense && (
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Expense Information</h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Expense Number</Label>
                      <p className="font-medium">{selectedExpense.expenseNumber}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Date</Label>
                      <p className="font-medium flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {new Date(selectedExpense.date).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Category</Label>
                      <p className="font-medium">
                        <Badge variant="outline">{selectedExpense.category}</Badge>
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Department</Label>
                      <p className="font-medium">
                        <Badge variant="outline">{selectedExpense.department || 'Operations'}</Badge>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Payment & Status</h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Status</Label>
                      <p className="font-medium">
                        <Badge variant={getStatusColor(selectedExpense.status)}>
                          {getStatusIcon(selectedExpense.status)}
                          <span className="ml-1">{selectedExpense.status.toUpperCase()}</span>
                        </Badge>
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Amount</Label>
                      <p className="font-semibold text-blue-600">AED {selectedExpense.amount.toLocaleString()}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Payment Method</Label>
                      <p className="font-medium">{selectedExpense.paymentMethod || 'N/A'}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Reimbursable</Label>
                      <p className="font-medium">
                        {selectedExpense.reimbursable ? (
                          <Badge variant="outline" className="text-green-600">Yes</Badge>
                        ) : (
                          <Badge variant="outline">No</Badge>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Vendor and Project Information */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Vendor & Project Information</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Vendor</Label>
                      <p className="font-medium flex items-center gap-2">
                        <Building2 className="w-4 h-4" />
                        {selectedExpense.vendor}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Receipt/Reference</Label>
                      <p className="font-medium">{selectedExpense.receipt || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">Project Code</Label>
                      <p className="font-medium">{selectedExpense.projectCode || 'N/A'}</p>
                    </div>
                    {selectedExpense.approvedBy && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Approved By</Label>
                        <p className="font-medium">{selectedExpense.approvedBy}</p>
                        <p className="text-sm text-muted-foreground">{selectedExpense.approvedDate}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Description</h3>
                <p className="text-muted-foreground bg-muted/50 p-4 rounded-lg">
                  {selectedExpense.description}
                </p>
              </div>

              {/* Notes */}
              {selectedExpense.notes && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">Notes</h3>
                  <p className="text-muted-foreground bg-muted/50 p-4 rounded-lg">
                    {selectedExpense.notes}
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-between space-x-2 border-t pt-6">
                <div className="flex space-x-2">
                  {selectedExpense.status === 'pending' && (
                    <>
                      <Button onClick={() => handleApprove(selectedExpense.id)}>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Approve
                      </Button>
                      <Button variant="destructive" onClick={() => handleReject(selectedExpense.id)}>
                        <XCircle className="w-4 h-4 mr-2" />
                        Reject
                      </Button>
                    </>
                  )}
                  {selectedExpense.status === 'approved' && (
                    <Button onClick={() => handleMarkAsPaid(selectedExpense.id)}>
                      <CreditCard className="w-4 h-4 mr-2" />
                      Mark as Paid
                    </Button>
                  )}
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" onClick={() => setIsDetailsDialogOpen(false)}>
                    Close
                  </Button>
                  <Button onClick={() => handleDownloadPDF(selectedExpense)}>
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </Button>
                  <Button onClick={() => {
                    setIsDetailsDialogOpen(false);
                    handleEdit(selectedExpense);
                  }}>
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Expense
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

export default Expenses;
