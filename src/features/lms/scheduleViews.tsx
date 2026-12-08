import type { ReactNode } from 'react';
import { Button, Calendar, Card, Drawer, Empty, Grid, Segmented, Space, Table, Tag, Tooltip, Typography } from 'antd';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import dayjs, { type Dayjs } from 'dayjs';
import 'dayjs/locale/vi';
import { getSessionStatus, type SessionChangeState } from './sessionStatus';

dayjs.locale('vi');

/** One session as every schedule screen (admin, teacher, student) shows it. */
export interface ScheduleSession {
  id: number;
  classId: number | null;
  className: string;
  courseName: string | null;
  date: string;
  start: string;
  end: string;
  room: string | null;
  teacher: string | null;
  status: string;
  scheduleChange?: SessionChangeState;
  attendances: { status: string }[];
}

const weekdays = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
export const weekday = (date: string) => weekdays[dayjs(date).day()];

export const hhmm = (value?: string | Date | null) => {
  const text = value ? String(value) : '';
  return text.match(/T(\d{2}:\d{2})/)?.[1] || (/^\d{2}:\d{2}/.test(text) ? text.slice(0, 5) : '');
};

export function toScheduleSession(item: any): ScheduleSession {
  return {
    id: item.id,
    classId: item.class_id ?? item.classId ?? item.class?.id ?? null,
    className: item.class?.name || item.className || item.class_name || 'Buổi học',
    courseName: item.class?.course?.name ?? null,
    date: dayjs(item.date).format('YYYY-MM-DD'),
    start: hhmm(item.start_time ?? item.startTime),
    end: hhmm(item.end_time ?? item.endTime),
    room: item.room?.name || (typeof item.room === 'string' ? item.room : null) || null,
    teacher: item.teacher?.full_name || null,
    status: item.class?.status === 'cancelled' ? 'cancelled' : item.status || 'scheduled',
    scheduleChange: item.scheduleChange,
    attendances: item.attendances || [],
  };
}

const period = (s: ScheduleSession) => {
  if (!s.start || !s.end) return null;
  const start = new Date(`${s.date}T${s.start}:00+07:00`).getTime();
  const end = new Date(`${s.date}T${s.end}:00+07:00`).getTime();
  return Number.isFinite(start) && Number.isFinite(end) && end > start ? { start, end } : null;
};
export const isClosed = (s: ScheduleSession) => s.status === 'cancelled' || !!s.scheduleChange?.pendingMakeup;
/** The session has begun, nobody has taken attendance yet, so a reminder makes sense. */
export const canRemind = (s: ScheduleSession, now = Date.now()) => {
  const p = period(s);
  return !isClosed(s) && !s.attendances.length && !!p && now >= p.start;
};
export const isOverdue = (s: ScheduleSession, now = Date.now()) => canRemind(s, now) && now >= period(s)!.end;
export const hasEnded = (s: ScheduleSession, now = Date.now()) => { const p = period(s); return !!p && now >= p.end; };
export const isToday = (s: ScheduleSession) => s.date === dayjs().format('YYYY-MM-DD');
export const isThisWeek = (s: ScheduleSession) => dayjs(s.date).isSame(dayjs(), 'week');
export const sessionHours = (s: ScheduleSession) => { const p = period(s); return p ? (p.end - p.start) / 3600000 : 0; };

const personalMeta: Record<string, [string, string]> = {
  present: ['green', 'Có mặt'], late: ['orange', 'Muộn'], absent: ['red', 'Vắng'], excused: ['blue', 'Vắng có phép'],
};

/**
 * The state of a session in one or two tags. Upcoming sessions show nothing extra, so the
 * list only draws attention to what changed or what needs doing.
 */
export function SessionState({ session, personal = false }: { session: ScheduleSession; personal?: boolean }) {
  const change = session.status === 'cancelled' || session.scheduleChange?.pendingMakeup || session.scheduleChange?.isMakeup;
  const tags: ReactNode[] = [];
  if (change) { const meta = getSessionStatus(session.status, session.scheduleChange); tags.push(<Tag key="s" color={meta.color}>{meta.label}</Tag>); }
  if (!isClosed(session)) {
    if (session.attendances.length) {
      const meta = personal ? personalMeta[session.attendances[0].status] : ['green', 'Đã điểm danh'];
      tags.push(<Tag key="a" color={meta?.[0]}>{meta?.[1] || 'Đã điểm danh'}</Tag>);
    } else if (!personal && isOverdue(session)) tags.push(<Tag key="a" color="red">Chưa điểm danh</Tag>);
    else if (hasEnded(session)) tags.push(<Tag key="a">{personal ? 'Chưa có điểm danh' : 'Chưa điểm danh'}</Tag>);
  }
  if (!tags.length) return <Typography.Text type="secondary">{hasEnded(session) ? 'Đã kết thúc' : 'Sắp diễn ra'}</Typography.Text>;
  return <Space size={4} wrap>{tags}</Space>;
}

