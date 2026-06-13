import { useEffect, useMemo, useState } from 'react';
import { Search, Plus, Trash2, ShieldAlert, UserMinus, Filter } from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Label, Select, Option, Textarea } from '@/components/ui/Form';
import { Badge } from '@/components/ui/Badge';
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { Pagination } from '@/components/ui/Pagination';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { useSecurityStore } from '@/stores/securityStore';
import { cn } from '@/lib/utils';
import type { RiskLevel, BlacklistItemDTO } from '@/types';
import { getRiskLevelLabel, getRiskLevelBadgeClass, maskIdCard, maskPhone } from '@/utils/helpers';

const riskLevelOptions: { value: RiskLevel | ''; label: string }[] = [
  { value: '', label: '全部等级' },
  { value: 'low', label: '低风险' },
  { value: 'medium', label: '中风险' },
  { value: 'high', label: '高风险' },
  { value: 'critical', label: '极高风险' },
];

const addRiskLevelOptions: { value: RiskLevel; label: string }[] = [
  { value: 'low', label: '低风险' },
  { value: 'medium', label: '中风险' },
  { value: 'high', label: '高风险' },
  { value: 'critical', label: '极高风险' },
];

const badgeVariantMap: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'gray'> = {
  'badge-success': 'success',
  'badge-warning': 'warning',
  'badge-danger': 'danger',
  'badge-info': 'info',
  'badge-gray': 'gray',
};

const defaultForm: BlacklistItemDTO = {
  visitorName: '',
  idCard: '',
  phone: '',
  riskLevel: 'medium',
  reason: '',
};

