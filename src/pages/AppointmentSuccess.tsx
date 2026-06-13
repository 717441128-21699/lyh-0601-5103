import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import {
  CheckCircle2,
  Copy,
  Download,
  Home,
  Calendar,
  User,
  Building2,
  Clock,
  MapPin,
  Share2,
  PartyPopper,
} from 'lucide-react';
import { Button, Card, Loading, ToastContainer, toast } from '@/components/ui';
import { useAppointmentStore } from '@/stores/appointmentStore';
import { formatDateTime } from '@/utils/helpers';

export default function AppointmentSuccess() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { fetchById, currentAppointment, loading } = useAppointmentStore();
  const qrRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (id) {
      fetchById(id);
    }
  }, [id, fetchById]);

  const handleCopyLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      toast.success('链接已复制到剪贴板');
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleDownloadQR = () => {
    const canvas = qrRef.current?.querySelector('canvas');
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = `访客预约二维码_${currentAppointment?.visitorName || 'visitor'}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    toast.success('二维码已下载');
  };

  if (loading || !currentAppointment) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-50 dark:from-primary-900 dark:to-primary-800">
        <Loading size="lg" text="加载中..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 dark:from-primary-900 dark:via-primary-800 dark:to-primary-900 py-12 px-4">
      <ToastContainer />

      <div className="max-w-lg mx-auto">
        <div className="relative">
          <div className="absolute -top-10 left-1/2 -translate-x-1/2 z-10">
            <div className="relative animate-bounce" style={{ animationDuration: '2s' }}>
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-2xl shadow-green-200 dark:shadow-green-900/50">
                <CheckCircle2 className="w-14 h-14 text-white" />
              </div>
              <div className="absolute -top-2 -right-2 animate-pulse">
                <PartyPopper className="w-8 h-8 text-yellow-400" />
              </div>
              <div className="absolute -bottom-1 -left-2 animate-pulse" style={{ animationDelay: '0.5s' }}>
                <PartyPopper className="w-6 h-6 text-pink-400 rotate-[-30deg]" />
              </div>
            </div>
          </div>

          <Card className="pt-20 shadow-2xl animate-slide-up">
            <Card.Body className="text-center px-8 pb-8">
              <h1 className="text-2xl font-bold text-primary-700 dark:text-white mb-2">
                预约提交成功！
              </h1>
              <p className="text-gray-500 dark:text-gray-400 mb-6">
                请保存二维码作为签到凭证
              </p>

              <div
                ref={qrRef}
                className="inline-block p-6 bg-white rounded-2xl border-4 border-dashed border-green-200 dark:border-green-800 mb-6 animate-fade-in"
                style={{ animationDelay: '0.3s' }}
              >
                <QRCodeCanvas
                  value={currentAppointment.qrCode}
                  size={220}
                  level="H"
                  includeMargin={false}
                  bgColor="#ffffff"
                  fgColor="#1e3a5f"
                />
                <div className="mt-4">
                  <p className="text-xs text-gray-400 mb-1">预约编号</p>
                  <p className="text-sm font-mono text-primary-600 dark:text-primary-300 tracking-wider">
                    {currentAppointment.qrCode}
                  </p>
                </div>
              </div>

              <div className="text-left space-y-4 p-5 rounded-xl bg-gray-50 dark:bg-primary-700/50 mb-6 animate-fade-in" style={{ animationDelay: '0.5s' }}>
                <h3 className="font-semibold text-primary-700 dark:text-white mb-4 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary-500" />
                  预约详情
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center flex-shrink-0">
                      <User className="w-4 h-4 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 dark:text-gray-500">访客姓名</p>
                      <p className="text-sm font-medium text-primary-700 dark:text-white">{currentAppointment.visitorName}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/50 flex items-center justify-center flex-shrink-0">
                      <User className="w-4 h-4 text-purple-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 dark:text-gray-500">受访者</p>
                      <p className="text-sm font-medium text-primary-700 dark:text-white">{currentAppointment.employeeName}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-900/50 flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-4 h-4 text-green-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 dark:text-gray-500">所属部门</p>
                      <p className="text-sm font-medium text-primary-700 dark:text-white">{currentAppointment.departmentName}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center flex-shrink-0">
                      <Clock className="w-4 h-4 text-amber-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 dark:text-gray-500">预约时间</p>
                      <p className="text-sm font-medium text-primary-700 dark:text-white">
                        {currentAppointment.appointmentDate} {currentAppointment.timeSlot}
                      </p>
                    </div>
                  </div>

                  <div className="col-span-2 flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-rose-100 dark:bg-rose-900/50 flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-4 h-4 text-rose-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 dark:text-gray-500">签到地点</p>
                      <p className="text-sm font-medium text-primary-700 dark:text-white">
                        公司前台 · 请出示二维码签到
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-200 dark:border-primary-600">
                  <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">来访事由</p>
                  <p className="text-sm text-primary-700 dark:text-white">{currentAppointment.purpose}</p>
                </div>

                <div className="pt-3 border-t border-gray-200 dark:border-primary-600">
                  <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">提交时间</p>
                  <p className="text-sm text-primary-700 dark:text-white">
                    {formatDateTime(currentAppointment.createdAt)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 animate-fade-in" style={{ animationDelay: '0.7s' }}>
                <Button
                  variant="secondary"
                  leftIcon={copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  onClick={handleCopyLink}
                  className="flex-col py-3 h-auto"
                >
                  <span className="text-xs">{copied ? '已复制' : '复制链接'}</span>
                </Button>
                <Button
                  variant="secondary"
                  leftIcon={<Download className="w-4 h-4" />}
                  onClick={handleDownloadQR}
                  className="flex-col py-3 h-auto"
                >
                  <span className="text-xs">下载二维码</span>
                </Button>
                <Link to="/" className="block">
                  <Button
                    variant="primary"
                    leftIcon={<Home className="w-4 h-4" />}
                    className="w-full flex-col py-3 h-auto"
                  >
                    <span className="text-xs">返回首页</span>
                  </Button>
                </Link>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-100 dark:border-primary-700">
                <div className="flex items-center justify-center gap-2 text-xs text-gray-400 dark:text-gray-500">
                  <Share2 className="w-3 h-3" />
                  <span>温馨提示：请提前10分钟到达前台，出示二维码快速签到</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </div>

        <div className="mt-8 text-center animate-fade-in" style={{ animationDelay: '0.9s' }}>
          <p className="text-sm text-gray-400 dark:text-gray-500">
            如有问题请联系前台，电话：400-888-8888
          </p>
        </div>
      </div>
    </div>
  );
}
