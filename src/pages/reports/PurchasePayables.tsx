import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Building2, 
  Package, 
  Receipt, 
  TrendingDown, 
  Calendar, 
  Download, 
  Filter,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Truck,
  Clock,
  CheckCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FadeIn, StaggerContainer } from '@/components/animations';

const PurchasePayables = () => {
  const [activeTab, setActiveTab] = useState('po-summary');
  const [dateRange, setDateRange] = useState('month');

  const purchaseData = {
    poSummary: {
      totalPOs: 89,
      totalAmount: 485000,
      pendingPOs: 12,
      pendingAmount: 85000,
      partiallyReceived: 8,
      fullyReceived: 69,
      avgPOValue: 5449
    },
    byVendor: [
      { 
        vendor: 'Tech Suppliers LLC', 
        totalPurchases: 185000, 
        poCount: 28, 
        avgPOValue: 6607,
        growth: -5.2,
        outstanding: 45000,
        paymentTerms: 'Net 30'
      },
      { 
        vendor: 'Global Hardware Inc', 
        totalPurchases: 125000, 
        poCount: 18, 
        avgPOValue: 6944,
        growth: -12.8,
        outstanding: 28000,
        paymentTerms: 'Net 45'
      },
      { 
        vendor: 'Office Supplies Co', 
        totalPurchases: 75000, 
        poCount: 45, 
        avgPOValue: 1667,
        growth: 2.1,
        outstanding: 12000,
        paymentTerms: 'Net 15'
      }
    ],
    goodsReceived: [
      { 
        poNumber: 'PO-2024-001', 
        vendor: 'Tech Suppliers LLC', 
        totalAmount: 25000, 
        receivedAmount: 25000,
        pendingAmount: 0,
        status: 'Fully Received',
        receivedDate: new Date('2024-01-15')
      },
      { 
        poNumber: 'PO-2024-002', 
        vendor: 'Global Hardware Inc', 
        totalAmount: 18000, 
        receivedAmount: 12000,
        pendingAmount: 6000,
        status: 'Partially Received',
        receivedDate: new Date('2024-01-16')
      },
      { 
        poNumber: 'PO-2024-003', 
        vendor: 'Office Supplies Co', 
        totalAmount: 8000, 
        receivedAmount: 0,
        pendingAmount: 8000,
        status: 'Pending',
        receivedDate: null
      }
    ],
    vendorBalances: {
      totalPayables: 270000,
      current: 180000,
      overdue1to30: 45000,
      overdue31to60: 30000,
      overdue60Plus: 15000,
      topVendors: [
        { vendor: 'Tech Suppliers LLC', balance: 45000, overdue: 12000 },
        { vendor: 'Global Hardware Inc', balance: 28000, overdue: 8000 },
        { vendor: 'Office Supplies Co', balance: 15000, overdue: 0 }
      ]
    },
    billDetails: {
      totalBills: 156,
      totalAmount: 485000,
      paidAmount: 215000,
      unpaidAmount: 270000,
      paidPercentage: 44.3,
      avgPaymentDays: 35
    }
  };

  const totalPurchasesFormatted = (485000).toLocaleString();
  const outstandingPayablesFormatted = (270000).toLocaleString();
  const pendingPOsFormatted = purchaseData.poSummary.pendingPOs.toString();
  const paymentRateFormatted = purchaseData.billDetails.paidPercentage.toString();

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
                <ArrowUpRight className="mr-1 h-3 w-3 text-red-600" />
              ) : (
                <ArrowDownRight className="mr-1 h-3 w-3 text-green-600" />
              )}
              <span className={trend > 0 ? 'text-red-600' : 'text-green-600'}>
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
            <h1 className="text-3xl font-bold text-foreground">Purchase & Payables</h1>
            <p className="text-muted-foreground">Purchase analysis and payables management</p>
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
              title="Total Purchases"
              value={`AED ${totalPurchasesFormatted}`}
              subtitle="Selected period"
              icon={<Package className="w-4 h-4 text-white" />}
              color="bg-blue-500"
              trend={-8.3}
            />
          </FadeIn>
          
          <FadeIn delay={0.2}>
            <StatCard
              title="Outstanding Payables"
              value={`AED ${outstandingPayablesFormatted}`}
              subtitle="To be paid"
              icon={<img src="/new-dirham-symbol-main/svg/UAE_Dirham_Symbol.svg" alt="AED" className="w-4 h-4 object-contain text-white" />}
              color="bg-orange-500"
              trend={-5.2}
            />
          </FadeIn>
          
          <FadeIn delay={0.3}>
            <StatCard
              title="Pending POs"
              value={pendingPOsFormatted}
              subtitle="Awaiting fulfillment"
              icon={<Clock className="w-4 h-4 text-white" />}
              color="bg-yellow-500"
              trend={-15.3}
            />
          </FadeIn>
          
          <FadeIn delay={0.4}>
            <StatCard
              title="Payment Rate"
              value={`${paymentRateFormatted}%`}
              subtitle="Bills paid on time"
              icon={<CheckCircle className="w-4 h-4 text-white" />}
              color="bg-green-500"
              trend={8.7}
            />
          </FadeIn>
        </div>
      </StaggerContainer>

      {/* Detailed Reports */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="po-summary">PO Summary</TabsTrigger>
          <TabsTrigger value="by-vendor">By Vendor</TabsTrigger>
          <TabsTrigger value="goods-received">Goods Received</TabsTrigger>
          <TabsTrigger value="vendor-balances">Vendor Balances</TabsTrigger>
          <TabsTrigger value="bill-details">Bill Details</TabsTrigger>
        </TabsList>

        <TabsContent value="po-summary">
          <FadeIn>
            <Card>
              <CardHeader>
                <CardTitle>Purchase Order Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h3 className="font-semibold text-blue-800 mb-2">PO Overview</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Total POs</span>
                        <span className="font-medium">{purchaseData.poSummary.totalPOs}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Total Amount</span>
                        <span className="font-medium">AED {purchaseData.poSummary.totalAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Average PO Value</span>
                        <span className="font-medium">AED {purchaseData.poSummary.avgPOValue.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg">
                    <h3 className="font-semibold text-green-800 mb-2">PO Status</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Fully Received</span>
                        <span className="font-medium text-green-600">{purchaseData.poSummary.fullyReceived}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Partially Received</span>
                        <span className="font-medium text-yellow-600">{purchaseData.poSummary.partiallyReceived}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Pending</span>
                        <span className="font-medium text-red-600">{purchaseData.poSummary.pendingPOs}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Pending Amount</span>
                        <span className="font-medium text-red-600">AED {purchaseData.poSummary.pendingAmount.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </FadeIn>
        </TabsContent>

        <TabsContent value="by-vendor">
          <FadeIn>
            <Card>
              <CardHeader>
                <CardTitle>Purchases by Vendor</CardTitle>
              </CardHeader>
              <CardContent>
                <StaggerContainer>
                  <div className="space-y-4">
                    {purchaseData.byVendor.map((vendor, index) => (
                      <motion.div
                        key={vendor.vendor}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div className="flex items-center gap-4">
                          <div className="p-2 rounded-full bg-blue-100">
                            <Building2 className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="font-semibold">{vendor.vendor}</h3>
                            <p className="text-sm text-muted-foreground">
                              {vendor.poCount} POs • Avg: AED {vendor.avgPOValue.toLocaleString()}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Terms: {vendor.paymentTerms}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="font-semibold text-lg">AED {vendor.totalPurchases.toLocaleString()}</p>
                            <div className="flex items-center gap-2">
                              <Badge className={vendor.growth > 0 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}>
                                {vendor.growth > 0 ? '+' : ''}{vendor.growth}%
                              </Badge>
                              <Badge variant="outline">
                                Outstanding: AED {vendor.outstanding.toLocaleString()}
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

        <TabsContent value="goods-received">
          <FadeIn>
            <Card>
              <CardHeader>
                <CardTitle>Goods Received / Receive History</CardTitle>
              </CardHeader>
              <CardContent>
                <StaggerContainer>
                  <div className="space-y-4">
                    {purchaseData.goodsReceived.map((grn, index) => (
                      <motion.div
                        key={grn.poNumber}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div className="flex items-center gap-4">
                          <div className="p-2 rounded-full bg-green-100">
                            <Truck className="w-5 h-5 text-green-600" />
                          </div>
                          <div>
                            <h3 className="font-semibold">{grn.poNumber}</h3>
                            <p className="text-sm text-muted-foreground">{grn.vendor}</p>
                            {grn.receivedDate && (
                              <p className="text-sm text-muted-foreground">
                                Received: {grn.receivedDate.toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="font-semibold">AED {grn.totalAmount.toLocaleString()}</p>
                            <div className="flex items-center gap-2">
                              <Badge className={
                                grn.status === 'Fully Received' ? 'bg-green-100 text-green-800' :
                                grn.status === 'Partially Received' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }>
                                {grn.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Received: AED {grn.receivedAmount.toLocaleString()}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Pending: AED {grn.pendingAmount.toLocaleString()}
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

        <TabsContent value="vendor-balances">
          <FadeIn>
            <Card>
              <CardHeader>
                <CardTitle>Vendor Balance Summary / Outstanding Payables</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-4 bg-orange-50 rounded-lg">
                    <h3 className="font-semibold text-orange-800 mb-2">Payables Overview</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Total Payables</span>
                        <span className="font-medium">AED {purchaseData.vendorBalances.totalPayables.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Current</span>
                        <span className="font-medium text-green-600">AED {purchaseData.vendorBalances.current.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">1-30 Days Overdue</span>
                        <span className="font-medium text-yellow-600">AED {purchaseData.vendorBalances.overdue1to30.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">31-60 Days Overdue</span>
                        <span className="font-medium text-orange-600">AED {purchaseData.vendorBalances.overdue31to60.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">60+ Days Overdue</span>
                        <span className="font-medium text-red-600">AED {purchaseData.vendorBalances.overdue60Plus.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h3 className="font-semibold text-blue-800 mb-2">Top Vendors by Balance</h3>
                    <div className="space-y-2">
                      {purchaseData.vendorBalances.topVendors.map((vendor, index) => (
                        <div key={vendor.vendor} className="flex justify-between">
                          <span className="text-sm">{vendor.vendor}</span>
                          <div className="text-right">
                            <span className="font-medium">AED {vendor.balance.toLocaleString()}</span>
                            {vendor.overdue > 0 && (
                              <span className="text-red-600 ml-2">(Overdue: AED {vendor.overdue.toLocaleString()})</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </FadeIn>
        </TabsContent>

        <TabsContent value="bill-details">
          <FadeIn>
            <Card>
              <CardHeader>
                <CardTitle>Bill Details / Payments Made</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <h3 className="font-semibold text-purple-800 mb-2">Bill Overview</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Total Bills</span>
                        <span className="font-medium">{purchaseData.billDetails.totalBills}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Total Amount</span>
                        <span className="font-medium">AED {purchaseData.billDetails.totalAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Paid Amount</span>
                        <span className="font-medium text-green-600">AED {purchaseData.billDetails.paidAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Unpaid Amount</span>
                        <span className="font-medium text-orange-600">AED {purchaseData.billDetails.unpaidAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Payment Rate</span>
                        <span className="font-medium">{purchaseData.billDetails.paidPercentage}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Avg Payment Days</span>
                        <span className="font-medium">{purchaseData.billDetails.avgPaymentDays} days</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-semibold text-gray-800 mb-2">Payment Analysis</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">On-Time Payments</span>
                        <span className="font-medium text-green-600">68%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Late Payments</span>
                        <span className="font-medium text-red-600">32%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Early Payment Discounts</span>
                        <span className="font-medium text-green-600">AED 12,500</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Late Payment Fees</span>
                        <span className="font-medium text-red-600">AED 3,200</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Best Payment Terms</span>
                        <span className="font-medium">Net 15</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Worst Payment Terms</span>
                        <span className="font-medium">Net 60</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </FadeIn>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PurchasePayables;
