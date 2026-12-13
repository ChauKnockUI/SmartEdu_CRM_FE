import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { Phone } from 'lucide-react';
import { EASE_OUT, MOTION_OFF } from './landingMotion';

/* All people, scores and reasons here are sample data for an illustration. */
type Tier = 'hot' | 'warm' | 'cold';
interface Lead {
  id: string;
  name: string;
  initials: string;
  course: string;
  source: string;
  score: number;
  reasons: { text: string; tone?: 'warn' | 'new' }[];
}

const tierOf = (score: number): Tier => (score >= 75 ? 'hot' : score >= 50 ? 'warm' : 'cold');
const tierLabel: Record<Tier, string> = { hot: 'Nóng', warm: 'Ấm', cold: 'Lạnh' };

const START: Lead[] = [
  { id: 'mai-anh', name: 'Nguyễn Mai Anh', initials: 'MA', course: 'IELTS 6.5', source: 'Facebook', score: 89, reasons: [{ text: 'Đã làm bài test online' }, { text: 'Hỏi lịch tối 3-5-7' }] },
  { id: 'ngoc-linh', name: 'Lê Ngọc Linh', initials: 'NL', course: 'Giao tiếp B2', source: 'Zalo', score: 76, reasons: [{ text: 'Trả lời trong 10 phút' }] },
  { id: 'ha-my', name: 'Phạm Hà My', initials: 'HM', course: 'IELTS Foundation', source: 'Giới thiệu', score: 68, reasons: [{ text: 'Người quen giới thiệu' }, { text: 'Quá 3 ngày chưa gọi', tone: 'warn' }] },
  { id: 'minh-quan', name: 'Trần Minh Quân', initials: 'MQ', course: 'TOEIC 650', source: 'Website', score: 57, reasons: [{ text: 'Hẹn gọi lại chiều nay' }] },
  { id: 'khanh-vy', name: 'Đỗ Khánh Vy', initials: 'KV', course: 'Giao tiếp B1', source: 'Google Form', score: 41, reasons: [{ text: 'Chưa nghe máy 2 lần' }] },
];

const INCOMING: Lead[] = [
  { id: 'gia-bao', name: 'Võ Gia Bảo', initials: 'GB', course: 'TOEIC 650', source: 'Zalo', score: 82, reasons: [{ text: 'Mới · hỏi học phí trọn khóa', tone: 'new' }] },
  { id: 'thu-trang', name: 'Hoàng Thu Trang', initials: 'TT', course: 'IELTS 7.0', source: 'Facebook', score: 71, reasons: [{ text: 'Mới · đăng ký test đầu vào', tone: 'new' }] },
  { id: 'ngoc-han', name: 'Bùi Ngọc Hân', initials: 'NH', course: 'Tiếng Anh thiếu nhi', source: 'Website', score: 63, reasons: [{ text: 'Mới · phụ huynh để lại số', tone: 'new' }] },
  { id: 'duc-anh', name: 'Ngô Đức Anh', initials: 'ĐA', course: 'Giao tiếp B1', source: 'Đến trực tiếp', score: 79, reasons: [{ text: 'Mới · đã xem phòng học', tone: 'new' }] },
];

const WHY = [
  { label: 'Đã làm bài test online', value: 18, sign: 'pos' },
  { label: 'Mục tiêu rõ: du học', value: 12, sign: 'pos' },
  { label: 'Hỏi lịch học cụ thể', value: 9, sign: 'pos' },
  { label: 'Chưa xác nhận học phí', value: 6, sign: 'neg' },
] as const;

const ROWS = 5;

