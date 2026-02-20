import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  DollarSign,
  FileText,
  TrendingUp,
  Package,
  Wallet,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Users,
  ShoppingCart,
  Building2,
  AlertTriangle,
  Activity,
  Target,
  Zap,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getMockData, resetToEnhancedData, Item } from '@/lib/mockData';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';

const COLORS = ['#0b5cff', '#00bfa6', '#f5a623', '#ef4444', '#8b5cf6'];

const Dashboard = () => {
  const navigate = useNavigate();
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AE', {
      style: 'currency',
      currency: 'AED',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };
  const [stats, setStats] = useState({
    totalRevenue: 0,
    outstandingInvoices: 0,
    topSellingProduct: '',
    stockValue: 0,
    cashBalance: 0,
    itemsNeedingReorder: 0,
    totalCustomers: 0,
    totalVendors: 0,
    totalItems: 0,
    recentActivity: [] as any[],
    lowStockItems: [] as Item[],
    topCustomers: [] as any[],
  });

  const [chartData, setChartData] = useState({
    monthlySales: [] as any[],
    expenseCategories: [] as any[],
    cashFlow: [] as any[],
    profitLoss: [] as any[],
    salesByCategory: [] as any[],
    customerGrowth: [] as any[],
    inventoryTurnover: [] as any[],
    vendorPerformance: [] as any[],
    paymentStatus: [] as any[],
  });

  useEffect(() => {
    // Auto-trigger enhanced data load on component mount
    resetToEnhancedData();
    
    const data = getMockData();
    
    // Calculate stats with proper null checks
    const totalRevenue = (data.invoices || [])
      .filter((inv: any) => inv.status === 'paid')
      .reduce((sum: number, inv: any) => sum + inv.total, 0);

    const outstandingInvoices = (data.invoices || [])
      .filter((inv: any) => inv.status !== 'paid')
      .reduce((sum: number, inv: any) => sum + inv.total, 0);

    const stockValue = (data.items || []).reduce(
      (sum: number, item: Item) => sum + item.stock * item.cost,
      0
    );

    const cashBalance = (data.bankAccounts || []).reduce(
      (sum: number, acc: any) => sum + acc.balance,
      0
    );

    const itemsNeedingReorder = (data.items || []).filter(
      (item: Item) => item.stock < item.reorderPoint
    ).length;

    const lowStockItems = (data.items || []).filter(
      (item: Item) => item.stock < item.reorderPoint
    );

    // Find top selling product
    const itemSales: { [key: string]: number } = {};
    (data.invoices || []).forEach((inv: any) => {
      inv.items.forEach((item: any) => {
        itemSales[item.itemName] = (itemSales[item.itemName] || 0) + item.quantity;
      });
    });
    const topSellingProduct = Object.entries(itemSales).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

    // Calculate customer stats
    const totalCustomers = data.customers?.length || 0;
    const totalVendors = data.vendors?.length || 0;
    const totalItems = data.items?.length || 0;

    // Top customers by revenue
    const customerRevenue: { [key: string]: number } = {};
    (data.invoices || []).forEach((inv: any) => {
      if (inv.status === 'paid') {
        customerRevenue[inv.customerName] = (customerRevenue[inv.customerName] || 0) + inv.total;
      }
    });
    const topCustomers = Object.entries(customerRevenue)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, revenue]) => ({ name, revenue }));

    // Recent activity (simulated)
    const recentActivity = [
      { type: 'invoice', message: 'New invoice INV-001 created', time: '2 hours ago', icon: FileText },
      { type: 'customer', message: 'New customer Acme Corporation added', time: '4 hours ago', icon: Users },
      { type: 'stock', message: 'Low stock alert for Wireless Mouse', time: '6 hours ago', icon: AlertTriangle },
      { type: 'payment', message: 'Payment received for INV-001', time: '1 day ago', icon: DollarSign },
      { type: 'vendor', message: 'New vendor Office Supplies Co added', time: '2 days ago', icon: Building2 },
    ];

    setStats({
      totalRevenue,
      outstandingInvoices,
      topSellingProduct,
      stockValue,
      cashBalance,
      itemsNeedingReorder,
      totalCustomers,
      totalVendors,
      totalItems,
      recentActivity,
      lowStockItems,
      topCustomers,
    });

    // Prepare chart data
    const monthlySales = [
      { month: 'Jan', sales: 53817.5 },
      { month: 'Feb', sales: 0 },
      { month: 'Mar', sales: 0 },
      { month: 'Apr', sales: 0 },
      { month: 'May', sales: 0 },
      { month: 'Jun', sales: 0 },
    ];

    const expenseCategories = [
      { name: 'Inventory', value: 26970 },
      { name: 'Office Supplies', value: 800 },
      { name: 'Utilities', value: 1200 },
      { name: 'Salaries', value: 15000 },
      { name: 'Other', value: 2000 },
    ];

    const cashFlow = [
      { month: 'Jan', income: 53817.5, expenses: 30667 },
      { month: 'Feb', income: 0, expenses: 0 },
      { month: 'Mar', income: 0, expenses: 0 },
      { month: 'Apr', income: 0, expenses: 0 },
      { month: 'May', income: 0, expenses: 0 },
      { month: 'Jun', income: 0, expenses: 0 },
    ];

    // Profit & Loss data for the dashboard
    const profitLoss = [
      { month: 'Jan', revenue: 1245000, expenses: 847000, profit: 398000 },
      { month: 'Feb', revenue: 1180000, expenses: 812000, profit: 368000 },
      { month: 'Mar', revenue: 1350000, expenses: 895000, profit: 455000 },
      { month: 'Apr', revenue: 1420000, expenses: 923000, profit: 497000 },
      { month: 'May', revenue: 1380000, expenses: 908000, profit: 472000 },
      { month: 'Jun', revenue: 1510000, expenses: 967000, profit: 543000 },
    ];

    // Sales by Category - Essential for understanding product performance
    const salesByCategory = [
      { category: 'Electronics', sales: 1850000, growth: '+12.5%' },
      { category: 'Furniture', sales: 1230000, growth: '+8.3%' },
      { category: 'Office Supplies', sales: 890000, growth: '+15.2%' },
      { category: 'Software', sales: 670000, growth: '+22.1%' },
      { category: 'Services', sales: 450000, growth: '+5.8%' },
    ];

    // Customer Growth Trend - Essential for business health
    const customerGrowth = [
      { month: 'Jan', newCustomers: 12, totalCustomers: 145, churnRate: '2.1%' },
      { month: 'Feb', newCustomers: 18, totalCustomers: 161, churnRate: '1.8%' },
      { month: 'Mar', newCustomers: 25, totalCustomers: 182, churnRate: '1.5%' },
      { month: 'Apr', newCustomers: 22, totalCustomers: 198, churnRate: '2.3%' },
      { month: 'May', newCustomers: 28, totalCustomers: 220, churnRate: '1.9%' },
      { month: 'Jun', newCustomers: 32, totalCustomers: 248, churnRate: '1.6%' },
    ];

    // Inventory Turnover - Essential for stock management
    const inventoryTurnover = [
      { category: 'Electronics', turnoverRate: 4.2, daysInStock: 87, value: 2850000 },
      { category: 'Furniture', turnoverRate: 2.8, daysInStock: 130, value: 1820000 },
      { category: 'Office Supplies', turnoverRate: 6.1, daysInStock: 60, value: 540000 },
      { category: 'Software', turnoverRate: 8.5, daysInStock: 43, value: 320000 },
      { category: 'Services', turnoverRate: 12.3, daysInStock: 30, value: 180000 },
    ];

    // Vendor Performance - Essential for supply chain management
    const vendorPerformance = [
      { vendor: 'Tech Supplies Inc', onTimeDelivery: '95%', quality: '98%', totalOrders: 145, avgOrderValue: 45000 },
      { vendor: 'Office Furniture Co', onTimeDelivery: '88%', quality: '92%', totalOrders: 89, avgOrderValue: 78000 },
      { vendor: 'Digital Components Ltd', onTimeDelivery: '92%', quality: '95%', totalOrders: 234, avgOrderValue: 32000 },
      { vendor: 'Software Solutions', onTimeDelivery: '98%', quality: '99%', totalOrders: 56, avgOrderValue: 125000 },
      { vendor: 'Packaging Supplies', onTimeDelivery: '85%', quality: '89%', totalOrders: 178, avgOrderValue: 15000 },
    ];

    // Payment Status Analysis - Essential for cash flow management
    const paymentStatus = [
      { status: 'Paid On Time', count: 156, value: 3850000, percentage: 78.4 },
      { status: 'Paid Late', count: 28, value: 680000, percentage: 14.1 },
      { status: 'Overdue', count: 15, value: 420000, percentage: 7.5 },
    ];

    setChartData({ 
      monthlySales, 
      expenseCategories, 
      cashFlow, 
      profitLoss,
      salesByCategory,
      customerGrowth,
      inventoryTurnover,
      vendorPerformance,
      paymentStatus,
    });
  }, []);

  const handleResetToEnhancedData = () => {
    resetToEnhancedData();
    window.location.reload(); // Reload to refresh the data
  };

  const kpiCards = [
    {
      title: 'Total Revenue',
      value: `AED ${stats.totalRevenue.toLocaleString()}`,
      icon: 'dirham',
      trend: '+12.5%',
      trendUp: true,
      color: 'from-green-500 to-emerald-600',
      bgColor: 'bg-gradient-to-br from-green-50 to-emerald-50',
      onClick: () => navigate('/sales/invoices'),
    },
    {
      title: 'Outstanding Invoices',
      value: `AED ${stats.outstandingInvoices.toLocaleString()}`,
      icon: FileText,
      trend: '+4.3%',
      trendUp: false,
      color: 'from-orange-500 to-amber-600',
      bgColor: 'bg-gradient-to-br from-orange-50 to-amber-50',
      onClick: () => navigate('/sales/invoices'),
    },
    {
      title: 'Total Customers',
      value: stats.totalCustomers.toString(),
      icon: Users,
      trend: '+8.2%',
      trendUp: true,
      color: 'from-blue-500 to-cyan-600',
      bgColor: 'bg-gradient-to-br from-blue-50 to-cyan-50',
      onClick: () => navigate('/sales/customers'),
    },
    {
      title: 'Stock Value',
      value: `AED ${stats.stockValue.toLocaleString()}`,
      icon: Package,
      badge: stats.itemsNeedingReorder > 0 ? `${stats.itemsNeedingReorder} items need reorder` : undefined,
      color: 'from-purple-500 to-violet-600',
      bgColor: 'bg-gradient-to-br from-purple-50 to-violet-50',
      onClick: () => navigate('/inventory/items'),
    },
    {
      title: 'Cash Balance',
      value: `AED ${stats.cashBalance.toLocaleString()}`,
      icon: Wallet,
      trend: '+8.2%',
      trendUp: true,
      color: 'from-indigo-500 to-blue-600',
      bgColor: 'bg-gradient-to-br from-indigo-50 to-blue-50',
      onClick: () => navigate('/reports/cash-flow'),
    },
    {
      title: 'Total Vendors',
      value: stats.totalVendors.toString(),
      icon: Building2,
      trend: '+2.1%',
      trendUp: true,
      color: 'from-pink-500 to-rose-600',
      bgColor: 'bg-gradient-to-br from-pink-50 to-rose-50',
      onClick: () => navigate('/purchases/vendors'),
    },
    {
      title: 'Total Items',
      value: stats.totalItems.toString(),
      icon: ShoppingCart,
      trend: '+5.7%',
      trendUp: true,
      color: 'from-teal-500 to-green-600',
      bgColor: 'bg-gradient-to-br from-teal-50 to-green-50',
      onClick: () => navigate('/inventory/items'),
    },
    {
      title: 'Top Product',
      value: stats.topSellingProduct,
      icon: Target,
      subtitle: 'Best seller',
      color: 'from-yellow-500 to-orange-600',
      bgColor: 'bg-gradient-to-br from-yellow-50 to-orange-50',
      onClick: () => navigate('/inventory/items'),
    },
  ];

  const quickActions = [
    { label: 'New Invoice', icon: FileText, onClick: () => navigate('/sales/invoices') },
    { label: 'New Bill', icon: FileText, onClick: () => navigate('/purchases/bills') },
    { label: 'Add Item', icon: Package, onClick: () => navigate('/inventory/items') },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold gradient-text">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome back! Here's your business overview.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
          <Button
            variant="outline"
            onClick={handleResetToEnhancedData}
            className="text-sm w-full sm:w-auto justify-center"
            size="sm"
          >
            Load Enhanced Data
          </Button>
          <div className="grid grid-cols-1 sm:flex gap-2 sm:gap-3 w-full sm:w-auto">
            {quickActions.map((action, i) => (
              <motion.div
                key={action.label}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className="w-full sm:w-auto"
              >
                <Button onClick={action.onClick} className="gap-2 w-full sm:w-auto justify-center" size="sm">
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">{action.label}</span>
                  <span className="sm:hidden">{action.label.replace('New ', '').replace('Add ', '')}</span>
                </Button>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: i * 0.05, type: "spring", stiffness: 100 }}
              whileHover={{ y: -8, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Card 
                className={`cursor-pointer hover:shadow-2xl transition-all duration-300 overflow-hidden border-0 ${card.bgColor} group`}
                onClick={card.onClick}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                      {card.title}
                    </CardTitle>
                    <motion.div 
                      className={`p-3 rounded-xl bg-gradient-to-br ${card.color} shadow-lg group-hover:shadow-xl transition-all duration-300`}
                      whileHover={{ rotate: 5, scale: 1.1 }}
                    >
                      {card.icon === 'dirham' ? (
                        <img
                          src="/new-dirham-symbol-main/svg/UAE_Dirham_Symbol.svg"
                          alt="AED"
                          className="w-5 h-5 object-contain"
                        />
                      ) : (
                        <Icon className="w-5 h-5 text-white" />
                      )}
                    </motion.div>
                  </div>
                </CardHeader>
                <CardContent>
                  <motion.div 
                    className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent"
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: i * 0.05 + 0.2 }}
                  >
                    {card.value}
                  </motion.div>
                  {card.subtitle && (
                    <p className="text-xs text-muted-foreground mt-1">{card.subtitle}</p>
                  )}
                  {card.trend && (
                    <motion.div 
                      className="flex items-center gap-1 mt-2"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 + 0.3 }}
                    >
                      {card.trendUp ? (
                        <ArrowUpRight className="w-4 h-4 text-green-600" />
                      ) : (
                        <ArrowDownRight className="w-4 h-4 text-red-600" />
                      )}
                      <span className={`text-sm font-medium ${card.trendUp ? 'text-green-600' : 'text-red-600'}`}>
                        {card.trend}
                      </span>
                      <span className="text-xs text-muted-foreground">vs last month</span>
                    </motion.div>
                  )}
                  {card.badge && (
                    <motion.div 
                      className="mt-2 px-2 py-1 bg-orange-100 rounded-md border border-orange-200"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.05 + 0.4 }}
                    >
                      <span className="text-xs font-medium text-orange-700">{card.badge}</span>
                    </motion.div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Additional Dashboard Sections */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-600" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {stats.recentActivity.map((activity, i) => {
                const Icon = activity.icon;
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 + i * 0.1 }}
                    className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="p-2 rounded-full bg-blue-100">
                      <Icon className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">{activity.message}</p>
                      <p className="text-xs text-gray-500">{activity.time}</p>
                    </div>
                  </motion.div>
                );
              })}
            </CardContent>
          </Card>
        </motion.div>

        {/* Low Stock Alerts */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
                Low Stock Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {stats.lowStockItems.length > 0 ? (
                stats.lowStockItems.map((item, i) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.8 + i * 0.1 }}
                    className="flex items-center justify-between p-3 rounded-lg bg-orange-50 border border-orange-200"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{item.name}</p>
                      <p className="text-sm text-gray-600">SKU: {item.sku}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-orange-600">{item.stock} left</p>
                      <p className="text-xs text-gray-500">Reorder: {item.reorderPoint}</p>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-8">
                  <Package className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-500">All items are well stocked!</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Top Customers */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.8 }}
        >
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-green-600" />
                Top Customers
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {stats.topCustomers.length > 0 ? (
                stats.topCustomers.map((customer, i) => (
                  <motion.div
                    key={customer.name}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.9 + i * 0.1 }}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                        {customer.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{customer.name}</p>
                        <p className="text-sm text-gray-600">Customer</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">AED {customer.revenue.toLocaleString()}</p>
                      <p className="text-xs text-gray-500">Revenue</p>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-500">No customer data available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Monthly Sales Bar Chart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 1.0, type: "spring", stiffness: 100 }}
          whileHover={{ scale: 1.02 }}
        >
          <Card className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                Monthly Sales
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData.monthlySales}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: 'none', 
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }} 
                  />
                  <Legend />
                  <Bar dataKey="sales" fill="url(#salesGradient)" radius={[8, 8, 0, 0]} />
                  <defs>
                    <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="#1d4ed8" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Expense Categories Pie Chart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 1.1, type: "spring", stiffness: 100 }}
          whileHover={{ scale: 1.02 }}
        >
          <Card className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
              <CardTitle className="flex items-center gap-2">
                <PieChart className="w-5 h-5 text-purple-600" />
                Expense Categories
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={chartData.expenseCategories}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {chartData.expenseCategories.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: 'none', 
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Cash Flow Line Chart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 1.2, type: "spring", stiffness: 100 }}
          whileHover={{ scale: 1.02 }}
          className="lg:col-span-2"
        >
          <Card className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-green-600" />
                Cash Flow Trend
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData.cashFlow}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: 'none', 
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }} 
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="income" 
                    stroke="url(#incomeGradient)" 
                    strokeWidth={3}
                    dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: '#10b981', strokeWidth: 2 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="expenses" 
                    stroke="url(#expenseGradient)" 
                    strokeWidth={3}
                    dot={{ fill: '#ef4444', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: '#ef4444', strokeWidth: 2 }}
                  />
                  <defs>
                    <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" />
                      <stop offset="100%" stopColor="#059669" />
                    </linearGradient>
                    <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ef4444" />
                      <stop offset="100%" stopColor="#dc2626" />
                    </linearGradient>
                  </defs>
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Profit & Loss Bar Chart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 1.3, type: "spring", stiffness: 100 }}
          whileHover={{ scale: 1.02 }}
          className="lg:col-span-2"
        >
          <Card className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50">
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
                Profit & Loss Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData.profitLoss}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: 'none', 
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                    formatter={(value: number) => formatCurrency(value)}
                  />
                  <Legend />
                  <Bar dataKey="revenue" fill="url(#revenueGradient)" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="expenses" fill="url(#expensesGradient)" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="profit" fill="url(#profitGradient)" radius={[8, 8, 0, 0]} />
                  <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" />
                      <stop offset="100%" stopColor="#059669" />
                    </linearGradient>
                    <linearGradient id="expensesGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ef4444" />
                      <stop offset="100%" stopColor="#dc2626" />
                    </linearGradient>
                    <linearGradient id="profitGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="#1d4ed8" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Sales by Category - Essential for product performance analysis */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 1.4, type: "spring", stiffness: 100 }}
          whileHover={{ scale: 1.02 }}
        >
          <Card className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-50">
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-purple-600" />
                Sales by Category
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData.salesByCategory} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis type="number" />
                  <YAxis dataKey="category" type="category" width={100} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: 'none', 
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                    formatter={(value: number) => formatCurrency(value)}
                  />
                  <Bar dataKey="sales" fill="url(#categorySalesGradient)" radius={[0, 8, 8, 0]} />
                  <defs>
                    <linearGradient id="categorySalesGradient" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#8b5cf6" />
                      <stop offset="100%" stopColor="#6366f1" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Customer Growth Trend - Essential for business health monitoring */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 1.5, type: "spring", stiffness: 100 }}
          whileHover={{ scale: 1.02 }}
        >
          <Card className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50">
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                Customer Growth & Churn
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData.customerGrowth}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: 'none', 
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="totalCustomers" stroke="#3b82f6" strokeWidth={3} name="Total Customers" />
                  <Line yAxisId="left" type="monotone" dataKey="newCustomers" stroke="#10b981" strokeWidth={3} name="New Customers" />
                  <Line yAxisId="right" type="monotone" dataKey="churnRate" stroke="#ef4444" strokeWidth={3} name="Churn Rate (%)" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Inventory Turnover Analysis - Essential for stock management */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 1.6, type: "spring", stiffness: 100 }}
          whileHover={{ scale: 1.02 }}
          className="lg:col-span-2"
        >
          <Card className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader className="bg-gradient-to-r from-orange-50 to-amber-50">
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5 text-orange-600" />
                Inventory Turnover Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData.inventoryTurnover}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="category" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: 'none', 
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                    formatter={(value: number, name: string) => {
                      if (name === 'value') return formatCurrency(value);
                      return value;
                    }}
                  />
                  <Legend />
                  <Bar yAxisId="left" dataKey="turnoverRate" fill="url(#turnoverGradient)" radius={[8, 8, 0, 0]} name="Turnover Rate" />
                  <Bar yAxisId="right" dataKey="value" fill="url(#inventoryValueGradient)" radius={[8, 8, 0, 0]} name="Inventory Value" />
                  <defs>
                    <linearGradient id="turnoverGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f59e0b" />
                      <stop offset="100%" stopColor="#d97706" />
                    </linearGradient>
                    <linearGradient id="inventoryValueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#fb923c" />
                      <stop offset="100%" stopColor="#f97316" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Payment Status Analysis - Essential for cash flow management */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 1.7, type: "spring", stiffness: 100 }}
          whileHover={{ scale: 1.02 }}
        >
          <Card className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-green-600" />
                Payment Status Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={chartData.paymentStatus}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ status, percentage }) => `${status}: ${percentage}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {chartData.paymentStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : index === 1 ? '#f59e0b' : '#ef4444'} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: 'none', 
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                    formatter={(value: number) => formatCurrency(value)}
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Vendor Performance - Essential for supply chain management */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 1.8, type: "spring", stiffness: 100 }}
          whileHover={{ scale: 1.02 }}
          className="lg:col-span-2"
        >
          <Card className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader className="bg-gradient-to-r from-pink-50 to-rose-50">
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-pink-600" />
                Vendor Performance Metrics
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData.vendorPerformance}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="vendor" angle={-45} textAnchor="end" height={100} />
                  <YAxis />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: 'none', 
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Legend />
                  <Bar dataKey="onTimeDelivery" fill="url(#deliveryGradient)" radius={[8, 8, 0, 0]} name="On-Time Delivery %" />
                  <Bar dataKey="quality" fill="url(#qualityGradient)" radius={[8, 8, 0, 0]} name="Quality %" />
                  <defs>
                    <linearGradient id="deliveryGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ec4899" />
                      <stop offset="100%" stopColor="#db2777" />
                    </linearGradient>
                    <linearGradient id="qualityGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f43f5e" />
                      <stop offset="100%" stopColor="#e11d48" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
