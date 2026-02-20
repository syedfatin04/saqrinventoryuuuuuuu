import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Search, Edit, Trash2, Eye, Download, 
  FileText, Calendar, DollarSign, TrendingUp,
  Grid, Table, CheckCircle, Clock, XCircle,
  AlertCircle, Package, Truck, Building,
  User, Mail, Phone, MapPin, ArrowRight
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
import jsPDF from 'jspdf';

interface SalesOrderDetails {
  id: string;
  orderNumber: string;
  soNumber?: string; // Add soNumber for mock data compatibility
  customerId: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  customerAddress?: string;
  orderDate: string;
  expectedDeliveryDate: string;
  actualDeliveryDate?: string;
  warehouseId: string;
  warehouseName?: string;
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
  grandTotal: number;
  total?: number; // Add total for mock data compatibility
  status: 'draft' | 'pending' | 'in_progress' | 'completed' | 'converted_to_invoice' | 'cancelled';
  notes: string;
  salesRep?: string;
  priority?: 'low' | 'medium' | 'high';
  tags?: string[];
  shippingCost?: number;
  discount?: number;
  // Workflow tracking fields
  quoteId?: string;
  quoteNumber?: string;
  convertedToInvoiceId?: string;
  convertedToInvoiceNumber?: string;
  convertedDate?: string;
  isReadOnly?: boolean;
}

