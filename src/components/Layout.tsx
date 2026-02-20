import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  ShoppingCart,
  ShoppingBag,
  Package,
  Wallet,
  FileText,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  ChevronRight,
  ChevronDown,
  User,
  FileText as InvoiceIcon,
  Quote,
  CreditCard,
  Building2,
  Receipt,
  ShoppingCart as PurchaseOrderIcon,
  Receipt as ExpenseIcon,
  Warehouse,
  ArrowLeftRight,
  TrendingUp,
  TrendingDown,
  PieChart,
  DollarSign,
  BarChart3,
  UserCheck,
  UserCircle,
  ClipboardList,
  CalendarDays,
  Truck,
  DollarSign as DollarSignIcon,
  ClipboardCheck,
  Briefcase,
  Shield,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

const navGroups = [
  {
    label: 'Main',
    permission: 'dashboard',
    items: [
      {
        title: 'Dashboard',
        icon: LayoutDashboard,
        path: '/dashboard',
        permission: 'dashboard'
      },
    ],
  },
  {
    label: 'Sales',
    permission: 'sales',
    items: [
      {
        title: 'Customers',
        icon: Users,
        path: '/sales/customers',
        permission: 'sales'
      },
      {
        title: 'Quotes',
        icon: Quote,
        path: '/sales/quotes',
        permission: 'sales'
      },
      {
        title: 'Sales Orders',
        icon: ShoppingBag,
        path: '/sales/orders',
        permission: 'sales'
      },
      {
        title: 'Sales Delivery',
        icon: Truck,
        path: '/sales/delivery',
        permission: 'sales'
      },
      {
        title: 'Invoices',
        icon: InvoiceIcon,
        path: '/sales/invoices',
        permission: 'sales'
      },
      {
        title: 'Customer Payments',
        icon: DollarSign,
        path: '/sales/payments',
        permission: 'sales'
      },
      {
        title: 'Credit Notes',
        icon: CreditCard,
        path: '/sales/credit-notes',
        permission: 'sales'
      },
      {
        title: 'Sales Returns',
        icon: TrendingDown,
        path: '/sales/returns',
        permission: 'sales'
      },
    ],
  },
  {
    label: 'Purchases',
    permission: 'purchases',
    items: [
      {
        title: 'Vendors',
        icon: Building2,
        path: '/purchases/vendors',
        permission: 'purchases'
      },
      {
        title: 'Purchase Orders',
        icon: PurchaseOrderIcon,
        path: '/purchases/orders',
        permission: 'purchases'
      },
      {
        title: 'Goods Received',
        icon: ClipboardCheck,
        path: '/purchases/grn',
        permission: 'purchases'
      },
      {
        title: 'Purchase Invoices',
        icon: Receipt,
        path: '/purchases/invoices',
        permission: 'purchases'
      },
      {
        title: 'Vendor Payments',
        icon: DollarSignIcon,
        path: '/purchases/payments',
        permission: 'purchases'
      },
      {
        title: 'Purchase Returns',
        icon: TrendingDown,
        path: '/purchases/returns',
        permission: 'purchases'
      },
      {
        title: 'Purchase Credit Notes',
        icon: CreditCard,
        path: '/purchases/credit-notes',
        permission: 'purchases'
      },
    ],
  },
  {
    label: 'Manual Income & Expense',
    permission: 'purchases',
    items: [
      {
        title: 'Income',
        icon: TrendingUp,
        path: '/income',
        permission: 'purchases'
      },
      {
        title: 'Expenses',
        icon: ExpenseIcon,
        path: '/purchases/expenses',
        permission: 'purchases'
      },
    ],
  },
  {
    label: 'Inventory',
    permission: 'inventory',
    items: [
      {
        title: 'Items',
        icon: Package,
        path: '/inventory/items',
        permission: 'inventory'
      },
      {
        title: 'Warehouses',
        icon: Warehouse,
        path: '/inventory/warehouses',
        permission: 'inventory'
      },
      {
        title: 'Stock Movements',
        icon: ArrowLeftRight,
        path: '/inventory/movements',
        permission: 'inventory'
      },
      {
        title: 'Stock Transfers',
        icon: Truck,
        path: '/inventory/transfers',
        permission: 'inventory'
      },
      {
        title: 'Stock Adjustments',
        icon: TrendingUp,
        path: '/inventory/adjustments',
        permission: 'inventory'
      },
      {
        title: 'Inventory Intelligence',
        icon: BarChart3,
        path: '/inventory/intelligence',
        permission: 'inventory'
      },
    ],
  },
  {
    label: 'Reports',
    permission: 'reports',
    isDropdown: true,
    icon: FileText,
    items: [
      {
        title: 'Reports',
        icon: FileText,
        path: '/reports',
        permission: 'reports'
      },
    ],
  },
  {
    label: 'System',
    permission: 'system',
    items: [
      {
        title: 'User Management',
        icon: UserCheck,
        path: '/system/users',
        permission: 'users'
      },
    ],
  },
];

