import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FileText, TrendingUp, PieChart, DollarSign, Package, Users } from 'lucide-react';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const Reports = () => {
  const navigate = useNavigate();

  const reports = [
    {
      title: 'Profit & Loss',
      description: 'View income and expenses',
      icon: TrendingUp,
      color: 'bg-success-light text-success',
      href: '/reports/profit-loss',
    },
    {
      title: 'Balance Sheet',
      description: 'Assets, liabilities & equity',
      icon: PieChart,
      color: 'bg-info-light text-info',
      href: '/reports/balance-sheet',
    },
    {
      title: 'Cash Flow',
      description: 'Track cash movements',
      icon: DollarSign,
      color: 'bg-primary-light text-primary',
      href: '/reports/cash-flow',
    },
    {
      title: 'Tax Summary',
      description: 'Tax reports and summaries',
      icon: FileText,
      color: 'bg-accent-light text-accent',
      href: '/reports/tax-summary',
    },
    {
      title: 'Inventory Summary',
      description: 'Stock levels and movements',
      icon: Package,
      color: 'bg-secondary-light text-secondary',
      href: '/reports/inventory-summary',
    },
    {
      title: 'Top Customers',
      description: 'Best customers by revenue',
      icon: Users,
      color: 'bg-warning-light text-warning',
      href: '/reports/top-customers',
    },
  ];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold gradient-text">Reports & Analytics</h1>
        <p className="text-muted-foreground mt-1">
          Comprehensive business insights and reports
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((report, i) => {
          const Icon = report.icon;
          return (
            <motion.div
              key={report.title}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -4 }}
            >
              <Card 
                className="cursor-pointer hover:shadow-lg transition-all h-full"
                onClick={() => navigate(report.href)}
              >
                <CardHeader>
                  <div className={`w-12 h-12 rounded-lg ${report.color} flex items-center justify-center mb-3`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <CardTitle>{report.title}</CardTitle>
                  <CardDescription>{report.description}</CardDescription>
                </CardHeader>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default Reports;
