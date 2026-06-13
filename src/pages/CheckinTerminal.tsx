import { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import {
  QrCode,
  Keyboard,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Shield,
  Users,
  Clock,
  UserCheck,
  UserX,
  Phone,
  Building2,
  RefreshCw,
  Bell,
} from 'lucide-react';
import { Button, Card, Input, Badge, Modal, Loading, ToastContainer, toast } from '@/components/ui';
import { useCheckinStore } from '@/stores/checkinStore';
import { getAppointmentStatusLabel, getAppointmentStatusBadgeClass, formatTime } from '@/utils/helpers';
import type { CheckinResult, Appointment } from '@/types';

type Mode = 'scan' | 'manual';

export default function CheckinTerminal() {
  const { todayAppointments, checkinStats, fetchToday, fetchStats, checkinByQR, manualCheckin, clearResult, lastCheckinResult, loading } = useCheckinStore();

  const [mode, setMode] = useState<Mode>('scan');
  const [manualId, setManualId] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [currentResult, setCurrentResult] = useState<CheckinResult | null>(null);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    fetchToday();
    fetchStats();
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, [fetchToday, fetchStats]);

  useEffect(() => {
    if (mode === 'scan') {
      startScanner();
    } else {
      stopScanner();
    }
    return () => {
      stopScanner();
    };
  }, [mode]);

  const startScanner = async () => {
    try {
      setCameraError(null);
      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode('qr-reader');
      }
      await scannerRef.current.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 300, height: 300 },
        },
        async (decodedText) => {
          stopScanner();
          await handleCheckin(decodedText.trim());
        },
        () => {}
      );
      setScanning(true);
    } catch (err) {
      setCameraError('无法启动摄像头，请检查权限或使用手动输入模式');
      setScanning(false);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      try {
        await scannerRef.current.stop();
      } catch (err) {
        console.error('Stop scanner error:', err);
      }
    }
    setScanning(false);
  };

  const handleCheckin = async (qrOrId: string) => {
    let result: CheckinResult;
    if (qrOrId.startsWith('VMS-')) {
      result = await checkinByQR(qrOrId);
    } else {
      result = await manualCheckin(qrOrId);
    }

    setCurrentResult(result);
    setShowResult(true);
    clearResult();

    if (result.isBlacklisted) {
      setShowAlertModal(true);
    } else if (result.success) {
      toast.success('签到成功！');
    } else {
      toast.error(result.message);
    }

    setTimeout(() => {
      setShowResult(false);
      if (mode === 'scan') {
        startScanner();
      }
    }, 3000);
  };

  const handleManualSubmit = () => {
    if (!manualId.trim()) {
      toast.warning('请输入预约编号或二维码内容');
      return;
    }
    handleCheckin(manualId.trim());
    setManualId('');
  };

  const getStatusBadgeVariant = (status: string): 'success' | 'warning' | 'danger' | 'info' | 'gray' | 'primary' => {
    if (status === 'checked_in' || status === 'completed') return 'success';
    if (status === 'confirmed') return 'info';
    if (status === 'pending') return 'warning';
    if (status === 'cancelled' || status === 'rejected') return 'gray';
    if (status === 'expired') return 'danger';
    return 'primary';
  };

  const filteredAppointments = todayAppointments.sort((a, b) => {
    if (a.status === 'checked_in' && b.status !== 'checked_in') return -1;
    if (a.status !== 'checked_in' && b.status === 'checked_in') return 1;
    return a.timeSlot.localeCompare(b.timeSlot);
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-primary-900 to-gray-900 text-white">
      <ToastContainer />

      <header className="border-b border-white/10 backdrop-blur-xl bg-black/30">
        <div className="max-w-[1800px] mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-400 flex items-center justify-center shadow-lg shadow-primary-500/30">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-wide">智能访客签到终端</h1>
              <p className="text-sm text-white/50">Visitor Check-in Terminal</p>
            </div>
          </div>

          <div className="flex items-center gap-8">
            <div className="text-right">
              <div className="text-3xl font-bold font-mono tracking-wider">
                {currentTime.toLocaleTimeString('zh-CN', { hour12: false })}
              </div>
              <div className="text-sm text-white/50">
                {currentTime.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
              </div>
            </div>

            <button
              onClick={() => { fetchToday(); fetchStats(); }}
              className="w-12 h-12 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1800px] mx-auto p-8">
        <div className="grid grid-cols-12 gap-6 h-[calc(100vh-160px)]">
          <div className="col-span-8 space-y-6">
            <div className="grid grid-cols-4 gap-4">
              <Card glass className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/60 text-sm">今日预约</p>
                    <p className="text-4xl font-bold mt-1">{checkinStats?.total || 0}</p>
                  </div>
                  <div className="w-14 h-14 rounded-2xl bg-blue-500/20 flex items-center justify-center">
                    <Users className="w-7 h-7 text-blue-400" />
                  </div>
                </div>
              </Card>
              <Card glass className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/60 text-sm">已签到</p>
                    <p className="text-4xl font-bold mt-1 text-green-400">{checkinStats?.checkedIn || 0}</p>
                  </div>
                  <div className="w-14 h-14 rounded-2xl bg-green-500/20 flex items-center justify-center">
                    <UserCheck className="w-7 h-7 text-green-400" />
                  </div>
                </div>
              </Card>
              <Card glass className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/60 text-sm">待签到</p>
                    <p className="text-4xl font-bold mt-1 text-amber-400">{checkinStats?.pending || 0}</p>
                  </div>
                  <div className="w-14 h-14 rounded-2xl bg-amber-500/20 flex items-center justify-center">
                    <Clock className="w-7 h-7 text-amber-400" />
                  </div>
                </div>
              </Card>
              <Card glass className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/60 text-sm">已过期</p>
                    <p className="text-4xl font-bold mt-1 text-red-400">{checkinStats?.expired || 0}</p>
                  </div>
                  <div className="w-14 h-14 rounded-2xl bg-red-500/20 flex items-center justify-center">
                    <UserX className="w-7 h-7 text-red-400" />
                  </div>
                </div>
              </Card>
            </div>

            <Card glass className="flex-1 overflow-hidden flex flex-col">
              <div className="p-6 border-b border-white/10 flex items-center justify-between">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary-400" />
                  今日预约列表
                </h2>
                <Badge variant="primary" dot>
                  共 {todayAppointments.length} 条记录
                </Badge>
              </div>
              <div className="flex-1 overflow-auto scrollbar-thin p-4">
                {todayAppointments.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-white/40">
                    <Users className="w-16 h-16 mb-4" />
                    <p className="text-lg">暂无今日预约记录</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredAppointments.map((appt: Appointment) => (
                      <div
                        key={appt.id}
                        className={`p-4 rounded-xl border transition-all ${
                          appt.status === 'checked_in'
                            ? 'bg-green-500/10 border-green-500/30'
                            : appt.status === 'expired'
                            ? 'bg-red-500/10 border-red-500/30'
                            : 'bg-white/5 border-white/10 hover:bg-white/10'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold ${
                              appt.status === 'checked_in'
                                ? 'bg-green-500/20 text-green-400'
                                : appt.status === 'expired'
                                ? 'bg-red-500/20 text-red-400'
                                : 'bg-primary-500/20 text-primary-400'
                            }`}>
                              {appt.visitorName.charAt(0)}
                            </div>
                            <div>
                              <div className="flex items-center gap-3">
                                <span className="text-lg font-semibold">{appt.visitorName}</span>
                                <Badge variant={getStatusBadgeVariant(appt.status)} dot>
                                  {getAppointmentStatusLabel(appt.status)}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-4 mt-1 text-sm text-white/60">
                                <span className="flex items-center gap-1">
                                  <Building2 className="w-3.5 h-3.5" />
                                  {appt.visitorCompany}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Users className="w-3.5 h-3.5" />
                                  受访者：{appt.employeeName}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Phone className="w-3.5 h-3.5" />
                                  {appt.departmentName}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-mono font-bold">{appt.timeSlot}</div>
                            {appt.checkinTime && (
                              <div className="text-xs text-green-400 mt-1">
                                签到：{formatTime(appt.checkinTime)}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          </div>

          <div className="col-span-4 flex flex-col gap-6">
            <Card glass className="flex-1 flex flex-col">
              <div className="p-6 border-b border-white/10">
                <div className="flex rounded-xl bg-white/5 p-1">
                  <button
                    onClick={() => setMode('scan')}
                    className={`flex-1 py-3 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                      mode === 'scan'
                        ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    <QrCode className="w-5 h-5" />
                    扫码签到
                  </button>
                  <button
                    onClick={() => setMode('manual')}
                    className={`flex-1 py-3 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                      mode === 'manual'
                        ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    <Keyboard className="w-5 h-5" />
                    手动输入
                  </button>
                </div>
              </div>

              <div className="flex-1 p-6 flex flex-col">
                {mode === 'scan' ? (
                  <div className="flex-1 flex flex-col">
                    <div className="relative aspect-square rounded-2xl bg-black/50 border-2 border-dashed border-white/20 overflow-hidden mb-4">
                      <div id="qr-reader" className="w-full h-full" />
                      {!scanning && !cameraError && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-white/50">
                          <QrCode className="w-20 h-20 mb-4" />
                          <p className="text-lg">正在启动摄像头...</p>
                        </div>
                      )}
                      {cameraError && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-red-400 p-6 text-center">
                          <AlertTriangle className="w-16 h-16 mb-4" />
                          <p className="text-base mb-4">{cameraError}</p>
                          <Button variant="secondary" onClick={() => setMode('manual')}>
                            切换手动输入
                          </Button>
                        </div>
                      )}
                    </div>
                    <p className="text-center text-white/50 text-sm">
                      请将访客二维码对准扫描区域
                    </p>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col">
                    <div className="flex-1 flex flex-col items-center justify-center">
                      <div className="w-28 h-28 rounded-3xl bg-primary-500/20 flex items-center justify-center mb-6">
                        <Keyboard className="w-14 h-14 text-primary-400" />
                      </div>
                      <p className="text-lg font-semibold mb-2">手动输入预约编号</p>
                      <p className="text-sm text-white/50 mb-6">
                        输入预约编号或二维码内容进行签到
                      </p>
                      <div className="w-full space-y-4">
                        <Input
                          placeholder="请输入预约编号或二维码内容"
                          value={manualId}
                          onChange={(e) => setManualId(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleManualSubmit()}
                          className="!bg-white/10 !border-white/20 !text-white !placeholder-white/40 !text-lg !py-4"
                        />
                        <Button
                          size="lg"
                          className="w-full !py-4 text-base"
                          onClick={handleManualSubmit}
                          disabled={loading || !manualId.trim()}
                        >
                          {loading ? <Loading size="sm" /> : null}
                          {loading ? '处理中...' : '确认签到'}
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {showResult && currentResult && (
              <div
                className={`rounded-2xl p-6 border-2 transition-all animate-slide-up ${
                  currentResult.success
                    ? 'bg-green-500/20 border-green-500/50'
                    : currentResult.isBlacklisted
                    ? 'bg-red-500/20 border-red-500/50 animate-pulse'
                    : 'bg-amber-500/20 border-amber-500/50'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0 ${
                    currentResult.success
                      ? 'bg-green-500'
                      : currentResult.isBlacklisted
                      ? 'bg-red-500'
                      : 'bg-amber-500'
                  }`}>
                    {currentResult.success ? (
                      <CheckCircle2 className="w-8 h-8 text-white" />
                    ) : (
                      <XCircle className="w-8 h-8 text-white" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold mb-1">
                      {currentResult.success
                        ? '签到成功'
                        : currentResult.isBlacklisted
                        ? '⚠️ 黑名单告警'
                        : '签到失败'}
                    </h3>
                    <p className="text-sm text-white/70">{currentResult.message}</p>
                    {currentResult.appointment && (
                      <div className="mt-3 space-y-1 text-sm">
                        <p>访客：<span className="font-semibold">{currentResult.appointment.visitorName}</span></p>
                        <p>受访者：{currentResult.appointment.employeeName} · {currentResult.appointment.departmentName}</p>
                        <p>时间：{currentResult.appointment.appointmentDate} {currentResult.appointment.timeSlot}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal
        open={showAlertModal}
        onClose={() => setShowAlertModal(false)}
        variant="danger"
        size="lg"
        title="黑名单安全告警"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowAlertModal(false)}>
              稍后处理
            </Button>
            <Button
              variant="danger"
              leftIcon={<Bell className="w-4 h-4" />}
              onClick={() => {
                toast.success('已通知安保人员');
                setShowAlertModal(false);
              }}
            >
              通知安保人员
            </Button>
          </>
        }
      >
        {currentResult?.blacklistMatch && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800">
              <div className="flex items-center gap-3 mb-3">
                <AlertTriangle className="w-6 h-6 text-red-500" />
                <span className="font-semibold text-red-700 dark:text-red-400">
                  检测到黑名单人员，请立即处理！
                </span>
              </div>
              <p className="text-sm text-red-600 dark:text-red-300">
                风险等级：<Badge variant="danger">
                  {currentResult.blacklistMatch.item.riskLevel === 'critical'
                    ? '极高风险'
                    : currentResult.blacklistMatch.item.riskLevel === 'high'
                    ? '高风险'
                    : currentResult.blacklistMatch.item.riskLevel === 'medium'
                    ? '中风险'
                    : '低风险'}
                </Badge>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-gray-50 dark:bg-primary-700/50">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">访客姓名</p>
                <p className="text-base font-semibold">{currentResult.blacklistMatch.item.visitorName}</p>
              </div>
              <div className="p-4 rounded-xl bg-gray-50 dark:bg-primary-700/50">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">匹配字段</p>
                <p className="text-base font-semibold">
                  {currentResult.blacklistMatch.matchField === 'name' ? '姓名' :
                    currentResult.blacklistMatch.matchField === 'idCard' ? '身份证' : '手机号'}
                </p>
              </div>
              <div className="col-span-2 p-4 rounded-xl bg-gray-50 dark:bg-primary-700/50">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">黑名单原因</p>
                <p className="text-base">{currentResult.blacklistMatch.item.reason}</p>
              </div>
            </div>

            {currentResult.appointment && (
              <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                <p className="text-sm font-medium text-amber-700 dark:text-amber-400 mb-2">
                  当前预约信息
                </p>
                <p className="text-sm text-amber-600 dark:text-amber-300">
                  预约时间：{currentResult.appointment.appointmentDate} {currentResult.appointment.timeSlot}
                </p>
                <p className="text-sm text-amber-600 dark:text-amber-300">
                  受访者：{currentResult.appointment.employeeName} · {currentResult.appointment.departmentName}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
