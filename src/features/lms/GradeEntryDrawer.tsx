import { useEffect, useRef, useState } from 'react';
import { Alert, Button, Drawer, Input, InputNumber, Space, Table, Typography, message } from 'antd';
import type { GetRef } from 'antd';
import { SaveOutlined } from '@ant-design/icons';
import type { Grade, GradeChange, GradeRow } from '../../services/api/gradebook.service';
import { confirmDiscardChanges } from '../../shared/utils/formChanges';

const invalidScore = (score: number | null | undefined) => score != null && (score < 0 || score > 10);

export function GradeEntryDrawer({ title, rows, onClose, save, onSaved }: {
  title: string; rows: GradeRow[]; onClose: () => void;
  save: (rows: GradeChange[], signal: AbortSignal) => Promise<void>;
  onSaved: (rows: GradeChange[]) => void;
}) {
  const [drafts, setDrafts] = useState<Partial<Record<number, Grade>>>({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const request = useRef<AbortController | null>(null);
  const scoreInputs = useRef(new Map<number, GetRef<typeof InputNumber>>());
  useEffect(() => () => request.current?.abort(), []);

  const focusScore = (index: number) => {
    const row = rows[index];
    if (row) scoreInputs.current.get(row.student_id)?.focus({ cursor: 'all' });
  };

  const changes = rows.flatMap(row => {
    const draft = drafts[row.student_id];
    if (!draft) return [];
    const feedback = draft.feedback?.trim() || null;
    return row.score === draft.score && row.feedback === feedback ? [] : [{ student_id: row.student_id, score: draft.score, feedback }];
  });
  const invalid = changes.some(row => invalidScore(row.score));
  const update = (row: GradeRow, change: Partial<Grade>) => {
    setError('');
    setDrafts(previous => ({
      ...previous,
      [row.student_id]: { ...(previous[row.student_id] ?? { score: row.score, feedback: row.feedback }), ...change },
    }));
  };
  const persist = async () => {
    if (request.current || invalid || !changes.length) return;
    const controller = new AbortController();
    request.current = controller;
    setSaving(true); setError('');
    try {
      await save(changes, controller.signal);
      if (controller.signal.aborted) return;
      onSaved(changes);
      message.success('Đã lưu điểm.');
      onClose();
    } catch (err) {
      if (!controller.signal.aborted) setError((err as Error).message);
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setSaving(false);
    }
  };
  const close = () => {
    if (!request.current) confirmDiscardChanges(changes.length > 0, onClose);
  };

  return <Drawer title={title} open onClose={close} width={680}
    afterOpenChange={open => { if (open) focusScore(0); }}
    footer={<div className="flex flex-wrap items-center justify-end gap-3">
      {!!changes.length && <Typography.Text type="secondary" className="mr-auto" role="status">{changes.length} học viên có thay đổi</Typography.Text>}
      <Space wrap>
        <Button disabled={saving} onClick={close}>Đóng</Button>
        <Button type="primary" icon={<SaveOutlined />} loading={saving} disabled={!changes.length || invalid} onClick={persist}>Lưu điểm</Button>
      </Space>
    </div>}>
    <Typography.Paragraph type="secondary">Thang điểm 10. Để trống nếu chưa chấm. Nhấn Enter để xuống ô điểm tiếp theo.</Typography.Paragraph>
    {invalid && <Alert className="mb-3" type="warning" showIcon message="Điểm phải từ 0 đến 10." />}
    {error && <Alert className="mb-3" type="error" showIcon message={error} />}
    <Table<GradeRow> rowKey="student_id" size="small" dataSource={rows} pagination={false} scroll={{ x: 480 }}
      locale={{ emptyText: 'Lớp chưa có học viên.' }} columns={[
        { title: 'Học viên', dataIndex: 'full_name', width: 175 },
        { title: 'Điểm /10', width: 110, render: (_, row, index) => <InputNumber
          ref={input => {
            if (input) scoreInputs.current.set(row.student_id, input);
            else scoreInputs.current.delete(row.student_id);
          }}
          aria-label={`Điểm của ${row.full_name}`} className="w-full" min={0} max={10} step={0.25} controls={false}
          status={invalidScore(drafts[row.student_id]?.score) ? 'error' : undefined}
          onPressEnter={event => {
            if (event.nativeEvent.isComposing) return;
            event.preventDefault();
            focusScore(index + 1);
          }}
          value={(drafts[row.student_id] ?? row).score} disabled={saving} onChange={score => update(row, { score })} /> },
        { title: 'Nhận xét', render: (_, row) => <Input aria-label={`Nhận xét cho ${row.full_name}`}
          placeholder="Tùy chọn" maxLength={500} disabled={saving} value={(drafts[row.student_id] ?? row).feedback ?? ''}
          onChange={event => update(row, { feedback: event.target.value })} /> },
      ]} />
  </Drawer>;
}
