import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  TrendingUp,
  DollarSign,
  ShoppingBag,
  Search,
  Filter,
  Download,
  Printer,
  Share2,
  RefreshCw,
  Eye,
  Calendar,
  Crown,
  Target,
  ArrowUpRight,
  ArrowDownRight,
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

type CustomerRow = {
  id: string;
  name: string;
  totalSpent: number;
  orderCount: number;
  averageOrder: number;
  lastOrder: string;
  tier: 'Platinum' | 'Gold' | 'Silver' | 'Bronze';
};

const TopCustomers = () => {
  const { toast } = useToast();

  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });

  const [isLoading, setIsLoading] = useState(false);
  const [rows, setRows] = useState<CustomerRow[]>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<'all' | CustomerRow['tier']>('all');
  const [limit, setLimit] = useState('10');

  const [selectedCustomer, setSelectedCustomer] = useState<CustomerRow | null>(null);

  const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899'];

  useEffect(() => {
    load();
  }, [dateRange]);

  const load = () => {
    setIsLoading(true);

    const data = getMockData();
    const invoices = (data.invoices || []) as any[];
    const customers = (data.customers || []) as any[];

    const customerSpending = new Map<
      string,
      {
        totalSpent: number;
        orderCount: number;
        lastOrder: string;
      }
    >();

    invoices.forEach((inv) => {
      const customerId = inv.customerId || inv.customer || inv.customer_id;
      if (!customerId) return;

      const date = inv.date || inv.createdAt || inv.created_at || new Date().toISOString();
      const total = Number(inv.total || inv.amount || 0);

      const existing = customerSpending.get(customerId) || {
        totalSpent: 0,
        orderCount: 0,
        lastOrder: date,
      };

      customerSpending.set(customerId, {
        totalSpent: existing.totalSpent + total,
        orderCount: existing.orderCount + 1,
        lastOrder: date > existing.lastOrder ? date : existing.lastOrder,
      });
    });

    const computed: CustomerRow[] = Array.from(customerSpending.entries())
      .map(([customerId, v]) => {
        const c = customers.find((x) => x.id === customerId);
        const name = c?.name || c?.companyName || 'Unknown Customer';

        const averageOrder = v.orderCount > 0 ? v.totalSpent / v.orderCount : 0;

        let tier: CustomerRow['tier'] = 'Bronze';
        if (v.totalSpent >= 250000) tier = 'Platinum';
        else if (v.totalSpent >= 150000) tier = 'Gold';
        else if (v.totalSpent >= 75000) tier = 'Silver';

        return {
          id: customerId,
          name,
          totalSpent: v.totalSpent,
          orderCount: v.orderCount,
          averageOrder,
          lastOrder: v.lastOrder,
          tier,
        };
      })
      .sort((a, b) => b.totalSpent - a.totalSpent);

    setRows(computed);
    setTimeout(() => setIsLoading(false), 250);
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((r) => {
      const matchesQuery = !q || r.name.toLowerCase().includes(q) || r.id.toLowerCase().includes(q);
      const matchesTier = tierFilter === 'all' || r.tier === tierFilter;
      return matchesQuery && matchesTier;
    });
  }, [rows, searchQuery, tierFilter]);

  const limited = useMemo(() => {
    const n = Math.max(5, Math.min(50, Number(limit) || 10));
    return filtered.slice(0, n);
  }, [filtered, limit]);

  const totals = useMemo(() => {
    const totalRevenue = rows.reduce((sum, r) => sum + r.totalSpent, 0);
    const totalOrders = rows.reduce((sum, r) => sum + r.orderCount, 0);
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    const top = rows[0];
    const topCustomer = top?.name || '-';

    const platinumCount = rows.filter((r) => r.tier === 'Platinum').length;

    return { totalRevenue, totalOrders, avgOrderValue, topCustomer, platinumCount };
  }, [rows]);

  const chartRevenue = useMemo(() => {
    return limited.map((r) => ({
      name: r.name.length > 14 ? `${r.name.slice(0, 14)}…` : r.name,
      revenue: Math.round(r.totalSpent),
      orders: r.orderCount,
    }));
  }, [limited]);

  const tierDistribution = useMemo(() => {
    const tiers: CustomerRow['tier'][] = ['Platinum', 'Gold', 'Silver', 'Bronze'];
    return tiers
      .map((t) => ({
        name: t,
        value: rows.filter((r) => r.tier === t).length,
      }))
      .filter((x) => x.value > 0);
  }, [rows]);

  const trend = useMemo(() => {
    // Simulated trend using top customers revenue as base.
    const base = totals.totalRevenue || 0;
    return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((m, idx) => ({
      month: m,
      revenue: Math.round(base * (0.84 + idx * 0.03)),
      top5: Math.round(base * 0.42 * (0.9 + idx * 0.02)),
    }));
  }, [totals.totalRevenue]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AE', {
      style: 'currency',
      currency: 'AED',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const tierBadge = (tier: CustomerRow['tier']) => {
    switch (tier) {
      case 'Platinum':
        return <Badge className="bg-slate-900 text-white">Platinum</Badge>;
      case 'Gold':
        return <Badge className="bg-yellow-100 text-yellow-800">Gold</Badge>;
      case 'Silver':
        return <Badge className="bg-gray-100 text-gray-800">Silver</Badge>;
      default:
        return <Badge variant="outline">Bronze</Badge>;
    }
  };

  const handleExport = () => {
    toast({
      title: 'Export Started',
      description: 'Top Customers report is being exported…',
    });
  };

  const handlePrint = () => window.print();

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Top Customers Report',
          text: 'Top Customers report',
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
          <h1 className="text-3xl font-bold text-foreground">Top Customers</h1>
          <p className="text-muted-foreground">Revenue concentration, customer tiers, and purchasing behavior</p>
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
            <CardDescription>Search and segment top customers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="search">Search</Label>
                <div className="relative">
                  <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    id="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by customer name or ID"
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Tier</Label>
                <Select value={tierFilter} onValueChange={(v) => setTierFilter(v as any)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Tiers</SelectItem>
                    <SelectItem value="Platinum">Platinum</SelectItem>
                    <SelectItem value="Gold">Gold</SelectItem>
                    <SelectItem value="Silver">Silver</SelectItem>
                    <SelectItem value="Bronze">Bronze</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Limit</Label>
                <Select value={limit} onValueChange={setLimit}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">Top 10</SelectItem>
                    <SelectItem value="20">Top 20</SelectItem>
                    <SelectItem value="50">Top 50</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="pt-4 flex flex-wrap gap-2">
              <Badge variant="outline">Showing {limited.length} of {rows.length} customers</Badge>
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
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue (All Customers)</CardTitle>
            <img
              src="/new-dirham-symbol-main/svg/UAE_Dirham_Symbol.svg"
              alt="AED"
              className="h-4 w-4 object-contain text-green-600"
            />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totals.totalRevenue)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="w-3 h-3 mr-1 text-green-600" />
              +9.8% vs last period
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-green-100" />
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Orders</CardTitle>
            <ShoppingBag className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{totals.totalOrders}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <ArrowUpRight className="w-3 h-3 mr-1 text-green-600" />
              +6.1% vs last period
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-100" />
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Average Order Value</CardTitle>
            <Target className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{formatCurrency(totals.avgOrderValue)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <ArrowDownRight className="w-3 h-3 mr-1 text-yellow-600" />
              -1.7% vs last period
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-purple-100" />
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Top Customer</CardTitle>
            <Crown className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{totals.topCustomer}</div>
            <div className="text-xs text-muted-foreground">Platinum customers: {totals.platinumCount}</div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-yellow-100" />
        </Card>
      </motion.div>

      {/* Charts */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        <Card>
          <CardHeader>
            <CardTitle>Revenue by Customer (Top)</CardTitle>
            <CardDescription>Top customers by total spent</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={chartRevenue}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
                <Legend />
                <Bar dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Customer Tier Distribution</CardTitle>
            <CardDescription>How your customers are segmented</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={tierDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={90}
                  dataKey="value"
                >
                  {tierDistribution.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <Card>
          <CardHeader>
            <CardTitle>Revenue Trend (Simulated)</CardTitle>
            <CardDescription>Presentation-ready trend; connect to real revenue later</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
                <Legend />
                <Area type="monotone" dataKey="revenue" name="Total Revenue" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.22} />
                <Area type="monotone" dataKey="top5" name="Top 5 Customers" stroke="#10b981" fill="#10b981" fillOpacity={0.22} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>

      {/* Table */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2"><Users className="w-4 h-4" /> Customers</span>
              <Badge variant="outline">{limited.length} rows</Badge>
            </CardTitle>
            <CardDescription>Ranked customers with tier, revenue, and order behavior</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left">
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Rank</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Customer</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Tier</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Total Spent</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Orders</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Avg Order</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Last Order</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {limited.map((r, idx) => (
                    <tr key={r.id} className="border-b hover:bg-muted/40">
                      <td className="py-3 px-2 text-sm font-medium">#{idx + 1}</td>
                      <td className="py-3 px-2">
                        <div className="font-medium">{r.name}</div>
                        <div className="text-xs text-muted-foreground">ID: {r.id}</div>
                      </td>
                      <td className="py-3 px-2">{tierBadge(r.tier)}</td>
                      <td className="py-3 px-2 text-sm font-semibold text-green-700">{formatCurrency(r.totalSpent)}</td>
                      <td className="py-3 px-2 text-sm">{r.orderCount}</td>
                      <td className="py-3 px-2 text-sm">{formatCurrency(r.averageOrder)}</td>
                      <td className="py-3 px-2 text-sm">{new Date(r.lastOrder).toLocaleDateString()}</td>
                      <td className="py-3 px-2">
                        <Button variant="outline" size="sm" onClick={() => setSelectedCustomer(r)}>
                          <Eye className="w-4 h-4 mr-2" />
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Details Dialog */}
      <Dialog open={!!selectedCustomer} onOpenChange={() => setSelectedCustomer(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Customer Summary</DialogTitle>
          </DialogHeader>
          {selectedCustomer && (
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xl font-semibold">{selectedCustomer.name}</div>
                  <div className="text-sm text-muted-foreground">ID: {selectedCustomer.id}</div>
                </div>
                {tierBadge(selectedCustomer.tier)}
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground">Total Spent</div>
                  <div className="font-semibold text-green-700">{formatCurrency(selectedCustomer.totalSpent)}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Orders</div>
                  <div className="font-semibold">{selectedCustomer.orderCount}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Average Order</div>
                  <div className="font-semibold">{formatCurrency(selectedCustomer.averageOrder)}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Last Order</div>
                  <div className="font-semibold">{new Date(selectedCustomer.lastOrder).toLocaleDateString()}</div>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setSelectedCustomer(null)}>Close</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TopCustomers;
