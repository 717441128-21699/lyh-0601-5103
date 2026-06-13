import dayjs from 'dayjs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import type {
  DailyReport,
  MonthlyReport,
  DepartmentStats,
  TrendDataPoint,
  PeakHourData,
  DateRange,
  Appointment,
} from '@/types';
import {
  getAppointments,
  getDailyReports,
  saveDailyReports,
  getAlertWorkOrders,
  getDepartments,
} from './database';
import { formatDate, downloadBlob } from '@/utils/helpers';

function calcAvgWaitMinutes(appointments: Appointment[]): number {
  const checkedIn = appointments.filter(
    (a) => (a.status === 'checked_in' || a.status === 'completed') && a.checkinTime,
  );
  if (checkedIn.length === 0) return 0;
  const totalMinutes = checkedIn.reduce((sum, a) => {
    const apptTime = dayjs(`${a.appointmentDate} ${a.timeSlot}`);
    const checkinTime = dayjs(a.checkinTime!);
    return sum + Math.max(0, checkinTime.diff(apptTime, 'minute'));
  }, 0);
  return Math.round(totalMinutes / checkedIn.length);
}

function buildDepartmentStats(appointments: Appointment[]): DepartmentStats[] {
  const departments = getDepartments();
  const deptMap: Record<string, { name: string; count: number }> = {};

  appointments.forEach((a) => {
    if (!deptMap[a.departmentId]) {
      deptMap[a.departmentId] = { name: a.departmentName, count: 0 };
    }
    deptMap[a.departmentId].count++;
  });

  const total = Object.values(deptMap).reduce((sum, d) => sum + d.count, 0);

  return departments
    .map((dept) => {
      const data = deptMap[dept.id];
      const count = data?.count || 0;
      return {
        departmentId: dept.id,
        departmentName: dept.name,
        visitorCount: count,
        percentage: total > 0 ? Math.round((count / total) * 100) : 0,
      };
    })
    .sort((a, b) => b.visitorCount - a.visitorCount);
}

function buildPeakHours(appointments: Appointment[]): PeakHourData[] {
  const hourMap: Record<string, number> = {};
  appointments.forEach((a) => {
    const h = a.timeSlot.split(':')[0];
    hourMap[h] = (hourMap[h] || 0) + 1;
  });
  const result: PeakHourData[] = [];
  for (let h = 8; h <= 18; h++) {
    const hKey = String(h);
    result.push({
      hour: `${String(h).padStart(2, '0')}:00`,
      visitorCount: hourMap[hKey] || 0,
    });
  }
  return result.sort((a, b) => b.visitorCount - a.visitorCount);
}

function buildHourlyTrend(appointments: Appointment[], date: string): TrendDataPoint[] {
  const hourMap: Record<string, { total: number; checkedIn: number }> = {};
  for (let h = 8; h <= 18; h++) {
    hourMap[String(h)] = { total: 0, checkedIn: 0 };
  }
  appointments.forEach((a) => {
    const h = a.timeSlot.split(':')[0];
    if (hourMap[h]) {
      hourMap[h].total++;
      if (a.status === 'checked_in' || a.status === 'completed') {
        hourMap[h].checkedIn++;
      }
    }
  });
  const result: TrendDataPoint[] = [];
  for (let h = 8; h <= 18; h++) {
    const hKey = String(h);
    result.push({
      date: `${date} ${String(h).padStart(2, '0')}:00`,
      visitorCount: hourMap[hKey].total,
      checkedInCount: hourMap[hKey].checkedIn,
    });
  }
  return result;
}

function filterAppointmentsByDateRange(appointments: Appointment[], dateRange: DateRange): Appointment[] {
  const start = dayjs(dateRange.startDate);
  const end = dayjs(dateRange.endDate);
  return appointments.filter((a) => {
    const d = dayjs(a.appointmentDate);
    return (d.isSame(start) || d.isAfter(start)) && (d.isSame(end) || d.isBefore(end));
  });
}

function xlsxToBlob(wb: XLSX.WorkBook): Blob {
  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  return new Blob([wbout], { type: 'application/octet-stream' });
}

