import { paginationProps } from '../../shared/utils/pagination';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Button, Card, DatePicker, Popconfirm, Row, Select, Space, Spin, message } from 'antd';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import { BellOutlined, ReloadOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router';
import { SummaryCard } from '../../shared/components/SummaryCard';
import { PageHeader } from '../../shared/components/PageHeader';
import { scheduleService } from '@/services/api/schedule.service';
import { classService } from '@/services/api/class.service';
import { teacherService } from '@/services/api/teacher.service';
import { roomService } from '@/services/api/room.service';
import {
  canRemind, DaySessionsDrawer, isOverdue, rangeSessions, type ListRange, isThisWeek, isToday, ScheduleCalendar, ScheduleTable,
  ScheduleViewSwitch, toScheduleSession, type ScheduleSession,
} from './scheduleViews';

export function SchedulePage() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<ScheduleSession[]>([]);
  const [classesList, setClassesList] = useState<any[]>([]);
  const [teachersList, setTeachersList] = useState<any[]>([]);
  const [roomsList, setRoomsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [remindingId, setRemindingId] = useState<number | null>(null);
  const [remindingAll, setRemindingAll] = useState(false);

  const [view, setView] = useState<'calendar' | 'list'>('calendar');
  const [range, setRange] = useState<ListRange>('upcoming');
  const [classId, setClassId] = useState<number>();
  const [teacherId, setTeacherId] = useState<number>();
  const [roomId, setRoomId] = useState<number>();
  const [status, setStatus] = useState<string>();
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>(null);
  const [calendarDate, setCalendarDate] = useState<Dayjs>(dayjs());
  const [openDay, setOpenDay] = useState<Dayjs | null>(null);
  const [raw, setRaw] = useState<any[]>([]);

  const fetchFilterOptions = async () => {
    try {
      const [classRes, teacherRes, roomRes] = await Promise.all([
        classService.getAll({ limit: 100 }), teacherService.getAll({ limit: 100 }), roomService.getAll({ limit: 100 }),
      ]);
      setClassesList(classRes.data || []); setTeachersList(teacherRes.data || []); setRoomsList(roomRes.data || []);
    } catch { /* filters stay empty */ }
  };

  const fetchSchedules = async () => {
    try {
      setLoading(true);
      const res = await scheduleService.getAll();
      setRaw(res.data || []);
      setSessions((res.data || []).map(toScheduleSession));
    } catch (err: any) {
      message.error(err.message || 'Lỗi tải lịch học');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchFilterOptions(); fetchSchedules(); }, []);

  const remind = async (session: ScheduleSession) => {
    try {
      setRemindingId(session.id);
      const res = await scheduleService.remindAttendance(session.id);
      if (res.data?.sent === false) message.info(res.message);
      else message.success(res.message || 'Đã nhắc giảng viên điểm danh.');
    } catch (err: any) {
      message.error(err.message || 'Không gửi được nhắc điểm danh');
    } finally {
      setRemindingId(null);
    }
  };

  const remindAll = async () => {
    try {
      setRemindingAll(true);
      const res = await scheduleService.remindAllOverdue();
      message.success(res.message || 'Đã nhắc các giảng viên điểm danh.');
      fetchSchedules();
    } catch (err: any) {
      message.error(err.message || 'Không gửi được nhắc điểm danh');
    } finally {
      setRemindingAll(false);
    }
  };

  // The raw rows keep the ids the filters need; the session view keeps what is shown.
  const byId = useMemo(() => new Map(raw.map(item => [item.id, item])), [raw]);
  const totalOverdue = useMemo(() => sessions.filter(s => isOverdue(s)).length, [sessions]);
  const filtered = useMemo(() => sessions.filter(s => {
    const item = byId.get(s.id) || {};
    if (classId && item.class_id !== classId) return false;
    if (teacherId && item.teacher_id !== teacherId) return false;
    if (roomId && item.room_id !== roomId) return false;
    if (status === 'pending_makeup' && !s.scheduleChange?.pendingMakeup) return false;
    if (status === 'makeup' && !s.scheduleChange?.isMakeup) return false;
    if (status === 'attended' && (s.status === 'cancelled' || !s.attendances.length)) return false;
    if (status === 'unattended' && (s.status === 'cancelled' || s.attendances.length)) return false;
    if (status === 'overdue' && !isOverdue(s)) return false;
    if (status === 'cancelled' && s.status !== 'cancelled') return false;
    if (view === 'list' && dateRange?.[0] && dateRange[1]
      && (dayjs(s.date).isBefore(dateRange[0], 'day') || dayjs(s.date).isAfter(dateRange[1], 'day'))) return false;
    return true;
  }), [sessions, byId, classId, teacherId, roomId, status, dateRange, view]);

  const stats = useMemo(() => {
    const active = filtered.filter(s => s.status !== 'cancelled');
    const attended = active.filter(s => s.attendances.length).length;
    return {
      today: filtered.filter(isToday).length, week: filtered.filter(isThisWeek).length, attended,
      attendedRate: active.length ? Math.round(attended / active.length * 100) : 0, overdue: filtered.filter(s => isOverdue(s)).length,
    };
  }, [filtered]);

  // A date range or a status that only concerns past sessions replaces the upcoming/past split.
  const ownRange = !!(dateRange?.[0] && dateRange[1]) || status === 'overdue' || status === 'pending_makeup';
  const listed = useMemo(() => rangeSessions(filtered, ownRange ? null : range), [filtered, range, ownRange]);
  const hasFilters = !!(classId || teacherId || roomId || status || dateRange);
  const openSession = (s: ScheduleSession) => navigate(`/lms/sessions/${s.id}`);
  const actions = (s: ScheduleSession) => <Space size={4}>
    {canRemind(s) && <Button size="small" icon={<BellOutlined />} loading={remindingId === s.id} onClick={() => remind(s)}>Nhắc GV</Button>}
    <Button size="small" type="link" onClick={() => openSession(s)}>Mở buổi học</Button>
  </Space>;
  const tableOptions = { showTeacher: true, action: actions, onOpenClass: (s: ScheduleSession) => navigate(`/lms/classes/${s.classId}`) };

  return (
    <div className="crm-page">
      <PageHeader
        title="Lịch học"
        actions={<Space>
          <Button icon={<ReloadOutlined />} loading={loading} onClick={fetchSchedules}>Tải lại</Button>
          <Button type="primary" onClick={() => navigate('/lms/scheduling')}>Xếp lớp</Button>
        </Space>}
      />

      <Row gutter={[16, 16]}>
        <SummaryCard title="Buổi hôm nay" value={stats.today} suffix="buổi" />
        <SummaryCard title="Buổi tuần này" value={stats.week} suffix="buổi" />
        <SummaryCard title="Đã điểm danh" value={stats.attended} suffix="buổi" caption={`${stats.attendedRate}% số buổi không bị hủy`} />
        <SummaryCard title="Quá giờ chưa điểm danh" value={stats.overdue} suffix="buổi" tone="danger" />
      </Row>

      {totalOverdue > 0 && <Alert type="warning" showIcon
        message={<><strong>{totalOverdue}</strong> buổi học đã kết thúc nhưng chưa được điểm danh.</>}
        action={<Space>
          <Button size="small" onClick={() => { setStatus('overdue'); setView('list'); }}>Xem danh sách</Button>
          <Popconfirm title="Nhắc tất cả giảng viên?" okText="Gửi nhắc" cancelText="Hủy" onConfirm={remindAll}
            description={`Gửi thông báo tới giảng viên của ${totalOverdue} buổi chưa điểm danh.`}>
            <Button size="small" type="primary" icon={<BellOutlined />} loading={remindingAll}>Nhắc tất cả</Button>
          </Popconfirm>
        </Space>} />}

      <Card size="small">
        <div className="crm-schedule-toolbar">
          <Space wrap size={8}>
            <Select allowClear showSearch placeholder="Tất cả lớp" style={{ width: 190 }} value={classId} onChange={setClassId}
              optionFilterProp="label" options={classesList.map(c => ({ label: c.name, value: c.id }))} />
            <Select allowClear showSearch placeholder="Tất cả giảng viên" style={{ width: 180 }} value={teacherId} onChange={setTeacherId}
              optionFilterProp="label" options={teachersList.map(t => ({ label: t.full_name, value: t.id }))} />
            <Select allowClear showSearch placeholder="Tất cả phòng" style={{ width: 150 }} value={roomId} onChange={setRoomId}
              optionFilterProp="label" options={roomsList.map(r => ({ label: r.name, value: r.id }))} />
            <Select allowClear placeholder="Tất cả trạng thái" style={{ width: 190 }} value={status}
              onChange={value => { setStatus(value); if (value === 'pending_makeup') { setView('list'); setDateRange(null); } }}
              options={[
                { label: 'Đã điểm danh', value: 'attended' }, { label: 'Chưa điểm danh', value: 'unattended' },
                { label: `Quá giờ chưa điểm danh (${totalOverdue})`, value: 'overdue' }, { label: 'Đã hủy', value: 'cancelled' },
                { label: 'Chờ xếp học bù', value: 'pending_makeup' }, { label: 'Buổi học bù', value: 'makeup' },
              ]} />
            {view === 'list' && <DatePicker.RangePicker value={dateRange as any} onChange={dates => setDateRange(dates as any)}
              format="DD/MM/YYYY" placeholder={['Từ ngày', 'Đến ngày']} style={{ width: 240 }} />}
            {hasFilters && <Button type="link" onClick={() => {
              setClassId(undefined); setTeacherId(undefined); setRoomId(undefined); setStatus(undefined); setDateRange(null);
            }}>Xóa bộ lọc</Button>}
          </Space>
          <ScheduleViewSwitch view={view} onChange={setView} onToday={() => setCalendarDate(dayjs())}
            range={ownRange ? undefined : range} onRange={setRange} />
        </div>
      </Card>

      {loading && !sessions.length ? <Card className="flex justify-center py-20"><Spin /></Card>
        : view === 'calendar'
          ? <ScheduleCalendar sessions={filtered} value={calendarDate} onChange={setCalendarDate} onOpenDay={setOpenDay} onOpenSession={openSession} />
          : <ScheduleTable sessions={listed} options={tableOptions} loading={loading} emptyText="Không có buổi học phù hợp bộ lọc"
            pagination={paginationProps('buổi học', { defaultPageSize: 10 })} />}

      <DaySessionsDrawer date={openDay} onClose={() => setOpenDay(null)} showTeacher actions={actions}
        sessions={openDay ? filtered.filter(s => s.date === openDay.format('YYYY-MM-DD')) : []} />
    </div>
  );
}
