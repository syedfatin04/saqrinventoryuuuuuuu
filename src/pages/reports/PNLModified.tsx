import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  Download, 
  Filter,
  DollarSign,
  PieChart,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FadeIn, StaggerContainer } from '@/components/animations';

const PNLModified = () => {
  const [activeTab, setActiveTab] = useState('summary');
  const [dateRange, setDateRange] = useState('month');
  const [customDateRange, setCustomDateRange] = useState({ start: '', end: '' });

  const pnlData = {
    summary: {
      totalRevenue: 1250000,
      totalExpenses: 485000,
      grossProfit: 765000,
      netProfit: 765000,
      grossMargin: 61.2,
      netMargin: 61.2,
      growth: 23.7
    },
    revenueBreakdown: [
      { category: 'Product Sales', amount: 950000, percentage: 76.0, growth: 18.5 },
      { category: 'Service Revenue', amount: 185000, percentage: 14.8, growth: 32.1 },
      { category: 'Other Income', amount: 115000, percentage: 9.2, growth: 45.2 }
    ],
    expenseBreakdown: [
      { category: 'Cost of Goods Sold', amount: 285000, percentage: 58.8, growth: -6.2 },
      { category: 'Operating Expenses', amount: 95000, percentage: 19.6, growth: -10.5 },
      { category: 'Marketing & Sales', amount: 45000, percentage: 9.3, growth: -15.3 },
      { category: 'Administrative', amount: 35000, percentage: 7.2, growth: 5.8 },
      { category: 'Other Expenses', amount: 25000, percentage: 5.1, growth: -8.5 }
    ],
    monthly: [
      { month: 'Jan', revenue: 95000, expenses: 42000, profit: 53000, margin: 55.8 },
      { month: 'Feb', revenue: 108000, expenses: 38000, profit: 70000, margin: 64.8 },
      { month: 'Mar', revenue: 125000, expenses: 45000, profit: 80000, margin: 64.0 },
      { month: 'Apr', revenue: 118000, expenses: 41000, profit: 77000, margin: 65.3 },
      { month: 'May', revenue: 135000, expenses: 39000, profit: 96000, margin: 71.1 },
      { month: 'Jun', revenue: 142000, expenses: 40000, profit: 102000, margin: 71.8 }
    ],
    quarterly: [
      { quarter: 'Q1', revenue: 328000, expenses: 125000, profit: 203000, margin: 62.0 },
      { quarter: 'Q2', revenue: 395000, expenses: 120000, profit: 275000, margin: 69.6 },
      { quarter: 'Q3', revenue: 365000, expenses: 130000, profit: 235000, margin: 64.4 },
      { quarter: 'Q4', revenue: 462000, expenses: 110000, profit: 352000, margin: 76.2 }
    ]
  };

  const StatCard = ({ title, value, subtitle, icon, color, trend }: {
    title: string;
    value: string | number;
    subtitle?: string;
    icon: React.ReactNode;
    color: string;
    trend?: number;
  }) => (
    <motion.div
      whileHover={{ y: -5, boxShadow: "0 10px 30px -10px rgba(0,0,0,0.1)" }}
      transition={{ duration: 0.2 }}
    >
      <Card className="h-full">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {title}
          </CardTitle>
          <div className={`p-2 rounded-full ${color}`}>
            {icon}
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{value}</div>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          {trend !== undefined && (
            <div className="flex items-center text-xs text-muted-foreground mt-2">
              {trend > 0 ? (
                <ArrowUpRight className="mr-1 h-3 w-3 text-green-600" />
              ) : (
                <ArrowDownRight className="mr-1 h-3 w-3 text-red-600" />
              )}
              <span className={trend > 0 ? 'text-green-600' : 'text-red-600'}>
                {Math.abs(trend).toFixed(1)}%
              </span>
              vs last period
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );

  return (
    <div className="space-y-6">
      <FadeIn>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Profit & Loss (Modified)</h1>
            <p className="text-muted-foreground">Enhanced P&L analysis with detailed breakdowns</p>
          </div>
          <div className="flex items-center gap-2">
            <select 
              className="px-3 py-2 border rounded-md text-sm"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
            >
              <option value="month">This Month</option>
              <option value="quarter">This Quarter</option>
              <option value="year">This Year</option>
              <option value="custom">Custom Range</option>
            </select>
            <Button variant="outline" size="sm" className="gap-2">
              <Download className="w-4 h-4" />
              Export
            </Button>
          </div>
        </div>
      </FadeIn>

      {/* Date Range Selection */}
      {dateRange === 'custom' && (
        <FadeIn delay={0.1}>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Custom Date Range</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <input 
                    type="date" 
                    className="px-3 py-2 border rounded-md"
                    value={customDateRange.start}
                    onChange={(e) => setCustomDateRange({...customDateRange, start: e.target.value})}
                  />
                  <span className="text-muted-foreground">to</span>
                  <input 
                    type="date" 
                    className="px-3 py-2 border rounded-md"
                    value={customDateRange.end}
                    onChange={(e) => setCustomDateRange({...customDateRange, end: e.target.value})}
                  />
                </div>
                <Button size="sm">Apply</Button>
              </div>
            </CardContent>
          </Card>
        </FadeIn>
      )}

      {/* Key Metrics */}
      <StaggerContainer>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <FadeIn delay={0.1}>
            <StatCard
              title="Total Revenue"
              value={`AED ${pnlData.summary.totalRevenue.toLocaleString()}`}
              subtitle="Selected period"
              icon={<TrendingUp className="w-4 h-4 text-white" />}
              color="bg-green-500"
              trend={23.7}
            />
          </FadeIn>
          
          <FadeIn delay={0.2}>
            <StatCard
              title="Total Expenses"
              value={`AED ${pnlData.summary.totalExpenses.toLocaleString()}`}
              subtitle="Selected period"
              icon={<TrendingDown className="w-4 h-4 text-white" />}
              color="bg-red-500"
              trend={-8.3}
            />
          </FadeIn>
          
          <FadeIn delay={0.3}>
            <StatCard
              title="Net Profit"
              value={`AED ${pnlData.summary.netProfit.toLocaleString()}`}
              subtitle="Selected period"
              icon={<img src="/new-dirham-symbol-main/svg/UAE_Dirham_Symbol.svg" alt="AED" className="w-4 h-4 object-contain text-white" />}
              color="bg-blue-500"
              trend={45.2}
            />
          </FadeIn>
          
          <FadeIn delay={0.4}>
            <StatCard
              title="Net Margin"
              value={`${pnlData.summary.netMargin.toFixed(1)}%`}
              subtitle="Profitability ratio"
              icon={<PieChart className="w-4 h-4 text-white" />}
              color="bg-purple-500"
              trend={12.8}
            />
          </FadeIn>
        </div>
      </StaggerContainer>

      {/* P&L Summary */}
      <FadeIn delay={0.5}>
        <Card>
          <CardHeader>
            <CardTitle>Profit & Loss Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-4 bg-green-50 rounded-lg">
                  <h3 className="font-semibold text-green-800 mb-2">Revenue</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Product Sales</span>
                      <span className="font-medium">AED 950,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Service Revenue</span>
                      <span className="font-medium">AED 185,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Other Income</span>
                      <span className="font-medium">AED 115,000</span>
                    </div>
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between font-semibold">
                        <span>Total Revenue</span>
                        <span>AED 1,250,000</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 bg-red-50 rounded-lg">
                  <h3 className="font-semibold text-red-800 mb-2">Expenses</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Cost of Goods Sold</span>
                      <span className="font-medium">AED 285,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Operating Expenses</span>
                      <span className="font-medium">AED 95,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Marketing & Sales</span>
                      <span className="font-medium">AED 45,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Administrative</span>
                      <span className="font-medium">AED 35,000</span>
                    </div>
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between font-semibold">
                        <span>Total Expenses</span>
                        <span>AED 485,000</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h3 className="font-semibold text-blue-800 mb-2">Profitability</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Gross Profit</span>
                      <span className="font-medium">AED 965,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Gross Margin</span>
                      <span className="font-medium">77.2%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Net Profit</span>
                      <span className="font-medium">AED 765,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Net Margin</span>
                      <span className="font-medium">61.2%</span>
                    </div>
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between font-semibold">
                        <span>Profit Growth</span>
                        <span className="text-green-600">+23.7%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </FadeIn>

      {/* Detailed Reports */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
          <TabsTrigger value="trend">Trend Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="revenue">
          <FadeIn>
            <Card>
              <CardHeader>
                <CardTitle>Revenue Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <StaggerContainer>
                  <div className="space-y-4">
                    {pnlData.revenueBreakdown.map((item, index) => (
                      <motion.div
                        key={item.category}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div className="flex items-center gap-4">
                          <div className="p-2 rounded-full bg-green-100">
                            <TrendingUp className="w-5 h-5 text-green-600" />
                          </div>
                          <div>
                            <h3 className="font-semibold">{item.category}</h3>
                            <p className="text-sm text-muted-foreground">{item.percentage}% of total revenue</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="font-semibold text-lg">AED {item.amount.toLocaleString()}</p>
                            <Badge className={item.growth > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                              {item.growth > 0 ? '+' : ''}{item.growth}%
                            </Badge>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </StaggerContainer>
              </CardContent>
            </Card>
          </FadeIn>
        </TabsContent>

        <TabsContent value="expenses">
          <FadeIn>
            <Card>
              <CardHeader>
                <CardTitle>Expense Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <StaggerContainer>
                  <div className="space-y-4">
                    {pnlData.expenseBreakdown.map((item, index) => (
                      <motion.div
                        key={item.category}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div className="flex items-center gap-4">
                          <div className="p-2 rounded-full bg-red-100">
                            <TrendingDown className="w-5 h-5 text-red-600" />
                          </div>
                          <div>
                            <h3 className="font-semibold">{item.category}</h3>
                            <p className="text-sm text-muted-foreground">{item.percentage}% of total expenses</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="font-semibold text-lg">AED {item.amount.toLocaleString()}</p>
                            <Badge className={item.growth > 0 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}>
                              {item.growth > 0 ? '+' : ''}{item.growth}%
                            </Badge>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </StaggerContainer>
              </CardContent>
            </Card>
          </FadeIn>
        </TabsContent>

        <TabsContent value="trend">
          <FadeIn>
            <Card>
              <CardHeader>
                <CardTitle>Monthly P&L Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <StaggerContainer>
                  <div className="space-y-4">
                    {pnlData.monthly.map((month, index) => (
                      <motion.div
                        key={month.month}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div className="flex items-center gap-4">
                          <div className="p-2 rounded-full bg-purple-100">
                            <BarChart3 className="w-5 h-5 text-purple-600" />
                          </div>
                          <div>
                            <h3 className="font-semibold">{month.month}</h3>
                            <p className="text-sm text-muted-foreground">Margin: {month.margin.toFixed(1)}%</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="text-right">
                            <p className="text-sm text-green-600">Revenue: AED {month.revenue.toLocaleString()}</p>
                            <p className="text-sm text-red-600">Expenses: AED {month.expenses.toLocaleString()}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-lg">AED {month.profit.toLocaleString()}</p>
                            <Badge className="bg-blue-100 text-blue-800">
                              Profit
                            </Badge>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </StaggerContainer>
              </CardContent>
            </Card>
          </FadeIn>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PNLModified;
