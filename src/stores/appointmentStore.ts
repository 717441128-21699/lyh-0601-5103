import { create } from 'zustand';
import type { Appointment, TimeSlot, AppointmentFilter, CreateAppointmentDTO, ConflictResult } from '@/types';
import { appointmentService } from '@/services/appointmentService';

interface AppointmentState {
  appointments: Appointment[];
  currentAppointment: Appointment | null;
  alternativeSlots: TimeSlot[];
  loading: boolean;
  total: number;
  fetchAppointments: (filters?: AppointmentFilter) => Promise<void>;
  fetchById: (id: string) => Promise<Appointment | null>;
  createAppointment: (data: CreateAppointmentDTO) => Promise<Appointment>;
  checkConflict: (empId: string, date: string, slot: string) => Promise<ConflictResult>;
  getAlternativeSlots: (empId: string, date: string) => Promise<TimeSlot[]>;
  cancelAppointment: (id: string) => Promise<void>;
  setCurrent: (appointment: Appointment | null) => void;
}

export const useAppointmentStore = create<AppointmentState>((set) => ({
  appointments: [],
  currentAppointment: null,
  alternativeSlots: [],
  loading: false,
  total: 0,

  fetchAppointments: async (filters?: AppointmentFilter) => {
    set({ loading: true });
    try {
      const result = await appointmentService.listAppointments(filters);
      set({ appointments: result.items, total: result.total });
    } finally {
      set({ loading: false });
    }
  },

  fetchById: async (id: string) => {
    set({ loading: true });
    try {
      const appointment = await appointmentService.getAppointmentById(id);
      set({ currentAppointment: appointment });
      return appointment;
    } finally {
      set({ loading: false });
    }
  },

  createAppointment: async (data: CreateAppointmentDTO) => {
    set({ loading: true });
    try {
      const newAppointment = await appointmentService.createAppointment(data);
      set((state) => ({
        appointments: [newAppointment, ...state.appointments],
        currentAppointment: newAppointment,
      }));
      return newAppointment;
    } finally {
      set({ loading: false });
    }
  },

  checkConflict: async (empId: string, date: string, slot: string) => {
    set({ loading: true });
    try {
      return await appointmentService.checkScheduleConflict(empId, date, slot);
    } finally {
      set({ loading: false });
    }
  },

  getAlternativeSlots: async (empId: string, date: string) => {
    set({ loading: true });
    try {
      const slots = await appointmentService.getAlternativeSlots(empId, date);
      set({ alternativeSlots: slots });
      return slots;
    } finally {
      set({ loading: false });
    }
  },

  cancelAppointment: async (id: string) => {
    set({ loading: true });
    try {
      await appointmentService.cancelAppointment(id);
      set((state) => ({
        appointments: state.appointments.map((a) =>
          a.id === id ? { ...a, status: 'cancelled' as const } : a,
        ),
        currentAppointment:
          state.currentAppointment?.id === id
            ? { ...state.currentAppointment, status: 'cancelled' as const }
            : state.currentAppointment,
      }));
    } finally {
      set({ loading: false });
    }
  },

  setCurrent: (appointment: Appointment | null) => {
    set({ currentAppointment: appointment });
  },
}));
