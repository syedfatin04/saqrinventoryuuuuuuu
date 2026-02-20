import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Package, Warehouse, ArrowLeftRight, Brain } from 'lucide-react';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const Inventory = () => {
  const navigate = useNavigate();

  const modules = [
    {
      title: 'Items',
      description: 'Manage your product catalog and stock',
      icon: Package,
      href: '/inventory/items',
      color: 'bg-primary-light text-primary',
    },
    {
      title: 'Warehouses',
      description: 'Manage warehouse locations',
      icon: Warehouse,
      href: '/inventory/warehouses',
      color: 'bg-secondary-light text-secondary',
    },
    {
      title: 'Stock Movements',
      description: 'Track inventory transactions',
      icon: ArrowLeftRight,
      href: '/inventory/movements',
      color: 'bg-info-light text-info',
    },
    {
      title: 'Inventory Intelligence',
      description: 'AI-powered insights and optimization',
      icon: Brain,
      href: '/inventory/intelligence',
      color: 'bg-purple-100 text-purple-600',
    },
  ];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold gradient-text">Inventory</h1>
        <p className="text-muted-foreground mt-1">Manage your inventory and stock</p>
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

export default Inventory;
