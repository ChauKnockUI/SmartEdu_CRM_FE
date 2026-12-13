import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowRightLeft,
  ArrowUpRight,
  Check,
  ClipboardList,
  FileSpreadsheet,
  Globe,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  MessagesSquare,
  Phone,
  Plus,
  StickyNote,
  TriangleAlert,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { MotionConfig } from 'motion/react';
import { RegisterCenterModal } from './RegisterCenterModal';
import { CenterLoginModal } from './CenterLoginModal';
import { LiveLeadScoringDemo } from './LiveLeadScoringDemo';
import { HeroCallList } from './HeroCallList';
import { pricingPlans, faqs, type PlanCode } from './landingContent';
import {
  Collapse,
  HeroStage,
  MOTION_OFF,
  RevealText,
  Rise,
  StaggerGroup,
  StaggerItem,
  useSmoothScroll,
} from './landingMotion';
import './landing.css';

const NAV = [
  { href: '#goi-truoc', label: 'Chấm điểm lead' },
  { href: '#trung-tam', label: 'Tính năng' },
  { href: '#bang-gia', label: 'Bảng giá' },
  { href: '#hoi-dap', label: 'Hỏi đáp' },
];

/* Sample pipeline for the bento illustration; stage names match the app (leadStatus.ts). */
type BoardCard = { name: string; course: string; owner?: string };
const BOARD: { stage: string; tone: 'new' | 'mid' | 'won'; hideSm?: boolean; cards: BoardCard[] }[] = [
  { stage: 'Mới tiếp nhận', tone: 'new', cards: [{ name: 'Võ Gia Bảo', course: 'TOEIC 650' }, { name: 'Bùi Ngọc Hân', course: 'Thiếu nhi A1' }] },
  { stage: 'Đã liên hệ', tone: 'mid', hideSm: true, cards: [{ name: 'Lê Ngọc Linh', course: 'Giao tiếp B2', owner: 'Thu' }, { name: 'Trần Minh Quân', course: 'TOEIC 650', owner: 'Đức' }] },
  { stage: 'Quan tâm', tone: 'mid', cards: [{ name: 'Nguyễn Mai Anh', course: 'IELTS 6.5', owner: 'Thu' }, { name: 'Phạm Hà My', course: 'IELTS Foundation', owner: 'Đức' }] },
  { stage: 'Học thử', tone: 'mid', hideSm: true, cards: [{ name: 'Hoàng Thu Trang', course: 'IELTS 7.0', owner: 'Thu' }] },
  { stage: 'Đã đăng ký', tone: 'won', cards: [{ name: 'Ngô Đức Anh', course: 'Giao tiếp B1', owner: 'Đức' }] },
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
            <div className="lp-wrap lp-hero-copy">
              <RevealText
                as="h1"
                id="lp-hero-title"
                onLoad
                delay={0.05}
                className="lp-display"
                lines={['Mỗi sáng, biết ngay', 'nên gọi khách nào trước.']}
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

            <div className="lp-hero-stage">
              <div className="lp-hero-field" aria-hidden="true" />
              <div className="lp-wrap lp-hero-stage-inner">
                <HeroStage className="lp-hero-panel-wrap">
                  <HeroCallList />
                </HeroStage>
              </div>
              <div className="lp-sources">
                <div className="lp-wrap">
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
              </div>
            </div>
          </section>

          {/* SCORING: the mechanism, tried hands-on */}
          <section id="goi-truoc" className="lp-section lp-band-tint" aria-labelledby="lp-score-title">
            <div className="lp-wrap">
              <div className="lp-section-head">
                <RevealText
                  id="lp-score-title"
                  className="lp-h2"
                  lines={['Điểm số có lý do,', 'không phải hộp đen.']}
                />
                <p className="lp-lede">
                  Mỗi khách hàng tiềm năng có điểm khả năng đăng ký, các yếu tố làm điểm tăng hay giảm, và gợi ý nên trao đổi gì
                  tiếp theo. Người tư vấn vẫn là người quyết định.
                </p>
              </div>
              <LiveLeadScoringDemo />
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

          {/* THE REST OF THE CENTRE */}
          <section id="trung-tam" className="lp-section lp-band-panel" aria-labelledby="lp-centre-title">
            <div className="lp-wrap">
              <div className="lp-section-head">
                <RevealText id="lp-centre-title" className="lp-h2" lines={['Cả trung tâm,', 'trong một chỗ.']} />
                <p className="lp-lede">
                  Từ cuộc gọi đầu tiên đến buổi học cuối khóa: xếp lớp, điểm danh, học phí và chăm sóc học viên dùng chung một
                  dữ liệu. Phần lớn các ô dưới đây mở thẳng màn hình đó trong bản demo.
                </p>
              </div>

              <StaggerGroup className="lp-bento">
                <StaggerItem className="lp-tile lp-tile-4">
                  <div className="lp-tile-text">
                    <h3 className="lp-h3">Theo dõi khách từ lúc hỏi đến lúc đăng ký</h3>
                    <p>Mỗi khách nằm đúng giai đoạn tuyển sinh và có người phụ trách rõ ràng. Quản lý giao lead cho từng tư vấn viên ngay trên bảng.</p>
                    <Link to="/demo/crm/leads" className="lp-link">
                      Xem bảng lead trong demo <ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                  </div>
                  <div className="lp-tile-art" aria-hidden="true">
                    <div className="lp-board">
                      {BOARD.map((col) => (
                        <div key={col.stage} className="lp-board-col" data-hide-sm={col.hideSm ? 'true' : undefined}>
                          <div className="lp-board-head" data-tone={col.tone}>
                            <span>{col.stage}</span>
                            <b>{col.cards.length}</b>
                          </div>
                          {col.cards.map((card) => (
                            <div key={card.name} className="lp-board-card">
                              <strong>{card.name}</strong>
                              <span className="lp-board-meta">{card.course}</span>
                              {card.owner ? (
                                <span className="lp-board-owner">
                                  <i>{card.owner[0]}</i>
                                  {card.owner}
                                </span>
                              ) : (
                                <span className="lp-board-owner" data-empty="true">
                                  <i />
                                  Chưa giao
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </StaggerItem>

                <StaggerItem className="lp-tile lp-tile-2">
                  <div className="lp-tile-text">
                    <h3 className="lp-h3">Không quên ai đã nói gì</h3>
                    <p>Cuộc gọi, email, ghi chú và mỗi lần đổi giai đoạn của một khách nằm chung một dòng thời gian.</p>
                    <Link to="/demo/crm/leads/1" className="lp-link">
                      Xem lịch sử chăm sóc trong demo <ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                  </div>
                  <div className="lp-tile-art" aria-hidden="true">
                    <div className="lp-tl-head">
                      <strong>Nguyễn Mai Anh</strong>
                      <span>Thu phụ trách</span>
                    </div>
                    <ul className="lp-tl">
                      <li>
                        <span className="lp-tl-ico"><StickyNote size={14} /></span>
                        <span><b>Ghi chú</b>Muốn học thử trước khi đóng phí</span>
                        <time>Hôm qua</time>
                      </li>
                      <li>
                        <span className="lp-tl-ico"><Phone size={14} /></span>
                        <span><b>Gọi điện</b>Hỏi lịch tối 3-5-7</span>
                        <time>09:12</time>
                      </li>
                      <li>
                        <span className="lp-tl-ico"><Mail size={14} /></span>
                        <span><b>Email</b>Gửi lộ trình IELTS 6.5</span>
                        <time>09:40</time>
                      </li>
                      <li>
                        <span className="lp-tl-ico" data-stage="true"><ArrowRightLeft size={14} /></span>
                        <span><b>Cập nhật giai đoạn</b>Quan tâm → Học thử</span>
                        <time>10:05</time>
                      </li>
                    </ul>
                  </div>
                </StaggerItem>

                <StaggerItem className="lp-tile lp-tile-4">
                  <div className="lp-tile-text">
                    <h3 className="lp-h3">Xếp lịch không bị trùng</h3>
                    <p>Hệ thống báo ngay khi phòng học hoặc giáo viên đã có lớp vào khung giờ đó.</p>
                    <Link to="/demo/lms/classes" className="lp-link">
                      Xem lớp học trong demo <ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                  </div>
                  <div className="lp-tile-art" aria-hidden="true">
                    <div className="lp-week">
                      <div className="lp-week-grid">
                        <div className="lp-week-day" />
                        <div className="lp-week-day">Thứ 2</div>
                        <div className="lp-week-day">Thứ 3</div>
                        <div className="lp-week-day">Thứ 4</div>
                        <div className="lp-week-day lp-hide-sm">Thứ 5</div>
                        <div className="lp-week-day lp-hide-sm">Thứ 6</div>

                        <div className="lp-week-time">17:30</div>
                        <div><div className="lp-slot" data-c="b">Thiếu nhi A1<small>P.101</small></div></div>
                        <div />
                        <div><div className="lp-slot" data-c="b">Thiếu nhi A1<small>P.101</small></div></div>
                        <div className="lp-hide-sm" />
                        <div className="lp-hide-sm"><div className="lp-slot" data-c="b">Thiếu nhi A1<small>P.101</small></div></div>

                        <div className="lp-week-time">19:00</div>
                        <div><div className="lp-slot" data-c="a">IELTS 6.5 tối<small>P.203 · cô Hà</small></div></div>
                        <div><div className="lp-slot" data-c="c">TOEIC 650<small>P.105</small></div></div>
                        <div style={{ display: 'grid', gap: 4 }}>
                          <div className="lp-slot" data-c="a">IELTS 6.5 tối<small>P.203 · cô Hà</small></div>
                          <div className="lp-slot" data-c="clash">Giao tiếp B1<small>P.203 · trùng phòng</small></div>
                        </div>
                        <div className="lp-hide-sm"><div className="lp-slot" data-c="c">TOEIC 650<small>P.105</small></div></div>
                        <div className="lp-hide-sm"><div className="lp-slot" data-c="a">IELTS 6.5 tối<small>P.203 · cô Hà</small></div></div>
                      </div>
                      <div className="lp-clash-msg">
                        <TriangleAlert size={16} />
                        Phòng 203 đã có lớp IELTS 6.5 tối vào 19:00 thứ 4. Chọn phòng hoặc giờ khác.
                      </div>
                    </div>
                  </div>
                </StaggerItem>

                <StaggerItem className="lp-tile lp-tile-2">
                  <div className="lp-tile-text">
                    <h3 className="lp-h3">Học phí và công nợ</h3>
                    <p>Biết ngay khoản nào đã thu, khoản nào còn nợ, và in biên lai.</p>
                    <Link to="/demo/finance/payments" className="lp-link">
                      Xem học phí trong demo <ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                  </div>
                  <div className="lp-tile-art" aria-hidden="true">
                    <div className="lp-ledger">
                      <div className="lp-ledger-row">
                        <span>Trần Minh Quân · IELTS tối</span>
                      </div>
                      <div className="lp-ledger-bar">
                        <span style={{ width: '50%' }} />
                      </div>
                      <div className="lp-ledger-row">
                        <span>Đã thu</span>
                        <strong>3.000.000 đ</strong>
                      </div>
                      <div className="lp-ledger-row lp-ledger-due">
                        <span>Còn phải thu</span>
                        <strong>3.000.000 đ</strong>
                      </div>
                    </div>
                  </div>
                </StaggerItem>

                <StaggerItem className="lp-tile lp-tile-2">
                  <div className="lp-tile-text">
                    <h3 className="lp-h3">Cảnh báo sớm nguy cơ nghỉ học</h3>
                    <p>Từ chuyên cần và điểm gần đây, để giáo viên kịp hỏi han học viên.</p>
                    <Link to="/demo/ai/predictions" className="lp-link">
                      Xem cảnh báo trong demo <ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                  </div>
                  <div className="lp-tile-art" aria-hidden="true">
                    <div className="lp-attend">
                      <div className="lp-ledger-row">
                        <strong>Trần Minh Quân</strong>
                        <span className="lp-risk">Nguy cơ cao</span>
                      </div>
                      <div className="lp-dots">
                        <span /><span /><span /><span /><span data-miss="true" /><span /><span data-miss="true" /><span data-miss="true" />
                      </div>
                      <div className="lp-ledger-row">
                        <span>Chuyên cần 8 buổi gần nhất</span>
                        <strong>5/8</strong>
                      </div>
                    </div>
                  </div>
                </StaggerItem>

                <StaggerItem className="lp-tile lp-tile-2">
                  <div className="lp-tile-text">
                    <h3 className="lp-h3">Điểm danh và sổ điểm</h3>
                    <p>Giáo viên điểm danh, nhập điểm, và khóa sổ khi kết thúc khóa.</p>
                    <Link to="/demo/lms/students" className="lp-link">
                      Xem học viên trong demo <ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                  </div>
                  <div className="lp-tile-art" aria-hidden="true">
                    <ul className="lp-roll">
                      <li><span>Nguyễn Hoàng An</span><span style={{ display: 'flex', gap: 12, alignItems: 'center' }}><b className="lp-grade">7.0</b><span className="lp-check"><Check size={13} strokeWidth={3} /></span></span></li>
                      <li><span>Lê Ngọc Linh</span><span style={{ display: 'flex', gap: 12, alignItems: 'center' }}><b className="lp-grade">8.0</b><span className="lp-check"><Check size={13} strokeWidth={3} /></span></span></li>
                      <li><span>Trần Minh Quân</span><span style={{ display: 'flex', gap: 12, alignItems: 'center' }}><b className="lp-grade">5.5</b><span className="lp-check" data-off="true"><Check size={13} /></span></span></li>
                    </ul>
                  </div>
                </StaggerItem>

                <StaggerItem className="lp-tile lp-tile-2">
                  <div className="lp-tile-text">
                    <h3 className="lp-h3">Đúng người, đúng quyền</h3>
                    <p>Mỗi vai trò chỉ thấy phần việc và dữ liệu của mình.</p>
                  </div>
                  <div className="lp-tile-art" aria-hidden="true">
                    <ul className="lp-roles">
                      <li><strong>Quản lý</strong><span>Toàn trung tâm</span></li>
                      <li><strong>Tư vấn viên</strong><span>Lead được giao</span></li>
                      <li><strong>Giáo viên</strong><span>Lớp mình dạy</span></li>
                      <li><strong>Học viên</strong><span>Lịch, điểm, học phí</span></li>
                    </ul>
                  </div>
                </StaggerItem>

                <StaggerItem className="lp-tile lp-tile-3">
                  <div className="lp-tile-text">
                    <h3 className="lp-h3">Không gian riêng cho từng trung tâm</h3>
                    <p>Mỗi trung tâm có tên miền phụ riêng. Dữ liệu giữa các trung tâm tách biệt hoàn toàn.</p>
                  </div>
                  <div className="lp-tile-art lp-tenants" aria-hidden="true">
                    <div className="lp-urlbar"><b>anhduong</b><span>.smartedu.vn</span></div>
                    <div className="lp-urlbar"><b>ten-trung-tam-ban</b><span>.smartedu.vn</span></div>
                  </div>
                </StaggerItem>

                <StaggerItem className="lp-tile lp-tile-3">
                  <div className="lp-tile-text">
                    <h3 className="lp-h3">Nhập danh sách khách cũ trong vài phút</h3>
                    <p>Đưa lead từ file CSV hoặc Google Form vào hệ thống; lead trùng được chặn lại.</p>
                    <Link to="/demo/crm/leads" className="lp-link">
                      Xem danh sách khách trong demo <ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                  </div>
                  <div className="lp-tile-art" aria-hidden="true">
                    <div className="lp-import">
                      <div className="lp-import-head"><Upload size={15} /> leads_thang_12.csv</div>
                      <div className="lp-import-row"><span>Phạm Thu Hà</span><span>Facebook</span><span className="lp-ok">Đã thêm</span></div>
                      <div className="lp-import-row"><span>Nguyễn Mai Anh</span><span>Facebook</span><span className="lp-dup">Trùng, bỏ qua</span></div>
                      <div className="lp-import-row"><span>Vũ Quang Huy</span><span>Zalo</span><span className="lp-ok">Đã thêm</span></div>
                    </div>
                  </div>
                </StaggerItem>
              </StaggerGroup>
            </div>
          </section>

          {/* PRICING */}
          <section id="bang-gia" className="lp-section" aria-labelledby="lp-price-title">
            <div className="lp-wrap">
              <div className="lp-section-head">
                <RevealText id="lp-price-title" className="lp-h2" lines={['Trả theo tháng,', 'theo quy mô trung tâm.']} />
                <p className="lp-lede">
                  Dùng thử 14 ngày miễn phí. Nâng cấp khi trung tâm mở rộng.
                </p>
              </div>
              <StaggerGroup className="lp-plans">
                {pricingPlans.map((item) => (
                  <StaggerItem as="article" key={item.code} className="lp-plan" data-featured={item.featured ? 'true' : undefined}>
                    <div className="lp-plan-top">
                      <div className="lp-plan-name">
                        <h3>{item.name}</h3>
                        {item.featured && <span className="lp-plan-badge">Đề xuất</span>}
                      </div>
                      <p className="lp-small">{item.description}</p>
                    </div>
                    <div className="lp-price">
                      <strong>{item.price}</strong>
                      <span>đ / tháng</span>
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
                  </StaggerItem>
                ))}
              </StaggerGroup>
              <p className="lp-fineprint">
                Mức phí đề xuất minh họa theo mô hình SaaS. Quyền lợi và gói khả dụng được hệ thống kiểm tra và xác nhận khi đăng
                ký không gian riêng.
              </p>
            </div>
          </section>

          {/* FAQ */}
          <section id="hoi-dap" className="lp-section lp-band-panel" aria-labelledby="lp-faq-title">
            <div className="lp-wrap lp-faq">
              <div className="lp-faq-side">
                <RevealText id="lp-faq-title" className="lp-h2" lines={['Câu hỏi thường gặp']} />
                <p className="lp-body">
                  Về bản demo, dữ liệu mẫu, AI và điều kiện dùng thử. Cách nhanh nhất để hiểu SmartEdu vẫn là mở bản demo.
                </p>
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
          <section className="lp-section lp-band-indigo" aria-labelledby="lp-cta-title">
            <div className="lp-wrap lp-cta">
              <RevealText id="lp-cta-title" className="lp-h2" lines={['Mở bản demo,', 'thử gọi khách đầu tiên.']} />
              <p className="lp-lede">
                Dữ liệu mẫu của một trung tâm tiếng Anh đã có sẵn. Không cần tài khoản, không cần cài đặt.
              </p>
              <div className="lp-cta-actions">
                <Link to="/demo" className="lp-btn lp-btn-light">
                  Mở bản Demo
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <button type="button" className="lp-btn lp-btn-ghost-light" onClick={() => openRegister('pro')}>
                  Đăng ký dùng thử 14 ngày
                </button>
              </div>
            </div>
          </section>
        </main>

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
