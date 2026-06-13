import dayjs from 'dayjs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import type {
  HistoryQuery,
  PagedResult,
  VisitorRecord,
} from '@/types';
import {
  getAppointments,
} from './database';
import { downloadBlob, getAppointmentStatusLabel } from '@/utils/helpers';

function xlsxToBlob(wb: XLSX.WorkBook): Blob {
  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  return new Blob([wbout], { type: 'application/octet-stream' });
}

function buildRecordsData(records: VisitorRecord[]) {
  return records.map((r) => [
    r.visitorName,
    r.visitorPhone,
    r.visitorCompany,
    r.departmentName,
    r.employeeName,
    r.purpose,
    r.appointmentDate,
    r.timeSlot,
    getAppointmentStatusLabel(r.status),
    r.checkinTime || '-',
    r.createdAt,
  ]);
}

function exportPDF(records: VisitorRecord[]): Blob {
  const doc = new jsPDF({ orientation: 'landscape' });
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFontSize(16);
  doc.text('Visitor Records', pageWidth / 2, 18, { align: 'center' });

  doc.setFontSize(10);
  doc.text(`Exported At: ${dayjs().format('YYYY-MM-DD HH:mm:ss')}`, 14, 28);
  doc.text(`Total Records: ${records.length}`, pageWidth - 60, 28);

  const header = [
    ['Visitor Name', 'Phone', 'Company', 'Department', 'Host', 'Purpose', 'Date', 'Time', 'Status', 'Check-in', 'Created'],
  ];
  const body = buildRecordsData(records);

  autoTable(doc, {
    startY: 34,
    head: header,
    body,
    headStyles: { fillColor: [66, 153, 225], fontSize: 8 },
    styles: { fontSize: 7, cellPadding: 2 },
    columnStyles: {
      0: { cellWidth: 22 },
      1: { cellWidth: 28 },
      2: { cellWidth: 30 },
      3: { cellWidth: 28 },
      4: { cellWidth: 18 },
      5: { cellWidth: 24 },
      6: { cellWidth: 24 },
      7: { cellWidth: 14 },
      8: { cellWidth: 16 },
      9: { cellWidth: 28 },
      10: { cellWidth: 28 },
    },
  });

  return doc.output('blob');
}

function exportExcel(records: VisitorRecord[]): Blob {
  const wb = XLSX.utils.book_new();
  const header = [
    'Visitor Name',
    'Phone',
    'Company',
    'Department',
    'Host',
    'Purpose',
    'Date',
    'Time',
    'Status',
    'Check-in',
    'Created At',
  ];
  const body = buildRecordsData(records);
  const ws = XLSX.utils.aoa_to_sheet([header, ...body]);
  XLSX.utils.book_append_sheet(wb, ws, 'Visitor Records');
  return xlsxToBlob(wb);
}

export const historyService = {
  async searchRecords(query: HistoryQuery): Promise<PagedResult<VisitorRecord>> {
    const { visitorName, departmentId, employeeId, dateRange, status, page = 1, pageSize = 20 } = query;
    let filtered = getAppointments() as VisitorRecord[];

    if (visitorName) {
      filtered = filtered.filter((a) => a.visitorName.includes(visitorName));
    }
    if (departmentId) {
      filtered = filtered.filter((a) => a.departmentId === departmentId);
    }
    if (employeeId) {
      filtered = filtered.filter((a) => a.employeeId === employeeId);
    }
    if (status) {
      filtered = filtered.filter((a) => a.status === status);
    }
    if (dateRange) {
      const start = dayjs(dateRange.startDate);
      const end = dayjs(dateRange.endDate);
      filtered = filtered.filter((a) => {
        const d = dayjs(a.appointmentDate);
        return (d.isSame(start) || d.isAfter(start)) && (d.isSame(end) || d.isBefore(end));
      });
    }

    filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const total = filtered.length;
    const start = (page - 1) * pageSize;
    const items = filtered.slice(start, start + pageSize);

    return { items, total, page, pageSize };
  },

  async batchExport(ids: string[], format: 'pdf' | 'excel' = 'excel', query?: HistoryQuery): Promise<Blob> {
    let appointments = getAppointments() as VisitorRecord[];
    if (query?.employeeId) {
      appointments = appointments.filter((a) => a.employeeId === query.employeeId);
    }
    const records = appointments.filter((a) => ids.includes(a.id));

    if (format === 'pdf') {
      return exportPDF(records);
    }
    return exportExcel(records);
  },

  async exportAll(query: HistoryQuery, format: 'pdf' | 'excel' = 'excel'): Promise<Blob> {
    const allQuery: HistoryQuery = { ...query, page: 1, pageSize: 99999 };
    const result = await this.searchRecords(allQuery);
    const records = result.items;

    if (format === 'pdf') {
      return exportPDF(records);
    }
    return exportExcel(records);
  },

  downloadBlob,
};
