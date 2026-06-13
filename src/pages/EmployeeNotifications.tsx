import { useState, useEffect, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { UserCheck, CalendarPlus, AlertTriangle, Bell, Filter, CheckCheck } from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Label, Select, Option } from '@/components/ui/Form';
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { Pagination } from '@/components/ui/Pagination';
import { Badge } from '@/components/ui/Badge';
import { getNotifications, saveNotifications } from '@/services/database';
import type { Notification } from '@/types';

type NotificationType = Notification['type'] | 'all';

const typeOptions: { value: NotificationType; label: string }[] = [
  { value: 'all', label: '全部类型' },
  { value: 'checkin', label: '签到通知' },
  { value: 'appointment', label: '预约通知' },
  { value: 'alert', label: '告警通知' },
  { value: 'system', label: '系统通知' },
];

const getTypeIcon = (type: Notification['type']) => {
  switch (type) {
    case 'checkin':
      return <UserCheck className="w-5 h-5 text-green-500" />;
    case 'appointment':
      return <CalendarPlus className="w-5 h-5 text-blue-500" />;
    case 'alert':
      return <AlertTriangle className="w-5 h-5 text-red-500" />;
    case 'system':
      return <Bell className="w-5 h-5 text-gray-500" />;
    default:
      return <Bell className="w-5 h-5 text-gray-500" />;
  }
};

const getTypeBadgeVariant = (type: Notification['type']): 'success' | 'info' | 'danger' | 'gray' => {
  switch (type) {
    case 'checkin':
      return 'success';
    case 'appointment':
      return 'info';
    case 'alert':
      return 'danger';
    case 'system':
      return 'gray';
    default:
      return 'gray';
  }
};

const getTypeLabel = (type: Notification['type']): string => {
  switch (type) {
    case 'checkin':
      return '签到';
    case 'appointment':
      return '预约';
    case 'alert':
      return '告警';
    case 'system':
      return '系统';
    default:
      return '系统';
  }
};

export default function EmployeeNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [typeFilter, setTypeFilter] = useState<NotificationType>('all');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = () => {
    const data = getNotifications().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    setNotifications(data);
  };

  const filteredNotifications = useMemo(() => {
    if (typeFilter === 'all') return notifications;
    return notifications.filter((n) => n.type === typeFilter);
  }, [notifications, typeFilter]);

  const unreadCount = useMemo(() => {
    return filteredNotifications.filter((n) => !n.read).length;
  }, [filteredNotifications]);

  const totalPages = useMemo(() => Math.ceil(filteredNotifications.length / pageSize), [filteredNotifications.length, pageSize]);
  const total = filteredNotifications.length;

  const pagedNotifications = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredNotifications.slice(start, start + pageSize);
  }, [filteredNotifications, page, pageSize]);

  const handleMarkAsRead = (id: string) => {
    const all = getNotifications();
    const idx = all.findIndex((n) => n.id === id);
    if (idx >= 0) {
      all[idx].read = true;
      saveNotifications(all);
      loadNotifications();
    }
  };

  const handleMarkAllRead = () => {
    const all = getNotifications().map((n) => ({ ...n, read: true }));
    saveNotifications(all);
    loadNotifications();
  };

  const handleTypeFilterChange = (value: NotificationType) => {
    setTypeFilter(value);
    setPage(1);
  };

  return (
    <AdminLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-primary-700 dark:text-white">通知中心</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">查看和管理所有通知消息</p>
          </div>
          <div className="flex items-center gap-3">
            {unreadCount > 0 && (
              <Badge variant="danger">
                {unreadCount} 条未读
              </Badge>
            )}
            {unreadCount > 0 && (
              <Button variant="secondary" size="sm" onClick={handleMarkAllRead} className="gap-2">
                <CheckCheck size={16} />
                全部已读
              </Button>
            )}
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter size={18} /> 筛选条件
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <Label>通知类型</Label>
                <Select
                  value={typeFilter}
                  onChange={(e) => handleTypeFilterChange(e.target.value as NotificationType)}
                >
                  {typeOptions.map((opt) => (
                    <Option key={opt.value} value={opt.value}>{opt.label}</Option>
                  ))}
                </Select>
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
                    <TableHead className="w-12"></TableHead>
                    <TableHead>类型</TableHead>
                    <TableHead>标题</TableHead>
                    <TableHead>内容</TableHead>
                    <TableHead>时间</TableHead>
                    <TableHead className="w-20">状态</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pagedNotifications.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-gray-400">暂无通知</TableCell>
                    </TableRow>
                  ) : (
                    pagedNotifications.map((notification) => (
                      <TableRow
                        key={notification.id}
                        className={cn(
                          'cursor-pointer transition-colors',
                          !notification.read && 'bg-blue-50/50 dark:bg-blue-900/10'
                        )}
                        onClick={() => handleMarkAsRead(notification.id)}
                      >
                        <TableCell>
                          <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-primary-700/50 flex items-center justify-center">
                            {getTypeIcon(notification.type)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getTypeBadgeVariant(notification.type)}>
                            {getTypeLabel(notification.type)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className={cn(
                            'font-medium',
                            !notification.read ? 'text-primary-700 dark:text-white' : 'text-gray-700 dark:text-gray-200'
                          )}>
                            {notification.title}
                          </span>
                        </TableCell>
                        <TableCell className="text-gray-600 dark:text-gray-300">
                          {notification.content}
                        </TableCell>
                        <TableCell className="text-gray-500 dark:text-gray-400 text-sm">
                          {notification.createdAt}
                        </TableCell>
                        <TableCell>
                          {!notification.read ? (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400">
                              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                              未读
                            </span>
                          ) : (
                            <span className="text-xs text-gray-500 dark:text-gray-400">已读</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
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
    </AdminLayout>
  );
}
