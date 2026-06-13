import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import {
  QrCode,
  Keyboard,
  RefreshCw,
  UserCheck,
  Clock,
  Users,
  AlertOctagon,
  CheckCircle2,
  XCircle,
  Camera,
  CameraOff,
  Search,
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Form';
import { Badge } from '@/components/ui/Badge';
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { Modal } from '@/components/ui/Modal';
import { useCheckinStore } from '@/stores/checkinStore';
import { cn } from '@/lib/utils';
import { getAppointmentStatusLabel, getAppointmentStatusBadgeClass } from '@/utils/helpers';
import type { Appointment, CheckinResult } from '@/types';
import dayjs from 'dayjs';

const badgeVariantMap: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'gray'> = {
  'badge-success': 'success',
  'badge-warning': 'warning',
  'badge-danger': 'danger',
  'badge-info': 'info',
  'badge-gray': 'gray',
};

export default function CheckinConsole() {
  const { todayAppointments, checkinStats, lastCheckinResult, fetchToday, fetchStats, checkinByQR, manualCheckin, clearResult, loading } = useCheckinStore();

  const [scanMode, setScanMode] = useState<'qr' | 'manual'>('qr');
  const [cameraActive, setCameraActive] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [resultModal, setResultModal] = useState<CheckinResult | null>(null);
  const [currentTime, setCurrentTime] = useState(dayjs().format('HH:mm:ss'));

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannerContainerId = 'qr-scanner-container';

  useEffect(() => {
    fetchToday();
    fetchStats();
  }, [fetchToday, fetchStats]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(dayjs().format('HH:mm:ss'));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      fetchToday();
      fetchStats();
    }, 30000);
    return () => clearInterval(interval);
  }, [fetchToday, fetchStats]);

  useEffect(() => {
    if (lastCheckinResult) {
      setResultModal(lastCheckinResult);
      const t = setTimeout(() => {
        setResultModal(null);
        clearResult();
      }, 3000);
      return () => clearTimeout(t);
    }
  }, [lastCheckinResult, clearResult]);

  useEffect(() => {
    return () => {
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const startScanner = async () => {
    try {
      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode(scannerContainerId);
      }
      await scannerRef.current.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        async (decodedText) => {
          await checkinByQR(decodedText);
          if (scannerRef.current?.isScanning) {
            await scannerRef.current.stop();
            setCameraActive(false);
          }
        },
        () => {},
      );
      setCameraActive(true);
    } catch (err) {
      console.error('启动摄像头失败', err);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current?.isScanning) {
      try {
        await scannerRef.current.stop();
      } catch {}
    }
    setCameraActive(false);
  };

  const handleManualCheckin = async () => {
    if (!manualInput.trim()) return;
    await manualCheckin(manualInput.trim());
    setManualInput('');
  };

  const handleRowCheckin = async (appt: Appointment) => {
    await manualCheckin(appt.id);
  };

  const filteredAppointments = todayAppointments.filter((a) => {
    if (!searchKeyword.trim()) return true;
    const kw = searchKeyword.toLowerCase();
    return (
      a.visitorName.toLowerCase().includes(kw) ||
      a.employeeName.toLowerCase().includes(kw) ||
      a.visitorPhone.includes(kw)
    );
  });

  const statCards = [
    { label: '今日预约', value: checkinStats?.total ?? 0, icon: Users, gradient: 'gradient-primary' },
    { label: '已签到', value: checkinStats?.checkedIn ?? 0, icon: UserCheck, gradient: 'gradient-success' },
    { label: '待签到', value: checkinStats?.pending ?? 0, icon: Clock, gradient: 'gradient-warning' },
    { label: '已超时', value: checkinStats?.expired ?? 0, icon: AlertOctagon, gradient: 'gradient-danger' },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-primary-700 dark:text-white">签到控制台</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {dayjs().format('YYYY年MM月DD日')} · {currentTime}
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => { fetchToday(); fetchStats(); }}>
            <RefreshCw size={16} className="mr-1" /> 刷新
          </Button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="stat-card animate-slide-up">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="stat-card-label">{card.label}</div>
                    <div className="stat-card-value animate-count-up">{card.value}</div>
                  </div>
                  <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', card.gradient)}>
                    <Icon className="text-white" size={20} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>快速签到</CardTitle>
              <div className="flex gap-1 mt-3">
                <Button
                  variant={scanMode === 'qr' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => { setScanMode('qr'); stopScanner(); }}
                >
                  <QrCode size={16} className="mr-1" /> 扫码签到
                </Button>
                <Button
                  variant={scanMode === 'manual' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => { setScanMode('manual'); stopScanner(); }}
                >
                  <Keyboard size={16} className="mr-1" /> 手动输入
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {scanMode === 'qr' ? (
                <div className="space-y-4">
                  <div
                    id={scannerContainerId}
                    className={cn(
                      'w-full aspect-square rounded-xl bg-gray-100 dark:bg-primary-900 flex items-center justify-center overflow-hidden',
                      cameraActive ? 'p-0' : 'border-2 border-dashed border-gray-300 dark:border-primary-600',
                    )}
                  >
                    {!cameraActive && (
                      <div className="text-center text-gray-400">
                        <QrCode size={64} className="mx-auto mb-2 opacity-50" />
                        <p className="text-sm">点击下方按钮启动摄像头</p>
                      </div>
                    )}
                  </div>
                  {cameraActive ? (
                    <Button variant="danger" className="w-full" onClick={stopScanner}>
                      <CameraOff size={16} className="mr-1" /> 关闭摄像头
                    </Button>
                  ) : (
                    <Button variant="primary" className="w-full" onClick={startScanner}>
                      <Camera size={16} className="mr-1" /> 启动扫码
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-6 rounded-xl bg-gray-50 dark:bg-primary-900 border border-dashed border-gray-300 dark:border-primary-600 text-center">
                    <Keyboard size={48} className="mx-auto mb-3 text-gray-400" />
                    <p className="text-sm text-gray-500 dark:text-gray-400">输入预约编号或二维码内容</p>
                  </div>
                  <div className="flex gap-2">
                    <Input
                      placeholder="请输入预约编号..."
                      value={manualInput}
                      onChange={(e) => setManualInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleManualCheckin()}
                    />
                    <Button variant="primary" onClick={handleManualCheckin} disabled={loading || !manualInput.trim()}>
                      <UserCheck size={16} className="mr-1" /> 签到
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-3">
            <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-3">
              <CardTitle>今日访客</CardTitle>
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="搜索访客/受访者/手机号"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  className="pl-9 w-64"
                />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="max-h-[500px] overflow-y-auto scrollbar-thin">
                <div className="w-full overflow-x-auto">
                  <table className="table">
                    <TableHeader className="sticky top-0">
                      <TableRow>
                        <TableHead>访客</TableHead>
                        <TableHead>受访者</TableHead>
                        <TableHead>部门</TableHead>
                        <TableHead>时段</TableHead>
                        <TableHead>状态</TableHead>
                        <TableHead className="text-right">操作</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loading && todayAppointments.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-gray-400">加载中...</TableCell>
                        </TableRow>
                      ) : filteredAppointments.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-gray-400">暂无访客记录</TableCell>
                        </TableRow>
                      ) : (
                        filteredAppointments.map((appt) => {
                          const badgeClass = getAppointmentStatusBadgeClass(appt.status);
                          return (
                            <TableRow key={appt.id}>
                              <TableCell>
                                <div className="font-medium text-primary-700 dark:text-white">{appt.visitorName}</div>
                                <div className="text-xs text-gray-500 dark:text-gray-400">{appt.visitorPhone}</div>
                              </TableCell>
                              <TableCell>{appt.employeeName}</TableCell>
                              <TableCell>{appt.departmentName}</TableCell>
                              <TableCell>{appt.timeSlot}</TableCell>
                              <TableCell>
                                <Badge variant={badgeVariantMap[badgeClass] || 'gray'}>
                                  {getAppointmentStatusLabel(appt.status)}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">
                                {(appt.status === 'confirmed' || appt.status === 'pending') && (
                                  <Button
                                    variant="success"
                                    size="sm"
                                    onClick={() => handleRowCheckin(appt)}
                                    disabled={loading}
                                  >
                                    <UserCheck size={14} className="mr-1" /> 签到
                                  </Button>
                                )}
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </table>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Modal
        open={!!resultModal}
        onClose={() => { setResultModal(null); clearResult(); }}
        title={resultModal?.success ? '签到成功' : '签到失败'}
      >
        <div className="text-center py-4">
          {resultModal?.success ? (
            <CheckCircle2 size={64} className="mx-auto text-green-500 mb-4" />
          ) : resultModal?.isBlacklisted ? (
            <AlertOctagon size={64} className="mx-auto text-red-500 mb-4" />
          ) : (
            <XCircle size={64} className="mx-auto text-red-500 mb-4" />
          )}
          <p className="text-lg font-medium text-primary-700 dark:text-white mb-2">
            {resultModal?.message}
          </p>
          {resultModal?.appointment && (
            <div className="mt-4 p-4 rounded-lg bg-gray-50 dark:bg-primary-900 text-left">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-500">访客：</span>
                  <span className="font-medium">{resultModal.appointment.visitorName}</span>
                </div>
                <div>
                  <span className="text-gray-500">受访者：</span>
                  <span className="font-medium">{resultModal.appointment.employeeName}</span>
                </div>
                <div>
                  <span className="text-gray-500">部门：</span>
                  <span className="font-medium">{resultModal.appointment.departmentName}</span>
                </div>
                <div>
                  <span className="text-gray-500">时段：</span>
                  <span className="font-medium">{resultModal.appointment.timeSlot}</span>
                </div>
              </div>
            </div>
          )}
          {resultModal?.isBlacklisted && resultModal?.blacklistMatch && (
            <div className="mt-3 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 text-sm text-left">
              <p className="font-medium mb-1">黑名单告警</p>
              <p>风险等级：{resultModal.blacklistMatch.item.riskLevel}</p>
              <p>原因：{resultModal.blacklistMatch.item.reason}</p>
            </div>
          )}
        </div>
      </Modal>
    </AdminLayout>
  );
}
