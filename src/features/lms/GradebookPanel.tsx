import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Button, Card, Descriptions, Empty, Popconfirm, Progress, Segmented, Select, Space, Spin, Table, Tag, Tooltip as HintTooltip, Typography, message, theme } from 'antd';
import { BellOutlined, EditOutlined, LockOutlined, UnlockOutlined } from '@ant-design/icons';
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { gradebookService, type ClassGradeRow, type ClassGrades, type FormalGrade, type GradeRow, type StudentGrades } from '../../services/api/gradebook.service';
import { useAuth } from '../../shared/contexts/AuthContext';
import { detailDescriptions } from '../../shared/utils/detailLayout';
import { GradeEntryDrawer } from './GradeEntryDrawer';

const labels = { midterm: 'Giữa khóa', final: 'Cuối khóa' } as const;
const scoreFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });
const dateLabel = (date?: string | null) => date?.slice(0, 10).split('-').reverse().join('/') || '—';
const instantLabel = (value: string) => new Date(value).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });

function Score({ value, missing = 'Chưa chấm' }: { value: number | null; missing?: string }) {
  return value === null ? <Typography.Text type="secondary">{missing}</Typography.Text> : <Typography.Text strong>{scoreFormat.format(value)}</Typography.Text>;
}

function useGradeData<T>(loader: (id: number, signal: AbortSignal) => Promise<T>, id: number, enabled: boolean) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (!enabled || !id) return;
    const controller = new AbortController();
    setError('');
    loader(id, controller.signal).then(result => {
      if (!controller.signal.aborted) setData(result);
    }).catch(err => {
      if (!controller.signal.aborted) { setData(null); setError(err.message); }
    });
    return () => controller.abort();
  }, [loader, id, enabled, revision]);
  return { data, setData, error, retry: () => setRevision(value => value + 1) };
}

function LoadGradeState({ error, retry }: { error: string; retry: () => void }) {
  return error ? <Alert type="error" showIcon message={error} action={<Button size="small" onClick={retry}>Thử lại</Button>} /> : <Spin />;
}

export function RemindFinalGradeButton({ classId }: { classId: number }) {
  const [loading, setLoading] = useState(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), [classId]);
  const send = async () => {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    try {
      const result = await gradebookService.remind(classId, controller.signal);
      if (!controller.signal.aborted) {
        if (result.sent) message.success(result.reason);
        else message.info(result.reason);
      }
    } catch (err) {
      if (!controller.signal.aborted) message.error((err as Error).message);
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setLoading(false);
    }
  };
  return <Button size="small" icon={<BellOutlined />} loading={loading} onClick={send}>Nhắc giáo viên</Button>;
}

function GradeLockActions({ classId, data, onChanged }: { classId: number; data: ClassGrades; onChanged: () => void }) {
  const [busy, setBusy] = useState(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), [classId]);
  const run = async (action: 'lock' | 'unlock') => {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    try {
      await gradebookService[action](classId, controller.signal);
      if (controller.signal.aborted) return;
      message.success(action === 'lock' ? 'Đã khóa sổ điểm.' : 'Đã mở khóa sổ điểm.');
      onChanged();
    } catch (err) {
      if (!controller.signal.aborted) message.error((err as Error).message);
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  };
  if (data.locked) return data.can_unlock ? <Popconfirm title="Mở khóa sổ điểm?" okText="Mở khóa" cancelText="Hủy"
    description="Giáo viên sẽ sửa được điểm và cần khóa lại sau khi hoàn tất." onConfirm={() => run('unlock')}>
    <Button icon={<UnlockOutlined />} loading={busy}>Mở khóa sổ điểm</Button>
  </Popconfirm> : null;
  // The button appears only once locking is possible; until then the status line says what is missing.
  if (!data.can_lock) return null;
  return <Popconfirm title="Khóa sổ điểm?" okText="Khóa" cancelText="Hủy"
    description="Sau khi khóa, điểm của lớp không sửa được nữa. Chỉ Admin mở khóa được." onConfirm={() => run('lock')}>
    <Button type="primary" icon={<LockOutlined />} loading={busy}>Khóa sổ điểm</Button>
  </Popconfirm>;
}

