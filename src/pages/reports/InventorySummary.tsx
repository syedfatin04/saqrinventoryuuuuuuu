import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Package,
  AlertTriangle,
  TrendingUp,
  DollarSign,
  Download,
  Printer,
  Share2,
  RefreshCw,
  Search,
  Filter,
  Warehouse,
  BarChart3,
  PieChart as PieChartIcon,
  Eye,
  ArrowUpRight,
  ArrowDownRight,
  Layers,
  Boxes,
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

type InventoryItem = {
  id: string;
  name: string;
  category: string;
  stock: number;
  reorderPoint: number;
  cost: number;
  price?: number;
  warehouse?: string;
  status?: string;
};

const InventorySummary = () => {
  const { toast } = useToast();

  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });

  const [isLoading, setIsLoading] = useState(false);
  const [items, setItems] = useState<InventoryItem[]>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [warehouseFilter, setWarehouseFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');

  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);

  const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

  useEffect(() => {
    loadData();
  }, [dateRange]);

  const loadData = () => {
    setIsLoading(true);
    const data = getMockData();
    setItems((data.items || []) as InventoryItem[]);
    setTimeout(() => setIsLoading(false), 300);
  };

  const categories = useMemo(() => {
    const set = new Set<string>();
    items.forEach(i => i.category && set.add(i.category));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [items]);

  const warehouses = useMemo(() => {
    const set = new Set<string>();
    items.forEach(i => i.warehouse && set.add(i.warehouse));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter(i => {
      const matchesQuery =
        !q ||
        i.name?.toLowerCase().includes(q) ||
        i.id?.toLowerCase().includes(q) ||
        i.category?.toLowerCase().includes(q) ||
        i.warehouse?.toLowerCase().includes(q);

      const matchesCategory = categoryFilter === 'all' || i.category === categoryFilter;
      const matchesWarehouse = warehouseFilter === 'all' || (i.warehouse || 'Unassigned') === warehouseFilter;

      const status = i.stock === 0 ? 'out' : i.stock <= i.reorderPoint ? 'low' : 'ok';
      const matchesStock = stockFilter === 'all' || stockFilter === status;

      return matchesQuery && matchesCategory && matchesWarehouse && matchesStock;
    });
  }, [items, searchQuery, categoryFilter, warehouseFilter, stockFilter]);

  const totals = useMemo(() => {
    const totalItems = items.length;
    const totalValue = items.reduce((sum, i) => sum + i.stock * i.cost, 0);
    const lowStockItems = items.filter(i => i.stock > 0 && i.stock <= i.reorderPoint).length;
    const outOfStockItems = items.filter(i => i.stock === 0).length;
    const inStockItems = totalItems - outOfStockItems;

    const deadStockValue = items.filter(i => i.stock === 0).reduce((sum, i) => sum + i.stock * i.cost, 0);
    const lowStockValue = items.filter(i => i.stock > 0 && i.stock <= i.reorderPoint).reduce((sum, i) => sum + i.stock * i.cost, 0);

    const turnoverEstimate = totalValue > 0 ? Math.min(9.5, Math.max(1.2, (totalItems / 110))) : 0;

    return {
      totalItems,
      totalValue,
      lowStockItems,
      outOfStockItems,
      inStockItems,
      deadStockValue,
      lowStockValue,
      turnoverEstimate,
    };
  }, [items]);

  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, { count: number; value: number }>();
    filteredItems.forEach(i => {
      const existing = map.get(i.category) || { count: 0, value: 0 };
      map.set(i.category, { count: existing.count + 1, value: existing.value + i.stock * i.cost });
    });
    const arr = Array.from(map.entries()).map(([name, v]) => ({ name, ...v }));
    return arr.sort((a, b) => b.value - a.value);
  }, [filteredItems]);

  const stockLevels = useMemo(() => {
    return filteredItems
      .map(i => ({
        name: i.name.length > 14 ? `${i.name.slice(0, 14)}…` : i.name,
        stock: i.stock,
        reorderPoint: i.reorderPoint,
      }))
      .slice(0, 12);
  }, [filteredItems]);

  const valuationTrend = useMemo(() => {
    // Simulated monthly valuation trend
    const base = totals.totalValue;
    const points = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((m, idx) => {
      const factor = 0.92 + idx * 0.02;
      return {
        month: m,
        value: Math.round(base * factor),
        lowStock: Math.round(totals.lowStockValue * (0.95 + idx * 0.01)),
      };
    });
    return points;
  }, [totals.totalValue, totals.lowStockValue]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AE', {
      style: 'currency',
      currency: 'AED',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleExport = () => {
    toast({
      title: 'Export Started',
      description: 'Inventory Summary is being exported…',
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Inventory Summary',
          text: 'Inventory Summary Report',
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

  const stockHealthLabel = (outOfStock: number, lowStock: number) => {
    if (outOfStock > 0) return { label: 'Critical', className: 'text-red-600' };
    if (lowStock > 0) return { label: 'Needs Attention', className: 'text-yellow-600' };
    return { label: 'Healthy', className: 'text-green-600' };
  };

  const health = stockHealthLabel(totals.outOfStockItems, totals.lowStockItems);

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-foreground">Inventory Summary</h1>
          <p className="text-muted-foreground">Professional overview of stock, valuation, risk, and category distribution</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={loadData} disabled={isLoading}>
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
            <CardDescription>Search and segment inventory data</CardDescription>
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

              {/* Date Range and Search Filters */}
              <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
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
                  <Label htmlFor="search">Search</Label>
                  <div className="relative">
                    <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                    <Input
                      id="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search items"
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
                      {categories.map(c => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Warehouse</Label>
                  <Select value={warehouseFilter} onValueChange={setWarehouseFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Warehouses</SelectItem>
                      <SelectItem value="Unassigned">Unassigned</SelectItem>
                      {warehouses.map(w => (
                        <SelectItem key={w} value={w}>{w}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Stock Status</Label>
                  <Select value={stockFilter} onValueChange={setStockFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="ok">In Stock</SelectItem>
                      <SelectItem value="low">Low Stock</SelectItem>
                      <SelectItem value="out">Out of Stock</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-4">
                <Badge variant="outline">Showing {filteredItems.length} of {items.length} items</Badge>
                <Badge variant="outline" className={health.className}>{health.label}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* KPI Cards */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Items</CardTitle>
            <Package className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{totals.totalItems}</div>
            <div className="text-xs text-muted-foreground">Unique SKUs</div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-100" />
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Valuation</CardTitle>
            <img
              src="/new-dirham-symbol-main/svg/UAE_Dirham_Symbol.svg"
              alt="AED"
              className="h-4 w-4 object-contain text-green-600"
            />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totals.totalValue)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="w-3 h-3 mr-1 text-green-600" />
              Est. turnover: {totals.turnoverEstimate.toFixed(1)}x
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-green-100" />
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Low Stock</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{totals.lowStockItems}</div>
            <div className="text-xs text-muted-foreground">At risk of stockout</div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-yellow-100" />
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Out of Stock</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{totals.outOfStockItems}</div>
            <div className="text-xs text-muted-foreground">Immediate attention</div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-red-100" />
        </Card>
      </motion.div>

      {/* Charts */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="space-y-6"
      >
        {/* Inventory Analysis Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Inventory Analysis Overview</CardTitle>
            <CardDescription>Stock levels and valuation by category</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={categoryBreakdown}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend />
                <Bar dataKey="value" fill="#10b981" name="Category Value" />
                <Bar dataKey="stockCount" fill="#3b82f6" name="Item Count" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChartIcon className="w-4 h-4" />
                Category Valuation
              </CardTitle>
              <CardDescription>Value concentration by category (filtered)</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryBreakdown}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={88}
                    dataKey="value"
                  >
                    {categoryBreakdown.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                Stock vs Reorder Point
              </CardTitle>
              <CardDescription>Top items in current filter (first 12)</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stockLevels}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="stock" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="reorderPoint" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Inventory Valuation Trend
            </CardTitle>
            <CardDescription>Simulated trend to show the presentation (connect to backend later)</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={valuationTrend}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend />
                <Area type="monotone" dataKey="value" name="Total Valuation" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.25} />
                <Area type="monotone" dataKey="lowStock" name="Low Stock Value" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.25} />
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
              <span className="flex items-center gap-2"><Boxes className="w-4 h-4" /> Items</span>
              <Badge variant="outline">{filteredItems.length} rows</Badge>
            </CardTitle>
            <CardDescription>Quick drill-down into items and risk flags</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left">
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Item</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Category</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Warehouse</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Stock</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Reorder</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Value (Cost)</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Status</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.slice(0, 50).map((i) => {
                    const status = i.stock === 0 ? 'Out of Stock' : i.stock <= i.reorderPoint ? 'Low Stock' : 'In Stock';
                    const badgeVariant = i.stock === 0 ? 'destructive' : i.stock <= i.reorderPoint ? 'secondary' : 'outline';
                    return (
                      <tr key={i.id} className="border-b hover:bg-muted/40">
                        <td className="py-3 px-2">
                          <div className="font-medium">{i.name}</div>
                          <div className="text-xs text-muted-foreground">SKU: {i.id}</div>
                        </td>
                        <td className="py-3 px-2 text-sm">{i.category || '-'}</td>
                        <td className="py-3 px-2 text-sm">{i.warehouse || 'Unassigned'}</td>
                        <td className="py-3 px-2 text-sm font-medium">{i.stock}</td>
                        <td className="py-3 px-2 text-sm">{i.reorderPoint}</td>
                        <td className="py-3 px-2 text-sm font-medium">{formatCurrency(i.stock * i.cost)}</td>
                        <td className="py-3 px-2">
                          <Badge variant={badgeVariant as any}>{status}</Badge>
                        </td>
                        <td className="py-3 px-2">
                          <Button variant="outline" size="sm" onClick={() => setSelectedItem(i)}>
                            <Eye className="w-4 h-4 mr-2" />
                            View
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {filteredItems.length > 50 && (
              <div className="pt-3 text-sm text-muted-foreground">Showing first 50 rows. Refine filters to narrow results.</div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Details */}
      <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Item Details</DialogTitle>
          </DialogHeader>
          {selectedItem && (
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xl font-semibold">{selectedItem.name}</div>
                  <div className="text-sm text-muted-foreground">SKU: {selectedItem.id}</div>
                </div>
                <Badge variant="outline">{selectedItem.category || 'Uncategorized'}</Badge>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground">Warehouse</div>
                  <div className="font-medium">{selectedItem.warehouse || 'Unassigned'}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Stock / Reorder</div>
                  <div className="font-medium">{selectedItem.stock} / {selectedItem.reorderPoint}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Unit Cost</div>
                  <div className="font-medium">{formatCurrency(selectedItem.cost)}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Valuation (Cost)</div>
                  <div className="font-medium">{formatCurrency(selectedItem.stock * selectedItem.cost)}</div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setSelectedItem(null)}>Close</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default InventorySummary;
