import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  TrendingUp, TrendingDown, Package, AlertTriangle, Clock, DollarSign, BarChart3, Activity, Filter, Download,
  Eye, RefreshCw, Target, Zap, TrendingUp as TrendingUpIcon, TrendingDown as TrendingDownIcon, 
  Brain, Lightbulb, Shield, CheckCircle, AlertCircle, Info, Calendar, MapPin, Building2, Users,
  ShoppingCart, Truck, FileText, Settings, Bell, Star, ArrowUp, ArrowDown, Minus, MoreHorizontal
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { getMockData } from '@/lib/mockData';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface InventoryMetrics {
  totalItems: number;
  totalValue: number;
  lowStockItems: number;
  outOfStockItems: number;
  overstockItems: number;
  expiringItems: number;
  deadStockItems: number;
  fastMovingItems: number;
  slowMovingItems: number;
  turnoverRate: number;
  accuracy: number;
  stockoutRate: number;
  carryingCost: number;
  orderFulfillmentRate: number;
  supplierPerformance: number;
  warehouseUtilization: number;
}

interface ForecastData {
  month: string;
  demand: number;
  predicted: number;
  confidence: number;
}

interface TopItem {
  id: string;
  name: string;
  currentStock: number;
  demand: number;
  trend: 'up' | 'down' | 'stable';
  value: number;
  category: string;
}

interface Alert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  itemId?: string;
  warehouse?: string;
  timestamp: string;
  acknowledged: boolean;
}

interface Recommendation {
  id: string;
  type: 'reorder' | 'adjustment' | 'optimization' | 'action';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  savings: number;
  status: 'pending' | 'implemented' | 'ignored';
}

