import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  Calendar,
  Download,
  Printer,
  Share2,
  RefreshCw,
  Search,
  Filter,
  DollarSign,
  Users,
  Package,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  BarChart3,
  PieChart as PieChartIcon,
  Receipt,
  CreditCard,
  Target,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { getMockData } from '@/lib/mockData';
import { useToast } from '@/hooks/use-toast';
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
  AreaChart,
  Area,
} from 'recharts';

type IncomeRow = {
  id: string;
  date: string;
  customer: string;
  invoiceNumber: string;
  amount: number;
  category: string;
  paymentMethod: string;
  status: 'Paid' | 'Pending' | 'Overdue';
};

const Income = () => {
  const { toast } = useToast();

  const [isLoading, setIsLoading] = useState(false);
  const [rows, setRows] = useState<IncomeRow[]>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | IncomeRow['status']>('all');
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });

  const [selectedRow, setSelectedRow] = useState<IncomeRow | null>(null);

  const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899'];

  useEffect(() => {
    load();
  }, [dateRange]);

  const load = () => {
    setIsLoading(true);
    const data = getMockData();
    const invoices = (data.invoices || []) as any[];
    const customers = (data.customers || []) as any[];

    const mapped: IncomeRow[] = invoices.map((inv) => {
      const customer = customers.find((c) => c.id === inv.customerId) || {};
      const status = inv.status === 'paid' ? 'Paid' : inv.status === 'pending' ? 'Pending' : 'Overdue';
      const category = inv.category || 'Sales';
      const paymentMethod = inv.paymentMethod || 'Cash';

      return {
        id: inv.id,
        date: inv.date || inv.createdAt || new Date().toISOString(),
        customer: customer.name || customer.companyName || 'Unknown',
        invoiceNumber: inv.invoiceNumber || inv.number || inv.id,
        amount: Number(inv.total || inv.amount || 0),
        category,
        paymentMethod,
        status,
      };
    });

    setRows(mapped.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    setTimeout(() => setIsLoading(false), 250);
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const startDate = new Date(dateRange.startDate);
    const endDate = new Date(dateRange.endDate);

    return rows.filter((r) => {
      const matchesQuery = !q || r.customer.toLowerCase().includes(q) || r.invoiceNumber.toLowerCase().includes(q);
      const matchesCategory = categoryFilter === 'all' || r.category === categoryFilter;
      const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
      const matchesDate = new Date(r.date) >= startDate && new Date(r.date) <= endDate;
      return matchesQuery && matchesCategory && matchesStatus && matchesDate;
    });
  }, [rows, searchQuery, categoryFilter, statusFilter, dateRange]);

  const totals = useMemo(() => {
    const totalIncome = filtered.reduce((sum, r) => sum + r.amount, 0);
    const paidIncome = filtered.filter((r) => r.status === 'Paid').reduce((sum, r) => sum + r.amount, 0);
    const pendingIncome = filtered.filter((r) => r.status === 'Pending').reduce((sum, r) => sum + r.amount, 0);
    const overdueIncome = filtered.filter((r) => r.status === 'Overdue').reduce((sum, r) => sum + r.amount, 0);

    const customerTotals = new Map<string, number>();
    filtered.forEach((r) => customerTotals.set(r.customer, (customerTotals.get(r.customer) || 0) + r.amount));
    const topCustomer = Array.from(customerTotals.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';

    const avgInvoice = filtered.length > 0 ? totalIncome / filtered.length : 0;

    return { totalIncome, paidIncome, pendingIncome, overdueIncome, topCustomer, avgInvoice };
  }, [filtered]);

  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, { count: number; value: number }>();
    filtered.forEach((r) => {
      const existing = map.get(r.category) || { count: 0, value: 0 };
      map.set(r.category, { count: existing.count + 1, value: existing.value + r.amount });
    });
    const arr = Array.from(map.entries()).map(([name, v]) => ({ name, ...v }));
    return arr.sort((a, b) => b.value - a.value);
  }, [filtered]);

  const monthlyTrend = useMemo(() => {
    const map = new Map<string, number>();
    filtered.forEach((r) => {
      const month = new Date(r.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      map.set(month, (map.get(month) || 0) + r.amount);
    });
    const arr = Array.from(map.entries()).map(([month, value]) => ({ month, value }));
    return arr.sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime());
  }, [filtered]);

  const topCustomers = useMemo(() => {
    const map = new Map<string, number>();
    filtered.forEach((r) => map.set(r.customer, (map.get(r.customer) || 0) + r.amount));
    const arr = Array.from(map.entries())
      .map(([customer, value]) => ({ customer, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
    return arr;
  }, [filtered]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AE', {
      style: 'currency',
      currency: 'AED',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const statusBadge = (status: IncomeRow['status']) => {
    switch (status) {
      case 'Paid':
        return <Badge className="bg-green-100 text-green-800">Paid</Badge>;
      case 'Pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case 'Overdue':
        return <Badge className="bg-red-100 text-red-800">Overdue</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const handleExport = () => {
    toast({
      title: 'Export Started',
      description: 'Income report is being exported…',
    });
  };

  const handlePrint = () => window.print();

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Income Report',
          text: 'Income report',
          url: window.location.href,
        });
      } catch {
        // ignore
      }
    } else {
      toast({
        title: 'Share Not Supported',
        description: 'Your browser does not support sharing.',
      });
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
          <h1 className="text-3xl font-bold text-foreground">Income</h1>
          <p className="text-muted-foreground">Revenue streams, trends, and customer contributions</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={load} disabled={isLoading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-2" />
            Print
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" size="sm" onClick={handleShare}>
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Filters</CardTitle>
            <CardDescription>Search and segment income data</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="search">Search</Label>
                <div className="relative">
                  <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    id="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by customer or invoice"
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="Sales">Sales</SelectItem>
                    <SelectItem value="Services">Services</SelectItem>
                    <SelectItem value="Licensing">Licensing</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="Paid">Paid</SelectItem>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="Overdue">Overdue</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Date Range</Label>
                <div className="space-y-2">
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
                  <div className="flex gap-2">
                    <Input
                      type="date"
                      value={dateRange.startDate}
                      onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
                      className="flex-1"
                    />
                    <Input
                      type="date"
                      value={dateRange.endDate}
                      onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
                      className="flex-1"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="pt-4 flex flex-wrap gap-2">
              <Badge variant="outline">Showing {filtered.length} records</Badge>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* KPI */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Income</CardTitle>
            <img
              src="/new-dirham-symbol-main/svg/UAE_Dirham_Symbol.svg"
              alt="AED"
              className="h-4 w-4 object-contain text-green-600"
            />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totals.totalIncome)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="w-3 h-3 mr-1 text-green-600" />
              +12.5% vs last period
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-green-100" />
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Paid Income</CardTitle>
            <CreditCard className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{formatCurrency(totals.paidIncome)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <ArrowUpRight className="w-3 h-3 mr-1 text-green-600" />
              +9.8% vs last period
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-100" />
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending</CardTitle>
            <Receipt className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{formatCurrency(totals.pendingIncome)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <ArrowDownRight className="w-3 h-3 mr-1 text-red-600" />
              -3.2% vs last period
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-yellow-100" />
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Top Customer</CardTitle>
            <Users className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{totals.topCustomer}</div>
            <div className="text-xs text-muted-foreground">Avg invoice: {formatCurrency(totals.avgInvoice)}</div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-purple-100" />
        </Card>
      </motion.div>

      {/* Charts */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="space-y-6"
      >
        {/* Income Analysis Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Income Analysis Overview</CardTitle>
            <CardDescription>Monthly income breakdown by status and category</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend />
                <Bar dataKey="value" fill="#10b981" name="Total Income" />
                <Bar dataKey="paid" fill="#3b82f6" name="Paid Income" />
                <Bar dataKey="pending" fill="#f59e0b" name="Pending Income" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Trend</CardTitle>
              <CardDescription>Income over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={320}>
                <AreaChart data={monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(v: number) => formatCurrency(v)} />
                  <Area type="monotone" dataKey="value" stroke="#10b981" fill="#10b981" fillOpacity={0.25} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Category Breakdown</CardTitle>
              <CardDescription>Income by category</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={320}>
                <PieChart>
                  <Pie
                    data={categoryBreakdown}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={90}
                    dataKey="value"
                  >
                    {categoryBreakdown.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => formatCurrency(v)} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <Card>
          <CardHeader>
            <CardTitle>Top Customers by Revenue</CardTitle>
            <CardDescription>Biggest revenue contributors</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={topCustomers}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="customer" />
                <YAxis />
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
                <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>

      {/* Table */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2"><Receipt className="w-4 h-4" /> Income Records</span>
              <Badge variant="outline">{filtered.length} rows</Badge>
            </CardTitle>
            <CardDescription>Invoice-level income with status and payment method</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left">
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Date</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Invoice</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Customer</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Category</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Amount</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Payment</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Status</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.slice(0, 50).map((r) => (
                    <tr key={r.id} className="border-b hover:bg-muted/40">
                      <td className="py-3 px-2 text-sm">{new Date(r.date).toLocaleDateString()}</td>
                      <td className="py-3 px-2 text-sm font-mono">{r.invoiceNumber}</td>
                      <td className="py-3 px-2 text-sm font-medium">{r.customer}</td>
                      <td className="py-3 px-2 text-sm">{r.category}</td>
                      <td className="py-3 px-2 text-sm font-semibold text-green-700">{formatCurrency(r.amount)}</td>
                      <td className="py-3 px-2 text-sm">{r.paymentMethod}</td>
                      <td className="py-3 px-2">{statusBadge(r.status)}</td>
                      <td className="py-3 px-2">
                        <Button variant="outline" size="sm" onClick={() => setSelectedRow(r)}>
                          <Eye className="w-4 h-4 mr-2" />
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filtered.length > 50 && (
              <div className="pt-3 text-sm text-muted-foreground">Showing first 50 rows. Refine filters to narrow results.</div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Details Dialog */}
      <Dialog open={!!selectedRow} onOpenChange={() => setSelectedRow(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Income Record Details</DialogTitle>
          </DialogHeader>
          {selectedRow && (
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xl font-semibold">{selectedRow.invoiceNumber}</div>
                  <div className="text-sm text-muted-foreground">Date: {new Date(selectedRow.date).toLocaleDateString()}</div>
                </div>
                {statusBadge(selectedRow.status)}
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground">Customer</div>
                  <div className="font-semibold">{selectedRow.customer}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Category</div>
                  <div className="font-semibold">{selectedRow.category}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Amount</div>
                  <div className="font-semibold text-green-700">{formatCurrency(selectedRow.amount)}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Payment Method</div>
                  <div className="font-semibold">{selectedRow.paymentMethod}</div>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setSelectedRow(null)}>Close</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Income;
