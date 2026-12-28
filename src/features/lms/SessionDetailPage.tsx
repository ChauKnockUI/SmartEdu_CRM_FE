import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Input,
  Grid,
  message,
  Radio,
  Segmented,
  Space,
  Table,
  Tag,
  Tabs,
  Typography,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  ReloadOutlined,
  SaveOutlined,
  BellOutlined,
} from '@ant-design/icons';
import { PageHeader } from '../../shared/components/PageHeader';
import { PageState } from '../../shared/components/PageState';
import { useParams, useSearchParams } from 'react-router';
import { InfoHint } from '../../shared/components/InfoHint';
import { useDetailNavigation } from '../../shared/hooks/useDetailNavigation';
import { attendanceService } from '../../services/api/attendance.service';
import { scheduleService, type ScheduleChange } from '../../services/api/schedule.service';
import { usePermissions } from '../../shared/hooks/usePermissions';
import { useAuth } from '../../shared/contexts/AuthContext';
import dayjs from 'dayjs';
import { SessionStatusTag } from './sessionStatus';
import { SessionScheduleActions } from './SessionScheduleActions';
import { MaterialPanel } from './MaterialPanel';
import { SessionGradebook } from './GradebookPanel';
import { summarizeAttendance, isAttendanceAttention } from '../../shared/utils/attendance';

type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

interface AttendanceRecord {
  id?: number;
  student_id: number;
  studentName: string;
  email?: string;
  status: AttendanceStatus | null;
  notes: string;
  is_attendance_unlocked?: boolean;
}

interface SessionData {
  scheduleId: number;
  date: Date;
  startTime: Date | null;
  endTime: Date | null;
  classId?: number | null;
  className: string;
  teacherName: string;
  roomName?: string;
  status: string;
  scheduleChange?: ScheduleChange;
  attendanceAccess: { canMark: boolean; blockReason: string; canRequestUnlock: boolean;
    timeLocked: boolean; cancelled: boolean; notStarted: boolean };
  lessonContent?: string | null;
  notes?: string | null;
  is_attendance_unlocked?: boolean;
  enrolledStudents: {
    id: number;
    name: string;
    email: string;
    attendance: {
      status: AttendanceStatus;
      notes: string | null;
    } | null;
  }[];
}

const statusConfig: Record<AttendanceStatus, { color: string; label: string; short: string }> = {
  present: { color: 'success', label: 'Có mặt', short: 'Có mặt' },
  late: { color: 'warning', label: 'Muộn', short: 'Muộn' },
  absent: { color: 'error', label: 'Vắng', short: 'Vắng' },
  excused: { color: 'blue', label: 'Vắng có phép', short: 'Có phép' },
};
const statusOrder = Object.keys(statusConfig) as AttendanceStatus[];
const weekdays = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];

