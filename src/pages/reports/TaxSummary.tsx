import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Calculator, Receipt, DollarSign } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getMockData } from '@/lib/mockData';
import {
  BarChart,
  Bar,
  PieChart,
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
} from 'recharts';

const TaxSummary = () => {
  const [taxData, setTaxData] = useState({
    sales: {
      grossSales: 0,
      taxableSales: 0,
      salesTax: 0
    },
    purchases: {
      grossPurchases: 0,
      taxablePurchases: 0,
      purchaseTax: 0
    },
    netTax: 0,
    taxRate: 0.1 // 10% tax rate
  });
  const [chartData, setChartData] = useState({
    taxBreakdown: [] as any[],
    monthlyTax: [] as any[],
  });

  useEffect(() => {
    calculateTaxSummary();
  }, []);

  const calculateTaxSummary = () => {
    const data = getMockData();
    const taxRate = 0.1; // 10% tax rate
    
    // Calculate sales tax
    const grossSales = data.invoices
      ?.filter(invoice => invoice.status === 'paid')
      ?.reduce((sum, invoice) => sum + invoice.total, 0) || 0;
    
    const taxableSales = grossSales / (1 + taxRate);
    const salesTax = grossSales - taxableSales;
    
    // Calculate purchase tax
    const grossPurchases = data.bills
      ?.filter(bill => bill.status === 'paid')
      ?.reduce((sum, bill) => sum + bill.total, 0) || 0;
    
    const taxablePurchases = grossPurchases / (1 + taxRate);
    const purchaseTax = grossPurchases - taxablePurchases;
    
    const netTax = salesTax - purchaseTax;

    setTaxData({
      sales: {
        grossSales,
        taxableSales,
        salesTax
      },
      purchases: {
        grossPurchases,
        taxablePurchases,
        purchaseTax
      },
      netTax,
      taxRate
    });

    // Prepare chart data
    const taxBreakdown = [
      { name: 'Sales Tax', value: salesTax, color: '#10b981' },
      { name: 'Purchase Tax', value: purchaseTax, color: '#3b82f6' },
    ];

    const monthlyTax = [
      { month: 'Jan', salesTax: salesTax, purchaseTax: purchaseTax, netTax: netTax },
      { month: 'Feb', salesTax: 0, purchaseTax: 0, netTax: 0 },
      { month: 'Mar', salesTax: 0, purchaseTax: 0, netTax: 0 },
      { month: 'Apr', salesTax: 0, purchaseTax: 0, netTax: 0 },
      { month: 'May', salesTax: 0, purchaseTax: 0, netTax: 0 },
      { month: 'Jun', salesTax: 0, purchaseTax: 0, netTax: 0 },
    ];

    setChartData({ taxBreakdown, monthlyTax });
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold gradient-text">Tax Summary</h1>
        <p className="text-muted-foreground mt-1">Tax reports and summaries</p>
      </motion.div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tax Breakdown */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="overflow-hidden border-0 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
              <CardTitle>Tax Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={chartData.taxBreakdown}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} AED ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {chartData.taxBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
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

        {/* Monthly Tax Trend */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="overflow-hidden border-0 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
              <CardTitle>Monthly Tax Trend</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData.monthlyTax}>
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
                    dataKey="salesTax" 
                    stroke="url(#salesTaxGradient)" 
                    strokeWidth={3}
                    dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="purchaseTax" 
                    stroke="url(#purchaseTaxGradient)" 
                    strokeWidth={3}
                    dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                  />
                  <defs>
                    <linearGradient id="salesTaxGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" />
                      <stop offset="100%" stopColor="#059669" />
                    </linearGradient>
                    <linearGradient id="purchaseTaxGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="#1d4ed8" />
                    </linearGradient>
                  </defs>
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Tax Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sales Tax</CardTitle>
              <Receipt className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                AED {taxData.sales.salesTax.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                Tax collected on sales
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Purchase Tax</CardTitle>
              <FileText className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                AED {taxData.purchases.purchaseTax.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                Tax paid on purchases
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Net Tax</CardTitle>
              <Calculator className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${taxData.netTax >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                AED {taxData.netTax.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                Sales Tax - Purchase Tax
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tax Rate</CardTitle>
              <img
                src="/new-dirham-symbol-main/svg/UAE_Dirham_Symbol.svg"
                alt="AED"
                className="h-4 w-4 object-contain text-orange-600"
              />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                {(taxData.taxRate * 100).toFixed(1)}%
              </div>
              <p className="text-xs text-muted-foreground">
                Current tax rate
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Detailed Tax Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Tax Breakdown */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Receipt className="h-5 w-5 text-green-600" />
                <span>Sales Tax Breakdown</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Gross Sales</span>
                    <span>AED {taxData.sales.grossSales.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Taxable Sales</span>
                    <span>AED {taxData.sales.taxableSales.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Tax Rate</span>
                    <span>{(taxData.taxRate * 100).toFixed(1)}%</span>
                  </div>
                </div>
                <div className="flex justify-between font-medium border-t pt-2">
                  <span>Sales Tax Collected</span>
                  <span className="text-green-600">AED {taxData.sales.salesTax.toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Purchase Tax Breakdown */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="h-5 w-5 text-blue-600" />
                <span>Purchase Tax Breakdown</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Gross Purchases</span>
                    <span>AED {taxData.purchases.grossPurchases.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Taxable Purchases</span>
                    <span>AED {taxData.purchases.taxablePurchases.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Tax Rate</span>
                    <span>{(taxData.taxRate * 100).toFixed(1)}%</span>
                  </div>
                </div>
                <div className="flex justify-between font-medium border-t pt-2">
                  <span>Purchase Tax Paid</span>
                  <span className="text-blue-600">AED {taxData.purchases.purchaseTax.toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Tax Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calculator className="h-5 w-5" />
              <span>Tax Summary</span>
            </CardTitle>
            <CardDescription>
              Net tax liability for the period
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="font-medium">Sales Tax Collected</span>
                <span className="text-green-600 font-bold">AED {taxData.sales.salesTax.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="font-medium">Purchase Tax Paid</span>
                <span className="text-blue-600">-AED {taxData.purchases.purchaseTax.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-2 text-lg font-bold">
                <span>Net Tax Liability</span>
                <span className={taxData.netTax >= 0 ? 'text-green-600' : 'text-red-600'}>
                  AED {taxData.netTax.toLocaleString()}
                </span>
              </div>
              <div className="mt-4 p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">
                  {taxData.netTax >= 0 
                    ? `You owe AED ${taxData.netTax.toLocaleString()} in taxes.`
                    : `You have a tax credit of AED ${Math.abs(taxData.netTax).toLocaleString()}.`
                  }
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default TaxSummary;
