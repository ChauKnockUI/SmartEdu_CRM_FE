import type { ReactNode } from 'react';
import { ArrowRightLeft, ArrowUpRight, Check, Mail, Phone, StickyNote, TriangleAlert, Upload } from 'lucide-react';
import { Link } from 'react-router';
import { Magnet, MarkerStroke } from './Marker';

/* The features zone is one board drawing, not a grid of cards. It follows one
   sample enquiry (Nguyễn Mai Anh) along marker arrows: lead table → care log →
   timetable → tuition → roll call → early warning. Explanations are written on
   the board itself; only things that would be printed sit on paper. */

type Lead = { name: string; owner?: string; state?: 'erased' | 'moved' };

/* Stage names match the app (leadStatus.ts). */
const STAGES: { stage: string; ink?: 'blue' | 'green'; leads: Lead[] }[] = [
  { stage: 'Mới tiếp nhận', leads: [{ name: 'Võ Gia Bảo' }, { name: 'Bùi Ngọc Hân' }] },
  { stage: 'Đã liên hệ', leads: [{ name: 'Lê Ngọc Linh', owner: 'Thu' }, { name: 'Đặng Minh Khoa', owner: 'Đức' }] },
  { stage: 'Quan tâm', leads: [{ name: 'Nguyễn Mai Anh', state: 'erased' }, { name: 'Phạm Hà My', owner: 'Đức' }] },
  { stage: 'Học thử', leads: [{ name: 'Nguyễn Mai Anh', owner: 'Thu', state: 'moved' }, { name: 'Hoàng Thu Trang', owner: 'Thu' }] },
  { stage: 'Đã đăng ký', ink: 'green', leads: [{ name: 'Ngô Đức Anh', owner: 'Đức' }] },
];

/* Trần Minh Quân's last eight sessions, marked the way a teacher would. */
const SESSIONS = [true, true, true, true, false, true, false, false];