const SalesOrders = () => {
  const [orders, setOrders] = useState<SalesOrderDetails[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<SalesOrderDetails | null>(null);
  const [formData, setFormData] = useState({
    customerId: '',
    orderDate: new Date().toISOString().split('T')[0],
    expectedDeliveryDate: '',
    warehouseId: '1',
    notes: '',
    salesRep: '',
    taxRate: 5,
    discount: 0,
    shippingCost: 0,
    priority: 'medium' as 'low' | 'medium' | 'high'
  });
  const [orderItems, setOrderItems] = useState<{ 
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
    const warehouses = [
      { id: '1', name: 'Main Warehouse - Dubai' },
      { id: '2', name: 'Secondary Warehouse - Abu Dhabi' },
      { id: '3', name: 'Logistics Center - Sharjah' }
    ];
    
    const ordersData = (data.salesOrders || []).map((order, index) => {
      // Handle invalid dates by providing fallback
      const orderDate = order.date ? new Date(order.date) : new Date();
      const validOrderDate = isNaN(orderDate.getTime()) ? new Date() : orderDate;
      const expectedDeliveryDate = new Date(validOrderDate);
      expectedDeliveryDate.setDate(expectedDeliveryDate.getDate() + randomBetween(3, 14)); // 3-14 days delivery
      
      return {
        ...order,
        orderNumber: order.soNumber || `SO-${String(index + 1).padStart(3, '0')}`, // Map soNumber to orderNumber
        customerEmail: customersData.find(c => c.id === order.customerId)?.email,
        customerPhone: customersData.find(c => c.id === order.customerId)?.phone,
        customerAddress: `${getRandomAddress()}, ${getRandomCity()}`,
        warehouseName: warehouses.find(w => w.id === order.warehouseId)?.name || 'Main Warehouse',
        orderDate: validOrderDate.toISOString().split('T')[0],
        expectedDeliveryDate: expectedDeliveryDate.toISOString().split('T')[0],
        taxRate: 5,
        salesRep: ['John Smith', 'Sarah Johnson', 'Mike Davis', 'Lisa Wilson'][randomBetween(0, 3)],
        discount: randomBetween(0, 500),
        shippingCost: randomBetween(0, 200),
        priority: ['low', 'medium', 'high'][randomBetween(0, 2)] as 'low' | 'medium' | 'high',
        tags: generateRandomTags(),
        grandTotal: order.total, // Map total to grandTotal
        status: order.status === 'fulfilled' ? 'completed' : 
                order.status === 'pending' ? 'pending' : 
                order.status === 'processing' ? 'in_progress' : 
                order.status || 'pending',
        items: order.items.map(item => ({
          ...item,
          description: `High quality ${item.itemName.toLowerCase()} with warranty`
        }))
      };
    });
    
    setCustomers(customersData);
    setItems(itemsData);
    setOrders(ordersData);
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

  const randomBetween = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = getMockData();
    const customer = customers.find(c => c.id === formData.customerId);
    
    if (!customer) return;

    const subtotal = orderItems.reduce((sum, item) => {
      return sum + (item.quantity * item.price);
    }, 0);
    const discountAmount = subtotal * (formData.discount / 100);
    const afterDiscount = subtotal - discountAmount;
    const tax = afterDiscount * (formData.taxRate / 100);
    const grandTotal = afterDiscount + tax + formData.shippingCost;

    if (selectedOrder && isEditDialogOpen) {
      // Update existing order
      const updatedOrders = orders.map(order => 
        order.id === selectedOrder.id 
          ? { 
              ...order, 
              customerId: formData.customerId,
              customerName: customer.name,
              customerEmail: customer.email,
              customerPhone: customer.phone,
              orderDate: formData.orderDate,
              expectedDeliveryDate: formData.expectedDeliveryDate,
              warehouseId: formData.warehouseId,
              notes: formData.notes,
              salesRep: formData.salesRep,
              taxRate: formData.taxRate,
              discount: formData.discount,
              shippingCost: formData.shippingCost,
              priority: formData.priority,
              items: orderItems.map(item => {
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
              grandTotal,
              total: grandTotal // Update total field for consistency
            }
          : order
      );
      data.salesOrders = updatedOrders;
      updateMockData(data);
      setOrders(updatedOrders);
      toast({
        title: "Sales order updated",
        description: "Sales order has been updated successfully."
      });
    } else {
      // Create new order
      const newOrder: SalesOrderDetails = {
        id: `SO${Date.now()}`,
        orderNumber: `SO-${String(orders.length + 1).padStart(3, '0')}`,
        soNumber: `SO-${String(orders.length + 1).padStart(3, '0')}`, // Add soNumber for consistency
        customerId: formData.customerId,
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: customer.phone,
        customerAddress: `${getRandomAddress()}, ${getRandomCity()}`,
        orderDate: formData.orderDate,
        expectedDeliveryDate: formData.expectedDeliveryDate,
        warehouseId: formData.warehouseId,
        items: orderItems.map(item => {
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
        grandTotal,
        status: 'draft',
        notes: formData.notes,
        salesRep: formData.salesRep,
        discount: formData.discount,
        shippingCost: formData.shippingCost,
        priority: formData.priority,
        tags: generateRandomTags(),
        total: grandTotal // Add total field for consistency with mock data
      };
      data.salesOrders = [...orders, newOrder];
      updateMockData(data);
      setOrders([...orders, newOrder]);
      toast({
        title: "Sales order created",
        description: "New sales order has been created successfully."
      });
    }
    
    resetForm();
  };

  const handleEdit = (order: SalesOrderDetails) => {
    setSelectedOrder(order);
    setFormData({
      customerId: order.customerId,
      orderDate: order.orderDate,
      expectedDeliveryDate: order.expectedDeliveryDate,
      warehouseId: order.warehouseId,
      notes: order.notes,
      salesRep: order.salesRep || '',
      taxRate: order.taxRate,
      discount: order.discount || 0,
      shippingCost: order.shippingCost || 0,
      priority: order.priority || 'medium'
    });
    setOrderItems(order.items.map(item => ({
      itemId: item.itemId,
      quantity: item.quantity,
      price: item.price,
      description: item.description
    })));
    setIsEditDialogOpen(true);
  };

  const handleView = (order: SalesOrderDetails) => {
    setSelectedOrder(order);
    setIsViewDialogOpen(true);
  };

  const handleDelete = (order: SalesOrderDetails) => {
    setSelectedOrder(order);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (!selectedOrder) return;
    
    const data = getMockData();
    const updatedOrders = orders.filter(order => order.id !== selectedOrder.id);
    data.salesOrders = updatedOrders;
    updateMockData(data);
    setOrders(updatedOrders);
    
    toast({
      title: "Sales order deleted",
      description: "Sales order has been deleted successfully."
    });
    
    setIsDeleteDialogOpen(false);
    setSelectedOrder(null);
  };

  const handleStatusChange = (order: SalesOrderDetails, newStatus: string) => {
    const data = getMockData();
    const updatedOrders = orders.map(o => 
      o.id === order.id ? { ...o, status: newStatus as any } : o
    );
    data.salesOrders = updatedOrders;
    updateMockData(data);
    setOrders(updatedOrders);
    
    toast({
      title: "Status updated",
      description: `Order status changed to ${newStatus}.`
    });
  };

  const handleUpdateStatus = (order: SalesOrderDetails) => {
    let newStatus = '';
    switch (order.status) {
      case 'draft':
      case 'pending':
        newStatus = 'in_progress';
        break;
      case 'in_progress':
        newStatus = 'completed';
        break;
      case 'completed':
        toast({
          title: "Already completed",
          description: "This order is already completed and can be converted to invoice.",
          variant: "default"
        });
        return;
      default:
        return;
    }
    
    handleStatusChange(order, newStatus);
  };

  const resetForm = () => {
    setFormData({
      customerId: '',
      orderDate: new Date().toISOString().split('T')[0],
      expectedDeliveryDate: '',
      warehouseId: '',
      notes: '',
      salesRep: '',
      taxRate: 5,
      discount: 0,
      shippingCost: 0,
      priority: 'medium'
    });
    setOrderItems([]);
    setSelectedOrder(null);
    setIsCreateDialogOpen(false);
    setIsEditDialogOpen(false);
  };

  const handleConvertToInvoice = (order: SalesOrderDetails) => {
    if (order.status !== 'completed') {
      toast({
        title: "Order not completed",
        description: "Only completed sales orders can be converted to invoices.",
        variant: "destructive"
      });
      return;
    }

    if (order.convertedToInvoiceId) {
      toast({
        title: "Already converted",
        description: "This sales order has already been converted to an invoice.",
        variant: "destructive"
      });
      return;
    }

    const data = getMockData();
    const invoicesData = data.invoices || [];
    
    // Create new invoice from sales order
    const invoiceDate = new Date().toISOString().split('T')[0];
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30); // 30 days payment terms
    
    const newInvoice = {
      id: `INV${Date.now()}`,
      invoiceNumber: `INV-${String(invoicesData.length + 1).padStart(4, '0')}`,
      customerId: order.customerId,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
      customerAddress: order.customerAddress,
      date: invoiceDate,
      dueDate: dueDate.toISOString().split('T')[0],
      items: order.items.map(item => ({ ...item })),
      subtotal: order.subtotal,
      tax: order.tax,
      taxRate: order.taxRate,
      total: order.grandTotal,
      status: 'sent' as const,
      notes: order.notes,
      salesRep: order.salesRep,
      discount: order.discount,
      shippingCost: order.shippingCost,
      priority: order.priority,
      tags: order.tags,
      paidAmount: 0,
      paymentMethod: undefined,
      // Reference to original sales order and quote
      salesOrderId: order.id,
      salesOrderNumber: order.orderNumber,
      quoteId: order.quoteId,
      quoteNumber: order.quoteNumber
    };
    
    // Update sales order status
    const updatedOrders = orders.map(o => 
      o.id === order.id 
        ? { 
            ...o, 
            status: 'converted_to_invoice' as const,
            convertedToInvoiceId: newInvoice.id,
            convertedToInvoiceNumber: newInvoice.invoiceNumber,
            convertedDate: new Date().toISOString().split('T')[0],
            isReadOnly: true
          } 
        : o
    );
    
    // Save data
    data.invoices = [...invoicesData, newInvoice];
    data.salesOrders = updatedOrders;
    updateMockData(data);
    setOrders(updatedOrders);
    
    toast({
      title: "Sales order converted",
      description: `Sales order ${order.orderNumber} has been converted to invoice ${newInvoice.invoiceNumber}.`
    });
  };

  const handleDownloadPDF = (order: SalesOrderDetails) => {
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
    pdf.text('SALES ORDER', 20, 25);
    
    pdf.setFontSize(headerFontSize);
    pdf.text(`#${order.orderNumber}`, 150, 25);
    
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
    
    // Order details
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Order Details', 20, 90);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Order Number: ${order.orderNumber}`, 20, 100);
    pdf.text(`Order Date: ${new Date(order.orderDate).toLocaleDateString()}`, 20, 105);
    pdf.text(`Expected Delivery: ${order.expectedDeliveryDate ? new Date(order.expectedDeliveryDate).toLocaleDateString() : 'Not set'}`, 20, 110);
    pdf.text(`Status: ${order.status.replace('_', ' ').toUpperCase()}`, 20, 115);
    
    // Customer info
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Customer:', 120, 90);
    
    pdf.setFontSize(normalFontSize);
    pdf.setFont('helvetica', 'normal');
    pdf.text(order.customerName, 120, 100);
    if (order.customerEmail) pdf.text(order.customerEmail, 120, 105);
    if (order.customerPhone) pdf.text(order.customerPhone, 120, 110);
    if (order.customerAddress) {
      const addressLines = pdf.splitTextToSize(order.customerAddress, 70);
      addressLines.forEach((line: string, index: number) => {
        pdf.text(line, 120, 115 + (index * 5));
      });
    }
    
    // Sales Representative and Warehouse
    if (order.salesRep) {
      pdf.text(`Sales Rep: ${order.salesRep}`, 20, 125);
    }
    if (order.warehouseName) {
      pdf.text(`Warehouse: ${order.warehouseName}`, 20, 130);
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
    
    order.items.forEach((item, index) => {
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
    pdf.text(`AED ${order.subtotal.toFixed(2)}`, 165, yPosition + 5);
    
    yPosition += 8;
    pdf.text(`Tax (${order.taxRate}%):`, 140, yPosition + 5);
    pdf.text(`AED ${order.tax.toFixed(2)}`, 165, yPosition + 5);
    
    if (order.shippingCost && order.shippingCost > 0) {
      yPosition += 8;
      pdf.text(`Shipping:`, 140, yPosition + 5);
      pdf.text(`AED ${order.shippingCost.toFixed(2)}`, 165, yPosition + 5);
    }
    
    if (order.discount && order.discount > 0) {
      yPosition += 8;
      pdf.text(`Discount:`, 140, yPosition + 5);
      pdf.text(`-AED ${order.discount.toFixed(2)}`, 165, yPosition + 5);
    }
    
    // Total
    yPosition += 10;
    pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.rect(135, yPosition, 55, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(headerFontSize);
    pdf.setFont('helvetica', 'bold');
    pdf.text('TOTAL:', 140, yPosition + 5);
    pdf.text(`AED ${order.grandTotal.toFixed(2)}`, 165, yPosition + 5);
    
    // Notes
    pdf.setTextColor(0, 0, 0);
    yPosition += 20;
    
    if (order.notes) {
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Notes:', 20, yPosition);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      const noteLines = pdf.splitTextToSize(order.notes, 170);
      noteLines.forEach((line: string, index: number) => {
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
    pdf.save(`SalesOrder_${order.orderNumber}.pdf`);
    
    toast({
      title: "PDF downloaded",
      description: `Sales Order ${order.orderNumber} has been downloaded as PDF.`
    });
  };

  const handleShare = async (order: SalesOrderDetails) => {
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
      pdf.text('SALES ORDER', 20, 25);
      
      pdf.setFontSize(headerFontSize);
      pdf.text(`#${order.orderNumber}`, 150, 25);
      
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
      
      // Order details
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Order Details', 20, 90);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Order Number: ${order.orderNumber}`, 20, 100);
      pdf.text(`Order Date: ${new Date(order.orderDate).toLocaleDateString()}`, 20, 105);
      pdf.text(`Expected Delivery: ${order.expectedDeliveryDate ? new Date(order.expectedDeliveryDate).toLocaleDateString() : 'Not set'}`, 20, 110);
      pdf.text(`Status: ${order.status.replace('_', ' ').toUpperCase()}`, 20, 115);
      
      // Customer info
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Customer:', 120, 90);
      
      pdf.setFontSize(normalFontSize);
      pdf.setFont('helvetica', 'normal');
      pdf.text(order.customerName, 120, 100);
      if (order.customerEmail) pdf.text(order.customerEmail, 120, 105);
      if (order.customerPhone) pdf.text(order.customerPhone, 120, 110);
      if (order.customerAddress) {
        const addressLines = pdf.splitTextToSize(order.customerAddress, 70);
        addressLines.forEach((line: string, index: number) => {
          pdf.text(line, 120, 115 + (index * 5));
        });
      }
      
      // Sales Representative and Warehouse
      if (order.salesRep) {
        pdf.text(`Sales Rep: ${order.salesRep}`, 20, 125);
      }
      if (order.warehouseName) {
        pdf.text(`Warehouse: ${order.warehouseName}`, 20, 130);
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
      
      order.items.forEach((item, index) => {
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
      pdf.text(`AED ${order.subtotal.toFixed(2)}`, 165, yPosition + 5);
      
      yPosition += 8;
      pdf.text(`Tax (${order.taxRate}%):`, 140, yPosition + 5);
      pdf.text(`AED ${order.tax.toFixed(2)}`, 165, yPosition + 5);
      
      if (order.shippingCost && order.shippingCost > 0) {
        yPosition += 8;
        pdf.text(`Shipping:`, 140, yPosition + 5);
        pdf.text(`AED ${order.shippingCost.toFixed(2)}`, 165, yPosition + 5);
      }
      
      if (order.discount && order.discount > 0) {
        yPosition += 8;
        pdf.text(`Discount:`, 140, yPosition + 5);
        pdf.text(`-AED ${order.discount.toFixed(2)}`, 165, yPosition + 5);
      }
      
      // Total
      yPosition += 10;
      pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      pdf.rect(135, yPosition, 55, 8, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(headerFontSize);
      pdf.setFont('helvetica', 'bold');
      pdf.text('TOTAL:', 140, yPosition + 5);
      pdf.text(`AED ${order.grandTotal.toFixed(2)}`, 165, yPosition + 5);
      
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
      const pdfFile = new File([pdfBlob], `SalesOrder_${order.orderNumber}.pdf`, { type: 'application/pdf' });
      
      // Check if Web Share API is available and supports file sharing
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          title: `Sales Order ${order.orderNumber}`,
          text: `Sales Order ${order.orderNumber} for ${order.customerName} - Amount: AED ${order.grandTotal.toLocaleString()}`,
          files: [pdfFile]
        });
        
        toast({
          title: "PDF shared successfully",
          description: `Sales Order ${order.orderNumber} PDF has been shared.`
        });
      } else {
        // Fallback: Download the PDF
        pdf.save(`SalesOrder_${order.orderNumber}.pdf`);
        
        toast({
          title: "PDF downloaded",
          description: `Sales Order ${order.orderNumber} PDF has been downloaded. Share functionality not supported on this device.`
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

  const exportToExcel = () => {
    const csvContent = [
      ['Order Number', 'Customer', 'Order Date', 'Expected Delivery', 'Status', 'Subtotal', 'Tax', 'Total', 'Sales Rep'],
      ...orders.map(order => [
        order.orderNumber,
        order.customerName,
        order.orderDate,
        order.expectedDeliveryDate,
        order.status,
        order.subtotal.toString(),
        order.tax.toString(),
        order.grandTotal.toString(),
        order.salesRep || ''
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales_orders_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Export successful",
      description: "Sales order data has been exported to Excel."
    });
  };

  const addOrderItem = () => {
    setOrderItems([...orderItems, { itemId: '', quantity: 1, price: 0, description: '' }]);
  };

  const removeOrderItem = (index: number) => {
    setOrderItems(orderItems.filter((_, i) => i !== index));
  };

  const updateOrderItem = (index: number, field: string, value: any) => {
    const updated = [...orderItems];
    updated[index] = { ...updated[index], [field]: value };
    if (field === 'itemId') {
      const item = items.find(i => i.id === value);
      if (item) {
        updated[index].price = item.price;
      }
    }
    setOrderItems(updated);
  };

  const filteredOrders = orders.filter(order =>
    (order.orderNumber?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    (order.customerName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    (order.salesRep?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'converted_to_invoice': return 'bg-purple-100 text-purple-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'draft': return <FileText className="w-4 h-4" />;
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'in_progress': return <TrendingUp className="w-4 h-4" />;
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      case 'converted_to_invoice': return <ArrowRight className="w-4 h-4" />;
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

  const totalOrders = orders.length;
  const pendingOrders = orders.filter(o => o.status === 'pending').length;
  const inProgressOrders = orders.filter(o => o.status === 'in_progress').length;
  const completedOrders = orders.filter(o => o.status === 'completed').length;
  const convertedOrders = orders.filter(o => o.status === 'converted_to_invoice').length;
  const totalValue = orders.reduce((sum, o) => sum + (o.grandTotal || 0), 0);

  const warehouses = [
    { id: '1', name: 'Main Warehouse - Dubai' },
    { id: '2', name: 'Secondary Warehouse - Abu Dhabi' },
    { id: '3', name: 'Logistics Center - Sharjah' }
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
            <h1 className="text-3xl font-bold gradient-text">Sales Orders</h1>
            <p className="text-muted-foreground mt-1">Manage customer sales orders and fulfillment</p>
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
                  <span className="hidden sm:inline">New Sales Order</span>
                  <span className="sm:hidden">Sales Order</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create New Sales Order</DialogTitle>
                  <DialogDescription>Create a professional sales order for your customer</DialogDescription>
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
                      <Label htmlFor="orderDate">Order Date *</Label>
                      <Input
                        id="orderDate"
                        type="date"
                        value={formData.orderDate}
                        onChange={(e) => setFormData({ ...formData, orderDate: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="expectedDeliveryDate">Expected Delivery *</Label>
                      <Input
                        id="expectedDeliveryDate"
                        type="date"
                        value={formData.expectedDeliveryDate}
                        onChange={(e) => setFormData({ ...formData, expectedDeliveryDate: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-4">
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
                  </div>

                  <div className="grid grid-cols-2 gap-4">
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
                      <Label className="text-base font-medium">Order Items</Label>
                      <Button type="button" variant="outline" size="sm" onClick={addOrderItem}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Item
                      </Button>
                    </div>
                    <div className="space-y-3">
                      {orderItems.map((item, index) => (
                        <div key={index} className="grid grid-cols-12 gap-2 items-end border p-3 rounded-lg">
                          <div className="col-span-4">
                            <Label>Item</Label>
                            <Select value={item.itemId} onValueChange={(value) => updateOrderItem(index, 'itemId', value)}>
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
                              onChange={(e) => updateOrderItem(index, 'quantity', parseInt(e.target.value) || 0)}
                            />
                          </div>
                          <div className="col-span-2">
                            <Label>Price (AED)</Label>
                            <Input
                              type="number"
                              step="0.01"
                              value={item.price}
                              onChange={(e) => updateOrderItem(index, 'price', parseFloat(e.target.value) || 0)}
                            />
                          </div>
                          <div className="col-span-3">
                            <Label>Description</Label>
                            <Input
                              value={item.description}
                              onChange={(e) => updateOrderItem(index, 'description', e.target.value)}
                              placeholder="Item description"
                            />
                          </div>
                          <div className="col-span-1">
                            <Button type="button" variant="outline" size="sm" onClick={() => removeOrderItem(index)}>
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
                      placeholder="Additional notes for this order"
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={resetForm}>
                      Cancel
                    </Button>
                    <Button type="submit">
                      Create Order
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
                <p className="text-sm font-medium text-muted-foreground">Total Orders</p>
                <p className="text-2xl font-bold">{totalOrders}</p>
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
                <p className="text-2xl font-bold text-gray-600">{orders.filter(o => o.status === 'draft').length}</p>
              </div>
              <FileText className="h-8 w-8 text-gray-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{pendingOrders}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold text-blue-600">{inProgressOrders}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-green-600">{completedOrders}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Converted</p>
                <p className="text-2xl font-bold text-purple-600">{convertedOrders}</p>
              </div>
              <ArrowRight className="h-8 w-8 text-purple-600" />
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
            placeholder="Search sales orders..."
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
                      <th className="text-left p-4 font-medium">Order #</th>
                      <th className="text-left p-4 font-medium">Customer</th>
                      <th className="text-left p-4 font-medium">Order Date</th>
                      <th className="text-left p-4 font-medium">Expected Delivery</th>
                      <th className="text-left p-4 font-medium">Total</th>
                      <th className="text-left p-4 font-medium">Status</th>
                      <th className="text-left p-4 font-medium">Sales Rep</th>
                      <th className="text-left p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((order, index) => (
                      <motion.tr
                        key={order.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="border-b hover:bg-muted/50"
                      >
                        <td className="p-4">
                          <div className="font-medium">{order.orderNumber}</div>
                          {order.priority && order.priority !== 'medium' && (
                            <Badge className={getPriorityColor(order.priority)}>
                              {order.priority}
                            </Badge>
                          )}
                        </td>
                        <td className="p-4">
                          <div>
                            <div className="font-medium">{order.customerName}</div>
                            <div className="text-sm text-muted-foreground">{order.customerEmail}</div>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            <span>{new Date(order.orderDate).toLocaleDateString()}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-muted-foreground" />
                            <span>{order.expectedDeliveryDate ? new Date(order.expectedDeliveryDate).toLocaleDateString() : 'Not set'}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-medium">AED {(order.grandTotal || 0).toLocaleString()}</div>
                          <div className="text-sm text-muted-foreground">{order.items?.length || 0} items</div>
                        </td>
                        <td className="p-4">
                          <Badge className={getStatusColor(order.status)}>
                            <div className="flex items-center gap-1">
                              {getStatusIcon(order.status)}
                              <span>{order.status.replace('_', ' ')}</span>
                            </div>
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="text-sm">{order.salesRep || 'Unassigned'}</div>
                        </td>
                        <td className="p-4">
                          <div className="flex gap-1 flex-wrap">
                            <Button size="sm" variant="outline" onClick={() => handleView(order)}>
                              View
                            </Button>
                            {!order.isReadOnly && (
                              <Button size="sm" variant="secondary" onClick={() => handleEdit(order)}>
                                Edit
                              </Button>
                            )}
                            <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(order)}>
                              <Download className="w-4 h-4 mr-1" />
                              PDF
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleShare(order)}>
                              Share
                            </Button>
                            {!order.isReadOnly && order.status !== 'completed' && (
                              <Button size="sm" className="bg-orange-600 hover:bg-orange-700" onClick={() => handleUpdateStatus(order)}>
                                Update Status
                              </Button>
                            )}
                            {order.status === 'completed' && !order.convertedToInvoiceId && (
                              <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={() => handleConvertToInvoice(order)}>
                                Convert to Invoice
                              </Button>
                            )}
                            <Button size="sm" variant="destructive" onClick={() => handleDelete(order)}>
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
              {filteredOrders.map((order, index) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">{order.orderNumber}</CardTitle>
                          <CardDescription>{order.customerName}</CardDescription>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Badge className={getStatusColor(order.status)}>
                            <div className="flex items-center gap-1">
                              {getStatusIcon(order.status)}
                              <span>{order.status.replace('_', ' ')}</span>
                            </div>
                          </Badge>
                          {order.priority && order.priority !== 'medium' && (
                            <Badge className={getPriorityColor(order.priority)}>
                              {order.priority}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">{new Date(order.orderDate).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">Delivery: {order.expectedDeliveryDate ? new Date(order.expectedDeliveryDate).toLocaleDateString() : 'Not set'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">{order.salesRep || 'Unassigned'}</span>
                        </div>
                        <div className="pt-3 border-t">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">Total</span>
                            <span className="font-bold text-lg">AED {(order.grandTotal || 0).toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between items-center mt-1">
                            <span className="text-sm text-muted-foreground">Items</span>
                            <span className="text-sm">{order.items?.length || 0} items</span>
                          </div>
                        </div>
                        {order.tags && order.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {order.tags.map((tag, tagIndex) => (
                              <Badge key={tagIndex} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                        <div className="flex gap-1 pt-3">
                          <Button size="sm" variant="outline" className="flex-1" onClick={() => handleView(order)}>
                            View
                          </Button>
                          {!order.isReadOnly && (
                            <Button size="sm" variant="secondary" className="flex-1" onClick={() => handleEdit(order)}>
                              Edit
                            </Button>
                          )}
                          <div className="flex gap-1 flex-wrap">
                            <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(order)}>
                              <Download className="w-4 h-4 mr-1" />
                              PDF
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleShare(order)}>
                              Share
                            </Button>
                            {!order.isReadOnly && order.status !== 'completed' && (
                              <Button size="sm" className="bg-orange-600 hover:bg-orange-700" onClick={() => handleUpdateStatus(order)}>
                                Update Status
                              </Button>
                            )}
                            {order.status === 'completed' && !order.convertedToInvoiceId && (
                              <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={() => handleConvertToInvoice(order)}>
                                Convert
                              </Button>
                            )}
                            <Button size="sm" variant="destructive" onClick={() => handleDelete(order)}>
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
            <DialogTitle>Edit Sales Order</DialogTitle>
            <DialogDescription>Update sales order information and items</DialogDescription>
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
                <Label htmlFor="edit-orderDate">Order Date *</Label>
                <Input
                  id="edit-orderDate"
                  type="date"
                  value={formData.orderDate}
                  onChange={(e) => setFormData({ ...formData, orderDate: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-expectedDeliveryDate">Expected Delivery *</Label>
                <Input
                  id="edit-expectedDeliveryDate"
                  type="date"
                  value={formData.expectedDeliveryDate}
                  onChange={(e) => setFormData({ ...formData, expectedDeliveryDate: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div>
                <Label htmlFor="edit-warehouseId">Warehouse *</Label>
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
            </div>

            <div className="grid grid-cols-2 gap-4">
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
                <Label className="text-base font-medium">Order Items</Label>
                <Button type="button" variant="outline" size="sm" onClick={addOrderItem}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Item
                </Button>
              </div>
              <div className="space-y-3">
                {orderItems.map((item, index) => (
                  <div key={index} className="grid grid-cols-12 gap-2 items-end border p-3 rounded-lg">
                    <div className="col-span-4">
                      <Label>Item</Label>
                      <Select value={item.itemId} onValueChange={(value) => updateOrderItem(index, 'itemId', value)}>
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
                        onChange={(e) => updateOrderItem(index, 'quantity', parseInt(e.target.value) || 0)}
                      />
                    </div>
                    <div className="col-span-2">
                      <Label>Price (AED)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={item.price}
                        onChange={(e) => updateOrderItem(index, 'price', parseFloat(e.target.value) || 0)}
                      />
                    </div>
                    <div className="col-span-3">
                      <Label>Description</Label>
                      <Input
                        value={item.description}
                        onChange={(e) => updateOrderItem(index, 'description', e.target.value)}
                        placeholder="Item description"
                      />
                    </div>
                    <div className="col-span-1">
                      <Button type="button" variant="outline" size="sm" onClick={() => removeOrderItem(index)}>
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
                placeholder="Additional notes for this order"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
              <Button type="submit">
                Update Order
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Sales Order Details</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold">{selectedOrder.orderNumber}</h3>
                  <p className="text-muted-foreground">{selectedOrder.customerName}</p>
                </div>
                <div className="flex gap-2">
                  <Badge className={getStatusColor(selectedOrder.status)}>
                    <div className="flex items-center gap-1">
                      {getStatusIcon(selectedOrder.status)}
                      <span>{selectedOrder.status.replace('_', ' ')}</span>
                    </div>
                  </Badge>
                  {selectedOrder.priority && selectedOrder.priority !== 'medium' && (
                    <Badge className={getPriorityColor(selectedOrder.priority)}>
                      {selectedOrder.priority}
                    </Badge>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Order Date</Label>
                  <p className="mt-1">{new Date(selectedOrder.orderDate).toLocaleDateString()}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Expected Delivery</Label>
                  <p className="mt-1">{new Date(selectedOrder.expectedDeliveryDate).toLocaleDateString()}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Warehouse</Label>
                  <p className="mt-1">{selectedOrder.warehouseName || 'Main Warehouse'}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Sales Rep</Label>
                  <p className="mt-1">{selectedOrder.salesRep || 'Unassigned'}</p>
                </div>
              </div>

              {/* Reference Information */}
              {(selectedOrder.quoteNumber || selectedOrder.convertedToInvoiceNumber) && (
                <div className="bg-muted/50 p-4 rounded-lg">
                  <Label className="text-sm font-medium text-muted-foreground mb-2 block">References</Label>
                  <div className="flex flex-wrap gap-4">
                    {selectedOrder.quoteNumber && (
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-blue-600" />
                        <span className="text-sm">Quote: <strong>{selectedOrder.quoteNumber}</strong></span>
                      </div>
                    )}
                    {selectedOrder.convertedToInvoiceNumber && (
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-green-600" />
                        <span className="text-sm">Invoice: <strong>{selectedOrder.convertedToInvoiceNumber}</strong></span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Customer Email</Label>
                  <p className="mt-1 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    {selectedOrder.customerEmail || 'N/A'}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Customer Phone</Label>
                  <p className="mt-1 flex items-center gap-2">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    {selectedOrder.customerPhone || 'N/A'}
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
                      {selectedOrder.items.map((item, index) => (
                        <tr key={index} className="border-t">
                          <td className="p-3">{item.itemName}</td>
                          <td className="p-3 text-sm text-muted-foreground">{item.description || '-'}</td>
                          <td className="p-3 text-right">{item.quantity}</td>
                          <td className="p-3 text-right">AED {(item.price || 0).toLocaleString()}</td>
                          <td className="p-3 text-right">AED {(item.total || 0).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div>
                  {selectedOrder.notes && (
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Notes</Label>
                      <p className="mt-1 text-sm">{selectedOrder.notes}</p>
                    </div>
                  )}
                </div>
                <div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span>AED {(selectedOrder.subtotal || 0).toLocaleString()}</span>
                    </div>
                    {selectedOrder.discount && selectedOrder.discount > 0 && (
                      <div className="flex justify-between text-red-600">
                        <span>Discount ({selectedOrder.discount}%):</span>
                        <span>-AED {((selectedOrder.subtotal || 0) * selectedOrder.discount / 100).toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Tax ({selectedOrder.taxRate}%):</span>
                      <span>AED {(selectedOrder.tax || 0).toLocaleString()}</span>
                    </div>
                    {selectedOrder.shippingCost && selectedOrder.shippingCost > 0 && (
                      <div className="flex justify-between">
                        <span>Shipping:</span>
                        <span>AED {selectedOrder.shippingCost.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-lg font-bold border-t pt-2">
                      <span>Total:</span>
                      <span>AED {(selectedOrder.grandTotal || 0).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              {selectedOrder.tags && selectedOrder.tags.length > 0 && (
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Tags</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedOrder.tags.map((tag, index) => (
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
            <DialogTitle>Delete Sales Order</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{selectedOrder?.orderNumber}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete Order
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SalesOrders;
