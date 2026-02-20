import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Users, FileText, FileCheck, Receipt } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const Sales = () => {
  const navigate = useNavigate();

  const modules = [
    {
      title: 'Customers',
      description: 'Manage your customer database',
      icon: Users,
      href: '/sales/customers',
      color: 'bg-primary-light text-primary',
    },
    {
      title: 'Invoices',
      description: 'Create and manage sales invoices',
      icon: FileText,
      href: '/sales/invoices',
      color: 'bg-success-light text-success',
    },
    {
      title: 'Quotes',
      description: 'Create quotes and estimates',
      icon: FileCheck,
      href: '/sales/quotes',
      color: 'bg-info-light text-info',
    },
    {
      title: 'Credit Notes',
      description: 'Manage credit notes and returns',
      icon: Receipt,
      href: '/sales/credit-notes',
      color: 'bg-accent-light text-accent',
    },
  ];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold gradient-text">Sales</h1>
        <p className="text-muted-foreground mt-1">Manage your sales operations</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {modules.map((module, i) => {
          const Icon = module.icon;
          return (
            <motion.div
              key={module.title}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -4 }}
            >
              <Card
                className="cursor-pointer hover:shadow-lg transition-all"
                onClick={() => navigate(module.href)}
              >
                <CardHeader>
                  <div className={`w-12 h-12 rounded-lg ${module.color} flex items-center justify-center mb-2`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <CardTitle>{module.title}</CardTitle>
                  <CardDescription>{module.description}</CardDescription>
                </CardHeader>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default Sales;
