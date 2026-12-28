import { useEffect, useState, type ReactNode } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleCheck,
  ClipboardList,
  FileSpreadsheet,
  Gauge,
  Globe,
  Inbox,
  MapPin,
  Menu,
  MessageCircle,
  MessagesSquare,
  PhoneCall,
  PhoneOff,
  Plus,
  Users,
  X,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { MotionConfig } from 'motion/react';
import { RegisterCenterModal } from './RegisterCenterModal';
import { CenterLoginModal } from './CenterLoginModal';
import { LiveLeadScoringDemo } from './LiveLeadScoringDemo';
import { HeroCallList } from './HeroCallList';
import { FeatureBoard } from './FeatureBoard';
import { LossHeadline } from './LossHeadline';
import { pricingPlans, faqs, type PlanCode } from './landingContent';
import { usePlanPrices } from './usePlanPrices';
import {
  Collapse,
  MOTION_OFF,
  RevealText,
  Rise,
  StaggerGroup,
  StaggerItem,
  useSmoothScroll,
} from './landingMotion';
import { Magnet, MarkerStroke } from './Marker';
import './landing.css';

const NAV = [
  { href: '#goi-truoc', label: 'Chấm điểm lead' },
  { href: '#trung-tam', label: 'Tính năng' },
  { href: '#bang-gia', label: 'Bảng giá' },
  { href: '#hoi-dap', label: 'Hỏi đáp' },
];

/* Generic channel icons, not brand marks. */
const SOURCES = [
  { label: 'Facebook', icon: <MessagesSquare size={16} strokeWidth={2} /> },
  { label: 'Zalo', icon: <MessageCircle size={16} strokeWidth={2} /> },
  { label: 'Website', icon: <Globe size={16} strokeWidth={2} /> },
  { label: 'Google Form', icon: <ClipboardList size={16} strokeWidth={2} /> },
  { label: 'Người quen giới thiệu', icon: <Users size={16} strokeWidth={2} /> },
  { label: 'Đến trực tiếp', icon: <MapPin size={16} strokeWidth={2} /> },
  { label: 'Nhập từ CSV', icon: <FileSpreadsheet size={16} strokeWidth={2} /> },
];

/* One enquiry, followed twice: how it goes today, and with SmartEdu. Same people as the care timeline tile. */
type Moment = { time: string; icon: ReactNode; text: string };
const BEFORE: Moment[] = [
  { time: 'Thứ Hai, 20:14', icon: <MessagesSquare size={15} strokeWidth={2} />, text: 'Chị Mai Anh nhắn page Facebook hỏi lớp IELTS 6.5 buổi tối.' },
  { time: 'Thứ Ba', icon: <FileSpreadsheet size={15} strokeWidth={2} />, text: 'Ai đó chép số điện thoại vào file Excel chung, không ghi ai phụ trách.' },
  { time: 'Thứ Năm', icon: <PhoneOff size={15} strokeWidth={2} />, text: 'Hai người cùng nghĩ người kia đã gọi. Không ai gọi.' },
];
const AFTER: Moment[] = [
  { time: 'Thứ Hai, 20:14', icon: <Inbox size={15} strokeWidth={2} />, text: 'Người trực page thêm chị vào hệ thống: nguồn Facebook, khóa IELTS 6.5.' },
  { time: 'Thứ Hai, 20:15', icon: <Gauge size={15} strokeWidth={2} />, text: 'Hệ thống chấm điểm khả năng đăng ký và ghi rõ vì sao.' },
  { time: 'Thứ Ba, 8:30', icon: <PhoneCall size={15} strokeWidth={2} />, text: 'Chị nằm đầu danh sách “Hôm nay cần gọi” của Thu.' },
];