/** Calendar colour, same meaning for every role. */
const tone = (s: ScheduleSession, personal: boolean) => isClosed(s) ? 'is-cancelled'
  : s.attendances.length ? (personal && s.attendances[0].status === 'absent' ? 'is-absent' : 'is-done')
    : !personal && isOverdue(s) ? 'is-late' : 'is-planned';

const legend = (personal: boolean) => [
  ['is-planned', 'Sắp diễn ra'], ['is-done', personal ? 'Đã tham gia' : 'Đã điểm danh'],
  ...(personal ? [['is-absent', 'Vắng']] : [['is-late', 'Quá giờ, chưa điểm danh']]), ['is-cancelled', 'Nghỉ / hủy'],
];

export function ScheduleViewSwitch({ view, onChange, onToday, range, onRange }: {
  view: 'calendar' | 'list'; onChange: (view: 'calendar' | 'list') => void; onToday?: () => void;
  /** Upcoming/past split shown in the list view; omitted when another filter decides the dates. */
  range?: ListRange; onRange?: (range: ListRange) => void;
}) {
  return <Space wrap className="crm-schedule-switch">
    {view === 'list' && range && onRange && <ListRangeSwitch value={range} onChange={onRange} />}
    {view === 'calendar' && onToday && <Button onClick={onToday}>Hôm nay</Button>}
    <Segmented value={view} onChange={value => onChange(value as 'calendar' | 'list')}
      options={[{ label: 'Lịch', value: 'calendar' }, { label: 'Danh sách', value: 'list' }]} />
  </Space>;
}

export type ListRange = 'upcoming' | 'past';
/** Upcoming sessions from today on, oldest first; past sessions newest first. */
export function rangeSessions(sessions: ScheduleSession[], range: ListRange | null) {
  const today = dayjs().format('YYYY-MM-DD');
  const key = (s: ScheduleSession) => s.date + s.start;
  if (!range) return [...sessions].sort((a, b) => key(b).localeCompare(key(a)));
  return range === 'upcoming'
    ? sessions.filter(s => s.date >= today).sort((a, b) => key(a).localeCompare(key(b)))
    : sessions.filter(s => s.date < today).sort((a, b) => key(b).localeCompare(key(a)));
}
export function ListRangeSwitch({ value, onChange }: { value: ListRange; onChange: (value: ListRange) => void }) {
  return <Segmented value={value} onChange={next => onChange(next as ListRange)}
    options={[{ label: 'Sắp tới', value: 'upcoming' }, { label: 'Đã qua', value: 'past' }]} />;
}

export function ScheduleCalendar({ sessions, value, onChange, onOpenDay, onOpenSession, personal = false }: {
  sessions: ScheduleSession[]; value: Dayjs; onChange: (date: Dayjs) => void;
  onOpenDay: (date: Dayjs) => void; onOpenSession: (session: ScheduleSession) => void; personal?: boolean;
}) {
  const screens = Grid.useBreakpoint();
  const full = !!screens.md;
  const byDay = new Map<string, ScheduleSession[]>();
  for (const s of sessions) byDay.set(s.date, [...(byDay.get(s.date) || []), s]);
  for (const list of byDay.values()) list.sort((a, b) => a.start.localeCompare(b.start));
  const cell = (date: Dayjs) => {
    const day = byDay.get(date.format('YYYY-MM-DD')) || [];
    if (!day.length) return null;
    if (!full) return <span className={`crm-cal-dot ${tone(day[0], personal)}`} aria-label={`${day.length} buổi`} />;
    const shown = day.slice(0, 3);
    return <div className="crm-cal-day">
      {shown.map(s => <Tooltip key={s.id} title={[`${s.start}–${s.end}`, s.className, s.room, !personal ? s.teacher : null]
        .filter(Boolean).join(' · ')}>
        <button type="button" className={`crm-cal-chip ${tone(s, personal)}`}
          onClick={event => { event.stopPropagation(); onOpenSession(s); }}>
          <b>{s.start}</b> {s.className}
        </button>
      </Tooltip>)}
      {day.length > shown.length && <button type="button" className="crm-cal-more"
        onClick={event => { event.stopPropagation(); onOpenDay(date); }}>+{day.length - shown.length} buổi</button>}
    </div>;
  };
  return <Card size="small">
    <Calendar fullscreen={full} value={value} onChange={onChange}
      onSelect={(date, info) => { onChange(date); if (info.source === 'date' && byDay.has(date.format('YYYY-MM-DD'))) onOpenDay(date); }}
      cellRender={(date, info) => info.type === 'date' ? cell(date) : info.originNode} />
    <div className="crm-cal-legend">
      {legend(personal).map(([key, label]) => <span key={key}><i className={`crm-cal-dot ${key}`} />{label}</span>)}
    </div>
  </Card>;
}

