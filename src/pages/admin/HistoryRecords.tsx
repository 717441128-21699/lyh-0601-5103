import { useState, useEffect, useMemo } from 'react';
import dayjs from 'dayjs';
import {
  Search,
  RotateCcw,
  Download,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  FileText,
  Table as TableIcon,
  CheckCircle2,
  Building2,
  User,
  Users,
} from 'lucide-react';
import { historyService } from '@/services/historyService';
import { getDepartments, getEmployees } from '@/services/database';
import { getAppointmentStatusLabel, getAppointmentStatusBadgeClass, formatDate } from '@/utils/helpers';
import type { VisitorRecord, HistoryQuery, AppointmentStatus, Department, Employee } from '@/types';

export default function HistoryRecords() {
  const [visitorName, setVisitorName] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [status, setStatus] = useState<AppointmentStatus | ''>('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [records, setRecords] = useState<VisitorRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [departments, setDepartments] = useState<Department[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);

  const defaultFilters = useMemo(
    () => ({
      startDate: dayjs().subtract(30, 'day').format('YYYY-MM-DD'),
      endDate: formatDate(new Date()),
    }),
    [],
  );

  useEffect(() => {
    setDepartments(getDepartments());
    setEmployees(getEmployees());
    setStartDate(defaultFilters.startDate);
    setEndDate(defaultFilters.endDate);
  }, [defaultFilters]);

  useEffect(() => {
    if (departmentId) {
      setFilteredEmployees(employees.filter((e) => e.departmentId === departmentId));
    } else {
      setFilteredEmployees([]);
    }
  }, [departmentId, employees]);

  const fetchRecords = async (pageNum = page) => {
    setLoading(true);
    try {
      const query: HistoryQuery = {
        page: pageNum,
        pageSize,
      };
      if (visitorName.trim()) query.visitorName = visitorName.trim();
      if (departmentId) query.departmentId = departmentId;
      if (employeeId) query.employeeId = employeeId;
      if (status) query.status = status;
      if (startDate && endDate) {
        query.dateRange = { startDate, endDate };
      }
      const result = await historyService.searchRecords(query);
      setRecords(result.items);
      setTotal(result.total);
      setPage(pageNum);
      setSelectedIds(new Set());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords(1);
  }, [pageSize]);

  const handleSearch = () => fetchRecords(1);

  const handleReset = () => {
    setVisitorName('');
    setDepartmentId('');
    setEmployeeId('');
    setStatus('');
    setStartDate(defaultFilters.startDate);
    setEndDate(defaultFilters.endDate);
    setPage(1);
    setTimeout(() => fetchRecords(1), 0);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(records.map((r) => r.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelect = (id: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const buildQuery = (): HistoryQuery => {
    const query: HistoryQuery = {};
    if (visitorName.trim()) query.visitorName = visitorName.trim();
    if (departmentId) query.departmentId = departmentId;
    if (employeeId) query.employeeId = employeeId;
    if (status) query.status = status;
    if (startDate && endDate) {
      query.dateRange = { startDate, endDate };
    }
    return query;
  };

  const handleBatchExport = async (format: 'pdf' | 'excel') => {
    if (selectedIds.size === 0) return;
    const blob = await historyService.batchExport(Array.from(selectedIds), format);
    const ext = format === 'pdf' ? 'pdf' : 'xlsx';
    historyService.downloadBlob(blob, `visitor-records-selected-${dayjs().format('YYYYMMDD-HHmmss')}.${ext}`);
  };

  const handleExportAll = async (format: 'pdf' | 'excel') => {
    const query = buildQuery();
    const blob = await historyService.exportAll(query, format);
    const ext = format === 'pdf' ? 'pdf' : 'xlsx';
    historyService.downloadBlob(blob, `visitor-records-all-${dayjs().format('YYYYMMDD-HHmmss')}.${ext}`);
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const allSelected = records.length > 0 && selectedIds.size === records.length;
  const indeterminate = selectedIds.size > 0 && selectedIds.size < records.length;

  const statusOptions: { value: AppointmentStatus; label: string }[] = [
    { value: 'pending', label: '待确认' },
    { value: 'confirmed', label: '已确认' },
    { value: 'checked_in', label: '已签到' },
    { value: 'completed', label: '已完成' },
    { value: 'cancelled', label: '已取消' },
    { value: 'expired', label: '已过期' },
    { value: 'rejected', label: '已拒绝' },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-primary-700 dark:text-white">历史记录查询</h1>
      </div>

      <div className="card p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="label flex items-center gap-1">
              <User className="w-4 h-4" /> 访客姓名
            </label>
            <input
              type="text"
              className="input"
              placeholder="请输入访客姓名（模糊搜索）"
              value={visitorName}
              onChange={(e) => setVisitorName(e.target.value)}
            />
          </div>

          <div>
            <label className="label flex items-center gap-1">
              <Building2 className="w-4 h-4" /> 受访部门
            </label>
            <select
              className="input"
              value={departmentId}
              onChange={(e) => {
                setDepartmentId(e.target.value);
                setEmployeeId('');
              }}
            >
              <option value="">全部部门</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label flex items-center gap-1">
              <Users className="w-4 h-4" /> 受访员工
            </label>
            <select
              className="input"
              value={employeeId}
              onChange={(e) => {
                setEmployeeId(e.target.value);
                setTimeout(() => fetchRecords(1), 0);
              }}
              disabled={!departmentId}
            >
              <option value="">{departmentId ? '全部员工' : '请先选择部门'}</option>
              {filteredEmployees.map((e) => (
                <option key={e.id} value={e.id}>{e.name} - {e.position}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">预约状态</label>
            <select
              className="input"
              value={status}
              onChange={(e) => setStatus(e.target.value as AppointmentStatus | '')}
            >
              <option value="">全部状态</option>
              {statusOptions.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">开始日期</label>
            <input
              type="date"
              className="input"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div>
            <label className="label">结束日期</label>
            <input
              type="date"
              className="input"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="btn-primary gap-2" onClick={handleSearch}>
            <Search className="w-4 h-4" /> 查询
          </button>
          <button className="btn-secondary gap-2" onClick={handleReset}>
            <RotateCcw className="w-4 h-4" /> 重置
          </button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th className="w-12">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    ref={(el) => {
                      if (el) el.indeterminate = indeterminate;
                    }}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300"
                  />
                </th>
                <th>访客</th>
                <th>公司</th>
                <th>受访者</th>
                <th>部门</th>
                <th>日期</th>
                <th>时段</th>
                <th>状态</th>
                <th>签到时间</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={9} className="text-center py-8 text-gray-500">
                    加载中...
                  </td>
                </tr>
              )}
              {!loading && records.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-center py-8 text-gray-500">
                    暂无数据
                  </td>
                </tr>
              )}
              {!loading &&
                records.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedIds.has(r.id)}
                        onChange={(e) => handleSelect(r.id, e.target.checked)}
                        className="w-4 h-4 rounded border-gray-300"
                      />
                    </td>
                    <td>
                      <div className="font-medium">{r.visitorName}</div>
                      <div className="text-xs text-gray-500">{r.visitorPhone}</div>
                    </td>
                    <td>{r.visitorCompany}</td>
                    <td>{r.employeeName}</td>
                    <td>{r.departmentName}</td>
                    <td>{r.appointmentDate}</td>
                    <td>{r.timeSlot}</td>
                    <td>
                      <span className={`badge ${getAppointmentStatusBadgeClass(r.status)}`}>
                        {getAppointmentStatusLabel(r.status)}
                      </span>
                    </td>
                    <td className="text-gray-600">{r.checkinTime || '-'}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3 border-t border-gray-100 dark:border-primary-700 bg-gray-50 dark:bg-primary-800/50">
          <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-300">
            <span>
              共 <span className="font-semibold">{total}</span> 条
            </span>
            {selectedIds.size > 0 && (
              <span className="text-primary-600 dark:text-primary-300">
                已选择 <span className="font-semibold">{selectedIds.size}</span> 条
              </span>
            )}
            <select
              className="input w-24 py-1"
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
            >
              {[10, 20, 50, 100].map((n) => (
                <option key={n} value={n}>{n}条/页</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              className="btn-ghost p-2"
              onClick={() => fetchRecords(1)}
              disabled={page <= 1}
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
            <button
              className="btn-ghost p-2"
              onClick={() => fetchRecords(page - 1)}
              disabled={page <= 1}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm text-gray-600 dark:text-gray-300 px-2">
              第 <span className="font-semibold">{page}</span> / {totalPages} 页
            </span>
            <button
              className="btn-ghost p-2"
              onClick={() => fetchRecords(page + 1)}
              disabled={page >= totalPages}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              className="btn-ghost p-2"
              onClick={() => fetchRecords(totalPages)}
              disabled={page >= totalPages}
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-t border-gray-100 dark:border-primary-700">
          <span className="text-sm text-gray-600 dark:text-gray-300">批量操作：</span>
          <button
            className="btn-secondary gap-2 text-sm"
            onClick={() => handleBatchExport('pdf')}
            disabled={selectedIds.size === 0}
          >
            <FileText className="w-4 h-4" /> 导出选中PDF
          </button>
          <button
            className="btn-secondary gap-2 text-sm"
            onClick={() => handleBatchExport('excel')}
            disabled={selectedIds.size === 0}
          >
            <TableIcon className="w-4 h-4" /> 导出选中Excel
          </button>
          <div className="ml-auto flex items-center gap-3">
            <span className="text-sm text-gray-600 dark:text-gray-300">导出全部：</span>
            <button className="btn-secondary gap-2 text-sm" onClick={() => handleExportAll('pdf')}>
              <FileText className="w-4 h-4" /> PDF
            </button>
            <button className="btn-success gap-2 text-sm" onClick={() => handleExportAll('excel')}>
              <TableIcon className="w-4 h-4" /> Excel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
