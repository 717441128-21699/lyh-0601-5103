export type UserRole = 'admin' | 'reception' | 'security' | 'employee' | 'visitor';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  departmentId?: string;
  departmentName?: string;
  avatar?: string;
}

export interface Department {
  id: string;
  name: string;
  parentId?: string;
  description?: string;
}

export interface Employee {
  id: string;
  name: string;
  departmentId: string;
  departmentName: string;
  position: string;
  phone: string;
  email: string;
  avatar?: string;
}

export type AppointmentStatus =
  | 'pending'
  | 'confirmed'
  | 'checked_in'
  | 'completed'
  | 'cancelled'
  | 'expired'
  | 'rejected';

export interface Appointment {
  id: string;
  qrCode: string;
  visitorName: string;
  visitorPhone: string;
  visitorCompany: string;
  visitorIdCard?: string;
  purpose: string;
  employeeId: string;
  employeeName: string;
  departmentId: string;
  departmentName: string;
  appointmentDate: string;
  timeSlot: string;
  status: AppointmentStatus;
  checkinTime?: string;
  checkoutTime?: string;
  createdAt: string;
  rejectReason?: string;
}

export interface CreateAppointmentDTO {
  visitorName: string;
  visitorPhone: string;
  visitorCompany: string;
  visitorIdCard?: string;
  purpose: string;
  employeeId: string;
  appointmentDate: string;
  timeSlot: string;
}

export interface Schedule {
  id: string;
  employeeId: string;
  date: string;
  timeSlot: string;
  status: 'available' | 'busy' | 'off';
}

export interface TimeSlot {
  time: string;
  available: boolean;
  conflictReason?: string;
}

export interface ConflictResult {
  hasConflict: boolean;
  conflictReason?: string;
}

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export interface BlacklistItem {
  id: string;
  visitorName: string;
  idCard?: string;
  phone?: string;
  riskLevel: RiskLevel;
  reason: string;
  addedAt: string;
  addedBy: string;
}

export interface BlacklistItemDTO {
  visitorName: string;
  idCard?: string;
  phone?: string;
  riskLevel: RiskLevel;
  reason: string;
}

export interface BlacklistMatch {
  item: BlacklistItem;
  matchField: 'name' | 'idCard' | 'phone';
}

export type WorkOrderStatus = 'pending' | 'assigned' | 'processing' | 'resolved' | 'closed';

export interface AlertWorkOrder {
  id: string;
  blacklistId: string;
  blacklistItem?: BlacklistItem;
  appointmentId: string;
  appointment?: Appointment;
  assigneeId?: string;
  assigneeName?: string;
  status: WorkOrderStatus;
  description: string;
  createdAt: string;
  resolvedAt?: string;
  resolution?: string;
}

export interface AlertWorkOrderDTO {
  blacklistId: string;
  appointmentId: string;
  description: string;
}

export interface CheckinResult {
  success: boolean;
  appointment?: Appointment;
  message: string;
  isBlacklisted?: boolean;
  blacklistMatch?: BlacklistMatch;
  workOrder?: AlertWorkOrder;
}

export interface CheckinStats {
  total: number;
  checkedIn: number;
  pending: number;
  expired: number;
  avgWaitMinutes: number;
}

export interface DepartmentStats {
  departmentId: string;
  departmentName: string;
  visitorCount: number;
  percentage: number;
}

export interface TrendDataPoint {
  date: string;
  visitorCount: number;
  checkedInCount: number;
}

export interface PeakHourData {
  hour: string;
  visitorCount: number;
}

export interface DailyReport {
  reportDate: string;
  totalVisitors: number;
  checkedInCount: number;
  expiredCount: number;
  cancelledCount: number;
  avgWaitMinutes: number;
  departmentStats: DepartmentStats[];
  trendData: TrendDataPoint[];
  peakHours: PeakHourData[];
  alertCount: number;
  generatedAt: string;
}

export interface MonthlyReport {
  year: number;
  month: number;
  totalVisitors: number;
  checkedInCount: number;
  repeatVisitorRate: number;
  alertCount: number;
  avgDailyVisitors: number;
  peakHours: PeakHourData[];
  departmentStats: DepartmentStats[];
  dailyTrend: TrendDataPoint[];
  generatedAt: string;
}

export interface PagedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface DateRange {
  startDate: string;
  endDate: string;
}

export interface AppointmentFilter {
  date?: string;
  status?: AppointmentStatus;
  departmentId?: string;
  employeeId?: string;
  visitorName?: string;
  page?: number;
  pageSize?: number;
}

export interface BlacklistFilter {
  keyword?: string;
  riskLevel?: RiskLevel;
  page?: number;
  pageSize?: number;
}

export interface AlertFilter {
  status?: WorkOrderStatus;
  page?: number;
  pageSize?: number;
}

export interface HistoryQuery {
  visitorName?: string;
  departmentId?: string;
  employeeId?: string;
  dateRange?: DateRange;
  status?: AppointmentStatus;
  page?: number;
  pageSize?: number;
}

export interface VisitorRecord extends Appointment {}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  content: string;
  type: 'appointment' | 'checkin' | 'alert' | 'system';
  read: boolean;
  createdAt: string;
  relatedId?: string;
}
