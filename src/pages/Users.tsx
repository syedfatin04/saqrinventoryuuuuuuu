import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Search, Edit, Trash2, User, Shield, Mail, Calendar, 
  Filter, Download, Eye, MoreHorizontal, UserPlus, Lock, Unlock,
  CheckCircle, XCircle, AlertCircle, Building2, Phone, MapPin,
  LayoutDashboard, UserCircle, FileText, CreditCard, ShoppingBag,
  Package, Warehouse, ArrowLeftRight, Truck, TrendingUp, TrendingDown,
  PieChart, DollarSign, BarChart3, Receipt
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Checkbox } from '@/components/ui/checkbox';
import { getMockData, updateMockData } from '@/lib/mockData';
import { useToast } from '@/hooks/use-toast';
import { FadeIn, StaggerContainer } from '@/components/animations';

interface PagePermission {
  id: string;
  name: string;
  path: string;
  icon: React.ReactNode;
  category: string;
}

const availablePages: PagePermission[] = [
  // Main
  { id: 'dashboard', name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard className="w-4 h-4" />, category: 'Main' },
  
  // Sales
  { id: 'customers', name: 'Customers', path: '/sales/customers', icon: <UserCircle className="w-4 h-4" />, category: 'Sales' },
  { id: 'quotes', name: 'Quotes', path: '/sales/quotes', icon: <FileText className="w-4 h-4" />, category: 'Sales' },
  { id: 'sales-orders', name: 'Sales Orders', path: '/sales/orders', icon: <Receipt className="w-4 h-4" />, category: 'Sales' },
  { id: 'invoices', name: 'Invoices', path: '/sales/invoices', icon: <FileText className="w-4 h-4" />, category: 'Sales' },
  { id: 'credit-notes', name: 'Credit Notes', path: '/sales/credit-notes', icon: <CreditCard className="w-4 h-4" />, category: 'Sales' },
  
  // Purchases
  { id: 'vendors', name: 'Vendors', path: '/purchases/vendors', icon: <Building2 className="w-4 h-4" />, category: 'Purchases' },
  { id: 'purchase-orders', name: 'Purchase Orders', path: '/purchases/orders', icon: <ShoppingBag className="w-4 h-4" />, category: 'Purchases' },
  { id: 'goods-received', name: 'Goods Received', path: '/purchases/grn', icon: <Truck className="w-4 h-4" />, category: 'Purchases' },
  { id: 'purchase-invoices', name: 'Purchase Invoices', path: '/purchases/invoices', icon: <FileText className="w-4 h-4" />, category: 'Purchases' },
  { id: 'purchase-returns', name: 'Purchase Returns', path: '/purchases/returns', icon: <CreditCard className="w-4 h-4" />, category: 'Purchases' },
  { id: 'expenses', name: 'Expenses', path: '/purchases/expenses', icon: <TrendingDown className="w-4 h-4" />, category: 'Purchases' },
  
  // Inventory
  { id: 'items', name: 'Items', path: '/inventory/items', icon: <Package className="w-4 h-4" />, category: 'Inventory' },
  { id: 'warehouses', name: 'Warehouses', path: '/inventory/warehouses', icon: <Warehouse className="w-4 h-4" />, category: 'Inventory' },
  { id: 'stock-movements', name: 'Stock Movements', path: '/inventory/movements', icon: <ArrowLeftRight className="w-4 h-4" />, category: 'Inventory' },
  { id: 'stock-transfers', name: 'Stock Transfers', path: '/inventory/transfers', icon: <ArrowLeftRight className="w-4 h-4" />, category: 'Inventory' },
  { id: 'stock-adjustments', name: 'Stock Adjustments', path: '/inventory/adjustments', icon: <TrendingUp className="w-4 h-4" />, category: 'Inventory' },
  { id: 'inventory-intelligence', name: 'Inventory Intelligence', path: '/inventory/intelligence', icon: <TrendingUp className="w-4 h-4" />, category: 'Inventory' },
  
  // Reports
  { id: 'reports', name: 'Reports', path: '/reports', icon: <BarChart3 className="w-4 h-4" />, category: 'Reports' },
  { id: 'profit-loss', name: 'Profit & Loss', path: '/reports/profit-loss', icon: <TrendingUp className="w-4 h-4" />, category: 'Reports' },
  { id: 'balance-sheet', name: 'Balance Sheet', path: '/reports/balance-sheet', icon: <PieChart className="w-4 h-4" />, category: 'Reports' },
  { id: 'vat-reports', name: 'VAT Reports', path: '/reports/vat', icon: <FileText className="w-4 h-4" />, category: 'Reports' },
  { id: 'inventory-summary', name: 'Inventory Summary', path: '/reports/inventory-summary', icon: <BarChart3 className="w-4 h-4" />, category: 'Reports' },
  { id: 'top-customers', name: 'Top Customers', path: '/reports/top-customers', icon: <UserCircle className="w-4 h-4" />, category: 'Reports' },
  { id: 'income', name: 'Income', path: '/reports/income', icon: <TrendingUp className="w-4 h-4" />, category: 'Reports' },
  { id: 'expenses-report', name: 'Expenses', path: '/reports/expenses', icon: <TrendingDown className="w-4 h-4" />, category: 'Reports' },
  { id: 'audit-log', name: 'Audit Log', path: '/reports/audit-log', icon: <FileText className="w-4 h-4" />, category: 'Reports' },
  
  // System
  { id: 'users', name: 'Users', path: '/users', icon: <User className="w-4 h-4" />, category: 'System' },
];

interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  department?: string;
  location?: string;
  status: 'active' | 'inactive' | 'suspended';
  lastLogin: Date;
  createdAt: Date;
  avatar?: string;
  pagePermissions: string[];
}

const Users = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedPages, setSelectedPages] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: '',
    department: '',
    location: '',
    status: 'active' as 'active' | 'inactive' | 'suspended',
    password: '',
    confirmPassword: ''
  });
  const { toast } = useToast();

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = () => {
    const mockUsers: User[] = [
      {
        id: '1',
        name: 'Ahmed Hassan',
        email: 'ahmed.hassan@saqr.com',
        phone: '+971 50 123 4567',
        role: 'Super Admin',
        department: 'IT',
        location: 'Dubai',
        status: 'active',
        lastLogin: new Date('2024-01-15T10:30:00'),
        createdAt: new Date('2023-06-01'),
        avatar: '/avatars/ahmed.jpg',
        pagePermissions: availablePages.map(page => page.id)
      },
      {
        id: '2',
        name: 'Sarah Mohammed',
        email: 'sarah.mohammed@saqr.com',
        phone: '+971 50 234 5678',
        role: 'Sales Manager',
        department: 'Sales',
        location: 'Abu Dhabi',
        status: 'active',
        lastLogin: new Date('2024-01-15T09:15:00'),
        createdAt: new Date('2023-07-15'),
        avatar: '/avatars/sarah.jpg',
        pagePermissions: ['dashboard', 'customers', 'quotes', 'sales-orders', 'invoices', 'credit-notes', 'reports', 'profit-loss', 'top-customers']
      },
      {
        id: '3',
        name: 'Omar Khalid',
        email: 'omar.khalid@saqr.com',
        phone: '+971 50 345 6789',
        role: 'Inventory Manager',
        department: 'Inventory',
        location: 'Sharjah',
        status: 'active',
        lastLogin: new Date('2024-01-14T16:45:00'),
        createdAt: new Date('2023-08-01'),
        avatar: '/avatars/omar.jpg',
        pagePermissions: ['dashboard', 'items', 'warehouses', 'stock-movements', 'stock-transfers', 'stock-adjustments', 'inventory-intelligence', 'reports', 'inventory-summary']
      },
      {
        id: '4',
        name: 'Fatima Ali',
        email: 'fatima.ali@saqr.com',
        phone: '+971 50 456 7890',
        role: 'Accountant',
        department: 'Finance',
        location: 'Dubai',
        status: 'active',
        lastLogin: new Date('2024-01-15T11:20:00'),
        createdAt: new Date('2023-09-01'),
        avatar: '/avatars/fatima.jpg',
        pagePermissions: ['dashboard', 'vendors', 'purchase-orders', 'goods-received', 'purchase-invoices', 'purchase-returns', 'expenses', 'reports', 'profit-loss', 'balance-sheet', 'vat-reports', 'income', 'expenses-report']
      },
      {
        id: '5',
        name: 'Mohammed Said',
        email: 'mohammed.said@saqr.com',
        phone: '+971 50 567 8901',
        role: 'Sales Executive',
        department: 'Sales',
        location: 'Dubai',
        status: 'inactive',
        lastLogin: new Date('2024-01-10T14:30:00'),
        createdAt: new Date('2023-10-15'),
        avatar: '/avatars/mohammed.jpg',
        pagePermissions: ['dashboard', 'customers', 'quotes', 'sales-orders', 'invoices']
      }
    ];
    setUsers(mockUsers);
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.role.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || user.status === filterStatus;
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    return matchesSearch && matchesStatus && matchesRole;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      case 'suspended': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'Super Admin': return 'bg-purple-100 text-purple-800';
      case 'Sales Manager': return 'bg-blue-100 text-blue-800';
      case 'Inventory Manager': return 'bg-orange-100 text-orange-800';
      case 'Accountant': return 'bg-green-100 text-green-800';
      case 'Sales Executive': return 'bg-indigo-100 text-indigo-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleCreateUser = () => {
    const newUser: User = {
      id: Date.now().toString(),
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      role: formData.role,
      department: formData.department,
      location: formData.location,
      status: formData.status,
      lastLogin: new Date(),
      createdAt: new Date(),
      pagePermissions: selectedPages
    };

    setUsers([newUser, ...users]);
    setIsCreateDialogOpen(false);
    resetForm();
    setSelectedPages([]);
    toast({
      title: "User Created",
      description: `${newUser.name} has been added successfully.`,
    });
  };

  const handleEditUser = () => {
    if (!selectedUser) return;

    const updatedUsers = users.map(user => 
      user.id === selectedUser.id 
        ? { 
            ...user, 
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            role: formData.role,
            department: formData.department,
            location: formData.location,
            status: formData.status,
            pagePermissions: selectedPages
          }
        : user
    );

    setUsers(updatedUsers);
    setIsEditDialogOpen(false);
    resetForm();
    setSelectedPages([]);
    toast({
      title: "User Updated",
      description: `${formData.name}'s information has been updated.`,
    });
  };

  const handleDeleteUser = (userId: string) => {
    const userToDelete = users.find(u => u.id === userId);
    if (!userToDelete) return;

    setUsers(users.filter(user => user.id !== userId));
    toast({
      title: "User Deleted",
      description: `${userToDelete.name} has been removed from the system.`,
      variant: "destructive",
    });
  };

  const toggleUserStatus = (userId: string) => {
    const updatedUsers = users.map(user => 
      user.id === userId 
        ? { ...user, status: user.status === 'active' ? 'inactive' : 'active' as 'active' | 'inactive' }
        : user
    );

    setUsers(updatedUsers);
    const user = users.find(u => u.id === userId);
    toast({
      title: "Status Updated",
      description: `${user?.name} is now ${user?.status === 'active' ? 'inactive' : 'active'}.`,
    });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      role: '',
      department: '',
      location: '',
      status: 'active',
      password: '',
      confirmPassword: ''
    });
    setSelectedUser(null);
    setSelectedPages([]);
  };

  const openEditDialog = (user: User) => {
    setSelectedUser(user);
    setSelectedPages(user.pagePermissions);
    setFormData({
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      role: user.role,
      department: user.department || '',
      location: user.location || '',
      status: user.status,
      password: '',
      confirmPassword: ''
    });
    setIsEditDialogOpen(true);
  };

  const openViewDialog = (user: User) => {
    setSelectedUser(user);
    setIsViewDialogOpen(true);
  };

  // Calculate user statistics
  const activeUsers = users.filter(user => user.status === 'active').length;
  const inactiveUsers = users.filter(user => user.status === 'inactive').length;
  const suspendedUsers = users.filter(user => user.status === 'suspended').length;

  return (
    <div className="space-y-6">
      <FadeIn>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Users Management</h1>
            <p className="text-muted-foreground">Manage system users and their permissions</p>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <UserPlus className="w-4 h-4" />
                Add User
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New User</DialogTitle>
                <DialogDescription>
                  Add a new user to the system with appropriate role and permissions
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-6 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="Enter full name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      placeholder="Enter email address"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      placeholder="Enter phone number"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">Role</Label>
                    <Select value={formData.role} onValueChange={(value) => setFormData({...formData, role: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Super Admin">Super Admin</SelectItem>
                        <SelectItem value="Sales Manager">Sales Manager</SelectItem>
                        <SelectItem value="Inventory Manager">Inventory Manager</SelectItem>
                        <SelectItem value="Accountant">Accountant</SelectItem>
                        <SelectItem value="Sales Executive">Sales Executive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                {/* Page Permissions */}
                <div className="space-y-4">
                  <Label className="text-lg font-semibold">Page Permissions</Label>
                  <p className="text-sm text-muted-foreground">Select the pages this user can access. Ticking a page grants full access (view, create, edit, delete) for that page.</p>
                  
                  <div className="max-h-60 overflow-y-auto border rounded-lg p-4 space-y-4">
                    {['Main', 'Sales', 'Purchases', 'Inventory', 'Reports', 'System'].map((category) => (
                      <div key={category}>
                        <h4 className="font-medium text-sm mb-2 text-muted-foreground">{category}</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {availablePages
                            .filter(page => page.category === category)
                            .map((page) => (
                              <div key={page.id} className="flex items-center space-x-2">
                                <Checkbox
                                  id={page.id}
                                  checked={selectedPages.includes(page.id)}
                                  onCheckedChange={(checked) => {
                                    if (checked) {
                                      setSelectedPages([...selectedPages, page.id]);
                                    } else {
                                      setSelectedPages(selectedPages.filter(id => id !== page.id));
                                    }
                                  }}
                                />
                                <Label 
                                  htmlFor={page.id}
                                  className="text-sm flex items-center gap-2 cursor-pointer"
                                >
                                  {page.icon}
                                  {page.name}
                                </Label>
                              </div>
                            ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      {selectedPages.length} of {availablePages.length} pages selected
                    </span>
                    <div className="space-x-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedPages(availablePages.map(page => page.id))}
                      >
                        Select All
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedPages([])}
                      >
                        Clear All
                      </Button>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="department">Department</Label>
                    <Input
                      id="department"
                      value={formData.department}
                      onChange={(e) => setFormData({...formData, department: e.target.value})}
                      placeholder="Enter department"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      value={formData.location}
                      onChange={(e) => setFormData({...formData, location: e.target.value})}
                      placeholder="Enter location"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      placeholder="Enter password"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                      placeholder="Confirm password"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select value={formData.status} onValueChange={(value: 'active' | 'inactive' | 'suspended') => setFormData({...formData, status: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="suspended">Suspended</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateUser}>Create User</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </FadeIn>

      {/* Stats Cards */}
      <StaggerContainer>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <FadeIn delay={0.1}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Users</CardTitle>
                <User className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{users.length}</div>
                <p className="text-xs text-muted-foreground">Registered users</p>
              </CardContent>
            </Card>
          </FadeIn>
          <FadeIn delay={0.2}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Active Users</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{activeUsers}</div>
                <p className="text-xs text-muted-foreground">Currently active</p>
              </CardContent>
            </Card>
          </FadeIn>
          <FadeIn delay={0.3}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Inactive Users</CardTitle>
                <XCircle className="h-4 w-4 text-gray-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-600">{inactiveUsers}</div>
                <p className="text-xs text-muted-foreground">Not active</p>
              </CardContent>
            </Card>
          </FadeIn>
          <FadeIn delay={0.4}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Suspended</CardTitle>
                <AlertCircle className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">{suspendedUsers}</div>
                <p className="text-xs text-muted-foreground">Suspended users</p>
              </CardContent>
            </Card>
          </FadeIn>
        </div>
      </StaggerContainer>

      {/* Filters and Search */}
      <FadeIn>
        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[200px]">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterRole} onValueChange={setFilterRole}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="Super Admin">Super Admin</SelectItem>
                  <SelectItem value="Sales Manager">Sales Manager</SelectItem>
                  <SelectItem value="Inventory Manager">Inventory Manager</SelectItem>
                  <SelectItem value="Accountant">Accountant</SelectItem>
                  <SelectItem value="Sales Executive">Sales Executive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </FadeIn>

      {/* Users Table */}
      <FadeIn>
        <Card>
          <CardHeader>
            <CardTitle>Users</CardTitle>
            <CardDescription>
              Manage system users and their access permissions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-4">User</th>
                    <th className="text-left p-4">Contact</th>
                    <th className="text-left p-4">Role</th>
                    <th className="text-left p-4">Department</th>
                    <th className="text-left p-4">Status</th>
                    <th className="text-left p-4">Last Login</th>
                    <th className="text-left p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence>
                    {filteredUsers.map((user, index) => (
                      <motion.tr
                        key={user.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ delay: index * 0.05 }}
                        className="border-b hover:bg-muted/50"
                      >
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarImage src={user.avatar} />
                              <AvatarFallback>
                                {user.name.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium">{user.name}</div>
                              <div className="text-sm text-muted-foreground">ID: {user.id}</div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Mail className="w-3 h-3 text-muted-foreground" />
                              <span className="text-sm">{user.email}</span>
                            </div>
                            {user.phone && (
                              <div className="flex items-center gap-2">
                                <Phone className="w-3 h-3 text-muted-foreground" />
                                <span className="text-sm">{user.phone}</span>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="p-4">
                          <Badge className={getRoleColor(user.role)}>
                            {user.role}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="space-y-1">
                            {user.department && (
                              <div className="flex items-center gap-2">
                                <Building2 className="w-3 h-3 text-muted-foreground" />
                                <span className="text-sm">{user.department}</span>
                              </div>
                            )}
                            {user.location && (
                              <div className="flex items-center gap-2">
                                <MapPin className="w-3 h-3 text-muted-foreground" />
                                <span className="text-sm">{user.location}</span>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="p-4">
                          <Badge className={getStatusColor(user.status)}>
                            {user.status}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-3 h-3 text-muted-foreground" />
                            <span className="text-sm">
                              {user.lastLogin.toLocaleDateString()}
                            </span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openViewDialog(user)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEditDialog(user)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleUserStatus(user.id)}
                            >
                              {user.status === 'active' ? (
                                <Lock className="w-4 h-4" />
                              ) : (
                                <Unlock className="w-4 h-4" />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteUser(user.id)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </FadeIn>

      {/* Edit User Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>
              Update user information and permissions
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Full Name</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Enter full name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  placeholder="Enter email address"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Phone</Label>
                <Input
                  id="edit-phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  placeholder="Enter phone number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-role">Role</Label>
                <Select value={formData.role} onValueChange={(value) => setFormData({...formData, role: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Super Admin">Super Admin</SelectItem>
                    <SelectItem value="Sales Manager">Sales Manager</SelectItem>
                    <SelectItem value="Inventory Manager">Inventory Manager</SelectItem>
                    <SelectItem value="Accountant">Accountant</SelectItem>
                    <SelectItem value="Sales Executive">Sales Executive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            {/* Page Permissions */}
            <div className="space-y-4">
              <Label className="text-lg font-semibold">Page Permissions</Label>
              <p className="text-sm text-muted-foreground">Select the pages this user can access. Ticking a page grants full access (view, create, edit, delete) for that page.</p>
              
              <div className="max-h-60 overflow-y-auto border rounded-lg p-4 space-y-4">
                {['Main', 'Sales', 'Purchases', 'Inventory', 'Reports', 'System'].map((category) => (
                  <div key={category}>
                    <h4 className="font-medium text-sm mb-2 text-muted-foreground">{category}</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {availablePages
                        .filter(page => page.category === category)
                        .map((page) => (
                          <div key={page.id} className="flex items-center space-x-2">
                            <Checkbox
                              id={`edit-${page.id}`}
                              checked={selectedPages.includes(page.id)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelectedPages([...selectedPages, page.id]);
                                } else {
                                  setSelectedPages(selectedPages.filter(id => id !== page.id));
                                }
                              }}
                            />
                            <Label 
                              htmlFor={`edit-${page.id}`}
                              className="text-sm flex items-center gap-2 cursor-pointer"
                            >
                              {page.icon}
                              {page.name}
                            </Label>
                          </div>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {selectedPages.length} of {availablePages.length} pages selected
                </span>
                <div className="space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedPages(availablePages.map(page => page.id))}
                  >
                    Select All
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedPages([])}
                  >
                    Clear All
                  </Button>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-department">Department</Label>
                <Input
                  id="edit-department"
                  value={formData.department}
                  onChange={(e) => setFormData({...formData, department: e.target.value})}
                  placeholder="Enter department"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-location">Location</Label>
                <Input
                  id="edit-location"
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  placeholder="Enter location"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-status">Status</Label>
              <Select value={formData.status} onValueChange={(value: 'active' | 'inactive' | 'suspended') => setFormData({...formData, status: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditUser}>Update User</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* View User Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
            <DialogDescription>
              View comprehensive user information and permissions
            </DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={selectedUser.avatar} />
                  <AvatarFallback className="text-lg">
                    {selectedUser.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-semibold">{selectedUser.name}</h3>
                  <p className="text-muted-foreground">{selectedUser.email}</p>
                  <Badge className={getRoleColor(selectedUser.role)} mt-2>
                    {selectedUser.role}
                  </Badge>
                </div>
              </div>

              <Tabs defaultValue="information" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="information">Information</TabsTrigger>
                  <TabsTrigger value="permissions">Permissions</TabsTrigger>
                  <TabsTrigger value="activity">Activity</TabsTrigger>
                </TabsList>

                <TabsContent value="information" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium">Phone</Label>
                      <p className="text-sm text-muted-foreground">{selectedUser.phone || 'Not provided'}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Department</Label>
                      <p className="text-sm text-muted-foreground">{selectedUser.department || 'Not assigned'}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Location</Label>
                      <p className="text-sm text-muted-foreground">{selectedUser.location || 'Not specified'}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Status</Label>
                      <Badge className={getStatusColor(selectedUser.status)}>
                        {selectedUser.status}
                      </Badge>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Created</Label>
                      <p className="text-sm text-muted-foreground">
                        {selectedUser.createdAt.toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Last Login</Label>
                      <p className="text-sm text-muted-foreground">
                        {selectedUser.lastLogin.toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="permissions" className="space-y-4">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">Page Access</h4>
                      <Badge variant="outline">
                        {selectedUser.pagePermissions.length} of {availablePages.length} pages
                      </Badge>
                    </div>
                    
                    <div className="max-h-60 overflow-y-auto border rounded-lg p-4 space-y-4">
                      {['Main', 'Sales', 'Purchases', 'Inventory', 'Reports', 'System'].map((category) => {
                        const categoryPages = availablePages.filter(page => page.category === category);
                        const hasPermissionInCategory = categoryPages.some(page => selectedUser.pagePermissions.includes(page.id));
                        
                        if (!hasPermissionInCategory) return null;
                        
                        return (
                          <div key={category}>
                            <h5 className="font-medium text-sm mb-2 text-muted-foreground">{category}</h5>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {categoryPages
                                .filter(page => selectedUser.pagePermissions.includes(page.id))
                                .map((page) => (
                                  <div key={page.id} className="flex items-center gap-2 p-2 rounded bg-muted/50">
                                    {page.icon}
                                    <span className="text-sm">{page.name}</span>
                                    <CheckCircle className="w-3 h-3 text-green-600 ml-auto" />
                                  </div>
                                ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    
                    <div className="text-sm text-muted-foreground">
                      <p>User has full access (view, create, edit, delete) for all selected pages.</p>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="activity" className="space-y-4">
                  <div className="text-center py-8 text-muted-foreground">
                    <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Activity log will be available soon</p>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          )}
          <div className="flex justify-between pt-4 border-t">
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              Close
            </Button>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsViewDialogOpen(false);
                  openEditDialog(selectedUser!);
                }}
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit User
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Users;
