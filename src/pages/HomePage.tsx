import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  ScanLine,
  Shield,
  BarChart3,
  ArrowRight,
  UserPlus,
  Users,
  CheckCircle2,
  Sparkles,
  QrCode,
  Clock,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react';
import { Button, Card, Badge } from '@/components/ui';

const features = [
  {
    icon: CalendarCheck,
    title: '在线预约',
    description: '访客可通过移动端或网页端在线预约，填写基本信息、选择受访人和时间，实时校验日程冲突，预约更高效便捷。',
    gradient: 'from-blue-500 to-cyan-400',
  },
  {
    icon: ScanLine,
    title: '快速签到',
    description: '支持二维码扫码签到和手动输入两种模式，自动识别访客身份，秒级完成签到，大幅缩短前台等待时间。',
    gradient: 'from-green-500 to-emerald-400',
  },
  {
    icon: Shield,
    title: '安全管控',
    description: '内置黑名单管理系统，自动识别风险人员并实时告警，联动安保工单，全方位保障企业安全。',
    gradient: 'from-red-500 to-rose-400',
  },
  {
    icon: BarChart3,
    title: '数据统计',
    description: '多维度访客数据统计分析，包括部门访客分布、高峰时段分析、到访趋势等，辅助企业决策优化。',
    gradient: 'from-purple-500 to-violet-400',
  },
];

