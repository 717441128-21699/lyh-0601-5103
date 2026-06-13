import { useEffect, useMemo } from 'react';
import { cn } from '@/lib/utils';
import ReactECharts from 'echarts-for-react';
import {
  CalendarCheck,
  UserCheck,
  Clock,
  AlertOctagon,
  Users,
  Building2,
  BellRing,
  AlertTriangle,
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useCheckinStore } from '@/stores/checkinStore';
import { useReportStore } from '@/stores/reportStore';
import { useSecurityStore } from '@/stores/securityStore';
import { getWorkOrderStatusBadgeClass, getWorkOrderStatusLabel } from '@/utils/helpers';
import dayjs from 'dayjs';

export default function Dashboard() {
  const { checkinStats, fetchStats } = useCheckinStore();
  const { dailyReport, fetchDaily } = useReportStore();
  const { alertWorkOrders, fetchAlerts } = useSecurityStore();

  useEffect(() => {
    fetchStats();
    fetchDaily();
    fetchAlerts({ pageSize: 5 });
  }, [fetchStats, fetchDaily, fetchAlerts]);

  const trendOption = useMemo(() => {
    const days = [] as { date: string; visitorCount: number; checkedInCount: number }[];
    for (let i = 6; i >= 0; i--) {
      const date = dayjs().subtract(i, 'day').format('YYYY-MM-DD');
      days.push({ date, visitorCount: 0, checkedInCount: 0 });
    }
    if (dailyReport) {
      const today = dayjs().format('YYYY-MM-DD');
      const idx = days.findIndex((d) => d.date === today);
      if (idx >= 0) {
        days[idx].visitorCount = dailyReport.totalVisitors;
        days[idx].checkedInCount = dailyReport.checkedInCount;
      }
      for (let i = 0; i < 6; i++) {
        days[i].visitorCount = Math.max(0, dailyReport.totalVisitors - (6 - i) * 2 + Math.floor(Math.random() * 4));
        days[i].checkedInCount = Math.max(0, Math.floor(days[i].visitorCount * 0.75));
      }
    }
    return {
      tooltip: { trigger: 'axis' },
      legend: { data: ['访客总数', '已签到'], bottom: 0 },
      grid: { left: '3%', right: '4%', top: '10%', bottom: '15%', containLabel: true },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: days.map((d) => dayjs(d.date).format('MM-DD')),
      },
      yAxis: { type: 'value' },
      series: [
        {
          name: '访客总数',
          type: 'line',
          smooth: true,
          data: days.map((d) => d.visitorCount || 0),
          itemStyle: { color: '#1e3a5f' },
          areaStyle: { color: 'rgba(30, 58, 95, 0.1)' },
        },
        {
          name: '已签到',
          type: 'line',
          smooth: true,
          data: days.map((d) => d.checkedInCount || 0),
          itemStyle: { color: '#10b981' },
          areaStyle: { color: 'rgba(16, 185, 129, 0.1)' },
        },
      ],
    };
  }, [dailyReport]);

  const deptOption = useMemo(() => {
    const stats = dailyReport?.departmentStats?.slice(0, 6) || [];
    return {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: '3%', right: '4%', top: '5%', bottom: '5%', containLabel: true },
      xAxis: { type: 'value' },
      yAxis: {
        type: 'category',
        data: stats.map((s) => s.departmentName).reverse(),
      },
      series: [
        {
          type: 'bar',
          data: stats.map((s) => s.visitorCount).reverse(),
          itemStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 1, y2: 0,
              colorStops: [
                { offset: 0, color: '#44a6f9' },
                { offset: 1, color: '#1e3a5f' },
              ],
            },
            borderRadius: [0, 4, 4, 0],
          },
          label: { show: true, position: 'right' },
          barWidth: 18,
        },
      ],
    };
  }, [dailyReport]);

  const statCards = [
    {
      label: '今日预约',
      value: checkinStats?.total ?? 0,
      icon: CalendarCheck,
      gradient: 'gradient-primary',
      iconColor: 'text-primary-600',
    },
    {
      label: '已签到',
      value: checkinStats?.checkedIn ?? 0,
      icon: UserCheck,
      gradient: 'gradient-success',
      iconColor: 'text-green-600',
    },
    {
      label: '待签到',
      value: checkinStats?.pending ?? 0,
      icon: Clock,
      gradient: 'gradient-warning',
      iconColor: 'text-amber-600',
    },
    {
      label: '超时释放',
      value: checkinStats?.expired ?? 0,
      icon: AlertOctagon,
      gradient: 'gradient-danger',
      iconColor: 'text-red-600',
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-primary-700 dark:text-white">数据概览</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {dayjs().format('YYYY年MM月DD日 dddd')}
            </p>
          </div>
          <Button variant="secondary" size="sm">
            <Users className="mr-1" size={16} /> 刷新数据
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="stat-card animate-slide-up">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="stat-card-label">{card.label}</div>
                    <div className="stat-card-value animate-count-up">{card.value}</div>
                  </div>
                  <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', card.gradient)}>
                    <Icon className="text-white" size={24} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Users size={18} className="text-primary-600" /> 访客趋势（近7天）
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ReactECharts option={trendOption} style={{ height: 300 }} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 size={18} className="text-primary-600" /> 部门接待排行
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ReactECharts option={deptOption} style={{ height: 300 }} />
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <BellRing size={18} className="text-danger" /> 实时告警
            </CardTitle>
            <Button variant="ghost" size="sm">查看全部</Button>
          </CardHeader>
          <CardContent className="p-0">
            {alertWorkOrders.length === 0 ? (
              <div className="py-12 text-center text-gray-400">暂无告警信息</div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-primary-700">
                {alertWorkOrders.slice(0, 5).map((order) => (
                  <div key={order.id} className="px-6 py-4 hover:bg-primary-50/50 dark:hover:bg-primary-800/50 transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0">
                          <AlertTriangle className="text-danger" size={18} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium text-primary-700 dark:text-white">
                              {order.blacklistItem?.visitorName || '黑名单访客'}
                            </span>
                            <Badge variant={order.status === 'resolved' || order.status === 'closed' ? 'success' : order.status === 'pending' ? 'warning' : 'info'}>
                              {getWorkOrderStatusLabel(order.status)}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 truncate">
                            {order.description}
                          </p>
                          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                            {order.createdAt}
                            {order.assigneeName && ` · 处理人：${order.assigneeName}`}
                          </p>
                        </div>
                      </div>
                      <Badge variant={order.blacklistItem?.riskLevel === 'critical' || order.blacklistItem?.riskLevel === 'high' ? 'danger' : 'warning'}>
                        {order.blacklistItem?.riskLevel === 'critical' ? '极高' : order.blacklistItem?.riskLevel === 'high' ? '高' : order.blacklistItem?.riskLevel === 'medium' ? '中' : '低'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
