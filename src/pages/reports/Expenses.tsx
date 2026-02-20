import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingDown,
  Calendar,
  Download,
  Printer,
  Share2,
  RefreshCw,
  Search,
  DollarSign,
  Building2,
  Receipt,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  PieChart as PieChartIcon,
  BarChart3,
  CreditCard,
  AlertTriangle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
  AreaChart,
  Area,
} from 'recharts';

type ExpenseRow = {
  id: string;
  date: string;
  vendor: string;
  billNumber: string;
  amount: number;
  category: string;
  paymentMethod: string;
  status: 'Paid' | 'Pending' | 'Overdue';
};

const Expenses = () => {
  const { toast } = useToast();

  const [isLoading, setIsLoading] = useState(false);
  const [rows, setRows] = useState<ExpenseRow[]>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ExpenseRow['status']>('all');
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });

  const [selectedRow, setSelectedRow] = useState<ExpenseRow | null>(null);

  const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899'];

  useEffect(() => {
    load();
  }, [dateRange]);

  const load = () => {
    setIsLoading(true);
    const data = getMockData();

    // Try multiple likely sources from mock data. If bills aren't present, we simulate from purchases or expenses.
    const bills = ((data as any).bills || (data as any).expenses || (data as any).purchases || []) as any[];
    const vendors = ((data as any).vendors || (data as any).suppliers || []) as any[];

    const mapped: ExpenseRow[] = bills.map((b) => {
      const vendor = vendors.find((v: any) => v.id === (b.vendorId || b.supplierId)) || {};
      const status = b.status === 'paid' ? 'Paid' : b.status === 'pending' ? 'Pending' : 'Overdue';
      const category = b.category || 'Operating Expenses';
      const paymentMethod = b.paymentMethod || 'Bank Transfer';

      return {
        id: b.id || b.number || cryptoRandomId(),
        date: b.date || b.createdAt || new Date().toISOString(),
        vendor: vendor.name || vendor.companyName || b.vendorName || b.supplierName || 'Unknown Vendor',
        billNumber: b.billNumber || b.number || b.referenceNumber || b.id || 'BILL',
        amount: Number(b.total || b.amount || 0),
        category,
        paymentMethod,
        status,
      };
    });

    // If mock data doesn't contain bills, create a small set so charts/tables aren't empty.
    const fallback: ExpenseRow[] = mapped.length
      ? mapped
      : [
          {
            id: 'exp-1',
            date: new Date().toISOString(),
            vendor: 'Facility Services',
            billNumber: 'BILL-2024-001',
            amount: 12000,
            category: 'Facility Costs',
            paymentMethod: 'Bank Transfer',
            status: 'Paid',
          },
          {
            id: 'exp-2',
            date: new Date(Date.now() - 86400000 * 8).toISOString(),
            vendor: 'Office Supplies Co',
            billNumber: 'BILL-2024-002',
            amount: 3500,
            category: 'Office Supplies',
            paymentMethod: 'Card',
            status: 'Pending',
          },
          {
            id: 'exp-3',
            date: new Date(Date.now() - 86400000 * 15).toISOString(),
            vendor: 'Tech Suppliers LLC',
            billNumber: 'BILL-2024-003',
            amount: 42000,
            category: 'Inventory Purchases',
            paymentMethod: 'Bank Transfer',
            status: 'Overdue',
          },
        ];

    setRows(fallback.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    setTimeout(() => setIsLoading(false), 250);
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const startDate = new Date(dateRange.startDate);
    const endDate = new Date(dateRange.endDate);

    return rows.filter((r) => {
      const matchesQuery = !q || r.vendor.toLowerCase().includes(q) || r.billNumber.toLowerCase().includes(q);
      const matchesCategory = categoryFilter === 'all' || r.category === categoryFilter;
      const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
      const matchesDate = new Date(r.date) >= startDate && new Date(r.date) <= endDate;
      return matchesQuery && matchesCategory && matchesStatus && matchesDate;
    });
  }, [rows, searchQuery, categoryFilter, statusFilter, dateRange]);

  const totals = useMemo(() => {
    const totalExpenses = filtered.reduce((sum, r) => sum + r.amount, 0);
    const paid = filtered.filter((r) => r.status === 'Paid').reduce((sum, r) => sum + r.amount, 0);
    const pending = filtered.filter((r) => r.status === 'Pending').reduce((sum, r) => sum + r.amount, 0);
    const overdue = filtered.filter((r) => r.status === 'Overdue').reduce((sum, r) => sum + r.amount, 0);

    const vendorTotals = new Map<string, number>();
    filtered.forEach((r) => vendorTotals.set(r.vendor, (vendorTotals.get(r.vendor) || 0) + r.amount));
    const topVendor = Array.from(vendorTotals.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';

    const avgBill = filtered.length > 0 ? totalExpenses / filtered.length : 0;

    return { totalExpenses, paid, pending, overdue, topVendor, avgBill };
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

  const vendorTop = useMemo(() => {
    const map = new Map<string, number>();
    filtered.forEach((r) => map.set(r.vendor, (map.get(r.vendor) || 0) + r.amount));
    const arr = Array.from(map.entries())
      .map(([vendor, value]) => ({ vendor: vendor.length > 14 ? `${vendor.slice(0, 14)}…` : vendor, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
    return arr;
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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AE', {
      style: 'currency',
      currency: 'AED',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const statusBadge = (status: ExpenseRow['status']) => {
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
      description: 'Expenses report is being exported…',
    });
  };

  const handlePrint = () => window.print();

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Expenses Report',
          text: 'Expenses report',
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

  const riskLabel = totals.overdue > 0 ? { label: 'Risk: Overdue Bills', cls: 'text-red-600' } : totals.pending > 0 ? { label: 'Pending Bills', cls: 'text-yellow-600' } : { label: 'Healthy', cls: 'text-green-600' };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-foreground">Expenses</h1>
          <p className="text-muted-foreground">Spend analysis, vendor concentration, and payment risk</p>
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
            <CardDescription>Search and segment expenses</CardDescription>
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
                    placeholder="Search by vendor or bill"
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
                    <SelectItem value="Inventory Purchases">Inventory Purchases</SelectItem>
                    <SelectItem value="Operating Expenses">Operating Expenses</SelectItem>
                    <SelectItem value="Marketing & Advertising">Marketing & Advertising</SelectItem>
                    <SelectItem value="Office Supplies">Office Supplies</SelectItem>
                    <SelectItem value="Facility Costs">Facility Costs</SelectItem>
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
              <Badge variant="outline" className={riskLabel.cls}>{riskLabel.label}</Badge>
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
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Expenses</CardTitle>
            <img
              src="/new-dirham-symbol-main/svg/UAE_Dirham_Symbol.svg"
              alt="AED"
              className="h-4 w-4 object-contain text-red-600"
            />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatCurrency(totals.totalExpenses)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingDown className="w-3 h-3 mr-1 text-red-600" />
              -8.3% vs last period
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-red-100" />
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Paid</CardTitle>
            <CreditCard className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totals.paid)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <ArrowUpRight className="w-3 h-3 mr-1 text-green-600" />
              +2.1% vs last period
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-green-100" />
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending</CardTitle>
            <Receipt className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{formatCurrency(totals.pending)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <ArrowDownRight className="w-3 h-3 mr-1 text-yellow-600" />
              -1.7% vs last period
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-yellow-100" />
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Top Vendor</CardTitle>
            <Building2 className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{totals.topVendor}</div>
            <div className="text-xs text-muted-foreground">Avg bill: {formatCurrency(totals.avgBill)}</div>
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
        {/* Expense Analysis Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Expense Analysis Overview</CardTitle>
            <CardDescription>Monthly expenses breakdown by status and category</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend />
                <Bar dataKey="value" fill="#ef4444" name="Total Expenses" />
                <Bar dataKey="paid" fill="#f59e0b" name="Paid Expenses" />
                <Bar dataKey="pending" fill="#8b5cf6" name="Pending Expenses" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Spend</CardTitle>
              <CardDescription>Expenses over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={320}>
                <AreaChart data={monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(v: number) => formatCurrency(v)} />
                  <Area type="monotone" dataKey="value" stroke="#ef4444" fill="#ef4444" fillOpacity={0.25} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Category Breakdown</CardTitle>
              <CardDescription>Where money is spent</CardDescription>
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
            <CardTitle>Top Vendors</CardTitle>
            <CardDescription>Largest expense contributors</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={vendorTop}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="vendor" />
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
              <span className="flex items-center gap-2"><Receipt className="w-4 h-4" /> Expense Records</span>
              <Badge variant="outline">{filtered.length} rows</Badge>
            </CardTitle>
            <CardDescription>Bill-level expenses with status and payment method</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left">
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Date</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Bill</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Vendor</th>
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
                      <td className="py-3 px-2 text-sm font-mono">{r.billNumber}</td>
                      <td className="py-3 px-2 text-sm font-medium">{r.vendor}</td>
                      <td className="py-3 px-2 text-sm">{r.category}</td>
                      <td className="py-3 px-2 text-sm font-semibold text-red-700">{formatCurrency(r.amount)}</td>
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
            <DialogTitle>Expense Record Details</DialogTitle>
          </DialogHeader>
          {selectedRow && (
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xl font-semibold">{selectedRow.billNumber}</div>
                  <div className="text-sm text-muted-foreground">Date: {new Date(selectedRow.date).toLocaleDateString()}</div>
                </div>
                {statusBadge(selectedRow.status)}
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground">Vendor</div>
                  <div className="font-semibold">{selectedRow.vendor}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Category</div>
                  <div className="font-semibold">{selectedRow.category}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Amount</div>
                  <div className="font-semibold text-red-700">{formatCurrency(selectedRow.amount)}</div>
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

function cryptoRandomId() {
  // Avoid importing a new dependency. This is only used for fallback mock IDs.
  return `id-${Math.random().toString(16).slice(2)}-${Date.now().toString(16)}`;
}

export default Expenses;
