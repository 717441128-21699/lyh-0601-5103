import { useState, useEffect, useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import dayjs from 'dayjs';
import {
  Users,
  CheckCircle,
  Clock,
  XCircle,
  Timer,
  AlertTriangle,
  Download,
  FileText,
  Table as TableIcon,
  Calendar,
} from 'lucide-react';
import { useReportStore } from '@/stores/reportStore';
import { formatDate } from '@/utils/helpers';
import type { DailyReport } from '@/types';

export default function DailyReport() {
  const { dailyReport, loading, fetchDaily, exportDailyPDF, exportDailyExcel } = useReportStore();
  const [selectedDate, setSelectedDate] = useState(formatDate(new Date()));

  useEffect(() => {
    fetchDaily(selectedDate);
  }, [selectedDate, fetchDaily]);

  const trendOption = useMemo(() => {
    if (!dailyReport) return {};
    const times = dailyReport.trendData.map((t) => t.date.split(' ')[1]);
    return {
      tooltip: { trigger: 'axis' },
      legend: { data: ['访客总数', '已签到'], bottom: 0 },
      grid: { left: 40, right: 20, top: 30, bottom: 40 },
      xAxis: { type: 'category', data: times, boundaryGap: false },
      yAxis: { type: 'value', minInterval: 1 },
      series: [
        {
          name: '访客总数',
          type: 'line',
          smooth: true,
          data: dailyReport.trendData.map((t) => t.visitorCount),
          itemStyle: { color: '#3b82f6' },
          areaStyle: { color: 'rgba(59, 130, 246, 0.1)' },
        },
        {
          name: '已签到',
          type: 'line',
          smooth: true,
          data: dailyReport.trendData.map((t) => t.checkedInCount),
          itemStyle: { color: '#22c55e' },
          areaStyle: { color: 'rgba(34, 197, 94, 0.1)' },
        },
      ],
    };
  }, [dailyReport]);

  const departmentOption = useMemo(() => {
    if (!dailyReport) return {};
    return {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: 40, right: 20, top: 30, bottom: 30 },
      xAxis: { type: 'category', data: dailyReport.departmentStats.map((d) => d.departmentName), axisLabel: { interval: 0, rotate: 20 } },
      yAxis: { type: 'value', minInterval: 1 },
      series: [
        {
          type: 'bar',
          data: dailyReport.departmentStats.map((d) => d.visitorCount),
          itemStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: '#3b82f6' },
                { offset: 1, color: '#93c5fd' },
              ],
            },
            borderRadius: [6, 6, 0, 0],
          },
          barWidth: 40,
          label: { show: true, position: 'top' },
        },
      ],
    };
  }, [dailyReport]);

  const peakHourOption = useMemo(() => {
    if (!dailyReport) return {};
    const hours = dailyReport.peakHours.map((p) => p.hour);
    const data = dailyReport.peakHours.map((p) => p.visitorCount);
    const max = Math.max(...data, 1);
    return {
      tooltip: { position: 'top' },
      grid: { left: 40, right: 20, top: 10, bottom: 30 },
      xAxis: { type: 'category', data: hours, axisLabel: { interval: 0 } },
      yAxis: { type: 'value', minInterval: 1, show: false },
      series: [
        {
          type: 'bar',
          data: data.map((v) => ({
            value: v,
            itemStyle: {
              color: `hsl(${30 + (1 - v / max) * 180}, 80%, 55%)`,
              borderRadius: [4, 4, 0, 0],
            },
          })),
          barWidth: 28,
          label: { show: true, position: 'top', fontSize: 11 },
        },
      ],
    };
  }, [dailyReport]);

  const handleExportPDF = async () => {
    if (dailyReport) await exportDailyPDF(dailyReport);
  };

  const handleExportExcel = async () => {
    if (dailyReport) await exportDailyExcel(dailyReport);
  };

  const statCards = dailyReport
    ? [
        { label: '访客总数', value: dailyReport.totalVisitors, icon: Users, color: 'bg-blue-500', gradient: 'gradient-primary' },
        { label: '已签到', value: dailyReport.checkedInCount, icon: CheckCircle, color: 'bg-green-500', gradient: 'gradient-success' },
        { label: '超时数', value: dailyReport.expiredCount, icon: Clock, color: 'bg-amber-500', gradient: 'gradient-warning' },
        { label: '取消数', value: dailyReport.cancelledCount, icon: XCircle, color: 'bg-gray-500', gradient: '' },
        { label: '平均等待', value: `${dailyReport.avgWaitMinutes}分钟`, icon: Timer, color: 'bg-purple-500', gradient: '' },
        { label: '安全告警', value: dailyReport.alertCount, icon: AlertTriangle, color: 'bg-red-500', gradient: 'gradient-danger' },
      ]
    : [];

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-primary-700 dark:text-white">日报看板</h1>
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-gray-400" />
            <input
              type="date"
              className="input w-44"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            className="btn-secondary gap-2"
            onClick={handleExportPDF}
            disabled={loading || !dailyReport}
          >
            <FileText className="w-4 h-4" />
            导出PDF
          </button>
          <button
            className="btn-success gap-2"
            onClick={handleExportExcel}
            disabled={loading || !dailyReport}
          >
            <TableIcon className="w-4 h-4" />
            导出Excel
          </button>
        </div>
      </div>

      {loading && <div className="text-center py-12 text-gray-500">加载中...</div>}

      {!loading && dailyReport && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {statCards.map(({ label, value, icon: Icon, gradient }) => (
              <div key={label} className="stat-card">
                <div className={`w-10 h-10 rounded-lg ${gradient} flex items-center justify-center mb-3`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="stat-card-label">{label}</div>
                <div className="stat-card-value">{value}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-5">
              <h3 className="text-lg font-semibold mb-4">时段访客趋势</h3>
              <ReactECharts option={trendOption} style={{ height: 320 }} />
            </div>
            <div className="card p-5">
              <h3 className="text-lg font-semibold mb-4">部门接待统计</h3>
              <ReactECharts option={departmentOption} style={{ height: 320 }} />
            </div>
          </div>

          <div className="card p-5">
            <h3 className="text-lg font-semibold mb-4">高峰时段分布</h3>
            <ReactECharts option={peakHourOption} style={{ height: 240 }} />
          </div>

          <div className="text-right text-sm text-gray-500">
            报告生成时间：{dailyReport.generatedAt}
          </div>
        </>
      )}
    </div>
  );
}
