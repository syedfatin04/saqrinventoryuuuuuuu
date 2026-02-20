import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { DollarSign, TrendingUp, TrendingDown, ArrowUpDown } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getMockData } from '@/lib/mockData';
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
  AreaChart,
  Area,
} from 'recharts';

const CashFlow = () => {
  const [cashFlow, setCashFlow] = useState({
    operating: {
      revenue: 0,
      expenses: 0,
      netOperating: 0
    },
    investing: {
      equipment: 0,
      investments: 0,
      netInvesting: 0
    },
    financing: {
      loans: 0,
      equity: 0,
      netFinancing: 0
    },
    netCashFlow: 0,
    beginningCash: 0,
    endingCash: 0
  });
  const [chartData, setChartData] = useState({
    cashFlowBreakdown: [] as any[],
    monthlyCashFlow: [] as any[],
  });

  useEffect(() => {
    calculateCashFlow();
  }, []);

  const calculateCashFlow = () => {
    const data = getMockData();
    
    // Operating Activities
    const revenue = data.invoices
      ?.filter(invoice => invoice.status === 'paid')
      ?.reduce((sum, invoice) => sum + invoice.total, 0) || 0;
    
    const expenses = data.bills
      ?.filter(bill => bill.status === 'paid')
      ?.reduce((sum, bill) => sum + bill.total, 0) || 0;
    
    const operatingExpenses = data.expenses
      ?.filter(expense => expense.status === 'paid')
      ?.reduce((sum, expense) => sum + expense.amount, 0) || 0;
    
    const netOperating = revenue - expenses - operatingExpenses;
    
    // Investing Activities (simplified)
    const equipment = 0; // Placeholder for equipment purchases
    const investments = 0; // Placeholder for investment activities
    const netInvesting = equipment + investments;
    
    // Financing Activities (simplified)
    const loans = 0; // Placeholder for loan proceeds
    const equity = 0; // Placeholder for equity investments
    const netFinancing = loans + equity;
    
    const netCashFlow = netOperating + netInvesting + netFinancing;
    
    // Calculate beginning and ending cash
    const currentCash = data.bankAccounts?.reduce((sum, account) => sum + account.balance, 0) || 0;
    const beginningCash = currentCash - netCashFlow;
    const endingCash = currentCash;

    setCashFlow({
      operating: {
        revenue,
        expenses: expenses + operatingExpenses,
        netOperating
      },
      investing: {
        equipment,
        investments,
        netInvesting
      },
      financing: {
        loans,
        equity,
        netFinancing
      },
      netCashFlow,
      beginningCash,
      endingCash
    });

    // Prepare chart data
    const cashFlowBreakdown = [
      { name: 'Operating', value: netOperating, color: '#3b82f6' },
      { name: 'Investing', value: netInvesting, color: '#f59e0b' },
      { name: 'Financing', value: netFinancing, color: '#8b5cf6' },
    ];

    const monthlyCashFlow = [
      { month: 'Jan', operating: netOperating, investing: netInvesting, financing: netFinancing, total: netCashFlow },
      { month: 'Feb', operating: 0, investing: 0, financing: 0, total: 0 },
      { month: 'Mar', operating: 0, investing: 0, financing: 0, total: 0 },
      { month: 'Apr', operating: 0, investing: 0, financing: 0, total: 0 },
      { month: 'May', operating: 0, investing: 0, financing: 0, total: 0 },
      { month: 'Jun', operating: 0, investing: 0, financing: 0, total: 0 },
    ];

    setChartData({ cashFlowBreakdown, monthlyCashFlow });
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold gradient-text">Cash Flow</h1>
        <p className="text-muted-foreground mt-1">Track cash movements</p>
      </motion.div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cash Flow Breakdown */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="overflow-hidden border-0 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
              <CardTitle>Cash Flow Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData.cashFlowBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="name" />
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
                  <Bar dataKey="value" fill="url(#cashFlowGradient)" radius={[4, 4, 0, 0]} />
                  <defs>
                    <linearGradient id="cashFlowGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="#1d4ed8" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Monthly Cash Flow Trend */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="overflow-hidden border-0 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
              <CardTitle>Monthly Cash Flow Trend</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={chartData.monthlyCashFlow}>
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
                  <Area 
                    type="monotone" 
                    dataKey="total" 
                    stroke="url(#totalGradient)" 
                    fill="url(#totalGradient)" 
                    strokeWidth={3}
                  />
                  <defs>
                    <linearGradient id="totalGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" />
                      <stop offset="100%" stopColor="#059669" />
                    </linearGradient>
                  </defs>
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Operating Cash Flow</CardTitle>
              <ArrowUpDown className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${cashFlow.operating.netOperating >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                AED {cashFlow.operating.netOperating.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                Revenue - Expenses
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
              <CardTitle className="text-sm font-medium">Investing Cash Flow</CardTitle>
              <TrendingDown className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${cashFlow.investing.netInvesting >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                AED {cashFlow.investing.netInvesting.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                Equipment + Investments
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
              <CardTitle className="text-sm font-medium">Financing Cash Flow</CardTitle>
              <TrendingUp className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${cashFlow.financing.netFinancing >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                AED {cashFlow.financing.netFinancing.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                Loans + Equity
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
              <CardTitle className="text-sm font-medium">Net Cash Flow</CardTitle>
              <img src="/new-dirham-symbol-main/svg/UAE_Dirham_Symbol.svg" alt="AED" className="h-4 w-4 object-contain text-indigo-600" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${cashFlow.netCashFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                AED {cashFlow.netCashFlow.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                Total change in cash
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Detailed Cash Flow Statement */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Operating Activities */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <ArrowUpDown className="h-5 w-5 text-blue-600" />
                <span>Operating Activities</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Cash from Sales</span>
                    <span className="text-green-600">AED {cashFlow.operating.revenue.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Cash for Expenses</span>
                    <span className="text-red-600">-AED {cashFlow.operating.expenses.toLocaleString()}</span>
                  </div>
                </div>
                <div className="flex justify-between font-medium border-t pt-2">
                  <span>Net Operating Cash Flow</span>
                  <span className={cashFlow.operating.netOperating >= 0 ? 'text-green-600' : 'text-red-600'}>
                    AED {cashFlow.operating.netOperating.toLocaleString()}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Investing Activities */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingDown className="h-5 w-5 text-orange-600" />
                <span>Investing Activities</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Equipment Purchases</span>
                    <span className="text-red-600">-AED {cashFlow.investing.equipment.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Investments</span>
                    <span className={cashFlow.investing.investments >= 0 ? 'text-green-600' : 'text-red-600'}>
                      {cashFlow.investing.investments >= 0 ? '+' : ''}AED {cashFlow.investing.investments.toLocaleString()}
                    </span>
                  </div>
                </div>
                <div className="flex justify-between font-medium border-t pt-2">
                  <span>Net Investing Cash Flow</span>
                  <span className={cashFlow.investing.netInvesting >= 0 ? 'text-green-600' : 'text-red-600'}>
                    AED {cashFlow.investing.netInvesting.toLocaleString()}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Financing Activities */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-purple-600" />
                <span>Financing Activities</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Loan Proceeds</span>
                    <span className="text-green-600">AED {cashFlow.financing.loans.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Equity Investments</span>
                    <span className="text-green-600">AED {cashFlow.financing.equity.toLocaleString()}</span>
                  </div>
                </div>
                <div className="flex justify-between font-medium border-t pt-2">
                  <span>Net Financing Cash Flow</span>
                  <span className={cashFlow.financing.netFinancing >= 0 ? 'text-green-600' : 'text-red-600'}>
                    AED {cashFlow.financing.netFinancing.toLocaleString()}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Cash Flow Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <img src="/new-dirham-symbol-main/svg/UAE_Dirham_Symbol.svg" alt="AED" className="h-5 w-5" />
              <span>Cash Flow Summary</span>
            </CardTitle>
            <CardDescription>
              Beginning and ending cash positions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="font-medium">Beginning Cash</span>
                <span className="text-blue-600 font-bold">AED {cashFlow.beginningCash.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="font-medium">Net Cash Flow</span>
                <span className={cashFlow.netCashFlow >= 0 ? 'text-green-600' : 'text-red-600'}>
                  AED {cashFlow.netCashFlow.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 text-lg font-bold">
                <span>Ending Cash</span>
                <span className="text-green-600">AED {cashFlow.endingCash.toLocaleString()}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default CashFlow;