const STEPS = [
  {
    title: 'Tạo không gian cho trung tâm',
    text: 'Đăng ký, chọn địa chỉ riêng và mời nhân viên theo vai trò: quản trị, tư vấn, giáo viên.',
    chip: { icon: <Globe size={15} strokeWidth={2} />, label: 'anhduong.smartedu.vn' },
  },
  {
    title: 'Đưa danh sách khách vào',
    text: 'Nhập file CSV hoặc Google Form trung tâm đang dùng. Khách đã có trong hệ thống được bỏ qua, không bị trùng.',
    chip: { icon: <FileSpreadsheet size={15} strokeWidth={2} />, label: 'leads_thang_12.csv' },
  },
  {
    title: 'Mở danh sách gọi mỗi sáng',
    text: 'Khách được chấm điểm và xếp hạng. Tư vấn viên gọi từ trên xuống, ghi kết quả ngay sau cuộc gọi.',
    chip: { icon: <PhoneCall size={15} strokeWidth={2} />, label: 'Hôm nay cần gọi' },
  },
];

const PLAN_FEATURES: Record<PlanCode, string[]> = {
  starter: [
    'Tối đa 200 học viên hoạt động',
    'Quản lý Lead & Quy trình tuyển sinh cơ bản',
    'Quản lý lớp học, lịch học & điểm danh',
    'Theo dõi công nợ học phí và xuất phiếu thu',
    'Subdomain riêng biệt cho trung tâm',
  ],
  pro: [
    'Không giới hạn số lượng học viên',
    'Mô hình AI Lead Scoring (Chấm điểm độ nóng)',
    'Mô hình AI Dropout Risk (Dự báo nguy cơ bỏ học)',
    'Phân quyền 4 vai trò (Admin, Sales, GV, HV)',
    'Báo cáo doanh thu & tỷ lệ chuyển đổi tự động',
    'Hỗ trợ ưu tiên 24/7 qua Zalo & Điện thoại',
  ],
  enterprise: [
    'Tất cả tính năng của gói Pro',
    'Tùy biến quy trình đào tạo và mẫu báo cáo riêng',
    'Hỗ trợ kết nối tên miền riêng của trung tâm (Custom Domain)',
    'Chuyên viên hỗ trợ di chuyển dữ liệu từ hệ thống cũ / Excel',
    'Cam kết SLA 99.9% uptime',
  ],
};

function Brand() {
  return (
    <span className="lp-brand">
      <img src="/smartedu-mark.svg" alt="" width={32} height={32} />
      SmartEdu
      <span className="lp-brand-tag">CRM</span>
    </span>
  );
}