function GradeStatus({ data, missing }: { data: ClassGrades; missing: number }) {
  const total = data.rows.length;
  if (data.locked) return <div className="crm-grade-status-main">
    <Typography.Text strong className="text-green-700"><LockOutlined /> Đã khóa sổ ngày {instantLabel(data.locked.at)}</Typography.Text>
    <Typography.Text type="secondary">
      {[data.locked.by_name && `Người khóa: ${data.locked.by_name}`, !data.can_unlock && 'Liên hệ Admin nếu cần sửa điểm.'].filter(Boolean).join(' · ')}
    </Typography.Text>
  </div>;
  const done = total - missing;
  return <div className="crm-grade-status-main">
    {total > 0 && <div className="flex flex-wrap items-center gap-x-3">
      <Typography.Text strong>Điểm cuối khóa {done}/{total}</Typography.Text>
      <Progress className="m-0" style={{ width: 140 }} size="small" showInfo={false} percent={Math.round(done / total * 100)}
        status={data.overdue && missing ? 'exception' : done === total ? 'success' : 'normal'} />
    </div>}
    <Typography.Text type="secondary">
      {data.edit_block_reason
        ? data.edit_block_reason
        : [data.deadline && (data.overdue
            ? <Typography.Text key="d" type="danger">Quá hạn khóa sổ ({dateLabel(data.deadline)})</Typography.Text>
            : `Hạn nhập và khóa sổ: ${dateLabel(data.deadline)}`),
          !data.can_lock && data.lock_block_reason].filter(Boolean).flatMap((item, index) => index ? [' · ', item] : [item])}
    </Typography.Text>
  </div>;
}

export function SessionGradebook({ id, enabled, onSaved }: { id: number; enabled: boolean; onSaved?: () => void }) {
  const { data, setData, error, retry } = useGradeData(gradebookService.session, id, enabled);
  const [editing, setEditing] = useState(false);
  if (!data) return <LoadGradeState error={error} retry={retry} />;
  const graded = data.rows.filter(row => row.score !== null).length;
  return <Card size="small" title="Điểm bài tập"
    extra={data.can_edit && data.rows.length > 0 && <Button type="primary" icon={<EditOutlined />} onClick={() => setEditing(true)}>Nhập điểm</Button>}>
    {data.block_reason && <Alert className="mb-3" type="info" showIcon message={data.block_reason} />}
    {data.rows.length > 0 && <Typography.Text type="secondary" className="mb-3 block">Đã chấm {graded}/{data.rows.length} học viên</Typography.Text>}
    <Table<GradeRow> size="small" rowKey="student_id" dataSource={data.rows} pagination={false} scroll={{ x: 440 }}
      locale={{ emptyText: 'Lớp chưa có học viên.' }} columns={[
        { title: 'Học viên', dataIndex: 'full_name', width: 175 },
        { title: 'Điểm /10', width: 110, render: (_, row) => <Score value={row.score} /> },
        { title: 'Nhận xét', dataIndex: 'feedback', render: value => value || '—' },
      ]} />
    {editing && <GradeEntryDrawer title="Nhập điểm bài tập" rows={data.rows} onClose={() => setEditing(false)}
      save={(rows, signal) => gradebookService.saveSession(id, rows, signal)} onSaved={changes => {
        const byStudent = new Map(changes.map(row => [row.student_id, row]));
        setData(previous => previous && { ...previous, rows: previous.rows.map(row => ({ ...row, ...byStudent.get(row.student_id) })) });
        retry();
        onSaved?.();
      }} />}
  </Card>;
}