export function SessionDetailPage() {
  const { id: scheduleId } = useParams();
  const { openDetail, goBack, navigationState } = useDetailNavigation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, token } = useAuth();
  const role = user?.role;
  const permissions = usePermissions();
  const screens = Grid.useBreakpoint();

  const [loading, setLoading] = useState(true);
  const scope = `${user?.id}:${role}:${scheduleId}`;
  const currentScope = useRef(scope); currentScope.current = scope;
  const requestId = useRef(0);
  const fetchAbort = useRef<AbortController | null>(null);
  const [loadedScope, setLoadedScope] = useState('');
  const [loadedSession, setSessionData] = useState<SessionData | null>(null);
  const sessionData = loadedScope === scope ? loadedSession : null;
  const [loadError, setLoadError] = useState('');
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [lessonContent, setLessonContent] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [reminding, setReminding] = useState(false);
  const [togglingUnlock, setTogglingUnlock] = useState(false);
  const [requestingUnlock, setRequestingUnlock] = useState(false);
  const [unlockRequested, setUnlockRequested] = useState(false);
  const [scheduleActionActive, setScheduleActionActive] = useState(false);
  const savingRef = useRef(false);


  const access = sessionData?.attendanceAccess;
  const canEditAttendance = permissions.canTakeAttendance && role === 'teacher' && !!access?.canMark;
  const canViewFullAttendance = role === 'teacher' || role === 'admin' || role === 'sale';
  const canViewMaterials = ['admin', 'teacher', 'student'].includes(role || '');
  const canViewGrades = role === 'admin' || role === 'teacher';
  const requestedTab = searchParams.get('tab') || (canViewMaterials && (role === 'student' || searchParams.has('material_scope')) ? 'materials' : 'overview');
  const activeTab = ['overview', 'schedule', ...(canViewMaterials ? ['materials'] : []), ...(canViewGrades ? ['grades'] : [])]
    .includes(requestedTab) ? requestedTab : 'overview';
  const showAttendanceTools = activeTab !== 'grades';
  const changeTab = (tab: string) => setSearchParams(previous => { const next = new URLSearchParams(previous); next.set('tab', tab); return next; }, { replace: true, state: navigationState });
  const filter = searchParams.get('attendance') || 'all';
  const attendanceFilter = ['all', 'unmarked', 'attention'].includes(filter) ? filter : 'all';
  const setAttendanceFilter = (value: string) => setSearchParams(previous => {
    const next = new URLSearchParams(previous); if (value === 'all') next.delete('attendance'); else next.set('attendance', value); return next;
  }, { replace: true, state: navigationState });

  const handleRemindTeacher = async () => {
    try {
      setReminding(true);
      const res = await scheduleService.remindAttendance(Number(scheduleId));
      if (scope !== currentScope.current) return;
      if (res.data?.sent === false) message.info(res.message);
      else message.success(res.message || 'Đã gửi thông báo nhắc giảng viên điểm danh thành công!');
    } catch (err: any) {
      if (scope === currentScope.current) message.error(err.message || 'Lỗi gửi nhắc điểm danh');
    } finally {
      if (scope === currentScope.current) setReminding(false);
    }
  };

  const isLockedByTime = !!access?.timeLocked;

  const handleToggleUnlock = async (unlock: boolean) => {
    try {
      setTogglingUnlock(true);
      const res = await attendanceService.toggleUnlock(Number(scheduleId), unlock);
      if (scope !== currentScope.current) return;
      window.dispatchEvent(new Event('crm:notifications-changed'));
      message.success(res.message);
      await fetchSessionAttendance();
    } catch (err: any) {
      if (scope === currentScope.current) message.error(err.message || 'Thao tác thất bại');
    } finally {
      if (scope === currentScope.current) setTogglingUnlock(false);
    }
  };

  const handleRequestUnlock = async () => {
    if (!access?.canRequestUnlock || requestingUnlock || unlockRequested) return;
    try {
      setRequestingUnlock(true);
      const res = await attendanceService.requestUnlock(Number(scheduleId));
      if (scope !== currentScope.current) return;
      setUnlockRequested(true);
      message.success(res.message);
    } catch (err: any) {
      if (scope === currentScope.current) message.error(err.message || 'Lỗi gửi yêu cầu');
    } finally {
      if (scope === currentScope.current) setRequestingUnlock(false);
    }
  };

  useEffect(() => {
    currentScope.current = scope;
    setSessionData(null); setLoadedScope(''); setAttendance([]); setLessonContent(''); setLoadError('');
    setEditMode(false); setSaving(false); setReminding(false); setTogglingUnlock(false); setRequestingUnlock(false); setUnlockRequested(false);
    setScheduleActionActive(false);
    fetchSessionAttendance();
    return () => { requestId.current++; fetchAbort.current?.abort(); if (currentScope.current === scope) currentScope.current = ''; };
  }, [scope]);

  const fetchSessionAttendance = async () => {
    const request = ++requestId.current;
    fetchAbort.current?.abort();
    const controller = new AbortController(); fetchAbort.current = controller;
    try {
      setLoading(true);
      setLoadError('');

      const res = await attendanceService.getSessionAttendance(Number(scheduleId), controller.signal);
      if (scope !== currentScope.current || request !== requestId.current || controller.signal.aborted) return;
      if (!res.success || !res.data) throw new Error('Không tìm thấy buổi học trong phạm vi được xem.');

      if (res.success && res.data) {
        const data: SessionData = res.data;
        setSessionData(data);
        setLoadedScope(scope);

        setLessonContent(data.lessonContent || data.notes || '');

        const attendanceRecords: AttendanceRecord[] = data.enrolledStudents.map((student) => ({
          id: student.id,
          student_id: student.id,
          studentName: student.name,
          email: student.email,
          status: student.attendance?.status || null,
          notes: student.attendance?.notes || '',
        }));

        setAttendance(attendanceRecords);
      }
    } catch (error: any) {
      if (scope === currentScope.current && request === requestId.current && !controller.signal.aborted) {
        setLoadError(error.message || 'Không tải được dữ liệu điểm danh.'); setSessionData(null); setAttendance([]);
      }
    } finally {
      if (scope === currentScope.current && request === requestId.current) setLoading(false);
    }
  };

  const formatTime = (value?: string | Date | null) => {
    if (!value) return 'N/A';

    const text = String(value);

    const isoMatch = text.match(/T(\d{2}:\d{2})/);
    if (isoMatch) {
      return isoMatch[1];
    }

    if (/^\d{2}:\d{2}/.test(text)) {
      return text.slice(0, 5);
    }

    return text;
  };

  const handleSaveAttendance = async () => {
    if (!canEditAttendance || savingRef.current) return;
    const unmarked = attendance.filter(item => !item.status).length;
    if (!attendance.length || unmarked) {
      message.warning(unmarked ? `Còn ${unmarked} học viên chưa được chọn trạng thái.` : 'Chưa có học viên để điểm danh.'); return;
    }
    savingRef.current = true;
    try {
      setSaving(true);

      const attendanceData = attendance.map((rec) => ({
        student_id: rec.student_id,
        status: rec.status!,
        notes: rec.notes || undefined,
      }));

      const result = await attendanceService.markAttendance(Number(scheduleId), {
        lessonContent,
        attendances: attendanceData,
      });
      if (scope !== currentScope.current) return;
      if (result.success) window.dispatchEvent(new Event('crm:notifications-changed'));

      message.success('Đã lưu điểm danh thành công');
      setEditMode(false);
      await fetchSessionAttendance();
    } catch (error: any) {
      if (scope === currentScope.current) message.error(error.message || 'Lỗi lưu điểm danh');
    } finally {
      savingRef.current = false;
      if (scope === currentScope.current) setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditMode(false);
    setLessonContent(sessionData?.lessonContent || sessionData?.notes || '');

    const attendanceRecords: AttendanceRecord[] =
      sessionData?.enrolledStudents.map((student) => ({
        id: student.id,
        student_id: student.id,
        studentName: student.name,
        email: student.email,
        status: student.attendance?.status || null,
        notes: student.attendance?.notes || '',
      })) || [];

    setAttendance(attendanceRecords);
  };

  const handleAttendanceChange = (studentId: number, status: AttendanceStatus) => {
    setAttendance((prev) =>
      prev.map((item) => (item.student_id === studentId ? { ...item, status } : item))
    );
  };

  const handleNotesChange = (studentId: number, notes: string) => {
    setAttendance((prev) =>
      prev.map((item) => (item.student_id === studentId ? { ...item, notes } : item))
    );
  };

  const visibleAttendance = access?.cancelled ? attendance : attendance.filter(item => attendanceFilter === 'all'
    || (attendanceFilter === 'unmarked' ? !item.status : isAttendanceAttention(item.status)));
  const editing = canEditAttendance && editMode;

  const summary = useMemo(() => summarizeAttendance(attendance), [attendance]);

  const renderStatusTag = (status: AttendanceStatus | null) => {
    if (access?.cancelled) return <Tag>Không áp dụng</Tag>;
    if (!status) return <Typography.Text type="secondary">Chưa điểm danh</Typography.Text>;
    return <Tag color={statusConfig[status].color} className="m-0">{statusConfig[status].label}</Tag>;
  };
  const nameCell = (record: AttendanceRecord) => role !== 'student'
    ? <Typography.Link onClick={() => openDetail(`/lms/students/${record.student_id}`)}>{record.studentName}</Typography.Link>
    : record.studentName;
  const statusPicker = (record: AttendanceRecord) => <Radio.Group className="crm-att-picker" optionType="button" size="small"
    disabled={saving} value={record.status ?? undefined} aria-label={`Trạng thái của ${record.studentName}`}
    onChange={event => handleAttendanceChange(record.student_id, event.target.value)}
    options={statusOrder.map(value => ({ value, label: statusConfig[value].short, className: `is-${value}` }))} />;
  const noteInput = (record: AttendanceRecord) => <Input size="small" disabled={saving} maxLength={1000} value={record.notes}
    placeholder="Ghi chú (nếu có)" aria-label={`Ghi chú cho ${record.studentName}`}
    onChange={event => handleNotesChange(record.student_id, event.target.value)} />;

  const attendanceColumns: ColumnsType<AttendanceRecord> = screens.md ? [
    { title: 'Học viên', key: 'studentName', width: 220, render: (_, record) => nameCell(record) },
    { title: 'Trạng thái', key: 'status', width: editing ? 290 : 150,
      render: (_, record) => editing ? statusPicker(record) : renderStatusTag(record.status) },
    { title: 'Ghi chú', key: 'notes', render: (_, record) => editing ? noteInput(record)
      : record.notes || <Typography.Text type="secondary">—</Typography.Text> },
  ] : [
    { title: 'Học viên', key: 'studentName', render: (_, record) => <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">{nameCell(record)}{!editing && renderStatusTag(record.status)}</div>
      {editing && <>{statusPicker(record)}{noteInput(record)}</>}
      {!editing && record.notes && <Typography.Text type="secondary" className="text-[13px]">{record.notes}</Typography.Text>}
    </div> },
  ];

  const buildActions = () => {
    if (!sessionData || access?.cancelled || access?.notStarted) return null;
    if (role === 'admin') {
      const isAttended = sessionData.enrolledStudents.some(s => !!s.attendance);
      return !isAttended && sessionData.enrolledStudents.length > 0 ? <Button icon={<BellOutlined />} loading={reminding}
        disabled={scheduleActionActive} onClick={handleRemindTeacher}>Nhắc giáo viên điểm danh</Button> : null;
    }
    if (!canEditAttendance) return null;
    if (!editMode) return <Button type="primary" disabled={!attendance.length || scheduleActionActive}
      onClick={() => { changeTab('overview'); setEditMode(true); }}>
      {sessionData.enrolledStudents.some(s => !!s.attendance) ? 'Sửa điểm danh' : 'Bắt đầu điểm danh'}
    </Button>;
    return <Space>
      <Button disabled={saving} onClick={handleCancelEdit}>Hủy</Button>
      <Button type="primary" icon={<SaveOutlined />} onClick={handleSaveAttendance} loading={saving}>Lưu điểm danh</Button>
    </Space>;
  };

  // One short notice at most; the action that resolves it sits inside the notice.
  const notice = (() => {
    if (!sessionData || !showAttendanceTools) return null;
    if (access?.cancelled) return <Alert showIcon type="warning" message={sessionData.scheduleChange?.pendingMakeup
      ? 'Buổi học đã nghỉ, đang chờ xếp học bù. Không điểm danh buổi này.' : 'Buổi học hoặc lớp học đã hủy. Không điểm danh buổi này.'} />;
    if (access?.notStarted) return <Alert showIcon type="info" message="Chưa đến giờ học. Khi đến giờ, bấm Tải lại để bắt đầu điểm danh." />;
    if (sessionData.is_attendance_unlocked) return <Alert showIcon type="success" message="Admin đã mở quyền điểm danh cho buổi này."
      action={role === 'admin' ? <Button size="small" loading={togglingUnlock} disabled={scheduleActionActive}
        onClick={() => handleToggleUnlock(false)}>Khóa lại</Button> : undefined} />;
    if (role === 'admin' && isLockedByTime) return <Alert showIcon type="info"
      message="Đã quá 48 giờ nên giáo viên không còn điểm danh được buổi này."
      action={<Button size="small" type="primary" loading={togglingUnlock} disabled={scheduleActionActive}
        onClick={() => handleToggleUnlock(true)}>Mở quyền điểm danh</Button>} />;
    if (role === 'teacher' && access?.canRequestUnlock) return <Alert showIcon type="warning"
      message={unlockRequested ? 'Đã gửi yêu cầu mở khóa. Khi Admin mở, bấm Tải lại để điểm danh.' : 'Đã quá 48 giờ nên buổi học bị khóa điểm danh.'}
      action={!unlockRequested ? <Button size="small" loading={requestingUnlock} disabled={scheduleActionActive}
        onClick={handleRequestUnlock}>Yêu cầu Admin mở khóa</Button> : undefined} />;
    if (role === 'teacher' && !access?.canMark) return <Alert showIcon type="info" message={access?.blockReason || 'Bạn không phụ trách điểm danh buổi học này.'} />;
    return null;
  })();

  if (loading) {
    return <PageState loading title="Đang tải buổi học..." />;
  }

  if (!sessionData) {
    return <PageState title="Không tải được buổi học" description={loadError || 'Vui lòng thử tải lại.'}
      onRetry={fetchSessionAttendance} onBack={goBack} />;
  }

  return (
    <div className="crm-page">
      <PageHeader
        title={`Buổi học ${dayjs(sessionData.date).format('DD/MM/YYYY')}`}
        breadcrumbs={role === 'student' ? undefined : [
          { title: 'Lớp học', href: '/lms/classes' },
          ...(sessionData.className ? [{ title: sessionData.className, href: sessionData.classId ? `/lms/classes/${sessionData.classId}` : undefined }] : []),
          { title: `Buổi ${dayjs(sessionData.date).format('DD/MM')}` },
        ]}
        meta={<>
          <SessionStatusTag status={access?.cancelled ? 'cancelled' : sessionData.status} scheduleChange={sessionData.scheduleChange} />
          {role === 'student' && <span>{sessionData.className}</span>}
          <span>{weekdays[dayjs(sessionData.date).day()]} · {formatTime(sessionData.startTime)}–{formatTime(sessionData.endTime)}</span>
          <span>Phòng: {sessionData.roomName || 'Chưa phân công'}</span>
          <span>Giảng viên: {sessionData.teacherName}</span>
        </>}
        actions={<Space wrap><Button icon={<ReloadOutlined />} disabled={editMode || saving || scheduleActionActive} onClick={fetchSessionAttendance}>Tải lại</Button>{showAttendanceTools && buildActions()}</Space>}
      />

      {notice}

      <Tabs activeKey={activeTab} onChange={changeTab} items={[
        { key: 'overview', label: role === 'student' ? 'Buổi học' : 'Điểm danh',
          disabled: activeTab !== 'overview' && (editMode || saving || scheduleActionActive),
          children: <div className="crm-dashboard-stack">
            {role === 'student' && <Card size="small" title="Điểm danh của bạn">
              {attendance[0] ? <Space direction="vertical" size={4}>{renderStatusTag(attendance[0].status)}
                {attendance[0].notes && <span>{attendance[0].notes}</span>}</Space>
                : <span className="text-gray-500">Chưa có dữ liệu điểm danh.</span>}
            </Card>}
            <Card size="small" title="Nội dung buổi học">
              {canEditAttendance && editMode ? <Input.TextArea disabled={saving} value={lessonContent}
                onChange={event => setLessonContent(event.target.value)} placeholder="Nhập nội dung buổi học..."
                autoSize={{ minRows: 2, maxRows: 6 }} maxLength={2000} showCount />
                : <div className="whitespace-pre-line break-words">{lessonContent || 'Chưa có nội dung buổi học.'}</div>}
            </Card>
            {canViewFullAttendance && <Card size="small" className="crm-attendance-card"
              title={editing ? <Space size={8}>Điểm danh<Tag color="orange" className="m-0">Chưa lưu</Tag></Space> : 'Danh sách điểm danh'}
              extra={editing && summary.unmarked > 0 ? <Button size="small" disabled={saving}
                onClick={() => setAttendance(previous => previous.map(item => item.status ? item : { ...item, status: 'present' }))}>
                Đánh dấu {summary.unmarked} học viên còn lại có mặt</Button> : undefined}>
              {access?.cancelled ? <div className="mb-3 text-gray-500">Buổi nghỉ/hủy: không áp dụng thống kê điểm danh.</div>
                : <div className="crm-attendance-toolbar">
                  <div className="crm-attendance-summary">
                    <span><strong>{summary.total}</strong> học viên</span>
                    <span>Có mặt <strong>{summary.present}</strong></span>
                    <span>Muộn <strong>{summary.late}</strong></span>
                    <span className={summary.absent ? 'text-red-600' : undefined}>Vắng <strong>{summary.absent}</strong></span>
                    <span>Có phép <strong>{summary.excused}</strong></span>
                    {summary.unmarked > 0 && <span className="text-orange-600">Chưa điểm danh <strong>{summary.unmarked}</strong></span>}
                    <span className="inline-flex items-center gap-1">Tham gia <strong>{summary.rate === null ? '—' : `${summary.rate}%`}</strong>
                      <InfoHint label="Tỷ lệ tham gia">(Có mặt + Muộn) / số đã điểm danh, gồm vắng có phép. Chỉ tính riêng buổi này.</InfoHint>
                    </span>
                  </div>
                  {(summary.unmarked > 0 || summary.absent + summary.late + summary.excused > 0) && summary.unmarked < summary.total
                    && <Segmented size="small" aria-label="Lọc điểm danh" value={attendanceFilter} onChange={value => setAttendanceFilter(String(value))}
                      options={[{ value: 'all', label: 'Tất cả' },
                        ...(summary.unmarked ? [{ value: 'unmarked', label: `Chưa điểm danh (${summary.unmarked})` }] : []),
                        ...(summary.absent + summary.late + summary.excused ? [{ value: 'attention', label: `Vắng / muộn (${summary.absent + summary.late + summary.excused})` }] : [])]} />}
                </div>}
              <Table dataSource={visibleAttendance} rowKey="student_id" columns={attendanceColumns} pagination={false}
                scroll={screens.md ? { x: 640 } : undefined} locale={{ emptyText: attendance.length ? 'Không có học viên phù hợp bộ lọc.' : 'Lớp chưa có học viên.' }} />
              {editing && <div className="crm-attendance-savebar">
                <Typography.Text type="secondary">Đã chọn {summary.marked}/{summary.total} học viên</Typography.Text>
                <Space>
                  <Button disabled={saving} onClick={handleCancelEdit}>Hủy</Button>
                  <Button type="primary" icon={<SaveOutlined />} loading={saving} onClick={handleSaveAttendance}>Lưu điểm danh</Button>
                </Space>
              </div>}
            </Card>}
          </div> },
        ...(canViewMaterials ? [{ key: 'materials', label: 'Tài liệu', disabled: editMode || saving || scheduleActionActive,
          children: <MaterialPanel scheduleId={sessionData.scheduleId} /> }] : []),
        ...(canViewGrades ? [{ key: 'grades', label: 'Điểm bài tập', disabled: editMode || saving || scheduleActionActive,
          children: <SessionGradebook key={`${token}:${sessionData.scheduleId}`} id={sessionData.scheduleId} enabled={activeTab === 'grades'} /> }] : []),
        { key: 'schedule', label: 'Nghỉ / học bù', disabled: activeTab !== 'schedule' && (editMode || saving || scheduleActionActive),
          children: <SessionScheduleActions key={scope} scheduleId={sessionData.scheduleId} role={role}
            scheduleChange={sessionData.scheduleChange} startTime={sessionData.startTime} endTime={sessionData.endTime}
            disabled={editMode || saving || togglingUnlock || requestingUnlock || reminding}
            onActiveChange={active => { if (scope === currentScope.current) setScheduleActionActive(active); }}
            onChanged={async () => { if (scope === currentScope.current) await fetchSessionAttendance(); }} /> },
      ]} />

    </div>
  );
}