export default function BlacklistPage() {
  const { blacklist, blacklistTotal, fetchBlacklist, addBlacklist, removeBlacklist, loading } = useSecurityStore();

  const [keyword, setKeyword] = useState('');
  const [riskLevel, setRiskLevel] = useState<RiskLevel | ''>('');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [form, setForm] = useState<BlacklistItemDTO>(defaultForm);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof BlacklistItemDTO, string>>>({});

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteName, setDeleteName] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    fetchBlacklist({
      keyword: keyword || undefined,
      riskLevel: riskLevel || undefined,
      page,
      pageSize,
    });
  }, [keyword, riskLevel, page, pageSize, fetchBlacklist]);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 2500);
      return () => clearTimeout(t);
    }
  }, [toast]);

  const totalPages = useMemo(() => Math.ceil(blacklistTotal / pageSize), [blacklistTotal, pageSize]);

  const openAddModal = () => {
    setForm(defaultForm);
    setFormErrors({});
    setAddModalOpen(true);
  };

  const validateForm = (): boolean => {
    const errors: Partial<Record<keyof BlacklistItemDTO, string>> = {};
    if (!form.visitorName.trim()) errors.visitorName = '请输入姓名';
    if (!form.idCard?.trim() && !form.phone?.trim()) {
      errors.idCard = '身份证和手机号至少填写一项';
    }
    if (!form.reason.trim()) errors.reason = '请输入加入原因';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    setActionLoading(true);
    try {
      await addBlacklist(form);
      setToast({ type: 'success', message: '已添加到黑名单' });
      setAddModalOpen(false);
      setForm(defaultForm);
    } catch {
      setToast({ type: 'error', message: '添加失败' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = (id: string, name: string) => {
    setDeleteId(id);
    setDeleteName(name);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    setActionLoading(true);
    try {
      await removeBlacklist(deleteId);
      setToast({ type: 'success', message: '已从黑名单移除' });
    } catch {
      setToast({ type: 'error', message: '删除失败' });
    } finally {
      setActionLoading(false);
      setDeleteId(null);
      setDeleteName('');
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-primary-700 dark:text-white">黑名单管理</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">管理受限访客名单，防止风险人员进入</p>
          </div>
          <Button variant="primary" onClick={openAddModal}>
            <Plus size={16} className="mr-1" /> 新增黑名单
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter size={18} /> 筛选条件
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <Label>搜索</Label>
                <div className="relative">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <Input
                    placeholder="姓名/身份证/手机号"
                    value={keyword}
                    onChange={(e) => { setKeyword(e.target.value); setPage(1); }}
                    className="pl-9"
                  />
                </div>
              </div>
              <div>
                <Label>风险等级</Label>
                <Select value={riskLevel} onChange={(e) => { setRiskLevel(e.target.value as RiskLevel | ''); setPage(1); }}>
                  {riskLevelOptions.map((opt) => (
                    <Option key={opt.value} value={opt.value}>{opt.label}</Option>
                  ))}
                </Select>
              </div>
              <div className="flex items-end">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-50 dark:bg-primary-700/50 text-sm">
                  <ShieldAlert size={16} className="text-danger" />
                  <span className="text-gray-600 dark:text-gray-300">共</span>
                  <span className="text-lg font-bold text-primary-700 dark:text-white">{blacklistTotal}</span>
                  <span className="text-gray-600 dark:text-gray-300">条记录</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            <div className="w-full overflow-x-auto">
              <table className="table">
                <TableHeader>
                  <TableRow>
                    <TableHead>姓名</TableHead>
                    <TableHead>身份证号</TableHead>
                    <TableHead>手机号</TableHead>
                    <TableHead>风险等级</TableHead>
                    <TableHead>加入原因</TableHead>
                    <TableHead>加入时间</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-400">加载中...</TableCell>
                    </TableRow>
                  ) : blacklist.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-400">暂无黑名单记录</TableCell>
                    </TableRow>
                  ) : (
                    blacklist.map((item) => {
                      const badgeClass = getRiskLevelBadgeClass(item.riskLevel);
                      return (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium text-primary-700 dark:text-white">{item.visitorName}</TableCell>
                          <TableCell className="font-mono text-sm">{maskIdCard(item.idCard)}</TableCell>
                          <TableCell>{maskPhone(item.phone)}</TableCell>
                          <TableCell>
                            <Badge variant={badgeVariantMap[badgeClass] || 'gray'}>
                              {getRiskLevelLabel(item.riskLevel)}
                            </Badge>
                          </TableCell>
                          <TableCell className="max-w-xs truncate" title={item.reason}>{item.reason}</TableCell>
                          <TableCell className="text-gray-500 dark:text-gray-400 text-sm">{item.addedAt}</TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(item.id, item.visitorName)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 size={16} className="mr-1" /> 删除
                            </Button>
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
              totalItems={blacklistTotal}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </div>
        </Card>
      </div>

      <Modal
        open={addModalOpen}
        onClose={() => !actionLoading && setAddModalOpen(false)}
        title="新增黑名单"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddModalOpen(false)} disabled={actionLoading}>
              取消
            </Button>
            <Button variant="primary" onClick={handleSubmit} disabled={actionLoading}>
              <UserMinus size={16} className="mr-1" /> 加入黑名单
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <Label>姓名 <span className="text-danger">*</span></Label>
            <Input
              placeholder="请输入访客姓名"
              value={form.visitorName}
              onChange={(e) => setForm({ ...form, visitorName: e.target.value })}
              className={cn(formErrors.visitorName && 'border-danger')}
            />
            {formErrors.visitorName && <p className="text-xs text-danger mt-1">{formErrors.visitorName}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>身份证号</Label>
              <Input
                placeholder="请输入身份证号"
                value={form.idCard || ''}
                onChange={(e) => setForm({ ...form, idCard: e.target.value })}
                className={cn(formErrors.idCard && 'border-danger')}
              />
            </div>
            <div>
              <Label>手机号</Label>
              <Input
                placeholder="请输入手机号"
                value={form.phone || ''}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
          </div>
          {formErrors.idCard && <p className="text-xs text-danger -mt-2">{formErrors.idCard}</p>}
          <div>
            <Label>风险等级 <span className="text-danger">*</span></Label>
            <Select
              value={form.riskLevel}
              onChange={(e) => setForm({ ...form, riskLevel: e.target.value as RiskLevel })}
            >
              {addRiskLevelOptions.map((opt) => (
                <Option key={opt.value} value={opt.value}>{opt.label}</Option>
              ))}
            </Select>
          </div>
          <div>
            <Label>加入原因 <span className="text-danger">*</span></Label>
            <Textarea
              placeholder="请说明加入黑名单的原因"
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              className={cn(formErrors.reason && 'border-danger')}
            />
            {formErrors.reason && <p className="text-xs text-danger mt-1">{formErrors.reason}</p>}
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        title="删除确认"
        message={`确定要将 "${deleteName}" 从黑名单中移除吗？`}
        confirmText="确认删除"
        variant="danger"
        onConfirm={confirmDelete}
        onCancel={() => { setDeleteId(null); setDeleteName(''); }}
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
