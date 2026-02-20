import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Search, Edit, Trash2, Eye, Download, 
  FileText, Calendar, DollarSign, TrendingUp,
  Grid, Table, CheckCircle, Clock, XCircle,
  AlertCircle, ArrowRight, Send, Building,
  User, Mail, Phone, MapPin
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { getMockData, updateMockData, Customer, Item, convertQuoteToInvoice } from '@/lib/mockData';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';

interface QuoteDetails {
  id: string;
  quoteNumber: string;
  customerId: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  customerAddress?: string;
  date: string;
  validUntil: string;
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
  status: 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired' | 'converted';
  notes: string;
  terms?: string;
  salesRep?: string;
  discount?: number;
  shippingCost?: number;
  priority?: 'low' | 'medium' | 'high';
  tags?: string[];
  // Workflow tracking fields
  convertedToSalesOrderId?: string;
  convertedToSalesOrderNumber?: string;
  convertedDate?: string;
  isReadOnly?: boolean;
}

const Quotes = () => {
  const [quotes, setQuotes] = useState<QuoteDetails[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedQuote, setSelectedQuote] = useState<QuoteDetails | null>(null);
  const [formData, setFormData] = useState({
    customerId: '',
    validUntil: '',
    notes: '',
    terms: '',
    salesRep: '',
    taxRate: 10,
    discount: 0,
    shippingCost: 0,
    priority: 'medium' as 'low' | 'medium' | 'high'
  });
  const [quoteItems, setQuoteItems] = useState<{ 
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
    const quotesData = (data.quotes || []).map((quote, index) => ({
      ...quote,
      customerEmail: customersData.find(c => c.id === quote.customerId)?.email,
      customerPhone: customersData.find(c => c.id === quote.customerId)?.phone,
      customerAddress: `${getRandomAddress()}, ${getRandomCity()}`,
      taxRate: 10,
      salesRep: ['John Smith', 'Sarah Johnson', 'Mike Davis', 'Lisa Wilson'][randomBetween(0, 3)],
      discount: randomBetween(0, 500),
      shippingCost: randomBetween(0, 200),
      priority: ['low', 'medium', 'high'][randomBetween(0, 2)] as 'low' | 'medium' | 'high',
      tags: generateRandomTags(),
      items: quote.items.map(item => ({
        ...item,
        description: `High quality ${item.itemName.toLowerCase()} with warranty`
      }))
    }));
    
    setCustomers(customersData);
    setItems(itemsData);
    setQuotes(quotesData);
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
    const allTags = ['Urgent', 'Regular', 'VIP', 'Follow-up', 'New Client', 'Repeat Business', 'Large Order'];
    const numTags = randomBetween(1, 2);
    const tags = [];
    for (let i = 0; i < numTags; i++) {
      const tag = allTags[randomBetween(0, allTags.length - 1)];
      if (!tags.includes(tag)) tags.push(tag);
    }
    return tags;
  };

  const randomBetween = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = getMockData();
    const customer = customers.find(c => c.id === formData.customerId);
    
    if (!customer) return;

    const subtotal = quoteItems.reduce((sum, item) => {
      return sum + (item.quantity * item.price);
    }, 0);
    const discountAmount = subtotal * (formData.discount / 100);
    const afterDiscount = subtotal - discountAmount;
    const tax = afterDiscount * (formData.taxRate / 100);
    const total = afterDiscount + tax + formData.shippingCost;

    if (selectedQuote && isEditDialogOpen) {
      // Update existing quote
      const updatedQuotes = quotes.map(quote => 
        quote.id === selectedQuote.id 
          ? { 
              ...quote, 
              customerId: formData.customerId,
              customerName: customer.name,
              customerEmail: customer.email,
              customerPhone: customer.phone,
              validUntil: formData.validUntil,
              notes: formData.notes,
              terms: formData.terms,
              salesRep: formData.salesRep,
              taxRate: formData.taxRate,
              discount: formData.discount,
              shippingCost: formData.shippingCost,
              priority: formData.priority,
              items: quoteItems.map(item => {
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
          : quote
      );
      data.quotes = updatedQuotes;
      updateMockData(data);
      setQuotes(updatedQuotes);
      toast({
        title: "Quote updated",
        description: "Quote has been updated successfully."
      });
    } else {
      // Create new quote
      const newQuote: QuoteDetails = {
        id: `Q${Date.now()}`,
        quoteNumber: `QUO-${String(quotes.length + 1).padStart(3, '0')}`,
        customerId: formData.customerId,
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: customer.phone,
        customerAddress: `${getRandomAddress()}, ${getRandomCity()}`,
        date: new Date().toISOString().split('T')[0],
        validUntil: formData.validUntil,
        items: quoteItems.map(item => {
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
        terms: formData.terms,
        salesRep: formData.salesRep,
        discount: formData.discount,
        shippingCost: formData.shippingCost,
        priority: formData.priority,
        tags: generateRandomTags()
      };
      data.quotes = [...quotes, newQuote];
      updateMockData(data);
      setQuotes([...quotes, newQuote]);
      toast({
        title: "Quote created",
        description: "New quote has been created successfully."
      });
    }
    
    resetForm();
  };

  const handleEdit = (quote: QuoteDetails) => {
    setSelectedQuote(quote);
    setFormData({
      customerId: quote.customerId,
      validUntil: quote.validUntil,
      notes: quote.notes,
      terms: quote.terms || '',
      salesRep: quote.salesRep || '',
      taxRate: quote.taxRate,
      discount: quote.discount || 0,
      shippingCost: quote.shippingCost || 0,
      priority: quote.priority || 'medium'
    });
    setQuoteItems(quote.items.map(item => ({
      itemId: item.itemId,
      quantity: item.quantity,
      price: item.price,
      description: item.description
    })));
    setIsEditDialogOpen(true);
  };

  const handleView = (quote: QuoteDetails) => {
    setSelectedQuote(quote);
    setIsViewDialogOpen(true);
  };

  const handleDelete = (quote: QuoteDetails) => {
    setSelectedQuote(quote);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (!selectedQuote) return;
    
    const data = getMockData();
    const updatedQuotes = quotes.filter(quote => quote.id !== selectedQuote.id);
    data.quotes = updatedQuotes;
    updateMockData(data);
    setQuotes(updatedQuotes);
    
    toast({
      title: "Quote deleted",
      description: "Quote has been deleted successfully."
    });
    
    setIsDeleteDialogOpen(false);
    setSelectedQuote(null);
  };

  const handleSendQuote = (quote: QuoteDetails) => {
    const data = getMockData();
    const updatedQuotes = quotes.map(q => 
      q.id === quote.id ? { ...q, status: 'sent' as const } : q
    );
    data.quotes = updatedQuotes;
    updateMockData(data);
    setQuotes(updatedQuotes);
    
    toast({
      title: "Quote sent",
      description: "Quote has been sent to the customer."
    });
  };

  const handleConvertToSalesOrder = (quote: QuoteDetails) => {
    if (quote.status === 'converted') {
      toast({
        title: "Already converted",
        description: "This quote has already been converted to a sales order.",
        variant: "destructive"
      });
      return;
    }

    const data = getMockData();
    const salesOrdersData = data.salesOrders || [];
    
    // Create new sales order from quote
    const orderDate = new Date().toISOString().split('T')[0];
    const expectedDeliveryDate = new Date();
    expectedDeliveryDate.setDate(expectedDeliveryDate.getDate() + 7); // 7 days delivery
    
    const newSalesOrder = {
      id: `SO${Date.now()}`,
      orderNumber: `SO-${String(salesOrdersData.length + 1).padStart(4, '0')}`,
      soNumber: `SO-${String(salesOrdersData.length + 1).padStart(4, '0')}`,
      customerId: quote.customerId,
      customerName: quote.customerName,
      customerEmail: quote.customerEmail,
      customerPhone: quote.customerPhone,
      customerAddress: quote.customerAddress,
      orderDate: orderDate,
      expectedDeliveryDate: expectedDeliveryDate.toISOString().split('T')[0],
      warehouseId: '1', // Default warehouse
      items: quote.items.map(item => ({ ...item })),
      subtotal: quote.subtotal,
      tax: quote.tax,
      taxRate: quote.taxRate,
      grandTotal: quote.total,
      total: quote.total,
      status: 'pending' as const,
      notes: quote.notes,
      salesRep: quote.salesRep,
      discount: quote.discount,
      shippingCost: quote.shippingCost,
      priority: quote.priority,
      tags: quote.tags,
      // Reference to original quote
      quoteId: quote.id,
      quoteNumber: quote.quoteNumber
    };
    
    // Update quote status to converted
    const updatedQuotes = quotes.map(q => 
      q.id === quote.id 
        ? { 
            ...q, 
            status: 'converted' as const,
            convertedToSalesOrderId: newSalesOrder.id,
            convertedToSalesOrderNumber: newSalesOrder.orderNumber,
            convertedDate: new Date().toISOString().split('T')[0],
            isReadOnly: true
          } 
        : q
    );
    
    // Save data
    data.salesOrders = [...salesOrdersData, newSalesOrder];
    data.quotes = updatedQuotes;
    updateMockData(data);
    setQuotes(updatedQuotes);
    
    toast({
      title: "Quote converted",
      description: `Quote ${quote.quoteNumber} has been converted to sales order ${newSalesOrder.orderNumber}.`
    });
  };

  const handleAcceptQuote = (quote: QuoteDetails) => {
    if (quote.status !== 'sent') {
      toast({
        title: "Cannot accept",
        description: "Only sent quotes can be accepted.",
        variant: "destructive"
      });
      return;
    }

    const data = getMockData();
    const updatedQuotes = quotes.map(q => 
      q.id === quote.id ? { ...q, status: 'accepted' as const } : q
    );
    data.quotes = updatedQuotes;
    updateMockData(data);
    setQuotes(updatedQuotes);
    
    toast({
      title: "Quote accepted",
      description: `Quote ${quote.quoteNumber} has been accepted and can now be converted to a sales order.`
    });
  };

  const handleRejectQuote = (quote: QuoteDetails) => {
    if (quote.status !== 'sent') {
      toast({
        title: "Cannot reject",
        description: "Only sent quotes can be rejected.",
        variant: "destructive"
      });
      return;
    }

    const data = getMockData();
    const updatedQuotes = quotes.map(q => 
      q.id === quote.id ? { ...q, status: 'rejected' as const } : q
    );
    data.quotes = updatedQuotes;
    updateMockData(data);
    setQuotes(updatedQuotes);
    
    toast({
      title: "Quote rejected",
      description: `Quote ${quote.quoteNumber} has been rejected.`
    });
  };

  const handleDownloadPDF = (quote: QuoteDetails) => {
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
    pdf.text('QUOTE', 20, 25);
    
    pdf.setFontSize(headerFontSize);
    pdf.text(`#${quote.quoteNumber}`, 150, 25);
    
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
    pdf.text('Email: info@saqrbloom.com', 20, 70);
    pdf.text('TRN: XXXXXXXXXX', 20, 75);
    
    // Quote details
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Quote Details', 20, 90);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Quote Number: ${quote.quoteNumber}`, 20, 100);
    pdf.text(`Date: ${new Date(quote.date).toLocaleDateString()}`, 20, 105);
    pdf.text(`Valid Until: ${new Date(quote.validUntil).toLocaleDateString()}`, 20, 110);
    pdf.text(`Status: ${quote.status.toUpperCase()}`, 20, 115);
    
    // Customer info
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Bill To:', 120, 90);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(quote.customerName, 120, 100);
    if (quote.customerEmail) pdf.text(quote.customerEmail, 120, 105);
    if (quote.customerPhone) pdf.text(quote.customerPhone, 120, 110);
    if (quote.customerAddress) {
      const addressLines = pdf.splitTextToSize(quote.customerAddress, 70);
      addressLines.forEach((line: string, index: number) => {
        pdf.text(line, 120, 115 + (index * 5));
      });
    }
    
    // Sales Representative
    if (quote.salesRep) {
      pdf.text(`Sales Rep: ${quote.salesRep}`, 20, 125);
    }
    
    // Items table
    let yPosition = 145;
    
    pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
    pdf.rect(20, yPosition - 5, 170, 8, 'F');
    
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Description', 25, yPosition);
    pdf.text('Qty', 120, yPosition);
    pdf.text('Price', 140, yPosition);
    pdf.text('Total', 165, yPosition);
    
    yPosition += 10;
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    
    quote.items.forEach((item, index) => {
      if (yPosition > 250) {
        pdf.addPage();
        yPosition = 30;
      }
      
      const description = item.itemName + (item.description ? ` - ${item.description}` : '');
      const descriptionLines = pdf.splitTextToSize(description, 85);
      
      descriptionLines.forEach((line: string, lineIndex: number) => {
        pdf.text(line, 25, yPosition + (lineIndex * 5));
      });
      
      const maxDescriptionHeight = descriptionLines.length * 5;
      pdf.text(item.quantity.toString(), 120, yPosition);
      pdf.text(`AED ${item.price.toFixed(2)}`, 140, yPosition);
      pdf.text(`AED ${item.total.toFixed(2)}`, 165, yPosition);
      
      yPosition += Math.max(maxDescriptionHeight, 8) + 3;
    });
    
    // Summary section
    yPosition += 10;
    if (yPosition > 270) {
      pdf.addPage();
      yPosition = 30;
    }
    
    // Draw line before summary
    pdf.setDrawColor(grayColor[0], grayColor[1], grayColor[2]);
    pdf.line(20, yPosition - 5, 190, yPosition - 5);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Subtotal:`, 140, yPosition + 5);
    pdf.text(`AED ${quote.subtotal.toFixed(2)}`, 165, yPosition + 5);
    
    if (quote.discount && quote.discount > 0) {
      yPosition += 8;
      pdf.text(`Discount (${quote.discount}%):`, 140, yPosition + 5);
      pdf.text(`-AED ${((quote.subtotal * quote.discount) / 100).toFixed(2)}`, 165, yPosition + 5);
    }
    
    yPosition += 8;
    pdf.text(`Tax (${quote.taxRate}%):`, 140, yPosition + 5);
    pdf.text(`AED ${quote.tax.toFixed(2)}`, 165, yPosition + 5);
    
    if (quote.shippingCost && quote.shippingCost > 0) {
      yPosition += 8;
      pdf.text(`Shipping:`, 140, yPosition + 5);
      pdf.text(`AED ${quote.shippingCost.toFixed(2)}`, 165, yPosition + 5);
    }
    
    // Total
    yPosition += 10;
    pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.rect(135, yPosition, 55, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('TOTAL:', 140, yPosition + 5);
    pdf.text(`AED ${quote.total.toFixed(2)}`, 165, yPosition + 5);
    
    // Notes and Terms
    pdf.setTextColor(0, 0, 0);
    yPosition += 20;
    
    if (quote.notes) {
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Notes:', 20, yPosition);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      const noteLines = pdf.splitTextToSize(quote.notes, 170);
      noteLines.forEach((line: string, index: number) => {
        pdf.text(line, 20, yPosition + 8 + (index * 5));
      });
      yPosition += 8 + (noteLines.length * 5);
    }
    
    if (quote.terms) {
      yPosition += 10;
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Terms & Conditions:', 20, yPosition);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      const termLines = pdf.splitTextToSize(quote.terms, 170);
      termLines.forEach((line: string, index: number) => {
        pdf.text(line, 20, yPosition + 8 + (index * 5));
      });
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
    
    // Save the PDF
    pdf.save(`Quote_${quote.quoteNumber}.pdf`);
    
    toast({
      title: "PDF downloaded",
      description: `Quote ${quote.quoteNumber} has been downloaded as PDF.`
    });
  };

  const handleShare = async (quote: QuoteDetails) => {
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
      pdf.text('QUOTE', 20, 25);
      
      pdf.setFontSize(headerFontSize);
      pdf.text(`#${quote.quoteNumber}`, 150, 25);
      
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
      pdf.text('Email: info@saqrbloom.com', 20, 70);
      pdf.text('TRN: XXXXXXXXXX', 20, 75);
      
      // Quote details
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Quote Details', 20, 90);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Quote Number: ${quote.quoteNumber}`, 20, 100);
      pdf.text(`Date: ${new Date(quote.date).toLocaleDateString()}`, 20, 105);
      pdf.text(`Valid Until: ${new Date(quote.validUntil).toLocaleDateString()}`, 20, 110);
      pdf.text(`Status: ${quote.status.toUpperCase()}`, 20, 115);
      
      // Customer info
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Bill To:', 120, 90);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(quote.customerName, 120, 100);
      if (quote.customerEmail) pdf.text(quote.customerEmail, 120, 105);
      if (quote.customerPhone) pdf.text(quote.customerPhone, 120, 110);
      if (quote.customerAddress) {
        const addressLines = pdf.splitTextToSize(quote.customerAddress, 70);
        addressLines.forEach((line: string, index: number) => {
          pdf.text(line, 120, 115 + (index * 5));
        });
      }
      
      // Sales Representative
      if (quote.salesRep) {
        pdf.text(`Sales Rep: ${quote.salesRep}`, 20, 125);
      }
      
      // Items table
      let yPosition = 145;
      
      pdf.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
      pdf.rect(20, yPosition - 5, 170, 8, 'F');
      
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Description', 25, yPosition);
      pdf.text('Qty', 120, yPosition);
      pdf.text('Price', 140, yPosition);
      pdf.text('Total', 165, yPosition);
      
      yPosition += 10;
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      
      quote.items.forEach((item, index) => {
        if (yPosition > 250) {
          pdf.addPage();
          yPosition = 30;
        }
        
        const description = item.itemName + (item.description ? ` - ${item.description}` : '');
        const descriptionLines = pdf.splitTextToSize(description, 85);
        
        descriptionLines.forEach((line: string, lineIndex: number) => {
          pdf.text(line, 25, yPosition + (lineIndex * 5));
        });
        
        const maxDescriptionHeight = descriptionLines.length * 5;
        pdf.text(item.quantity.toString(), 120, yPosition);
        pdf.text(`AED ${item.price.toFixed(2)}`, 140, yPosition);
        pdf.text(`AED ${item.total.toFixed(2)}`, 165, yPosition);
        
        yPosition += Math.max(maxDescriptionHeight, 8) + 3;
      });
      
      // Summary section
      yPosition += 10;
      if (yPosition > 270) {
        pdf.addPage();
        yPosition = 30;
      }
      
      // Draw line before summary
      pdf.setDrawColor(grayColor[0], grayColor[1], grayColor[2]);
      pdf.line(20, yPosition - 5, 190, yPosition - 5);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Subtotal:`, 140, yPosition + 5);
      pdf.text(`AED ${quote.subtotal.toFixed(2)}`, 165, yPosition + 5);
      
      if (quote.discount && quote.discount > 0) {
        yPosition += 8;
        pdf.text(`Discount (${quote.discount}%):`, 140, yPosition + 5);
        pdf.text(`-AED ${((quote.subtotal * quote.discount) / 100).toFixed(2)}`, 165, yPosition + 5);
      }
      
      yPosition += 8;
      pdf.text(`Tax (${quote.taxRate}%):`, 140, yPosition + 5);
      pdf.text(`AED ${quote.tax.toFixed(2)}`, 165, yPosition + 5);
      
      if (quote.shippingCost && quote.shippingCost > 0) {
        yPosition += 8;
        pdf.text(`Shipping:`, 140, yPosition + 5);
        pdf.text(`AED ${quote.shippingCost.toFixed(2)}`, 165, yPosition + 5);
      }
      
      // Total
      yPosition += 10;
      pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      pdf.rect(135, yPosition, 55, 8, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('TOTAL:', 140, yPosition + 5);
      pdf.text(`AED ${quote.total.toFixed(2)}`, 165, yPosition + 5);
      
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
      const pdfFile = new File([pdfBlob], `Quote_${quote.quoteNumber}.pdf`, { type: 'application/pdf' });
      
      // Check if Web Share API is available and supports file sharing
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          title: `Quote ${quote.quoteNumber}`,
          text: `Quote ${quote.quoteNumber} for ${quote.customerName} - Amount: AED ${quote.total.toLocaleString()}`,
          files: [pdfFile]
        });
        
        toast({
          title: "PDF shared successfully",
          description: `Quote ${quote.quoteNumber} PDF has been shared.`
        });
      } else {
        // Fallback: Download the PDF
        pdf.save(`Quote_${quote.quoteNumber}.pdf`);
        
        toast({
          title: "PDF downloaded",
          description: `Quote ${quote.quoteNumber} PDF has been downloaded. Share functionality not supported on this device.`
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

  const copyToClipboard = (text: string, documentNumber: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({
        title: "Copied to clipboard",
        description: `${documentNumber} details copied to clipboard.`
      });
    }).catch(() => {
      toast({
        title: "Copy failed",
        description: "Failed to copy to clipboard.",
        variant: "destructive"
      });
    });
  };

  const handleConvertToInvoice = (quote: QuoteDetails) => {
    const success = convertQuoteToInvoice(quote.id);
    if (success) {
      toast({
        title: "Quote converted",
        description: "Quote has been converted to invoice successfully."
      });
      loadData();
    } else {
      toast({
        title: "Conversion failed",
        description: "Failed to convert quote to invoice.",
        variant: "destructive"
      });
    }
  };

  const resetForm = () => {
    setFormData({
      customerId: '',
      validUntil: '',
      notes: '',
      terms: '',
      salesRep: '',
      taxRate: 10,
      discount: 0,
      shippingCost: 0,
      priority: 'medium'
    });
    setQuoteItems([]);
    setSelectedQuote(null);
    setIsCreateDialogOpen(false);
    setIsEditDialogOpen(false);
  };

  const exportToExcel = () => {
    const csvContent = [
      ['Quote Number', 'Customer', 'Date', 'Valid Until', 'Status', 'Subtotal', 'Tax', 'Total', 'Sales Rep'],
      ...filteredQuotes.map(quote => [
        quote.quoteNumber,
        quote.customerName,
        quote.date,
        quote.validUntil,
        quote.status,
        quote.subtotal.toString(),
        quote.tax.toString(),
        quote.total.toString(),
        quote.salesRep || ''
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quotes_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Export successful",
      description: "Quote data has been exported to Excel."
    });
  };

  const addQuoteItem = () => {
    setQuoteItems([...quoteItems, { itemId: '', quantity: 1, price: 0, description: '' }]);
  };

  const removeQuoteItem = (index: number) => {
    setQuoteItems(quoteItems.filter((_, i) => i !== index));
  };

  const updateQuoteItem = (index: number, field: string, value: any) => {
    const updated = [...quoteItems];
    updated[index] = { ...updated[index], [field]: value };
    if (field === 'itemId') {
      const item = items.find(i => i.id === value);
      if (item) {
        updated[index].price = item.price;
      }
    }
    setQuoteItems(updated);
  };

  const filteredQuotes = quotes.filter(quote =>
    quote.quoteNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    quote.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    quote.salesRep?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'sent': return 'bg-blue-100 text-blue-800';
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'expired': return 'bg-orange-100 text-orange-800';
      case 'converted': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'draft': return <FileText className="w-4 h-4" />;
      case 'sent': return <Send className="w-4 h-4" />;
      case 'accepted': return <CheckCircle className="w-4 h-4" />;
      case 'rejected': return <XCircle className="w-4 h-4" />;
      case 'expired': return <AlertCircle className="w-4 h-4" />;
      case 'converted': return <ArrowRight className="w-4 h-4" />;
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

  const totalQuotes = quotes.length;
  const draftQuotes = quotes.filter(q => q.status === 'draft').length;
  const sentQuotes = quotes.filter(q => q.status === 'sent').length;
  const acceptedQuotes = quotes.filter(q => q.status === 'accepted').length;
  const totalValue = quotes.reduce((sum, q) => sum + q.total, 0);
  const avgQuoteValue = quotes.length > 0 ? totalValue / quotes.length : 0;

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold gradient-text">Quotes</h1>
            <p className="text-muted-foreground mt-1">Create and manage quotes and estimates</p>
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
                  <span className="hidden sm:inline">New Quote</span>
                  <span className="sm:hidden">Quote</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create New Quote</DialogTitle>
                  <DialogDescription>Create a professional quote for your customer</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="customerId">Customer *</Label>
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
                      <Label htmlFor="validUntil">Valid Until *</Label>
                      <Input
                        id="validUntil"
                        type="date"
                        value={formData.validUntil}
                        onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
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

                  <div className="grid grid-cols-4 gap-4">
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
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <Label className="text-base font-medium">Quote Items</Label>
                      <Button type="button" variant="outline" size="sm" onClick={addQuoteItem}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Item
                      </Button>
                    </div>
                    <div className="space-y-3">
                      {quoteItems.map((item, index) => (
                        <div key={index} className="grid grid-cols-12 gap-2 items-end border p-3 rounded-lg">
                          <div className="col-span-4">
                            <Label>Item</Label>
                            <Select value={item.itemId} onValueChange={(value) => updateQuoteItem(index, 'itemId', value)}>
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
                              onChange={(e) => updateQuoteItem(index, 'quantity', parseInt(e.target.value) || 0)}
                            />
                          </div>
                          <div className="col-span-2">
                            <Label>Price (AED)</Label>
                            <Input
                              type="number"
                              step="0.01"
                              value={item.price}
                              onChange={(e) => updateQuoteItem(index, 'price', parseFloat(e.target.value) || 0)}
                            />
                          </div>
                          <div className="col-span-3">
                            <Label>Description</Label>
                            <Input
                              value={item.description}
                              onChange={(e) => updateQuoteItem(index, 'description', e.target.value)}
                              placeholder="Item description"
                            />
                          </div>
                          <div className="col-span-1">
                            <Button type="button" variant="outline" size="sm" onClick={() => removeQuoteItem(index)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="notes">Notes</Label>
                      <Textarea
                        id="notes"
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        rows={3}
                        placeholder="Additional notes for the customer"
                      />
                    </div>
                    <div>
                      <Label htmlFor="terms">Terms & Conditions</Label>
                      <Textarea
                        id="terms"
                        value={formData.terms}
                        onChange={(e) => setFormData({ ...formData, terms: e.target.value })}
                        rows={3}
                        placeholder="Payment terms and conditions"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={resetForm}>
                      Cancel
                    </Button>
                    <Button type="submit">
                      Create Quote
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
                <p className="text-sm font-medium text-muted-foreground">Total Quotes</p>
                <p className="text-2xl font-bold">{totalQuotes}</p>
              </div>
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Draft</p>
                <p className="text-2xl font-bold text-gray-600">{draftQuotes}</p>
              </div>
              <Clock className="h-8 w-8 text-gray-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Sent</p>
                <p className="text-2xl font-bold text-blue-600">{sentQuotes}</p>
              </div>
              <Send className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Accepted</p>
                <p className="text-2xl font-bold text-green-600">{acceptedQuotes}</p>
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
              <img
                src="/new-dirham-symbol-main/svg/UAE_Dirham_Symbol.svg"
                alt="AED"
                className="h-8 w-8 object-contain"
              />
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
            placeholder="Search quotes..."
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
                      <th className="text-left p-4 font-medium">Quote #</th>
                      <th className="text-left p-4 font-medium">Customer</th>
                      <th className="text-left p-4 font-medium">Date</th>
                      <th className="text-left p-4 font-medium">Valid Until</th>
                      <th className="text-left p-4 font-medium">Total</th>
                      <th className="text-left p-4 font-medium">Status</th>
                      <th className="text-left p-4 font-medium">Sales Rep</th>
                      <th className="text-left p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredQuotes.map((quote, index) => (
                      <motion.tr
                        key={quote.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="border-b hover:bg-muted/50"
                      >
                        <td className="p-4">
                          <div className="font-medium">{quote.quoteNumber}</div>
                          {quote.priority && quote.priority !== 'medium' && (
                            <Badge className={getPriorityColor(quote.priority)}>
                              {quote.priority}
                            </Badge>
                          )}
                        </td>
                        <td className="p-4">
                          <div>
                            <div className="font-medium">{quote.customerName}</div>
                            <div className="text-sm text-muted-foreground">{quote.customerEmail}</div>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            <span>{new Date(quote.date).toLocaleDateString()}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-muted-foreground" />
                            <span>{new Date(quote.validUntil).toLocaleDateString()}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-medium">AED {quote.total.toLocaleString()}</div>
                          <div className="text-sm text-muted-foreground">{quote.items.length} items</div>
                        </td>
                        <td className="p-4">
                          <Badge className={getStatusColor(quote.status)}>
                            <div className="flex items-center gap-1">
                              {getStatusIcon(quote.status)}
                              <span>{quote.status}</span>
                            </div>
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="text-sm">{quote.salesRep || 'Unassigned'}</div>
                        </td>
                        <td className="p-4">
                          <div className="flex gap-1 flex-wrap">
                            <Button size="sm" variant="outline" onClick={() => handleView(quote)}>
                              View
                            </Button>
                            {!quote.isReadOnly && (
                              <Button size="sm" variant="secondary" onClick={() => handleEdit(quote)}>
                                Edit
                              </Button>
                            )}
                            <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(quote)}>
                              <Download className="w-4 h-4 mr-1" />
                              PDF
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleShare(quote)}>
                              Share
                            </Button>
                            {quote.status === 'draft' && (
                              <Button size="sm" variant="default" onClick={() => handleSendQuote(quote)}>
                                Send
                              </Button>
                            )}
                            {quote.status === 'sent' && (
                              <>
                                <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleAcceptQuote(quote)}>
                                  Accept
                                </Button>
                                <Button size="sm" variant="destructive" onClick={() => handleRejectQuote(quote)}>
                                  Reject
                                </Button>
                              </>
                            )}
                            {quote.status === 'accepted' && (
                              <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={() => handleConvertToSalesOrder(quote)}>
                                Convert to Sales Order
                              </Button>
                            )}
                            <Button size="sm" variant="destructive" onClick={() => handleDelete(quote)}>
                              Delete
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
              {filteredQuotes.map((quote, index) => (
                <motion.div
                  key={quote.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">{quote.quoteNumber}</CardTitle>
                          <CardDescription>{quote.customerName}</CardDescription>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Badge className={getStatusColor(quote.status)}>
                            <div className="flex items-center gap-1">
                              {getStatusIcon(quote.status)}
                              <span>{quote.status}</span>
                            </div>
                          </Badge>
                          {quote.priority && quote.priority !== 'medium' && (
                            <Badge className={getPriorityColor(quote.priority)}>
                              {quote.priority}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">{new Date(quote.date).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">Valid: {new Date(quote.validUntil).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">{quote.salesRep || 'Unassigned'}</span>
                        </div>
                        <div className="pt-3 border-t">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">Total</span>
                            <span className="font-bold text-lg">AED {quote.total.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between items-center mt-1">
                            <span className="text-sm text-muted-foreground">Items</span>
                            <span className="text-sm">{quote.items.length}</span>
                          </div>
                        </div>
                        {quote.tags && quote.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {quote.tags.map((tag, tagIndex) => (
                              <Badge key={tagIndex} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                        <div className="flex gap-1 pt-3">
                          <Button size="sm" variant="outline" className="flex-1" onClick={() => handleView(quote)}>
                            View
                          </Button>
                          {!quote.isReadOnly && (
                            <Button size="sm" variant="secondary" className="flex-1" onClick={() => handleEdit(quote)}>
                              Edit
                            </Button>
                          )}
                          <div className="flex gap-1 flex-wrap">
                            <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(quote)}>
                              <Download className="w-4 h-4 mr-1" />
                              PDF
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleShare(quote)}>
                              Share
                            </Button>
                            {quote.status === 'draft' && (
                              <Button size="sm" variant="default" onClick={() => handleSendQuote(quote)}>
                                Send
                              </Button>
                            )}
                            {quote.status === 'sent' && (
                              <>
                                <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleAcceptQuote(quote)}>
                                  Accept
                                </Button>
                                <Button size="sm" variant="destructive" onClick={() => handleRejectQuote(quote)}>
                                  Reject
                                </Button>
                              </>
                            )}
                            {quote.status === 'accepted' && (
                              <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={() => handleConvertToSalesOrder(quote)}>
                                Convert
                              </Button>
                            )}
                            <Button size="sm" variant="destructive" onClick={() => handleDelete(quote)}>
                              Delete
                            </Button>
                          </div>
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
            <DialogTitle>Edit Quote</DialogTitle>
            <DialogDescription>Update quote information and items</DialogDescription>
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
                <Label htmlFor="edit-validUntil">Valid Until *</Label>
                <Input
                  id="edit-validUntil"
                  type="date"
                  value={formData.validUntil}
                  onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
                  required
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
            </div>

            <div>
              <div className="flex justify-between items-center mb-4">
                <Label className="text-base font-medium">Quote Items</Label>
                <Button type="button" variant="outline" size="sm" onClick={addQuoteItem}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Item
                </Button>
              </div>
              <div className="space-y-3">
                {quoteItems.map((item, index) => (
                  <div key={index} className="grid grid-cols-12 gap-2 items-end border p-3 rounded-lg">
                    <div className="col-span-4">
                      <Label>Item</Label>
                      <Select value={item.itemId} onValueChange={(value) => updateQuoteItem(index, 'itemId', value)}>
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
                        onChange={(e) => updateQuoteItem(index, 'quantity', parseInt(e.target.value) || 0)}
                      />
                    </div>
                    <div className="col-span-2">
                      <Label>Price (AED)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={item.price}
                        onChange={(e) => updateQuoteItem(index, 'price', parseFloat(e.target.value) || 0)}
                      />
                    </div>
                    <div className="col-span-3">
                      <Label>Description</Label>
                      <Input
                        value={item.description}
                        onChange={(e) => updateQuoteItem(index, 'description', e.target.value)}
                        placeholder="Item description"
                      />
                    </div>
                    <div className="col-span-1">
                      <Button type="button" variant="outline" size="sm" onClick={() => removeQuoteItem(index)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-notes">Notes</Label>
                <Textarea
                  id="edit-notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                  placeholder="Additional notes for the customer"
                />
              </div>
              <div>
                <Label htmlFor="edit-terms">Terms & Conditions</Label>
                <Textarea
                  id="edit-terms"
                  value={formData.terms}
                  onChange={(e) => setFormData({ ...formData, terms: e.target.value })}
                  rows={3}
                  placeholder="Payment terms and conditions"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
              <Button type="submit">
                Update Quote
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Quote Details</DialogTitle>
          </DialogHeader>
          {selectedQuote && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold">{selectedQuote.quoteNumber}</h3>
                  <p className="text-muted-foreground">{selectedQuote.customerName}</p>
                </div>
                <div className="flex gap-2">
                  <Badge className={getStatusColor(selectedQuote.status)}>
                    <div className="flex items-center gap-1">
                      {getStatusIcon(selectedQuote.status)}
                      <span>{selectedQuote.status}</span>
                    </div>
                  </Badge>
                  {selectedQuote.priority && selectedQuote.priority !== 'medium' && (
                    <Badge className={getPriorityColor(selectedQuote.priority)}>
                      {selectedQuote.priority}
                    </Badge>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Quote Date</Label>
                  <p className="mt-1">{new Date(selectedQuote.date).toLocaleDateString()}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Valid Until</Label>
                  <p className="mt-1">{new Date(selectedQuote.validUntil).toLocaleDateString()}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Sales Rep</Label>
                  <p className="mt-1">{selectedQuote.salesRep || 'Unassigned'}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Items</Label>
                  <p className="mt-1">{selectedQuote.items.length} items</p>
                </div>
              </div>

              {/* Reference Information */}
              {selectedQuote.convertedToSalesOrderNumber && (
                <div className="bg-muted/50 p-4 rounded-lg">
                  <Label className="text-sm font-medium text-muted-foreground mb-2 block">Conversion Status</Label>
                  <div className="flex items-center gap-2">
                    <ArrowRight className="w-4 h-4 text-purple-600" />
                    <span className="text-sm">Converted to Sales Order: <strong>{selectedQuote.convertedToSalesOrderNumber}</strong></span>
                    {selectedQuote.convertedDate && (
                      <span className="text-sm text-muted-foreground">(on {new Date(selectedQuote.convertedDate).toLocaleDateString()})</span>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Customer Email</Label>
                  <p className="mt-1 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    {selectedQuote.customerEmail || 'N/A'}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Customer Phone</Label>
                  <p className="mt-1 flex items-center gap-2">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    {selectedQuote.customerPhone || 'N/A'}
                  </p>
                </div>
              </div>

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
                      {selectedQuote.items.map((item, index) => (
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
                  {selectedQuote.notes && (
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Notes</Label>
                      <p className="mt-1 text-sm">{selectedQuote.notes}</p>
                    </div>
                  )}
                  {selectedQuote.terms && (
                    <div className="mt-4">
                      <Label className="text-sm font-medium text-muted-foreground">Terms & Conditions</Label>
                      <p className="mt-1 text-sm">{selectedQuote.terms}</p>
                    </div>
                  )}
                </div>
                <div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span>AED {selectedQuote.subtotal.toLocaleString()}</span>
                    </div>
                    {selectedQuote.discount && selectedQuote.discount > 0 && (
                      <div className="flex justify-between text-red-600">
                        <span>Discount ({selectedQuote.discount}%):</span>
                        <span>-AED {(selectedQuote.subtotal * selectedQuote.discount / 100).toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Tax ({selectedQuote.taxRate}%):</span>
                      <span>AED {selectedQuote.tax.toLocaleString()}</span>
                    </div>
                    {selectedQuote.shippingCost && selectedQuote.shippingCost > 0 && (
                      <div className="flex justify-between">
                        <span>Shipping:</span>
                        <span>AED {selectedQuote.shippingCost.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-lg font-bold border-t pt-2">
                      <span>Total:</span>
                      <span>AED {selectedQuote.total.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              {selectedQuote.tags && selectedQuote.tags.length > 0 && (
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Tags</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedQuote.tags.map((tag, index) => (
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
            <DialogTitle>Delete Quote</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{selectedQuote?.quoteNumber}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete Quote
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Quotes;
