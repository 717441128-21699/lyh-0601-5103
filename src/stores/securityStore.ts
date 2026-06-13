import { create } from 'zustand';
import type {
  BlacklistItem,
  AlertWorkOrder,
  BlacklistFilter,
  AlertFilter,
  BlacklistItemDTO,
  WorkOrderStatus,
  BlacklistMatch,
} from '@/types';
import { securityService } from '@/services/securityService';

interface SecurityState {
  blacklist: BlacklistItem[];
  alertWorkOrders: AlertWorkOrder[];
  blacklistTotal: number;
  alertsTotal: number;
  loading: boolean;
  fetchBlacklist: (filters?: BlacklistFilter) => Promise<void>;
  fetchAlerts: (filters?: AlertFilter) => Promise<void>;
  addBlacklist: (item: BlacklistItemDTO) => Promise<BlacklistItem>;
  removeBlacklist: (id: string) => Promise<void>;
  assignOrder: (id: string, assigneeId: string) => Promise<void>;
  updateOrderStatus: (
    id: string,
    status: WorkOrderStatus,
    resolution?: string,
  ) => Promise<void>;
  checkBlacklist: (name: string, idCard?: string, phone?: string) => Promise<BlacklistMatch | null>;
}

export const useSecurityStore = create<SecurityState>((set) => ({
  blacklist: [],
  alertWorkOrders: [],
  blacklistTotal: 0,
  alertsTotal: 0,
  loading: false,

  fetchBlacklist: async (filters?: BlacklistFilter) => {
    set({ loading: true });
    try {
      const result = await securityService.listBlacklist(filters);
      set({ blacklist: result.items, blacklistTotal: result.total });
    } finally {
      set({ loading: false });
    }
  },

  fetchAlerts: async (filters?: AlertFilter) => {
    set({ loading: true });
    try {
      const result = await securityService.listAlertWorkOrders(filters);
      set({ alertWorkOrders: result.items, alertsTotal: result.total });
    } finally {
      set({ loading: false });
    }
  },

  addBlacklist: async (item: BlacklistItemDTO) => {
    set({ loading: true });
    try {
      const newItem = await securityService.addToBlacklist(item);
      set((state) => ({
        blacklist: [newItem, ...state.blacklist],
        blacklistTotal: state.blacklistTotal + 1,
      }));
      return newItem;
    } finally {
      set({ loading: false });
    }
  },

  removeBlacklist: async (id: string) => {
    set({ loading: true });
    try {
      await securityService.removeFromBlacklist(id);
      set((state) => ({
        blacklist: state.blacklist.filter((i) => i.id !== id),
        blacklistTotal: state.blacklistTotal - 1,
      }));
    } finally {
      set({ loading: false });
    }
  },

  assignOrder: async (id: string, assigneeId: string) => {
    set({ loading: true });
    try {
      await securityService.assignWorkOrder(id, assigneeId);
      set((state) => ({
        alertWorkOrders: state.alertWorkOrders.map((o) =>
          o.id === id ? { ...o, assigneeId, status: 'assigned' as WorkOrderStatus } : o,
        ),
      }));
    } finally {
      set({ loading: false });
    }
  },

  updateOrderStatus: async (id: string, status: WorkOrderStatus, resolution?: string) => {
    set({ loading: true });
    try {
      await securityService.updateWorkOrderStatus(id, status, resolution);
      set((state) => ({
        alertWorkOrders: state.alertWorkOrders.map((o) =>
          o.id === id ? { ...o, status, resolution } : o,
        ),
      }));
    } finally {
      set({ loading: false });
    }
  },

  checkBlacklist: async (name: string, idCard?: string, phone?: string) => {
    return securityService.checkBlacklist(name, idCard, phone);
  },
}));
