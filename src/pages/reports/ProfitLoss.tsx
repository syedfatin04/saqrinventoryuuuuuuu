import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  TrendingUp, TrendingDown, DollarSign, Calendar, Download, Filter, 
  FileText, Eye, BarChart3, PieChart as PieChartIcon, ArrowUpRight, ArrowDownRight,
  Percent, Calculator, Receipt, CreditCard, Building2, Users, Package,
  Printer, Share2, RefreshCw, AlertCircle, CheckCircle
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { getMockData } from '@/lib/mockData';
import { useToast } from '@/hooks/use-toast';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';

const ProfitLoss = () => {
  const [reportData, setReportData] = useState({
    totalRevenue: 0,
    costOfGoodsSold: 0,
    grossProfit: 0,
    grossProfitMargin: 0,
    operatingExpenses: 0,
    operatingIncome: 0,
    otherIncome: 0,
    otherExpenses: 0,
    netIncomeBeforeTax: 0,
    taxExpense: 0,
    netIncome: 0,
    netProfitMargin: 0,
    startDate: '',
    endDate: ''
  });
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });
  const [chartData, setChartData] = useState({
    monthlyData: [] as any[],
    expenseBreakdown: [] as any[],
    revenueBreakdown: [] as any[],
    profitTrend: [] as any[]
  });
  const [selectedPeriod, setSelectedPeriod] = useState('monthly');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899'];

  useEffect(() => {
    calculateProfitLoss();
  }, [dateRange, selectedPeriod]);

  const calculateProfitLoss = () => {
    setIsLoading(true);
    const data = getMockData();
    
    // Simulate comprehensive P&L calculation
    const totalRevenue = 1245000;
    const costOfGoodsSold = 747000;
    const grossProfit = totalRevenue - costOfGoodsSold;
    const grossProfitMargin = (grossProfit / totalRevenue) * 100;
    
    const operatingExpenses = 285000;
    const operatingIncome = grossProfit - operatingExpenses;
    
    const otherIncome = 15000;
    const otherExpenses = 8000;
    const netIncomeBeforeTax = operatingIncome + otherIncome - otherExpenses;
    const taxExpense = netIncomeBeforeTax * 0.25;
    const netIncome = netIncomeBeforeTax - taxExpense;
    const netProfitMargin = (netIncome / totalRevenue) * 100;

    setReportData({
      totalRevenue,
      costOfGoodsSold,
      grossProfit,
      grossProfitMargin,
      operatingExpenses,
      operatingIncome,
      otherIncome,
      otherExpenses,
      netIncomeBeforeTax,
      taxExpense,
      netIncome,
      netProfitMargin,
      startDate: dateRange.startDate,
      endDate: dateRange.endDate
    });

    // Generate monthly data
    const monthlyData = [
      { month: 'Jan', revenue: 95000, expenses: 75000, profit: 20000 },
      { month: 'Feb', revenue: 105000, expenses: 80000, profit: 25000 },
      { month: 'Mar', revenue: 115000, expenses: 85000, profit: 30000 },
      { month: 'Apr', revenue: 108000, expenses: 82000, profit: 26000 },
      { month: 'May', revenue: 125000, expenses: 90000, profit: 35000 },
      { month: 'Jun', revenue: 132000, expenses: 95000, profit: 37000 },
      { month: 'Jul', revenue: 118000, expenses: 88000, profit: 30000 },
      { month: 'Aug', revenue: 128000, expenses: 92000, profit: 36000 },
      { month: 'Sep', revenue: 135000, expenses: 98000, profit: 37000 },
      { month: 'Oct', revenue: 142000, expenses: 102000, profit: 40000 },
      { month: 'Nov', revenue: 138000, expenses: 100000, profit: 38000 },
      { month: 'Dec', revenue: 145000, expenses: 105000, profit: 40000 }
    ];

    const expenseBreakdown = [
      { name: 'Salaries & Wages', value: 120000, percentage: 42.1 },
      { name: 'Rent & Utilities', value: 45000, percentage: 15.8 },
      { name: 'Marketing', value: 35000, percentage: 12.3 },
      { name: 'Office Supplies', value: 25000, percentage: 8.8 },
      { name: 'Insurance', value: 20000, percentage: 7.0 },
      { name: 'Other Expenses', value: 40000, percentage: 14.0 }
    ];

    const revenueBreakdown = [
      { name: 'Product Sales', value: 890000, percentage: 71.5 },
      { name: 'Services', value: 245000, percentage: 19.7 },
      { name: 'Licensing', value: 80000, percentage: 6.4 },
      { name: 'Other Income', value: 30000, percentage: 2.4 }
    ];

    setChartData({
      monthlyData,
      expenseBreakdown,
      revenueBreakdown,
      profitTrend: monthlyData
    });
    
    setTimeout(() => setIsLoading(false), 500);
  };

  const handleExportPDF = () => {
    toast({
      title: "Export Started",
      description: "Profit & Loss report is being generated as PDF...",
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Profit & Loss Report',
          text: `P&L Report from ${reportData.startDate} to ${reportData.endDate}`,
          url: window.location.href
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AE', {
      style: 'currency',
      currency: 'AED',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-foreground">Profit & Loss Statement</h1>
          <p className="text-muted-foreground">
            Comprehensive financial performance analysis
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={calculateProfitLoss}
            disabled={isLoading}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-2" />
            Print
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportPDF}>
            <Download className="w-4 h-4 mr-2" />
            Export PDF
          </Button>
          <Button variant="outline" size="sm" onClick={handleShare}>
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Report Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Quick Date Range Buttons */}
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDateRange({
                    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
                    endDate: new Date().toISOString().split('T')[0]
                  })}
                >
                  This Month
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDateRange({
                    startDate: new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1).toISOString().split('T')[0],
                    endDate: new Date(new Date().getFullYear(), new Date().getMonth(), 0).toISOString().split('T')[0]
                  })}
                >
                  Last Month
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const now = new Date();
                    const quarter = Math.floor(now.getMonth() / 3);
                    setDateRange({
                      startDate: new Date(now.getFullYear(), quarter * 3, 1).toISOString().split('T')[0],
                      endDate: new Date(now.getFullYear(), quarter * 3 + 3, 0).toISOString().split('T')[0]
                    });
                  }}
                >
                  This Quarter
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDateRange({
                    startDate: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
                    endDate: new Date().toISOString().split('T')[0]
                  })}
                >
                  This Year
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDateRange({
                    startDate: new Date(new Date().getFullYear() - 1, 0, 1).toISOString().split('T')[0],
                    endDate: new Date(new Date().getFullYear() - 1, 11, 31).toISOString().split('T')[0]
                  })}
                >
                  Last Year
                </Button>
              </div>
              
              {/* Custom Date Range */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="start-date">Start Date</Label>
                  <Input
                    id="start-date"
                    type="date"
                    value={dateRange.startDate}
                    onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end-date">End Date</Label>
                  <Input
                    id="end-date"
                    type="date"
                    value={dateRange.endDate}
                    onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="period">Period</Label>
                  <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                      <SelectItem value="yearly">Yearly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="comparison">Comparison</Label>
                  <Select defaultValue="none">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No Comparison</SelectItem>
                      <SelectItem value="previous-period">Previous Period</SelectItem>
                      <SelectItem value="previous-year">Previous Year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Key Metrics */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Revenue
            </CardTitle>
            <img
              src="/new-dirham-symbol-main/svg/UAE_Dirham_Symbol.svg"
              alt="AED"
              className="h-4 w-4 object-contain text-green-600"
            />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(reportData.totalRevenue)}
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="w-3 h-3 mr-1 text-green-600" />
              +12.5% from last period
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-green-100"></div>
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Gross Profit
            </CardTitle>
            <Calculator className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {formatCurrency(reportData.grossProfit)}
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              <Percent className="w-3 h-3 mr-1 text-blue-600" />
              Margin: {formatPercentage(reportData.grossProfitMargin)}
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-100"></div>
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Operating Income
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {formatCurrency(reportData.operatingIncome)}
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="w-3 h-3 mr-1 text-orange-600" />
              +8.3% from last period
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-orange-100"></div>
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Net Income
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {formatCurrency(reportData.netIncome)}
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              <Percent className="w-3 h-3 mr-1 text-purple-600" />
              Margin: {formatPercentage(reportData.netProfitMargin)}
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-purple-100"></div>
        </Card>
      </motion.div>

      {/* Charts Section */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="space-y-6"
      >
        {/* Monthly Performance Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Performance Overview</CardTitle>
            <CardDescription>Revenue, Expenses, and Profit comparison by month</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={chartData.monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend />
                <Bar dataKey="revenue" fill="#10b981" name="Revenue" />
                <Bar dataKey="expenses" fill="#ef4444" name="Expenses" />
                <Bar dataKey="profit" fill="#3b82f6" name="Profit" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue vs Expenses Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Revenue vs Expenses Trend</CardTitle>
              <CardDescription>Monthly comparison of revenue and expenses</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={chartData.monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Legend />
                  <Area type="monotone" dataKey="revenue" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="expenses" stackId="2" stroke="#ef4444" fill="#ef4444" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="profit" stackId="3" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.8} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Expense Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Expense Breakdown</CardTitle>
              <CardDescription>Distribution of operating expenses</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RechartsPieChart>
                  <Pie
                    data={chartData.expenseBreakdown}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percentage }) => `${name}: ${percentage}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {chartData.expenseBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                </RechartsPieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </motion.div>

      {/* Profit Trend Analysis */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Profit Trend Analysis</CardTitle>
            <CardDescription>Monthly profit performance over the selected period</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={chartData.profitTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981' }} />
                <Line type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444' }} />
                <Line type="monotone" dataKey="profit" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default ProfitLoss;
