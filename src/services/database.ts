import { getItem, setItem, ensureDataSeeded } from '@/utils/storage';
import {
  departmentsData,
  employeesData,
  generateAppointments,
  blacklistData,
  generateSchedules,
  generateAlertWorkOrders,
  generateDailyReports,
  generateNotifications,
} from '@/data/mockData';
import type {
  Department,
  Employee,
  Appointment,
  BlacklistItem,
  Schedule,
  AlertWorkOrder,
  DailyReport,
  Notification,
} from '@/types';

export const STORAGE_KEYS = {
  DEPARTMENTS: 'departments',
  EMPLOYEES: 'employees',
  APPOINTMENTS: 'appointments',
  BLACKLIST: 'blacklist',
  SCHEDULES: 'schedules',
  ALERT_WORK_ORDERS: 'alert_work_orders',
  DAILY_REPORTS: 'daily_reports',
  NOTIFICATIONS: 'notifications',
  SEEDED: 'data_seeded_v1',
};

export function seedDatabase(): void {
  ensureDataSeeded(STORAGE_KEYS.SEEDED, () => {
    const appointments = generateAppointments(60);
    const schedules = generateSchedules();
    const alertWorkOrders = generateAlertWorkOrders(appointments);
    const dailyReports = generateDailyReports(appointments);
    const notifications = generateNotifications();

    setItem<Department[]>(STORAGE_KEYS.DEPARTMENTS, departmentsData);
    setItem<Employee[]>(STORAGE_KEYS.EMPLOYEES, employeesData);
    setItem<Appointment[]>(STORAGE_KEYS.APPOINTMENTS, appointments);
    setItem<BlacklistItem[]>(STORAGE_KEYS.BLACKLIST, blacklistData);
    setItem<Schedule[]>(STORAGE_KEYS.SCHEDULES, schedules);
    setItem<AlertWorkOrder[]>(STORAGE_KEYS.ALERT_WORK_ORDERS, alertWorkOrders);
    setItem<DailyReport[]>(STORAGE_KEYS.DAILY_REPORTS, dailyReports);
    setItem<Notification[]>(STORAGE_KEYS.NOTIFICATIONS, notifications);
  });
}

export function getDepartments(): Department[] {
  return getItem<Department[]>(STORAGE_KEYS.DEPARTMENTS, []) || [];
}

export function saveDepartments(data: Department[]): void {
  setItem(STORAGE_KEYS.DEPARTMENTS, data);
}

export function getEmployees(): Employee[] {
  return getItem<Employee[]>(STORAGE_KEYS.EMPLOYEES, []) || [];
}

export function saveEmployees(data: Employee[]): void {
  setItem(STORAGE_KEYS.EMPLOYEES, data);
}

export function getAppointments(): Appointment[] {
  return getItem<Appointment[]>(STORAGE_KEYS.APPOINTMENTS, []) || [];
}

export function saveAppointments(data: Appointment[]): void {
  setItem(STORAGE_KEYS.APPOINTMENTS, data);
}

export function getBlacklist(): BlacklistItem[] {
  return getItem<BlacklistItem[]>(STORAGE_KEYS.BLACKLIST, []) || [];
}

export function saveBlacklist(data: BlacklistItem[]): void {
  setItem(STORAGE_KEYS.BLACKLIST, data);
}

export function getSchedules(): Schedule[] {
  return getItem<Schedule[]>(STORAGE_KEYS.SCHEDULES, []) || [];
}

export function saveSchedules(data: Schedule[]): void {
  setItem(STORAGE_KEYS.SCHEDULES, data);
}

export function getAlertWorkOrders(): AlertWorkOrder[] {
  return getItem<AlertWorkOrder[]>(STORAGE_KEYS.ALERT_WORK_ORDERS, []) || [];
}

export function saveAlertWorkOrders(data: AlertWorkOrder[]): void {
  setItem(STORAGE_KEYS.ALERT_WORK_ORDERS, data);
}

export function getDailyReports(): DailyReport[] {
  return getItem<DailyReport[]>(STORAGE_KEYS.DAILY_REPORTS, []) || [];
}

export function saveDailyReports(data: DailyReport[]): void {
  setItem(STORAGE_KEYS.DAILY_REPORTS, data);
}

export function getNotifications(): Notification[] {
  return getItem<Notification[]>(STORAGE_KEYS.NOTIFICATIONS, []) || [];
}

export function saveNotifications(data: Notification[]): void {
  setItem(STORAGE_KEYS.NOTIFICATIONS, data);
}