export const reportService = {
  async generateDailyReport(date: string): Promise<DailyReport> {
    const reports = getDailyReports();
    const existingIdx = reports.findIndex((r) => r.reportDate === date);

    const appointments = getAppointments();
    const dayAppts = appointments.filter((a) => a.appointmentDate === date);
    const checkedIn = dayAppts.filter((a) => a.status === 'checked_in' || a.status === 'completed');
    const expired = dayAppts.filter((a) => a.status === 'expired');
    const cancelled = dayAppts.filter((a) => a.status === 'cancelled');

    const alerts = getAlertWorkOrders();
    const alertCount = alerts.filter((al) => dayjs(al.createdAt).format('YYYY-MM-DD') === date).length;

    const report: DailyReport = {
      reportDate: date,
      totalVisitors: dayAppts.length,
      checkedInCount: checkedIn.length,
      expiredCount: expired.length,
      cancelledCount: cancelled.length,
      avgWaitMinutes: calcAvgWaitMinutes(dayAppts),
      departmentStats: buildDepartmentStats(dayAppts),
      trendData: buildHourlyTrend(dayAppts, date),
      peakHours: buildPeakHours(dayAppts),
      alertCount,
      generatedAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    };

    if (existingIdx >= 0) {
      reports[existingIdx] = report;
    } else {
      reports.push(report);
    }
    saveDailyReports(reports);

    return report;
  },

  async generateMonthlyReport(year: number, month: number): Promise<MonthlyReport> {
    const appointments = getAppointments();
    const monthStart = dayjs(`${year}-${String(month).padStart(2, '0')}-01`);
    const monthEnd = monthStart.endOf('month');
    const monthStr = `${year}-${String(month).padStart(2, '0')}`;

    const monthAppts = appointments.filter((a) => {
      const d = dayjs(a.appointmentDate);
      return (d.isSame(monthStart) || d.isAfter(monthStart)) && (d.isSame(monthEnd) || d.isBefore(monthEnd));
    });

    const checkedIn = monthAppts.filter((a) => a.status === 'checked_in' || a.status === 'completed');
    const daysInMonth = monthEnd.date();
    const uniqueVisitors = new Set(monthAppts.map((a) => a.visitorPhone)).size;
    const repeatCount = monthAppts.length - uniqueVisitors;

    const alerts = getAlertWorkOrders();
    const alertCount = alerts.filter((al) => dayjs(al.createdAt).format('YYYY-MM') === monthStr).length;

    const dailyMap: Record<string, { total: number; checkedIn: number }> = {};
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      dailyMap[dateStr] = { total: 0, checkedIn: 0 };
    }
    monthAppts.forEach((a) => {
      if (dailyMap[a.appointmentDate]) {
        dailyMap[a.appointmentDate].total++;
        if (a.status === 'checked_in' || a.status === 'completed') {
          dailyMap[a.appointmentDate].checkedIn++;
        }
      }
    });
    const dailyTrend: TrendDataPoint[] = Object.entries(dailyMap).map(([date, data]) => ({
      date,
      visitorCount: data.total,
      checkedInCount: data.checkedIn,
    }));

    return {
      year,
      month,
      totalVisitors: monthAppts.length,
      checkedInCount: checkedIn.length,
      repeatVisitorRate: monthAppts.length > 0 ? Math.round((repeatCount / monthAppts.length) * 100) : 0,
      alertCount,
      avgDailyVisitors: Math.round(monthAppts.length / daysInMonth),
      peakHours: buildPeakHours(monthAppts),
      departmentStats: buildDepartmentStats(monthAppts),
      dailyTrend,
      generatedAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    };
  },

  async getDepartmentReceptionStats(dateRange: DateRange): Promise<DepartmentStats[]> {
    const appointments = getAppointments();
    const filtered = filterAppointmentsByDateRange(appointments, dateRange);
    return buildDepartmentStats(filtered);
  },

  async getVisitorTrend(dateRange: DateRange): Promise<TrendDataPoint[]> {
    const appointments = getAppointments();
    const filtered = filterAppointmentsByDateRange(appointments, dateRange);

    const start = dayjs(dateRange.startDate);
    const end = dayjs(dateRange.endDate);
    const dailyMap: Record<string, { total: number; checkedIn: number }> = {};

    let current = start.clone();
    while (current.isSame(end) || current.isBefore(end)) {
      const dateStr = formatDate(current.toDate());
      dailyMap[dateStr] = { total: 0, checkedIn: 0 };
      current = current.add(1, 'day');
    }

    filtered.forEach((a) => {
      if (dailyMap[a.appointmentDate]) {
        dailyMap[a.appointmentDate].total++;
        if (a.status === 'checked_in' || a.status === 'completed') {
          dailyMap[a.appointmentDate].checkedIn++;
        }
      }
    });

    return Object.entries(dailyMap).map(([date, data]) => ({
      date,
      visitorCount: data.total,
      checkedInCount: data.checkedIn,
    }));
  },

  async getPeakHourStats(date: string): Promise<PeakHourData[]> {
    const appointments = getAppointments();
    const dayAppts = appointments.filter((a) => a.appointmentDate === date);
    return buildPeakHours(dayAppts);
  },

  async getRepeatVisitorRate(monthStr: string): Promise<number> {
    const appointments = getAppointments();
    const monthAppts = appointments.filter((a) => dayjs(a.appointmentDate).format('YYYY-MM') === monthStr);
    if (monthAppts.length === 0) return 0;
    const uniqueVisitors = new Set(monthAppts.map((a) => a.visitorPhone)).size;
    const repeatCount = monthAppts.length - uniqueVisitors;
    return Math.round((repeatCount / monthAppts.length) * 100);
  },

  async exportDailyReportPDF(report: DailyReport): Promise<Blob> {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    doc.setFontSize(18);
    doc.text('Daily Visitor Report', pageWidth / 2, 20, { align: 'center' });

    doc.setFontSize(11);
    doc.text(`Report Date: ${report.reportDate}`, 14, 32);
    doc.text(`Generated At: ${report.generatedAt}`, 14, 40);

    doc.setFontSize(14);
    doc.text('Overview', 14, 52);

    const overviewData = [
      ['Total Visitors', String(report.totalVisitors)],
      ['Checked In', String(report.checkedInCount)],
      ['Expired', String(report.expiredCount)],
      ['Cancelled', String(report.cancelledCount)],
      ['Avg Wait (min)', String(report.avgWaitMinutes)],
      ['Alert Count', String(report.alertCount)],
    ];

    autoTable(doc, {
      startY: 58,
      head: [['Metric', 'Value']],
      body: overviewData,
      headStyles: { fillColor: [66, 153, 225] },
      styles: { fontSize: 10 },
    });

    const afterOverview = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;

    doc.setFontSize(14);
    doc.text('Department Statistics', 14, afterOverview);

    const deptData = report.departmentStats.map((d) => [
      d.departmentName,
      String(d.visitorCount),
      `${d.percentage}%`,
    ]);

    autoTable(doc, {
      startY: afterOverview + 6,
      head: [['Department', 'Visitors', 'Percentage']],
      body: deptData,
      headStyles: { fillColor: [72, 187, 120] },
      styles: { fontSize: 10 },
    });

    const afterDept = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;

    if (afterDept > 250) {
      doc.addPage();
    }

    const peakStartY = afterDept > 250 ? 20 : afterDept;

    doc.setFontSize(14);
    doc.text('Peak Hours', 14, peakStartY);

    const peakData = report.peakHours
      .filter((p) => p.visitorCount > 0)
      .map((p) => [p.hour, String(p.visitorCount)]);

    autoTable(doc, {
      startY: peakStartY + 6,
      head: [['Hour', 'Visitors']],
      body: peakData.length > 0 ? peakData : [['-', '0']],
      headStyles: { fillColor: [237, 137, 54] },
      styles: { fontSize: 10 },
    });

    return doc.output('blob');
  },

  async exportDailyReportExcel(report: DailyReport): Promise<Blob> {
    const wb = XLSX.utils.book_new();

    const overviewData = [
      ['Report Date', report.reportDate],
      ['Generated At', report.generatedAt],
      [],
      ['Metric', 'Value'],
      ['Total Visitors', report.totalVisitors],
      ['Checked In', report.checkedInCount],
      ['Expired', report.expiredCount],
      ['Cancelled', report.cancelledCount],
      ['Avg Wait (min)', report.avgWaitMinutes],
      ['Alert Count', report.alertCount],
    ];
    const ws1 = XLSX.utils.aoa_to_sheet(overviewData);
    XLSX.utils.book_append_sheet(wb, ws1, 'Overview');

    const deptHeader = [['Department', 'Visitors', 'Percentage']];
    const deptRows = report.departmentStats.map((d) => [
      d.departmentName,
      d.visitorCount,
      `${d.percentage}%`,
    ]);
    const ws2 = XLSX.utils.aoa_to_sheet([...deptHeader, ...deptRows]);
    XLSX.utils.book_append_sheet(wb, ws2, 'Department Stats');

    const peakHeader = [['Hour', 'Visitors']];
    const peakRows = report.peakHours.map((p) => [p.hour, p.visitorCount]);
    const ws3 = XLSX.utils.aoa_to_sheet([...peakHeader, ...peakRows]);
    XLSX.utils.book_append_sheet(wb, ws3, 'Peak Hours');

    const trendHeader = [['Time', 'Total Visitors', 'Checked In']];
    const trendRows = report.trendData.map((t) => [
      t.date,
      t.visitorCount,
      t.checkedInCount,
    ]);
    const ws4 = XLSX.utils.aoa_to_sheet([...trendHeader, ...trendRows]);
    XLSX.utils.book_append_sheet(wb, ws4, 'Hourly Trend');

    return xlsxToBlob(wb);
  },

  async fetchDaily(date?: string): Promise<DailyReport> {
    const targetDate = date || formatDate(new Date());
    return this.generateDailyReport(targetDate);
  },

  async fetchMonthly(year: number, month: number): Promise<MonthlyReport> {
    return this.generateMonthlyReport(year, month);
  },

  async exportDailyPDF(report: DailyReport): Promise<void> {
    const blob = await this.exportDailyReportPDF(report);
    downloadBlob(blob, `daily-report-${report.reportDate}.pdf`);
  },

  async exportDailyExcel(report: DailyReport): Promise<void> {
    const blob = await this.exportDailyReportExcel(report);
    downloadBlob(blob, `daily-report-${report.reportDate}.xlsx`);
  },

  downloadBlob,
};
