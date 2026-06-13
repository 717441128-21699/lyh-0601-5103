import { create } from 'zustand';
import type { User, UserRole } from '@/types';
import { getItem, setItem, removeItem } from '@/utils/storage';

interface AuthState {
  currentUser: User | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  login: (role: UserRole) => Promise<User>;
  logout: () => void;
  setUser: (user: User | null) => void;
}

const STORAGE_KEY = 'auth_user';

const mockUsers: Record<UserRole, User> = {
  admin: {
    id: 'user_admin',
    name: '系统管理员',
    email: 'admin@company.com',
    phone: '13800000000',
    role: 'admin',
    avatar: '',
  },
  reception: {
    id: 'user_reception',
    name: '前台接待员',
    email: 'reception@company.com',
    phone: '13800000001',
    role: 'reception',
    avatar: '',
  },
  security: {
    id: 'user_security',
    name: '安保人员',
    email: 'security@company.com',
    phone: '13800000002',
    role: 'security',
    departmentId: 'dept_3',
    departmentName: '行政管理部',
    avatar: '',
  },
  employee: {
    id: 'emp_1',
    name: '张明',
    email: 'zhangming@company.com',
    phone: '13800138001',
    role: 'employee',
    departmentId: 'dept_1',
    departmentName: '技术研发部',
    avatar: '',
  },
  visitor: {
    id: 'user_visitor',
    name: '访客用户',
    email: 'visitor@company.com',
    phone: '13900000000',
    role: 'visitor',
    avatar: '',
  },
};

function loadStoredUser(): { user: User | null; role: UserRole | null } {
  const stored = getItem<User>(STORAGE_KEY);
  if (stored && stored.role) {
    return { user: stored, role: stored.role };
  }
  return { user: null, role: null };
}

const initial = loadStoredUser();

export const useAuthStore = create<AuthState>((set) => ({
  currentUser: initial.user,
  role: initial.role,
  isAuthenticated: !!initial.user,

  login: async (role: UserRole) => {
    const user = mockUsers[role];
    setItem<User>(STORAGE_KEY, user);
    set({ currentUser: user, role, isAuthenticated: true });
    return user;
  },

  logout: () => {
    removeItem(STORAGE_KEY);
    set({ currentUser: null, role: null, isAuthenticated: false });
  },

  setUser: (user: User | null) => {
    if (user) {
      setItem<User>(STORAGE_KEY, user);
      set({ currentUser: user, role: user.role, isAuthenticated: true });
    } else {
      removeItem(STORAGE_KEY);
      set({ currentUser: null, role: null, isAuthenticated: false });
    }
  },
}));
