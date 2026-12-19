import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { EASE_OUT, MOTION_OFF } from './landingMotion';
import { Magnet, MarkerStroke } from './Marker';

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
const magnetOf: Record<Tier, 'red' | 'yellow' | 'blue'> = { hot: 'red', warm: 'yellow', cold: 'blue' };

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
    <div
      ref={ref}
      className="lp-callboard"
      role="img"
      aria-label="Minh họa danh sách Hôm nay cần gọi: khách hàng tiềm năng xếp theo điểm khả năng đăng ký, mỗi người kèm lý do. Dữ liệu mẫu."
    >
      <div className="lp-callboard-head" aria-hidden="true">
        <span className="lp-hand lp-callboard-title">Hôm nay cần gọi</span>
        <span className="lp-hand lp-callboard-note">
          Thu gọi trước 10h
          <MarkerStroke shape="arrowDown" ink="green" className="lp-callboard-arrow" width={4} onLoad delay={1.5} />
        </span>
      </div>

      <motion.ol className="lp-slips" layout={!reduce} aria-hidden="true">
        <AnimatePresence initial={false} mode="popLayout">
          {leads.map((lead, index) => {
            const tier = tierOf(lead.score);
            return (
              <motion.li
                key={lead.id}
                layout={!reduce}
                className="lp-slip"
                data-fresh={lead.id === fresh ? 'true' : undefined}
                initial={{ opacity: 0, y: -18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                transition={{ layout: { duration: 0.7, ease: EASE_OUT }, duration: 0.55, ease: EASE_OUT }}
              >
                <Magnet color={magnetOf[tier]} className="lp-slip-magnet" />
                <span className="lp-slip-rank lp-num">{index + 1}</span>
                <span className="lp-slip-person">
                  <span className="lp-slip-name">{lead.name}</span>
                  <span className="lp-slip-meta">{lead.course} · {lead.source}</span>
                  <span className="lp-slip-reason" data-tone={lead.reasons[0].tone}>{lead.reasons[0].text}</span>
                </span>
                <span className="lp-slip-score" data-tier={tier}>
                  <b className="lp-num">{lead.score}</b>
                  <small>{tierLabel[tier]}</small>
                </span>
                {index === 0 && <MarkerStroke key={lead.id} shape="circle" ink="red" className="lp-slip-circle" width={4} onLoad delay={1.1} />}
              </motion.li>
            );
          })}
        </AnimatePresence>
      </motion.ol>
      <p className="lp-callboard-flag">Minh họa · dữ liệu mẫu</p>
    </div>
  );
}
