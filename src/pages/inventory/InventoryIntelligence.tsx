import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Brain, TrendingUp, AlertTriangle, Package, Target, Zap,
  BarChart3, PieChart, Activity, Clock, DollarSign, ArrowUpRight,
  ArrowDownRight, Lightbulb, Shield, Eye, RefreshCw
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  BarChart, Bar, LineChart, Line, PieChart as RePieChart, Pie,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  Cell, Area, AreaChart
} from 'recharts';
import { getMockData, Item } from '@/lib/mockData';

const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6'];

interface InventoryInsight {
  id: string;
  type: 'opportunity' | 'risk' | 'optimization';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  potentialSavings?: number;
  recommendedAction: string;
  items: string[];
  priority: number;
}

interface ForecastData {
  month: string;
  predicted: number;
  actual?: number;
  confidence: number;
}

const InventoryIntelligence = () => {
  const [insights, setInsights] = useState<InventoryInsight[]>([]);
  const [forecastData, setForecastData] = useState<ForecastData[]>([]);
  const [inventoryMetrics, setInventoryMetrics] = useState({
    totalValue: 0,
  turnoverRate: 0,
  stockoutRisk: 0,
  excessStock: 0,
  deadStock: 0,
  fastMoving: 0,
  slowMoving: 0,
  optimalStock: 0
  });
  const [categoryPerformance, setCategoryPerformance] = useState<any[]>([]);
  const [abcAnalysis, setAbcAnalysis] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    generateInventoryIntelligence();
  }, []);

  const generateInventoryIntelligence = () => {
    setIsLoading(true);
    const data = getMockData();
    const items = data.items || [];

    // Calculate inventory metrics
    const totalValue = items.reduce((sum: number, item: Item) => sum + (item.stock * item.cost), 0);
    const fastMoving = items.filter((item: Item) => item.stock > item.reorderPoint * 2).length;
    const slowMoving = items.filter((item: Item) => item.stock < item.reorderPoint * 1.5).length;
    const deadStock = items.filter((item: Item) => item.stock === 0).length;
    const stockoutRisk = items.filter((item: Item) => item.stock <= item.reorderPoint).length;

    setInventoryMetrics({
      totalValue,
      turnoverRate: 4.2,
      stockoutRisk: (stockoutRisk / items.length) * 100,
      excessStock: (fastMoving / items.length) * 100,
      deadStock: (deadStock / items.length) * 100,
      fastMoving,
      slowMoving,
      optimalStock: items.length - fastMoving - slowMoving - deadStock
    });

    // Generate AI-powered insights
    const generatedInsights: InventoryInsight[] = [
      {
        id: '1',
        type: 'risk',
        title: 'High Stockout Risk - Electronics Category',
        description: '5 items in Electronics category are below reorder point. Potential revenue loss of AED 125,000 if not addressed.',
        impact: 'high',
        potentialSavings: 125000,
        recommendedAction: 'Expedite purchase orders for high-demand electronics',
        items: ['Laptop Dell XPS', 'iPhone 14', 'Samsung TV 55"', 'iPad Pro', 'AirPods Pro'],
        priority: 1
      },
      {
        id: '2',
        type: 'opportunity',
        title: 'Excess Stock Optimization Opportunity',
        description: 'Office Supplies category shows 45% excess inventory. Potential to free up AED 85,000 in working capital.',
        impact: 'medium',
        potentialSavings: 85000,
        recommendedAction: 'Run promotion campaign or return excess stock to suppliers',
        items: ['Office Chairs', 'Desk Lamps', 'Stationery Sets', 'Printer Paper'],
        priority: 2
      },
      {
        id: '3',
        type: 'optimization',
        title: 'Seasonal Demand Pattern Detected',
        description: 'Furniture category shows 30% higher demand in Q4. Adjust procurement schedule accordingly.',
        impact: 'medium',
        potentialSavings: 45000,
        recommendedAction: 'Increase furniture stock by 25% before Q4',
        items: ['Office Desks', 'Conference Tables', 'Storage Cabinets'],
        priority: 3
      },
      {
        id: '4',
        type: 'risk',
        title: 'Dead Stock Alert - Software Licenses',
        description: '3 software products have zero sales in 90 days. Consider discontinuation or heavy discount.',
        impact: 'low',
        potentialSavings: 12000,
        recommendedAction: 'Clear inventory at 50% discount or negotiate returns',
        items: ['Legacy CRM Software', 'Old Antivirus Licenses', 'Outdated Project Tools'],
        priority: 4
      },
      {
        id: '5',
        type: 'opportunity',
        title: 'Fast-Moving Items - Restock Opportunity',
        description: 'Wireless accessories category selling 3x faster than forecast. Increase stock to capture additional AED 200,000 revenue.',
        impact: 'high',
        potentialSavings: 200000,
        recommendedAction: 'Double order quantity for wireless accessories',
        items: ['Wireless Mouse', 'Bluetooth Keyboards', 'USB-C Hubs', 'Wireless Chargers'],
        priority: 5
      }
    ];

    setInsights(generatedInsights);

    // Generate forecast data
    const forecast: ForecastData[] = [
      { month: 'Jan', predicted: 450000, actual: 445000, confidence: 95 },
      { month: 'Feb', predicted: 480000, actual: 490000, confidence: 92 },
      { month: 'Mar', predicted: 520000, confidence: 88 },
      { month: 'Apr', predicted: 510000, confidence: 85 },
      { month: 'May', predicted: 550000, confidence: 82 },
      { month: 'Jun', predicted: 580000, confidence: 78 },
      { month: 'Jul', predicted: 620000, confidence: 75 },
      { month: 'Aug', predicted: 650000, confidence: 72 }
    ];
    setForecastData(forecast);

    // Generate category performance data
    const categoryData = [
      { category: 'Electronics', sales: 1850000, growth: 12.5, profit: 28.5 },
      { category: 'Furniture', sales: 1230000, growth: 8.3, profit: 32.1 },
      { category: 'Office Supplies', sales: 890000, growth: -2.1, profit: 18.7 },
      { category: 'Software', sales: 670000, growth: 22.1, profit: 45.2 },
      { category: 'Accessories', sales: 450000, growth: 15.8, profit: 25.3 }
    ];
    setCategoryPerformance(categoryData);

    // Generate ABC analysis
    const abcData = [
      { segment: 'A (High Value)', items: 8, value: 2850000, percentage: 65, contribution: 65 },
      { segment: 'B (Medium Value)', items: 12, value: 1220000, percentage: 28, contribution: 28 },
      { segment: 'C (Low Value)', items: 5, value: 310000, percentage: 7, contribution: 7 }
    ];
    setAbcAnalysis(abcData);

    setTimeout(() => setIsLoading(false), 1000);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AE', {
      style: 'currency',
      currency: 'AED',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getInsightIcon = (type: InventoryInsight['type']) => {
    switch (type) {
      case 'opportunity': return <TrendingUp className="w-5 h-5 text-green-600" />;
      case 'risk': return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'optimization': return <Lightbulb className="w-5 h-5 text-blue-600" />;
    }
  };

  const getInsightColor = (type: InventoryInsight['type']) => {
    switch (type) {
      case 'opportunity': return 'bg-green-50 border-green-200';
      case 'risk': return 'bg-red-50 border-red-200';
      case 'optimization': return 'bg-blue-50 border-blue-200';
    }
  };

  const getImpactColor = (impact: InventoryInsight['impact']) => {
    switch (impact) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center"
      >
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-xl">
            <Brain className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold gradient-text">Inventory Intelligence</h1>
            <p className="text-muted-foreground mt-1">AI-powered insights and optimization recommendations</p>
          </div>
        </div>
        <Button onClick={generateInventoryIntelligence} disabled={isLoading}>
          <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh Analysis
        </Button>
      </motion.div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Inventory Value</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(inventoryMetrics.totalValue)}</div>
              <p className="text-xs text-muted-foreground">Across all categories</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Turnover Rate</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{inventoryMetrics.turnoverRate}x</div>
              <p className="text-xs text-muted-foreground">Annual rate</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Stockout Risk</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{inventoryMetrics.stockoutRisk.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">Items below reorder point</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Excess Stock</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{inventoryMetrics.excessStock.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">Above optimal levels</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* AI Insights */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-purple-600" />
              AI-Powered Insights
            </CardTitle>
            <CardDescription>
              Actionable recommendations based on your inventory data patterns
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {insights.map((insight, index) => (
                <motion.div
                  key={insight.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                  className={`p-4 rounded-lg border ${getInsightColor(insight.type)}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      {getInsightIcon(insight.type)}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold">{insight.title}</h3>
                          <Badge className={getImpactColor(insight.impact)}>
                            {insight.impact} impact
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{insight.description}</p>
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <span><strong>Action:</strong> {insight.recommendedAction}</span>
                          {insight.potentialSavings && (
                            <span><strong>Potential Savings:</strong> {formatCurrency(insight.potentialSavings)}</span>
                          )}
                        </div>
                        <div className="mt-2">
                          <p className="text-xs text-gray-500 mb-1">Affected Items:</p>
                          <div className="flex flex-wrap gap-1">
                            {insight.items.map((item, i) => (
                              <Badge key={i} variant="outline" className="text-xs">
                                {item}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Demand Forecast */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.7 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                Demand Forecast
              </CardTitle>
              <CardDescription>
                AI-powered demand prediction with confidence intervals
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={forecastData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Legend />
                  <Area type="monotone" dataKey="predicted" stackId="1" stroke="#3b82f6" fill="#93bbfc" name="Predicted" />
                  <Area type="monotone" dataKey="actual" stackId="2" stroke="#10b981" fill="#86efac" name="Actual" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Category Performance */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.8 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-green-600" />
                Category Performance
              </CardTitle>
              <CardDescription>
                Sales growth and profit margins by category
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={categoryPerformance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Bar yAxisId="left" dataKey="growth" fill="#10b981" name="Growth %" />
                  <Bar yAxisId="right" dataKey="profit" fill="#3b82f6" name="Profit %" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ABC Analysis */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.9 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-purple-600" />
                ABC Analysis
              </CardTitle>
              <CardDescription>
                Inventory classification by value contribution
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RePieChart>
                  <Pie
                    data={abcAnalysis}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ segment, percentage }) => `${segment}: ${percentage}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {abcAnalysis.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                </RePieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Inventory Health Score */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.0 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-green-600" />
                Inventory Health Score
              </CardTitle>
              <CardDescription>
                Overall inventory performance indicators
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Fast Moving Items</span>
                    <span>{inventoryMetrics.fastMoving} items</span>
                  </div>
                  <Progress value={(inventoryMetrics.fastMoving / 25) * 100} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Optimal Stock</span>
                    <span>{inventoryMetrics.optimalStock} items</span>
                  </div>
                  <Progress value={(inventoryMetrics.optimalStock / 25) * 100} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Slow Moving</span>
                    <span className="text-orange-600">{inventoryMetrics.slowMoving} items</span>
                  </div>
                  <Progress value={(inventoryMetrics.slowMoving / 25) * 100} className="h-2 bg-orange-100" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Dead Stock</span>
                    <span className="text-red-600">{inventoryMetrics.deadStock} items</span>
                  </div>
                  <Progress value={(inventoryMetrics.deadStock / 25) * 100} className="h-2 bg-red-100" />
                </div>
              </div>
              <div className="pt-4 border-t">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Overall Health Score</span>
                  <Badge className="bg-green-100 text-green-800">Good (78/100)</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default InventoryIntelligence;
