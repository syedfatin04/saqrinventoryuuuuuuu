import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Building2, CreditCard, TrendingUp, DollarSign, Calendar, Download, 
  Filter, FileText, Eye, BarChart3, PieChart as PieChartIcon, ArrowUpRight, ArrowDownRight,
  Percent, Calculator, Receipt, Wallet, PiggyBank, Home, Car, 
  Printer, Share2, RefreshCw, AlertCircle, CheckCircle, Scale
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
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
} from 'recharts';

const BalanceSheet = () => {
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });
  const [balanceSheet, setBalanceSheet] = useState({
    assets: {
      currentAssets: 0,
      cashAndCashEquivalents: 0,
      accountsReceivable: 0,
      inventory: 0,
      prepaidExpenses: 0,
      fixedAssets: 0,
      propertyPlantEquipment: 0,
      accumulatedDepreciation: 0,
      intangibleAssets: 0,
      totalAssets: 0
    },
    liabilities: {
      currentLiabilities: 0,
      accountsPayable: 0,
      shortTermDebt: 0,
      accruedExpenses: 0,
      longTermLiabilities: 0,
      longTermDebt: 0,
      deferredTaxLiabilities: 0,
      totalLiabilities: 0
    },
    equity: {
      shareCapital: 0,
      additionalPaidInCapital: 0,
      retainedEarnings: 0,
      treasuryStock: 0,
      totalEquity: 0
    },
    totalLiabilitiesAndEquity: 0,
    workingCapital: 0,
    debtToEquityRatio: 0,
    currentRatio: 0,
    quickRatio: 0
  });
  const [chartData, setChartData] = useState({
    assetBreakdown: [] as any[],
    liabilityEquityBreakdown: [] as any[],
    assetComposition: [] as any[],
    liquidityRatios: [] as any[]
  });
  const [selectedPeriod, setSelectedPeriod] = useState('current');
  const [selectedComparison, setSelectedComparison] = useState('none');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

  useEffect(() => {
    calculateBalanceSheet();
  }, [selectedPeriod, dateRange]);

  const calculateBalanceSheet = () => {
    setIsLoading(true);
    const data = getMockData();
    
    // Simulate comprehensive balance sheet calculation
    const cashAndCashEquivalents = 285000;
    const accountsReceivable = 185000;
    const inventory = 320000;
    const prepaidExpenses = 45000;
    const currentAssets = cashAndCashEquivalents + accountsReceivable + inventory + prepaidExpenses;
    
    const propertyPlantEquipment = 850000;
    const accumulatedDepreciation = 150000;
    const intangibleAssets = 75000;
    const fixedAssets = (propertyPlantEquipment - accumulatedDepreciation) + intangibleAssets;
    const totalAssets = currentAssets + fixedAssets;
    
    const accountsPayable = 125000;
    const shortTermDebt = 75000;
    const accruedExpenses = 35000;
    const currentLiabilities = accountsPayable + shortTermDebt + accruedExpenses;
    
    const longTermDebt = 320000;
    const deferredTaxLiabilities = 45000;
    const longTermLiabilities = longTermDebt + deferredTaxLiabilities;
    const totalLiabilities = currentLiabilities + longTermLiabilities;
    
    const shareCapital = 200000;
    const additionalPaidInCapital = 80000;
    const retainedEarnings = 185000;
    const treasuryStock = -15000;
    const totalEquity = shareCapital + additionalPaidInCapital + retainedEarnings + treasuryStock;
    
    const totalLiabilitiesAndEquity = totalLiabilities + totalEquity;
    const workingCapital = currentAssets - currentLiabilities;
    const debtToEquityRatio = totalLiabilities / totalEquity;
    const currentRatio = currentAssets / currentLiabilities;
    const quickRatio = (currentAssets - inventory) / currentLiabilities;

    setBalanceSheet({
      assets: {
        currentAssets,
        cashAndCashEquivalents,
        accountsReceivable,
        inventory,
        prepaidExpenses,
        fixedAssets,
        propertyPlantEquipment,
        accumulatedDepreciation,
        intangibleAssets,
        totalAssets
      },
      liabilities: {
        currentLiabilities,
        accountsPayable,
        shortTermDebt,
        accruedExpenses,
        longTermLiabilities,
        longTermDebt,
        deferredTaxLiabilities,
        totalLiabilities
      },
      equity: {
        shareCapital,
        additionalPaidInCapital,
        retainedEarnings,
        treasuryStock,
        totalEquity
      },
      totalLiabilitiesAndEquity,
      workingCapital,
      debtToEquityRatio,
      currentRatio,
      quickRatio
    });

    // Generate chart data
    const assetBreakdown = [
      { name: 'Cash & Equivalents', value: cashAndCashEquivalents, percentage: (cashAndCashEquivalents / totalAssets) * 100 },
      { name: 'Accounts Receivable', value: accountsReceivable, percentage: (accountsReceivable / totalAssets) * 100 },
      { name: 'Inventory', value: inventory, percentage: (inventory / totalAssets) * 100 },
      { name: 'Prepaid Expenses', value: prepaidExpenses, percentage: (prepaidExpenses / totalAssets) * 100 },
      { name: 'PPE (Net)', value: propertyPlantEquipment - accumulatedDepreciation, percentage: ((propertyPlantEquipment - accumulatedDepreciation) / totalAssets) * 100 },
      { name: 'Intangible Assets', value: intangibleAssets, percentage: (intangibleAssets / totalAssets) * 100 }
    ];

    const liabilityEquityBreakdown = [
      { name: 'Current Liabilities', value: currentLiabilities, percentage: (currentLiabilities / totalLiabilitiesAndEquity) * 100 },
      { name: 'Long-term Liabilities', value: longTermLiabilities, percentage: (longTermLiabilities / totalLiabilitiesAndEquity) * 100 },
      { name: 'Share Capital', value: shareCapital, percentage: (shareCapital / totalLiabilitiesAndEquity) * 100 },
      { name: 'Retained Earnings', value: retainedEarnings, percentage: (retainedEarnings / totalLiabilitiesAndEquity) * 100 },
      { name: 'Additional Paid-in Capital', value: additionalPaidInCapital, percentage: (additionalPaidInCapital / totalLiabilitiesAndEquity) * 100 }
    ];

    const assetComposition = [
      { category: 'Current Assets', value: currentAssets, subcategories: ['Cash', 'Receivables', 'Inventory', 'Prepaid'] },
      { category: 'Fixed Assets', value: fixedAssets, subcategories: ['PPE', 'Intangibles'] }
    ];

    const liquidityRatios = [
      { metric: 'Current Ratio', value: currentRatio, benchmark: 2.0, status: currentRatio >= 2.0 ? 'good' : 'warning' },
      { metric: 'Quick Ratio', value: quickRatio, benchmark: 1.0, status: quickRatio >= 1.0 ? 'good' : 'warning' },
      { metric: 'Debt to Equity', value: debtToEquityRatio, benchmark: 0.5, status: debtToEquityRatio <= 0.5 ? 'good' : 'warning' }
    ];

    setChartData({
      assetBreakdown,
      liabilityEquityBreakdown,
      assetComposition,
      liquidityRatios
    });
    
    setTimeout(() => setIsLoading(false), 500);
  };

  const handleExportPDF = () => {
    toast({
      title: "Export Started",
      description: "Balance Sheet report is being generated as PDF...",
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Balance Sheet Report',
          text: `Balance Sheet as of ${new Date().toLocaleDateString()}`,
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

  const formatRatio = (value: number) => {
    return value.toFixed(2);
  };

  const getRatioStatus = (status: string) => {
    switch (status) {
      case 'good': return 'text-green-600 bg-green-50';
      case 'warning': return 'text-yellow-600 bg-yellow-50';
      default: return 'text-gray-600 bg-gray-50';
    }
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
          <h1 className="text-3xl font-bold text-foreground">Balance Sheet</h1>
          <p className="text-muted-foreground">
            Financial position statement of assets, liabilities, and equity
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={calculateBalanceSheet}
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
            <CardTitle className="text-lg">Report Options</CardTitle>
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
              
              {/* Custom Date Range and Options */}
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
                  <Label htmlFor="period">Reporting Period</Label>
                  <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="current">Current Period</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                      <SelectItem value="yearly">Yearly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="comparison">Comparison</Label>
                  <Select value={selectedComparison} onValueChange={setSelectedComparison}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No Comparison</SelectItem>
                      <SelectItem value="previous">Previous Period</SelectItem>
                      <SelectItem value="budget">Budget</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Key Financial Metrics */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Assets
            </CardTitle>
            <Building2 className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {formatCurrency(balanceSheet.assets.totalAssets)}
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="w-3 h-3 mr-1 text-green-600" />
              +8.2% from last period
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-100"></div>
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Liabilities
            </CardTitle>
            <CreditCard className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(balanceSheet.liabilities.totalLiabilities)}
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              <ArrowDownRight className="w-3 h-3 mr-1 text-green-600" />
              -3.1% from last period
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-red-100"></div>
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Equity
            </CardTitle>
            <Wallet className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(balanceSheet.equity.totalEquity)}
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="w-3 h-3 mr-1 text-green-600" />
              +15.7% from last period
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-green-100"></div>
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Working Capital
            </CardTitle>
            <Calculator className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {formatCurrency(balanceSheet.workingCapital)}
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="w-3 h-3 mr-1 text-green-600" />
              +22.4% from last period
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-purple-100"></div>
        </Card>
      </motion.div>

      {/* Liquidity Ratios */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Liquidity & Solvency Ratios</CardTitle>
            <CardDescription>
              Key financial health indicators and benchmark comparisons
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {chartData.liquidityRatios.map((ratio, index) => (
                <div key={index} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">{ratio.metric}</h4>
                    <Badge className={getRatioStatus(ratio.status)}>
                      {ratio.status === 'good' ? 'Healthy' : 'Review'}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-2xl font-bold">{formatRatio(ratio.value)}</span>
                      <span className="text-sm text-muted-foreground">Benchmark: {ratio.benchmark}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          ratio.status === 'good' ? 'bg-green-500' : 'bg-yellow-500'
                        }`}
                        style={{ width: `${Math.min((ratio.value / ratio.benchmark) * 100, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Balance Sheet Statement */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Balance Sheet Statement</CardTitle>
            <CardDescription>
              Detailed breakdown of assets, liabilities, and equity
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Assets Section */}
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-blue-700">Assets</h3>
                </div>
                
                {/* Current Assets */}
                <div className="space-y-3">
                  <h4 className="font-medium text-blue-600">Current Assets</h4>
                  <div className="space-y-2 pl-4 border-l-4 border-blue-200">
                    <div className="flex justify-between items-center py-1">
                      <span className="text-sm">Cash & Cash Equivalents</span>
                      <span className="font-medium">{formatCurrency(balanceSheet.assets.cashAndCashEquivalents)}</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-sm">Accounts Receivable</span>
                      <span className="font-medium">{formatCurrency(balanceSheet.assets.accountsReceivable)}</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-sm">Inventory</span>
                      <span className="font-medium">{formatCurrency(balanceSheet.assets.inventory)}</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-sm">Prepaid Expenses</span>
                      <span className="font-medium">{formatCurrency(balanceSheet.assets.prepaidExpenses)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between items-center py-2 font-semibold">
                      <span>Total Current Assets</span>
                      <span className="text-blue-600">{formatCurrency(balanceSheet.assets.currentAssets)}</span>
                    </div>
                  </div>
                </div>

                {/* Fixed Assets */}
                <div className="space-y-3">
                  <h4 className="font-medium text-blue-600">Fixed Assets</h4>
                  <div className="space-y-2 pl-4 border-l-4 border-blue-200">
                    <div className="flex justify-between items-center py-1">
                      <span className="text-sm">Property, Plant & Equipment</span>
                      <span className="font-medium">{formatCurrency(balanceSheet.assets.propertyPlantEquipment)}</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-sm">Less: Accumulated Depreciation</span>
                      <span className="font-medium text-red-600">({formatCurrency(balanceSheet.assets.accumulatedDepreciation)})</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-sm">Intangible Assets</span>
                      <span className="font-medium">{formatCurrency(balanceSheet.assets.intangibleAssets)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between items-center py-2 font-semibold">
                      <span>Total Fixed Assets</span>
                      <span className="text-blue-600">{formatCurrency(balanceSheet.assets.fixedAssets)}</span>
                    </div>
                  </div>
                </div>

                {/* Total Assets */}
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-blue-700">Total Assets</span>
                    <span className="text-xl font-bold text-blue-600">{formatCurrency(balanceSheet.assets.totalAssets)}</span>
                  </div>
                </div>
              </div>

              {/* Liabilities & Equity Section */}
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <Scale className="h-5 w-5 text-orange-600" />
                  <h3 className="text-lg font-semibold text-orange-700">Liabilities & Equity</h3>
                </div>

                {/* Current Liabilities */}
                <div className="space-y-3">
                  <h4 className="font-medium text-red-600">Current Liabilities</h4>
                  <div className="space-y-2 pl-4 border-l-4 border-red-200">
                    <div className="flex justify-between items-center py-1">
                      <span className="text-sm">Accounts Payable</span>
                      <span className="font-medium">{formatCurrency(balanceSheet.liabilities.accountsPayable)}</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-sm">Short-term Debt</span>
                      <span className="font-medium">{formatCurrency(balanceSheet.liabilities.shortTermDebt)}</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-sm">Accrued Expenses</span>
                      <span className="font-medium">{formatCurrency(balanceSheet.liabilities.accruedExpenses)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between items-center py-2 font-semibold">
                      <span>Total Current Liabilities</span>
                      <span className="text-red-600">{formatCurrency(balanceSheet.liabilities.currentLiabilities)}</span>
                    </div>
                  </div>
                </div>

                {/* Long-term Liabilities */}
                <div className="space-y-3">
                  <h4 className="font-medium text-red-600">Long-term Liabilities</h4>
                  <div className="space-y-2 pl-4 border-l-4 border-red-200">
                    <div className="flex justify-between items-center py-1">
                      <span className="text-sm">Long-term Debt</span>
                      <span className="font-medium">{formatCurrency(balanceSheet.liabilities.longTermDebt)}</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-sm">Deferred Tax Liabilities</span>
                      <span className="font-medium">{formatCurrency(balanceSheet.liabilities.deferredTaxLiabilities)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between items-center py-2 font-semibold">
                      <span>Total Long-term Liabilities</span>
                      <span className="text-red-600">{formatCurrency(balanceSheet.liabilities.longTermLiabilities)}</span>
                    </div>
                  </div>
                </div>

                {/* Equity */}
                <div className="space-y-3">
                  <h4 className="font-medium text-green-600">Equity</h4>
                  <div className="space-y-2 pl-4 border-l-4 border-green-200">
                    <div className="flex justify-between items-center py-1">
                      <span className="text-sm">Share Capital</span>
                      <span className="font-medium">{formatCurrency(balanceSheet.equity.shareCapital)}</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-sm">Additional Paid-in Capital</span>
                      <span className="font-medium">{formatCurrency(balanceSheet.equity.additionalPaidInCapital)}</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-sm">Retained Earnings</span>
                      <span className="font-medium">{formatCurrency(balanceSheet.equity.retainedEarnings)}</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-sm">Treasury Stock</span>
                      <span className="font-medium text-red-600">{formatCurrency(balanceSheet.equity.treasuryStock)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between items-center py-2 font-semibold">
                      <span>Total Equity</span>
                      <span className="text-green-600">{formatCurrency(balanceSheet.equity.totalEquity)}</span>
                    </div>
                  </div>
                </div>

                {/* Total Liabilities & Equity */}
                <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white p-4 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold">Total Liabilities & Equity</span>
                    <span className="text-xl font-bold">{formatCurrency(balanceSheet.totalLiabilitiesAndEquity)}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Charts Section */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="space-y-6"
      >
        {/* Asset Composition Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Asset Composition Analysis</CardTitle>
            <CardDescription>Monthly breakdown of current vs fixed assets</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={chartData.assetComposition}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend />
                <Bar dataKey="currentAssets" fill="#10b981" name="Current Assets" />
                <Bar dataKey="fixedAssets" fill="#f59e0b" name="Fixed Assets" />
                <Bar dataKey="intangibleAssets" fill="#8b5cf6" name="Intangible Assets" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Asset Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Asset Breakdown</CardTitle>
              <CardDescription>Distribution of total assets by category</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RechartsPieChart>
                  <Pie
                    data={chartData.assetBreakdown}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percentage }) => `${name}: ${percentage.toFixed(1)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {chartData.assetBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                </RechartsPieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Liabilities & Equity Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Capital Structure</CardTitle>
              <CardDescription>Liabilities and equity composition</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData.liabilityEquityBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                  <YAxis />
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Bar dataKey="value" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </div>
  );
};

export default BalanceSheet;