export function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [plan, setPlan] = useState<PlanCode>('pro');
  const planPrices = usePlanPrices();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [scrolled, setScrolled] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();

  useSmoothScroll(registerOpen || loginOpen);

  const openRegister = (code: PlanCode = 'pro') => {
    setPlan(code);
    setMenuOpen(false);
    setRegisterOpen(true);
  };
  const openLogin = () => {
    setMenuOpen(false);
    setLoginOpen(true);
  };

  useEffect(() => {
    if (searchParams.get('register') === '1') {
      setRegisterOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    const old = document.title;
    document.title = 'SmartEdu CRM: biết nên gọi khách nào trước, quản lý trung tâm ngoại ngữ';
    return () => {
      document.title = old;
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <MotionConfig reducedMotion={MOTION_OFF ? 'always' : 'user'}>
      <div className="se-landing">
        <a className="lp-skip" href="#noi-dung">
          Đi đến nội dung chính
        </a>

        {/* The page is one whiteboard: aluminium frame, enamel surface, marker tray at the bottom. */}
        <div className="lp-wb">
          <span className="lp-clip" data-at="l" aria-hidden="true" />
          <span className="lp-clip" data-at="c" aria-hidden="true" />
          <span className="lp-clip" data-at="r" aria-hidden="true" />
          {/* Window light on the enamel: stays with the viewer while the board scrolls past. */}
          <div className="lp-glare-rail" aria-hidden="true"><div className="lp-glare" /></div>

        {/* NAV */}
        <header className="lp-nav" data-scrolled={scrolled || menuOpen ? 'true' : 'false'}>
          <div className="lp-wrap lp-nav-inner">
            <Link to="/" aria-label="SmartEdu CRM, trang chủ">
              <Brand />
            </Link>
            <nav className="lp-nav-links" aria-label="Điều hướng chính">
              {NAV.map((item) => (
                <a key={item.href} href={item.href}>
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="lp-nav-actions">
              <button type="button" className="lp-nav-login" onClick={openLogin}>
                Đăng nhập
              </button>
              <button type="button" className="lp-btn lp-btn-secondary lp-btn-sm" onClick={() => openRegister('pro')}>
                Dùng thử 14 ngày
              </button>
              <Link to="/demo" className="lp-btn lp-btn-primary lp-btn-sm">
                Mở bản Demo
              </Link>
              <button
                type="button"
                className="lp-nav-toggle"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label={menuOpen ? 'Đóng menu' : 'Mở menu'}
                aria-expanded={menuOpen}
                aria-controls="lp-drawer"
              >
                {menuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>
          {menuOpen && (
            <div id="lp-drawer" className="lp-drawer">
              {NAV.map((item) => (
                <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
                  {item.label}
                </a>
              ))}
              <button type="button" className="lp-drawer-link" onClick={openLogin}>
                Đăng nhập trung tâm
              </button>
              <div className="lp-drawer-actions">
                <Link to="/demo" className="lp-btn lp-btn-primary lp-btn-block">
                  Mở bản Demo
                </Link>
                <button type="button" className="lp-btn lp-btn-secondary lp-btn-block" onClick={() => openRegister('pro')}>
                  Dùng thử 14 ngày
                </button>
              </div>
            </div>
          )}
        </header>

        <main id="noi-dung">
          {/* HERO */}
          <section className="lp-hero" aria-labelledby="lp-hero-title">
            <div className="lp-wrap lp-hero-grid">
              <div className="lp-hero-copy">
                <RevealText
                  as="h1"
                  id="lp-hero-title"
                  onLoad
                  delay={0.05}
                  className="lp-display"
                  lines={[
                    'Mỗi sáng,',
                    'biết ngay nên gọi',
                    <span key="m" className="lp-mark">
                      khách nào trước.
                      <MarkerStroke shape="underline" ink="red" className="lp-mark-line" width={6} onLoad delay={0.8} />
                    </span>,
                  ]}
                />
                <Rise delay={0.35}>
                  <p className="lp-lede">
                    SmartEdu xếp hạng khách hàng tiềm năng theo khả năng đăng ký và nói rõ vì sao.
                    <span className="lp-hide-mobile"> Tuyển sinh, lớp học và học phí của trung tâm ngoại ngữ nằm chung một chỗ.</span>
                  </p>
                </Rise>
                <Rise delay={0.45} className="lp-hero-actions">
                  <Link to="/demo" className="lp-btn lp-btn-primary" data-primary-action>
                    Mở bản Demo
                    <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                  <button type="button" className="lp-btn lp-btn-secondary" onClick={() => openRegister('pro')}>
                    Dùng thử 14 ngày
                  </button>
                </Rise>
                <Rise delay={0.55}>
                  <p className="lp-hero-note">Bản demo có sẵn dữ liệu mẫu, không cần tài khoản.</p>
                </Rise>
              </div>

              <Rise delay={0.3} className="lp-hero-list">
                <HeroCallList />
              </Rise>
            </div>

            <div className="lp-wrap lp-sources">
              <p className="lp-sources-label" id="lp-sources-label">Ghi nhận khách từ mọi kênh trung tâm đang dùng</p>
              <ul className="lp-source-list" aria-labelledby="lp-sources-label">
                {SOURCES.map((source) => (
                  <li key={source.label} className="lp-source">
                    <span className="lp-source-icon" aria-hidden="true">{source.icon}</span>
                    {source.label}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* THE PROBLEM: one enquiry, two outcomes */}
          <section id="van-de" className="lp-section lp-zone-loss" aria-labelledby="lp-problem-title">
            <div className="lp-wrap">
              <LossHeadline id="lp-problem-title" />

              <StaggerGroup className="lp-vs">
                <StaggerItem className="lp-vs-col" data-side="before">
                  <h3 className="lp-vs-label">Hôm nay, với Excel và Zalo</h3>
                  <ol className="lp-vs-list">
                    {BEFORE.map((m) => (
                      <li key={m.text}>
                        <span className="lp-vs-ico" aria-hidden="true">{m.icon}</span>
                        <span className="lp-vs-text">
                          <time>{m.time}</time>
                          {m.text}
                        </span>
                      </li>
                    ))}
                  </ol>
                  <p className="lp-vs-end">
                    Tuần sau, chị đã đăng ký ở trung tâm khác.
                    <MarkerStroke shape="underline" ink="red" className="lp-vs-end-line" width={5} />
                  </p>
                </StaggerItem>

                <StaggerItem className="lp-vs-col" data-side="after">
                  <Magnet color="blue" className="lp-pin-l" />
                  <Magnet color="green" className="lp-pin-r" />
                  <h3 className="lp-vs-label">Với SmartEdu</h3>
                  <ol className="lp-vs-list">
                    {AFTER.map((m) => (
                      <li key={m.text}>
                        <span className="lp-vs-ico" aria-hidden="true">{m.icon}</span>
                        <span className="lp-vs-text">
                          <time>{m.time}</time>
                          {m.text}
                        </span>
                      </li>
                    ))}
                  </ol>
                  <p className="lp-vs-end">
                    <CircleCheck size={17} strokeWidth={2.2} aria-hidden="true" />
                    9:05, Thu gọi và hẹn chị học thử tối thứ Năm.
                  </p>
                </StaggerItem>
              </StaggerGroup>
            </div>
          </section>

          {/* SCORING: the mechanism, tried hands-on */}
          <section id="goi-truoc" className="lp-section" aria-labelledby="lp-score-title">
            <div className="lp-wrap">
              <div className="lp-head-right">
                <p className="lp-hand lp-try" aria-hidden="true">
                  bấm thử một người
                  <MarkerStroke shape="dropRed" ink="green" className="lp-try-arrow" width={5} delay={0.4} />
                </p>
                <div>
                  <RevealText
                    id="lp-score-title"
                    className="lp-h2"
                    lines={['Điểm số có lý do,', 'không phải hộp đen.']}
                  />
                  <p className="lp-lede">
                    Mỗi khách hàng tiềm năng có điểm khả năng đăng ký, các yếu tố làm điểm tăng hay giảm, và gợi ý nên trao đổi
                    gì tiếp theo. Người tư vấn vẫn là người quyết định.
                  </p>
                </div>
              </div>
              <div className="lp-pinned">
                <Magnet color="red" className="lp-pin-l" />
                <Magnet color="black" className="lp-pin-r" />
                <LiveLeadScoringDemo />
              </div>
              <p className="lp-small" style={{ marginTop: 20 }}>
                Mô hình hiện được huấn luyện trên dữ liệu khảo sát và dữ liệu mô phỏng. Kết quả AI là thông tin tham khảo.
              </p>

              <Rise className="lp-real">
                <div className="lp-real-text">
                  <h3 className="lp-h3">Và đây là màn hình thật trong bản demo.</h3>
                  <p className="lp-body">
                    Không phải ảnh dựng: trang cảnh báo nguy cơ nghỉ học, xếp học viên theo chuyên cần và điểm gần đây để giáo
                    viên kịp hỏi han. Bản demo chạy với dữ liệu mẫu, bạn có thể bấm thử mọi thứ.
                  </p>
                  <Link to="/demo/ai/predictions" className="lp-link">
                    Mở màn hình này trong demo <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                </div>
                <figure className="lp-shot">
                  <Magnet color="yellow" className="lp-pin-l" />
                  <Magnet color="blue" className="lp-pin-r" />
                  <div className="lp-shot-bar" aria-hidden="true">
                    <span className="lp-shot-url">smartedu.vn/demo/ai/predictions</span>
                  </div>
                  <img
                    src="/landing/demo-dropout-risk.webp"
                    width={2240}
                    height={1400}
                    loading={MOTION_OFF ? 'eager' : 'lazy'}
                    decoding="async"
                    alt="Ảnh chụp màn hình Dropout Risk trong bản demo SmartEdu: 18 học viên có đánh giá mẫu, bảng học viên với lớp học, chuyên cần, điểm gần nhất và mức rủi ro Cao, Trung bình, Thấp."
                  />
                </figure>
              </Rise>
            </div>
          </section>

          {/* THE REST OF THE CENTRE: one board drawing, followed along its arrows */}
          <section id="trung-tam" className="lp-section lp-zone-map" aria-labelledby="lp-centre-title">
            <div className="lp-wrap">
              <div className="lp-map-head">
                <RevealText id="lp-centre-title" className="lp-h2" lines={['Cả trung tâm, trong một chỗ.']} />
                <p className="lp-hand lp-map-lede">
                  Lần theo mũi tên: từ lúc chị Mai Anh hỏi lớp đến khi chị ngồi học.
                </p>
              </div>
              <FeatureBoard />
            </div>
          </section>

          {/* GETTING STARTED */}
          <section id="bat-dau" className="lp-section lp-zone-steps" aria-labelledby="lp-steps-title">
            <div className="lp-wrap">
              <RevealText id="lp-steps-title" className="lp-h2 lp-steps-title" lines={['Bắt đầu trong ba bước,', 'không cần cài đặt.']} />
              <StaggerGroup>
                <ol className="lp-steps">
                  {STEPS.map((step, i) => (
                    <StaggerItem as="li" key={step.title} className="lp-step">
                      <span className="lp-step-num" aria-hidden="true">
                        {i + 1}
                        <MarkerStroke shape="circle" ink="blue" className="lp-step-ring" width={5} delay={0.15 * i} />
                      </span>
                      <h3 className="lp-h3">
                        <span className="lp-sr">Bước {i + 1}: </span>
                        {step.title}
                      </h3>
                      <p>{step.text}</p>
                      {i < STEPS.length - 1 && <MarkerStroke shape="sweepRight" ink="blue" className="lp-step-arrow" width={4.5} delay={0.3 + 0.2 * i} />}
                      <span className="lp-step-chip">
                        <span aria-hidden="true">{step.chip.icon}</span>
                        {step.chip.label}
                      </span>
                    </StaggerItem>
                  ))}
                </ol>
              </StaggerGroup>
            </div>
          </section>

          {/* PRICING */}
          <section id="bang-gia" className="lp-section" aria-labelledby="lp-price-title">
            <div className="lp-wrap">
              <div className="lp-pricesheet">
                <Magnet color="red" className="lp-pin-l" />
                <Magnet color="blue" className="lp-pin-r" />
                <div className="lp-pricesheet-head">
                  <RevealText id="lp-price-title" className="lp-h2" lines={['Trả theo tháng,', 'theo quy mô trung tâm.']} />
                  <p>Dùng thử 14 ngày miễn phí. Nâng cấp khi trung tâm mở rộng.</p>
                </div>
                <div className="lp-plans">
                  {pricingPlans.map((item) => (
                    <article key={item.code} className="lp-plan" data-featured={item.featured ? 'true' : undefined}>
                      <div className="lp-plan-top">
                        <div className="lp-plan-name">
                          <h3>{item.name}</h3>
                          {item.featured && <span className="lp-plan-badge">Đề xuất</span>}
                        </div>
                        <p className="lp-small">{item.description}</p>
                      </div>
                      <div className="lp-price">
                        <strong>{planPrices[item.code]}</strong>
                        <span>đ / tháng</span>
                        {item.featured && <MarkerStroke shape="circle" ink="red" className="lp-price-ring" width={3.5} delay={0.3} />}
                      </div>
                      <ul>
                        {PLAN_FEATURES[item.code].map((feature) => (
                          <li key={feature}>
                            <Check size={16} strokeWidth={2.6} aria-hidden="true" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        className={`lp-btn lp-btn-block ${item.featured ? 'lp-btn-primary' : 'lp-btn-secondary'}`}
                        onClick={() => openRegister(item.code)}
                      >
                        Dùng thử gói {item.name}
                      </button>
                    </article>
                  ))}
                </div>
              </div>
              <p className="lp-fineprint">
                Mức phí đề xuất minh họa theo mô hình SaaS. Quyền lợi và gói khả dụng được hệ thống kiểm tra và xác nhận khi đăng
                ký không gian riêng.
              </p>
            </div>
          </section>

          {/* FAQ */}
          <section id="hoi-dap" className="lp-section" aria-labelledby="lp-faq-title">
            <div className="lp-wrap lp-faq">
              <div className="lp-faq-side">
                <RevealText id="lp-faq-title" className="lp-h2" lines={['Câu hỏi thường gặp']} />
                <div>
                  <Link to="/demo" className="lp-link">
                    Mở bản Demo <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </div>
              <div className="lp-faq-list">
                {faqs.map(([question, answer], index) => {
                  const open = openFaq === index;
                  return (
                    <div key={question} className="lp-faq-item">
                      <h3>
                        <button
                          type="button"
                          className="lp-faq-q"
                          aria-expanded={open}
                          aria-controls={`lp-faq-${index}`}
                          id={`lp-faq-q-${index}`}
                          onClick={() => setOpenFaq(open ? null : index)}
                        >
                          {question}
                          <span className="lp-faq-icon" aria-hidden="true">
                            <Plus size={16} strokeWidth={2.4} />
                          </span>
                        </button>
                      </h3>
                      <Collapse open={open}>
                        <div id={`lp-faq-${index}`} role="region" aria-labelledby={`lp-faq-q-${index}`} className="lp-faq-a">
                          {answer}
                        </div>
                      </Collapse>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* CLOSING CTA */}
          <section className="lp-section lp-cta-section" aria-labelledby="lp-cta-title">
            <div className="lp-wrap lp-cta">
              <RevealText
                id="lp-cta-title"
                className="lp-h2"
                lines={[
                  'Mở bản demo,',
                  <span key="m" className="lp-mark">
                    thử gọi khách đầu tiên.
                    <MarkerStroke shape="underline" ink="red" className="lp-mark-line" width={6} delay={0.5} />
                  </span>,
                ]}
              />
              <p className="lp-lede">
                Dữ liệu mẫu của một trung tâm tiếng Anh đã có sẵn. Không cần tài khoản, không cần cài đặt.
              </p>
              <div className="lp-cta-actions">
                <Link to="/demo" className="lp-btn lp-btn-primary">
                  Mở bản Demo
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <button type="button" className="lp-btn lp-btn-secondary" onClick={() => openRegister('pro')}>
                  Đăng ký dùng thử 14 ngày
                </button>
              </div>
            </div>
          </section>
        </main>

          <div className="lp-tray" aria-hidden="true">
            <span className="lp-pen" data-c="blue" />
            <span className="lp-pen" data-c="red" />
            <span className="lp-pen" data-c="green" />
            <span className="lp-eraser" />
          </div>
        </div>

        <footer className="lp-footer">
          <div className="lp-wrap">
            <div className="lp-footer-grid">
              <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
                <Brand />
                <p className="lp-small" style={{ maxWidth: '40ch' }}>
                  Phần mềm quản lý tuyển sinh, lớp học và học phí cho trung tâm ngoại ngữ vừa và nhỏ.
                </p>
              </div>
              <div>
                <h4>Sản phẩm</h4>
                <ul>
                  <li><a href="#goi-truoc">Chấm điểm lead</a></li>
                  <li><a href="#trung-tam">Tính năng</a></li>
                  <li><a href="#bang-gia">Bảng giá</a></li>
                </ul>
              </div>
              <div>
                <h4>Bản demo</h4>
                <ul>
                  <li><Link to="/demo/crm/leads">Quản lý lead</Link></li>
                  <li><Link to="/demo/lms/classes">Lớp học</Link></li>
                  <li><Link to="/demo/finance/payments">Học phí</Link></li>
                  <li><Link to="/demo/ai/predictions">Cảnh báo nghỉ học</Link></li>
                </ul>
              </div>
              <div>
                <h4>Trung tâm</h4>
                <ul>
                  <li><button type="button" onClick={openLogin}>Đăng nhập</button></li>
                  <li><button type="button" onClick={() => openRegister('pro')}>Đăng ký dùng thử</button></li>
                  <li><a href="#hoi-dap">Hỏi đáp</a></li>
                </ul>
              </div>
            </div>
            <div className="lp-footer-base">
              <span>© {new Date().getFullYear()} SmartEdu CRM</span>
              <span>Mọi tên người và số liệu trên trang là dữ liệu minh họa.</span>
            </div>
          </div>
        </footer>

        <RegisterCenterModal isOpen={registerOpen} onClose={() => setRegisterOpen(false)} defaultPlanCode={plan} />
        <CenterLoginModal
          isOpen={loginOpen}
          onClose={() => setLoginOpen(false)}
          onOpenRegister={() => {
            setLoginOpen(false);
            openRegister('pro');
          }}
        />
      </div>
    </MotionConfig>
  );
}
