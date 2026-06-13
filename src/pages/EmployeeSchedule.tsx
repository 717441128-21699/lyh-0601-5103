import { useState, useEffect, useMemo } from 'react';
import dayjs from 'dayjs';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Bell,
  AlertCircle,
  CheckCircle,
  XCircle,
  User,
  Building2,
  MessageSquare,
  Settings,
  RefreshCw,
} from 'lucide-react';
import {
  getSchedules,
  saveSchedules,
  getEmployees,
  getAppointments,
  getNotifications,
  saveNotifications,
} from '@/services/database';
import { getTimeSlots, getAppointmentStatusLabel, getAppointmentStatusBadgeClass, formatDate } from '@/utils/helpers';
import type { Schedule, Employee, Appointment, Notification } from '@/types';

export default function EmployeeSchedule() {
  const [currentWeekStart, setCurrentWeekStart] = useState(dayjs().startOf('week'));
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const timeSlots = getTimeSlots();
  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => currentWeekStart.add(i, 'day'));
  }, [currentWeekStart]);

  useEffect(() => {
    const emps = getEmployees();
    setEmployees(emps);
    if (emps.length > 0) setSelectedEmployee(emps[0]);
    refreshData();
  }, []);

  const refreshData = () => {
    setSchedules(getSchedules());
    setAppointments(getAppointments());
    setNotifications(getNotifications().sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  };

  const prevWeek = () => setCurrentWeekStart((d) => d.subtract(1, 'week'));
  const nextWeek = () => setCurrentWeekStart((d) => d.add(1, 'week'));
  const todayWeek = () => setCurrentWeekStart(dayjs().startOf('week'));

  const getSlotStatus = (day: dayjs.Dayjs, slot: string) => {
    if (!selectedEmployee) return { status: 'available' as const, appt: null };
    const dateStr = formatDate(day.toDate());
    const schedule = schedules.find(
      (s) => s.employeeId === selectedEmployee.id && s.date === dateStr && s.timeSlot === slot,
    );
    if (schedule) return { status: schedule.status, appt: null };
    const appt = appointments.find(
      (a) =>
        a.employeeId === selectedEmployee.id &&
        a.appointmentDate === dateStr &&
        a.timeSlot === slot &&
        ['confirmed', 'checked_in', 'pending'].includes(a.status),
    );
    return { status: (appt ? 'busy' : 'available') as 'busy' | 'available', appt: appt || null };
  };

  const toggleSlot = (day: dayjs.Dayjs, slot: string) => {
    if (!selectedEmployee) return;
    const dateStr = formatDate(day.toDate());
    const current = getSlotStatus(day, slot);
    if (current.appt) return;

    const allSchedules = getSchedules();
    const idx = allSchedules.findIndex(
      (s) => s.employeeId === selectedEmployee.id && s.date === dateStr && s.timeSlot === slot,
    );

    if (idx >= 0) {
      allSchedules.splice(idx, 1);
    } else {
      allSchedules.push({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
        employeeId: selectedEmployee.id,
        date: dateStr,
        timeSlot: slot,
        status: current.status === 'busy' ? 'available' : 'busy',
      });
    }
    saveSchedules(allSchedules);
    setSchedules(allSchedules);
  };

  const weekAppointments = useMemo(() => {
    if (!selectedEmployee) return [];
    const start = formatDate(currentWeekStart.toDate());
    const end = formatDate(currentWeekStart.add(6, 'day').toDate());
    return appointments
      .filter(
        (a) =>
          a.employeeId === selectedEmployee.id &&
          a.appointmentDate >= start &&
          a.appointmentDate <= end,
      )
      .sort((a, b) => (a.appointmentDate + a.timeSlot).localeCompare(b.appointmentDate + b.timeSlot));
  }, [selectedEmployee, appointments, currentWeekStart]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    const all = getNotifications();
    const idx = all.findIndex((n) => n.id === id);
    if (idx >= 0) {
      all[idx].read = true;
      saveNotifications(all);
      setNotifications(all.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    }
  };

  const markAllRead = () => {
    const all = getNotifications().map((n) => ({ ...n, read: true }));
    saveNotifications(all);
    setNotifications(all.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  };

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'appointment':
        return <Calendar className="w-4 h-4 text-blue-500" />;
      case 'checkin':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'alert':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Bell className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold text-primary-700 dark:text-white">员工日程中心</h1>
          <select
            className="input w-44"
            value={selectedEmployee?.id || ''}
            onChange={(e) => {
              const emp = employees.find((x) => x.id === e.target.value);
              setSelectedEmployee(emp || null);
            }}
          >
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} - {e.position}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-ghost p-2" onClick={prevWeek}>
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button className="btn-secondary text-sm" onClick={todayWeek}>
            本周
          </button>
          <button className="btn-ghost p-2" onClick={nextWeek}>
            <ChevronRight className="w-5 h-5" />
          </button>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-200 ml-2">
            {currentWeekStart.format('YYYY年MM月DD日')} -{' '}
            {currentWeekStart.add(6, 'day').format('MM月DD日')}
          </span>
          <button className="btn-ghost p-2 ml-4" onClick={refreshData} title="刷新">
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        <div className="card overflow-hidden xl:col-span-3">
          <div className="p-4 border-b border-gray-100 dark:border-primary-700 flex items-center justify-between">
            <h3 className="font-semibold flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary-600" />
              本周日历
            </h3>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-green-100 border border-green-300" />
                空闲
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-amber-100 border border-amber-300" />
                忙碌
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-blue-100 border border-blue-300" />
                预约
              </span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-gray-50 dark:bg-primary-800">
                  <th className="p-2 text-left font-medium text-gray-600 dark:text-gray-300 w-20 sticky left-0 bg-gray-50 dark:bg-primary-800 z-10">
                    时段
                  </th>
                  {weekDays.map((day) => {
                    const isToday = day.isSame(dayjs(), 'day');
                    return (
                      <th
                        key={day.format('YYYY-MM-DD')}
                        className={`p-2 text-center font-medium min-w-[110px] ${
                          isToday
                            ? 'text-primary-600 dark:text-primary-300 bg-primary-50 dark:bg-primary-700'
                            : 'text-gray-600 dark:text-gray-300'
                        }`}
                      >
                        <div>
                          {['周日', '周一', '周二', '周三', '周四', '周五', '周六'][day.day()]}
                        </div>
                        <div className={`text-lg mt-0.5 ${isToday ? 'font-bold' : ''}`}>
                          {day.format('MM/DD')}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {timeSlots.map((slot) => (
                  <tr key={slot} className="border-t border-gray-100 dark:border-primary-700">
                    <td className="p-1.5 text-gray-500 dark:text-gray-400 sticky left-0 bg-white dark:bg-primary-900 z-10 border-r border-gray-100 dark:border-primary-700">
                      <Clock className="w-3 h-3 inline mr-1" />
                      {slot}
                    </td>
                    {weekDays.map((day) => {
                      const { status, appt } = getSlotStatus(day, slot);
                      const cellClass = appt
                        ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300'
                        : status === 'busy'
                        ? 'bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300'
                        : 'hover:bg-green-50 dark:hover:bg-green-900/20 border-gray-100 dark:border-primary-800 text-gray-400 dark:text-gray-500';
                      return (
                        <td
                          key={day.format('YYYY-MM-DD') + slot}
                          className={`p-1 text-center border-l ${cellClass} cursor-pointer transition-colors`}
                          onClick={() => toggleSlot(day, slot)}
                          title={appt ? `${appt.visitorName} - ${appt.purpose}` : status === 'busy' ? '忙碌（点击取消）' : '空闲（点击设为忙碌）'}
                        >
                          {appt ? (
                            <div className="truncate px-1 py-0.5 text-[10px] bg-blue-500 text-white rounded">
                              {appt.visitorName}
                            </div>
                          ) : status === 'busy' ? (
                            <span className="font-medium">忙</span>
                          ) : (
                            <span className="opacity-60">-</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card overflow-hidden">
            <div className="p-4 border-b border-gray-100 dark:border-primary-700">
              <h3 className="font-semibold flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-primary-600" />
                本周访客预约
                <span className="ml-auto text-xs font-normal text-gray-500">
                  共 {weekAppointments.length} 条
                </span>
              </h3>
            </div>
            <div className="max-h-80 overflow-y-auto scrollbar-thin">
              {weekAppointments.length === 0 && (
                <div className="text-center py-8 text-sm text-gray-500">本周暂无预约</div>
              )}
              {weekAppointments.map((a) => (
                <div
                  key={a.id}
                  className="px-4 py-3 border-b border-gray-50 dark:border-primary-800 last:border-0"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium truncate">{a.visitorName}</span>
                        <span className={`badge ${getAppointmentStatusBadgeClass(a.status)} text-[10px]`}>
                          {getAppointmentStatusLabel(a.status)}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1">
                        <Building2 className="w-3 h-3" />
                        {a.visitorCompany}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mt-2 text-xs text-gray-500 dark:text-gray-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {a.appointmentDate}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {a.timeSlot}
                    </span>
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                    事由：{a.purpose}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="p-4 border-b border-gray-100 dark:border-primary-700 flex items-center justify-between">
              <h3 className="font-semibold flex items-center gap-2">
                <Bell className="w-5 h-5 text-primary-600" />
                通知中心
                {unreadCount > 0 && (
                  <span className="badge badge-danger text-[10px]">{unreadCount}</span>
                )}
              </h3>
              {unreadCount > 0 && (
                <button
                  className="text-xs text-primary-600 dark:text-primary-300 hover:underline"
                  onClick={markAllRead}
                >
                  全部已读
                </button>
              )}
            </div>
            <div className="max-h-80 overflow-y-auto scrollbar-thin">
              {notifications.length === 0 && (
                <div className="text-center py-8 text-sm text-gray-500">暂无通知</div>
              )}
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`px-4 py-3 border-b border-gray-50 dark:border-primary-800 last:border-0 cursor-pointer transition-colors ${
                    !n.read ? 'bg-blue-50/50 dark:bg-blue-900/10' : 'hover:bg-gray-50 dark:hover:bg-primary-800/50'
                  }`}
                  onClick={() => markAsRead(n.id)}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">{getNotificationIcon(n.type)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`font-medium text-sm ${!n.read ? 'text-primary-700 dark:text-white' : 'text-gray-700 dark:text-gray-200'}`}>
                          {n.title}
                        </span>
                        {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />}
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{n.content}</p>
                      <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1">{n.createdAt}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