export function HeroCallList() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '0px 0px -15% 0px' });
  const reduce = useReducedMotion();
  const [leads, setLeads] = useState<Lead[]>(START);
  const [fresh, setFresh] = useState<string | null>(null);
  const next = useRef(0);

  useEffect(() => {
    if (reduce || MOTION_OFF || !inView) return;
    const timer = window.setInterval(() => {
      const incoming = INCOMING[next.current % INCOMING.length];
      next.current += 1;
      setLeads((current) => {
        const base = current.filter((l) => !INCOMING.some((i) => i.id === l.id));
        const restored = base.length < ROWS ? [...base, ...START.filter((s) => !base.some((b) => b.id === s.id))] : base;
        return [...restored, incoming].sort((a, b) => b.score - a.score).slice(0, ROWS);
      });
      setFresh(incoming.id);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [inView, reduce]);

  return (
    <div ref={ref} className="lp-app" role="img" aria-label="Minh họa màn hình Hôm nay cần gọi: danh sách khách hàng tiềm năng xếp theo điểm, kèm lý do và gợi ý việc tiếp theo">
      <div className="lp-app-bar" aria-hidden="true">
        <img src="/smartedu-mark.svg" alt="" />
        <div>
          <div className="lp-app-title">Hôm nay cần gọi</div>
          <div className="lp-app-sub">Trung tâm Anh ngữ Ánh Dương · 14 lead đang chăm sóc</div>
        </div>
        <div className="lp-app-tabs">
          <span className="lp-chip" data-active="true">Theo điểm</span>
          <span className="lp-chip">Của tôi</span>
          <span className="lp-chip">Quá hạn</span>
        </div>
        <span className="lp-sample-flag">Minh họa</span>
      </div>

      <div className="lp-app-body" aria-hidden="true">
        <div className="lp-calls">
          <div className="lp-calls-head">
            <span>#</span>
            <span>Khách hàng</span>
            <span>Vì sao nên gọi</span>
            <span>Điểm</span>
            <span />
          </div>
          <motion.ol layout={!reduce}>
            <AnimatePresence initial={false} mode="popLayout">
              {leads.map((lead, index) => {
                const tier = tierOf(lead.score);
                return (
                  <motion.li
                    key={lead.id}
                    layout={!reduce}
                    className="lp-call"
                    data-selected={lead.id === 'mai-anh' ? 'true' : undefined}
                    data-fresh={lead.id === fresh ? 'true' : undefined}
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, transition: { duration: 0.2 } }}
                    transition={{ layout: { duration: 0.7, ease: EASE_OUT }, duration: 0.5, ease: EASE_OUT }}
                  >
                    <span className="lp-rank lp-num">{index + 1}</span>
                    <span className="lp-person">
                      <span className="lp-avatar">{lead.initials}</span>
                      <span style={{ minWidth: 0 }}>
                        <span className="lp-person-name" style={{ display: 'block' }}>{lead.name}</span>
                        <span className="lp-person-meta" style={{ display: 'block' }}>{lead.course} · {lead.source}</span>
                        <span className="lp-person-why">
                          <span className="lp-reason" data-tone={lead.reasons[0].tone}>{lead.reasons[0].text}</span>
                        </span>
                      </span>
                    </span>
                    <span className="lp-reasons">
                      {lead.reasons.map((r) => (
                        <span key={r.text} className="lp-reason" data-tone={r.tone}>{r.text}</span>
                      ))}
                    </span>
                    <span className="lp-score" data-tier={tier} title={tierLabel[tier]}>{lead.score}</span>
                    <span className="lp-call-btn" data-quiet={tier === 'cold' ? 'true' : undefined}>
                      <Phone size={13} strokeWidth={2.4} />
                      Gọi
                    </span>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </motion.ol>
        </div>

        <div className="lp-why">
          <div className="lp-why-head">
            <div>
              <div className="lp-person-name">Nguyễn Mai Anh</div>
              <div className="lp-person-meta">IELTS 6.5 · Facebook · Chưa phân công</div>
            </div>
            <span className="lp-score" data-tier="hot">Nóng</span>
          </div>
          <div className="lp-why-score">89<small> /100</small></div>
          <div className="lp-factors">
            {WHY.map((f) => (
              <div key={f.label} className="lp-factor" data-sign={f.sign}>
                <span>{f.label}</span>
                <span className="lp-factor-val">{f.sign === 'neg' ? '−' : '+'}{f.value}</span>
                <span className="lp-factor-bar"><span style={{ width: `${f.value * 4.5}%` }} /></span>
              </div>
            ))}
          </div>
          <div className="lp-next">
            <span className="lp-next-label">Gợi ý việc tiếp theo</span>
            <span>Gọi trong sáng nay, đề xuất lớp tối 3-5-7 và hẹn buổi học thử.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
