import { Alert, Button, Progress, Skeleton, Space, Tag, Typography } from 'antd';
import {
  ArrowRightOutlined, BarChartOutlined, BookOutlined, CalendarOutlined, ClockCircleOutlined,
  DollarOutlined, EnvironmentOutlined, FileTextOutlined, ReloadOutlined, RightOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router';
import type { DashboardOverview, StudentClassProgress } from '../../services/api/dashboard.service';
import { Disclosure } from '../../shared/components/Disclosure';
import { PageHeader } from '../../shared/components/PageHeader';
import { useDetailNavigation } from '../../shared/hooks/useDetailNavigation';
import { getClassStatus } from '../lms/classFilters';
import { SessionStatusTag } from '../lms/sessionStatus';
import { DashboardCard } from './DashboardCard';
import { AttendanceChart } from './DashboardCharts';
import { DashboardWorkCard } from './DashboardWorkCard';

type StudentSession = {
  id: number; name: string; date: string; startTime?: string | null; endTime?: string | null;
  room?: string | null; status: string; scheduleChange?: { isMakeup?: boolean; pendingMakeup?: boolean };
};
type StudentMaterial = { id: number; classId: number; title: string; date: string };

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit',
});
const todayFormat = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh', weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric',
});
const formatDate = (raw: string) => {
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? '' : dateFormat.format(date);
};
const formatTime = (raw?: string | null) => raw?.match(/(?:^|T)(\d{2}:\d{2})/)?.[1];
const sessionTime = (session: StudentSession) =>
  [formatTime(session.startTime), formatTime(session.endTime)].filter(Boolean).join(' – ');

const shortcuts = [
  { to: '/lms/my-profile?tab=grades', title: 'Kết quả học tập', icon: <BarChartOutlined /> },
  { to: '/lms/classes', title: 'Lớp học của tôi', icon: <BookOutlined /> },
  { to: '/lms/my-profile?tab=finance', title: 'Học phí', icon: <DollarOutlined /> },
];

function ClassProgress({ classes, attendance }: { classes: StudentClassProgress[]; attendance: DashboardOverview['attendance'] }) {
  return <DashboardCard title="Tiến độ lớp học">
    <ul className="student-progress-list">
      {classes.map(item => {
        const status = getClassStatus(item.classStatus);
        return <li key={item.classId}>
          <div className="student-progress-heading">
            <div>
              <strong>{item.className}</strong>
              {item.courseName && item.courseName !== item.className && <span>{item.courseName}</span>}
            </div>
            <Tag color={status.color}>{status.label}</Tag>
          </div>
          {item.progressPercent == null
            ? <p className="student-muted">Chưa có lịch học{item.plannedSessions ? ` · Dự kiến ${item.plannedSessions} buổi` : ''}</p>
            : <>
              <div className="student-progress-caption">
                <span>{item.heldSessions}/{item.plannedSessions} buổi đã tổ chức</span>
                <strong>{item.progressPercent}%</strong>
              </div>
              <Progress percent={item.progressPercent} size={['100%', 6]} showInfo={false} />
            </>}
          {item.attendedSessions > 0 && <p className="student-muted">Bạn đã tham gia {item.attendedSessions} buổi</p>}
          {item.pendingMakeupSessions > 0 && <p className="student-makeup">Chờ học bù {item.pendingMakeupSessions} buổi</p>}
          {item.awaitingConfirmationSessions > 0 && <p className="student-muted">{item.awaitingConfirmationSessions} buổi chờ xác nhận</p>}
        </li>;
      })}
    </ul>
    {attendance && attendance.marked > 0 && <AttendanceChart summary={attendance} embedded />}
    <Disclosure label="Cách tính tiến độ và chuyên cần">
      <p>Tiến độ tính theo số buổi đã tổ chức của từng lớp. Buổi chờ học bù vẫn nằm trong kế hoạch.</p>
      <p>Tỷ lệ tham gia tính trên {attendance?.marked || 'các'} buổi đã ghi nhận điểm danh. Có mặt và đi muộn đều được tính là tham gia.</p>
    </Disclosure>
  </DashboardCard>;
}

