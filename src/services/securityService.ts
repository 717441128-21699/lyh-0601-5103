import type {
  BlacklistItem,
  BlacklistItemDTO,
  BlacklistMatch,
  AlertWorkOrder,
  AlertWorkOrderDTO,
  WorkOrderStatus,
  BlacklistFilter,
  AlertFilter,
  PagedResult,
  RiskLevel,
} from '@/types';
import {
  getBlacklist,
  saveBlacklist,
  getAlertWorkOrders,
  saveAlertWorkOrders,
  getEmployees,
} from './database';
import { generateId, formatDateTime } from '@/utils/helpers';
import { notificationService } from './notificationService';

export const securityService = {
  async checkBlacklist(visitorName: string, idCard?: string, phone?: string): Promise<BlacklistMatch | null> {
    const blacklist = getBlacklist();

    for (const item of blacklist) {
      if (item.visitorName === visitorName) {
        return { item, matchField: 'name' };
      }
      if (idCard && item.idCard && item.idCard === idCard) {
        return { item, matchField: 'idCard' };
      }
      if (phone && item.phone && item.phone === phone) {
        return { item, matchField: 'phone' };
      }
    }

    return null;
  },

  async listBlacklist(filters: BlacklistFilter = {}): Promise<PagedResult<BlacklistItem>> {
    const { keyword, riskLevel, page = 1, pageSize = 20 } = filters;
    let blacklist = getBlacklist();

    if (keyword) {
      blacklist = blacklist.filter(
        (item) =>
          item.visitorName.includes(keyword) ||
          (item.idCard && item.idCard.includes(keyword)) ||
          (item.phone && item.phone.includes(keyword)),
      );
    }
    if (riskLevel) {
      blacklist = blacklist.filter((item) => item.riskLevel === riskLevel);
    }

    const total = blacklist.length;
    const start = (page - 1) * pageSize;
    const items = blacklist.slice(start, start + pageSize);

    return { items, total, page, pageSize };
  },

  async addToBlacklist(item: BlacklistItemDTO): Promise<BlacklistItem> {
    const blacklist = getBlacklist();
    const newItem: BlacklistItem = {
      id: generateId(),
      visitorName: item.visitorName,
      idCard: item.idCard,
      phone: item.phone,
      riskLevel: item.riskLevel,
      reason: item.reason,
      addedAt: formatDateTime(new Date()),
      addedBy: 'current_user',
    };
    blacklist.unshift(newItem);
    saveBlacklist(blacklist);
    return newItem;
  },

  async removeFromBlacklist(id: string): Promise<void> {
    const blacklist = getBlacklist();
    const filtered = blacklist.filter((item) => item.id !== id);
    saveBlacklist(filtered);
  },

  async createAlertWorkOrder(data: AlertWorkOrderDTO): Promise<AlertWorkOrder> {
    const alertWorkOrders = getAlertWorkOrders();
    const blacklist = getBlacklist();
    const blacklistItem = blacklist.find((b) => b.id === data.blacklistId);

    const newOrder: AlertWorkOrder = {
      id: generateId(),
      blacklistId: data.blacklistId,
      blacklistItem,
      appointmentId: data.appointmentId,
      status: 'pending' as WorkOrderStatus,
      description: data.description,
      createdAt: formatDateTime(new Date()),
    };
    alertWorkOrders.unshift(newOrder);
    saveAlertWorkOrders(alertWorkOrders);
    notificationService.notifySecurityBlacklistAlert(newOrder);
    return newOrder;
  },

  async listAlertWorkOrders(filters: AlertFilter = {}): Promise<PagedResult<AlertWorkOrder>> {
    const { status, page = 1, pageSize = 20 } = filters;
    let alertWorkOrders = getAlertWorkOrders();

    if (status) {
      alertWorkOrders = alertWorkOrders.filter((o) => o.status === status);
    }

    const total = alertWorkOrders.length;
    const start = (page - 1) * pageSize;
    const items = alertWorkOrders.slice(start, start + pageSize);

    return { items, total, page, pageSize };
  },

  async assignWorkOrder(id: string, assigneeId: string): Promise<void> {
    const employees = getEmployees();
    const assignee = employees.find((e) => e.id === assigneeId);
    if (!assignee) throw new Error('处理人不存在');

    const alertWorkOrders = getAlertWorkOrders();
    const idx = alertWorkOrders.findIndex((o) => o.id === id);
    if (idx >= 0) {
      alertWorkOrders[idx].assigneeId = assigneeId;
      alertWorkOrders[idx].assigneeName = assignee.name;
      alertWorkOrders[idx].status = 'assigned' as WorkOrderStatus;
      saveAlertWorkOrders(alertWorkOrders);
    }
  },

  async updateWorkOrderStatus(id: string, status: WorkOrderStatus, resolution?: string): Promise<void> {
    const alertWorkOrders = getAlertWorkOrders();
    const idx = alertWorkOrders.findIndex((o) => o.id === id);
    if (idx >= 0) {
      alertWorkOrders[idx].status = status;
      if (resolution !== undefined) {
        alertWorkOrders[idx].resolution = resolution;
      }
      if (status === 'resolved' || status === 'closed') {
        alertWorkOrders[idx].resolvedAt = formatDateTime(new Date());
      }
      saveAlertWorkOrders(alertWorkOrders);
    }
  },
};
