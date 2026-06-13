import { useEffect, useState, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Search, Calendar, X, Eye, XCircle, UserCheck, Filter } from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Label, Select, Option } from '@/components/ui/Form';
import { Badge } from '@/components/ui/Badge';
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { Pagination } from '@/components/ui/Pagination';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { useAppointmentStore } from '@/stores/appointmentStore';
import { useCheckinStore } from '@/stores/checkinStore';
import type { Appointment, AppointmentStatus, Department, Employee } from '@/types';
import { getAppointmentStatusLabel, getAppointmentStatusBadgeClass, formatDate } from '@/utils/helpers';
import { getDepartments, getEmployees } from '@/services/database';
import dayjs from 'dayjs';

const statusOptions: { value: AppointmentStatus | ''; label: string }[] = [
  { value: '', label: '全部状态' },
  { value: 'pending', label: '待确认' },
  { value: 'confirmed', label: '已确认' },
  { value: 'checked_in', label: '已签到' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' },
  { value: 'expired', label: '已过期' },
  { value: 'rejected', label: '已拒绝' },
];

const badgeVariantMap: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'gray'> = {
  'badge-success': 'success',
  'badge-warning': 'warning',
  'badge-danger': 'danger',
  'badge-info': 'info',
  'badge-gray': 'gray',
};

export default function AppointmentList() {
  const { appointments, total, fetchAppointments, cancelAppointment, loading } = useAppointmentStore();
  const { manualCheckin } = useCheckinStore();

  const [date, setDate] = useState('');
  const [status, setStatus] = useState<AppointmentStatus | ''>('');
  const [departmentId, setDepartmentId] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [visitorName, setVisitorName] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);

  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
  const [checkinConfirmOpen, setCheckinConfirmOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    setDepartments(getDepartments());
    setEmployees(getEmployees());
  }, []);

  useEffect(() => {
    if (departmentId) {
      setFilteredEmployees(employees.filter((e) => e.departmentId === departmentId));
    } else {
      setFilteredEmployees([]);
    }
    setEmployeeId('');
  }, [departmentId, employees]);

  useEffect(() => {
    fetchAppointments({
      date: date || undefined,
      status: status || undefined,
      departmentId: departmentId || undefined,
      employeeId: employeeId || undefined,
      visitorName: visitorName || undefined,
      page,
      pageSize,
    });
  }, [date, status, departmentId, employeeId, visitorName, page, pageSize, fetchAppointments]);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 2500);
      return () => clearTimeout(t);
    }
  }, [toast]);

  const totalPages = useMemo(() => Math.ceil(total / pageSize), [total, pageSize]);

  const resetFilters = () => {
    setDate('');
    setStatus('');
    setDepartmentId('');
    setEmployeeId('');
    setVisitorName('');
    setPage(1);
  };

  const handleViewDetail = (appt: Appointment) => {
    setSelectedAppointment(appt);
    setDetailOpen(true);
  };

  const handleCancel = (appt: Appointment) => {
    setSelectedAppointment(appt);
    setCancelConfirmOpen(true);
  };

  const confirmCancel = async () => {
    if (!selectedAppointment) return;
    setActionLoading(true);
    try {
      await cancelAppointment(selectedAppointment.id);
      setToast({ type: 'success', message: '预约已取消' });
    } catch {
      setToast({ type: 'error', message: '取消失败' });
    } finally {
      setActionLoading(false);
      setCancelConfirmOpen(false);
      setSelectedAppointment(null);
    }
  };

  const handleCheckin = (appt: Appointment) => {
    setSelectedAppointment(appt);
    setCheckinConfirmOpen(true);
  };

  const confirmCheckin = async () => {
    if (!selectedAppointment) return;
    setActionLoading(true);
    try {
      const result = await manualCheckin(selectedAppointment.id);
      if (result.success) {
        setToast({ type: 'success', message: '签到成功' });
      } else {
        setToast({ type: 'error', message: result.message });
      }
    } catch {
      setToast({ type: 'error', message: '签到失败' });
    } finally {
      setActionLoading(false);
      setCheckinConfirmOpen(false);
      setSelectedAppointment(null);
    }
  };

  const hasActiveFilter = date || status || departmentId || employeeId || visitorName;

  return (
    <AdminLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-primary-700 dark:text-white">预约管理</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">查看和管理所有访客预约记录</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter size={18} /> 筛选条件
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div>
                <Label>预约日期</Label>
                <div className="relative">
                  <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <Input type="date" value={date} onChange={(e) => { setDate(e.target.value); setPage(1); }} className="pl-9" />
                </div>
              </div>
              <div>
                <Label>状态</Label>
                <Select value={status} onChange={(e) => { setStatus(e.target.value as AppointmentStatus | ''); setPage(1); }}>
                  {statusOptions.map((opt) => (
                    <Option key={opt.value} value={opt.value}>{opt.label}</Option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>部门</Label>
                <Select value={departmentId} onChange={(e) => { setDepartmentId(e.target.value); setPage(1); }}>
                  <Option value="">全部部门</Option>
                  {departments.map((d) => (
                    <Option key={d.id} value={d.id}>{d.name}</Option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>受访者</Label>
                <Select
                  value={employeeId}
                  onChange={(e) => { setEmployeeId(e.target.value); setPage(1); }}
                >
                  <Option value="">{departmentId ? '全部员工' : '请先选择部门'}</Option>
                  {(departmentId ? filteredEmployees : employees).map((e) => (
                    <Option key={e.id} value={e.id}>{e.name} - {e.position}</Option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>访客姓名</Label>
                <div className="relative">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <Input
                    placeholder="搜索访客姓名"
                    value={visitorName}
                    onChange={(e) => { setVisitorName(e.target.value); setPage(1); }}
                    className="pl-9"
                  />
                </div>
              </div>
            </div>
            {hasActiveFilter && (
              <div className="mt-4 flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={resetFilters} className="gap-1">
                  <X size={14} /> 清除筛选
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            <div className="w-full overflow-x-auto">
              <table className="table">
                <TableHeader>
                  <TableRow>
                    <TableHead>访客</TableHead>
                    <TableHead>受访者</TableHead>
                    <TableHead>部门</TableHead>
                    <TableHead>日期时段</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-gray-400">加载中...</TableCell>
                    </TableRow>
                  ) : appointments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-gray-400">暂无预约记录</TableCell>
                    </TableRow>
                  ) : (
                    appointments.map((appt) => {
                      const badgeClass = getAppointmentStatusBadgeClass(appt.status);
                      return (
                        <TableRow key={appt.id}>
                          <TableCell>
                            <div className="font-medium text-primary-700 dark:text-white">{appt.visitorName}</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">{appt.visitorPhone}</div>
                          </TableCell>
                          <TableCell>{appt.employeeName}</TableCell>
                          <TableCell>{appt.departmentName}</TableCell>
                          <TableCell>
                            <div>{appt.appointmentDate}</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">{appt.timeSlot}</div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={badgeVariantMap[badgeClass] || 'gray'}>
                              {getAppointmentStatusLabel(appt.status)}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button variant="ghost" size="sm" onClick={() => handleViewDetail(appt)} title="查看详情">
                                <Eye size={16} />
                              </Button>
                              {(appt.status === 'confirmed' || appt.status === 'pending') && (
                                <>
                                  <Button variant="ghost" size="sm" onClick={() => handleCheckin(appt)} title="手动签到">
                                    <UserCheck size={16} className="text-green-600" />
                                  </Button>
                                  <Button variant="ghost" size="sm" onClick={() => handleCancel(appt)} title="取消预约">
                                    <XCircle size={16} className="text-red-600" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </table>
            </div>
          </CardContent>
          <div className="px-6 py-4 border-t border-gray-100 dark:border-primary-700">
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              totalItems={total}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </div>
        </Card>
      </div>

      <Modal open={detailOpen} onClose={() => setDetailOpen(false)} title="预约详情">
        {selectedAppointment && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">访客姓名</div>
                <div className="font-medium text-primary-700 dark:text-white">{selectedAppointment.visitorName}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">联系电话</div>
                <div className="font-medium">{selectedAppointment.visitorPhone}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">访客公司</div>
                <div className="font-medium">{selectedAppointment.visitorCompany}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">身份证号</div>
                <div className="font-medium">{selectedAppointment.visitorIdCard || '-'}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">受访者</div>
                <div className="font-medium">{selectedAppointment.employeeName}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">所属部门</div>
                <div className="font-medium">{selectedAppointment.departmentName}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">预约日期</div>
                <div className="font-medium">{selectedAppointment.appointmentDate}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">预约时段</div>
                <div className="font-medium">{selectedAppointment.timeSlot}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">状态</div>
                <div>
                  <Badge variant={badgeVariantMap[getAppointmentStatusBadgeClass(selectedAppointment.status)] || 'gray'}>
                    {getAppointmentStatusLabel(selectedAppointment.status)}
                  </Badge>
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">签到时间</div>
                <div className="font-medium">{selectedAppointment.checkinTime || '-'}</div>
              </div>
              <div className="col-span-2">
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">来访事由</div>
                <div className="font-medium">{selectedAppointment.purpose}</div>
              </div>
              <div className="col-span-2">
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">预约编号</div>
                <div className="font-mono text-sm">{selectedAppointment.id}</div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={cancelConfirmOpen}
        title="取消预约"
        message={`确定要取消访客 "${selectedAppointment?.visitorName}" 的预约吗？此操作不可撤销。`}
        confirmText="确认取消"
        variant="danger"
        onConfirm={confirmCancel}
        onCancel={() => setCancelConfirmOpen(false)}
      />

      <ConfirmDialog
        open={checkinConfirmOpen}
        title="手动签到"
        message={`确定要为访客 "${selectedAppointment?.visitorName}" 执行手动签到吗？`}
        confirmText="确认签到"
        variant="primary"
        onConfirm={confirmCheckin}
        onCancel={() => setCheckinConfirmOpen(false)}
      />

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
