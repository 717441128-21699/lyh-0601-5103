import dayjs from 'dayjs';
import type {
  Appointment,
  CheckinResult,
  CheckinStats,
  AlertWorkOrder,
  WorkOrderStatus,
} from '@/types';
import {
  getAppointments,
  saveAppointments,
  getAlertWorkOrders,
  saveAlertWorkOrders,
  getBlacklist,
} from './database';
import { formatDate, generateId, formatDateTime } from '@/utils/helpers';
import { appointmentService } from './appointmentService';
import { notificationService } from './notificationService';

export const checkinService = {
  async checkinByQRCode(qrCode: string): Promise<CheckinResult> {
    const appointment = await appointmentService.getAppointmentByQRCode(qrCode);
    if (!appointment) {
      return { success: false, message: '预约不存在或二维码无效' };
    }

    if (appointment.status === 'checked_in') {
      return { success: false, message: '该访客已签到', appointment };
    }

    if (appointment.status === 'cancelled' || appointment.status === 'expired' || appointment.status === 'rejected') {
      return { success: false, message: `预约状态为${appointment.status}，无法签到`, appointment };
    }

    const blacklist = getBlacklist();
    let blacklistMatch = null;

    for (const item of blacklist) {
      if (item.visitorName === appointment.visitorName) {
        blacklistMatch = { item, matchField: 'name' as const };
        break;
      }
      if (item.idCard && appointment.visitorIdCard && item.idCard === appointment.visitorIdCard) {
        blacklistMatch = { item, matchField: 'idCard' as const };
        break;
      }
      if (item.phone && item.phone === appointment.visitorPhone) {
        blacklistMatch = { item, matchField: 'phone' as const };
        break;
      }
    }

    if (blacklistMatch) {
      const alertWorkOrders = getAlertWorkOrders();
      const newWorkOrder: AlertWorkOrder = {
        id: generateId(),
        blacklistId: blacklistMatch.item.id,
        blacklistItem: blacklistMatch.item,
        appointmentId: appointment.id,
        appointment,
        status: 'pending' as WorkOrderStatus,
        description: `访客${appointment.visitorName}在签到时命中黑名单，匹配字段：${blacklistMatch.matchField}`,
        createdAt: formatDateTime(new Date()),
      };
      alertWorkOrders.unshift(newWorkOrder);
      saveAlertWorkOrders(alertWorkOrders);
      notificationService.notifySecurityBlacklistAlert(newWorkOrder);

      return {
        success: false,
        message: '该访客命中黑名单，已生成告警工单',
        appointment,
        isBlacklisted: true,
        blacklistMatch,
        workOrder: newWorkOrder,
      };
    }

    appointmentService.setAppointmentStatus(appointment.id, 'checked_in', {
      checkinTime: formatDateTime(new Date()),
    });

    const updated = await appointmentService.getAppointmentById(appointment.id);
    notificationService.notifyEmployeeCheckin(updated || appointment);
    return {
      success: true,
      message: '签到成功',
      appointment: updated || appointment,
    };
  },

  async manualCheckin(appointmentId: string): Promise<CheckinResult> {
    const appointment = await appointmentService.getAppointmentById(appointmentId);
    if (!appointment) {
      return { success: false, message: '预约不存在' };
    }

    if (appointment.status === 'checked_in') {
      return { success: false, message: '该访客已签到', appointment };
    }

    if (appointment.status === 'cancelled' || appointment.status === 'expired' || appointment.status === 'rejected') {
      return { success: false, message: `预约状态为${appointment.status}，无法签到`, appointment };
    }

    const blacklist = getBlacklist();
    let blacklistMatch = null;

    for (const item of blacklist) {
      if (item.visitorName === appointment.visitorName) {
        blacklistMatch = { item, matchField: 'name' as const };
        break;
      }
      if (item.idCard && appointment.visitorIdCard && item.idCard === appointment.visitorIdCard) {
        blacklistMatch = { item, matchField: 'idCard' as const };
        break;
      }
      if (item.phone && item.phone === appointment.visitorPhone) {
        blacklistMatch = { item, matchField: 'phone' as const };
        break;
      }
    }

    if (blacklistMatch) {
      const alertWorkOrders = getAlertWorkOrders();
      const newWorkOrder: AlertWorkOrder = {
        id: generateId(),
        blacklistId: blacklistMatch.item.id,
        blacklistItem: blacklistMatch.item,
        appointmentId: appointment.id,
        appointment,
        status: 'pending' as WorkOrderStatus,
        description: `访客${appointment.visitorName}在手动签到时命中黑名单，匹配字段：${blacklistMatch.matchField}`,
        createdAt: formatDateTime(new Date()),
      };
      alertWorkOrders.unshift(newWorkOrder);
      saveAlertWorkOrders(alertWorkOrders);
      notificationService.notifySecurityBlacklistAlert(newWorkOrder);

      return {
        success: false,
        message: '该访客命中黑名单，已生成告警工单',
        appointment,
        isBlacklisted: true,
        blacklistMatch,
        workOrder: newWorkOrder,
      };
    }

    appointmentService.setAppointmentStatus(appointment.id, 'checked_in', {
      checkinTime: formatDateTime(new Date()),
    });

    const updated = await appointmentService.getAppointmentById(appointmentId);
    notificationService.notifyEmployeeCheckin(updated || appointment);
    return {
      success: true,
      message: '签到成功',
      appointment: updated || appointment,
    };
  },

  async getTodayCheckins(): Promise<Appointment[]> {
    const today = formatDate(new Date());
    const appointments = getAppointments();
    return appointments.filter((a) => a.appointmentDate === today && a.status === 'checked_in');
  },

  async getCheckinStats(date?: string): Promise<CheckinStats> {
    const targetDate = date || formatDate(new Date());
    const appointments = getAppointments();
    const dayAppointments = appointments.filter((a) => a.appointmentDate === targetDate);

    const total = dayAppointments.length;
    const checkedIn = dayAppointments.filter((a) => a.status === 'checked_in').length;
    const pending = dayAppointments.filter((a) => a.status === 'confirmed' || a.status === 'pending').length;
    const expired = dayAppointments.filter((a) => a.status === 'expired').length;

    let avgWaitMinutes = 0;
    const checkedInWithWait = dayAppointments.filter(
      (a) => a.status === 'checked_in' && a.checkinTime,
    );
    if (checkedInWithWait.length > 0) {
      const totalWait = checkedInWithWait.reduce((sum, a) => {
        const apptTime = dayjs(`${a.appointmentDate} ${a.timeSlot}`);
        const checkinTime = dayjs(a.checkinTime);
        const diff = checkinTime.diff(apptTime, 'minute');
        return sum + Math.max(0, diff);
      }, 0);
      avgWaitMinutes = Math.round(totalWait / checkedInWithWait.length);
    }

    return {
      total,
      checkedIn,
      pending,
      expired,
      avgWaitMinutes,
    };
  },
};