export function StudentDashboard({ name, overview, loading, error, revision, onReload }: {
  name?: string; overview: DashboardOverview; loading: boolean; error: string | null; revision: number; onReload: () => void;
}) {
  const { openDetail } = useDetailNavigation();
  const ready = !loading && !error;
  const next: StudentSession | null = ready ? overview.lists?.nextClass ?? null : null;
  const sessions: StudentSession[] = ready ? overview.lists?.weekSchedule ?? [] : [];
  const classes = ready ? overview.lists?.classProgress ?? [] : [];
  const materials: StudentMaterial[] = ready ? overview.lists?.materials ?? [] : [];
  const otherSessions = sessions.filter(item => item.id !== next?.id);
  const visibleMaterials = materials.slice(0, 3);
  const openSession = (id: number) => openDetail(`/lms/sessions/${id}`);

  return <div className="crm-page crm-dashboard student-dashboard">
    <PageHeader title="Tổng quan học tập"
      description={[name, todayFormat.format(new Date())].filter(Boolean).join(' · ')}
      actions={<Button icon={<ReloadOutlined />} loading={loading} onClick={onReload}>Tải lại</Button>} />

    <div className="student-dashboard-grid student-dashboard-top">
      <DashboardCard title="Buổi học tiếp theo">
        {loading ? <Skeleton active title={false} paragraph={{ rows: 2 }} />
          : error ? <p className="student-muted">Chưa tải được lịch học.</p>
            : next ? <>
              <Typography.Text strong className="mb-2 block break-words">{next.name}</Typography.Text>
              <div className="crm-dashboard-meta student-next-details">
                {formatDate(next.date) && <span><CalendarOutlined />{formatDate(next.date)}</span>}
                {sessionTime(next) && <span><ClockCircleOutlined />{sessionTime(next)}</span>}
                {next.room && <span><EnvironmentOutlined />{next.room}</span>}
                {next.scheduleChange?.isMakeup && <span>Lịch học bù</span>}
              </div>
            </> : <>
              <Typography.Text strong>{classes.length ? 'Chưa có buổi học sắp tới' : 'Bạn chưa được xếp lớp'}</Typography.Text>
              {!classes.length && <p className="student-muted">Lịch học sẽ xuất hiện sau khi trung tâm xếp lớp.</p>}
            </>}
        {!loading && !error && <Space wrap className="student-next-actions" size={12}>
          {next ? <>
            <Button type="primary" icon={<ArrowRightOutlined />} onClick={() => openSession(next.id)}>Mở buổi học</Button>
            <Link to="/lms/myschedule">Xem lịch học</Link>
          </> : <Link to="/lms/myschedule">Xem lịch học <ArrowRightOutlined /></Link>}
        </Space>}
      </DashboardCard>

      <DashboardCard title="Truy cập nhanh">
        <nav className="student-quick-links" aria-label="Truy cập nhanh">
          {shortcuts.map(item => <Link key={item.to} to={item.to}>
            <span className="student-shortcut-icon">{item.icon}</span>
            <span>{item.title}</span>
            <RightOutlined className="student-row-arrow" />
          </Link>)}
        </nav>
      </DashboardCard>
    </div>

    {error && !loading && <Alert type="error" showIcon message="Không tải được tổng quan học tập." description={error} />}

    <div className="student-dashboard-grid student-dashboard-content">
      {(otherSessions.length > 0 || visibleMaterials.length > 0) && <div className="student-dashboard-column">
        {otherSessions.length > 0 && <DashboardCard title="Lịch học trong 7 ngày" extra={<Link to="/lms/myschedule">Xem toàn bộ</Link>}>
          <ul className="student-session-list">
            {otherSessions.slice(0, 4).map(item => <li key={item.id}>
              <button type="button" className="student-session-row" onClick={() => openSession(item.id)}>
                <span className="student-session-date">{formatDate(item.date) || '—'}</span>
                <span className="student-row-copy">
                  <strong>{item.name}</strong>
                  <span>{[sessionTime(item), item.room].filter(Boolean).join(' · ')}</span>
                  {(item.status !== 'scheduled' || item.scheduleChange?.isMakeup || item.scheduleChange?.pendingMakeup)
                    && <SessionStatusTag status={item.status} scheduleChange={item.scheduleChange} />}
                </span>
                <RightOutlined className="student-row-arrow" />
              </button>
            </li>)}
          </ul>
        </DashboardCard>}
        {visibleMaterials.length > 0 && <DashboardCard title="Tài liệu gần đây" extra={<Link to="/lms/classes">Xem các lớp</Link>}>
          <ul className="student-session-list">
            {visibleMaterials.map(item => <li key={item.id}>
              <button type="button" className="student-session-row" onClick={() => openDetail(`/lms/classes/${item.classId}?tab=materials`)}>
                <span className="student-shortcut-icon"><FileTextOutlined /></span>
                <span className="student-row-copy"><strong>{item.title}</strong><span>{formatDate(item.date)}</span></span>
                <RightOutlined className="student-row-arrow" />
              </button>
            </li>)}
          </ul>
        </DashboardCard>}
      </div>}
      <div className="student-dashboard-column">
        {classes.length > 0 && <ClassProgress classes={classes} attendance={overview.attendance} />}
        <DashboardWorkCard revision={revision} heading="Cần lưu ý" hideEmpty />
      </div>
    </div>
  </div>;
}
