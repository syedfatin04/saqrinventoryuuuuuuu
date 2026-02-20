import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  Package, 
  FileText, 
  TrendingUp, 
  Calendar, 
  Download, 
  Filter,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FadeIn, StaggerContainer } from '@/components/animations';

const SalesReceivables = () => {
  const [activeTab, setActiveTab] = useState('by-customer');
  const [dateRange, setDateRange] = useState('month');

  const salesData = {
    byCustomer: [
      { 
        customer: 'ABC Trading LLC', 
        totalSales: 325000, 
        orders: 45, 
        avgOrderValue: 7222,
        growth: 15.2,
        outstanding: 45000,
        creditLimit: 500000
      },
      { 
        customer: 'XYZ Electronics', 
        totalSales: 275000, 
        orders: 38, 
        avgOrderValue: 7237,
        growth: 8.7,
        outstanding: 28000,
        creditLimit: 300000
      },
      { 
        customer: 'Global Solutions', 
        totalSales: 195000, 
        orders: 28, 
        avgOrderValue: 6964,
        growth: -2.3,
        outstanding: 15000,
        creditLimit: 200000
      },
      { 
        customer: 'Tech Suppliers LLC', 
        totalSales: 145000, 
        orders: 22, 
        avgOrderValue: 6591,
        growth: 22.1,
        outstanding: 12000,
        creditLimit: 150000
      }
    ],
    byProduct: [
      { 
        product: 'Laptop Dell XPS 15', 
        totalSales: 425000, 
        quantity: 85, 
        avgPrice: 5000,
        growth: 18.5,
        topCustomer: 'ABC Trading LLC'
      },
      { 
        product: 'MacBook Pro 14"', 
        totalSales: 285000, 
        quantity: 57, 
        avgPrice: 5000,
        growth: 12.3,
        topCustomer: 'XYZ Electronics'
      },
      { 
        product: 'iPad Pro 12.9"', 
        totalSales: 195000, 
        quantity: 130, 
        avgPrice: 1500,
        growth: -5.2,
        topCustomer: 'Global Solutions'
      }
    ],
    orderFulfillment: [
      { 
        orderNumber: 'SO-2024-001', 
        customer: 'ABC Trading LLC', 
        totalAmount: 25000, 
        fulfilledAmount: 15000,
        pendingAmount: 10000,
        status: 'Partially Fulfilled',
        orderDate: new Date('2024-01-15')
      },
      { 
        orderNumber: 'SO-2024-002', 
        customer: 'XYZ Electronics', 
        totalAmount: 18000, 
        fulfilledAmount: 0,
        pendingAmount: 18000,
        status: 'Pending',
        orderDate: new Date('2024-01-16')
      },
      { 
        orderNumber: 'SO-2024-003', 
        customer: 'Global Solutions', 
        totalAmount: 32000, 
        fulfilledAmount: 32000,
        pendingAmount: 0,
        status: 'Fulfilled',
        orderDate: new Date('2024-01-14')
      }
    ],
    invoiceSummary: {
      totalInvoices: 156,
      totalAmount: 1250000,
      paidAmount: 980000,
      outstandingAmount: 270000,
      overdueAmount: 45000,
      paidPercentage: 78.4,
      overduePercentage: 3.6
    },
    customerBalances: [
      { 
        customer: 'ABC Trading LLC', 
        totalBalance: 45000, 
        current: 35000,
        overdue1to30: 8000,
        overdue31to60: 2000,
        overdue60Plus: 0,
        creditLimit: 500000,
        availableCredit: 455000
      },
      { 
        customer: 'XYZ Electronics', 
        totalBalance: 28000, 
        current: 20000,
        overdue1to30: 5000,
        overdue31to60: 3000,
        overdue60Plus: 0,
        creditLimit: 300000,
        availableCredit: 272000
      },
      { 
        customer: 'Global Solutions', 
        totalBalance: 15000, 
        current: 10000,
        overdue1to30: 3000,
        overdue31to60: 2000,
        overdue60Plus: 0,
        creditLimit: 200000,
        availableCredit: 185000
      }
    ]
  };

  const totalSalesFormatted = (1045000).toLocaleString();
  const outstandingReceivablesFormatted = (270000).toLocaleString();
  const overdueAmountFormatted = (45000).toLocaleString();
  const collectionRateFormatted = "78.4";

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
            <h1 className="text-3xl font-bold text-foreground">Sales & Receivables</h1>
            <p className="text-muted-foreground">Sales analysis and receivables management</p>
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
            </select>
            <Button variant="outline" size="sm" className="gap-2">
              <Download className="w-4 h-4" />
              Export
            </Button>
          </div>
        </div>
      </FadeIn>

      {/* Key Metrics */}
      <StaggerContainer>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <FadeIn delay={0.1}>
            <StatCard
              title="Total Sales"
              value={`AED ${totalSalesFormatted}`}
              subtitle="Selected period"
              icon={<TrendingUp className="w-4 h-4 text-white" />}
              color="bg-green-500"
              trend={12.5}
            />
          </FadeIn>
          
          <FadeIn delay={0.2}>
            <StatCard
              title="Outstanding Receivables"
              value={`AED ${outstandingReceivablesFormatted}`}
              subtitle="To be collected"
              icon={<img src="/new-dirham-symbol-main/svg/UAE_Dirham_Symbol.svg" alt="AED" className="w-4 h-4 object-contain text-white" />}
              color="bg-orange-500"
              trend={-5.2}
            />
          </FadeIn>
          
          <FadeIn delay={0.3}>
            <StatCard
              title="Overdue Amount"
              value={`AED ${overdueAmountFormatted}`}
              subtitle="Requires attention"
              icon={<Clock className="w-4 h-4 text-white" />}
              color="bg-red-500"
              trend={8.7}
            />
          </FadeIn>
          
          <FadeIn delay={0.4}>
            <StatCard
              title="Collection Rate"
              value={`${collectionRateFormatted}%`}
              subtitle="Paid invoices"
              icon={<CheckCircle className="w-4 h-4 text-white" />}
              color="bg-blue-500"
              trend={3.2}
            />
          </FadeIn>
        </div>
      </StaggerContainer>

      {/* Detailed Reports */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="by-customer">By Customer</TabsTrigger>
          <TabsTrigger value="by-product">By Product</TabsTrigger>
          <TabsTrigger value="fulfillment">Order Fulfillment</TabsTrigger>
          <TabsTrigger value="invoices">Invoice Summary</TabsTrigger>
          <TabsTrigger value="balances">Customer Balances</TabsTrigger>
        </TabsList>

        <TabsContent value="by-customer">
          <FadeIn>
            <Card>
              <CardHeader>
                <CardTitle>Sales by Customer</CardTitle>
              </CardHeader>
              <CardContent>
                <StaggerContainer>
                  <div className="space-y-4">
                    {salesData.byCustomer.map((customer, index) => (
                      <motion.div
                        key={customer.customer}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div className="flex items-center gap-4">
                          <div className="p-2 rounded-full bg-blue-100">
                            <Users className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="font-semibold">{customer.customer}</h3>
                            <p className="text-sm text-muted-foreground">
                              {customer.orders} orders • Avg: AED {customer.avgOrderValue.toLocaleString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="font-semibold text-lg">AED {customer.totalSales.toLocaleString()}</p>
                            <div className="flex items-center gap-2">
                              <Badge className={customer.growth > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                                {customer.growth > 0 ? '+' : ''}{customer.growth}%
                              </Badge>
                              <Badge variant="outline">
                                Outstanding: AED {customer.outstanding.toLocaleString()}
                              </Badge>
                            </div>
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

        <TabsContent value="by-product">
          <FadeIn>
            <Card>
              <CardHeader>
                <CardTitle>Sales by Product</CardTitle>
              </CardHeader>
              <CardContent>
                <StaggerContainer>
                  <div className="space-y-4">
                    {salesData.byProduct.map((product, index) => (
                      <motion.div
                        key={product.product}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div className="flex items-center gap-4">
                          <div className="p-2 rounded-full bg-green-100">
                            <Package className="w-5 h-5 text-green-600" />
                          </div>
                          <div>
                            <h3 className="font-semibold">{product.product}</h3>
                            <p className="text-sm text-muted-foreground">
                              {product.quantity} units • Avg: AED {product.avgPrice.toLocaleString()}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Top Customer: {product.topCustomer}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="font-semibold text-lg">AED {product.totalSales.toLocaleString()}</p>
                            <Badge className={product.growth > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                              {product.growth > 0 ? '+' : ''}{product.growth}%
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

        <TabsContent value="fulfillment">
          <FadeIn>
            <Card>
              <CardHeader>
                <CardTitle>Sales Order Fulfillment</CardTitle>
              </CardHeader>
              <CardContent>
                <StaggerContainer>
                  <div className="space-y-4">
                    {salesData.orderFulfillment.map((order, index) => (
                      <motion.div
                        key={order.orderNumber}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div className="flex items-center gap-4">
                          <div className="p-2 rounded-full bg-purple-100">
                            <FileText className="w-5 h-5 text-purple-600" />
                          </div>
                          <div>
                            <h3 className="font-semibold">{order.orderNumber}</h3>
                            <p className="text-sm text-muted-foreground">{order.customer}</p>
                            <p className="text-sm text-muted-foreground">
                              {order.orderDate.toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="font-semibold">AED {order.totalAmount.toLocaleString()}</p>
                            <div className="flex items-center gap-2">
                              <Badge className={
                                order.status === 'Fulfilled' ? 'bg-green-100 text-green-800' :
                                order.status === 'Partially Fulfilled' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }>
                                {order.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Fulfilled: AED {order.fulfilledAmount.toLocaleString()}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Pending: AED {order.pendingAmount.toLocaleString()}
                            </p>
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

        <TabsContent value="invoices">
          <FadeIn>
            <Card>
              <CardHeader>
                <CardTitle>Invoice Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-4 bg-green-50 rounded-lg">
                    <h3 className="font-semibold text-green-800 mb-2">Invoice Overview</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Total Invoices</span>
                        <span className="font-medium">{salesData.invoiceSummary.totalInvoices}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Total Amount</span>
                        <span className="font-medium">AED {salesData.invoiceSummary.totalAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Paid Amount</span>
                        <span className="font-medium text-green-600">AED {salesData.invoiceSummary.paidAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Outstanding</span>
                        <span className="font-medium text-orange-600">AED {salesData.invoiceSummary.outstandingAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Overdue</span>
                        <span className="font-medium text-red-600">AED {salesData.invoiceSummary.overdueAmount.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h3 className="font-semibold text-blue-800 mb-2">Collection Metrics</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Collection Rate</span>
                        <span className="font-medium">{salesData.invoiceSummary.paidPercentage}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Overdue Rate</span>
                        <span className="font-medium text-red-600">{salesData.invoiceSummary.overduePercentage}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Avg Collection Days</span>
                        <span className="font-medium">28 days</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Best Customer</span>
                        <span className="font-medium">ABC Trading LLC</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </FadeIn>
        </TabsContent>

        <TabsContent value="balances">
          <FadeIn>
            <Card>
              <CardHeader>
                <CardTitle>Customer Balance Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <StaggerContainer>
                  <div className="space-y-4">
                    {salesData.customerBalances.map((balance, index) => (
                      <motion.div
                        key={balance.customer}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="p-4 border rounded-lg"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-full bg-orange-100">
                              <img src="/new-dirham-symbol-main/svg/UAE_Dirham_Symbol.svg" alt="AED" className="w-5 h-5 object-contain text-orange-600" />
                            </div>
                            <div>
                              <h3 className="font-semibold">{balance.customer}</h3>
                              <p className="text-sm text-muted-foreground">
                                Credit Limit: AED {balance.creditLimit.toLocaleString()}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-lg">AED {balance.totalBalance.toLocaleString()}</p>
                            <Badge variant="outline">
                              Available: AED {balance.availableCredit.toLocaleString()}
                            </Badge>
                          </div>
                        </div>
                        <div className="grid grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Current</p>
                            <p className="font-medium">AED {balance.current.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">1-30 Days</p>
                            <p className="font-medium text-yellow-600">AED {balance.overdue1to30.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">31-60 Days</p>
                            <p className="font-medium text-orange-600">AED {balance.overdue31to60.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">60+ Days</p>
                            <p className="font-medium text-red-600">AED {balance.overdue60Plus.toLocaleString()}</p>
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

export default SalesReceivables;
