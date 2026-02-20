import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Filter,
  Download,
  Eye,
  Calendar,
  Activity,
  User,
  FileText,
  Package,
  Settings,
  Shield,
  Printer,
  Share2,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Laptop,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

type LogRow = {
  id: string;
  user: string;
  action: string;
  module: string;
  referenceNumber: string;
  timestamp: string;
  details: string;
  ipAddress: string;
  severity: 'info' | 'warning' | 'critical';
  outcome: 'success' | 'failure' | 'partial' | 'alert' | 'throttled';
  device: 'Web' | 'Mobile' | 'API' | 'System';
};

const AuditLog = () => {
  const { toast } = useToast();

  const [isLoading, setIsLoading] = useState(false);
  const [rows, setRows] = useState<LogRow[]>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState<'all' | LogRow['severity']>('all');
  const [outcomeFilter, setOutcomeFilter] = useState<'all' | LogRow['outcome']>('all');
  const [dateRange, setDateRange] = useState('30d');

  const [selected, setSelected] = useState<LogRow | null>(null);

  useEffect(() => {
    load();
  }, []);

  const load = () => {
    setIsLoading(true);

    // Enhanced, dynamic audit log data that grows with each load
    const existingData = rows.length > 0 ? [...rows] : [];

    const additionalEntries: LogRow[] = [
      {
        id: `audit-${Date.now()}-1`,
        user: 'System Administrator',
        action: 'Database Backup Completed',
        module: 'System',
        referenceNumber: `BACKUP-${new Date().toISOString().slice(0, 10)}`,
        timestamp: new Date().toISOString(),
        details: `Automated database backup completed successfully (size: 2.4GB, duration: 12 min, AED 0 storage cost).`,
        ipAddress: '192.168.1.10',
        severity: 'info',
        outcome: 'success',
        device: 'System',
      },
      {
        id: `audit-${Date.now()}-2`,
        user: 'Mariam Ahmed',
        action: 'Generated Financial Report',
        module: 'Reports',
        referenceNumber: `RPT-${Date.now()}`,
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        details: 'Generated comprehensive P&L report for Q4 2024 (revenue: AED 1,245,000, expenses: AED 847,000, net profit: AED 398,000).',
        ipAddress: '192.168.1.105',
        severity: 'info',
        outcome: 'success',
        device: 'Web',
      },
      {
        id: `audit-${Date.now()}-3`,
        user: 'Khalid Omar',
        action: 'Processed Payment Batch',
        module: 'Finance',
        referenceNumber: `PAY-${Date.now()}`,
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        details: 'Processed batch of 25 vendor payments (total: AED 125,000, successful: 24, failed: 1 - AED 5,000).',
        ipAddress: '192.168.1.120',
        severity: 'warning',
        outcome: 'partial',
        device: 'Web',
      },
      {
        id: `audit-${Date.now()}-4`,
        user: 'Security System',
        action: 'Multiple Failed Login Attempts',
        module: 'Security',
        referenceNumber: `SEC-${Date.now()}`,
        timestamp: new Date(Date.now() - 10800000).toISOString(),
        details: 'Detected 5 failed login attempts from IP 185.156.123.45 (user: admin@company.com, action: account locked).',
        ipAddress: '185.156.123.45',
        severity: 'critical',
        outcome: 'failure',
        device: 'System',
      },
      {
        id: `audit-${Date.now()}-5`,
        user: 'Layla Abdullah',
        action: 'Updated Customer Credit Limit',
        module: 'Sales',
        referenceNumber: `CUST-${Date.now()}`,
        timestamp: new Date(Date.now() - 14400000).toISOString(),
        details: 'Updated credit limit for Al Fahim Group (old: AED 50,000, new: AED 75,000, reason: increased order volume).',
        ipAddress: '192.168.1.130',
        severity: 'info',
        outcome: 'success',
        device: 'Mobile',
      },
      {
        id: `audit-${Date.now()}-6`,
        user: 'Inventory System',
        action: 'Low Stock Alert',
        module: 'Inventory',
        referenceNumber: `STOCK-${Date.now()}`,
        timestamp: new Date(Date.now() - 18000000).toISOString(),
        details: 'Critical low stock alert: Dell XPS 15 Laptops (current: 3, reorder point: 10, backorder: 7 units, AED 8,750 value).',
        ipAddress: '192.168.1.200',
        severity: 'warning',
        outcome: 'alert',
        device: 'System',
      },
      {
        id: `audit-${Date.now()}-7`,
        user: 'Yousef Mohammed',
        action: 'Created Purchase Order',
        module: 'Purchases',
        referenceNumber: `PO-${Date.now()}`,
        timestamp: new Date(Date.now() - 21600000).toISOString(),
        details: 'Created purchase order for Tech Supplies LLC (items: 15, total: AED 85,000, delivery: 5 business days).',
        ipAddress: '192.168.1.140',
        severity: 'info',
        outcome: 'success',
        device: 'Web',
      },
      {
        id: `audit-${Date.now()}-8`,
        user: 'API Integration',
        action: 'Sync with Accounting System',
        module: 'Integration',
        referenceNumber: `SYNC-${Date.now()}`,
        timestamp: new Date(Date.now() - 25200000).toISOString(),
        details: 'Successfully synced 142 transactions with QuickBooks (invoices: 89, payments: 53, duration: 3.2 sec).',
        ipAddress: '192.168.1.50',
        severity: 'info',
        outcome: 'success',
        device: 'API',
      },
    ];

    // Professional, enriched mock audit log (original data if first load)
    const baseData: LogRow[] = existingData.length === 0 ? [
      {
        id: '1',
        user: 'Ahmed Hassan',
        action: 'Created Sales Order',
        module: 'Sales Orders',
        referenceNumber: 'SO-2024-001',
        timestamp: new Date('2024-01-15T10:30:00Z').toISOString(),
        details: 'Created new sales order for ABC Trading LLC (items: 4, total: AED 12,500).',
        ipAddress: '192.168.1.100',
        severity: 'info',
        outcome: 'success',
        device: 'Web',
      },
      {
        id: '4',
        user: 'Sara Khalid',
        action: 'Processed Customer Payment',
        module: 'Finance',
        referenceNumber: 'PAY-2024-001',
        timestamp: new Date('2024-01-15T15:45:00Z').toISOString(),
        details: 'Received payment from Al Fahim Group (invoice: INV-2024-015, amount: AED 25,000, method: Bank Transfer).',
        ipAddress: '192.168.1.102',
        severity: 'info',
        outcome: 'success',
        device: 'Web',
      },
      {
        id: '5',
        user: 'Mohammed Ali',
        action: 'Failed Login Attempt',
        module: 'Security',
        referenceNumber: 'LOGIN-FAIL-001',
        timestamp: new Date('2024-01-15T16:30:00Z').toISOString(),
        details: 'Failed login attempt for user admin@company.com from IP 185.156.123.45 (reason: invalid password).',
        ipAddress: '185.156.123.45',
        severity: 'warning',
        outcome: 'failure',
        device: 'Web',
      },
      {
        id: '6',
        user: 'System',
        action: 'Database Maintenance',
        module: 'System',
        referenceNumber: 'MAINT-2024-001',
        timestamp: new Date('2024-01-15T17:00:00Z').toISOString(),
        details: 'Scheduled database maintenance completed (optimized tables: 12, freed space: 1.2GB, duration: 45 min).',
        ipAddress: '127.0.0.1',
        severity: 'info',
        outcome: 'success',
        device: 'System',
      },
      {
        id: '7',
        user: 'Aisha Ahmed',
        action: 'Generated VAT Report',
        module: 'Reports',
        referenceNumber: 'VAT-2024-Q4',
        timestamp: new Date('2024-01-16T09:15:00Z').toISOString(),
        details: 'Generated VAT report for Q4 2024 (total sales: AED 1,625,000, output VAT: AED 81,250, input VAT: AED 47,500).',
        ipAddress: '192.168.1.103',
        severity: 'info',
        outcome: 'success',
        device: 'Web',
      },
      {
        id: '8',
        user: 'Omar Hassan',
        action: 'Updated User Permissions',
        module: 'Security',
        referenceNumber: 'USER-PERM-001',
        timestamp: new Date('2024-01-16T10:30:00Z').toISOString(),
        details: 'Updated permissions for user Fatima Ali (added: Reports access, removed: Inventory delete, role: Sales Manager).',
        ipAddress: '192.168.1.104',
        severity: 'info',
        outcome: 'success',
        device: 'Web',
      },
      {
        id: '9',
        user: 'Inventory System',
        action: 'Stock Adjustment',
        module: 'Inventory',
        referenceNumber: 'ADJ-2024-001',
        timestamp: new Date('2024-01-16T11:45:00Z').toISOString(),
        details: 'Manual stock adjustment for damaged items (HP Laptops: -2 units, AED 4,500 loss, reason: water damage).',
        ipAddress: '192.168.1.200',
        severity: 'warning',
        outcome: 'success',
        device: 'System',
      },
      {
        id: '10',
        user: 'Nora Mohammed',
        action: 'Created Credit Note',
        module: 'Sales',
        referenceNumber: 'CN-2024-001',
        timestamp: new Date('2024-01-16T13:20:00Z').toISOString(),
        details: 'Created credit note for ABC Trading (invoice: INV-2024-012, amount: AED 3,200, reason: product return).',
        ipAddress: '192.168.1.105',
        severity: 'info',
        outcome: 'success',
        device: 'Web',
      },
      {
        id: '11',
        user: 'IT Security',
        action: 'Security Scan Completed',
        module: 'Security',
        referenceNumber: 'SCAN-2024-001',
        timestamp: new Date('2024-01-16T14:00:00Z').toISOString(),
        details: 'Monthly security scan completed (vulnerabilities found: 2 critical, 5 moderate, patches applied: 7).',
        ipAddress: '192.168.1.50',
        severity: 'warning',
        outcome: 'success',
        device: 'System',
      },
      {
        id: '12',
        user: 'Ahmed Hassan',
        action: 'Modified Purchase Order',
        module: 'Purchases',
        referenceNumber: 'PO-2024-005',
        timestamp: new Date('2024-01-16T15:30:00Z').toISOString(),
        details: 'Modified PO-2024-005 for Office Supplies LLC (changed quantity from 100 to 150, value increase: AED 2,500).',
        ipAddress: '192.168.1.100',
        severity: 'info',
        outcome: 'success',
        device: 'Web',
      },
      {
        id: '13',
        user: 'Finance Team',
        action: 'Bank Reconciliation',
        module: 'Finance',
        referenceNumber: 'BANK-REC-001',
        timestamp: new Date('2024-01-17T09:00:00Z').toISOString(),
        details: 'Completed bank reconciliation for Emirates NBD account (transactions: 234, matched: 228, unmatched: 6, total: AED 847,000).',
        ipAddress: '192.168.1.110',
        severity: 'info',
        outcome: 'success',
        device: 'Web',
      },
      {
        id: '14',
        user: 'System Alert',
        action: 'Disk Space Warning',
        module: 'System',
        referenceNumber: 'DISK-ALERT-001',
        timestamp: new Date('2024-01-17T10:15:00Z').toISOString(),
        details: 'Server disk space at 85% capacity (used: 425GB, free: 75GB, recommendation: cleanup old logs).',
        ipAddress: '127.0.0.1',
        severity: 'warning',
        outcome: 'alert',
        device: 'System',
      },
      {
        id: '15',
        user: 'Khalid Omar',
        action: 'Exported Customer List',
        module: 'Reports',
        referenceNumber: 'EXP-CUST-001',
        timestamp: new Date('2024-01-17T11:30:00Z').toISOString(),
        details: 'Exported customer list to Excel (customers: 1,247, file size: 2.3MB, export time: 12 sec).',
        ipAddress: '192.168.1.120',
        severity: 'info',
        outcome: 'success',
        device: 'Web',
      },
      {
        id: '16',
        user: 'Mariam Ahmed',
        action: 'Deleted Old Records',
        module: 'System',
        referenceNumber: 'CLEANUP-001',
        timestamp: new Date('2024-01-17T14:45:00Z').toISOString(),
        details: 'Deleted audit logs older than 1 year (records deleted: 15,234, space freed: 1.8GB, retention policy applied).',
        ipAddress: '192.168.1.105',
        severity: 'info',
        outcome: 'success',
        device: 'Web',
      },
      {
        id: '17',
        user: 'API Gateway',
        action: 'Rate Limit Exceeded',
        module: 'Integration',
        referenceNumber: 'API-LIMIT-001',
        timestamp: new Date('2024-01-17T16:20:00Z').toISOString(),
        details: 'Rate limit exceeded for client API_KEY_123 (requests: 1001/hour, limit: 1000/hour, cooldown: 1 hour).',
        ipAddress: '203.45.67.89',
        severity: 'warning',
        outcome: 'throttled',
        device: 'API',
      },
      {
        id: '18',
        user: 'Layla Abdullah',
        action: 'Created New User',
        module: 'Security',
        referenceNumber: 'USER-CREATE-001',
        timestamp: new Date('2024-01-18T08:30:00Z').toISOString(),
        details: 'Created new user account for Youssef Khalid (role: Sales Executive, department: Sales, permissions: basic).',
        ipAddress: '192.168.1.130',
        severity: 'info',
        outcome: 'success',
        device: 'Web',
      },
      {
        id: '19',
        user: 'Backup System',
        action: 'Cloud Backup Failed',
        module: 'System',
        referenceNumber: 'BACKUP-FAIL-001',
        timestamp: new Date('2024-01-18T09:15:00Z').toISOString(),
        details: 'Cloud backup to AWS S3 failed (reason: authentication error, retry scheduled in 30 min, backup size: 3.2GB).',
        ipAddress: '127.0.0.1',
        severity: 'critical',
        outcome: 'failure',
        device: 'System',
      },
      {
        id: '20',
        user: 'External API',
        action: 'Failed API Call',
        module: 'Integration',
        referenceNumber: 'API-FAIL-2024-0089',
        timestamp: new Date('2024-01-18T10:15:00Z').toISOString(),
        details: 'External payment gateway API timeout (endpoint: /payments/verify, retries: 3).',
        ipAddress: '192.168.1.50',
        severity: 'warning',
        outcome: 'failure',
        device: 'API',
      },
    ] : [];

    const allData = [...additionalEntries, ...existingData, ...baseData];
    setRows(allData.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
    setTimeout(() => setIsLoading(false), 250);
  };

  const modules = useMemo(() => {
    const set = new Set<string>();
    rows.forEach((r) => set.add(r.module));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [rows]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const now = new Date();
    let cutoff = new Date();
    if (dateRange === '7d') cutoff.setDate(now.getDate() - 7);
    else if (dateRange === '30d') cutoff.setDate(now.getDate() - 30);
    else if (dateRange === '90d') cutoff.setDate(now.getDate() - 90);
    else cutoff.setFullYear(now.getFullYear() - 1);

    return rows.filter((r) => {
      const matchesQuery =
        !q ||
        r.user.toLowerCase().includes(q) ||
        r.action.toLowerCase().includes(q) ||
        r.referenceNumber.toLowerCase().includes(q) ||
        r.ipAddress.toLowerCase().includes(q) ||
        r.details.toLowerCase().includes(q);

      const matchesModule = moduleFilter === 'all' || r.module === moduleFilter;
      const matchesSeverity = severityFilter === 'all' || r.severity === severityFilter;
      const matchesOutcome = outcomeFilter === 'all' || r.outcome === outcomeFilter;
      const matchesDate = new Date(r.timestamp) >= cutoff;

      return matchesQuery && matchesModule && matchesSeverity && matchesOutcome && matchesDate;
    });
  }, [rows, searchQuery, moduleFilter, severityFilter, outcomeFilter, dateRange]);

  const metrics = useMemo(() => {
    const total = filtered.length;
    const critical = filtered.filter((r) => r.severity === 'critical').length;
    const warnings = filtered.filter((r) => r.severity === 'warning').length;
    const failures = filtered.filter((r) => r.outcome === 'failure').length;
    const securityEvents = filtered.filter((r) => r.module === 'Security').length;

    return { total, critical, warnings, failures, securityEvents };
  }, [filtered]);

  const formatWhen = (iso: string) => {
    const d = new Date(iso);
    return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  const severityBadge = (s: LogRow['severity']) => {
    if (s === 'critical') return <Badge className="bg-red-100 text-red-800">Critical</Badge>;
    if (s === 'warning') return <Badge className="bg-yellow-100 text-yellow-800">Warning</Badge>;
    return <Badge className="bg-blue-100 text-blue-800">Info</Badge>;
  };

  const outcomeBadge = (o: LogRow['outcome']) => {
    if (o === 'failure') return <Badge className="bg-red-100 text-red-800">Failure</Badge>;
    if (o === 'partial') return <Badge className="bg-yellow-100 text-yellow-800">Partial</Badge>;
    if (o === 'alert') return <Badge className="bg-orange-100 text-orange-800">Alert</Badge>;
    if (o === 'throttled') return <Badge className="bg-purple-100 text-purple-800">Throttled</Badge>;
    return <Badge className="bg-green-100 text-green-800">Success</Badge>;
  };

  const moduleIcon = (m: string) => {
    if (m === 'Inventory') return <Package className="w-4 h-4" />;
    if (m === 'Security') return <Shield className="w-4 h-4" />;
    if (m === 'Reports') return <FileText className="w-4 h-4" />;
    if (m === 'Sales' || m === 'Sales Orders') return <Activity className="w-4 h-4" />;
    if (m === 'Purchases') return <Package className="w-4 h-4" />;
    return <Settings className="w-4 h-4" />;
  };

  const handleExport = () => {
    toast({
      title: 'Export Started',
      description: 'Audit log is being exported…',
    });
  };

  const handlePrint = () => window.print();

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Audit Log',
          text: 'Audit log export',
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
          <h1 className="text-3xl font-bold text-foreground">Audit Log</h1>
          <p className="text-muted-foreground">Track critical changes, access events, and operational activity</p>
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
            <CardDescription>Search by user, action, reference number, IP, or details</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="search">Search</Label>
                <div className="relative">
                  <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    id="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search audit log"
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Module</Label>
                <Select value={moduleFilter} onValueChange={setModuleFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Modules</SelectItem>
                    {modules.map((m) => (
                      <SelectItem key={m} value={m}>{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Severity</Label>
                <Select value={severityFilter} onValueChange={(v) => setSeverityFilter(v as any)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="info">Info</SelectItem>
                    <SelectItem value="warning">Warning</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Date Range</Label>
                <Select value={dateRange} onValueChange={setDateRange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7d">Last 7 days</SelectItem>
                    <SelectItem value="30d">Last 30 days</SelectItem>
                    <SelectItem value="90d">Last 90 days</SelectItem>
                    <SelectItem value="1y">Last year</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Outcome</Label>
                <Select value={outcomeFilter} onValueChange={(v) => setOutcomeFilter(v as any)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="success">Success</SelectItem>
                    <SelectItem value="failure">Failure</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="pt-4 flex flex-wrap gap-2">
              <Badge variant="outline">Showing {filtered.length} events</Badge>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Metrics */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6"
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Events</CardTitle>
            <Activity className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.total}</div>
            <div className="text-xs text-muted-foreground">In selected filters</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Warnings</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-700">{metrics.warnings}</div>
            <div className="text-xs text-muted-foreground">Requires review</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Critical</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-700">{metrics.critical}</div>
            <div className="text-xs text-muted-foreground">High impact actions</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Failures</CardTitle>
            <Shield className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-700">{metrics.failures}</div>
            <div className="text-xs text-muted-foreground">Denied / failed operations</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Security Events</CardTitle>
            <Shield className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-700">{metrics.securityEvents}</div>
            <div className="text-xs text-muted-foreground">Auth & access</div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Table */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Events</span>
              <Badge variant="outline">{filtered.length} rows</Badge>
            </CardTitle>
            <CardDescription>Click "View" to see full details for an event</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left">
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">When</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Module</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Action</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">User</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Ref</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Severity</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Outcome</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">IP</th>
                    <th className="py-3 px-2 text-sm font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r) => (
                    <tr key={r.id} className="border-b hover:bg-muted/40">
                      <td className="py-3 px-2 text-sm">{formatWhen(r.timestamp)}</td>
                      <td className="py-3 px-2 text-sm">
                        <span className="inline-flex items-center gap-2">
                          {moduleIcon(r.module)}
                          {r.module}
                        </span>
                      </td>
                      <td className="py-3 px-2">
                        <div className="font-medium">{r.action}</div>
                        <div className="text-xs text-muted-foreground line-clamp-1">{r.details}</div>
                      </td>
                      <td className="py-3 px-2 text-sm">{r.user}</td>
                      <td className="py-3 px-2 text-sm font-mono">{r.referenceNumber}</td>
                      <td className="py-3 px-2">{severityBadge(r.severity)}</td>
                      <td className="py-3 px-2">{outcomeBadge(r.outcome)}</td>
                      <td className="py-3 px-2 text-sm font-mono">{r.ipAddress}</td>
                      <td className="py-3 px-2">
                        <Button variant="outline" size="sm" onClick={() => setSelected(r)}>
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
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Audit Event Details</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xl font-semibold">{selected.action}</div>
                  <div className="text-sm text-muted-foreground">{formatWhen(selected.timestamp)}</div>
                </div>
                <div className="flex gap-2">
                  {severityBadge(selected.severity)}
                  {outcomeBadge(selected.outcome)}
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground">User</div>
                  <div className="font-semibold">{selected.user}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Module</div>
                  <div className="font-semibold inline-flex items-center gap-2">{moduleIcon(selected.module)} {selected.module}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Reference</div>
                  <div className="font-semibold font-mono">{selected.referenceNumber}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">IP Address</div>
                  <div className="font-semibold font-mono">{selected.ipAddress}</div>
                </div>
              </div>

              <div>
                <div className="text-sm text-muted-foreground">Details</div>
                <div className="mt-1 p-3 rounded-md border bg-muted/30 text-sm">{selected.details}</div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setSelected(null)}>Close</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AuditLog;
