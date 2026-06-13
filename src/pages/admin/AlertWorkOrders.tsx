import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Shield,
  RefreshCw,
  UserCheck,
  Edit3,
  Clock,
  User,
  Building2,
  CalendarCheck,
  Filter,
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Label, Select, Option, Textarea } from '@/components/ui/Form';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { useSecurityStore } from '@/stores/securityStore';
import { cn } from '@/lib/utils';
import type { AlertWorkOrder, WorkOrderStatus } from '@/types';
import {
  getWorkOrderStatusLabel,
  getWorkOrderStatusBadgeClass,
  getRiskLevelLabel,
  getRiskLevelBadgeClass,
} from '@/utils/helpers';
import { employeesData } from '@/data/mockData';

const statusTabs: { value: WorkOrderStatus | 'all'; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待分派' },
  { value: 'assigned', label: '已分派' },
  { value: 'processing', label: '处理中' },
  { value: 'resolved', label: '已解决' },
  { value: 'closed', label: '已关闭' },
];

const badgeVariantMap: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'gray'> = {
  'badge-success': 'success',
  'badge-warning': 'warning',
  'badge-danger': 'danger',
  'badge-info': 'info',
  'badge-gray': 'gray',
};

export default function AlertWorkOrders() {
  const { alertWorkOrders, alertsTotal, fetchAlerts, assignOrder, updateOrderStatus, loading } = useSecurityStore();

  const [status, setStatus] = useState<WorkOrderStatus | 'all'>('all');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);

  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [assignOrderId, setAssignOrderId] = useState<string | null>(null);
  const [selectedAssignee, setSelectedAssignee] = useState('');

  const [updateModalOpen, setUpdateModalOpen] = useState(false);
  const [updateOrderId, setUpdateOrderId] = useState<string | null>(null);
  const [updateStatus, setUpdateStatus] = useState<WorkOrderStatus>('processing');
  const [resolution, setResolution] = useState('');

  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    fetchAlerts({
      status: status === 'all' ? undefined : status,
      page,
      pageSize,
    });
  }, [status, page, pageSize, fetchAlerts]);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 2500);
      return () => clearTimeout(t);
    }
  }, [toast]);

  const totalPages = useMemo(() => Math.ceil(alertsTotal / pageSize), [alertsTotal, pageSize]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: alertsTotal };
    statusTabs.forEach((t) => {
      if (t.value !== 'all') counts[t.value] = 0;
    });
    alertWorkOrders.forEach((o) => {
      counts[o.status] = (counts[o.status] || 0) + 1;
    });
    return counts;
  }, [alertWorkOrders, alertsTotal]);

  const securityEmployees = employeesData.filter((e) =>
    e.departmentName === '行政管理部' || e.position.includes('安保'),
  );

  const openAssignModal = (orderId: string) => {
    setAssignOrderId(orderId);
    setSelectedAssignee('');
    setAssignModalOpen(true);
  };

  const handleAssign = async () => {
    if (!assignOrderId || !selectedAssignee) return;
    setActionLoading(true);
    try {
      await assignOrder(assignOrderId, selectedAssignee);
      setToast({ type: 'success', message: '已成功分派' });
      setAssignModalOpen(false);
    } catch {
      setToast({ type: 'error', message: '分派失败' });
    } finally {
      setActionLoading(false);
    }
  };

  const openUpdateModal = (order: AlertWorkOrder) => {
    setUpdateOrderId(order.id);
    setUpdateStatus(order.status === 'resolved' || order.status === 'closed' ? 'resolved' : 'processing');
    setResolution(order.resolution || '');
    setUpdateModalOpen(true);
  };

  const handleUpdate = async () => {
    if (!updateOrderId) return;
    if ((updateStatus === 'resolved' || updateStatus === 'closed') && !resolution.trim()) {
      setToast({ type: 'error', message: '请填写处理结果' });
      return;
    }
    setActionLoading(true);
    try {
      await updateOrderStatus(updateOrderId, updateStatus, resolution.trim() || undefined);
      setToast({ type: 'success', message: '状态已更新' });
      setUpdateModalOpen(false);
    } catch {
      setToast({ type: 'error', message: '更新失败' });
    } finally {
      setActionLoading(false);
    }
  };

  const getRiskColor = (level?: string) => {
    if (level === 'critical' || level === 'high') return 'text-danger';
    if (level === 'medium') return 'text-warning';
    return 'text-gray-500';
  };

  return (
    <AdminLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-primary-700 dark:text-white">告警工单中心</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">处理黑名单命中告警，分派安保人员跟进</p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => fetchAlerts()}>
            <RefreshCw size={16} className="mr-1" /> 刷新
          </Button>
        </div>

        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-2 flex-wrap">
              <Filter size={16} className="text-gray-400 mr-2" />
              {statusTabs.map((tab) => (
                <button
                  key={tab.value}
                  onClick={() => { setStatus(tab.value); setPage(1); }}
                  className={cn(
                    'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                    status === tab.value
                      ? 'bg-primary-600 text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-primary-700',
                  )}
                >
                  {tab.label}
                  <Badge variant={status === tab.value ? 'info' : 'gray'} className="ml-2">
                    {statusCounts[tab.value] || 0}
                  </Badge>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {loading ? (
            <Card>
              <CardContent className="py-12 text-center text-gray-400">加载中...</CardContent>
            </Card>
          ) : alertWorkOrders.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center">
                <Shield size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-3" />
                <p className="text-gray-400 dark:text-gray-500">暂无告警工单</p>
              </CardContent>
            </Card>
          ) : (
            alertWorkOrders.map((order) => {
              const statusBadge = getWorkOrderStatusBadgeClass(order.status);
              const riskBadge = order.blacklistItem ? getRiskLevelBadgeClass(order.blacklistItem.riskLevel) : 'badge-gray';
              const riskColor = getRiskColor(order.blacklistItem?.riskLevel);
              return (
                <Card key={order.id} className="overflow-hidden">
                  <div className={cn(
                    'h-1',
                    order.blacklistItem?.riskLevel === 'critical' ? 'bg-danger' :
                    order.blacklistItem?.riskLevel === 'high' ? 'bg-red-400' :
                    order.blacklistItem?.riskLevel === 'medium' ? 'bg-warning' : 'bg-blue-400',
                  )} />
                  <CardContent className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex-1 min-w-0 space-y-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <div className="flex items-center gap-2">
                            <AlertTriangle size={18} className={riskColor} />
                            <span className="font-semibold text-primary-700 dark:text-white text-lg">
                              黑名单访客告警
                            </span>
                          </div>
                          <Badge variant={badgeVariantMap[riskBadge] || 'gray'}>
                            {order.blacklistItem ? getRiskLevelLabel(order.blacklistItem.riskLevel) : '未知风险'}
                          </Badge>
                          <Badge variant={badgeVariantMap[statusBadge] || 'gray'}>
                            {getWorkOrderStatusLabel(order.status)}
                          </Badge>
                        </div>

                        <p className="text-sm text-primary-800 dark:text-gray-300">{order.description}</p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                          <div className="flex items-center gap-2 text-sm">
                            <User size={14} className="text-gray-400" />
                            <span className="text-gray-500 dark:text-gray-400">访客：</span>
                            <span className="font-medium">{order.blacklistItem?.visitorName || '-'}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Building2 size={14} className="text-gray-400" />
                            <span className="text-gray-500 dark:text-gray-400">部门：</span>
                            <span className="font-medium">{order.appointment?.departmentName || '-'}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <CalendarCheck size={14} className="text-gray-400" />
                            <span className="text-gray-500 dark:text-gray-400">受访者：</span>
                            <span className="font-medium">{order.appointment?.employeeName || '-'}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <UserCheck size={14} className="text-gray-400" />
                            <span className="text-gray-500 dark:text-gray-400">处理人：</span>
                            <span className="font-medium">{order.assigneeName || '未分派'}</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-gray-400">
                          <div className="flex items-center gap-1">
                            <Clock size={12} />
                            创建时间：{order.createdAt}
                          </div>
                          {order.resolvedAt && (
                            <div className="flex items-center gap-1">
                              <UserCheck size={12} />
                              解决时间：{order.resolvedAt}
                            </div>
                          )}
                        </div>

                        {order.resolution && (
                          <div className="mt-2 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800/50">
                            <div className="text-xs text-green-700 dark:text-green-400 font-medium mb-1">处理结果</div>
                            <p className="text-sm text-green-800 dark:text-green-300">{order.resolution}</p>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2">
                        {order.status === 'pending' && (
                          <Button variant="primary" size="sm" onClick={() => openAssignModal(order.id)}>
                            <Shield size={14} className="mr-1" /> 分派安保
                          </Button>
                        )}
                        {(order.status === 'pending' || order.status === 'assigned' || order.status === 'processing') && (
                          <Button variant="secondary" size="sm" onClick={() => openUpdateModal(order)}>
                            <Edit3 size={14} className="mr-1" /> 更新状态
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        {alertsTotal > 0 && (
          <div className="pt-2">
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              totalItems={alertsTotal}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>

      <Modal
        open={assignModalOpen}
        onClose={() => !actionLoading && setAssignModalOpen(false)}
        title="分派安保人员"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAssignModalOpen(false)} disabled={actionLoading}>
              取消
            </Button>
            <Button variant="primary" onClick={handleAssign} disabled={actionLoading || !selectedAssignee}>
              <Shield size={14} className="mr-1" /> 确认分派
            </Button>
          </>
        }
      >
        <div className="space-y-2">
          <Label>选择处理人</Label>
          <Select value={selectedAssignee} onChange={(e) => setSelectedAssignee(e.target.value)}>
            <Option value="">请选择安保人员</Option>
            {securityEmployees.length === 0 ? (
              employeesData.slice(0, 5).map((e) => (
                <Option key={e.id} value={e.id}>{e.name} - {e.position}</Option>
              ))
            ) : (
              securityEmployees.map((e) => (
                <Option key={e.id} value={e.id}>{e.name} - {e.position}</Option>
              ))
            )}
          </Select>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            分派后将通知该安保人员前往处理。
          </p>
        </div>
      </Modal>

      <Modal
        open={updateModalOpen}
        onClose={() => !actionLoading && setUpdateModalOpen(false)}
        title="更新工单状态"
        footer={
          <>
            <Button variant="secondary" onClick={() => setUpdateModalOpen(false)} disabled={actionLoading}>
              取消
            </Button>
            <Button variant="primary" onClick={handleUpdate} disabled={actionLoading}>
              <Edit3 size={14} className="mr-1" /> 确认更新
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <Label>工单状态</Label>
            <Select value={updateStatus} onChange={(e) => setUpdateStatus(e.target.value as WorkOrderStatus)}>
              <Option value="processing">处理中</Option>
              <Option value="resolved">已解决</Option>
              <Option value="closed">已关闭</Option>
            </Select>
          </div>
          <div>
            <Label>处理结果</Label>
            <Textarea
              placeholder="请填写处理结果和说明..."
              value={resolution}
              onChange={(e) => setResolution(e.target.value)}
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              标记为已解决或已关闭时必须填写处理结果。
            </p>
          </div>
        </div>
      </Modal>

      {toast && (
        <div className="fixed top-20 right-6 z-50 animate-slide-up">
          <div className={cn(
            'px-4 py-3 rounded-lg shadow-lg text-white text-sm',
            toast.type === 'success' ? 'bg-green-600' : 'bg-red-600',
          )}>
            {toast.message}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