const Intelligence = () => {
  const [metrics, setMetrics] = useState<InventoryMetrics | null>(null);
  const [forecastData, setForecastData] = useState<ForecastData[]>([]);
  const [topItems, setTopItems] = useState<TopItem[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState('30');
  const [selectedWarehouse, setSelectedWarehouse] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeTab, setActiveTab] = useState('overview');
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

  useEffect(() => {
    loadIntelligenceData();
  }, [selectedPeriod, selectedWarehouse, selectedCategory]);

  const loadIntelligenceData = async () => {
    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Generate comprehensive metrics
    const generatedMetrics: InventoryMetrics = {
      totalItems: 1247,
      totalValue: 2847563,
      lowStockItems: 23,
      outOfStockItems: 8,
      overstockItems: 45,
      expiringItems: 12,
      deadStockItems: 67,
      fastMovingItems: 156,
      slowMovingItems: 89,
      turnoverRate: 4.2,
      accuracy: 94.5,
      stockoutRate: 2.3,
      carryingCost: 187432,
      orderFulfillmentRate: 96.8,
      supplierPerformance: 87.3,
      warehouseUtilization: 78.5
    };

    // Generate forecast data
    const generatedForecastData: ForecastData[] = [
      { month: 'Jan', demand: 1200, predicted: 1150, confidence: 85 },
      { month: 'Feb', demand: 1350, predicted: 1400, confidence: 82 },
      { month: 'Mar', demand: 1480, predicted: 1450, confidence: 88 },
      { month: 'Apr', demand: 1620, predicted: 1680, confidence: 80 },
      { month: 'May', demand: 1750, predicted: 1720, confidence: 85 },
      { month: 'Jun', demand: 1890, predicted: 1950, confidence: 78 },
      { month: 'Jul', demand: 2100, predicted: 2050, confidence: 83 },
      { month: 'Aug', demand: 2250, predicted: 2300, confidence: 79 },
      { month: 'Sep', demand: 1980, predicted: 2000, confidence: 86 },
      { month: 'Oct', demand: 2150, predicted: 2100, confidence: 84 },
      { month: 'Nov', demand: 2380, predicted: 2450, confidence: 81 },
      { month: 'Dec', demand: 2650, predicted: 2600, confidence: 77 }
    ];

    // Generate top items
    const generatedTopItems: TopItem[] = [
      { id: '1', name: 'Laptop Dell XPS 15', currentStock: 45, demand: 120, trend: 'up', value: 125000, category: 'Electronics' },
      { id: '2', name: 'Wireless Mouse', currentStock: 230, demand: 450, trend: 'stable', value: 13500, category: 'Accessories' },
      { id: '3', name: 'Mechanical Keyboard', currentStock: 78, demand: 95, trend: 'up', value: 28500, category: 'Accessories' },
      { id: '4', name: 'USB-C Hub', currentStock: 156, demand: 180, trend: 'down', value: 12480, category: 'Accessories' },
      { id: '5', name: 'Monitor 27"', currentStock: 23, demand: 67, trend: 'up', value: 53600, category: 'Electronics' }
    ];

    // Generate alerts
    const generatedAlerts: Alert[] = [
      {
        id: '1',
        type: 'critical',
        title: 'Critical Stock Shortage',
        description: 'Laptop Dell XPS 15 is out of stock in Dubai Warehouse',
        itemId: '1',
        warehouse: 'Dubai Main',
        timestamp: new Date().toISOString(),
        acknowledged: false
      },
      {
        id: '2',
        type: 'warning',
        title: 'Expiring Items Alert',
        description: '12 items will expire within the next 30 days',
        warehouse: 'Abu Dhabi',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        acknowledged: false
      },
      {
        id: '3',
        type: 'info',
        title: 'New Supplier Performance',
        description: 'Tech Suppliers Inc. achieved 98% delivery rate this month',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        acknowledged: true
      }
    ];

    // Generate recommendations
    const generatedRecommendations: Recommendation[] = [
      {
        id: '1',
        type: 'reorder',
        title: 'Reorder Fast-Moving Items',
        description: 'Increase stock levels for top 5 performing items by 25%',
        impact: 'high',
        savings: 45000,
        status: 'pending'
      },
      {
        id: '2',
        type: 'optimization',
        title: 'Optimize Warehouse Layout',
        description: 'Reorganize Dubai warehouse to reduce picking time by 15%',
        impact: 'medium',
        savings: 28000,
        status: 'pending'
      },
      {
        id: '3',
        type: 'adjustment',
        title: 'Clear Dead Stock',
        description: 'Liquidate 67 items with no movement in 6 months',
        impact: 'medium',
        savings: 15600,
        status: 'implemented'
      }
    ];

    setMetrics(generatedMetrics);
    setForecastData(generatedForecastData);
    setTopItems(generatedTopItems);
    setAlerts(generatedAlerts);
    setRecommendations(generatedRecommendations);
    setIsLoading(false);
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <ArrowUp className="w-4 h-4 text-green-500" />;
      case 'down': return <ArrowDown className="w-4 h-4 text-red-500" />;
      default: return <Minus className="w-4 h-4 text-gray-500" />;
    }
  };

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'critical': return 'destructive';
      case 'warning': return 'default';
      case 'info': return 'secondary';
      default: return 'secondary';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'secondary';
    }
  };

  const acknowledgeAlert = (alertId: string) => {
    setAlerts(alerts.map(alert => 
      alert.id === alertId ? { ...alert, acknowledged: true } : alert
    ));
  };

  const implementRecommendation = (recommendationId: string) => {
    setRecommendations(recommendations.map(rec => 
      rec.id === recommendationId ? { ...rec, status: 'implemented' as const } : rec
    ));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center space-x-2">
          <RefreshCw className="w-6 h-6 animate-spin" />
          <span>Loading Intelligence Data...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold flex items-center">
              <Brain className="w-8 h-8 mr-3 text-blue-500" />
              Inventory Intelligence
            </h1>
            <p className="text-gray-600">AI-powered insights and analytics for smart inventory management</p>
          </div>
          <div className="flex gap-2">
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
                <SelectItem value="365">Last year</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={loadIntelligenceData}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
            <Button>
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Key Metrics Dashboard */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <motion.div whileHover={{ scale: 1.02 }}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600">Total Inventory Value</span>
                  <img
                    src="/new-dirham-symbol-main/svg/UAE_Dirham_Symbol.svg"
                    alt="AED"
                    className="w-5 h-5 object-contain text-green-500"
                  />
                </div>
                <div className="text-2xl font-bold">AED {metrics?.totalValue.toLocaleString()}</div>
                <div className="flex items-center text-sm">
                  <ArrowUp className="w-4 h-4 text-green-500 mr-1" />
                  <span className="text-green-500">12.5%</span>
                  <span className="text-gray-500 ml-1">vs last period</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600">Turnover Rate</span>
                  <Activity className="w-5 h-5 text-blue-500" />
                </div>
                <div className="text-2xl font-bold">{metrics?.turnoverRate}x</div>
                <div className="flex items-center text-sm">
                  <ArrowUp className="w-4 h-4 text-green-500 mr-1" />
                  <span className="text-green-500">0.8x</span>
                  <span className="text-gray-500 ml-1">improvement</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600">Stock Accuracy</span>
                  <Target className="w-5 h-5 text-purple-500" />
                </div>
                <div className="text-2xl font-bold">{metrics?.accuracy}%</div>
                <Progress value={metrics?.accuracy} className="mt-2" />
              </CardContent>
            </Card>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600">Carrying Cost</span>
                  <TrendingDown className="w-5 h-5 text-orange-500" />
                </div>
                <div className="text-2xl font-bold">AED {metrics?.carryingCost.toLocaleString()}</div>
                <div className="flex items-center text-sm">
                  <ArrowDown className="w-4 h-4 text-green-500 mr-1" />
                  <span className="text-green-500">8.2%</span>
                  <span className="text-gray-500 ml-1">reduction</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </motion.div>

      {/* Inventory Health Indicators */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="w-5 h-5 mr-2" />
              Inventory Health Indicators
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-red-500">{metrics?.outOfStockItems}</div>
                <div className="text-sm text-gray-600">Out of Stock</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-500">{metrics?.lowStockItems}</div>
                <div className="text-sm text-gray-600">Low Stock</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-500">{metrics?.overstockItems}</div>
                <div className="text-sm text-gray-600">Overstock</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-500">{metrics?.expiringItems}</div>
                <div className="text-sm text-gray-600">Expiring Soon</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-500">{metrics?.deadStockItems}</div>
                <div className="text-sm text-gray-600">Dead Stock</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-500">{metrics?.fastMovingItems}</div>
                <div className="text-sm text-gray-600">Fast Moving</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-500">{metrics?.slowMovingItems}</div>
                <div className="text-sm text-gray-600">Slow Moving</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-indigo-500">{metrics?.totalItems}</div>
                <div className="text-sm text-gray-600">Total Items</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="forecasting">Demand Forecasting</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
          <TabsTrigger value="recommendations">AI Recommendations</TabsTrigger>
          <TabsTrigger value="optimization">Optimization</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Performing Items */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Star className="w-5 h-5 mr-2" />
                  Top Performing Items
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topItems.map((item, index) => (
                    <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm font-medium">
                          {index + 1}
                        </div>
                        <div>
                          <div className="font-medium">{item.name}</div>
                          <div className="text-sm text-gray-600">{item.category}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">AED {item.value.toLocaleString()}</div>
                        <div className="flex items-center justify-end text-sm">
                          {getTrendIcon(item.trend)}
                          <span className="ml-1">{item.demand}/month</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Alerts */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Bell className="w-5 h-5 mr-2" />
                  Recent Alerts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {alerts.slice(0, 5).map(alert => (
                    <div key={alert.id} className="flex items-start space-x-3 p-3 border rounded-lg">
                      <Badge variant={getAlertColor(alert.type)} className="mt-1">
                        {alert.type}
                      </Badge>
                      <div className="flex-1">
                        <div className="font-medium">{alert.title}</div>
                        <div className="text-sm text-gray-600">{alert.description}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          {new Date(alert.timestamp).toLocaleString()}
                        </div>
                      </div>
                      {!alert.acknowledged && (
                        <Button size="sm" variant="outline" onClick={() => acknowledgeAlert(alert.id)}>
                          Acknowledge
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Inventory Performance Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={forecastData.slice(0, 6)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="demand" stroke="#3b82f6" strokeWidth={2} />
                    <Line type="monotone" dataKey="predicted" stroke="#10b981" strokeWidth={2} strokeDasharray="5 5" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Category Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Electronics', value: 45 },
                        { name: 'Accessories', value: 30 },
                        { name: 'Furniture', value: 15 },
                        { name: 'Others', value: 10 }
                      ]}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label
                    >
                      {COLORS.map((color, index) => (
                        <Cell key={`cell-${index}`} fill={color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Demand Forecasting Tab */}
        <TabsContent value="forecasting" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="w-5 h-5 mr-2" />
                AI-Powered Demand Forecasting
              </CardTitle>
              <CardDescription>
                Predictive analytics using machine learning algorithms to forecast demand with 85%+ accuracy
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <AreaChart data={forecastData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area type="monotone" dataKey="demand" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="predicted" stackId="2" stroke="#10b981" fill="#10b981" fillOpacity={0.6} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Forecast Accuracy</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="text-4xl font-bold text-green-500">87.3%</div>
                  <div className="text-sm text-gray-600 mt-2">Average accuracy across all categories</div>
                  <Progress value={87.3} className="mt-4" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Seasonal Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Q1 Growth</span>
                    <span className="text-green-500">+12.5%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Q2 Stability</span>
                    <span className="text-blue-500">+3.2%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Q3 Peak</span>
                    <span className="text-orange-500">+18.7%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Q4 Holiday</span>
                    <span className="text-purple-500">+25.3%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Model Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>MAPE</span>
                    <span className="text-green-500">8.2%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>RMSE</span>
                    <span className="text-blue-500">124.5</span>
                  </div>
                  <div className="flex justify-between">
                    <span>R² Score</span>
                    <span className="text-purple-500">0.923</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Training Data</span>
                    <span className="text-orange-500">24 months</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>ABC Analysis</CardTitle>
                <CardDescription>
                  Pareto analysis of inventory items by value contribution
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg">
                    <div>
                      <div className="font-medium text-red-700">Class A Items</div>
                      <div className="text-sm text-red-600">Top 20% by value</div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-red-700">80%</div>
                      <div className="text-sm text-red-600">of total value</div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div>
                      <div className="font-medium text-yellow-700">Class B Items</div>
                      <div className="text-sm text-yellow-600">Next 30% by value</div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-yellow-700">15%</div>
                      <div className="text-sm text-yellow-600">of total value</div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div>
                      <div className="font-medium text-green-700">Class C Items</div>
                      <div className="text-sm text-green-600">Bottom 50% by value</div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-green-700">5%</div>
                      <div className="text-sm text-green-600">of total value</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Supplier Performance</CardTitle>
                <CardDescription>
                  Real-time supplier reliability and quality metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={[
                    { name: 'Tech Suppliers', score: 98, quality: 95, delivery: 99 },
                    { name: 'Global Parts', score: 87, quality: 89, delivery: 85 },
                    { name: 'Local Distributors', score: 92, quality: 94, delivery: 90 },
                    { name: 'Direct Import', score: 78, quality: 82, delivery: 74 }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="quality" fill="#3b82f6" />
                    <Bar dataKey="delivery" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Warehouse Efficiency Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-blue-500">{metrics?.warehouseUtilization}%</div>
                  <div className="text-sm text-gray-600">Space Utilization</div>
                  <Progress value={metrics?.warehouseUtilization} className="mt-2" />
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-green-500">{metrics?.orderFulfillmentRate}%</div>
                  <div className="text-sm text-gray-600">Order Fulfillment</div>
                  <Progress value={metrics?.orderFulfillmentRate} className="mt-2" />
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-purple-500">{metrics?.supplierPerformance}%</div>
                  <div className="text-sm text-gray-600">Supplier Score</div>
                  <Progress value={metrics?.supplierPerformance} className="mt-2" />
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-orange-500">{metrics?.stockoutRate}%</div>
                  <div className="text-sm text-gray-600">Stockout Rate</div>
                  <Progress value={metrics?.stockoutRate} className="mt-2" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Alerts Tab */}
        <TabsContent value="alerts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2" />
                Active Inventory Alerts
              </CardTitle>
              <CardDescription>
                Real-time monitoring and intelligent alerting system
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {alerts.map(alert => (
                  <div key={alert.id} className="flex items-start space-x-4 p-4 border rounded-lg hover:bg-gray-50">
                    <Badge variant={getAlertColor(alert.type)} className="mt-1">
                      {alert.type.toUpperCase()}
                    </Badge>
                    <div className="flex-1">
                      <div className="font-medium">{alert.title}</div>
                      <div className="text-gray-600 mt-1">{alert.description}</div>
                      <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                        <span>{new Date(alert.timestamp).toLocaleString()}</span>
                        {alert.warehouse && <span>• {alert.warehouse}</span>}
                        {alert.acknowledged && <span className="text-green-500">• Acknowledged</span>}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline" onClick={() => {
                        setSelectedAlert(alert);
                        setIsDetailsDialogOpen(true);
                      }}>
                        <Eye className="w-4 h-4" />
                      </Button>
                      {!alert.acknowledged && (
                        <Button size="sm" onClick={() => acknowledgeAlert(alert.id)}>
                          Acknowledge
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Recommendations Tab */}
        <TabsContent value="recommendations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Lightbulb className="w-5 h-5 mr-2" />
                AI-Powered Recommendations
              </CardTitle>
              <CardDescription>
                Intelligent suggestions powered by machine learning algorithms
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recommendations.map(rec => (
                  <div key={rec.id} className="flex items-start space-x-4 p-4 border rounded-lg">
                    <div className="mt-1">
                      {rec.type === 'reorder' && <ShoppingCart className="w-5 h-5 text-blue-500" />}
                      {rec.type === 'optimization' && <Settings className="w-5 h-5 text-purple-500" />}
                      {rec.type === 'adjustment' && <RefreshCw className="w-5 h-5 text-orange-500" />}
                      {rec.type === 'action' && <Zap className="w-5 h-5 text-green-500" />}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium">{rec.title}</div>
                      <div className="text-gray-600 mt-1">{rec.description}</div>
                      <div className="flex items-center space-x-4 mt-2">
                        <Badge variant={getImpactColor(rec.impact)}>
                          {rec.impact} impact
                        </Badge>
                        <span className="text-sm text-green-600 font-medium">
                          Potential savings: AED {rec.savings.toLocaleString()}
                        </span>
                        <Badge variant={rec.status === 'implemented' ? 'default' : 'secondary'}>
                          {rec.status}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      {rec.status === 'pending' && (
                        <Button size="sm" onClick={() => implementRecommendation(rec.id)}>
                          Implement
                        </Button>
                      )}
                      <Button size="sm" variant="outline">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Optimization Tab */}
        <TabsContent value="optimization" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Reorder Point Optimization</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="font-medium text-green-700">Optimized Items</div>
                    <div className="text-2xl font-bold text-green-600">234</div>
                    <div className="text-sm text-green-600">Reorder points adjusted</div>
                  </div>
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="font-medium text-blue-700">Cost Reduction</div>
                    <div className="text-2xl font-bold text-blue-600">AED 45,230</div>
                    <div className="text-sm text-blue-600">Monthly savings achieved</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Stock Level Balancing</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                    <div className="font-medium text-purple-700">Excess Stock Identified</div>
                    <div className="text-2xl font-bold text-purple-600">AED 234,500</div>
                    <div className="text-sm text-purple-600">Value to be redistributed</div>
                  </div>
                  <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                    <div className="font-medium text-orange-700">Stockout Prevention</div>
                    <div className="text-2xl font-bold text-orange-600">45</div>
                    <div className="text-sm text-orange-600">Potential stockouts avoided</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Optimization Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center mb-2">
                    <Truck className="w-5 h-5 text-blue-500 mr-2" />
                    <span className="font-medium">Transportation</span>
                  </div>
                  <p className="text-sm text-gray-600">Consolidate shipments to reduce transportation costs by 15%</p>
                  <div className="mt-2 text-sm font-medium text-green-600">Savings: AED 12,400/month</div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center mb-2">
                    <Building2 className="w-5 h-5 text-purple-500 mr-2" />
                    <span className="font-medium">Storage</span>
                  </div>
                  <p className="text-sm text-gray-600">Optimize warehouse layout to increase capacity by 20%</p>
                  <div className="mt-2 text-sm font-medium text-green-600">Savings: AED 8,200/month</div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center mb-2">
                    <Users className="w-5 h-5 text-orange-500 mr-2" />
                    <span className="font-medium">Labor</span>
                  </div>
                  <p className="text-sm text-gray-600">Implement automated picking to reduce labor costs by 25%</p>
                  <div className="mt-2 text-sm font-medium text-green-600">Savings: AED 18,600/month</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Alert Details Dialog */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Alert Details</DialogTitle>
          </DialogHeader>
          {selectedAlert && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Badge variant={getAlertColor(selectedAlert.type)}>
                  {selectedAlert.type.toUpperCase()}
                </Badge>
                <span className="text-sm text-gray-500">
                  {new Date(selectedAlert.timestamp).toLocaleString()}
                </span>
              </div>
              <div>
                <h3 className="font-medium">{selectedAlert.title}</h3>
                <p className="text-gray-600 mt-1">{selectedAlert.description}</p>
              </div>
              {selectedAlert.warehouse && (
                <div>
                  <span className="text-sm text-gray-600">Affected Warehouse:</span>
                  <span className="ml-2 font-medium">{selectedAlert.warehouse}</span>
                </div>
              )}
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsDetailsDialogOpen(false)}>
                  Close
                </Button>
                {!selectedAlert.acknowledged && (
                  <Button onClick={() => {
                    acknowledgeAlert(selectedAlert.id);
                    setIsDetailsDialogOpen(false);
                  }}>
                    Acknowledge Alert
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Intelligence;