export function scheduleColumns({ showTeacher, personal = false, onOpenClass, action }: {
  showTeacher: boolean; personal?: boolean; onOpenClass?: (session: ScheduleSession) => void;
  action: (session: ScheduleSession) => ReactNode;
}): ColumnsType<ScheduleSession> {
  return [
    { title: 'Ngày', key: 'date', width: 150, render: (_, s) => <div>
      <div className="font-medium">{dayjs(s.date).format('DD/MM/YYYY')}</div>
      <Typography.Text type="secondary" className="text-xs">{isToday(s) ? 'Hôm nay' : weekday(s.date)}</Typography.Text>
    </div> },
    { title: 'Giờ', key: 'time', width: 120, render: (_, s) => s.start ? `${s.start}–${s.end}` : '—' },
    { title: 'Lớp học', key: 'class', width: 230, render: (_, s) => <div className="min-w-0">
      {onOpenClass && s.classId ? <Typography.Link onClick={() => onOpenClass(s)}>{s.className}</Typography.Link> : s.className}
      {s.courseName && <div className="text-xs text-gray-500">{s.courseName}</div>}
    </div> },
    { title: 'Phòng', key: 'room', width: 120, render: (_, s) => s.room || <Typography.Text type="secondary">Chưa xếp</Typography.Text> },
    ...(showTeacher ? [{ title: 'Giảng viên', key: 'teacher', width: 170,
      render: (_: unknown, s: ScheduleSession) => s.teacher || <Typography.Text type="secondary">Chưa phân công</Typography.Text> }] : []),
    { title: 'Trạng thái', key: 'state', width: 190, render: (_, s) => <SessionState session={s} personal={personal} /> },
    { title: '', key: 'action', width: 170, align: 'right', render: (_, s) => action(s) },
  ];
}

type ColumnOptions = Parameters<typeof scheduleColumns>[0];

/** The session list. On a phone each session is one compact block instead of a wide table. */
export function ScheduleTable({ sessions, options, pagination, loading, emptyText }: {
  sessions: ScheduleSession[]; options: ColumnOptions; pagination: TablePaginationConfig | false;
  loading?: boolean; emptyText: string;
}) {
  const screens = Grid.useBreakpoint();
  const columns: ColumnsType<ScheduleSession> = screens.md ? scheduleColumns(options) : [{ key: 'session', render: (_, s) => <div className="flex flex-col gap-1">
    <div className="flex items-start justify-between gap-2">
      <span className="font-medium">{isToday(s) ? 'Hôm nay' : `${weekday(s.date)}, ${dayjs(s.date).format('DD/MM')}`} · {s.start}–{s.end}</span>
      <SessionState session={s} personal={options.personal} />
    </div>
    <div>{s.className}</div>
    <div className="text-xs text-gray-500">{[s.room || 'Chưa xếp phòng', options.showTeacher ? s.teacher || 'Chưa phân công' : null].filter(Boolean).join(' · ')}</div>
    <div className="flex justify-end">{options.action(s)}</div>
  </div> }];
  return <Card size={screens.md ? 'default' : 'small'}>
    <Table<ScheduleSession> rowKey="id" dataSource={sessions} columns={columns} loading={loading} pagination={pagination}
      showHeader={!!screens.md} scroll={screens.md ? { x: 980 } : undefined} rowClassName={s => isToday(s) ? 'crm-row-today' : ''}
      locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={emptyText} /> }} />
  </Card>;
}

export function DaySessionsDrawer({ date, sessions, onClose, personal = false, showTeacher, actions }: {
  date: Dayjs | null; sessions: ScheduleSession[]; onClose: () => void; personal?: boolean; showTeacher: boolean;
  actions: (session: ScheduleSession) => ReactNode;
}) {
  return <Drawer open={!!date} onClose={onClose} width={440}
    title={date ? `${weekday(date.format('YYYY-MM-DD'))}, ${date.format('DD/MM/YYYY')}` : null}>
    {!sessions.length ? <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Không có buổi học trong ngày này" />
      : <div className="crm-day-list">
        {[...sessions].sort((a, b) => a.start.localeCompare(b.start)).map(s => <div key={s.id} className="crm-day-item">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="font-semibold">{s.start}–{s.end} · {s.className}</div>
              <div className="text-xs text-gray-500">
                {[s.room || 'Chưa xếp phòng', showTeacher ? s.teacher || 'Chưa phân công giảng viên' : null].filter(Boolean).join(' · ')}
              </div>
            </div>
            <SessionState session={s} personal={personal} />
          </div>
          <div className="crm-day-actions">{actions(s)}</div>
        </div>)}
      </div>}
  </Drawer>;
}