function Note({ title, children, to, link }: { title: string; children: ReactNode; to?: string; link?: string }) {
  return (
    <div className="lp-note">
      <h3 className="lp-h3">{title}</h3>
      <p>{children}</p>
      {to && (
        <Link to={to} className="lp-link">
          {link} <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

/** Short arrow between stops when the board is stacked into one column. */
function StackArrow() {
  return <MarkerStroke shape="arrowDown" ink="blue" className="lp-stack-arrow" width={5} />;
}

export function FeatureBoard() {
  return (
    <div className="lp-map">
      {/* 1. Lead table, ruled straight onto the board */}
      <div className="lp-stop" data-stop="leads">
        <Note title="Theo dõi khách từ lúc hỏi đến lúc đăng ký" to="/demo/crm/leads" link="Xem bảng lead trong demo">
          Mỗi khách nằm đúng giai đoạn tuyển sinh và có người phụ trách rõ ràng. Quản lý giao lead cho từng tư vấn viên ngay trên bảng.
        </Note>
        <div className="lp-ruled" aria-hidden="true">
          <MarkerStroke shape="rule" ink="black" className="lp-ruled-line" width={3.5} />
          {STAGES.map((col, i) => (
            <div key={col.stage} className="lp-ruled-col">
              {i > 0 && <MarkerStroke shape="post" ink="black" className="lp-ruled-post" width={3} delay={0.08 * i} />}
              <span className="lp-ruled-head" data-ink={col.ink}>{col.stage}</span>
              <ul>
                {col.leads.map((lead) => (
                  <li key={lead.name} data-state={lead.state}>
                    {lead.name}
                    {lead.state !== 'erased' && <small data-empty={lead.owner ? undefined : 'true'}>{lead.owner ?? 'chưa giao'}</small>}
                    {lead.state === 'erased' && <MarkerStroke shape="hop" ink="blue" className="lp-arrow-hop" width={4} delay={0.5} />}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <MarkerStroke shape="drop" ink="blue" className="lp-arrow lp-arrow-care" width={4.5} delay={0.9} />
        </div>
      </div>
      <StackArrow />

      {/* 2. Care log */}
      <div className="lp-stop" data-stop="care">
        <div className="lp-sheet" aria-hidden="true">
          <Magnet color="red" className="lp-pin-c" />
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
              <span><b>Gọi điện</b>Hỏi lịch tối 2-4-6</span>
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
        <Note title="Không quên ai đã nói gì" to="/demo/crm/leads/1" link="Xem lịch sử chăm sóc trong demo">
          Cuộc gọi, email, ghi chú và mỗi lần đổi giai đoạn của một khách nằm chung một dòng thời gian.
        </Note>
        <MarkerStroke shape="sweepLeft" ink="blue" className="lp-arrow lp-arrow-week" width={4.5} delay={0.3} />
        <span className="lp-hand lp-scribble lp-scribble-week" aria-hidden="true">xếp vào lớp tối</span>
      </div>
      <StackArrow />

      {/* 3. Timetable */}
      <div className="lp-stop" data-stop="week">
        <Note title="Xếp lịch không bị trùng" to="/demo/lms/classes" link="Xem lớp học trong demo">
          Hệ thống báo ngay khi phòng học hoặc giáo viên đã có lớp vào khung giờ đó.
        </Note>
        <div className="lp-sheet lp-sheet-week" aria-hidden="true">
          <Magnet color="green" className="lp-pin-l" />
          <Magnet color="green" className="lp-pin-r" />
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
            <div className="lp-week-stack">
              <div className="lp-slot" data-c="a">IELTS 6.5 tối<small>P.203 · cô Hà</small></div>
              <div className="lp-slot lp-annotated" data-c="clash">
                Giao tiếp B1<small>P.203 · trùng phòng</small>
                <MarkerStroke shape="circle" ink="red" className="lp-anno-ring" width={4} />
              </div>
            </div>
            <div className="lp-hide-sm"><div className="lp-slot" data-c="c">TOEIC 650<small>P.105</small></div></div>
            <div className="lp-hide-sm"><div className="lp-slot" data-c="a">IELTS 6.5 tối<small>P.203 · cô Hà</small></div></div>
          </div>
          <div className="lp-clash-msg">
            <TriangleAlert size={16} />
            Phòng 203 đã có lớp IELTS 6.5 tối vào 19:00 thứ 4. Chọn phòng hoặc giờ khác.
          </div>
        </div>
        <MarkerStroke shape="drop" ink="blue" className="lp-arrow lp-arrow-fee" width={4.5} delay={0.3} />
      </div>
      <StackArrow />

      {/* 4. Tuition: a receipt */}
      <div className="lp-stop" data-stop="fee">
        <div className="lp-receipt" aria-hidden="true">
          <Magnet color="yellow" className="lp-pin-c" />
          <p className="lp-receipt-title">Phiếu thu học phí</p>
          <p>Nguyễn Mai Anh</p>
          <p>IELTS 6.5 tối</p>
          <dl>
            <div><dt>Học phí</dt><dd>6.000.000 đ</dd></div>
            <div><dt>Đã thu</dt><dd>3.000.000 đ</dd></div>
            <div data-due="true"><dt>Còn phải thu</dt><dd>3.000.000 đ</dd></div>
          </dl>
        </div>
        <Note title="Học phí và công nợ" to="/demo/finance/payments" link="Xem học phí trong demo">
          Biết ngay khoản nào đã thu, khoản nào còn nợ, và in biên lai.
        </Note>
        <MarkerStroke shape="sweepLong" ink="blue" className="lp-arrow lp-arrow-roll" width={4.5} delay={0.3} />
      </div>
      <StackArrow />

      {/* 5. Roll call, and 6. the warning it leads to, written by hand */}
      <div className="lp-stop" data-stop="roll">
        <Note title="Điểm danh và sổ điểm" to="/demo/lms/students" link="Xem học viên trong demo">
          Giáo viên điểm danh, nhập điểm, và khóa sổ khi kết thúc khóa.
        </Note>
        <div className="lp-sheet lp-sheet-roll" aria-hidden="true">
          <Magnet color="blue" className="lp-pin-l" />
          <table className="lp-rolltable">
            <thead>
              <tr><th>IELTS 6.5 tối</th><th>Điểm</th><th>Có mặt</th></tr>
            </thead>
            <tbody>
              <tr><td>Nguyễn Mai Anh</td><td>7.0</td><td><Check size={15} strokeWidth={3} /></td></tr>
              <tr><td>Lê Hoàng Nam</td><td>8.0</td><td><Check size={15} strokeWidth={3} /></td></tr>
              <tr data-absent="true">
                <td><span className="lp-annotated">Trần Minh Quân<MarkerStroke shape="circle" ink="red" className="lp-anno-ring" width={4} /></span></td>
                <td>5.5</td><td>vắng</td>
              </tr>
            </tbody>
          </table>
        </div>
        <MarkerStroke shape="dropRed" ink="red" className="lp-arrow lp-arrow-risk" width={4.5} delay={0.6} />
      </div>
      <StackArrow />

      <div className="lp-stop" data-stop="risk">
        <div className="lp-tally lp-hand" aria-hidden="true">
          <span className="lp-tally-name">Quân: 8 buổi gần nhất</span>
          <span className="lp-tally-marks">
            {SESSIONS.map((ok, i) => (
              <MarkerStroke key={i} shape={ok ? 'tick' : 'cross'} ink={ok ? 'green' : 'red'} width={4.5} delay={0.07 * i} />
            ))}
          </span>
          <span className="lp-tally-end">vắng 3, hỏi thăm em hôm nay</span>
        </div>
        <Note title="Cảnh báo sớm nguy cơ nghỉ học" to="/demo/ai/predictions" link="Xem cảnh báo trong demo">
          Từ chuyên cần và điểm gần đây, để giáo viên kịp hỏi han học viên.
        </Note>
      </div>

      {/* Along the bottom of the board: what keeps it all running */}
      <div className="lp-stop" data-stop="import">
        <div className="lp-sheet lp-sheet-import" aria-hidden="true">
          <Magnet color="black" className="lp-pin-r" />
          <div className="lp-import">
            <div className="lp-import-head"><Upload size={15} /> leads_thang_12.csv</div>
            <div className="lp-import-row"><span>Phạm Thu Hà</span><span>Facebook</span><span className="lp-ok">Đã thêm<MarkerStroke shape="tick" ink="green" className="lp-anno-tick" width={4} /></span></div>
            <div className="lp-import-row"><span>Nguyễn Mai Anh</span><span>Facebook</span><span className="lp-dup">Trùng, bỏ qua</span></div>
            <div className="lp-import-row"><span>Vũ Quang Huy</span><span>Zalo</span><span className="lp-ok">Đã thêm<MarkerStroke shape="tick" ink="green" className="lp-anno-tick" width={4} delay={0.2} /></span></div>
          </div>
        </div>
        <Note title="Nhập danh sách khách cũ trong vài phút" to="/demo/crm/leads" link="Xem danh sách khách trong demo">
          Đưa lead từ file CSV hoặc Google Form vào hệ thống; lead trùng được chặn lại.
        </Note>
      </div>

      <div className="lp-stop" data-stop="roles">
        <Note title="Đúng người, đúng quyền">Mỗi vai trò chỉ thấy phần việc và dữ liệu của mình.</Note>
        <ul className="lp-hand lp-rolenotes" aria-hidden="true">
          <li><b>Quản lý</b> toàn trung tâm</li>
          <li><b>Tư vấn viên</b> lead được giao</li>
          <li><b>Giáo viên</b> lớp mình dạy</li>
          <li><b>Học viên</b> lịch, điểm, học phí</li>
        </ul>
      </div>

      <div className="lp-stop" data-stop="tenant">
        <div className="lp-labels" aria-hidden="true">
          <span><b>anhduong</b>.smartedu.vn</span>
          <span><b>ten-trung-tam-ban</b>.smartedu.vn</span>
        </div>
        <Note title="Không gian riêng cho từng trung tâm">
          Mỗi trung tâm có tên miền phụ riêng. Dữ liệu giữa các trung tâm tách biệt hoàn toàn.
        </Note>
      </div>
    </div>
  );
}
