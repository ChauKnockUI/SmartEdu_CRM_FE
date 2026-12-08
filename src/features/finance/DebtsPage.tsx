import { useListLocation } from '../../shared/hooks/useListLocation';
import { paginationProps } from '../../shared/utils/pagination';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Button, Card, Input, Progress, Row, Select, Space, Table, Typography } from 'antd';
import { ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { SummaryCard } from '../../shared/components/SummaryCard';
import { PageHeader } from '../../shared/components/PageHeader';
import { financeService } from '../../services/api/finance.service';
import { BillingStatusTag, billingStatusMeta as statusMeta, getInvoiceStatus as statusOf, sumBillingMoney, billingDate } from './billingStatus';
import { InvoiceDetailDrawer } from './InvoiceDetailDrawer';
import { useDetailNavigation } from '../../shared/hooks/useDetailNavigation';

const money = (value: number) => `${Number(value || 0).toLocaleString('vi-VN')} đ`;

export function DebtsPage() {
  const { openDetail } = useDetailNavigation();
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(true);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [debts, setDebts] = useState<any[]>([]);
  const { params, page, pageSize, setPage, choice, update } = useListLocation({ status: 'all' });
  const query = (params.get('search') || '').slice(0, 200);
  const filter = choice('status', ['all', 'overdue', 'partial', 'pending']);

  const loadDebts = async () => {
    try {
      setLoading(true);
      setLoadError('');
      const res = await financeService.getDebts();
      setDebts(res.data || []);
    } catch (err: any) {
      setDebts([]); setLoadError(err.message || 'Không tải được công nợ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDebts();
  }, []);

  const rows = useMemo(() => debts
    .map((row) => ({ ...row, view_status: statusOf(row) }))
    .filter((row) => filter === 'all' || row.view_status === filter)
    .filter((row) => {
      const haystack = [
        row.invoice_no,
        row.student?.full_name,
        row.student?.email,
        row.student?.phone,
        row.class?.name,
      ].join(' ').toLowerCase();
      return haystack.includes(query.trim().toLowerCase());
    })
    .sort((a, b) => {
      const rank = { overdue: 0, partial: 1, pending: 2 } as Record<string, number>;
      const priority = rank[a.view_status] - rank[b.view_status];
      if (priority !== 0) return priority;
      return Number(b.debt_amount || 0) - Number(a.debt_amount || 0);
    }), [debts, filter, query]);

  useEffect(() => {
    const last = Math.max(1, Math.ceil(rows.length / pageSize));
    if (!loading && !loadError && page > last) setPage(last);
  }, [rows.length, page, pageSize, loading, loadError]);

  const totalDebt = sumBillingMoney(debts, 'debt_amount');
  const overdueDebt = sumBillingMoney(debts.filter(item => statusOf(item) === 'overdue'), 'debt_amount');
  const partialCount = debts.filter((item) => statusOf(item) === 'partial').length;

  const columns: ColumnsType<any> = [
    {
      title: 'Học viên',
      width: 200,
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Typography.Link strong onClick={() => openDetail(`/lms/students/${record.student.id}?tab=finance`)}>{record.student?.full_name}</Typography.Link>
          <Typography.Text type="secondary">{record.student?.phone || record.student?.email || '-'}</Typography.Text>
        </Space>
      ),
    },
    {
      title: 'Lớp / Mã khoản thu',
      width: 200,
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Typography.Text>{record.class?.name || '-'}</Typography.Text>
          <Typography.Text type="secondary">{record.invoice_no}</Typography.Text>
        </Space>
      ),
    },
    {
      title: 'Tiến độ thu',
      width: 200,
      render: (_, record) => {
        const payable = Math.max(Number(record.payable_amount || 0), 1);
        const percent = Math.round((Number(record.paid_amount || 0) / payable) * 100);
        return (
          <Space direction="vertical" size={4} className="w-full">
            <Progress percent={percent} size="small" status={record.view_status === 'overdue' ? 'exception' : 'active'} />
            <Typography.Text type="secondary">Đã thu {money(record.paid_amount)}</Typography.Text>
          </Space>
        );
      },
    },
    { title: 'Còn nợ', dataIndex: 'debt_amount', align: 'right', width: 140, render: (value) => <Typography.Text strong>{money(value)}</Typography.Text>, sorter: (a, b) => Number(a.debt_amount || 0) - Number(b.debt_amount || 0) },
    { title: 'Hạn thu', dataIndex: 'due_date', width: 110, render: billingDate },
    {
      title: 'Trạng thái',
      width: 140,
      render: (_, record) => <Space direction="vertical" size={0}><BillingStatusTag status={record.view_status} />
        {record.days_overdue > 0 && <Typography.Text type="danger" className="text-xs">Trễ {record.days_overdue} ngày</Typography.Text>}</Space>,
    },
    { title: '', width: 90, fixed: 'right', render: (_, record) => <Button type="link" className="px-0" onClick={() => setDetailId(record.invoice_id)}>Chi tiết</Button> },
  ];

  return (
    <div className="crm-page">
      <PageHeader
        title="Công nợ học viên"
        actions={<Button icon={<ReloadOutlined />} onClick={loadDebts}>Tải lại</Button>}
      />

      {loadError && <Alert className="mb-4" type="error" showIcon message={loadError} />}
      {!loadError && <Row gutter={[16, 16]}>
        <SummaryCard span={8} title="Tổng công nợ" value={totalDebt} currency />
        <SummaryCard span={8} title="Nợ quá hạn" value={overdueDebt} currency tone="danger" />
        <SummaryCard span={8} title="Đang thu một phần" value={partialCount} caption="Khoản thu" />
      </Row>}

      <Card>
        <Space className="crm-filter-controls mb-4 w-full" size={12} wrap>
          <Input
            allowClear
            prefix={<SearchOutlined />}
            aria-label="Tìm theo học viên, số điện thoại, email, lớp hoặc mã khoản thu"
            placeholder="Học viên, SĐT, email, lớp, mã thu"
            value={query}
            onChange={event => update({ search: event.target.value }, true, true)}
            className="crm-filter-search"
          />
          <Select
            value={filter}
            onChange={status => update({ status })}
            className="crm-filter-status"
            options={[
              { label: 'Tất cả công nợ', value: 'all' },
              { label: 'Quá hạn', value: 'overdue' },
              { label: statusMeta.partial.label, value: 'partial' },
              { label: statusMeta.pending.label, value: 'pending' },
            ]}
          />
        </Space>

        <Table
          loading={loading}
          rowKey="invoice_id"
          columns={columns}
          dataSource={rows}
          locale={{ emptyText: loadError ? 'Chưa tải được công nợ' : 'Không có công nợ phù hợp' }}
          scroll={{ x: 1100 }}
          pagination={paginationProps('khoản công nợ', { current: page, pageSize, onChange: (next, size) => setPage(size === pageSize ? next : 1, size) })}
        />
      </Card>
      <InvoiceDetailDrawer invoiceId={detailId} onClose={() => setDetailId(null)} onChanged={loadDebts} />
    </div>
  );
}
