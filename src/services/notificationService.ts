import dayjs from 'dayjs';
import type { Notification, Appointment, AlertWorkOrder, PagedResult, UserRole } from '@/types';
import { getNotifications, saveNotifications, getEmployees } from './database';
import { generateId, formatDateTime } from '@/utils/helpers';

export const notificationService = {
  async listNotifications(userId: string, page = 1, pageSize = 20): Promise<PagedResult<Notification>> {
    const notifications = getNotifications();
    const userNotifications = notifications
      .filter((n) => n.userId === userId)
      .sort((a, b) => {
        if (a.read !== b.read) {
          return a.read ? 1 : -1;
        }
        return dayjs(b.createdAt).valueOf() - dayjs(a.createdAt).valueOf();
      });

    const total = userNotifications.length;
    const start = (page - 1) * pageSize;
    const items = userNotifications.slice(start, start + pageSize);

    return { items, total, page, pageSize };
  },

  async createNotification(data: Omit<Notification, 'id' | 'read' | 'createdAt'>): Promise<Notification> {
    const notifications = getNotifications();
    const newNotification: Notification = {
      id: generateId(),
      read: false,
      createdAt: formatDateTime(new Date()),
      ...data,
    };
    notifications.unshift(newNotification);
    saveNotifications(notifications);
    return newNotification;
  },

  async markAsRead(id: string): Promise<void> {
    const notifications = getNotifications();
    const idx = notifications.findIndex((n) => n.id === id);
    if (idx >= 0) {
      notifications[idx].read = true;
      saveNotifications(notifications);
    }
  },

  async markAllAsRead(userId: string): Promise<void> {
    const notifications = getNotifications();
    notifications.forEach((n) => {
      if (n.userId === userId && !n.read) {
        n.read = true;
      }
    });
    saveNotifications(notifications);
  },

  async getUnreadCount(userId: string): Promise<number> {
    const notifications = getNotifications();
    return notifications.filter((n) => n.userId === userId && !n.read).length;
  },

  async notifyEmployeeCheckin(appointment: Appointment): Promise<void> {
    await this.createNotification({
      userId: appointment.employeeId,
      title: '访客已到达',
      content: `访客 ${appointment.visitorName} 已于 ${formatDateTime(new Date())} 到达 ${appointment.departmentName}，请前往接待。`,
      type: 'checkin',
      relatedId: appointment.id,
    });
  },

  async notifySecurityBlacklistAlert(workOrder: AlertWorkOrder): Promise<void> {
    const employees = getEmployees();
    const securityEmployees = employees.filter((e) => {
      const role = (e as unknown as { role?: UserRole }).role;
      return role === 'security';
    });

    const visitorName = workOrder.appointment?.visitorName || workOrder.blacklistItem?.visitorName || '未知访客';
    const riskLevel = workOrder.blacklistItem?.riskLevel || 'high';
    const reason = workOrder.blacklistItem?.reason || '黑名单人员';

    const riskLevelLabels: Record<string, string> = {
      low: '低风险',
      medium: '中风险',
      high: '高风险',
      critical: '极高风险',
    };

    for (const emp of securityEmployees) {
      await this.createNotification({
        userId: emp.id,
        title: '安全告警-黑名单人员',
        content: `访客 ${visitorName} 为${riskLevelLabels[riskLevel] || '高风险'}黑名单人员，拦截原因：${reason}，请立即处理。`,
        type: 'alert',
        relatedId: workOrder.id,
      });
    }
  },

  async notifyVisitorAppointmentExpired(appointment: Appointment): Promise<void> {
    const visitorUserId = `visitor_${appointment.visitorPhone}`;
    await this.createNotification({
      userId: visitorUserId,
      title: '预约已过期',
      content: `您预约的 ${appointment.appointmentDate} ${appointment.timeSlot} 拜访 ${appointment.employeeName} 的预约已过期，如需继续拜访请重新预约。`,
      type: 'appointment',
      relatedId: appointment.id,
    });
  },

  async notifyEmployeeNewAppointment(appointment: Appointment): Promise<void> {
    await this.createNotification({
      userId: appointment.employeeId,
      title: '新的访客预约',
      content: `您有新的访客预约：${appointment.visitorName}（${appointment.visitorCompany}）将于 ${appointment.appointmentDate} ${appointment.timeSlot} 拜访您，事由：${appointment.purpose}。`,
      type: 'appointment',
      relatedId: appointment.id,
    });
  },
};
