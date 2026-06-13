import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  User,
  Phone,
  Building2,
  CreditCard,
  FileText,
  Users,
  Calendar,
  Clock,
  ChevronRight,
  ChevronLeft,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { Button, Card, Input, Select, Badge, Loading, ToastContainer, toast } from '@/components/ui';
import { useAppointmentStore } from '@/stores/appointmentStore';
import { departmentsData, employeesData } from '@/data/mockData';
import { isValidPhone, formatDate, getTimeSlots } from '@/utils/helpers';
import type { ConflictResult, TimeSlot } from '@/types';

interface VisitorForm {
  visitorName: string;
  visitorPhone: string;
  visitorCompany: string;
  visitorIdCard: string;
  purpose: string;
}

interface ScheduleForm {
  departmentId: string;
  employeeId: string;
  appointmentDate: string;
  timeSlot: string;
}

export default function VisitorAppointment() {
  const navigate = useNavigate();
  const { createAppointment, checkConflict, getAlternativeSlots, loading } = useAppointmentStore();

  const [step, setStep] = useState(1);
  const [visitorForm, setVisitorForm] = useState<VisitorForm>({
    visitorName: '',
    visitorPhone: '',
    visitorCompany: '',
    visitorIdCard: '',
    purpose: '',
  });
  const [scheduleForm, setScheduleForm] = useState<ScheduleForm>({
    departmentId: '',
    employeeId: '',
    appointmentDate: formatDate(new Date()),
    timeSlot: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [conflict, setConflict] = useState<ConflictResult | null>(null);
  const [alternativeSlots, setAlternativeSlots] = useState<TimeSlot[]>([]);
  const [checkingConflict, setCheckingConflict] = useState(false);

  const departmentOptions = departmentsData.map((d) => ({
    value: d.id,
    label: d.name,
  }));

  const employeeOptions = employeesData
    .filter((e) => !scheduleForm.departmentId || e.departmentId === scheduleForm.departmentId)
    .map((e) => ({
      value: e.id,
      label: `${e.name} - ${e.position}`,
    }));

  const minDate = formatDate(new Date());
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + 30);

  const validateStep1 = useCallback(() => {
    const newErrors: Record<string, string> = {};
    if (!visitorForm.visitorName.trim()) newErrors.visitorName = '请输入访客姓名';
    if (!visitorForm.visitorPhone.trim()) {
      newErrors.visitorPhone = '请输入手机号';
    } else if (!isValidPhone(visitorForm.visitorPhone)) {
      newErrors.visitorPhone = '手机号格式不正确';
    }
    if (!visitorForm.visitorCompany.trim()) newErrors.visitorCompany = '请输入公司名称';
    if (visitorForm.visitorIdCard && visitorForm.visitorIdCard.length < 15) {
      newErrors.visitorIdCard = '身份证号格式不正确';
    }
    if (!visitorForm.purpose.trim()) newErrors.purpose = '请输入来访事由';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [visitorForm]);

  const validateStep2 = useCallback(() => {
    const newErrors: Record<string, string> = {};
    if (!scheduleForm.departmentId) newErrors.departmentId = '请选择部门';
    if (!scheduleForm.employeeId) newErrors.employeeId = '请选择受访者';
    if (!scheduleForm.appointmentDate) newErrors.appointmentDate = '请选择日期';
    if (!scheduleForm.timeSlot) newErrors.timeSlot = '请选择时段';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [scheduleForm]);

  useEffect(() => {
    if (
      step === 2 &&
      scheduleForm.employeeId &&
      scheduleForm.appointmentDate &&
      scheduleForm.timeSlot
    ) {
      setCheckingConflict(true);
      checkConflict(scheduleForm.employeeId, scheduleForm.appointmentDate, scheduleForm.timeSlot)
        .then((result) => {
          setConflict(result);
          if (result.hasConflict) {
            return getAlternativeSlots(scheduleForm.employeeId, scheduleForm.appointmentDate);
          }
          return [];
        })
        .then((slots) => {
          setAlternativeSlots(slots);
        })
        .finally(() => {
          setCheckingConflict(false);
        });
    } else {
      setConflict(null);
      setAlternativeSlots([]);
    }
  }, [step, scheduleForm.employeeId, scheduleForm.appointmentDate, scheduleForm.timeSlot, checkConflict, getAlternativeSlots]);

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
      setErrors({});
    }
  };

  const handlePrev = () => {
    if (step === 2) {
      setStep(1);
      setErrors({});
    }
  };

  const handleSubmit = async () => {
    if (!validateStep2()) return;
    if (conflict?.hasConflict) {
      toast.error('当前时段存在冲突，请选择其他时段');
      return;
    }

    try {
      const result = await createAppointment({
        ...visitorForm,
        ...scheduleForm,
      });
      toast.success('预约提交成功！');
      setTimeout(() => {
        navigate(`/appointment/success/${result.id}`);
      }, 800);
    } catch (err) {
      toast.error('预约提交失败，请重试');
    }
  };

  const handleSlotClick = (slot: TimeSlot) => {
    if (!slot.available) return;
    setScheduleForm((prev) => ({ ...prev, timeSlot: slot.time }));
  };

  const handleDepartmentChange = (value: string) => {
    setScheduleForm((prev) => ({
      ...prev,
      departmentId: value,
      employeeId: '',
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-700 via-primary-600 to-primary-500 py-8 px-4">
      <ToastContainer />
      {loading && <Loading fullscreen text="提交中..." />}

      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm text-white/90 text-sm mb-4">
            <Sparkles className="w-4 h-4" />
            在线预约 · 便捷高效
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">访客在线预约</h1>
          <p className="text-white/80">填写信息，快速完成访客预约登记</p>
        </div>

        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-2">
            {[1, 2].map((s) => (
              <div key={s} className="flex items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 ${
                    step >= s
                      ? 'bg-white text-primary-600 shadow-lg'
                      : 'bg-white/20 text-white/60'
                  }`}
                >
                  {step > s ? <CheckCircle2 className="w-5 h-5" /> : s}
                </div>
                <span
                  className={`ml-2 text-sm font-medium ${
                    step >= s ? 'text-white' : 'text-white/50'
                  }`}
                >
                  {s === 1 ? '访客信息' : '预约信息'}
                </span>
                {s < 2 && (
                  <div
                    className={`w-16 h-0.5 mx-2 rounded transition-all duration-300 ${
                      step > s ? 'bg-white' : 'bg-white/20'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        <Card className="shadow-2xl animate-slide-up">
          <Card.Body className="p-8">
            {step === 1 && (
              <div className="space-y-5">
                <h2 className="text-xl font-semibold text-primary-700 dark:text-white flex items-center gap-2 mb-6">
                  <User className="w-5 h-5 text-primary-500" />
                  访客基本信息
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <Input
                    label="访客姓名 *"
                    placeholder="请输入姓名"
                    name="visitorName"
                    value={visitorForm.visitorName}
                    onChange={(e) => setVisitorForm({ ...visitorForm, visitorName: e.target.value })}
                    leftIcon={<User className="w-4 h-4" />}
                    error={errors.visitorName}
                  />
                  <Input
                    label="手机号码 *"
                    placeholder="请输入手机号"
                    name="visitorPhone"
                    value={visitorForm.visitorPhone}
                    onChange={(e) => setVisitorForm({ ...visitorForm, visitorPhone: e.target.value })}
                    leftIcon={<Phone className="w-4 h-4" />}
                    error={errors.visitorPhone}
                  />
                  <Input
                    label="公司名称 *"
                    placeholder="请输入公司名称"
                    name="visitorCompany"
                    value={visitorForm.visitorCompany}
                    onChange={(e) => setVisitorForm({ ...visitorForm, visitorCompany: e.target.value })}
                    leftIcon={<Building2 className="w-4 h-4" />}
                    error={errors.visitorCompany}
                  />
                  <Input
                    label="身份证号"
                    placeholder="选填，用于快速签到"
                    name="visitorIdCard"
                    value={visitorForm.visitorIdCard}
                    onChange={(e) => setVisitorForm({ ...visitorForm, visitorIdCard: e.target.value })}
                    leftIcon={<CreditCard className="w-4 h-4" />}
                    error={errors.visitorIdCard}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-primary-700 dark:text-gray-200 mb-1.5">
                    来访事由 *
                  </label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-3 text-gray-400 w-4 h-4" />
                    <textarea
                      name="purpose"
                      rows={4}
                      placeholder="请详细描述来访事由，如商务洽谈、面试、项目对接等"
                      value={visitorForm.purpose}
                      onChange={(e) => setVisitorForm({ ...visitorForm, purpose: e.target.value })}
                      className={`w-full pl-10 pr-3 py-2 rounded-lg border bg-white dark:bg-primary-900 text-primary-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-sm resize-none ${
                        errors.purpose ? 'border-red-400 focus:ring-red-500' : 'border-gray-200 dark:border-primary-700'
                      }`}
                    />
                  </div>
                  {errors.purpose && <p className="mt-1 text-xs text-red-500">{errors.purpose}</p>}
                </div>

                <div className="flex justify-end pt-4">
                  <Button size="lg" rightIcon={<ChevronRight className="w-4 h-4" />} onClick={handleNext}>
                    下一步
                  </Button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <h2 className="text-xl font-semibold text-primary-700 dark:text-white flex items-center gap-2 mb-6">
                  <Calendar className="w-5 h-5 text-primary-500" />
                  选择受访者与时间
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <Select
                    label="选择部门 *"
                    placeholder="请选择部门"
                    name="departmentId"
                    value={scheduleForm.departmentId}
                    onChange={(e) => handleDepartmentChange(e.target.value)}
                    options={departmentOptions}
                    leftIcon={<Building2 className="w-4 h-4" />}
                    error={errors.departmentId}
                  />
                  <Select
                    label="选择受访者 *"
                    placeholder={scheduleForm.departmentId ? '请选择受访者' : '请先选择部门'}
                    name="employeeId"
                    value={scheduleForm.employeeId}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, employeeId: e.target.value })}
                    options={employeeOptions}
                    leftIcon={<Users className="w-4 h-4" />}
                    error={errors.employeeId}
                    disabled={!scheduleForm.departmentId}
                  />
                  <Input
                    type="date"
                    label="预约日期 *"
                    name="appointmentDate"
                    value={scheduleForm.appointmentDate}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, appointmentDate: e.target.value })}
                    min={minDate}
                    max={formatDate(maxDate)}
                    leftIcon={<Calendar className="w-4 h-4" />}
                    error={errors.appointmentDate}
                  />
                  <Select
                    label="预约时段 *"
                    placeholder="请选择时段"
                    name="timeSlot"
                    value={scheduleForm.timeSlot}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, timeSlot: e.target.value })}
                    options={getTimeSlots().map((t) => ({ value: t, label: t }))}
                    leftIcon={<Clock className="w-4 h-4" />}
                    error={errors.timeSlot}
                  />
                </div>

                {checkingConflict && (
                  <div className="flex items-center gap-2 p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300">
                    <Loading size="sm" />
                    <span className="text-sm">正在检查日程冲突...</span>
                  </div>
                )}

                {!checkingConflict && conflict?.hasConflict && (
                  <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-red-700 dark:text-red-400">日程冲突提醒</p>
                        <p className="text-sm text-red-600 dark:text-red-300 mt-1">{conflict.conflictReason}</p>
                      </div>
                    </div>
                  </div>
                )}

                {!checkingConflict && conflict && !conflict.hasConflict && scheduleForm.timeSlot && (
                  <div className="flex items-center gap-2 p-4 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300">
                    <CheckCircle2 className="w-5 h-5" />
                    <span className="text-sm font-medium">该时段可预约</span>
                  </div>
                )}

                {alternativeSlots.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-primary-700 dark:text-gray-200 mb-3">
                      可替代时段：
                    </p>
                    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                      {alternativeSlots.map((slot) => (
                        <button
                          key={slot.time}
                          onClick={() => handleSlotClick(slot)}
                          disabled={!slot.available}
                          className={`px-2 py-2 rounded-lg text-xs font-medium transition-all ${
                            scheduleForm.timeSlot === slot.time
                              ? 'bg-primary-600 text-white shadow-md'
                              : slot.available
                              ? 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900/50 border border-green-200 dark:border-green-800'
                              : 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed line-through'
                          }`}
                          title={slot.conflictReason}
                        >
                          {slot.time}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-4 mt-3 text-xs text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded bg-green-100 dark:bg-green-900/30 border border-green-200 dark:border-green-800" />
                        可选
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded bg-gray-100 dark:bg-gray-800" />
                        不可选
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded bg-primary-600" />
                        已选择
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex justify-between pt-4">
                  <Button variant="secondary" leftIcon={<ChevronLeft className="w-4 h-4" />} onClick={handlePrev}>
                    上一步
                  </Button>
                  <Button size="lg" onClick={handleSubmit} disabled={conflict?.hasConflict || loading}>
                    提交预约
                  </Button>
                </div>
              </div>
            )}
          </Card.Body>
        </Card>

        <div className="mt-8 text-center">
          <div className="inline-flex items-center gap-6 p-4 rounded-xl bg-white/5 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-white/70 text-sm">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                <QRCodeSVG value="security" size={16} bgColor="transparent" fgColor="#ffffff" />
              </div>
              <span>扫码签到</span>
            </div>
            <div className="flex items-center gap-2 text-white/70 text-sm">
              <Badge variant="success" dot>
                实时校验
              </Badge>
              <span>智能冲突检测</span>
            </div>
            <div className="flex items-center gap-2 text-white/70 text-sm">
              <CheckCircle2 className="w-4 h-4" />
              <span>安全加密</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