const Layout = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [expandedDropdowns, setExpandedDropdowns] = useState<string[]>([]);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, isAuthenticated, checkAuth, hasPermission } = useAuthStore();

  useEffect(() => {
    checkAuth();
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, checkAuth, navigate]);

  // Detect mobile screen size
  useEffect(() => {
    const checkMobile = () => {
      const isMobileView = window.innerWidth < 1024;
      setIsMobile(isMobileView);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);


  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleDropdown = (label: string) => {
    setExpandedDropdowns(prev => 
      prev.includes(label) 
        ? prev.filter(item => item !== label)
        : [...prev, label]
    );
  };

  const isDropdownExpanded = (label: string) => {
    return expandedDropdowns.includes(label);
  };

  // Filter navigation groups based on user permissions
  const filteredNavGroups = navGroups.filter(group => 
    hasPermission(group.permission)
  ).map(group => ({
    ...group,
    items: group.items.filter(item => hasPermission(item.permission))
  })).filter(group => group.items.length > 0);

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Mobile Menu Overlay */}
      {isMobile && isMobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ 
          width: isMobile ? 280 : 256,
          x: isMobile ? (isMobileMenuOpen ? 0 : -280) : 0,
        }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className={`fixed left-0 top-0 z-40 h-screen bg-sidebar border-r border-sidebar-border flex-col ${
          isMobile ? 'flex' : 'hidden md:flex'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="h-16 flex items-center px-4 border-b border-sidebar-border">
            <div className="flex items-center gap-3">
              <motion.img
                src="/sqrlog-removebg-preview.png"
                alt="SAQR Logo"
                className="w-8 h-8 object-contain"
                whileHover={{ scale: 1.1 }}
                transition={{ type: "spring", stiffness: 400, damping: 10 }}
              />
              <span className="text-lg font-bold gradient-text">
                SAQR Inventory 
              </span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 py-4 custom-scrollbar overflow-y-auto">
            {filteredNavGroups.map((group, groupIndex) => (
              <div key={group.label} className="mb-6">
                <motion.h3
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="px-3 mb-2 text-xs font-semibold text-sidebar-foreground uppercase tracking-wider"
                >
                  {group.label}
                </motion.h3>
                
                <ul className="space-y-1">
                  {group.isDropdown ? (
                    // Dropdown menu item
                    <motion.li
                      key={group.label}
                      whileHover={{ x: 2 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <button
                        onClick={() => toggleDropdown(group.label)}
                        className={cn(
                          "relative flex items-center gap-3 px-3 py-3 md:py-2.5 rounded-lg text-sm font-medium transition-all duration-200 hover:bg-sidebar-accent group w-full text-left",
                          isMobile && "py-4 text-base",
                          location.pathname.startsWith('/reports') ? "text-sidebar-primary" : "text-sidebar-foreground"
                        )}
                      >
                        {location.pathname.startsWith('/reports') && (
                          <motion.div
                            layoutId="active-nav-bg"
                            className="absolute inset-0 bg-sidebar-primary/10 rounded-lg border-l-2 border-sidebar-primary"
                            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                          />
                        )}
                        
                        <group.icon className={cn(
                          "h-5 w-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110 relative z-10", 
                          location.pathname.startsWith('/reports') && "text-sidebar-primary"
                        )} />
                        
                        <AnimatePresence>
                          <motion.span
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            className="truncate relative z-10 flex-1"
                          >
                            {group.label}
                          </motion.span>
                        </AnimatePresence>

                        <AnimatePresence>
                          <motion.div
                            initial={{ opacity: 0, rotate: 0 }}
                            animate={{ opacity: 1, rotate: isDropdownExpanded(group.label) ? 180 : 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="relative z-10"
                          >
                            <ChevronDown className="h-4 w-4" />
                          </motion.div>
                        </AnimatePresence>
                      </button>

                      {/* Dropdown items */}
                      <AnimatePresence>
                        {isDropdownExpanded(group.label) && (
                          <motion.ul
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2 }}
                            className="ml-4 mt-1 space-y-1 overflow-hidden"
                          >
                            {group.items.map((item, itemIndex) => {
                              const isActive = location.pathname === item.path;
                              const Icon = item.icon;
                              
                              return (
                                <motion.li
                                  key={item.path}
                                  whileHover={{ x: 2 }}
                                  whileTap={{ scale: 0.98 }}
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: itemIndex * 0.05 }}
                                >
                                  <button
                                    onClick={() => {
                                      navigate(item.path);
                                      if (isMobile) setIsMobileMenuOpen(false);
                                    }}
                                    className={cn(
                                      "relative flex items-center gap-3 px-3 py-2 md:py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:bg-sidebar-accent group w-full text-left",
                                      isMobile && "py-3 text-base",
                                      isActive ? "text-sidebar-primary" : "text-sidebar-foreground"
                                    )}
                                  >
                                    {isActive && (
                                      <motion.div
                                        layoutId="active-nav-bg"
                                        className="absolute inset-0 bg-sidebar-primary/10 rounded-lg border-l-2 border-sidebar-primary"
                                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                      />
                                    )}
                                    
                                    <Icon className={cn(
                                      "h-4 w-4 flex-shrink-0 transition-transform duration-200 group-hover:scale-110 relative z-10", 
                                      isActive && "text-sidebar-primary"
                                    )} />
                                    
                                    <motion.span className="truncate relative z-10">
                                      {item.title}
                                    </motion.span>
                                  </button>
                                </motion.li>
                              );
                            })}
                          </motion.ul>
                        )}
                      </AnimatePresence>
                    </motion.li>
                  ) : (
                    // Regular menu items
                    group.items.map((item, itemIndex) => {
                      const isActive = location.pathname === item.path;
                      const Icon = item.icon;
                      
                      return (
                        <motion.li
                          key={item.path}
                          whileHover={{ x: 2 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <button
                            onClick={() => {
                              navigate(item.path);
                              if (isMobile) setIsMobileMenuOpen(false);
                            }}
                            className={cn(
                              "relative flex items-center gap-3 px-3 py-3 md:py-2.5 rounded-lg text-sm font-medium transition-all duration-200 hover:bg-sidebar-accent group w-full text-left",
                              isMobile && "py-4 text-base",
                              isActive ? "text-sidebar-primary" : "text-sidebar-foreground"
                            )}
                          >
                            {isActive && (
                              <motion.div
                                layoutId="active-nav-bg"
                                className="absolute inset-0 bg-sidebar-primary/10 rounded-lg border-l-2 border-sidebar-primary"
                                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                              />
                            )}
                            
                            <Icon className={cn(
                              "h-5 w-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110 relative z-10", 
                              isActive && "text-sidebar-primary"
                            )} />
                            
                            <motion.span
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              className="truncate relative z-10"
                            >
                              {item.title}
                            </motion.span>
                          </button>
                        </motion.li>
                      );
                    })
                  )}
                </ul>
              </div>
            ))}
          </nav>

          {/* User section */}
          <div className="p-4 border-t border-sidebar-border">
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarFallback className="bg-sidebar-accent text-sidebar-foreground font-semibold">
                  {user?.name?.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sidebar-foreground text-sm font-medium truncate">{user?.name}</p>
                <p className="text-sidebar-foreground/60 text-xs truncate">{user?.email}</p>
              </div>
            </div>
          </div>
        </div>
      </motion.aside>

      {/* Main content */}
      <div
        style={{
          marginLeft: isMobile ? 0 : 256,
        }}
        className={`transition-all duration-300 relative ${
          isMobile ? 'w-full' : ''
        }`}
      >
        {/* Top bar */}
        <header className="h-14 md:h-16 bg-gradient-to-r from-card to-card/95 border-b border-border sticky top-0 z-20 shadow-lg backdrop-blur-sm">
          <div className="h-full px-2 md:px-6 flex items-center justify-between">
            <div className="flex items-center gap-2 md:gap-4">
              {/* Mobile Menu Button */}
              {isMobile && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="bg-primary text-white hover:bg-primary/80 border border-white/20 shadow-lg"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              )}

              {/* Mobile Logo */}
              {isMobile && (
                <motion.img
                  src="/sqrlog-removebg-preview.png"
                  alt="SAQR Logo"
                  className="w-6 h-6 object-contain"
                  whileHover={{ scale: 1.1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 10 }}
                />
              )}
            </div>

            <div className="flex items-center gap-2 md:gap-4">
              {/* Notifications */}
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="relative hover:bg-primary/10 transition-all duration-200"
                  onClick={() => {
                    // Toggle notifications panel
                    alert('Notifications panel would open here - showing new orders, low stock alerts, etc.');
                  }}
                >
                  <Bell className="w-4 h-4 md:w-5 md:h-5" />
                  <motion.span 
                    className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                  />
                </Button>
              </motion.div>

              {/* User Avatar - Desktop */}
              <div className="hidden md:block">
                <Avatar className="cursor-pointer hover:ring-2 hover:ring-primary/20 transition-all">
                  <AvatarFallback className="bg-primary text-white font-semibold">
                    {user?.name?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
              </div>

              {/* Mobile User Avatar */}
              {isMobile && (
                <Avatar className="w-8 h-8 cursor-pointer hover:ring-2 hover:ring-primary/20 transition-all">
                  <AvatarFallback className="bg-primary text-white font-semibold text-xs">
                    {user?.name?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
              )}

              {/* Logout Button */}
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleLogout}
                  className="hover:bg-red-50 hover:text-red-600 transition-all duration-200"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4 md:w-5 md:h-5" />
                </Button>
              </motion.div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-3 sm:p-4 md:p-6 min-h-screen vibrant-mesh overflow-x-hidden">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-full overflow-x-hidden"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
