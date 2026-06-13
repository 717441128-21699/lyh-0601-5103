import dayjs from 'dayjs';
import type {
  Department,
  Employee,
  Appointment,
  BlacklistItem,
  AlertWorkOrder,
  Schedule,
  DailyReport,
  Notification,
} from '@/types';
import { generateId, generateQRCode, formatDate } from '@/utils/helpers';

export const departmentsData: Department[] = [
  { id: 'dept_1', name: '技术研发部' },
  { id: 'dept_2', name: '市场营销部' },
  { id: 'dept_3', name: '行政管理部' },
  { id: 'dept_4', name: '财务部' },
  { id: 'dept_5', name: '人力资源部' },
];

export const employeesData: Employee[] = [
  { id: 'emp_1', name: '张明', departmentId: 'dept_1', departmentName: '技术研发部', position: '技术总监', phone: '13800138001', email: 'zhangming@company.com' },
  { id: 'emp_2', name: '李强', departmentId: 'dept_1', departmentName: '技术研发部', position: '前端工程师', phone: '13800138002', email: 'liqiang@company.com' },
  { id: 'emp_3', name: '王伟', departmentId: 'dept_1', departmentName: '技术研发部', position: '后端工程师', phone: '13800138003', email: 'wangwei@company.com' },
  { id: 'emp_4', name: '刘洋', departmentId: 'dept_1', departmentName: '技术研发部', position: '产品经理', phone: '13800138004', email: 'liuyang@company.com' },
  { id: 'emp_5', name: '陈静', departmentId: 'dept_2', departmentName: '市场营销部', position: '市场总监', phone: '13800138005', email: 'chenjing@company.com' },
  { id: 'emp_6', name: '赵雪', departmentId: 'dept_2', departmentName: '市场营销部', position: '品牌经理', phone: '13800138006', email: 'zhaoxue@company.com' },
  { id: 'emp_7', name: '孙磊', departmentId: 'dept_2', departmentName: '市场营销部', position: '市场专员', phone: '13800138007', email: 'sunlei@company.com' },
  { id: 'emp_8', name: '周敏', departmentId: 'dept_2', departmentName: '市场营销部', position: '市场专员', phone: '13800138008', email: 'zhoumin@company.com' },
  { id: 'emp_9', name: '吴芳', departmentId: 'dept_3', departmentName: '行政管理部', position: '行政总监', phone: '13800138009', email: 'wufang@company.com' },
  { id: 'emp_10', name: '郑刚', departmentId: 'dept_3', departmentName: '行政管理部', position: '前台主管', phone: '13800138010', email: 'zhenggang@company.com' },
  { id: 'emp_11', name: '冯军', departmentId: 'dept_3', departmentName: '行政管理部', position: '安保队长', phone: '13800138011', email: 'fengjun@company.com' },
  { id: 'emp_12', name: '何丽', departmentId: 'dept_3', departmentName: '行政管理部', position: '行政专员', phone: '13800138012', email: 'heli@company.com' },
  { id: 'emp_13', name: '马涛', departmentId: 'dept_4', departmentName: '财务部', position: '财务总监', phone: '13800138013', email: 'matao@company.com' },
  { id: 'emp_14', name: '林娜', departmentId: 'dept_4', departmentName: '财务部', position: '会计', phone: '13800138014', email: 'linna@company.com' },
  { id: 'emp_15', name: '黄勇', departmentId: 'dept_4', departmentName: '财务部', position: '出纳', phone: '13800138015', email: 'huangyong@company.com' },
  { id: 'emp_16', name: '徐华', departmentId: 'dept_5', departmentName: '人力资源部', position: 'HR总监', phone: '13800138016', email: 'xuhua@company.com' },
  { id: 'emp_17', name: '高萍', departmentId: 'dept_5', departmentName: '人力资源部', position: '招聘经理', phone: '13800138017', email: 'gaoping@company.com' },
  { id: 'emp_18', name: '罗辉', departmentId: 'dept_5', departmentName: '人力资源部', position: 'HR专员', phone: '13800138018', email: 'luohui@company.com' },
  { id: 'emp_19', name: '谢明', departmentId: 'dept_1', departmentName: '技术研发部', position: '架构师', phone: '13800138019', email: 'xieming@company.com' },
  { id: 'emp_20', name: '韩冰', departmentId: 'dept_2', departmentName: '市场营销部', position: '渠道经理', phone: '13800138020', email: 'hanbing@company.com' },
];