export function ClassGradebook({ id, enabled, missingOnly, onMissingChange, sessions }: {
  id: number; enabled: boolean; missingOnly: boolean; onMissingChange: (value: boolean) => void;
  sessions: { options: { value: number; label: string }[]; loading: boolean; error: string; onRetry: () => void };
}) {
  const { data, setData, error, retry } = useGradeData(gradebookService.class, id, enabled);
  const [editing, setEditing] = useState<FormalGrade | null>(null);
  const [showSessions, setShowSessions] = useState(false);
  const [selectedSession, setSelectedSession] = useState<number>();
  const sessionId = sessions.options.find(option => option.value === selectedSession)?.value;

  if (showSessions) return <div className="crm-dashboard-stack">
    <Card size="small" title="Điểm theo buổi" extra={<Button size="small" onClick={() => setShowSessions(false)}>Về sổ điểm</Button>}>
      {sessions.error ? <Alert type="error" showIcon message={sessions.error}
        action={<Button size="small" onClick={sessions.onRetry}>Thử lại</Button>} />
        : !sessions.loading && !sessions.options.length ? <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Lớp chưa có buổi học." />
          : <Select<number> aria-label="Chọn buổi học" placeholder="Chọn buổi học" className="w-full sm:max-w-xs"
            options={sessions.options} loading={sessions.loading} disabled={sessions.loading}
            showSearch={{ optionFilterProp: 'label' }} value={sessionId} onChange={setSelectedSession} />}
    </Card>
    {sessionId !== undefined && !sessions.error && !sessions.loading
      && <SessionGradebook key={sessionId} id={sessionId} enabled={enabled} onSaved={retry} />}
  </div>;

  if (!data) return <LoadGradeState error={error} retry={retry} />;
  const missing = data.rows.filter(row => row.final.score === null);
  const filtering = missingOnly && missing.length > 0;
  const readyToLock = data.can_lock && !missing.length;
  return <Card size="small" title="Sổ điểm lớp"
    extra={<Button type="link" size="small" onClick={() => setShowSessions(true)}>Xem điểm theo buổi</Button>}>
    <div className="crm-grade-status">
      <GradeStatus data={data} missing={missing.length} />
      <Space wrap>
        {data.can_remind && <RemindFinalGradeButton classId={id} />}
        {data.can_edit && data.rows.length > 0 && <>
          <Button onClick={() => setEditing('midterm')}>Nhập giữa khóa</Button>
          <Button type={readyToLock ? 'default' : 'primary'} icon={<EditOutlined />} onClick={() => setEditing('final')}>Nhập cuối khóa</Button>
        </>}
        <GradeLockActions classId={id} data={data} onChanged={retry} />
      </Space>
    </div>
    {missing.length > 0 && missing.length < data.rows.length && <Segmented size="small" className="mb-3" aria-label="Lọc sổ điểm"
      value={filtering ? 'missing' : 'all'} onChange={value => onMissingChange(value === 'missing')}
      options={[{ value: 'all', label: `Tất cả (${data.rows.length})` }, { value: 'missing', label: `Thiếu điểm cuối khóa (${missing.length})` }]} />}
    <Table<ClassGradeRow> size="small" rowKey="student_id" dataSource={filtering ? missing : data.rows}
      pagination={false} scroll={{ x: 320 }} locale={{ emptyText: 'Lớp chưa có học viên.' }}
      columns={[
        { title: 'Học viên', dataIndex: 'full_name', width: 150, fixed: 'left' },
        { title: 'TB bài tập', width: 110, align: 'center', responsive: ['sm'], render: (_, row) => <Score value={row.average} missing="—" /> },
        { title: 'Giữa khóa', width: 85, align: 'center', render: (_, row) => <Score value={row.midterm.score} missing="—" /> },
        { title: 'Cuối khóa', width: 85, align: 'center', render: (_, row) => <Score value={row.final.score} missing="—" /> },
      ]} />
    {editing && <GradeEntryDrawer title={`Nhập điểm ${labels[editing].toLowerCase()}`}
      rows={(filtering && editing === 'final' ? missing : data.rows).map(row => ({
        student_id: row.student_id, full_name: row.full_name, ...row[editing],
      }))} onClose={() => setEditing(null)}
      save={(rows, signal) => gradebookService.saveClass(id, editing, rows, signal)} onSaved={changes => {
        const byStudent = new Map(changes.map(row => [row.student_id, { score: row.score, feedback: row.feedback }]));
        setData(previous => previous && { ...previous, rows: previous.rows.map(row => ({
          ...row, [editing]: byStudent.get(row.student_id) ?? row[editing],
        })) });
        retry();
      }} />}
  </Card>;
}

