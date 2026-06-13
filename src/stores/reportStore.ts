import { create } from 'zustand';
import type { DailyReport, MonthlyReport } from '@/types';
import { reportService } from '@/services/reportService';

interface ReportState {
  dailyReport: DailyReport | null;
  monthlyReport: MonthlyReport | null;
  loading: boolean;
  fetchDaily: (date?: string) => Promise<void>;
  fetchMonthly: (year: number, month: number) => Promise<void>;
  exportDailyPDF: (report: DailyReport) => Promise<void>;
  exportDailyExcel: (report: DailyReport) => Promise<void>;
}

export const useReportStore = create<ReportState>((set) => ({
  dailyReport: null,
  monthlyReport: null,
  loading: false,

  fetchDaily: async (date?: string) => {
    set({ loading: true });
    try {
      const report = await reportService.fetchDaily(date);
      set({ dailyReport: report });
    } finally {
      set({ loading: false });
    }
  },

  fetchMonthly: async (year: number, month: number) => {
    set({ loading: true });
    try {
      const report = await reportService.fetchMonthly(year, month);
      set({ monthlyReport: report });
    } finally {
      set({ loading: false });
    }
  },

  exportDailyPDF: async (report: DailyReport) => {
    set({ loading: true });
    try {
      await reportService.exportDailyPDF(report);
    } finally {
      set({ loading: false });
    }
  },

  exportDailyExcel: async (report: DailyReport) => {
    set({ loading: true });
    try {
      await reportService.exportDailyExcel(report);
    } finally {
      set({ loading: false });
    }
  },
}));
