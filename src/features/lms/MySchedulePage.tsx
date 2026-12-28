import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Card, Row, Select, Space } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import dayjs, { type Dayjs } from 'dayjs';
import { useNavigate } from 'react-router';
import { PageHeader } from '../../shared/components/PageHeader';
import { PageState } from '../../shared/components/PageState';
import { SummaryCard } from '../../shared/components/SummaryCard';
import { useAuth } from '../../shared/contexts/AuthContext';
import { paginationProps } from '../../shared/utils/pagination';
import { classService } from '../../services/api/class.service';
import { scheduleService } from '../../services/api/schedule.service';
import {
  canRemind, DaySessionsDrawer, isClosed, isThisWeek, isToday, rangeSessions, ScheduleCalendar,
  ScheduleTable, ScheduleViewSwitch, sessionHours, toScheduleSession, type ListRange, type ScheduleSession,
} from './scheduleViews';

const listOf = (res: any): any[] => [res, res?.data, res?.data?.data, res?.items, res?.classes, res?.schedules].find(Array.isArray) || [];

/** "Lịch dạy" for teachers and "Lịch học" for students: the same screen as the admin schedule, limited to one's own sessions. */
export function MySchedulePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const role = user?.role;
  const isTeacher = role === 'teacher';
  const personal = role === 'student';
  const scope = `${user?.id}:${role}`;
  const currentScope = useRef(scope); currentScope.current = scope;
  const requestId = useRef(0);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [owner, setOwner] = useState('');
  const [classIds, setClassIds] = useState<Set<number>>(new Set());
  const [sessions, setSessions] = useState<ScheduleSession[]>([]);
  const [view, setView] = useState<'calendar' | 'list'>('list');
  const [range, setRange] = useState<ListRange>('upcoming');
  const [classId, setClassId] = useState<number>();
  const [calendarDate, setCalendarDate] = useState<Dayjs>(dayjs());
  const [openDay, setOpenDay] = useState<Dayjs | null>(null);

  const load = async () => {
    const request = ++requestId.current, context = currentScope.current;
    try {
      setLoading(true); setLoadError('');
      const [classRes, scheduleRes] = await Promise.all([classService.getMyClasses(), scheduleService.getMySchedules()]);
      if (request !== requestId.current || context !== currentScope.current) return;
      setOwner(context);
      setClassIds(new Set(listOf(classRes).map((item: any) => item.id)));
      setSessions(listOf(scheduleRes).map(toScheduleSession));
    } catch (error: any) {
      if (request === requestId.current && context === currentScope.current) {
        setOwner(context); setSessions([]); setLoadError(error.message || 'Không tải được lịch.');
      }
    } finally {
      if (request === requestId.current && context === currentScope.current) setLoading(false);
    }
  };

  useEffect(() => { setOpenDay(null); setClassId(undefined); load(); return () => { requestId.current++; }; }, [scope]);

  const classOptions = useMemo(() => [...new Map(sessions.filter(s => s.classId).map(s => [s.classId!, s.className])).entries()]
    .map(([value, label]) => ({ value, label })), [sessions]);
  const filtered = useMemo(() => classId ? sessions.filter(s => s.classId === classId) : sessions, [sessions, classId]);
  const listed = useMemo(() => rangeSessions(filtered, range), [filtered, range]);

  const stats = useMemo(() => {
    const active = filtered.filter(s => !isClosed(s));
    return {
      today: active.filter(isToday).length,
      week: active.filter(isThisWeek).length,
      hours: Math.round(active.filter(isThisWeek).reduce((sum, s) => sum + sessionHours(s), 0) * 10) / 10,
      missing: active.filter(s => canRemind(s)).length,
      attended: active.filter(s => ['present', 'late'].includes(s.attendances[0]?.status)).length,
    };
  }, [filtered]);

  const openSession = (s: ScheduleSession) => navigate(`/lms/sessions/${s.id}`);
  const actions = (s: ScheduleSession) => isTeacher && canRemind(s)
    ? <Button size="small" type="primary" onClick={() => openSession(s)}>Điểm danh</Button>
    : <Button size="small" type="link" onClick={() => openSession(s)}>Mở buổi học</Button>;
  const tableOptions = { showTeacher: !isTeacher, personal, action: actions,
    onOpenClass: (s: ScheduleSession) => s.classId && (!isTeacher || classIds.has(s.classId)) ? navigate(`/lms/classes/${s.classId}`) : openSession(s) };

  if (loading && owner !== scope || loadError) return <PageState loading={loading}
    title={loading ? 'Đang tải lịch...' : 'Không tải được lịch'} description={loadError}
    onRetry={load} onBack={() => navigate('/dashboard')} />;

  return (
    <div className="crm-page">
      <PageHeader title={isTeacher ? 'Lịch dạy' : 'Lịch học'}
        actions={<Button icon={<ReloadOutlined />} loading={loading} onClick={load}>Tải lại</Button>} />

      <Row gutter={[16, 16]}>
        <SummaryCard title="Buổi hôm nay" value={stats.today} suffix="buổi" />
        <SummaryCard title="Buổi tuần này" value={stats.week} suffix="buổi" />
        <SummaryCard title={isTeacher ? 'Giờ dạy tuần này' : 'Giờ học tuần này'} value={stats.hours} suffix="giờ" />
        {isTeacher
          ? <SummaryCard title="Buổi chưa điểm danh" value={stats.missing} suffix="buổi" tone="danger" note="Các buổi đã bắt đầu nhưng chưa điểm danh" />
          : <SummaryCard title="Buổi đã tham gia" value={stats.attended} suffix="buổi" note="Gồm buổi có mặt và đi muộn" />}
      </Row>

      <Card size="small">
        <div className="crm-schedule-toolbar">
          <Space wrap size={8}>
            {classOptions.length > 1 && <Select allowClear placeholder="Tất cả lớp" style={{ width: 200 }} value={classId}
              onChange={setClassId} options={classOptions} />}
          </Space>
          <ScheduleViewSwitch view={view} onChange={setView} onToday={() => setCalendarDate(dayjs())} range={range} onRange={setRange} />
        </div>
      </Card>

      {view === 'calendar'
        ? <ScheduleCalendar sessions={filtered} value={calendarDate} onChange={setCalendarDate} onOpenDay={setOpenDay}
          onOpenSession={openSession} personal={personal} />
        : <ScheduleTable sessions={listed} options={tableOptions} loading={loading}
          emptyText={range === 'upcoming' ? 'Chưa có buổi học sắp tới' : 'Chưa có buổi học đã qua'}
          pagination={paginationProps('buổi học', { defaultPageSize: 10 })} />}

      <DaySessionsDrawer date={openDay} onClose={() => setOpenDay(null)} personal={personal} showTeacher={!isTeacher} actions={actions}
        sessions={openDay ? filtered.filter(s => s.date === openDay.format('YYYY-MM-DD')) : []} />
    </div>
  );
}
