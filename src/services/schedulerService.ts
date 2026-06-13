import dayjs from 'dayjs';
import { appointmentService } from './appointmentService';
import { notificationService } from './notificationService';
import { reportService } from './reportService';
import { getDailyReports, getAppointments } from './database';
import { formatDate } from '@/utils/helpers';

export const schedulerService = {
  startAutoReleaseExpiredAppointments(intervalMinutes = 5): () => void {
    const interval = setInterval(async () => {
      const appointments = getAppointments();
      const beforeExpired = appointments.filter((a) => a.status === 'expired');

      await appointmentService.autoReleaseExpired();

      const afterAppointments = getAppointments();
      const afterExpired = afterAppointments.filter((a) => a.status === 'expired');

      const newlyExpired = afterExpired.filter(
        (a) => !beforeExpired.some((b) => b.id === a.id)
      );

      for (const appt of newlyExpired) {
        await notificationService.notifyVisitorAppointmentExpired(appt);
      }
    }, intervalMinutes * 60 * 1000);

    return () => clearInterval(interval);
  },

  async ensureDailyReportsGenerated(): Promise<void> {
    const reports = getDailyReports();
    const existingDates = new Set(reports.map((r) => r.reportDate));

    const today = dayjs();
    for (let i = 0; i < 30; i++) {
      const date = today.subtract(i, 'day');
      const dateStr = formatDate(date.toDate());
      if (!existingDates.has(dateStr)) {
        await reportService.generateDailyReport(dateStr);
      }
    }
  },

  async ensureMonthlyReportGenerated(): Promise<void> {
    const today = dayjs();
    if (today.date() !== 1) {
      return;
    }

    const lastMonth = today.subtract(1, 'month');
    const year = lastMonth.year();
    const month = lastMonth.month() + 1;

    const reports = getDailyReports();
    const monthStr = `${year}-${String(month).padStart(2, '0')}`;
    const hasMonthData = reports.some((r) => r.reportDate.startsWith(monthStr));

    if (hasMonthData) {
      await reportService.generateMonthlyReport(year, month);
    }
  },

  startScheduledTasks(): () => void {
    const hourlyInterval = setInterval(async () => {
      await this.ensureDailyReportsGenerated();
    }, 60 * 60 * 1000);

    const dailyInterval = setInterval(async () => {
      await this.ensureMonthlyReportGenerated();
    }, 24 * 60 * 60 * 1000);

    this.ensureDailyReportsGenerated();
    this.ensureMonthlyReportGenerated();

    return () => {
      clearInterval(hourlyInterval);
      clearInterval(dailyInterval);
    };
  },
};
