import { useState, useEffect, useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import dayjs from 'dayjs';
import {
  Users,
  CalendarDays,
  Repeat,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Minus,
  FileText,
  Table as TableIcon,
} from 'lucide-react';
import { useReportStore } from '@/stores/reportStore';
import type { MonthlyReport } from '@/types';
import { reportService } from '@/services/reportService';
import { downloadBlob } from '@/utils/helpers';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export default function MonthlyReportPage() {
  const { monthlyReport, loading, fetchMonthly } = useReportStore();
  const now = dayjs();
  const [year, setYear] = useState(now.year());
  const [month, setMonth] = useState(now.month() + 1);
  const [compareData, setCompareData] = useState<{
    totalVisitors: number;
    avgDailyVisitors: number;
    alertCount: number;
    checkedInCount: number;
  } | null>(null);

  useEffect(() => {
    fetchMonthly(year, month);
    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;
    reportService.fetchMonthly(prevYear, prevMonth).then((r) => {
      setCompareData({
        totalVisitors: r.totalVisitors,
        avgDailyVisitors: r.avgDailyVisitors,
        alertCount: r.alertCount,
        checkedInCount: r.checkedInCount,
      });
    });
  }, [year, month, fetchMonthly]);

  const trendOption = useMemo(() => {
    if (!monthlyReport) return {};
    const dates = monthlyReport.dailyTrend.map((t) => t.date.slice(5));
    return {
      tooltip: { trigger: 'axis' },
      legend: { data: ['访客总数', '已签到'], bottom: 0 },
      grid: { left: 40, right: 20, top: 30, bottom: 40 },
      xAxis: { type: 'category', data: dates, boundaryGap: false },
      yAxis: { type: 'value', minInterval: 1 },
      dataZoom: [{ type: 'inside', start: 0, end: 100 }],
      series: [
        {
          name: '访客总数',
          type: 'line',
          smooth: true,
          data: monthlyReport.dailyTrend.map((t) => t.visitorCount),
          itemStyle: { color: '#3b82f6' },
          areaStyle: { color: 'rgba(59, 130, 246, 0.15)' },
        },
        {
          name: '已签到',
          type: 'line',
          smooth: true,
          data: monthlyReport.dailyTrend.map((t) => t.checkedInCount),
          itemStyle: { color: '#22c55e' },
          areaStyle: { color: 'rgba(34, 197, 94, 0.15)' },
        },
      ],
    };
  }, [monthlyReport]);

  const departmentOption = useMemo(() => {
    if (!monthlyReport) return {};
    return {
      tooltip: { trigger: 'item' },
      legend: { orient: 'vertical', right: 10, top: 'center' },
      series: [
        {
          type: 'pie',
          radius: ['45%', '70%'],
          center: ['40%', '50%'],
          avoidLabelOverlap: false,
          itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
          label: { show: false },
          emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold' } },
          data: monthlyReport.departmentStats.map((d) => ({
            name: d.departmentName,
            value: d.visitorCount,
          })),
        },
      ],
    };
  }, [monthlyReport]);

  const peakHourOption = useMemo(() => {
    if (!monthlyReport) return {};
    const hours = monthlyReport.peakHours.map((p) => p.hour);
    const data = monthlyReport.peakHours.map((p) => p.visitorCount);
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
  }, [monthlyReport]);

  const calcChange = (current: number, prev: number) => {
    if (prev === 0) return { ratio: 0, trend: 'up' as const };
    const ratio = Math.round(((current - prev) / prev) * 100);
    return {
      ratio: Math.abs(ratio),
      trend: ratio > 0 ? ('up' as const) : ratio < 0 ? ('down' as const) : ('flat' as const),
    };
  };

  const ChangeBadge = ({ current, prev }: { current: number; prev: number }) => {
    const { ratio, trend } = calcChange(current, prev);
    if (trend === 'flat') {
      return (
        <span className="inline-flex items-center gap-1 text-gray-500 text-sm ml-2">
          <Minus className="w-3 h-3" /> 0%
        </span>
      );
    }
    return (
      <span
        className={`inline-flex items-center gap-1 text-sm ml-2 ${
          trend === 'up' ? 'text-green-600' : 'text-red-600'
        }`}
      >
        {trend === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
        {ratio}%
      </span>
    );
  };

  const handleExportPDF = async () => {
    if (!monthlyReport) return;
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    doc.setFontSize(18);
    doc.text('Monthly Visitor Report', pageWidth / 2, 20, { align: 'center' });
    doc.setFontSize(11);
    doc.text(`Report: ${year}-${String(month).padStart(2, '0')}`, 14, 32);
    doc.text(`Generated At: ${monthlyReport.generatedAt}`, 14, 40);

    const overviewData = [
      ['Total Visitors', String(monthlyReport.totalVisitors)],
      ['Avg Daily', String(monthlyReport.avgDailyVisitors)],
      ['Checked In', String(monthlyReport.checkedInCount)],
      ['Repeat Rate', `${monthlyReport.repeatVisitorRate}%`],
      ['Alert Count', String(monthlyReport.alertCount)],
    ];

    autoTable(doc, {
      startY: 50,
      head: [['Metric', 'Value']],
      body: overviewData,
      headStyles: { fillColor: [66, 153, 225] },
      styles: { fontSize: 10 },
    });

    const afterOverview = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
    doc.setFontSize(14);
    doc.text('Department Statistics', 14, afterOverview);

    const deptData = monthlyReport.departmentStats.map((d) => [
      d.departmentName,
      String(d.visitorCount),
      `${d.percentage}%`,
    ]);

    autoTable(doc, {
      startY: afterOverview + 6,
      head: [['Department', 'Visitors', 'Percentage']],
      body: deptData,
      headStyles: { fillColor: [72, 187, 120] },
      styles: { fontSize: 10 },
    });

    const afterDept = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
    if (afterDept > 250) doc.addPage();
    const peakStartY = afterDept > 250 ? 20 : afterDept;

    doc.setFontSize(14);
    doc.text('Peak Hours', 14, peakStartY);

    const peakData = monthlyReport.peakHours
      .filter((p) => p.visitorCount > 0)
      .map((p) => [p.hour, String(p.visitorCount)]);

    autoTable(doc, {
      startY: peakStartY + 6,
      head: [['Hour', 'Visitors']],
      body: peakData.length > 0 ? peakData : [['-', '0']],
      headStyles: { fillColor: [237, 137, 54] },
      styles: { fontSize: 10 },
    });

    const blob = doc.output('blob');
    downloadBlob(blob, `monthly-report-${year}-${String(month).padStart(2, '0')}.pdf`);
  };

  const handleExportExcel = async () => {
    if (!monthlyReport) return;
    const wb = XLSX.utils.book_new();

    const overviewData = [
      ['Report Month', `${year}-${String(month).padStart(2, '0')}`],
      ['Generated At', monthlyReport.generatedAt],
      [],
      ['Metric', 'Value'],
      ['Total Visitors', monthlyReport.totalVisitors],
      ['Avg Daily Visitors', monthlyReport.avgDailyVisitors],
      ['Checked In', monthlyReport.checkedInCount],
      ['Repeat Visitor Rate', `${monthlyReport.repeatVisitorRate}%`],
      ['Alert Count', monthlyReport.alertCount],
    ];
    const ws1 = XLSX.utils.aoa_to_sheet(overviewData);
    XLSX.utils.book_append_sheet(wb, ws1, 'Overview');

    const deptHeader = [['Department', 'Visitors', 'Percentage']];
    const deptRows = monthlyReport.departmentStats.map((d) => [
      d.departmentName,
      d.visitorCount,
      `${d.percentage}%`,
    ]);
    const ws2 = XLSX.utils.aoa_to_sheet([...deptHeader, ...deptRows]);
    XLSX.utils.book_append_sheet(wb, ws2, 'Department Stats');

    const peakHeader = [['Hour', 'Visitors']];
    const peakRows = monthlyReport.peakHours.map((p) => [p.hour, p.visitorCount]);
    const ws3 = XLSX.utils.aoa_to_sheet([...peakHeader, ...peakRows]);
    XLSX.utils.book_append_sheet(wb, ws3, 'Peak Hours');

    const trendHeader = [['Date', 'Total Visitors', 'Checked In']];
    const trendRows = monthlyReport.dailyTrend.map((t) => [
      t.date,
      t.visitorCount,
      t.checkedInCount,
    ]);
    const ws4 = XLSX.utils.aoa_to_sheet([...trendHeader, ...trendRows]);
    XLSX.utils.book_append_sheet(wb, ws4, 'Daily Trend');

    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([wbout], { type: 'application/octet-stream' });
    downloadBlob(blob, `monthly-report-${year}-${String(month).padStart(2, '0')}.xlsx`);
  };

  const years = Array.from({ length: 5 }, (_, i) => now.year() - 2 + i);
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  const statCards = monthlyReport && compareData
    ? [
        {
          label: '月访客总数',
          value: monthlyReport.totalVisitors,
          icon: Users,
          gradient: 'gradient-primary',
          compare: monthlyReport.totalVisitors,
          prev: compareData.totalVisitors,
        },
        {
          label: '日均访客',
          value: monthlyReport.avgDailyVisitors,
          icon: CalendarDays,
          gradient: 'gradient-success',
          compare: monthlyReport.avgDailyVisitors,
          prev: compareData.avgDailyVisitors,
        },
        {
          label: '重复访客率',
          value: `${monthlyReport.repeatVisitorRate}%`,
          icon: Repeat,
          gradient: 'gradient-warning',
          compare: monthlyReport.repeatVisitorRate,
          prev: 0,
        },
        {
          label: '安全预警',
          value: monthlyReport.alertCount,
          icon: AlertTriangle,
          gradient: 'gradient-danger',
          compare: monthlyReport.alertCount,
          prev: compareData.alertCount,
        },
      ]
    : [];

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-primary-700 dark:text-white">月度分析报告</h1>
          <div className="flex items-center gap-2">
            <select
              className="input w-28"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
            >
              {years.map((y) => (
                <option key={y} value={y}>{y}年</option>
              ))}
            </select>
            <select
              className="input w-24"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
            >
              {months.map((m) => (
                <option key={m} value={m}>{m}月</option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            className="btn-secondary gap-2"
            onClick={handleExportPDF}
            disabled={loading || !monthlyReport}
          >
            <FileText className="w-4 h-4" />
            导出PDF
          </button>
          <button
            className="btn-success gap-2"
            onClick={handleExportExcel}
            disabled={loading || !monthlyReport}
          >
            <TableIcon className="w-4 h-4" />
            导出Excel
          </button>
        </div>
      </div>

      {loading && <div className="text-center py-12 text-gray-500">加载中...</div>}

      {!loading && monthlyReport && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map(({ label, value, icon: Icon, gradient, compare, prev }) => (
              <div key={label} className="stat-card">
                <div className="flex items-center justify-between">
                  <div className={`w-10 h-10 rounded-lg ${gradient} flex items-center justify-center`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  {prev !== undefined && prev !== 0 && <ChangeBadge current={compare} prev={prev} />}
                </div>
                <div className="stat-card-label mt-3">{label}</div>
                <div className="stat-card-value">{value}</div>
              </div>
            ))}
          </div>

          <div className="card p-5">
            <h3 className="text-lg font-semibold mb-4">每日访客趋势</h3>
            <ReactECharts option={trendOption} style={{ height: 360 }} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-5">
              <h3 className="text-lg font-semibold mb-4">部门接待统计</h3>
              <ReactECharts option={departmentOption} style={{ height: 320 }} />
            </div>
            <div className="card p-5">
              <h3 className="text-lg font-semibold mb-4">高峰时段分布</h3>
              <ReactECharts option={peakHourOption} style={{ height: 320 }} />
            </div>
          </div>

          <div className="text-right text-sm text-gray-500">
            报告生成时间：{monthlyReport.generatedAt}
          </div>
        </>
      )}
    </div>
  );
}