function StudentExerciseChart({ rows }: { rows: StudentGrades['continuous'] }) {
  const { token } = theme.useToken();
  const points = rows.filter(row => row.score !== null).slice(0, 8).reverse().map(row => {
    const date = dateLabel(row.date);
    return { score: row.score, day: date.slice(0, 5), session: [date, row.start_time?.slice(11, 16)].filter(Boolean).join(' · ') };
  });
  if (!points.length) return null;
  const tick = { fontSize: token.fontSizeSM, fill: token.colorTextSecondary };
  return <figure className="m-0 mb-4 min-w-0" style={{ fontFamily: token.fontFamily }} aria-label="Điểm bài tập gần đây, thang điểm 10">
    <figcaption className="mb-2"><Typography.Text strong>Điểm bài tập gần đây</Typography.Text></figcaption>
    <ResponsiveContainer width="100%" height={190}>
      <BarChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 4 }} accessibilityLayer>
        <CartesianGrid vertical={false} stroke={token.colorBorderSecondary} />
        <XAxis dataKey="day" tickLine={false} axisLine={false} minTickGap={10} tickMargin={6} tick={tick} />
        <YAxis domain={[0, 10]} ticks={[0, 5, 10]} width={26} tickLine={false} axisLine={false} tick={tick} />
        <Tooltip labelFormatter={(day, items) => items[0]?.payload?.session ?? day}
          formatter={score => `${scoreFormat.format(Number(score))}/10`} cursor={{ fill: token.colorFillQuaternary }} />
        <Bar dataKey="score" name="Điểm" fill={token.colorPrimary} maxBarSize={32} isAnimationActive={false}>
          <LabelList dataKey="score" position="top" {...tick} formatter={(score: number) => score === 0 ? '0' : ''} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  </figure>;
}

function StudentGradeResults({ classId, studentId, enabled }: { classId: number; studentId?: number; enabled: boolean }) {
  const loader = useCallback((id: number, signal: AbortSignal) => studentId
    ? gradebookService.studentForStaff(studentId, id, signal) : gradebookService.student(id, signal), [studentId]);
  const { data, error, retry } = useGradeData(loader, classId, enabled);
  if (!data) return <LoadGradeState error={error} retry={retry} />;
  const outOfTen = (value: number | null, missing?: string) => <>
    <Score value={value} missing={missing} />{value !== null && <Typography.Text type="secondary"> / 10</Typography.Text>}
  </>;
  return <>
    <div className="mb-4">
      <Descriptions {...detailDescriptions} items={[
        { key: 'average', label: 'TB bài tập', children: outOfTen(data.average, 'Chưa có điểm') },
        ...(['midterm', 'final'] as const).map(type => ({
          key: type,
          label: labels[type],
          children: <div className="min-w-0 break-words">
            {outOfTen(data[type].score)}
            {data[type].feedback && <div className="whitespace-pre-wrap">{data[type].feedback}</div>}
          </div>,
        })),
        { key: 'status', label: 'Trạng thái điểm', children: data.locked
          ? <Tag color="green" icon={<LockOutlined />}>Đã chốt</Tag>
          : <HintTooltip title="Giáo viên chưa khóa sổ điểm nên điểm có thể còn thay đổi."><Tag>Chưa chốt</Tag></HintTooltip> },
      ]} />
    </div>
    <StudentExerciseChart rows={data.continuous} />
    <Typography.Text strong className="mb-2 block">Điểm bài tập theo buổi</Typography.Text>
    <Table<StudentGrades['continuous'][number]> size="small" rowKey="id" dataSource={data.continuous}
      pagination={data.continuous.length > 10 ? { pageSize: 10, hideOnSinglePage: true } : false}
      locale={{ emptyText: 'Chưa có điểm bài tập.' }} scroll={{ x: 300 }} columns={[
        { title: 'Buổi học', width: 150, className: 'whitespace-nowrap', render: (_, row) => [dateLabel(row.date), row.start_time?.slice(11, 16)].filter(Boolean).join(' · ') },
        { title: 'Điểm /10', width: 100, className: 'whitespace-nowrap', render: (_, row) => <Score value={row.score} /> },
        { title: 'Nhận xét', dataIndex: 'feedback', render: value => <span className="break-words">{value || '—'}</span> },
      ]} />
  </>;
}

export function StudentGradebook({ classes, enabled, studentId }: {
  classes: { value: number; label: string }[]; enabled: boolean;
  /** Set when an admin or teacher views another student's profile; omitted for the student's own results. */
  studentId?: number;
}) {
  const { token } = useAuth();
  const [selected, setSelected] = useState<number>();
  const classId = classes.find(item => item.value === selected)?.value ?? classes[0]?.value;
  return <Card size="small" title="Kết quả học tập">
    {!classId ? <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có lớp để xem kết quả." /> : <>
      <Select className="mb-4 w-full sm:max-w-xs" aria-label="Lớp học" options={classes} value={classId} onChange={setSelected} />
      <StudentGradeResults key={`${token}:${studentId ?? 'me'}:${classId}`} classId={classId} studentId={studentId} enabled={enabled} />
    </>}
  </Card>;
}
