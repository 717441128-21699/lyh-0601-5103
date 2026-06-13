import { create } from 'zustand';
import type { Appointment, CheckinStats, CheckinResult } from '@/types';
import { checkinService } from '@/services/checkinService';
import { appointmentService } from '@/services/appointmentService';

interface CheckinState {
  todayAppointments: Appointment[];
  checkinStats: CheckinStats | null;
  lastCheckinResult: CheckinResult | null;
  loading: boolean;
  fetchToday: () => Promise<void>;
  fetchStats: () => Promise<void>;
  checkinByQR: (qr: string) => Promise<CheckinResult>;
  manualCheckin: (id: string) => Promise<CheckinResult>;
  clearResult: () => void;
  setLastCheckinResult: (result: CheckinResult | null) => void;
}

export const useCheckinStore = create<CheckinState>((set) => ({
  todayAppointments: [],
  checkinStats: null,
  lastCheckinResult: null,
  loading: false,

  fetchToday: async () => {
    set({ loading: true });
    try {
      const appointments = await appointmentService.getTodayAppointments();
      set({ todayAppointments: appointments });
    } finally {
      set({ loading: false });
    }
  },

  fetchStats: async () => {
    set({ loading: true });
    try {
      const stats = await checkinService.getCheckinStats();
      set({ checkinStats: stats });
    } finally {
      set({ loading: false });
    }
  },

  checkinByQR: async (qr: string) => {
    set({ loading: true });
    try {
      const result = await checkinService.checkinByQRCode(qr);
      set({ lastCheckinResult: result });
      if (result.success && result.appointment) {
        set((state) => ({
          todayAppointments: state.todayAppointments.map((a) =>
            a.id === result.appointment!.id ? result.appointment! : a,
          ),
        }));
      }
      return result;
    } finally {
      set({ loading: false });
    }
  },

  manualCheckin: async (id: string) => {
    set({ loading: true });
    try {
      const result = await checkinService.manualCheckin(id);
      set({ lastCheckinResult: result });
      if (result.success && result.appointment) {
        set((state) => ({
          todayAppointments: state.todayAppointments.map((a) =>
            a.id === result.appointment!.id ? result.appointment! : a,
          ),
        }));
      }
      return result;
    } finally {
      set({ loading: false });
    }
  },

  clearResult: () => {
    set({ lastCheckinResult: null });
  },

  setLastCheckinResult: (result: CheckinResult | null) => {
    set({ lastCheckinResult: result });
  },
}));