const steps = [
  {
    step: '01',
    title: '在线预约',
    description: '填写访客信息，选择受访人和时间',
    icon: UserPlus,
  },
  {
    step: '02',
    title: '获取凭证',
    description: '预约成功后获取专属二维码凭证',
    icon: QrCode,
  },
  {
    step: '03',
    title: '快速签到',
    description: '到达前台扫码或手动输入，快速完成签到',
    icon: CheckCircle2,
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-700 via-primary-600 to-primary-500 overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="absolute top-1/2 -left-40 w-96 h-96 rounded-full bg-blue-400/20 blur-3xl" />
        <div className="absolute -bottom-40 right-1/3 w-96 h-96 rounded-full bg-purple-400/10 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
          backgroundSize: '40px 40px',
        }} />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center justify-between py-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">访客管理系统</h1>
              <p className="text-xs text-white/60">Smart Visitor Management</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/checkin">
              <Button variant="ghost" className="text-white hover:bg-white/10">
                <ScanLine className="w-4 h-4 mr-2" />
                签到终端
              </Button>
            </Link>
            <Link to="/appointment">
              <Button variant="secondary" size="md">
                立即预约
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </nav>

        <section className="py-20 lg:py-28">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white/90 text-sm mb-8 animate-fade-in">
              <Sparkles className="w-4 h-4" />
              全新智能访客管理体验
              <Badge variant="success" className="ml-1">NEW</Badge>
            </div>

            <h1 className="text-5xl lg:text-7xl font-bold text-white leading-tight mb-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
              智能访客
              <br />
              <span className="bg-gradient-to-r from-cyan-200 via-blue-200 to-purple-200 bg-clip-text text-transparent">
                管理系统
              </span>
            </h1>

            <p className="text-xl text-white/80 mb-10 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '0.2s' }}>
              高效、安全、智能的一站式访客管理解决方案，助力企业提升接待效率，保障办公安全
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '0.3s' }}>
              <Link to="/appointment" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-base shadow-2xl shadow-cyan-500/30 hover:shadow-cyan-400/40">
                  <CalendarCheck className="w-5 h-5 mr-2" />
                  立即预约来访
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link to="/checkin" className="w-full sm:w-auto">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto h-14 px-8 text-base bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20">
                  <ScanLine className="w-5 h-5 mr-2" />
                  前往签到终端
                </Button>
              </Link>
            </div>

            <div className="mt-16 grid grid-cols-3 gap-8 max-w-2xl mx-auto animate-fade-in" style={{ animationDelay: '0.5s' }}>
              {[
                { value: '10000+', label: '累计访客' },
                { value: '99.9%', label: '识别准确率' },
                { value: '<3s', label: '平均签到时间' },
              ].map((stat, idx) => (
                <div key={idx} className="text-center">
                  <div className="text-3xl lg:text-4xl font-bold text-white mb-1">{stat.value}</div>
                  <div className="text-sm text-white/60">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="text-center mb-14">
            <Badge variant="primary" className="bg-white/10 text-white border-white/20 mb-4">核心功能</Badge>
            <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">全方位访客管理能力</h2>
            <p className="text-white/70 max-w-2xl mx-auto">
              从预约到签到，从安全管控到数据分析，覆盖访客管理全流程
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, idx) => (
              <Card
                key={idx}
                glass
                hover
                className="p-6 group animate-slide-up"
                style={{ animationDelay: `${0.1 * idx}s` }}
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform`}>
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-white/70 leading-relaxed">{feature.description}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="py-16">
          <div className="text-center mb-14">
            <Badge variant="primary" className="bg-white/10 text-white border-white/20 mb-4">使用流程</Badge>
            <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">简单三步，快速完成</h2>
            <p className="text-white/70 max-w-2xl mx-auto">
              无需复杂操作，轻松完成访客预约与签到
            </p>
          </div>

          <div className="relative max-w-5xl mx-auto">
            <div className="absolute top-24 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-transparent via-white/30 to-transparent hidden lg:block" />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {steps.map((s, idx) => (
                <div key={idx} className="relative" style={{ animationDelay: `${0.15 * idx}s` }}>
                  <Card glass className="p-8 text-center animate-slide-up">
                    <div className="relative inline-block mb-6">
                      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-400 to-cyan-400 flex items-center justify-center shadow-xl shadow-cyan-500/20 mx-auto">
                        <s.icon className="w-10 h-10 text-white" />
                      </div>
                      <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-white text-primary-600 text-sm font-bold flex items-center justify-center shadow-lg">
                        {s.step}
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">{s.title}</h3>
                    <p className="text-white/70 text-sm">{s.description}</p>
                  </Card>

                  {idx < steps.length - 1 && (
                    <div className="hidden lg:flex absolute top-24 -right-4 z-10 w-8 h-8 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 items-center justify-center">
                      <ArrowRight className="w-4 h-4 text-white/70" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16">
          <Card glass className="p-10 lg:p-14">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <Badge variant="success" className="bg-green-500/20 text-green-300 border-green-500/30 mb-4">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  立即体验
                </Badge>
                <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
                  准备好升级您的访客管理了吗？
                </h2>
                <p className="text-white/70 mb-8 leading-relaxed">
                  现在开始使用智能访客管理系统，让访客接待更高效、更安全。无论是大型企业还是中小企业，都能获得专业级的访客管理体验。
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link to="/appointment">
                    <Button size="lg" className="w-full sm:w-auto h-12 px-6">
                      <UserPlus className="w-4 h-4 mr-2" />
                      开始预约
                    </Button>
                  </Link>
                  <Link to="/checkin">
                    <Button variant="secondary" size="lg" className="w-full sm:w-auto h-12 px-6 bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20">
                      <ScanLine className="w-4 h-4 mr-2" />
                      进入签到
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Card glass className="p-5">
                  <Clock className="w-6 h-6 text-cyan-400 mb-3" />
                  <h4 className="font-semibold text-white mb-1">实时同步</h4>
                  <p className="text-xs text-white/60">预约信息实时同步，数据永不丢失</p>
                </Card>
                <Card glass className="p-5">
                  <Shield className="w-6 h-6 text-green-400 mb-3" />
                  <h4 className="font-semibold text-white mb-1">安全加密</h4>
                  <p className="text-xs text-white/60">访客数据加密存储，保护隐私安全</p>
                </Card>
                <Card glass className="p-5">
                  <Users className="w-6 h-6 text-purple-400 mb-3" />
                  <h4 className="font-semibold text-white mb-1">多人协作</h4>
                  <p className="text-xs text-white/60">多终端多角色协同，高效配合</p>
                </Card>
                <Card glass className="p-5">
                  <BarChart3 className="w-6 h-6 text-amber-400 mb-3" />
                  <h4 className="font-semibold text-white mb-1">智能分析</h4>
                  <p className="text-xs text-white/60">多维度数据分析，洞察访客趋势</p>
                </Card>
              </div>
            </div>
          </Card>
        </section>

        <footer className="py-10 border-t border-white/10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20">
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg font-bold text-white">访客管理系统</span>
              </div>
              <p className="text-sm text-white/60 leading-relaxed">
                专业的智能访客管理解决方案，为企业提供安全、高效、便捷的访客管理服务。
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">快速链接</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/" className="text-white/60 hover:text-white transition-colors">首页</Link></li>
                <li><Link to="/appointment" className="text-white/60 hover:text-white transition-colors">访客预约</Link></li>
                <li><Link to="/checkin" className="text-white/60 hover:text-white transition-colors">签到终端</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">联系我们</h4>
              <ul className="space-y-3 text-sm text-white/60">
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  400-888-8888
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  contact@company.com
                </li>
                <li className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  北京市朝阳区科技园区A座
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">扫码预约</h4>
              <div className="w-28 h-28 rounded-xl bg-white p-2 flex items-center justify-center">
                <div className="w-full h-full bg-gray-200 rounded-lg flex items-center justify-center">
                  <QrCode className="w-16 h-16 text-gray-500" />
                </div>
              </div>
              <p className="text-xs text-white/50 mt-2">扫码快速预约来访</p>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-white/50">
              © 2026 智能访客管理系统. All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-sm text-white/50">
              <a href="#" className="hover:text-white transition-colors">服务条款</a>
              <a href="#" className="hover:text-white transition-colors">隐私政策</a>
              <a href="#" className="hover:text-white transition-colors">帮助中心</a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
