export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
}

export function generateQRCode(): string {
  return 'VMS-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substring(2, 8).toUpperCase();
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 11) {
    return digits.replace(/(\d{3})(\d{4})(\d{4})/, '$1 $2 $3');
  }
  return phone;
}

export function maskIdCard(idCard?: string): string {
  if (!idCard) return '-';
  if (idCard.length < 8) return idCard;
  return idCard.slice(0, 4) + '********' + idCard.slice(-4);
}

export function maskPhone(phone?: string): string {
  if (!phone) return '-';
  if (phone.length < 7) return phone;
  return phone.slice(0, 3) + '****' + phone.slice(-4);
}

export function getAppointmentStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    pending: '待确认',
    confirmed: '已确认',
    checked_in: '已签到',
    completed: '已完成',
    cancelled: '已取消',
    expired: '已过期',
    rejected: '已拒绝',
  };
  return labels[status] || status;
}

export function getAppointmentStatusBadgeClass(status: string): string {
  const classes: Record<string, string> = {
    pending: 'badge-warning',
    confirmed: 'badge-info',
    checked_in: 'badge-success',
    completed: 'badge-gray',
    cancelled: 'badge-gray',
    expired: 'badge-danger',
    rejected: 'badge-danger',
  };
  return classes[status] || 'badge-gray';
}

export function getRiskLevelLabel(level: string): string {
  const labels: Record<string, string> = {
    low: '低风险',
    medium: '中风险',
    high: '高风险',
    critical: '极高风险',
  };
  return labels[level] || level;
}

export function getRiskLevelBadgeClass(level: string): string {
  const classes: Record<string, string> = {
    low: 'badge-info',
    medium: 'badge-warning',
    high: 'badge-danger',
    critical: 'badge-danger',
  };
  return classes[level] || 'badge-gray';
}

export function getWorkOrderStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    pending: '待分派',
    assigned: '已分派',
    processing: '处理中',
    resolved: '已解决',
    closed: '已关闭',
  };
  return labels[status] || status;
}

export function getWorkOrderStatusBadgeClass(status: string): string {
  const classes: Record<string, string> = {
    pending: 'badge-warning',
    assigned: 'badge-info',
    processing: 'badge-info',
    resolved: 'badge-success',
    closed: 'badge-gray',
  };
  return classes[status] || 'badge-gray';
}

export function getTimeSlots(): string[] {
  const slots: string[] = [];
  for (let h = 8; h <= 18; h++) {
    slots.push(`${String(h).padStart(2, '0')}:00`);
    if (h < 18) {
      slots.push(`${String(h).padStart(2, '0')}:30`);
    }
  }
  return slots;
}

export function getDateRange(days: number): { startDate: string; endDate: string } {
  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - days + 1);
  return {
    startDate: formatDate(start),
    endDate: formatDate(end),
  };
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toISOString().split('T')[0];
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function isValidPhone(phone: string): boolean {
  return /^1[3-9]\d{9}$/.test(phone.replace(/\D/g, ''));
}

export function debounce<T extends (...args: unknown[]) => unknown>(fn: T, delay = 300) {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
