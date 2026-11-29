import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  CreditCard,
  DollarSign,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Lock,
  Menu,
  PhoneCall,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { RegisterCenterModal } from './RegisterCenterModal';
import { CenterLoginModal } from './CenterLoginModal';
import { LiveLeadScoringDemo } from './LiveLeadScoringDemo';
import { pricingPlans, faqs, type PlanCode } from './landingContent';
import './landing.css';

const stories = [
  {
    id: 'crm',
    number: '01',
    icon: Users,
    title: 'Theo sát từng cơ hội tuyển sinh',
    problem: 'Người quan tâm đã được tư vấn đến đâu?',
    description:
      'Tập trung hồ sơ người quan tâm, ghi nhận nguồn khách hàng và lịch sử tư vấn. Điểm AI hỗ trợ nhân viên cân nhắc thứ tự liên hệ dựa trên thông tin hiện có.',
    action: 'Thử quy trình tư vấn',
    path: '/demo/crm/leads',
    badge: 'Hỗ trợ ưu tiên tư vấn',
    tone: 'blue',
  },
  {
    id: 'finance',
    number: '02',
    icon: Wallet,
    title: 'Nắm rõ lớp học và học phí',
    problem: 'Khoản học phí nào vẫn chưa thu đủ?',
    description:
      'Theo dõi hồ sơ học viên, sĩ số lớp, phòng học, lịch dạy và công nợ học phí. Ghi nhận khoản thanh toán để đối chiếu số tiền đã thu và còn phải thu.',
    action: 'Thử kiểm tra học phí',
    path: '/demo/finance/payments',
    badge: 'Theo dõi thu và công nợ',
    tone: 'emerald',
  },
  {
    id: 'retention',
    number: '03',
    icon: BookOpen,
    title: 'Quan tâm học viên đúng lúc',
    problem: 'Học viên nào có nguy cơ nghỉ học?',
    description:
      'AI hỗ trợ nhận diện dấu hiệu nguy cơ nghỉ học từ chuyên cần, kết quả học tập và thông tin liên quan. Giáo viên cần trao đổi với học viên để xác định hướng chăm sóc phù hợp.',
    action: 'Xem tình huống chăm sóc',
    path: '/demo/ai/predictions',
    badge: 'Gợi ý chăm sóc học viên',
    tone: 'purple',
  },
];

export function LandingLogo() {
  return (
    <div className="flex items-center gap-2.5 font-bold tracking-tight text-slate-900 group whitespace-nowrap flex-shrink-0">
      <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200 flex-shrink-0">
        <GraduationCap size={20} className="stroke-[2.2]" />
      </div>
      <div className="flex flex-col leading-none whitespace-nowrap">
        <div className="flex items-center gap-1.5 text-lg font-extrabold tracking-tight">
          <span>SmartEdu</span>
          <span className="text-xs px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 font-bold tracking-wide">
            CRM
          </span>
        </div>
        <span className="text-[10px] text-slate-400 font-medium tracking-wide">
          Quản lý trung tâm ngoại ngữ
        </span>
      </div>
    </div>
  );
}

