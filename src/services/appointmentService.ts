import dayjs from 'dayjs';
import type {
  Appointment,
  CreateAppointmentDTO,
  ConflictResult,
  TimeSlot,
  AppointmentFilter,
  PagedResult,
  Employee,
} from '@/types';
import {
  getAppointments,
  saveAppointments,
  getEmployees,
  getSchedules,
  saveSchedules,
} from './database';
import { generateId, generateQRCode, getTimeSlots, formatDate } from '@/utils/helpers';
import { notificationService } from './notificationService';

export const appointmentService = {
  async createAppointment(data: CreateAppointmentDTO): Promise<Appointment> {
    const employees = getEmployees();
    const emp = employees.find((e) => e.id === data.employeeId);
    if (!emp) throw new Error('受访者不存在');

    const appointments = getAppointments();
    const newAppt: Appointment = {
      id: generateId(),
      qrCode: generateQRCode(),
      visitorName: data.visitorName,
      visitorPhone: data.visitorPhone,
      visitorCompany: data.visitorCompany,
      visitorIdCard: data.visitorIdCard,
      purpose: data.purpose,
      employeeId: emp.id,
      employeeName: emp.name,
      departmentId: emp.departmentId,
      departmentName: emp.departmentName,
      appointmentDate: data.appointmentDate,
      timeSlot: data.timeSlot,
      status: 'confirmed',
      createdAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    };
    appointments.unshift(newAppt);
    saveAppointments(appointments);
    notificationService.notifyEmployeeNewAppointment(newAppt);
    return newAppt;
  },

  async checkScheduleConflict(employeeId: string, date: string, timeSlot: string): Promise<ConflictResult> {
    const schedules = getSchedules();
    const appointments = getAppointments();

    const scheduleConflict = schedules.find(
      (s) => s.employeeId === employeeId && s.date === date && s.timeSlot === timeSlot && s.status === 'busy',
    );
    if (scheduleConflict) {
      return { hasConflict: true, conflictReason: '该时段受访者日程繁忙' };
    }

    const apptConflict = appointments.filter(
      (a) =>
        a.employeeId === employeeId &&
        a.appointmentDate === date &&
        a.timeSlot === timeSlot &&
        ['confirmed', 'checked_in', 'pending'].includes(a.status),
    );
    if (apptConflict.length >= 2) {
      return { hasConflict: true, conflictReason: '该时段受访者访客预约已满' };
    }

    return { hasConflict: false };
  },

  async getAlternativeSlots(employeeId: string, date: string): Promise<TimeSlot[]> {
    const allSlots = getTimeSlots();
    const results: TimeSlot[] = [];

    for (const slot of allSlots) {
      const conflict = await this.checkScheduleConflict(employeeId, date, slot);
      results.push({
        time: slot,
        available: !conflict.hasConflict,
        conflictReason: conflict.conflictReason,
      });
    }
    return results;
  },

  async getAppointmentById(id: string): Promise<Appointment | null> {
    const appointments = getAppointments();
    return appointments.find((a) => a.id === id) || null;
  },

  async getAppointmentByQRCode(qrCode: string): Promise<Appointment | null> {
    const appointments = getAppointments();
    return appointments.find((a) => a.qrCode === qrCode) || null;
  },

  async cancelAppointment(id: string): Promise<void> {
    const appointments = getAppointments();
    const idx = appointments.findIndex((a) => a.id === id);
    if (idx >= 0) {
      appointments[idx].status = 'cancelled';
      saveAppointments(appointments);
    }
  },

  async listAppointments(filters: AppointmentFilter = {}): Promise<PagedResult<Appointment>> {
    const { date, status, departmentId, employeeId, visitorName, page = 1, pageSize = 20 } = filters;
    let appointments = getAppointments();

    if (date) appointments = appointments.filter((a) => a.appointmentDate === date);
    if (status) appointments = appointments.filter((a) => a.status === status);
    if (departmentId) appointments = appointments.filter((a) => a.departmentId === departmentId);
    if (employeeId) appointments = appointments.filter((a) => a.employeeId === employeeId);
    if (visitorName) appointments = appointments.filter((a) => a.visitorName.includes(visitorName));

    const total = appointments.length;
    const start = (page - 1) * pageSize;
    const items = appointments.slice(start, start + pageSize);

    return { items, total, page, pageSize };
  },

  async getTodayAppointments(): Promise<Appointment[]> {
    const today = formatDate(new Date());
    const appointments = getAppointments();
    return appointments.filter((a) => a.appointmentDate === today);
  },

  async getEmployeesByDepartment(departmentId?: string): Promise<Employee[]> {
    let employees = getEmployees();
    if (departmentId) {
      employees = employees.filter((e) => e.departmentId === departmentId);
    }
    return employees;
  },

  async autoReleaseExpired(): Promise<number> {
    const appointments = getAppointments();
    const now = dayjs();
    let count = 0;

    appointments.forEach((a) => {
      if (a.status === 'confirmed' || a.status === 'pending') {
        const apptTime = dayjs(`${a.appointmentDate} ${a.timeSlot}`);
        if (now.diff(apptTime, 'minute') > 30) {
          a.status = 'expired';
          count++;
        }
      }
    });

    if (count > 0) saveAppointments(appointments);
    return count;
  },

  setAppointmentStatus(id: string, status: Appointment['status'], extra?: Partial<Appointment>): void {
    const appointments = getAppointments();
    const idx = appointments.findIndex((a) => a.id === id);
    if (idx >= 0) {
      appointments[idx] = { ...appointments[idx], status, ...extra };
      saveAppointments(appointments);
    }
  },
};
