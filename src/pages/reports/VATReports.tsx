import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, Download, Calendar, TrendingUp, TrendingDown, DollarSign,
  Calculator, Filter, Plus, Printer, Share2, RefreshCw, AlertCircle,
  CheckCircle, Receipt, CreditCard, Building2, PieChart as PieChartIcon, BarChart3,
  Percent, Eye, FileSpreadsheet, Upload, Mail, Clock, Info
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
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

const VATReports = () => {
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });
  const [reports, setReports] = useState<any[]>([]);
  const [selectedReport, setSelectedReport] = useState<any | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState('current');
  const [isLoading, setIsLoading] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const { toast } = useToast();

  const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899'];

  useEffect(() => {
    loadReports();
  }, [selectedPeriod, dateRange]);

  const loadReports = () => {
    setIsLoading(true);
    
    // Simulate comprehensive VAT reports data
    const mockReports = [
      {
        id: '1',
        period: 'Q4 2024',
        startDate: '2024-10-01',
        endDate: '2024-12-31',
        status: 'filed',
        filingDate: '2024-01-20',
        dueDate: '2024-01-20',
        boxes: {
          box1: { label: 'Standard Rated Supplies', value: 1250000, vat: 125000 },
          box2: { label: 'Zero Rated Supplies', value: 250000, vat: 0 },
          box3: { label: 'Exempt Supplies', value: 125000, vat: 0 },
          box4: { label: 'Output VAT Due', value: 125000 },
          box5: { label: 'Input VAT Recoverable', value: 75000 },
          box6: { label: 'Net VAT Payable', value: 50000 },
          box7: { label: 'Total Sales/Turnover', value: 1625000 }
        },
        summary: {
          totalTaxableSupplies: 1250000,
          totalExemptSupplies: 125000,
          totalOutputTax: 125000,
          totalInputTax: 75000,
          netTaxPayable: 50000,
          effectiveVATRate: 4.0
        },
        createdAt: '2024-01-15',
        createdBy: 'Ahmed Hassan'
      },
      {
        id: '2',
        period: 'Q3 2024',
        startDate: '2024-07-01',
        endDate: '2024-09-30',
        status: 'filed',
        filingDate: '2024-10-20',
        dueDate: '2024-10-20',
        boxes: {
          box1: { label: 'Standard Rated Supplies', value: 1180000, vat: 118000 },
          box2: { label: 'Zero Rated Supplies', value: 235000, vat: 0 },
          box3: { label: 'Exempt Supplies', value: 118000, vat: 0 },
          box4: { label: 'Output VAT Due', value: 118000 },
          box5: { label: 'Input VAT Recoverable', value: 71000 },
          box6: { label: 'Net VAT Payable', value: 47000 },
          box7: { label: 'Total Sales/Turnover', value: 1533000 }
        },
        summary: {
          totalTaxableSupplies: 1180000,
          totalExemptSupplies: 118000,
          totalOutputTax: 118000,
          totalInputTax: 71000,
          netTaxPayable: 47000,
          effectiveVATRate: 3.9
        },
        createdAt: '2024-10-15',
        createdBy: 'Ahmed Hassan'
      },
      {
        id: '3',
        period: 'Q2 2024',
        startDate: '2024-04-01',
        endDate: '2024-06-30',
        status: 'draft',
        filingDate: null,
        dueDate: '2024-07-20',
        boxes: {
          box1: { label: 'Standard Rated Supplies', value: 1120000, vat: 112000 },
          box2: { label: 'Zero Rated Supplies', value: 224000, vat: 0 },
          box3: { label: 'Exempt Supplies', value: 112000, vat: 0 },
          box4: { label: 'Output VAT Due', value: 112000 },
          box5: { label: 'Input VAT Recoverable', value: 68000 },
          box6: { label: 'Net VAT Payable', value: 44000 },
          box7: { label: 'Total Sales/Turnover', value: 1456000 }
        },
        summary: {
          totalTaxableSupplies: 1120000,
          totalExemptSupplies: 112000,
          totalOutputTax: 112000,
          totalInputTax: 68000,
          netTaxPayable: 44000,
          effectiveVATRate: 3.8
        },
        createdAt: '2024-07-15',
        createdBy: 'Ahmed Hassan'
      }
    ];

    setReports(mockReports);
    setTimeout(() => setIsLoading(false), 500);
  };

  const handleExportPDF = (report: any) => {
    toast({
      title: "Export Started",
      description: `VAT Report for ${report.period} is being generated as PDF...`,
    });
  };

  const handleExportExcel = (report: any) => {
    toast({
      title: "Export Started",
      description: `VAT Report for ${report.period} is being exported to Excel...`,
    });
  };

  const handleShare = async (report: any) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `VAT Report - ${report.period}`,
          text: `VAT Report for period ${report.period}`,
          url: window.location.href
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    }
  };

  const handleEmailReport = (report: any) => {
    toast({
      title: "Email Sent",
      description: `VAT Report for ${report.period} has been emailed to stakeholders.`,
    });
  };

  const handleFileReport = (report: any) => {
    toast({
      title: "Report Filed",
      description: `VAT Report for ${report.period} has been filed with tax authorities.`,
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AE', {
      style: 'currency',
      currency: 'AED',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'filed': return 'bg-green-100 text-green-800';
      case 'draft': return 'bg-yellow-100 text-yellow-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const generateChartData = () => {
    return reports.map(report => ({
      period: report.period,
      outputVAT: report.boxes.box4.value,
      inputVAT: report.boxes.box5.value,
      netVAT: report.boxes.box6.value,
      totalTurnover: report.boxes.box7.value
    }));
  };

  const generateVATBreakdown = () => {
    if (reports.length === 0) return [];
    
    const latestReport = reports[0];
    return [
      { name: 'Standard Rated', value: latestReport.boxes.box1.value, percentage: (latestReport.boxes.box1.value / latestReport.boxes.box7.value) * 100 },
      { name: 'Zero Rated', value: latestReport.boxes.box2.value, percentage: (latestReport.boxes.box2.value / latestReport.boxes.box7.value) * 100 },
      { name: 'Exempt', value: latestReport.boxes.box3.value, percentage: (latestReport.boxes.box3.value / latestReport.boxes.box7.value) * 100 }
    ];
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
          <h1 className="text-3xl font-bold text-foreground">VAT Reports</h1>
          <p className="text-muted-foreground">
            Value Added Tax reporting and compliance management
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={loadReports}
            disabled={isLoading}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                New VAT Report
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New VAT Report</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="period">Reporting Period</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select period" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="q1-2024">Q1 2024</SelectItem>
                        <SelectItem value="q2-2024">Q2 2024</SelectItem>
                        <SelectItem value="q3-2024">Q3 2024</SelectItem>
                        <SelectItem value="q4-2024">Q4 2024</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="start-date">Start Date</Label>
                    <Input id="start-date" type="date" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end-date">End Date</Label>
                  <Input id="end-date" type="date" />
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={() => setIsCreateDialogOpen(false)}>
                    Generate Report
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Report Filters</CardTitle>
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
              
              {/* Custom Date Range and Filters */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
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
                  <Label htmlFor="period-filter">Period</Label>
                  <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="current">Current Quarter</SelectItem>
                      <SelectItem value="previous">Previous Quarter</SelectItem>
                      <SelectItem value="ytd">Year to Date</SelectItem>
                      <SelectItem value="all">All Periods</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status-filter">Status</Label>
                  <Select defaultValue="all">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="filed">Filed</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="overdue">Overdue</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="year-filter">Year</Label>
                  <Select defaultValue="2024">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2024">2024</SelectItem>
                      <SelectItem value="2023">2023</SelectItem>
                      <SelectItem value="2022">2022</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Key Metrics */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total VAT Payable (Current)
            </CardTitle>
            <Calculator className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(reports.find(r => r.status === 'draft')?.summary.netTaxPayable || 0)}
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              <Clock className="w-3 h-3 mr-1 text-yellow-600" />
              Due in 15 days
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-red-100"></div>
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              VAT Collected (YTD)
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(reports.reduce((sum, r) => sum + r.boxes.box4.value, 0))}
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="w-3 h-3 mr-1 text-green-600" />
              +12.3% from last year
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-green-100"></div>
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              VAT Recoverable (YTD)
            </CardTitle>
            <TrendingDown className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {formatCurrency(reports.reduce((sum, r) => sum + r.boxes.box5.value, 0))}
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="w-3 h-3 mr-1 text-green-600" />
              +8.7% from last year
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-100"></div>
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Effective VAT Rate
            </CardTitle>
            <Percent className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {reports.length > 0 ? `${reports[0].summary.effectiveVATRate.toFixed(1)}%` : '0.0%'}
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              <Info className="w-3 h-3 mr-1 text-purple-600" />
              Weighted average rate
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-purple-100"></div>
        </Card>
      </motion.div>

      {/* Reports List */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">VAT Reports</CardTitle>
            <CardDescription>
              Quarterly VAT returns and filing status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {reports.map((report, index) => (
                <motion.div
                  key={report.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold">{report.period}</h3>
                        <Badge className={getStatusColor(report.status)}>
                          {report.status}
                        </Badge>
                        {report.status === 'draft' && (
                          <Badge variant="outline" className="text-orange-600">
                            <Clock className="w-3 h-3 mr-1" />
                            Due: {new Date(report.dueDate).toLocaleDateString()}
                          </Badge>
                        )}
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Period</p>
                          <p className="font-medium">
                            {new Date(report.startDate).toLocaleDateString()} - {new Date(report.endDate).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Output VAT</p>
                          <p className="font-medium text-green-600">{formatCurrency(report.boxes.box4.value)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Input VAT</p>
                          <p className="font-medium text-blue-600">{formatCurrency(report.boxes.box5.value)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Net VAT</p>
                          <p className="font-medium text-red-600">{formatCurrency(report.boxes.box6.value)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        <span>Created: {new Date(report.createdAt).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>By: {report.createdBy}</span>
                        {report.filingDate && (
                          <>
                            <span>•</span>
                            <span>Filed: {new Date(report.filingDate).toLocaleDateString()}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 ml-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedReport(report)}
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        View
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleExportPDF(report)}
                      >
                        <Download className="w-4 h-4 mr-2" />
                        PDF
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleExportExcel(report)}
                      >
                        <FileSpreadsheet className="w-4 h-4 mr-2" />
                        Excel
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleShare(report)}
                      >
                        <Share2 className="w-4 h-4 mr-2" />
                        Share
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEmailReport(report)}
                      >
                        <Mail className="w-4 h-4 mr-2" />
                        Email
                      </Button>
                      {report.status === 'draft' && (
                        <Button
                          size="sm"
                          onClick={() => handleFileReport(report)}
                        >
                          <FileText className="w-4 h-4 mr-2" />
                          File Report
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Charts Section */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="space-y-6"
      >
        {/* VAT Analysis Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>VAT Analysis Overview</CardTitle>
            <CardDescription>Quarterly comparison of Output VAT, Input VAT, and Net VAT</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={generateChartData()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend />
                <Bar dataKey="outputVAT" fill="#10b981" name="Output VAT" />
                <Bar dataKey="inputVAT" fill="#3b82f6" name="Input VAT" />
                <Bar dataKey="netVAT" fill="#ef4444" name="Net VAT" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* VAT Trend Chart */}
          <Card>
            <CardHeader>
              <CardTitle>VAT Trend Analysis</CardTitle>
              <CardDescription>Quarterly VAT obligations and payments</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={generateChartData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="period" />
                  <YAxis />
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Legend />
                  <Line type="monotone" dataKey="outputVAT" stroke="#10b981" strokeWidth={2} name="Output VAT" />
                  <Line type="monotone" dataKey="inputVAT" stroke="#3b82f6" strokeWidth={2} name="Input VAT" />
                  <Line type="monotone" dataKey="netVAT" stroke="#ef4444" strokeWidth={3} name="Net VAT" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* VAT Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Supply Breakdown (Latest Quarter)</CardTitle>
              <CardDescription>Distribution of taxable and exempt supplies</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={generateVATBreakdown()}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percentage }) => `${name}: ${percentage.toFixed(1)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {generateVATBreakdown().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </motion.div>

      {/* Report Details Dialog */}
      <Dialog open={!!selectedReport} onOpenChange={() => setSelectedReport(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>VAT Report Details - {selectedReport?.period}</DialogTitle>
          </DialogHeader>
          {selectedReport && (
            <div className="space-y-6">
              {/* Report Summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="text-sm text-muted-foreground">Output VAT</div>
                    <div className="text-xl font-bold text-green-600">
                      {formatCurrency(selectedReport.boxes.box4.value)}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-sm text-muted-foreground">Input VAT</div>
                    <div className="text-xl font-bold text-blue-600">
                      {formatCurrency(selectedReport.boxes.box5.value)}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-sm text-muted-foreground">Net VAT</div>
                    <div className="text-xl font-bold text-red-600">
                      {formatCurrency(selectedReport.boxes.box6.value)}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-sm text-muted-foreground">Total Turnover</div>
                    <div className="text-xl font-bold text-purple-600">
                      {formatCurrency(selectedReport.boxes.box7.value)}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* VAT Boxes */}
              <Card>
                <CardHeader>
                  <CardTitle>VAT Return Boxes</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Object.entries(selectedReport.boxes).map(([boxKey, box]: [string, any]) => (
                      <div key={boxKey} className="flex justify-between items-center p-3 border rounded-lg">
                        <div>
                          <div className="font-medium">{box.label}</div>
                          <div className="text-sm text-muted-foreground">Box {boxKey.replace('box', '')}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-lg">{formatCurrency(box.value)}</div>
                          {box.vat !== undefined && (
                            <div className="text-sm text-muted-foreground">VAT: {formatCurrency(box.vat)}</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Actions */}
              <div className="flex justify-between pt-4 border-t">
                <Button variant="outline" onClick={() => setSelectedReport(null)}>
                  Close
                </Button>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => handleExportPDF(selectedReport)}>
                    <Download className="w-4 h-4 mr-2" />
                    Export PDF
                  </Button>
                  <Button variant="outline" onClick={() => handleExportExcel(selectedReport)}>
                    <FileSpreadsheet className="w-4 h-4 mr-2" />
                    Export Excel
                  </Button>
                  {selectedReport.status === 'draft' && (
                    <Button onClick={() => handleFileReport(selectedReport)}>
                      <FileText className="w-4 h-4 mr-2" />
                      File Report
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default VATReports;