export function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanCode>('pro');
  const [activeTab, setActiveTab] = useState(0);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();

  const openRegister = (code: PlanCode = 'pro') => {
    setSelectedPlan(code);
    setMobileMenuOpen(false);
    setRegisterModalOpen(true);
  };

  const openLogin = () => {
    setMobileMenuOpen(false);
    setLoginModalOpen(true);
  };

  useEffect(() => {
    if (searchParams.get('register') === '1') {
      setRegisterModalOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    const oldTitle = document.title;
    document.title = 'SmartEdu CRM — Nền tảng quản lý trung tâm ngoại ngữ thông minh';
    return () => {
      document.title = oldTitle;
    };
  }, []);

  const activeStory = stories[activeTab];

  return (
    <div className="se-landing min-h-screen bg-white text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      {/* Skip to main content for accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded-lg focus:shadow-lg"
      >
        Đi đến nội dung chính
      </a>

      {/* STICKY GLASS HEADER */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-100/90 bg-white/80 backdrop-blur-md transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3 xl:gap-4">
          <Link to="/" aria-label="SmartEdu CRM — Trang chủ" className="flex-shrink-0 whitespace-nowrap">
            <LandingLogo />
          </Link>

          {/* Desktop navigation with compact spacing */}
          <nav className="hidden xl:flex items-center gap-4 text-sm font-medium text-slate-600 flex-shrink-0" aria-label="Điều hướng chính">
            <a href="#solutions" className="whitespace-nowrap hover:text-blue-600 transition-colors">
              Giải pháp
            </a>
            <a href="#ai-showcase" className="whitespace-nowrap flex items-center gap-1.5 hover:text-blue-600 transition-colors">
              <Sparkles size={14} className="text-violet-500 flex-shrink-0" />
              <span>Khám phá AI</span>
            </a>
            <a href="#experience" className="whitespace-nowrap hover:text-blue-600 transition-colors">
              Trải nghiệm thực tế
            </a>
            <Link to="/demo" className="whitespace-nowrap hover:text-blue-600 transition-colors">
              Bản Demo
            </Link>
            <a href="#pricing" className="whitespace-nowrap hover:text-blue-600 transition-colors">
              Bảng giá
            </a>
            <a href="#faq" className="whitespace-nowrap hover:text-blue-600 transition-colors">
              Giải đáp
            </a>
          </nav>

          {/* Header action buttons for desktop (>= xl) */}
          <div className="hidden xl:flex items-center gap-2 flex-shrink-0">
            <button
              onClick={openLogin}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-slate-700 hover:text-blue-600 hover:bg-slate-50 rounded-xl transition-all whitespace-nowrap flex-shrink-0"
            >
              <Building2 size={15} className="text-slate-500 flex-shrink-0" />
              <span>Đăng nhập</span>
            </button>

            <Link
              to="/demo"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100/80 border border-blue-200/60 rounded-xl transition-all shadow-sm whitespace-nowrap flex-shrink-0"
            >
              <span>Xem Demo</span>
              <ArrowUpRight size={15} className="flex-shrink-0" />
            </Link>

            <button
              onClick={() => openRegister('pro')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-xl transition-all shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30 hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap flex-shrink-0"
            >
              <span>Dùng thử miễn phí</span>
              <ArrowRight size={15} className="flex-shrink-0" />
            </button>
          </div>

          {/* Compact header controls (< xl) */}
          <div className="flex xl:hidden items-center gap-2 flex-shrink-0">
            <Link
              to="/demo"
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200/60 rounded-lg whitespace-nowrap"
            >
              <span>Xem Demo</span>
              <ArrowUpRight size={13} />
            </Link>

            <button
              onClick={() => openRegister('pro')}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm whitespace-nowrap"
            >
              <span>Dùng thử</span>
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors flex-shrink-0"
              aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Compact navigation drawer (< xl) */}
        {mobileMenuOpen && (
          <div className="xl:hidden border-b border-slate-200 bg-white/95 backdrop-blur-md px-4 pt-3 pb-6 space-y-3 animate-in slide-in-from-top-4 duration-200">
            <div className="grid grid-cols-2 gap-2 text-sm font-medium">
              <a
                href="#solutions"
                onClick={() => setMobileMenuOpen(false)}
                className="p-3 rounded-lg bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-600 whitespace-nowrap"
              >
                Giải pháp
              </a>
              <a
                href="#ai-showcase"
                onClick={() => setMobileMenuOpen(false)}
                className="p-3 rounded-lg bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-600 flex items-center gap-1.5 whitespace-nowrap"
              >
                <Sparkles size={14} className="text-violet-500 flex-shrink-0" />
                <span>Khám phá AI</span>
              </a>
              <a
                href="#experience"
                onClick={() => setMobileMenuOpen(false)}
                className="p-3 rounded-lg bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-600 whitespace-nowrap"
              >
                Trải nghiệm
              </a>
              <a
                href="#pricing"
                onClick={() => setMobileMenuOpen(false)}
                className="p-3 rounded-lg bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-600 whitespace-nowrap"
              >
                Bảng giá
              </a>
              <a
                href="#faq"
                onClick={() => setMobileMenuOpen(false)}
                className="p-3 rounded-lg bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-600 whitespace-nowrap"
              >
                Hỏi đáp
              </a>
              <Link
                to="/demo"
                onClick={() => setMobileMenuOpen(false)}
                className="p-3 rounded-lg bg-blue-50 text-blue-700 font-semibold whitespace-nowrap"
              >
                Mở Demo
              </Link>
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <button
                onClick={openLogin}
                className="w-full py-2.5 text-center text-sm font-semibold text-slate-700 border border-slate-200 rounded-xl bg-slate-50 whitespace-nowrap"
              >
                Đăng nhập trung tâm
              </button>
              <button
                onClick={() => openRegister('pro')}
                className="w-full py-2.5 text-center text-sm font-semibold text-white bg-blue-600 rounded-xl whitespace-nowrap"
              >
                Đăng ký dùng thử 14 ngày
              </button>
            </div>
          </div>
        )}
      </header>

      <main id="main-content">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 sl-ambient-blue">
          {/* Subtle grid pattern overlay */}
          <div className="absolute inset-0 sl-grid-pattern opacity-60 pointer-events-none" />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
              {/* Badge Announcement */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-semibold mb-6 shadow-sm hover:bg-blue-100/70 transition-colors">
                <span className="flex h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
                <span className="flex items-center gap-1">
                  <Sparkles size={13} className="text-indigo-600" />
                  Nền tảng CRM & LMS Thông minh cho Trung tâm Ngoại ngữ
                </span>
                <span className="text-slate-300">|</span>
                <span className="text-indigo-600 font-bold">CRM & AI</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.15] mb-6">
                Theo sát tuyển sinh.{' '}
                <br className="hidden sm:inline" />
                Nắm rõ học viên.{' '}
                <br />
                <span className="sl-gradient-text">Chủ động vận hành mỗi ngày.</span>
              </h1>

              {/* Subheading */}
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-8 max-w-2xl mx-auto">
                Từ cuộc gọi tư vấn đầu tiên, xếp lớp, theo dõi học phí đến dự báo nguy cơ nghỉ học bằng AI.
                SmartEdu tập trung thông tin tuyển sinh, lớp học và học phí trong cùng một không gian làm việc.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-8">
                <Link
                  to="/demo"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-base font-semibold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:to-indigo-800 rounded-2xl shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/35 hover:-translate-y-0.5 active:translate-y-0 transition-all"
                >
                  <Play size={16} className="fill-white" />
                  <span>Xem Demo có sẵn dữ liệu mẫu</span>
                  <ArrowUpRight size={18} />
                </Link>

                <button
                  onClick={() => openRegister('pro')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-base font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-2xl shadow-sm hover:shadow transition-all"
                >
                  <Sparkles size={16} className="text-amber-500" />
                  <span>Đăng ký dùng thử 14 ngày</span>
                </button>
              </div>

              {/* Micro Trust Indicators */}
              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <Check size={14} className="text-emerald-500 stroke-[2.5]" />
                  Không cần thẻ tín dụng
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check size={14} className="text-emerald-500 stroke-[2.5]" />
                  Khởi tạo trực tuyến
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check size={14} className="text-emerald-500 stroke-[2.5]" />
                  Dữ liệu mẫu trung tâm Ánh Dương
                </span>
              </div>
            </div>

            {/* HERO DASHBOARD MOCKUP SHOWCASE */}
            <div className="relative mt-12 sm:mt-16 max-w-5xl mx-auto">
              {/* Outer decorative glow */}
              <div className="absolute -inset-1.5 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-3xl blur-xl opacity-20 pointer-events-none" />

              {/* Window Frame */}
              <div className="relative bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-2xl shadow-slate-900/10 overflow-hidden">
                {/* Browser Top Bar */}
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-400 inline-block" />
                    <span className="w-3 h-3 rounded-full bg-amber-400 inline-block" />
                    <span className="w-3 h-3 rounded-full bg-emerald-400 inline-block" />
                  </div>

                  <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-lg bg-white border border-slate-200/80 text-xs font-mono text-slate-500 max-w-sm w-full justify-center shadow-sm">
                    <Lock size={11} className="text-emerald-500" />
                    <span className="text-slate-800 font-semibold">anhduong.smartedu.vn</span>
                    <span className="text-slate-400">/crm/leads</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Giao diện minh họa
                    </span>
                  </div>
                </div>

                {/* Dashboard Inner Body */}
                <div className="p-4 sm:p-6 bg-slate-50/50">
                  {/* Top Stats Row */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-5">
                    <div className="p-3.5 sm:p-4 rounded-xl bg-white border border-slate-200/70 shadow-xs">
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                        <span>Học viên đang học</span>
                        <GraduationCap size={15} className="text-blue-500" />
                      </div>
                      <div className="text-xl sm:text-2xl font-bold text-slate-900">1.248</div>
                      <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-0.5 mt-0.5">
                        <TrendingUp size={11} /> +18% so với kỳ trước
                      </span>
                    </div>

                    <div className="p-3.5 sm:p-4 rounded-xl bg-white border border-slate-200/70 shadow-xs">
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                        <span>Lead cần tư vấn</span>
                        <Users size={15} className="text-indigo-500" />
                      </div>
                      <div className="text-xl sm:text-2xl font-bold text-slate-900">32</div>
                      <span className="text-[11px] font-semibold text-amber-600 flex items-center gap-0.5 mt-0.5">
                        <Sparkles size={11} /> 12 lead AI điểm cao
                      </span>
                    </div>

                    <div className="p-3.5 sm:p-4 rounded-xl bg-white border border-slate-200/70 shadow-xs">
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                        <span>Doanh thu kỳ này</span>
                        <Wallet size={15} className="text-emerald-500" />
                      </div>
                      <div className="text-xl sm:text-2xl font-bold text-slate-900">185,4 tr</div>
                      <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-0.5 mt-0.5">
                        <Check size={11} /> Đã thu 88% học phí
                      </span>
                    </div>

                    <div className="p-3.5 sm:p-4 rounded-xl bg-white border border-slate-200/70 shadow-xs">
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                        <span>Cảnh báo Dropout</span>
                        <Bot size={15} className="text-violet-500" />
                      </div>
                      <div className="text-xl sm:text-2xl font-bold text-slate-900">03 HV</div>
                      <span className="text-[11px] font-semibold text-rose-600 flex items-center gap-0.5 mt-0.5">
                        Cần liên hệ hỗ trợ ngay
                      </span>
                    </div>
                  </div>

                  {/* Split Panel: Lead Pipeline Preview & AI Insight */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    {/* Pipeline Kanban Column */}
                    <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs">
                      <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
                        <div className="flex items-center gap-2">
                          <Users size={16} className="text-blue-600" />
                          <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                            Quy trình Tuyển sinh (Pipeline)
                          </span>
                        </div>
                        <Link
                          to="/demo/crm/leads"
                          className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                        >
                          Mở đầy đủ <ArrowRight size={13} />
                        </Link>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        {/* Column 1 */}
                        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/60">
                          <div className="flex items-center justify-between font-semibold text-slate-600 mb-2">
                            <span>Mới tiếp nhận</span>
                            <span className="px-1.5 py-0.2 rounded bg-white text-slate-600 text-[10px] border border-slate-200">
                              2
                            </span>
                          </div>
                          <div className="p-2.5 rounded-lg bg-white border border-slate-200/80 shadow-xs space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-slate-900">Nguyễn Mai Anh</span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                                🔥 89đ AI
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500">IELTS Intensive 6.5+ · Du học Úc</p>
                            <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400">
                              <span>Facebook Ads</span>
                              <span className="text-blue-600 font-medium">Chưa gán</span>
                            </div>
                          </div>
                        </div>

                        {/* Column 2 */}
                        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/60">
                          <div className="flex items-center justify-between font-semibold text-slate-600 mb-2">
                            <span>Đang tư vấn</span>
                            <span className="px-1.5 py-0.2 rounded bg-white text-slate-600 text-[10px] border border-slate-200">
                              3
                            </span>
                          </div>
                          <div className="p-2.5 rounded-lg bg-white border border-slate-200/80 shadow-xs space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-slate-900">Lê Ngọc Linh</span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold border border-blue-200">
                                ⚡ 76đ AI
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500">Tiếng Anh Giao tiếp B2 · Đi làm</p>
                            <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400">
                              <span>Zalo OA</span>
                              <span className="text-slate-700 font-medium">Thu Hà (Sales)</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* AI Retention Early Warning Card */}
                    <div className="lg:col-span-5 bg-gradient-to-br from-violet-950 via-slate-900 to-indigo-950 text-white rounded-xl p-4 shadow-xs flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/10">
                          <span className="text-xs font-bold text-violet-300 uppercase tracking-wider flex items-center gap-1.5">
                            <Bot size={15} className="text-violet-400" />
                            AI Chăm sóc học viên
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-400/30">
                            Dữ liệu mẫu
                          </span>
                        </div>

                        <div className="p-2.5 rounded-lg bg-white/5 border border-white/10 space-y-2 mb-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-rose-500/20 text-rose-300 font-bold text-xs flex items-center justify-center">
                                TQ
                              </div>
                              <div>
                                <h4 className="text-xs font-bold text-white">Trần Minh Quân</h4>
                                <span className="text-[10px] text-slate-300">Lớp IELTS 6.5 Tối 3-5-7</span>
                              </div>
                            </div>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/30 text-amber-200 border border-amber-500/50">
                              Nguy cơ trung bình: 65%
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[10px] pt-1 border-t border-white/10">
                            <div>
                              <span className="text-slate-400">Chuyên cần gần đây:</span>
                              <span className="font-bold text-amber-300 ml-1">65% (Vắng 2 buổi)</span>
                            </div>
                            <div>
                              <span className="text-slate-400">Điểm test gần nhất:</span>
                              <span className="font-bold text-amber-300 ml-1">5.5/10 (-1.5đ)</span>
                            </div>
                          </div>
                        </div>

                        <p className="text-[11px] text-slate-300 leading-snug">
                          💡 <strong>Gợi ý:</strong> Giáo viên chủ nhiệm nên nhắn tin động viên và gửi tài liệu bù bài học trước buổi học tiếp theo.
                        </p>
                      </div>

                      <div className="pt-3 mt-2 border-t border-white/10 flex items-center justify-between">
                        <span className="text-[10px] text-slate-400">Kết quả minh họa được chuẩn bị sẵn</span>
                        <Link
                          to="/demo/ai/predictions"
                          className="text-[11px] font-semibold text-violet-300 hover:text-white flex items-center gap-1"
                        >
                          Xem chi tiết <ArrowUpRight size={13} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Bar inside mockup */}
                <div className="px-4 py-2.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
                    <span>Dữ liệu giả lập phục vụ trải nghiệm demo</span>
                  </div>
                  <Link
                    to="/demo"
                    className="font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    Bắt đầu tương tác ngay <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PROOF & CORE CAPABILITIES STRIP */}
        <section className="border-y border-slate-100 bg-slate-50/70 py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-6">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                Được thiết kế chuyên biệt cho trung tâm ngoại ngữ vừa và nhỏ
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center sm:text-left">
              <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between">
                <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                  <Users size={20} />
                </div>
                <div className="text-2xl font-bold text-slate-900 mb-1">CRM</div>
                <div className="text-xs font-semibold text-slate-800">Theo dõi quy trình tư vấn</div>
                <p className="text-[11px] text-slate-500 mt-1">Quản lý hồ sơ, trạng thái tư vấn và người phụ trách.</p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                  <Zap size={20} />
                </div>
                <div className="text-2xl font-bold text-slate-900 mb-1">CSV</div>
                <div className="text-xs font-semibold text-slate-800">Nhập danh sách người quan tâm</div>
                <p className="text-[11px] text-slate-500 mt-1">Tạo hồ sơ trực tiếp hoặc nhập CSV theo mẫu của hệ thống.</p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between">
                <div className="w-10 h-10 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center mb-3">
                  <Bot size={20} />
                </div>
                <div className="text-2xl font-bold text-slate-900 mb-1">AI</div>
                <div className="text-xs font-semibold text-slate-800">Hỗ trợ nhận diện nguy cơ</div>
                <p className="text-[11px] text-slate-500 mt-1">Tham khảo chuyên cần và kết quả học tập để xem xét chăm sóc.</p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between">
                <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
                  <ShieldCheck size={20} />
                </div>
                <div className="text-2xl font-bold text-slate-900 mb-1">RBAC</div>
                <div className="text-xs font-semibold text-slate-800">Phân quyền theo vai trò</div>
                <p className="text-[11px] text-slate-500 mt-1">Quản lý quyền truy cập theo vai trò và phạm vi trung tâm.</p>
              </div>
            </div>
          </div>
        </section>

        {/* 3 CORE SOLUTIONS / PILLARS SECTION */}
        <section id="solutions" className="py-20 lg:py-28 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                BẮT ĐẦU TỪ CÔNG VIỆC THỰC TẾ
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-3 mb-4">
                Trung tâm phát triển, thông tin không còn rời rạc
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Những công việc quen thuộc mỗi ngày từ tư vấn, lớp học đến tài chính được kết nối thông suốt,
                giúp đội ngũ cùng nhịp và ban quản lý luôn nắm thế chủ động.
              </p>
            </div>

            {/* 3 Bento Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {stories.map(({ id, number, icon: Icon, title, problem, description, action, path, badge, tone }) => (
                <article
                  key={id}
                  className="group rounded-3xl border border-slate-200/90 bg-white hover:border-blue-300 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 flex flex-col overflow-hidden"
                >
                  {/* Top Interactive Scene / Graphic */}
                  <div
                    className={`p-6 border-b border-slate-100 min-h-[220px] flex flex-col justify-between ${
                      tone === 'blue'
                        ? 'bg-gradient-to-br from-blue-50/70 to-indigo-50/40'
                        : tone === 'emerald'
                        ? 'bg-gradient-to-br from-emerald-50/70 to-teal-50/40'
                        : 'bg-gradient-to-br from-purple-50/70 to-violet-50/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-white/90 px-2.5 py-1 rounded-lg border border-slate-200/80 shadow-xs">
                        <Icon size={14} className={tone === 'blue' ? 'text-blue-600' : tone === 'emerald' ? 'text-emerald-600' : 'text-purple-600'} />
                        {number} / {id === 'crm' ? 'TUYỂN SINH' : id === 'finance' ? 'HỌC PHÍ' : 'CHĂM SÓC'}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 bg-white/80 px-2 py-0.5 rounded-full border border-slate-200/60">
                        {badge}
                      </span>
                    </div>

                    {/* Mini UI Snippet */}
                    <div className="my-4">
                      {id === 'crm' ? (
                        <div className="p-3 bg-white rounded-xl border border-slate-200/80 shadow-xs space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-900">Nguyễn Mai Anh</span>
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                              🔥 Hot Lead
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500">IELTS 6.5 · Đã test online · Tốc độ phản hồi: 8p</p>
                          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                            <div className="bg-emerald-500 h-full w-[89%]" />
                          </div>
                        </div>
                      ) : id === 'finance' ? (
                        <div className="p-3 bg-white rounded-xl border border-slate-200/80 shadow-xs space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-500 font-medium">Học phí IELTS Tối</span>
                            <span className="font-bold text-slate-900">6.000.000 đ</span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                            <div className="bg-emerald-500 h-full w-1/2" />
                          </div>
                          <div className="flex justify-between text-[11px] pt-1 text-slate-600">
                            <span>Đã thu: <strong className="text-emerald-700">3.000.000 đ</strong></span>
                            <span>Còn nợ: <strong className="text-amber-700">3.000.000 đ</strong></span>
                          </div>
                        </div>
                      ) : (
                        <div className="p-3 bg-white rounded-xl border border-slate-200/80 shadow-xs space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-900">Trần Minh Quân</span>
                            <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full">
                              Cần chú ý
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                            <div>Chuyên cần: <strong className="text-slate-900">65%</strong></div>
                            <div>Điểm test: <strong className="text-slate-900">5.5/10</strong></div>
                          </div>
                          <span className="block text-[10px] text-violet-700 font-semibold">
                            💡 Giáo viên hẹn tư vấn bù bài
                          </span>
                        </div>
                      )}
                    </div>

                    <span className="text-[10px] text-slate-400">Dữ liệu chuẩn hóa mẫu của hệ thống</span>
                  </div>

                  {/* Card Bottom Text */}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-semibold text-slate-400 block mb-1">{problem}</span>
                      <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors">
                        {title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed mb-6">{description}</p>
                    </div>

                    <Link
                      to={path}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 group-hover:translate-x-1 transition-all"
                    >
                      <span>{action}</span>
                      <ArrowUpRight size={16} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* DEDICATED INTERACTIVE AI SHOWCASE SECTION */}
        <section id="ai-showcase" className="py-20 bg-slate-950 text-white relative overflow-hidden">
          {/* Ambient decorative lights */}
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-950/80 border border-violet-800/80 text-violet-300 text-xs font-semibold mb-4">
                <Sparkles size={13} className="text-violet-400" />
                AI HỖ TRỢ RA QUYẾT ĐỊNH
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-4">
                Thêm thông tin để cân nhắc trước khi hành động
              </h2>
              <p className="text-base text-slate-300 leading-relaxed">
                SmartEdu ứng dụng máy học để hỗ trợ đánh giá người quan tâm và nguy cơ nghỉ học.
                Chức năng giải thích Lead Scoring sử dụng SHAP. Khối tương tác bên dưới mô phỏng cách xem điểm và yếu tố tham khảo bằng kịch bản có sẵn.
              </p>
            </div>

            {/* Embedded Interactive Live Simulator */}
            <div className="max-w-4xl mx-auto">
              <LiveLeadScoringDemo />

              <div className="mt-6 text-center text-xs text-slate-400">
                <p>
                  * AI đóng vai trò trợ lý tham vấn. Đội ngũ nhân viên tư vấn và giáo viên luôn giữ quyền quyết định hành động cuối cùng.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* INTERACTIVE WORKDAY EXPERIENCE / TABS */}
        <section id="experience" className="py-20 lg:py-28 bg-slate-50/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                TỰ TAY KHÁM PHÁ
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-3 mb-4">
                Đừng chỉ xem tính năng. Hãy thử một ngày cùng SmartEdu.
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Chọn một tình huống quen thuộc dưới đây để xem cách SmartEdu hỗ trợ đội ngũ giải quyết công việc trôi chảy.
              </p>
            </div>

            {/* Tab buttons */}
            <div className="flex flex-wrap justify-center gap-2.5 mb-10" role="tablist" aria-label="Chọn tình huống demo">
              {stories.map((story, index) => (
                <button
                  key={story.id}
                  id={`sl-tab-${index}`}
                  role="tab"
                  aria-selected={activeTab === index}
                  aria-controls="sl-demo-panel"
                  onClick={() => setActiveTab(index)}
                  className={`px-5 py-3 rounded-2xl text-sm font-semibold transition-all flex items-center gap-2.5 ${
                    activeTab === index
                      ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20 scale-[1.02]'
                      : 'bg-white text-slate-600 hover:bg-slate-100/80 border border-slate-200/80'
                  }`}
                >
                  <span className={`text-xs font-mono ${activeTab === index ? 'text-blue-400' : 'text-slate-400'}`}>
                    0{index + 1}
                  </span>
                  <span>
                    {index === 0
                      ? 'Tư vấn tuyển sinh (CRM)'
                      : index === 1
                      ? 'Lớp học & Học phí (LMS)'
                      : 'Chăm sóc & Giữ chân (AI)'}
                  </span>
                  <ArrowUpRight size={15} />
                </button>
              ))}
            </div>

            {/* Interactive Panel */}
            <div
              id="sl-demo-panel"
              role="tabpanel"
              aria-labelledby={`sl-tab-${activeTab}`}
              className="bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
            >
              {/* Left Explanation Column */}
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block mb-1">
                    GIAO DIỆN SẢN PHẨM · DỮ LIỆU MẪU
                  </span>
                  <h3 className="text-2xl font-bold text-slate-900 tracking-tight">{activeStory.title}</h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{activeStory.description}</p>
                </div>

                {/* Steps List */}
                <div className="space-y-3">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                    Quy trình xử lý gợi ý:
                  </span>
                  <ol className="space-y-2.5 text-sm text-slate-700">
                    {(activeTab === 0
                      ? [
                          'Mở hồ sơ khách hàng và tra cứu lịch sử tương tác trước đó',
                          'Xem gợi ý điểm AI (Lead Scoring) và phân công người phụ trách',
                          'Xác nhận chuyển hồ sơ người quan tâm thành học viên; xếp lớp và lập học phí ở bước tiếp theo',
                        ]
                      : activeTab === 1
                      ? [
                          'Xem sĩ số lớp, thời khóa biểu và phòng học khả dụng',
                          'Kiểm tra công nợ từng học viên (khoản đã thu vs còn phải thu)',
                          'Ghi nhận khoản thu mẫu và kiểm tra lịch sử thanh toán',
                        ]
                      : [
                          'Mở danh sách học viên có nguy cơ nghỉ học (Dropout Risk)',
                          'Xem phân tích chuyên cần và kết quả bài test gần nhất',
                          'Thực hiện liên hệ động viên và phối hợp cùng giáo viên chủ nhiệm',
                        ]
                    ).map((step, idx) => (
                      <li key={step} className="flex items-start gap-3">
                        <span className="w-5 h-5 rounded-full bg-blue-50 text-blue-600 font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5 border border-blue-200/60">
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="pt-2">
                  <Link
                    to={activeStory.path}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-500/20 hover:shadow-lg transition-all"
                  >
                    <span>Mở màn hình này trong bản Demo</span>
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
              </div>

              {/* Right Mock Application Window */}
              <div className="lg:col-span-7 bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden text-slate-100">
                {/* Mock Window Header */}
                <div className="px-4 py-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                    <span className="text-slate-400 font-mono ml-2 text-[11px]">
                      SmartEdu CRM / Trung tâm Ánh Dương / {activeTab === 0 ? 'CRM' : activeTab === 1 ? 'Finance' : 'AI'}
                    </span>
                  </div>
                  <span className="text-[10px] text-blue-400 font-mono">Dữ liệu mẫu</span>
                </div>

                {/* Mock Window Content */}
                <div className="p-4 sm:p-5 space-y-4">
                  {/* Filter & Search Bar */}
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700/80 text-slate-400 flex-1">
                      <Search size={14} />
                      <span>Tìm kiếm hồ sơ học viên, số điện thoại...</span>
                    </div>
                    <div className="px-3 py-1.5 rounded-lg bg-blue-950/80 text-blue-300 border border-blue-800/80 font-semibold flex items-center gap-1">
                      <span>{activeTab === 0 ? 'Tất cả Lead' : activeTab === 1 ? 'Công nợ' : 'Nguy cơ cao'}</span>
                      <ChevronDown size={13} />
                    </div>
                  </div>

                  {/* Mock Table */}
                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 overflow-hidden text-xs">
                    <div className="grid grid-cols-12 px-3 py-2 bg-slate-900 text-slate-400 font-semibold border-b border-slate-800">
                      <div className="col-span-5">{activeTab === 0 ? 'Khách hàng' : 'Học viên'}</div>
                      <div className="col-span-4">{activeTab === 2 ? 'Chuyên cần & Điểm' : 'Khóa học / Lớp'}</div>
                      <div className="col-span-3 text-right">
                        {activeTab === 0 ? 'Trạng thái' : activeTab === 1 ? 'Còn phải thu' : 'Nguy cơ'}
                      </div>
                    </div>

                    <div className="divide-y divide-slate-800/80">
                      {[
                        { name: 'Nguyễn Mai Anh', course: 'IELTS Intensive 6.5+', status: 'Mới tiếp nhận', debt: '3.000.000 đ', risk: 'Thấp (15%)', metric: '94% · 8.0' },
                        { name: 'Trần Minh Quân', course: 'TOEIC Cấp tốc 650', status: 'Đang tư vấn', debt: '2.500.000 đ', risk: 'Trung bình (65%)', metric: '65% · 5.5' },
                        { name: 'Lê Ngọc Linh', course: 'Giao tiếp Phản xạ', status: 'Đã hẹn test', debt: '0 đ (Đủ)', risk: 'Thấp (12%)', metric: '88% · 7.0' },
                        { name: 'Phạm Hà My', course: 'IELTS Foundation', status: 'Chờ xếp lớp', debt: '1.200.000 đ', risk: 'Trung bình', metric: '82% · 6.5' },
                      ].map((item, i) => (
                        <div key={item.name} className="grid grid-cols-12 px-3 py-2.5 items-center hover:bg-slate-900/50 transition-colors">
                          <div className="col-span-5 flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-slate-800 text-blue-400 font-bold text-[10px] flex items-center justify-center">
                              {item.name.split(' ').slice(-1)[0][0]}
                            </span>
                            <span className="font-semibold text-slate-200">{item.name}</span>
                          </div>
                          <div className="col-span-4 text-slate-400">
                            {activeTab === 2 ? item.metric : item.course}
                          </div>
                          <div className="col-span-3 text-right font-semibold">
                            {activeTab === 0 ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] bg-blue-950 text-blue-300 border border-blue-800">
                                {item.status}
                              </span>
                            ) : activeTab === 1 ? (
                              <span className={i === 2 ? 'text-emerald-400' : 'text-amber-400 font-mono'}>
                                {item.debt}
                              </span>
                            ) : (
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] ${
                                  item.risk.startsWith('Trung bình')
                                    ? 'bg-amber-950 text-amber-300 border border-amber-800'
                                    : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                }`}
                              >
                                {item.risk}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                    <span>Hiển thị 4 hồ sơ minh họa</span>
                    <Link to={activeStory.path} className="text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1">
                      Mở giao diện đầy đủ <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3-STEP END-TO-END JOURNEY */}
        <section className="py-20 lg:py-28 bg-white border-b border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                TỪ TƯ VẤN ĐẾN CHĂM SÓC
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-3 mb-4">
                Kết nối thông tin từ tư vấn đến lớp học.
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Đội ngũ theo dõi thông tin tư vấn, học viên và lớp học để phối hợp trong quá trình đào tạo.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Step 1 */}
              <div className="relative p-8 rounded-3xl bg-slate-50 border border-slate-200/80 hover:border-blue-300 hover:bg-white hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center shadow-xs">
                      <Users size={24} />
                    </div>
                    <span className="text-2xl font-black text-slate-300 font-mono">01</span>
                  </div>

                  <h3 className="text-xl font-bold text-slate-900 mb-2">Tiếp nhận & Tư vấn</h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-6">
                    Tạo hồ sơ hoặc nhập danh sách người quan tâm từ CSV, phân công người phụ trách và ghi nhận lịch sử tư vấn. Tham khảo điểm AI khi cân nhắc thứ tự liên hệ.
                  </p>
                </div>

                <Link
                  to="/demo/crm/leads"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
                >
                  <span>Khám phá CRM Tuyển sinh</span>
                  <ArrowRight size={15} />
                </Link>
              </div>

              {/* Step 2 */}
              <div className="relative p-8 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-xl shadow-blue-500/15 flex flex-col justify-between md:-translate-y-2">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-white/20 text-white flex items-center justify-center backdrop-blur-sm border border-white/20">
                      <GraduationCap size={24} />
                    </div>
                    <span className="text-2xl font-black text-blue-200 font-mono">02</span>
                  </div>

                  <h3 className="text-xl font-bold text-white mb-2">Đăng ký & Xếp lớp</h3>
                  <p className="text-sm text-blue-100 leading-relaxed mb-6">
                    Xác nhận chuyển hồ sơ người quan tâm thành học viên, sau đó xếp lớp và lập học phí. Theo dõi thời khóa biểu, phòng học, giảng viên và các khoản thanh toán.
                  </p>
                </div>

                <Link
                  to="/demo/lms/classes"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-blue-200"
                >
                  <span>Khám phá Quản lý Lớp học</span>
                  <ArrowRight size={15} />
                </Link>
              </div>

              {/* Step 3 */}
              <div className="relative p-8 rounded-3xl bg-slate-50 border border-slate-200/80 hover:border-blue-300 hover:bg-white hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-violet-100 text-violet-700 flex items-center justify-center shadow-xs">
                      <ShieldCheck size={24} />
                    </div>
                    <span className="text-2xl font-black text-slate-300 font-mono">03</span>
                  </div>

                  <h3 className="text-xl font-bold text-slate-900 mb-2">Đào tạo & Giữ chân</h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-6">
                    Giáo viên điểm danh và cập nhật điểm số. AI hỗ trợ nhận diện dấu hiệu nguy cơ nghỉ học để đội ngũ xem xét và trao đổi với học viên.
                  </p>
                </div>

                <Link
                  to="/demo/ai/predictions"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
                >
                  <span>Khám phá AI Giữ chân</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>

            <div className="mt-10 text-center">
              <span className="text-xs text-slate-500">
                AI hỗ trợ gợi ý đánh giá, quyết định thuộc về đội ngũ trung tâm. Kết quả trong bản demo là dữ liệu minh họa được chuẩn bị sẵn.
              </span>
            </div>
          </div>
        </section>

        {/* MULTI-TENANT TRUST & ARCHITECTURE */}
        <section className="py-20 bg-slate-50/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-white border border-slate-200/80 p-8 sm:p-12 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-4">
                <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                  KIẾN TRÚC VẬN HÀNH AN TÂM
                </span>
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                  Không gian riêng cho trung tâm bạn.<br />
                  Quyền truy cập đúng theo vai trò.
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Mỗi trung tâm có không gian làm việc theo tên miền con. Dữ liệu được phân tách theo trung tâm trong hệ thống dùng chung cơ sở dữ liệu. Quyền truy cập được quản lý theo vai trò tài khoản.
                </p>
                <div className="pt-2 flex items-center gap-4 text-xs font-semibold text-slate-700">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 size={16} className="text-emerald-500" /> Sử dụng trên trình duyệt
                  </span>
                  <span className="flex items-center gap-1">
                    <CheckCircle2 size={16} className="text-emerald-500" /> Phân quyền theo vai trò
                  </span>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center mb-2 font-bold text-xs">
                    🏢
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mb-1">Không gian theo trung tâm</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Dữ liệu được gắn với từng trung tâm và kiểm soát truy cập theo phạm vi tài khoản. Tên miền con minh họa: <code>ten-trung-tam.smartedu.vn</code>.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center mb-2 font-bold text-xs">
                    🛡️
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mb-1">4 vai trò tại trung tâm</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Quản lý trung tâm, nhân viên tư vấn, giáo viên và học viên có quyền truy cập theo vai trò. Quản trị nền tảng được quản lý riêng.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <div className="w-8 h-8 rounded-lg bg-violet-100 text-violet-700 flex items-center justify-center mb-2 font-bold text-xs">
                    ⚡
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mb-1">Khởi tạo trực tuyến</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Sau khi đăng ký thành công, trung tâm có tài khoản quản lý và một số dữ liệu mẫu để bắt đầu thiết lập.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center mb-2 font-bold text-xs">
                    ☁️
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mb-1">Làm việc trên trình duyệt</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Truy cập hệ thống qua trình duyệt trên máy tính, máy tính bảng hoặc điện thoại có kết nối Internet.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PRICING SECTION */}
        <section id="pricing" className="py-20 lg:py-28 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                BẢNG GIÁ DỊCH VỤ MINH BẠCH
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-3 mb-4">
                Bắt đầu từ quy mô của trung tâm bạn
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Trải nghiệm đầy đủ tính năng trong 14 ngày miễn phí. Nâng cấp bất cứ lúc nào khi trung tâm mở rộng quy mô.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
              {pricingPlans.map((item) => (
                <article
                  key={item.code}
                  className={`rounded-3xl p-8 flex flex-col justify-between transition-all duration-300 ${
                    item.featured
                      ? 'bg-gradient-to-b from-blue-50/80 via-white to-indigo-50/50 border-2 border-blue-600 shadow-xl shadow-blue-500/10 relative -translate-y-2'
                      : 'bg-white border border-slate-200/80 hover:border-slate-300 shadow-xs'
                  }`}
                >
                  <div>
                    {item.featured && (
                      <div className="mb-4">
                        <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-blue-600 text-white shadow-xs">
                          <Sparkles size={12} />
                          Được lựa chọn nhiều nhất
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-2xl font-bold text-slate-900">{item.name}</h3>
                      {item.code === 'starter' && <span className="text-xs text-slate-400">Khởi đầu</span>}
                      {item.code === 'enterprise' && <span className="text-xs text-violet-600 font-semibold">Quy mô lớn</span>}
                    </div>

                    <p className="text-xs text-slate-500 min-h-[36px]">{item.description}</p>

                    <div className="py-6 border-b border-slate-100">
                      <div className="flex items-baseline gap-1">
                        <span className="text-4xl font-black text-slate-900 font-mono tracking-tight">
                          {item.price}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">đ / tháng</span>
                      </div>
                      <span className="text-[11px] text-slate-400 block mt-1">Dùng thử 14 ngày miễn phí</span>
                    </div>

                    <ul className="py-6 space-y-3 text-xs text-slate-700">
                      {(item.code === 'starter'
                        ? [
                            'Tối đa 200 học viên hoạt động',
                            'Quản lý Lead & Quy trình tuyển sinh cơ bản',
                            'Quản lý lớp học, lịch học & điểm danh',
                            'Theo dõi công nợ học phí và xuất phiếu thu',
                            'Subdomain riêng biệt cho trung tâm',
                          ]
                        : item.code === 'pro'
                        ? [
                            'Không giới hạn số lượng học viên',
                            'Mô hình AI Lead Scoring (Chấm điểm độ nóng)',
                            'Mô hình AI Dropout Risk (Dự báo nguy cơ bỏ học)',
                            'Phân quyền 5 vai trò (Admin, Sales, GV, HV)',
                            'Báo cáo doanh thu & tỷ lệ chuyển đổi tự động',
                            'Hỗ trợ ưu tiên 24/7 qua Zalo & Điện thoại',
                          ]
                        : [
                            'Tất cả tính năng của gói Pro',
                            'Tùy biến quy trình đào tạo và mẫu báo cáo riêng',
                            'Hỗ trợ kết nối tên miền riêng của trung tâm (Custom Domain)',
                            'Chuyên viên hỗ trợ di chuyển dữ liệu từ hệ thống cũ / Excel',
                            'Cam kết SLA 99.9% uptime',
                          ]
                      ).map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5">
                          <CheckCircle2 size={16} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => openRegister(item.code)}
                    className={`w-full py-3.5 px-4 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 ${
                      item.featured
                        ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 hover:shadow-lg'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    <span>{item.cta}</span>
                    <ArrowRight size={15} />
                  </button>
                </article>
              ))}
            </div>

            <div className="mt-8 text-center text-xs text-slate-400">
              * Mức phí đề xuất minh họa theo mô hình SaaS. Quyền lợi và gói khả dụng được hệ thống kiểm tra và xác nhận khi đăng ký không gian riêng.
            </div>
          </div>
        </section>

        {/* FREQUENTLY ASKED QUESTIONS */}
        <section id="faq" className="py-20 lg:py-28 bg-slate-50/70 border-t border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              {/* Left Column: Heading & Contact Card */}
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                    TRƯỚC KHI BẮT ĐẦU
                  </span>
                  <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-3 mb-4">
                    Những câu hỏi thường gặp
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Xem rõ cách thức hoạt động, dữ liệu mẫu và các điều kiện khi sử dụng dịch vụ để an tâm triển khai cho trung tâm.
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                    <CircleHelp size={22} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Bạn cần thêm thông tin?</h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Bắt đầu với bản demo và các câu hỏi thường gặp để tìm hiểu phạm vi tính năng phù hợp với trung tâm.
                    </p>
                  </div>
                  <div className="pt-2 flex flex-col gap-2">
                    <Link
                      to="/demo"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition-colors"
                    >
                      <span>Khám phá bản Demo ngay</span>
                      <ArrowUpRight size={14} />
                    </Link>
                    <button
                      onClick={() => openRegister('pro')}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
                    >
                      <span>Đăng ký dùng thử 14 ngày</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Column: Accordion List */}
              <div className="lg:col-span-7 space-y-3">
                {faqs.map(([question, answer], index) => {
                  const isOpen = activeFaq === index;
                  return (
                    <div
                      key={question}
                      className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden transition-colors"
                    >
                      <button
                        onClick={() => setActiveFaq(isOpen ? null : index)}
                        className="w-full p-5 text-left flex items-center justify-between gap-4 font-semibold text-slate-900 text-sm hover:text-blue-600 transition-colors"
                        aria-expanded={isOpen}
                      >
                        <span>{question}</span>
                        <ChevronDown
                          size={18}
                          className={`text-slate-400 flex-shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-blue-600' : ''
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 animate-in fade-in-50 duration-150">
                          {answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* FINAL HIGH-CONVERTING CALL TO ACTION BANNER */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white p-8 sm:p-14 lg:p-16 overflow-hidden shadow-2xl">
              {/* Background ambient decorative orbs */}
              <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />

              <div className="relative max-w-3xl">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-300 bg-blue-900/40 px-3 py-1 rounded-full border border-blue-700/50 mb-4">
                  <Sparkles size={13} className="text-blue-400" />
                  BƯỚC TIẾP THEO CỦA TRUNG TÂM BẠN
                </span>

                <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight mb-4">
                  Bớt thời gian tìm kiếm thông tin.{' '}
                  <br />
                  <span className="sl-gradient-text">Dành trọn tâm huyết cho học viên.</span>
                </h2>

                <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-8 max-w-xl">
                  Xem SmartEdu có thực sự phù hợp với cách trung tâm bạn đang làm việc. Bắt đầu ngay từ một tình huống quen thuộc trên bản demo có dữ liệu mẫu.
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                  <Link
                    to="/demo"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-lg shadow-blue-600/30 hover:-translate-y-0.5 active:translate-y-0 transition-all"
                  >
                    <Play size={15} className="fill-white" />
                    <span>Trải nghiệm bản Demo ngay</span>
                    <ArrowUpRight size={16} />
                  </Link>

                  <button
                    onClick={() => openRegister('pro')}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-sm transition-all"
                  >
                    <span>Đăng ký dùng thử 14 ngày miễn phí</span>
                    <ArrowRight size={15} />
                  </button>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-6 text-xs text-slate-400 font-medium">
                  <span className="flex items-center gap-1.5">
                    <Check size={14} className="text-emerald-400" /> Miễn phí 14 ngày dùng thử
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Check size={14} className="text-emerald-400" /> Thiết lập trực tuyến
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Check size={14} className="text-emerald-400" /> Không cần cài đặt phần mềm
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* MODERN STRUCTURED FOOTER */}
      <footer className="border-t border-slate-200 bg-slate-50/80 pt-16 pb-12 text-slate-600 text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
            {/* Col 1: Brand & Tagline */}
            <div className="lg:col-span-2 space-y-4">
              <Link to="/">
                <LandingLogo />
              </Link>
              <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
                Nền tảng quản lý trung tâm ngoại ngữ. Theo dõi tuyển sinh, lớp học, học phí và tham khảo đánh giá AI khi chăm sóc học viên.
              </p>
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full w-fit">
                <CheckCircle2 size={14} />
                <span>Bản demo có dữ liệu minh họa</span>
              </div>
            </div>

            {/* Col 2: Solutions */}
            <div>
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-3">Giải pháp</h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <a href="#solutions" className="hover:text-blue-600 transition-colors">
                    CRM Tuyển sinh
                  </a>
                </li>
                <li>
                  <a href="#solutions" className="hover:text-blue-600 transition-colors">
                    Quản lý Lớp học LMS
                  </a>
                </li>
                <li>
                  <a href="#solutions" className="hover:text-blue-600 transition-colors">
                    Học phí & Công nợ
                  </a>
                </li>
                <li>
                  <a href="#ai-showcase" className="hover:text-blue-600 transition-colors flex items-center gap-1">
                    AI Lead Scoring & Retention <Sparkles size={11} className="text-violet-500" />
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 3: Experience Demo */}
            <div>
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-3">Bản Demo</h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link to="/demo" className="hover:text-blue-600 transition-colors">
                    Tổng quan Demo
                  </Link>
                </li>
                <li>
                  <Link to="/demo/crm/leads" className="hover:text-blue-600 transition-colors">
                    Pipeline Tuyển sinh mẫu
                  </Link>
                </li>
                <li>
                  <Link to="/demo/finance/payments" className="hover:text-blue-600 transition-colors">
                    Thu học phí mẫu
                  </Link>
                </li>
                <li>
                  <Link to="/demo/ai/predictions" className="hover:text-blue-600 transition-colors">
                    Dự báo rủi ro AI
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 4: Platform */}
            <div>
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-3">Nền tảng</h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <a href="#pricing" className="hover:text-blue-600 transition-colors">
                    Bảng giá dịch vụ
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-blue-600 transition-colors">
                    Hỏi đáp thường gặp
                  </a>
                </li>
                <li>
                  <button onClick={openLogin} className="hover:text-blue-600 transition-colors text-left">
                    Đăng nhập trung tâm
                  </button>
                </li>
                <li>
                  <button onClick={() => openRegister('pro')} className="hover:text-blue-600 transition-colors text-left text-blue-600 font-semibold">
                    Đăng ký dùng thử 14 ngày
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <div>
              © {new Date().getFullYear()} SmartEdu CRM. Quản lý trung tâm ngoại ngữ.
            </div>
            <div className="flex items-center gap-6">
              <a href="#faq" className="hover:text-slate-700">Thông tin về demo</a>
              <Link to="/demo" className="hover:text-slate-700">Trải nghiệm dữ liệu mẫu</Link>
            </div>
          </div>
        </div>
      </footer>

      {/* REGISTRATION MODAL */}
      <RegisterCenterModal
        isOpen={registerModalOpen}
        onClose={() => setRegisterModalOpen(false)}
        defaultPlanCode={selectedPlan}
      />

      {/* CENTER LOGIN MODAL */}
      <CenterLoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onOpenRegister={() => {
          setLoginModalOpen(false);
          openRegister('pro');
        }}
      />
    </div>
  );
}