const visitorNames = [
  '王建国', '李秀英', '赵德华', '孙美玲', '周志强', '吴小红', '郑大伟', '冯春燕',
  '陈志远', '褚婷婷', '卫文博', '蒋玉兰', '沈明辉', '韩秋萍', '杨青松', '朱桂芳',
  '秦鹏飞', '尤嘉欣', '许文博', '何丽华', '吕志远', '施晓燕', '张立新', '孔梦琪',
  '曹宇轩', '严美琳', '华俊杰', '金雅琴', '魏宇航', '陶思雨',
];

const companies = [
  '阿里巴巴集团', '腾讯科技', '字节跳动', '华为技术', '小米科技',
  '百度在线', '京东集团', '美团点评', '滴滴出行', '网易公司',
  '中国移动', '中国电信', '联想集团', '海尔集团', '格力电器',
  '科大讯飞', '三六零安全', '携程集团', '拼多多', '快手科技',
];

const purposes = [
  '商务洽谈', '面试应聘', '项目对接', '技术交流', '产品演示',
  '合同签署', '会议参会', '客户拜访', '合作伙伴考察', '售后服务',
];

const timeSlots = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00', '17:30',
];

const statuses: Appointment['status'][] = [
  'confirmed', 'checked_in', 'completed', 'cancelled', 'expired',
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateAppointments(count = 50): Appointment[] {
  const appointments: Appointment[] = [];
  for (let i = 0; i < count; i++) {
    const emp = pick(employeesData);
    const daysAgo = Math.floor(Math.random() * 30);
    const date = dayjs().subtract(daysAgo, 'day');
    const timeSlot = pick(timeSlots);
    const status = daysAgo > 1 ? pick(statuses) : pick(['confirmed', 'checked_in', 'pending'] as Appointment['status'][]);

    const appointmentDate = formatDate(date.toDate());
    const checkinTime = status === 'checked_in' || status === 'completed'
      ? dayjs(`${appointmentDate} ${timeSlot}`).add(Math.floor(Math.random() * 15), 'minute').format('YYYY-MM-DD HH:mm:ss')
      : undefined;

    appointments.push({
      id: generateId(),
      qrCode: generateQRCode(),
      visitorName: pick(visitorNames),
      visitorPhone: '139' + String(Math.floor(Math.random() * 100000000)).padStart(8, '0'),
      visitorCompany: pick(companies),
      visitorIdCard: '110101' + String(1980 + Math.floor(Math.random() * 30)) + String(Math.floor(Math.random() * 12) + 1).padStart(2, '0') + String(Math.floor(Math.random() * 28) + 1).padStart(2, '0') + String(Math.floor(Math.random() * 10000)).padStart(4, '0'),
      purpose: pick(purposes),
      employeeId: emp.id,
      employeeName: emp.name,
      departmentId: emp.departmentId,
      departmentName: emp.departmentName,
      appointmentDate,
      timeSlot,
      status,
      checkinTime,
      createdAt: date.subtract(Math.floor(Math.random() * 3), 'day').format('YYYY-MM-DD HH:mm:ss'),
    });
  }
  return appointments.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export const blacklistData: BlacklistItem[] = [
  { id: 'bl_1', visitorName: '张三', idCard: '110101198501011234', phone: '13800000001', riskLevel: 'high', reason: '多次无故爽约，扰乱办公秩序', addedAt: '2026-01-15 10:30:00', addedBy: '系统管理员' },
  { id: 'bl_2', visitorName: '李四', idCard: '110101199002025678', phone: '13800000002', riskLevel: 'medium', reason: '曾与员工发生口角冲突', addedAt: '2026-02-20 14:15:00', addedBy: '系统管理员' },
  { id: 'bl_3', visitorName: '王五', idCard: '110101198803039012', phone: '13800000003', riskLevel: 'critical', reason: '涉嫌商业间谍活动，已报警处理', addedAt: '2026-03-10 09:00:00', addedBy: '系统管理员' },
  { id: 'bl_4', visitorName: '赵六', idCard: '110101199204043456', phone: '13800000004', riskLevel: 'low', reason: '未经许可拍摄内部办公区', addedAt: '2026-04-05 16:45:00', addedBy: '系统管理员' },
  { id: 'bl_5', visitorName: '钱七', idCard: '110101198705057890', phone: '13800000005', riskLevel: 'medium', reason: '携带违禁物品被查', addedAt: '2026-04-18 11:20:00', addedBy: '系统管理员' },
  { id: 'bl_6', visitorName: '孙八', idCard: '110101199506061234', riskLevel: 'low', reason: '多次预约未按时到达', addedAt: '2026-05-02 13:30:00', addedBy: '系统管理员' },
  { id: 'bl_7', visitorName: '周九', phone: '13800000007', riskLevel: 'high', reason: '骚扰公司女员工', addedAt: '2026-05-15 10:00:00', addedBy: '系统管理员' },
  { id: 'bl_8', visitorName: '吴十', idCard: '110101199107075678', riskLevel: 'low', reason: '拒绝配合安保检查', addedAt: '2026-05-28 15:30:00', addedBy: '系统管理员' },
  { id: 'bl_9', visitorName: '郑十一', idCard: '110101198608089012', phone: '13800000009', riskLevel: 'critical', reason: '有过暴力犯罪前科', addedAt: '2026-06-01 09:15:00', addedBy: '系统管理员' },
  { id: 'bl_10', visitorName: '冯十二', phone: '13800000010', riskLevel: 'medium', reason: '推销人员，反复纠缠', addedAt: '2026-06-08 14:00:00', addedBy: '系统管理员' },
];

export function generateSchedules(): Schedule[] {
  const schedules: Schedule[] = [];
  const today = dayjs();
  employeesData.slice(0, 10).forEach((emp) => {
    for (let d = 0; d < 7; d++) {
      const date = formatDate(today.add(d, 'day').toDate());
      const busySlots = Math.floor(Math.random() * 4);
      const usedSlots = new Set<string>();
      for (let i = 0; i < busySlots; i++) {
        let slot = pick(timeSlots);
        while (usedSlots.has(slot)) slot = pick(timeSlots);
        usedSlots.add(slot);
        schedules.push({
          id: generateId(),
          employeeId: emp.id,
          date,
          timeSlot: slot,
          status: 'busy',
        });
      }
    }
  });
  return schedules;
}

export function generateAlertWorkOrders(appointments: Appointment[]): AlertWorkOrder[] {
  const checkedInAppointments = appointments.filter((a) => a.status === 'checked_in');
  const orders: AlertWorkOrder[] = [];
  for (let i = 0; i < 5; i++) {
    const bl = blacklistData[i % blacklistData.length];
    const appt = checkedInAppointments[i] || appointments[i];
    orders.push({
      id: generateId(),
      blacklistId: bl.id,
      blacklistItem: bl,
      appointmentId: appt.id,
      appointment: appt,
      assigneeId: 'emp_11',
      assigneeName: '冯军',
      status: i < 2 ? 'resolved' : i < 4 ? 'processing' : 'pending',
      description: `访客 ${bl.visitorName} 为黑名单人员（${bl.reason}），请立即到场处理。`,
      createdAt: appt.checkinTime || appt.createdAt,
      resolvedAt: i < 2 ? dayjs(appt.checkinTime || appt.createdAt).add(20, 'minute').format('YYYY-MM-DD HH:mm:ss') : undefined,
      resolution: i < 2 ? (i === 0 ? '已劝离访客，告知不得再次来访' : '已核实身份，确认为同名人员，放行') : undefined,
    });
  }
  return orders;
}

export function generateDailyReports(appointments: Appointment[]): DailyReport[] {
  const reports: DailyReport[] = [];
  for (let d = 29; d >= 0; d--) {
    const date = dayjs().subtract(d, 'day');
    const dateStr = formatDate(date.toDate());
    const dayAppts = appointments.filter((a) => a.appointmentDate === dateStr);
    const checkedIn = dayAppts.filter((a) => a.status === 'checked_in' || a.status === 'completed');
    const expired = dayAppts.filter((a) => a.status === 'expired');
    const cancelled = dayAppts.filter((a) => a.status === 'cancelled');

    const deptMap: Record<string, number> = {};
    dayAppts.forEach((a) => {
      deptMap[a.departmentName] = (deptMap[a.departmentName] || 0) + 1;
    });
    const totalDept = Object.values(deptMap).reduce((sum, v) => sum + v, 0);
    const departmentStats = Object.entries(deptMap).map(([name, count]) => ({
      departmentId: departmentsData.find((d) => d.name === name)?.id || '',
      departmentName: name,
      visitorCount: count,
      percentage: totalDept > 0 ? Math.round((count / totalDept) * 100) : 0,
    }));

    const hourMap: Record<string, number> = {};
    dayAppts.forEach((a) => {
      const h = a.timeSlot.split(':')[0];
      hourMap[h] = (hourMap[h] || 0) + 1;
    });
    const peakHours = Object.entries(hourMap).map(([hour, visitorCount]) => ({
      hour: hour + ':00',
      visitorCount,
    }));

    const trendData = [] as DailyReport['trendData'];
    for (let h = 8; h <= 18; h++) {
      const hStr = String(h).padStart(2, '0') + ':00';
      const count = hourMap[String(h)] || 0;
      trendData.push({
        date: dateStr + ' ' + hStr,
        visitorCount: count,
        checkedInCount: Math.floor(count * 0.75),
      });
    }

    reports.push({
      reportDate: dateStr,
      totalVisitors: dayAppts.length,
      checkedInCount: checkedIn.length,
      expiredCount: expired.length,
      cancelledCount: cancelled.length,
      avgWaitMinutes: Math.floor(Math.random() * 10) + 3,
      departmentStats,
      trendData,
      peakHours,
      alertCount: Math.floor(Math.random() * 2),
      generatedAt: date.endOf('day').format('YYYY-MM-DD HH:mm:ss'),
    });
  }
  return reports;
}

export function generateNotifications(): Notification[] {
  const items: Notification[] = [];
  items.push(
    { id: generateId(), userId: 'emp_1', title: '新的访客预约', content: '访客王建国预约今天下午15:00来访', type: 'appointment', read: false, createdAt: dayjs().format('YYYY-MM-DD HH:mm:ss'), relatedId: 'appt_1' },
    { id: generateId(), userId: 'emp_2', title: '访客已到达', content: '您的访客李秀英已在前台签到，请前往接待', type: 'checkin', read: false, createdAt: dayjs().subtract(10, 'minute').format('YYYY-MM-DD HH:mm:ss') },
    { id: generateId(), userId: 'emp_3', title: '预约提醒', content: '明天上午10:00您有一场访客预约', type: 'appointment', read: true, createdAt: dayjs().subtract(1, 'hour').format('YYYY-MM-DD HH:mm:ss') },
    { id: generateId(), userId: 'emp_5', title: '安全告警', content: '检测到黑名单人员来访，请安保人员处理', type: 'alert', read: false, createdAt: dayjs().subtract(30, 'minute').format('YYYY-MM-DD HH:mm:ss') },
    { id: generateId(), userId: 'emp_9', title: '系统通知', content: '今日访客日报已生成，请查看', type: 'system', read: true, createdAt: dayjs().subtract(2, 'hour').format('YYYY-MM-DD HH:mm:ss') },
  );
  return items;
}
