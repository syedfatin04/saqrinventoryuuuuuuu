import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  Shield, 
  Plus, 
  Edit, 
  Trash2, 
  Eye,
  Settings,
  CheckCircle,
  XCircle,
  AlertCircle,
  Lock,
  Unlock,
  Database,
  ShoppingCart,
  Package,
  FileText,
  TrendingUp,
  Building,
  DollarSign,
  UserCheck,
  Key,
  Globe,
  Cpu,
  BarChart3
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription 
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FadeIn, StaggerContainer } from '@/components/animations';
import { useToast } from '@/hooks/use-toast';

interface Permission {
  module: string;
  actions: string[];
  icon: React.ReactNode;
}

interface Role {
  id: string;
  name: string;
  description: string;
  permissions: Permission[];
  userCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const Roles = () => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissions: [] as Permission[]
  });
  const { toast } = useToast();

  const availableModules = [
    { 
      name: 'Dashboard', 
      icon: <BarChart3 className="w-4 h-4" />,
      actions: ['view', 'create', 'edit', 'delete', 'approve'] 
    },
    { 
      name: 'Sales', 
      icon: <ShoppingCart className="w-4 h-4" />,
      actions: ['view', 'create', 'edit', 'delete', 'approve'] 
    },
    { 
      name: 'Purchases', 
      icon: <Package className="w-4 h-4" />,
      actions: ['view', 'create', 'edit', 'delete', 'approve'] 
    },
    { 
      name: 'Inventory', 
      icon: <Database className="w-4 h-4" />,
      actions: ['view', 'create', 'edit', 'delete', 'approve'] 
    },
    { 
      name: 'Reports', 
      icon: <FileText className="w-4 h-4" />,
      actions: ['view', 'create', 'edit', 'delete', 'approve'] 
    },
    { 
      name: 'Finance', 
      icon: <DollarSign className="w-4 h-4" />,
      actions: ['view', 'create', 'edit', 'delete', 'approve'] 
    },
    { 
      name: 'System', 
      icon: <Settings className="w-4 h-4" />,
      actions: ['view', 'create', 'edit', 'delete', 'approve'] 
    },
    { 
      name: 'Customers', 
      icon: <Users className="w-4 h-4" />,
      actions: ['view', 'create', 'edit', 'delete'] 
    },
    { 
      name: 'Warehouses', 
      icon: <Building className="w-4 h-4" />,
      actions: ['view', 'create', 'edit', 'delete'] 
    },
    { 
      name: 'VAT', 
      icon: <FileText className="w-4 h-4" />,
      actions: ['view', 'create', 'edit', 'approve'] 
    }
  ];

  useEffect(() => {
    loadRoles();
  }, []);

  const loadRoles = () => {
    const mockRoles: Role[] = [
      {
        id: '1',
        name: 'Super Admin',
        description: 'Full system access with all permissions',
        permissions: availableModules.map(module => ({
          module: module.name,
          actions: module.actions,
          icon: module.icon
        })),
        userCount: 1,
        isActive: true,
        createdAt: new Date('2023-06-01'),
        updatedAt: new Date('2024-01-15')
      },
      {
        id: '2',
        name: 'Sales Manager',
        description: 'Manage sales operations and customer relationships',
        permissions: [
          { module: 'Dashboard', actions: ['view'], icon: <BarChart3 className="w-4 h-4" /> },
          { module: 'Sales', actions: ['view', 'create', 'edit', 'approve'], icon: <ShoppingCart className="w-4 h-4" /> },
          { module: 'Inventory', actions: ['view'], icon: <Database className="w-4 h-4" /> },
          { module: 'Reports', actions: ['view', 'create'], icon: <FileText className="w-4 h-4" /> },
          { module: 'Customers', actions: ['view', 'create', 'edit'], icon: <Users className="w-4 h-4" /> }
        ],
        userCount: 3,
        isActive: true,
        createdAt: new Date('2023-06-15'),
        updatedAt: new Date('2024-01-10')
      },
      {
        id: '3',
        name: 'Inventory Manager',
        description: 'Manage inventory, stock, and warehouse operations',
        permissions: [
          { module: 'Dashboard', actions: ['view'], icon: <BarChart3 className="w-4 h-4" /> },
          { module: 'Inventory', actions: ['view', 'create', 'edit', 'delete', 'approve'], icon: <Database className="w-4 h-4" /> },
          { module: 'Purchases', actions: ['view', 'create'], icon: <Package className="w-4 h-4" /> },
          { module: 'Reports', actions: ['view', 'create'], icon: <FileText className="w-4 h-4" /> },
          { module: 'Warehouses', actions: ['view', 'create', 'edit'], icon: <Building className="w-4 h-4" /> }
        ],
        userCount: 2,
        isActive: true,
        createdAt: new Date('2023-07-01'),
        updatedAt: new Date('2024-01-12')
      },
      {
        id: '4',
        name: 'Accountant',
        description: 'Manage financial reports and VAT compliance',
        permissions: [
          { module: 'Dashboard', actions: ['view'], icon: <BarChart3 className="w-4 h-4" /> },
          { module: 'Sales', actions: ['view'], icon: <ShoppingCart className="w-4 h-4" /> },
          { module: 'Purchases', actions: ['view'], icon: <Package className="w-4 h-4" /> },
          { module: 'Reports', actions: ['view', 'create', 'edit'], icon: <FileText className="w-4 h-4" /> },
          { module: 'Finance', actions: ['view', 'create', 'edit', 'approve'], icon: <DollarSign className="w-4 h-4" /> },
          { module: 'VAT', actions: ['view', 'create', 'edit', 'approve'], icon: <FileText className="w-4 h-4" /> }
        ],
        userCount: 1,
        isActive: true,
        createdAt: new Date('2023-07-15'),
        updatedAt: new Date('2024-01-08')
      },
      {
        id: '5',
        name: 'Sales Executive',
        description: 'Create and manage sales orders and quotes',
        permissions: [
          { module: 'Dashboard', actions: ['view'], icon: <BarChart3 className="w-4 h-4" /> },
          { module: 'Sales', actions: ['view', 'create', 'edit'], icon: <ShoppingCart className="w-4 h-4" /> },
          { module: 'Customers', actions: ['view', 'create', 'edit'], icon: <Users className="w-4 h-4" /> }
        ],
        userCount: 5,
        isActive: true,
        createdAt: new Date('2023-08-01'),
        updatedAt: new Date('2024-01-05')
      }
    ];
    setRoles(mockRoles);
  };

  const handleCreateRole = () => {
    const newRole: Role = {
      id: Date.now().toString(),
      name: formData.name,
      description: formData.description,
      permissions: formData.permissions,
      userCount: 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    setRoles([newRole, ...roles]);
    setIsCreateDialogOpen(false);
    resetForm();
    toast({
      title: "Role Created",
      description: `${newRole.name} has been created successfully.`,
    });
  };

  const handleEditRole = () => {
    if (!selectedRole) return;

    const updatedRoles = roles.map(role => 
      role.id === selectedRole.id 
        ? { 
            ...role, 
            name: formData.name,
            description: formData.description,
            permissions: formData.permissions,
            updatedAt: new Date()
          }
        : role
    );

    setRoles(updatedRoles);
    setIsEditDialogOpen(false);
    resetForm();
    toast({
      title: "Role Updated",
      description: `${formData.name} has been updated successfully.`,
    });
  };

  const handleDeleteRole = (roleId: string) => {
    const roleToDelete = roles.find(r => r.id === roleId);
    if (!roleToDelete) return;

    setRoles(roles.filter(role => role.id !== roleId));
    toast({
      title: "Role Deleted",
      description: `${roleToDelete.name} has been removed from the system.`,
      variant: "destructive",
    });
  };

  const toggleRoleStatus = (roleId: string) => {
    const updatedRoles = roles.map(role => 
      role.id === roleId 
        ? { ...role, isActive: !role.isActive, updatedAt: new Date() }
        : role
    );

    setRoles(updatedRoles);
    const role = roles.find(r => r.id === roleId);
    toast({
      title: "Status Updated",
      description: `${role?.name} is now ${role?.isActive ? 'inactive' : 'active'}.`,
    });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      permissions: []
    });
    setSelectedRole(null);
  };

  const openEditDialog = (role: Role) => {
    setSelectedRole(role);
    setFormData({
      name: role.name,
      description: role.description,
      permissions: role.permissions
    });
    setIsEditDialogOpen(true);
  };

  const openViewDialog = (role: Role) => {
    setSelectedRole(role);
    setIsViewDialogOpen(true);
  };

  const handlePermissionChange = (moduleName: string, action: string, checked: boolean) => {
    setFormData(prev => {
      const existingPermission = prev.permissions.find(p => p.module === moduleName);
      
      if (existingPermission) {
        if (checked) {
          const updatedActions = existingPermission.actions.includes(action) 
            ? existingPermission.actions 
            : [...existingPermission.actions, action];
          
          return {
            ...prev,
            permissions: prev.permissions.map(p => 
              p.module === moduleName 
                ? { ...p, actions: updatedActions }
                : p
            )
          };
        } else {
          const updatedActions = existingPermission.actions.filter(a => a !== action);
          
          if (updatedActions.length === 0) {
            return {
              ...prev,
              permissions: prev.permissions.filter(p => p.module !== moduleName)
            };
          }
          
          return {
            ...prev,
            permissions: prev.permissions.map(p => 
              p.module === moduleName 
                ? { ...p, actions: updatedActions }
                : p
            )
          };
        }
      } else if (checked) {
        const module = availableModules.find(m => m.name === moduleName);
        return {
          ...prev,
          permissions: [...prev.permissions, {
            module: moduleName,
            actions: [action],
            icon: module?.icon || <Key className="w-4 h-4" />
          }]
        };
      }
      
      return prev;
    });
  };

  const isPermissionChecked = (moduleName: string, action: string) => {
    const permission = formData.permissions.find(p => p.module === moduleName);
    return permission?.actions.includes(action) || false;
  };

  const activeRoles = roles.filter(r => r.isActive).length;
  const inactiveRoles = roles.filter(r => !r.isActive).length;
  const totalUsers = roles.reduce((sum, role) => sum + role.userCount, 0);

  return (
    <div className="space-y-6">
      <FadeIn>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Roles & Permissions</h1>
            <p className="text-muted-foreground">Manage user roles and their access permissions</p>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Create Role
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Role</DialogTitle>
                <DialogDescription>
                  Define a new role with specific permissions for different modules
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="role-name">Role Name</Label>
                    <Input
                      id="role-name"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="Enter role name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role-description">Description</Label>
                    <Input
                      id="role-description"
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      placeholder="Enter role description"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <Label className="text-lg font-semibold">Permissions</Label>
                  <div className="grid gap-6">
                    {availableModules.map((module) => (
                      <Card key={module.name}>
                        <CardHeader className="pb-3">
                          <CardTitle className="flex items-center gap-2 text-base">
                            {module.icon}
                            {module.name}
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
                            {module.actions.map((action) => (
                              <div key={action} className="flex items-center space-x-2">
                                <Switch
                                  id={`${module.name}-${action}`}
                                  checked={isPermissionChecked(module.name, action)}
                                  onCheckedChange={(checked) => 
                                    handlePermissionChange(module.name, action, checked)
                                  }
                                />
                                <Label 
                                  htmlFor={`${module.name}-${action}`}
                                  className="text-sm capitalize"
                                >
                                  {action}
                                </Label>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateRole}>Create Role</Button>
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
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Roles</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{roles.length}</div>
                <p className="text-xs text-muted-foreground">System roles</p>
              </CardContent>
            </Card>
          </FadeIn>
          <FadeIn delay={0.2}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Active Roles</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{activeRoles}</div>
                <p className="text-xs text-muted-foreground">Currently active</p>
              </CardContent>
            </Card>
          </FadeIn>
          <FadeIn delay={0.3}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Inactive Roles</CardTitle>
                <XCircle className="h-4 w-4 text-gray-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-600">{inactiveRoles}</div>
                <p className="text-xs text-muted-foreground">Not active</p>
              </CardContent>
            </Card>
          </FadeIn>
          <FadeIn delay={0.4}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Users</CardTitle>
                <Users className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{totalUsers}</div>
                <p className="text-xs text-muted-foreground">Assigned users</p>
              </CardContent>
            </Card>
          </FadeIn>
        </div>
      </StaggerContainer>

      {/* Roles Grid */}
      <FadeIn>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {roles.map((role, index) => (
              <motion.div
                key={role.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className={`h-full ${!role.isActive ? 'opacity-75' : ''}`}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Shield className={`h-5 w-5 ${role.isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                        <CardTitle className="text-lg">{role.name}</CardTitle>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleRoleStatus(role.id)}
                        >
                          {role.isActive ? (
                            <Unlock className="w-4 h-4" />
                          ) : (
                            <Lock className="w-4 h-4" />
                          )}
                        </Button>
                        <Badge variant={role.isActive ? 'default' : 'secondary'}>
                          {role.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                    </div>
                    <CardDescription>{role.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Users</span>
                        <span className="font-medium">{role.userCount}</span>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="text-sm font-medium">Permissions</div>
                        <div className="flex flex-wrap gap-1">
                          {role.permissions.slice(0, 3).map((permission) => (
                            <Badge key={permission.module} variant="outline" className="text-xs">
                              {permission.module}
                            </Badge>
                          ))}
                          {role.permissions.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{role.permissions.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>Created: {role.createdAt.toLocaleDateString()}</span>
                        <span>Updated: {role.updatedAt.toLocaleDateString()}</span>
                      </div>

                      <div className="flex gap-2 pt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openViewDialog(role)}
                          className="flex-1"
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditDialog(role)}
                          className="flex-1"
                        >
                          <Edit className="w-4 h-4 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteRole(role.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </FadeIn>

      {/* Edit Role Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Role</DialogTitle>
            <DialogDescription>
              Update role information and permissions
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-role-name">Role Name</Label>
                <Input
                  id="edit-role-name"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Enter role name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-role-description">Description</Label>
                <Input
                  id="edit-role-description"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Enter role description"
                />
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-lg font-semibold">Permissions</Label>
              <div className="grid gap-6">
                {availableModules.map((module) => (
                  <Card key={module.name}>
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2 text-base">
                        {module.icon}
                        {module.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
                        {module.actions.map((action) => (
                          <div key={action} className="flex items-center space-x-2">
                            <Switch
                              id={`edit-${module.name}-${action}`}
                              checked={isPermissionChecked(module.name, action)}
                              onCheckedChange={(checked) => 
                                handlePermissionChange(module.name, action, checked)
                              }
                            />
                            <Label 
                              htmlFor={`edit-${module.name}-${action}`}
                              className="text-sm capitalize"
                            >
                              {action}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditRole}>Update Role</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Role Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Role Details</DialogTitle>
            <DialogDescription>
              View comprehensive role information and permissions
            </DialogDescription>
          </DialogHeader>
          {selectedRole && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Shield className="h-12 w-12 text-primary" />
                <div>
                  <h3 className="text-xl font-semibold">{selectedRole.name}</h3>
                  <p className="text-muted-foreground">{selectedRole.description}</p>
                  <Badge variant={selectedRole.isActive ? 'default' : 'secondary'} className="mt-2">
                    {selectedRole.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </div>

              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="permissions">Permissions</TabsTrigger>
                  <TabsTrigger value="users">Users</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium">Assigned Users</Label>
                      <p className="text-sm text-muted-foreground">{selectedRole.userCount} users</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Status</Label>
                      <Badge variant={selectedRole.isActive ? 'default' : 'secondary'}>
                        {selectedRole.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Created</Label>
                      <p className="text-sm text-muted-foreground">
                        {selectedRole.createdAt.toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Last Updated</Label>
                      <p className="text-sm text-muted-foreground">
                        {selectedRole.updatedAt.toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="permissions" className="space-y-4">
                  {selectedRole.permissions.map((permission, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-3">
                        {permission.icon}
                        <h4 className="font-medium">{permission.module}</h4>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {permission.actions.map((action, actionIndex) => (
                          <Badge key={actionIndex} variant="outline" className="capitalize">
                            {action}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </TabsContent>

                <TabsContent value="users" className="space-y-4">
                  <div className="text-center py-8 text-muted-foreground">
                    <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>User list will be available soon</p>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Roles;
