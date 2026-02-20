import { create } from 'zustand';

interface User {
  id: string;
  email: string;
  name: string;
  initials: string;
  role: 'Super Admin' | 'Sales Manager' | 'Inventory Manager' | 'Accountant' | 'Sales Executive';
  department: string;
  location: string;
  phone: string;
  status: 'active' | 'inactive';
  joinDate: string;
  permissions: string[];
}

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  checkAuth: () => void;
  hasPermission: (permission: string) => boolean;
}

const DEMO_USERS = [
  {
    id: '1',
    email: 'ahmed.hassan@saqr.com',
    password: 'Admin123',
    name: 'Ahmed Hassan',
    initials: 'AH',
    role: 'Super Admin' as const,
    department: 'IT',
    location: 'Dubai',
    phone: '+971 50 123 4567',
    status: 'active' as const,
    joinDate: '1/15/2024',
    permissions: ['dashboard', 'sales', 'purchases', 'inventory', 'reports', 'system', 'users']
  },
  {
    id: '2',
    email: 'sarah.mohammed@saqr.com',
    password: 'Sales123',
    name: 'Sarah Mohammed',
    initials: 'SM',
    role: 'Sales Manager' as const,
    department: 'Sales',
    location: 'Abu Dhabi',
    phone: '+971 50 234 5678',
    status: 'active' as const,
    joinDate: '1/15/2024',
    permissions: ['dashboard', 'sales', 'reports']
  },
  {
    id: '3',
    email: 'omar.khalid@saqr.com',
    password: 'Inventory123',
    name: 'Omar Khalid',
    initials: 'OK',
    role: 'Inventory Manager' as const,
    department: 'Inventory',
    location: 'Sharjah',
    phone: '+971 50 345 6789',
    status: 'active' as const,
    joinDate: '1/14/2024',
    permissions: ['dashboard', 'purchases', 'inventory', 'reports']
  },
  {
    id: '4',
    email: 'fatima.ali@saqr.com',
    password: 'Finance123',
    name: 'Fatima Ali',
    initials: 'FA',
    role: 'Accountant' as const,
    department: 'Finance',
    location: 'Dubai',
    phone: '+971 50 456 7890',
    status: 'active' as const,
    joinDate: '1/15/2024',
    permissions: ['dashboard', 'sales', 'purchases', 'reports']
  },
  {
    id: '5',
    email: 'mohammed.said@saqr.com',
    password: 'Sales123',
    name: 'Mohammed Said',
    initials: 'MS',
    role: 'Sales Executive' as const,
    department: 'Sales',
    location: 'Dubai',
    phone: '+971 50 567 8901',
    status: 'inactive' as const,
    joinDate: '1/10/2024',
    permissions: ['dashboard', 'sales']
  }
];

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  isAuthenticated: false,

  login: async (email: string, password: string) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const user = DEMO_USERS.find(u => u.email === email && u.password === password);
    
    if (user) {
      const { password: _, ...userWithoutPassword } = user;
      localStorage.setItem('saqr_token', 'demo-jwt-token');
      localStorage.setItem('saqr_user', JSON.stringify(userWithoutPassword));
      set({ user: userWithoutPassword, isAuthenticated: true });
      return true;
    }
    
    return false;
  },

  logout: () => {
    localStorage.removeItem('saqr_token');
    localStorage.removeItem('saqr_user');
    set({ user: null, isAuthenticated: false });
  },

  checkAuth: () => {
    const token = localStorage.getItem('saqr_token');
    const userStr = localStorage.getItem('saqr_user');
    
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        set({ user, isAuthenticated: true });
      } catch {
        localStorage.removeItem('saqr_token');
        localStorage.removeItem('saqr_user');
      }
    }
  },

  hasPermission: (permission: string) => {
    const { user } = get();
    return user?.permissions.includes(permission) || false;
  },
}));
