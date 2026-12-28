import { useState, type ReactNode } from 'react';
import { Alert, Button, Card, Col, Descriptions, Drawer, Dropdown, Empty, Form, Input, InputNumber, List, Modal, Pagination, Progress, Row, Segmented, Select, Space, Steps, Switch, Table, Tabs, Tag, Timeline, Typography, message } from 'antd';
import { AlertOutlined, BookOutlined, CustomerServiceOutlined, DollarOutlined, EllipsisOutlined, FilterOutlined, PlusOutlined, ReloadOutlined, RiseOutlined, SearchOutlined, TeamOutlined, UserAddOutlined, WarningOutlined } from '@ant-design/icons';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { PageHeader } from '../../shared/components/PageHeader';
import { SummaryCard } from '../../shared/components/SummaryCard';
import { InitialAvatar } from '../../shared/components/InitialAvatar';
import { paginationProps } from '../../shared/utils/pagination';
import { detailDescriptions } from '../../shared/utils/detailLayout';
import { AcademicFact, AttendanceFact, RiskDetailsDrawer, SupportCell, SupportPriority } from '../../shared/components/DropoutRisk';
import { supportLevels, supportOrder, type DropoutRiskView } from '../../shared/utils/dropoutRisk';
import { DashboardCard } from '../dashboard/DashboardCard';
import { AttentionStudentsCard } from '../dashboard/AttentionStudentsCard';
import { LeadSourcesChart, LeadStageChart, RevenueChart } from '../dashboard/DashboardCharts';
import { LeadPipelineBoard } from '../crm/components/LeadPipelineBoard';
import { LeadNextStep } from '../crm/components/LeadNextStep';
import { LeadOverviewStats } from '../crm/components/LeadOverviewStats';
import { LEAD_ACTIVITY_LABELS, LEAD_OPEN_STAGES, LEAD_STATUSES, getLeadStatus } from '../crm/leadStatus';
import { BillingStatusTag, billingStatusMeta } from '../finance/billingStatus';
import { CLASS_STATUSES, classPageSizes, getClassStatus } from '../lms/classFilters';
import { STUDENT_STATUSES } from '../lms/studentFilters';
import { useDemo } from './DemoLayout';
import { collectionStatus, demoClasses, demoCourses, demoPastRevenue, demoSales, money, paid, remaining, type DemoLead, type DemoStudent, type Invoice, type Stage } from './demoData';

const date = (value: string) => new Date(value).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
const grade = (value: number | null) => value === null ? '—' : value.toLocaleString('vi-VN');
const DAY = 86400000;
const sourceOptions = [{ value: 'website_organic', label: 'Website', legacy: false }, { value: 'facebook', label: 'Facebook Ads', legacy: false }, { value: 'referral', label: 'Giới thiệu', legacy: false }, { value: 'other', label: 'Khác', legacy: false }];
const sourceLabel = (value: string) => sourceOptions.find(item => item.value === value)?.label ?? value;
const courseName = (id?: number | null) => demoCourses.find(item => item.id === id)?.name;
const classOf = (id?: number | null) => demoClasses.find(item => item.id === id);
const methods: Record<string, string> = { cash: 'Tiền mặt', bank_transfer: 'Chuyển khoản', other: 'Khác' };
const engagementLabels: Record<string, string> = {
  positive_interaction: 'Tương tác tích cực', interested_need_time: 'Quan tâm nhưng cần thêm thời gian',
  busy_call_back: 'Bận, hẹn gọi lại', not_answering: 'Không nghe máy', rejected: 'Từ chối',
};
const closedStage = (status: Stage) => status === 'enrolled' || status === 'lost';
const enrich = (lead: DemoLead) => ({ ...lead, course: demoCourses.find(item => item.id === lead.course_id), assignedUser: demoSales.find(item => item.id === lead.assigned_to) });

function StatusTag({ status }: { status: Stage }) {
  const meta = getLeadStatus(status);
  return <Tag color={meta?.color}>{meta?.label ?? status}</Tag>;
}
/** Sample risk data in the shape the centre app reads. */
function studentRisk(student: DemoStudent, invoices: Invoice[]): DropoutRiskView {
  if (!student.risk || !student.sessions) return {};
  const overdue = invoices.filter(item => item.student_id === student.id && collectionStatus(item) === 'overdue');
  return {
    risk_score: student.risk_score, risk_level: student.risk, evaluated_at: student.evaluated_at, model_status: 'scored',
    evidence: {
      attendance: student.sessions,
      academic: { flagged: student.risk !== 'low', scored: student.exercises.length, assessed: student.exercises.length,
        passed: student.exercises.filter(score => score >= 5).length },
      tuition: { known: true, overdue_count: overdue.length, paid_late_days: 0,
        overdue_days: Math.max(0, ...overdue.map(item => Math.floor((Date.now() - new Date(item.due).getTime()) / DAY))) },
    },
  };
}
const studentDebt = (student: DemoStudent, invoices: Invoice[]) => {
  const open = invoices.filter(item => item.student_id === student.id);
  const statuses = open.map(item => collectionStatus(item));
  return { amount: open.reduce((sum, item) => sum + remaining(item), 0),
    status: ['overdue', 'partial', 'pending', 'paid'].find(value => statuses.some(status => status === value)) ?? 'none' };
};
const activeStatus = STUDENT_STATUSES[0];
function Score({ value }: { value: number }) {
  return value ? <span className="crm-lead-score">{Math.round(value)}%</span> : <span className="text-gray-400">Chưa đánh giá</span>;
}
/** Name cell shared by every list: initial avatar, name that opens the record, one secondary line. */
function Person({ name, sub, to }: { name: string; sub?: ReactNode; to: string }) {
  const navigate = useNavigate();
  return <div className="crm-person">
    <InitialAvatar name={name} />
    <div className="crm-person-text">
      <button type="button" className="crm-person-name" onClick={() => navigate(to)}>{name}</button>
      {sub && <span>{sub}</span>}
    </div>
  </div>;
}
function Owner({ id }: { id?: number }) {
  const sale = demoSales.find(item => item.id === id);
  return sale ? <span className="crm-person is-compact"><InitialAvatar name={sale.full_name} size="sm" /><span>{sale.full_name}</span></span>
    : <span className="text-gray-400">Chưa phân công</span>;
}
/** Back to the previous demo screen, or to the list when the page was opened directly. */
function useDemoBack(listPath: string) {
  const navigate = useNavigate();
  return () => (window.history.state?.idx > 0 ? navigate(-1) : navigate(listPath));
}
function NotFound() {
  return <div className="crm-page"><div className="crm-surface">
    <Empty description="Không tìm thấy hồ sơ trong dữ liệu mẫu"><Link to="/demo"><Button type="primary">Về tổng quan</Button></Link></Empty>
  </div></div>;
}
function useConvertLead() {
  const { state, dispatch } = useDemo(); const navigate = useNavigate();
  return (lead: DemoLead) => {
    if (lead.student_id) { navigate('/demo/lms/students/' + lead.student_id); return; }
    Modal.confirm({
      title: 'Chuyển lead thành học viên?', content: 'Tạo hồ sơ học viên mẫu từ ' + lead.full_name + '. Học viên mới chưa được xếp lớp hoặc lập học phí.',
      okText: 'Chuyển thành học viên', cancelText: 'Hủy',
      onOk: () => {
        const existing = state.students.find(item => item.lead_id === lead.id);
        const id = existing?.id ?? Math.max(0, ...state.students.map(item => item.id)) + 1;
        dispatch({ type: 'convert', id: lead.id }); message.success('Đã tạo học viên trong phiên demo'); navigate('/demo/lms/students/' + id);
      },
    });
  };
}
function leadSummary(leads: DemoLead[], now = Date.now()) {
  const open = leads.filter(lead => !closedStage(lead.status));
  return {
    totalLeads: leads.length,
    activePipelineCount: open.length,
    unassignedCount: open.filter(lead => !lead.assigned_to).length,
    staleLeadsCount: open.filter(lead => !lead.last_contacted || now - new Date(lead.last_contacted).getTime() > 3 * DAY).length,
    enrolledCount: leads.filter(lead => lead.status === 'enrolled').length,
  };
}

const demoTasks = [
  { title: 'Chăm sóc lead Nguyễn Mai Anh và chuyển thành học viên', path: '/demo/crm/leads/1', icon: <CustomerServiceOutlined /> },
  { title: 'Ghi nhận một khoản thu học phí', path: '/demo/finance/payments', icon: <DollarOutlined /> },
  { title: 'Xem lớp IELTS tối và lịch học', path: '/demo/lms/classes/1', icon: <BookOutlined /> },
  { title: 'Xem đánh giá rủi ro của Trần Minh Quân', path: '/demo/ai/predictions', icon: <AlertOutlined /> },
];

export function DemoOverview() {
  const { state } = useDemo(); const navigate = useNavigate();
  const summary = leadSummary(state.leads);
  const attention = state.students.map(student => ({ id: student.id, name: student.full_name, className: classOf(student.class_id)?.name,
    risk: studentRisk(student, state.invoices), action: '/demo/lms/students/' + student.id }))
    .filter(item => supportOrder(item.risk) > 1).sort((a, b) => supportOrder(b.risk) - supportOrder(a.risk));
  const collected = state.invoices.reduce((sum, item) => sum + paid(item), 0);
  const revenue = [...demoPastRevenue, collected].map((amount, i, all) => {
    const month = new Date(); month.setDate(1); month.setMonth(month.getMonth() - (all.length - 1 - i));
    return { month: `T${month.getMonth() + 1}/${month.getFullYear()}`, revenue: amount };
  });
  const sources = sourceOptions.map(item => ({ name: item.label, value: state.leads.filter(lead => lead.lead_source === item.value).length }));
  const work = [
    { title: 'Lead cần chăm sóc', count: summary.staleLeadsCount, path: '/demo/crm/leads' },
    { title: 'Lead chưa phân công', count: summary.unassignedCount, path: '/demo/crm/leads' },
    { title: 'Học phí quá hạn', count: state.invoices.filter(item => collectionStatus(item) === 'overdue').length, path: '/demo/finance/payments' },
    { title: 'Học viên chưa có lớp', count: state.students.filter(item => !item.class_id).length, path: '/demo/lms/students' },
  ].filter(item => item.count > 0);
  const total = state.leads.length;
  const stages = LEAD_STATUSES.map(stage => {
    const count = state.leads.filter(lead => lead.status === stage.value).length;
    return { stage: stage.value, label: stage.label, count, percentage: total ? count / total * 100 : 0, color: stage.hex };
  });
  return <div className="crm-page crm-dashboard">
    <PageHeader title="Tổng quan trung tâm" />
    <Row className="crm-summary-grid crm-dashboard-kpis" gutter={[16, 16]}>
      <SummaryCard title="Lead mới trong tháng" value={state.leads.length} prefix={<UserAddOutlined />} to="/demo/crm/leads" />
      <SummaryCard title="Tỷ lệ đăng ký" value={total ? Math.round(summary.enrolledCount / total * 1000) / 10 : 0} prefix={<RiseOutlined />} suffix="%" to="/demo/crm/leads" note="Đã đăng ký / tổng Lead" />
      <SummaryCard title="Học viên đang học" value={state.students.length} prefix={<TeamOutlined />} to="/demo/lms/students" />
      <SummaryCard title="Doanh thu tháng" value={collected} prefix={<DollarOutlined />} currency to="/demo/finance/payments" />
    </Row>
    <Row className="crm-dashboard-row" gutter={[16, 16]}>
      <Col xs={24} lg={15}>
        <DashboardCard title="Doanh thu 6 tháng gần nhất"><RevenueChart months={revenue} /></DashboardCard>
      </Col>
      <Col xs={24} lg={9}>
        <Card className="crm-widget crm-dashboard-warnings" title="Thử trong demo" styles={{ body: { padding: '4px 24px 16px' } }}>
          <List className="crm-warning-list crm-demo-tasks" size="small" rowKey="path" dataSource={demoTasks}
            renderItem={item => <List.Item actions={[<Link key="open" to={item.path}><Button type="link" size="small" aria-label={item.title}>Mở</Button></Link>]}>
              <div className="crm-warning-label">{item.icon}<span>{item.title}</span></div>
            </List.Item>} />
        </Card>
      </Col>
    </Row>
    <Row className="crm-dashboard-row" gutter={[16, 16]}>
      <Col xs={24} lg={12}>
        <DashboardCard title="Phân bố trạng thái Lead">
          <div className="space-y-3">
            <div className="text-[13px] text-gray-500">Tổng {total} lead</div>
            <LeadStageChart stages={stages} />
          </div>
        </DashboardCard>
      </Col>
      <Col xs={24} lg={12}>
        <DashboardCard title="Nguồn Lead"><LeadSourcesChart sources={sources} /></DashboardCard>
      </Col>
    </Row>
    <Row className="crm-dashboard-row" gutter={[16, 16]}>
      <Col xs={24} lg={12}>
        <AttentionStudentsCard items={attention} allLink="/demo/ai/predictions" onOpen={navigate} />
      </Col>
      <Col xs={24} lg={12}>
        <Card className="crm-widget crm-dashboard-warnings" title="Việc cần xử lý" styles={{ body: { padding: '4px 24px 16px' } }}>
          <List className="crm-warning-list" size="small" rowKey="title" dataSource={work} locale={{ emptyText: 'Không có cảnh báo cần xử lý' }}
            renderItem={item => <List.Item actions={[<Space key="view" size={8}>
              <span className="crm-warning-count">{item.count}</span>
              <Button type="link" size="small" aria-label={'Xem ' + item.title} onClick={() => navigate(item.path)}>Xem</Button></Space>]}>
              <div className="crm-warning-label"><WarningOutlined /><span>{item.title}</span></div>
            </List.Item>} />
        </Card>
      </Col>
    </Row>
  </div>;
}

export function DemoLeads() {
  const { state, dispatch } = useDemo(); const navigate = useNavigate(); const convert = useConvertLead();
  const [view, setView] = useState<'pipeline' | 'table'>('pipeline');
  const [query, setQuery] = useState(''); const [status, setStatus] = useState<Stage>();
  const [showLost, setShowLost] = useState(false); const [filtersOpen, setFiltersOpen] = useState(false);
  const [open, setOpen] = useState(false); const [form] = Form.useForm();
  const term = query.trim().toLowerCase();
  const leads = state.leads.map(enrich).filter(lead => (!status || lead.status === status) && (lead.full_name + ' ' + lead.email).toLowerCase().includes(term));
  const create = (values: { full_name: string; course_id: number; assigned_to?: number }) => {
    const name = values.full_name.trim(); if (!name) return;
    const id = Math.max(0, ...state.leads.map(item => item.id)) + 1;
    dispatch({ type: 'createLead', lead: { id, ...values, full_name: name, email: 'demo-lead-' + id + '@example.com', phone: null, status: 'new', lead_source: 'other', createdAt: new Date().toISOString(), last_contacted: null, notes: '', activities: [], aiScore: { probability_score: 0 } } });
    form.resetFields(); setOpen(false); message.success('Đã thêm lead mẫu. Hồ sơ mới chưa có đánh giá AI.');
  };
  return <div className="crm-page">
    <PageHeader title="Lead" actions={<Button type="primary" icon={<PlusOutlined />} onClick={() => setOpen(true)}>Thêm lead</Button>} />
    <LeadOverviewStats data={{ summary: leadSummary(leads) }} manager />
    <section className="crm-workspace" aria-label="Danh sách lead">
      <div className="crm-workspace-bar">
        <Segmented className="crm-view-switch" value={view} onChange={value => setView(value as 'pipeline' | 'table')}
          options={[{ value: 'pipeline', label: 'Bảng theo giai đoạn' }, { value: 'table', label: 'Danh sách' }]} />
        <div className="crm-workspace-tools">
          {view === 'pipeline' && <label className="crm-switch-label">
            <Switch size="small" checked={showLost || status === 'lost'} disabled={status === 'lost'} onChange={setShowLost} />
            Hiện lead thất bại
          </label>}
          <Input.Search aria-label="Tìm lead" placeholder="Tên, email" allowClear className="crm-workspace-search" value={query} onChange={event => setQuery(event.target.value)} />
          <Button icon={<FilterOutlined />} aria-expanded={filtersOpen} className={filtersOpen || status ? 'crm-filter-toggle is-active' : 'crm-filter-toggle'}
            onClick={() => setFiltersOpen(value => !value)}>Bộ lọc{status ? ' (1)' : ''}</Button>
        </div>
      </div>
      {(filtersOpen || status) && <div className="crm-workspace-filters">
        <Select aria-label="Lọc giai đoạn" placeholder="Tất cả giai đoạn" allowClear className="crm-filter-status" value={status}
          options={LEAD_STATUSES.map(({ value, label }) => ({ value, label }))} onChange={setStatus} />
        {status && <Button type="link" onClick={() => setStatus(undefined)}>Xóa bộ lọc</Button>}
      </div>}
      {view === 'pipeline'
        ? <LeadPipelineBoard leads={leads} loading={false} sourceOptions={sourceOptions} leadBasePath="/demo/crm/leads" onRefresh={() => {}} onConvert={convert}
          includeLost={status === 'lost'} showLost={showLost} onShowLostChange={setShowLost}
          onUpdateLead={async (id, patch) => { dispatch({ type: 'updateLead', id, patch }); }} />
        : <div className="crm-workspace-body">
          <Table rowKey="id" className="crm-lead-table" dataSource={leads} scroll={{ x: 1040 }} pagination={paginationProps('lead')}
            locale={{ emptyText: 'Không có lead phù hợp' }} columns={[
              { title: 'Lead', width: 200, render: (_, record) => <Person name={record.full_name} sub={record.email} to={'/demo/crm/leads/' + record.id} /> },
              { title: 'Khóa học', width: 112, render: (_, record) => record.course?.name },
              { title: 'Nguồn', width: 100, render: (_, record) => sourceLabel(record.lead_source) },
              { title: 'Trạng thái', width: 125, render: (_, record) => <StatusTag status={record.status} /> },
              { title: 'Điểm', width: 90, sorter: (a, b) => a.aiScore.probability_score - b.aiScore.probability_score, render: (_, record) => <Score value={record.aiScore.probability_score} /> },
              { title: 'Việc tiếp theo', width: 208, render: (_, record) => <LeadNextStep lead={record}
                activities={record.activities.map(item => ({ type: item.kind, engagement_status: item.engagement })).reverse()} /> },
              { title: 'Phụ trách', width: 140, render: (_, record) => <Owner id={record.assigned_to} /> },
              { title: '', key: 'actions', width: 48, render: (_, record) => <Dropdown trigger={['click']} menu={{ items: [
                { key: 'detail', label: 'Chi tiết', onClick: () => navigate('/demo/crm/leads/' + record.id) },
                { key: 'convert', label: record.student_id ? 'Xem hồ sơ học viên' : 'Chuyển thành học viên', onClick: () => convert(record) },
              ] }}>
                <Button aria-label={'Thao tác với ' + record.full_name} type="text" icon={<EllipsisOutlined />} />
              </Dropdown> },
            ]} />
        </div>}
    </section>
    <Drawer title="Thêm lead" open={open} onClose={() => setOpen(false)} width={480} destroyOnHidden extra={<Button type="primary" onClick={() => form.submit()}>Lưu</Button>}>
      <Alert type="info" showIcon title="Chỉ dùng tên giả lập, không nhập thông tin khách hàng thật." className="mb-5" />
      <Form form={form} layout="vertical" onFinish={create}>
        <Form.Item name="full_name" label="Họ và tên" rules={[{ required: true, whitespace: true, message: 'Nhập tên minh họa' }]}><Input maxLength={80} placeholder="Ví dụ: Học viên mẫu mới" /></Form.Item>
        <Form.Item name="course_id" label="Khóa học quan tâm" rules={[{ required: true, message: 'Chọn khóa học' }]}><Select options={demoCourses.map(item => ({ label: item.name, value: item.id }))} /></Form.Item>
        <Form.Item name="assigned_to" label="Sale phụ trách"><Select allowClear options={demoSales.map(item => ({ label: item.full_name, value: item.id }))} /></Form.Item>
      </Form>
      <p className="crm-help">Email minh họa được tạo tự động. Chức năng nhập file và gửi tin nhắn không có trong demo.</p>
    </Drawer>
  </div>;
}

export function DemoLeadDetail() {
  const { id } = useParams(); const { state, dispatch } = useDemo(); const convert = useConvertLead(); const back = useDemoBack('/demo/crm/leads');
  const [activity, setActivity] = useState(false); const [edit, setEdit] = useState(false); const [assign, setAssign] = useState(false);
  const [assignForm] = Form.useForm(); const [form] = Form.useForm(); const [editForm] = Form.useForm();
  const lead = state.leads.find(item => item.id === Number(id)); if (!lead) return <NotFound />;
  const update = (patch: Partial<DemoLead>) => dispatch({ type: 'updateLead', id: lead.id, patch });
  const course = courseName(lead.course_id);
  const sale = demoSales.find(item => item.id === lead.assigned_to);
  const status = getLeadStatus(lead.status);
  const stageIndex = LEAD_OPEN_STAGES.findIndex(stage => stage.value === lead.status);
  const score = Math.round(lead.aiScore.probability_score);
  const openActivity = (type: string) => { form.resetFields(); form.setFieldsValue({ type }); setActivity(true); };
  const openEdit = () => { editForm.setFieldsValue({ notes: lead.notes }); setEdit(true); };
  const openAssign = () => { assignForm.setFieldsValue({ assigned_to: lead.assigned_to }); setAssign(true); };
  const changeStage = (value: Stage) => (value === 'enrolled' ? convert(lead) : update({ status: value }));
  return <div className="crm-page">
    <PageHeader title={lead.full_name} onBack={back} breadcrumbs={[{ title: 'Lead', href: '/demo/crm/leads' }, { title: lead.full_name }]}
      meta={<>
        {status && <Tag color={status.color} className="m-0">{status.label}</Tag>}
        {course && <span>{course}</span>}
        <span>Phụ trách: {sale?.full_name || 'chưa phân công'}</span>
      </>}
      actions={<Space wrap>
        <Button icon={<PlusOutlined />} onClick={() => openActivity('call')}>Ghi nhận kết quả</Button>
        <Button type="primary" icon={<UserAddOutlined />} onClick={() => convert(lead)}>{lead.student_id ? 'Xem học viên' : 'Chuyển thành học viên'}</Button>
        <Dropdown trigger={['click']} menu={{ items: [
          { key: 'note', label: 'Thêm ghi chú nội bộ', onClick: () => openActivity('note') },
          { key: 'edit', label: 'Chỉnh sửa ghi chú', onClick: openEdit },
          { key: 'assign', label: 'Phân công sale', onClick: openAssign },
        ] }}><Button>Thao tác khác</Button></Dropdown>
      </Space>} />

    {lead.student_id && <Alert type="success" showIcon title="Lead đã được chuyển thành học viên"
      description="Học viên mới chưa được xếp lớp hoặc lập học phí. Demo không tự động ghi danh."
      action={<Link to={'/demo/lms/students/' + lead.student_id}><Button>Hồ sơ học viên</Button></Link>} />}

    <div className="crm-detail-split">
      <div className="crm-dashboard-stack">
        <Card size="small" title="Giai đoạn"
          extra={<Select size="small" aria-label="Chuyển giai đoạn" style={{ width: 180 }} value={lead.status} disabled={!!lead.student_id} onChange={changeStage}
            options={LEAD_STATUSES.map(stage => ({ value: stage.value, label: stage.value === 'enrolled' && lead.status !== 'enrolled' ? 'Chuyển thành học viên' : stage.label }))} />}>
          <Steps size="small" responsive={false} titlePlacement="vertical" current={stageIndex} items={LEAD_OPEN_STAGES.map(stage => ({ title: stage.label }))} />
          {lead.status === 'lost' && <div className="crm-help mt-3">Lead đã đánh dấu thất bại. Chọn lại giai đoạn ở góc phải để mở lại.</div>}
        </Card>
        <Card size="small" title="Điểm chuyển đổi tham khảo">
          {score ? <div className="crm-demo-score">
            <Progress type="circle" size={84} percent={score} format={value => value + '%'} strokeColor="#465fff" />
            <div>
              <div className="font-medium text-gray-800">Khóa quan tâm: {course}</div>
              <p className="crm-help mt-1">Điểm chuẩn bị sẵn để minh họa, không chạy dự đoán trực tiếp và không tự thay đổi theo thao tác. Nhân sự quyết định dựa trên thông tin thực tế.</p>
            </div>
          </div> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Hồ sơ mới chưa có đánh giá AI" />}
        </Card>
        <Card size="small" title={'Lịch sử chăm sóc' + (lead.activities.length ? ' (' + lead.activities.length + ')' : '')}>
          {lead.activities.length ? <Timeline items={[...lead.activities].reverse().map(item => ({
            key: item.id,
            color: !item.kind || item.kind === 'note' ? 'gray' : 'blue',
            children: <div className="pb-2">
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <span className="font-medium text-gray-800">{LEAD_ACTIVITY_LABELS[item.kind || 'note']}</span>
                {item.engagement && <Tag color={item.engagement === 'rejected' ? 'volcano' : 'blue'}>{engagementLabels[item.engagement]}</Tag>}
              </div>
              <p className="whitespace-pre-wrap break-words text-sm leading-6 text-gray-600">{item.content}</p>
              <div className="mt-1 text-[13px] text-gray-500">{date(item.created_at)} · Nhân viên tư vấn mẫu</div>
            </div>,
          }))} /> : <Empty description="Chưa có hoạt động được ghi nhận"><Button onClick={() => openActivity('call')}>Ghi nhận kết quả</Button></Empty>}
        </Card>
      </div>
      <Card size="small" title="Thông tin lead" extra={<Button type="link" size="small" className="px-0" onClick={openEdit}>Chỉnh sửa</Button>}>
        <Descriptions column={1} size="small" className="crm-side-descriptions" colon={false} items={[
          { key: 'email', label: 'Email', children: <span className="break-all">{lead.email}</span> },
          { key: 'course', label: 'Khóa quan tâm', children: course || '—' },
          { key: 'source', label: 'Nguồn', children: sourceLabel(lead.lead_source) },
          { key: 'sale', label: 'Phụ trách', children: sale?.full_name || 'Chưa phân công' },
          { key: 'created', label: 'Ngày tạo', children: date(lead.createdAt) },
          { key: 'contact', label: 'Liên hệ gần nhất', children: lead.last_contacted ? date(lead.last_contacted) : '—' },
          { key: 'notes', label: 'Ghi chú', children: <span className="whitespace-pre-wrap break-words">{lead.notes || '—'}</span> },
          { key: 'student', label: 'Học viên', children: lead.student_id ? <Link to={'/demo/lms/students/' + lead.student_id}>Xem hồ sơ</Link> : 'Chưa chuyển đổi' },
        ]} />
      </Card>
    </div>

    <Drawer title="Ghi nhận kết quả" open={activity} onClose={() => setActivity(false)} width={520} forceRender>
      <Form form={form} layout="vertical" onFinish={values => { dispatch({ type: 'addActivity', id: lead.id, content: values.content, at: new Date().toISOString(), kind: values.type, engagement: values.engagement_status }); form.resetFields(); setActivity(false); message.success('Đã lưu hoạt động mẫu'); }}>
        <Form.Item name="type" label="Loại tương tác" initialValue="note" rules={[{ required: true }]}>
          <Select options={[{ value: 'note', label: 'Ghi chú' }, { value: 'call', label: 'Gọi điện' }, { value: 'email', label: 'Email' }, { value: 'meeting', label: 'Tư vấn trực tiếp' }]} />
        </Form.Item>
        <Form.Item name="content" label="Nội dung" rules={[{ required: true, whitespace: true, message: 'Nhập nội dung minh họa' }]}><Input.TextArea rows={4} maxLength={500} placeholder="Ví dụ: Đã trao đổi về lịch học tối." /></Form.Item>
        <Form.Item name="engagement_status" label="Mức độ quan tâm"><Select allowClear options={Object.entries(engagementLabels).map(([value, label]) => ({ value, label }))} /></Form.Item>
        <Space><Button type="primary" htmlType="submit">Lưu</Button><Button onClick={() => setActivity(false)}>Hủy</Button></Space>
      </Form>
      <p className="crm-help mt-4">Chỉ lưu hoạt động mẫu, không gửi email hoặc thực hiện cuộc gọi.</p>
    </Drawer>
    <Modal title="Phân công lead" open={assign} onCancel={() => setAssign(false)} okText="Lưu" cancelText="Hủy" onOk={() => assignForm.submit()} forceRender>
      <Form form={assignForm} layout="vertical" onFinish={values => { update({ assigned_to: values.assigned_to }); setAssign(false); message.success('Đã cập nhật người phụ trách lead mẫu'); }}>
        <Form.Item name="assigned_to" label="Sale phụ trách"><Select allowClear placeholder="Chưa phân công" options={demoSales.map(item => ({ value: item.id, label: item.full_name }))} /></Form.Item>
      </Form>
    </Modal>
    <Drawer title="Chỉnh sửa ghi chú" open={edit} onClose={() => setEdit(false)} width={440} forceRender extra={<Button type="primary" onClick={() => editForm.submit()}>Lưu</Button>}>
      <Form form={editForm} layout="vertical" onFinish={values => { update({ notes: values.notes?.trim() || '' }); setEdit(false); message.success('Đã cập nhật ghi chú mẫu'); }}>
        <Form.Item name="notes" label="Ghi chú minh họa"><Input.TextArea rows={5} maxLength={500} /></Form.Item>
      </Form>
    </Drawer>
  </div>;
}

export function DemoStudents() {
  const { state } = useDemo(); const navigate = useNavigate();
  const [params, setParams] = useSearchParams(); const query = params.get('q') || ''; const [classId, setClassId] = useState<number>();
  const [status, setStatus] = useState<string>(); const [hasDebt, setHasDebt] = useState<boolean>();
  const rows = state.students.filter(student => (!classId || student.class_id === classId) && (!status || status === activeStatus.value)
    && (hasDebt === undefined || studentDebt(student, state.invoices).amount > 0 === hasDebt) && (student.full_name + ' ' + student.email).toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="crm-page">
    <PageHeader title="Học viên" />
    <div className="crm-surface">
      <Space wrap size={[12, 12]} className="crm-filter-controls mb-4">
        <Input.Search aria-label="Tìm học viên" placeholder="Tên, email" allowClear className="crm-filter-search" value={query}
          onChange={event => setParams(event.target.value ? { q: event.target.value } : {}, { replace: true })} />
        <Select aria-label="Lọc lớp học" placeholder="Lớp học" allowClear className="crm-filter-select" value={classId} onChange={setClassId}
          options={demoClasses.map(item => ({ value: item.id, label: item.name }))} />
        <Select aria-label="Lọc trạng thái học viên" placeholder="Trạng thái" allowClear className="crm-filter-status" value={status} onChange={setStatus}
          options={STUDENT_STATUSES.map(({ value, label }) => ({ value, label }))} />
        <Select aria-label="Lọc công nợ học viên" placeholder="Công nợ" allowClear className="crm-filter-status" value={hasDebt} onChange={setHasDebt}
          options={[{ label: 'Còn công nợ', value: true }, { label: 'Không còn công nợ', value: false }]} />
        {(query || classId || status || hasDebt !== undefined) && <Button type="link" onClick={() => {
          setParams({}, { replace: true }); setClassId(undefined); setStatus(undefined); setHasDebt(undefined);
        }}>Xóa bộ lọc</Button>}
      </Space>
      <Table rowKey="id" dataSource={rows} scroll={{ x: 860 }} pagination={paginationProps('học viên')} locale={{ emptyText: 'Không có học viên phù hợp' }} columns={[
        { title: 'Học viên', render: (_, record) => <Person name={record.full_name} sub={record.email} to={'/demo/lms/students/' + record.id} /> },
        { title: 'Trạng thái', width: 150, render: () => <Tag color={activeStatus.color}>{activeStatus.label}</Tag> },
        { title: 'Lớp học', width: 260, render: (_, record) => { const cls = classOf(record.class_id); return cls
          ? <button type="button" className="crm-chip" onClick={() => navigate('/demo/lms/classes/' + cls.id)}>{cls.name}</button>
          : <span className="text-gray-400">Chưa có lớp</span>; } },
        { title: 'Công nợ', width: 190, render: (_, record) => { const debt = studentDebt(record, state.invoices);
          return <Button type="link" className="p-0" onClick={() => navigate('/demo/lms/students/' + record.id + '?tab=finance')}>
            <BillingStatusTag status={debt.status} remaining={debt.amount} /></Button>; } },
      ]} />
    </div>
  </div>;
}

export function DemoStudentDetail() {
  const { id } = useParams(); const { state } = useDemo(); const back = useDemoBack('/demo/lms/students');
  const [params, setParams] = useSearchParams();
  const student = state.students.find(item => item.id === Number(id)); if (!student) return <NotFound />;
  const cls = classOf(student.class_id); const invoices = state.invoices.filter(item => item.student_id === student.id);
  const classFacts = cls && [
    { key: 'class', label: 'Lớp', children: <Link to={'/demo/lms/classes/' + cls.id}>{cls.name}</Link> },
    { key: 'teacher', label: 'Giáo viên', children: cls.teacher },
    { key: 'schedule', label: 'Lịch học', children: cls.schedule },
    { key: 'room', label: 'Phòng học', children: cls.room },
  ];
  const results = cls ? pastSessions(cls, student.exercises.length).map((day, i) => ({ id: i + 1, day, score: student.exercises[i] })).reverse() : [];
  const average = results.length ? Math.round(results.reduce((sum, item) => sum + item.score, 0) / results.length * 10) / 10 : null;
  return <div className="crm-page">
    <PageHeader title={student.full_name} onBack={back} breadcrumbs={[{ title: 'Học viên', href: '/demo/lms/students' }, { title: student.full_name }]}
      meta={<><Tag color={activeStatus.color} className="m-0">{activeStatus.label}</Tag><span>{student.email}</span></>}
      actions={invoices.length ? <Link to={'/demo/finance/payments?student=' + student.id}><Button icon={<DollarOutlined />}>Thu học phí</Button></Link> : undefined} />
    <Tabs activeKey={params.get('tab') || 'overview'} onChange={tab => setParams(tab === 'overview' ? {} : { tab }, { replace: true })} items={[
      { key: 'overview', label: 'Tổng quan', children: <div className="crm-page">
        <Row gutter={[16, 16]}>
          <SummaryCard span={8} title="Lớp đang học" value={cls ? 1 : 0} />
          <SummaryCard span={8} title="Chuyên cần" value={student.attendance} suffix="%" />
          <SummaryCard span={8} title="Điểm gần nhất" value={student.score} suffix="/10" />
        </Row>
        <Card><Descriptions {...detailDescriptions} items={[
          { key: 'name', label: 'Họ và tên', children: student.full_name },
          { key: 'email', label: 'Email', children: student.email },
          { key: 'class', label: 'Lớp học', children: cls ? <Link to={'/demo/lms/classes/' + cls.id}>{cls.name}</Link> : 'Chưa xếp lớp' },
          { key: 'lead', label: 'Hồ sơ tuyển sinh', children: student.lead_id ? <Link to={'/demo/crm/leads/' + student.lead_id}>Xem lịch sử tư vấn</Link> : 'Học viên mẫu ban đầu' },
          { key: 'risk', label: 'Mức cần hỗ trợ', children: <SupportPriority data={studentRisk(student, state.invoices)} /> },
        ]} /></Card>
      </div> },
      { key: 'classes', label: 'Lớp học', children: <Card>{classFacts
        ? <Descriptions {...detailDescriptions} column={1} items={classFacts} />
        : <Empty description="Học viên mới chưa được xếp lớp. Demo không tự động ghi danh." />}</Card> },
      { key: 'schedule', label: 'Lịch học', children: <Card>{cls
        ? <Descriptions {...detailDescriptions} column={1} items={classFacts!.slice(1)} />
        : <Empty description="Học viên chưa có lịch học" />}</Card> },
      { key: 'grades', label: 'Kết quả học tập', children: <Card>{results.length ? <>
        <div className="mb-4"><Descriptions {...detailDescriptions} items={[
          { key: 'average', label: 'TB bài tập', children: grade(average) + ' / 10' },
          { key: 'midterm', label: 'Giữa khóa', children: <span className="text-gray-400">Chưa có điểm</span> },
          { key: 'final', label: 'Cuối khóa', children: <span className="text-gray-400">Chưa có điểm</span> },
          { key: 'status', label: 'Trạng thái điểm', children: <Tag>Chưa chốt</Tag> },
        ]} /></div>
        <h3 className="crm-demo-heading">Điểm bài tập theo buổi</h3>
        <Table size="small" rowKey="id" dataSource={results} pagination={false} columns={[
          { title: 'Buổi học', render: (_, item) => date(item.day) },
          { title: 'Điểm /10', width: 140, render: (_, item) => grade(item.score) },
        ]} />
      </> : <Empty description="Chưa có lớp để xem kết quả." />}</Card> },
      { key: 'finance', label: 'Học phí', children: <Card title="Khoản phải thu">{invoices.length ? <>
        <Table rowKey="id" dataSource={invoices} pagination={false} scroll={{ x: 640 }} columns={[
          { title: 'Mã khoản thu', render: (_, item) => 'HP-DEMO-' + item.id },
          { title: 'Học phí', align: 'right', render: (_, item) => money(item.total) },
          { title: 'Đã thu', align: 'right', render: (_, item) => money(paid(item)) },
          { title: 'Còn phải thu', align: 'right', render: (_, item) => <strong>{money(remaining(item))}</strong> },
          { title: 'Trạng thái', render: (_, item) => <BillingStatusTag status={collectionStatus(item)} /> },
        ]} />
        <Link to={'/demo/finance/payments?student=' + student.id}><Button type="primary" className="mt-4">Mở màn hình thu học phí</Button></Link>
      </> : <Empty description="Chưa phát sinh khoản học phí" />}</Card> },
    ]} />
  </div>;
}

/** The class's last `count` lesson days before today, oldest first. */
function pastSessions(cls: (typeof demoClasses)[number], count: number) {
  const days: string[] = []; const day = new Date(); day.setHours(12, 0, 0, 0);
  while (days.length < count) { day.setDate(day.getDate() - 1); if (cls.days.includes(day.getDay())) days.unshift(day.toISOString()); }
  return days;
}
const dayFromNow = (offset: number) => date(new Date(Date.now() + offset * DAY).toISOString());

export function DemoClasses() {
  const { state } = useDemo(); const navigate = useNavigate();
  const [query, setQuery] = useState(''); const [courseId, setCourseId] = useState<number>();
  const [filterStatus, setFilterStatus] = useState<string>(); const [teacher, setTeacher] = useState<string>();
  const [page, setPage] = useState(1); const [pageSize, setPageSize] = useState(classPageSizes[0]);
  const status = getClassStatus('ongoing');
  const rows = demoClasses.filter(cls => cls.name.toLowerCase().includes(query.trim().toLowerCase()) && (!courseId || cls.course_id === courseId)
    && (!filterStatus || filterStatus === status.value) && (!teacher || cls.teacher === teacher));
  return <div className="crm-page">
    <PageHeader title="Lớp học" />
    <Card>
      <Space wrap size={[12, 12]} className="crm-filter-controls mb-4">
        <Input.Search aria-label="Tìm theo tên lớp" placeholder="Tìm theo tên lớp" allowClear className="crm-filter-search" value={query} onChange={event => setQuery(event.target.value)} />
        <Select aria-label="Lọc theo khóa học" placeholder="Khóa học" allowClear className="crm-filter-select" value={courseId} onChange={setCourseId}
          options={demoCourses.map(item => ({ value: item.id, label: item.name }))} />
        <Select aria-label="Lọc theo trạng thái lớp" placeholder="Trạng thái lớp" allowClear className="crm-filter-status" value={filterStatus} onChange={setFilterStatus}
          options={CLASS_STATUSES.map(({ value, label }) => ({ value, label }))} />
        <Select aria-label="Lọc theo giáo viên" placeholder="Giáo viên phụ trách" allowClear className="crm-filter-select" value={teacher} onChange={setTeacher}
          options={[...new Set(demoClasses.map(item => item.teacher))].map(value => ({ value, label: value }))} />
        {(query || courseId || filterStatus || teacher) && <Button type="link" onClick={() => {
          setQuery(''); setCourseId(undefined); setFilterStatus(undefined); setTeacher(undefined);
        }}>Xóa bộ lọc</Button>}
      </Space>
      {!rows.length && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Không có lớp phù hợp bộ lọc đã chọn" />}
      <Row className="crm-class-grid" gutter={[16, 16]}>
        {rows.slice((page - 1) * pageSize, page * pageSize).map(cls => <Col xs={24} md={12} xl={8} key={cls.id}>
          <article className="crm-class-card" aria-label={'Lớp ' + cls.name}>
            <div className="crm-class-heading">
              <div className="min-w-0">
                <Button type="link" className="crm-class-title" onClick={() => navigate('/demo/lms/classes/' + cls.id)}>{cls.name}</Button>
                <div className="crm-class-secondary">{courseName(cls.course_id)}</div>
              </div>
              <Tag color={status.color}>{status.label}</Tag>
            </div>
            <div>
              <div className="font-medium">{cls.schedule}</div>
              <div className="crm-class-secondary">{dayFromNow(cls.starts)} – {dayFromNow(cls.ends)}</div>
            </div>
            <div className="text-sm"><span className="text-gray-500">Giáo viên: </span>{cls.teacher}</div>
            <div className="crm-class-footer">
              <span className="text-sm">Sĩ số <strong>{state.students.filter(item => item.class_id === cls.id).length}/{cls.max_students}</strong></span>
              <Button type="link" size="small" onClick={() => navigate('/demo/lms/classes/' + cls.id)}>Chi tiết</Button>
            </div>
          </article>
        </Col>)}
      </Row>
      <Pagination {...paginationProps('lớp', { current: page, pageSize, total: rows.length, pageSizeOptions: classPageSizes,
        onChange: (next, size) => { setPage(size === pageSize ? next : 1); setPageSize(size); } })} />
    </Card>
  </div>;
}

export function DemoClassDetail() {
  const { id } = useParams(); const { state } = useDemo(); const back = useDemoBack('/demo/lms/classes');
  const cls = classOf(Number(id)); if (!cls) return <NotFound />;
  const students = state.students.filter(item => item.class_id === cls.id);
  const status = getClassStatus('ongoing');
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const sessions = Array.from({ length: 14 }, (_, i) => { const day = new Date(start); day.setDate(day.getDate() + i); return day; })
    .filter(day => cls.days.includes(day.getDay()))
    .map((day, i) => ({ id: i + 1, date: day.toISOString(), time: cls.id === 3 ? '08:00–09:30' : '18:00–19:30' }));
  return <div className="crm-page">
    <PageHeader title={cls.name} onBack={back} breadcrumbs={[{ title: 'Lớp học', href: '/demo/lms/classes' }, { title: cls.name }]}
      meta={<><Tag color={status.color} className="m-0">{status.label}</Tag><span>{courseName(cls.course_id)}</span><span>{cls.schedule}</span></>} />
    <Tabs items={[
      { key: 'overview', label: 'Tổng quan', children: <Card><Descriptions {...detailDescriptions} items={[
        { key: 'teacher', label: 'Giáo viên', children: cls.teacher },
        { key: 'room', label: 'Phòng', children: cls.room },
        { key: 'course', label: 'Khóa học', children: courseName(cls.course_id) },
        { key: 'schedule', label: 'Lịch học', children: cls.schedule },
        { key: 'size', label: 'Sĩ số', children: students.length + ' học viên' },
      ]} /></Card> },
      { key: 'students', label: 'Học viên (' + students.length + ')', children: <Card>
        <Table rowKey="id" dataSource={students} scroll={{ x: 640 }} pagination={paginationProps('học viên')} columns={[
          { title: 'Học viên', render: (_, record) => <Person name={record.full_name} sub={record.email} to={'/demo/lms/students/' + record.id} /> },
          { title: 'Chuyên cần', width: 130, render: (_, record) => record.attendance + '%' },
          { title: 'Điểm gần nhất', width: 140, render: (_, record) => grade(record.score) + '/10' },
          { title: 'Mức cần hỗ trợ', width: 170, render: (_, record) => <SupportPriority data={studentRisk(record, state.invoices)} /> },
        ]} />
      </Card> },
      { key: 'sessions', label: 'Buổi học', children: <Card title="Hai tuần tới">
        <Table rowKey="id" dataSource={sessions} pagination={false} scroll={{ x: 520 }} columns={[
          { title: 'Ngày học', dataIndex: 'date', render: date },
          { title: 'Thời gian', dataIndex: 'time' },
          { title: 'Phòng', render: () => cls.room },
          { title: 'Giáo viên', render: () => cls.teacher },
        ]} />
      </Card> },
    ]} />
  </div>;
}

export function DemoPayments() {
  const { state, dispatch } = useDemo(); const [params] = useSearchParams(); const studentId = Number(params.get('student')) || undefined;
  const [query, setQuery] = useState(''); const [filter, setFilter] = useState('collecting'); const [selected, setSelected] = useState<number | null>(null);
  const [form] = Form.useForm(); const [tab, setTab] = useState('queue');
  const invoice = state.invoices.find(item => item.id === selected);
  const scoped = state.invoices.filter(item => !studentId || item.student_id === studentId);
  const now = Date.now();
  const term = query.trim().toLowerCase();
  const rows = scoped.map(item => ({ ...item, student: state.students.find(student => student.id === item.student_id), class: classOf(item.class_id), status: collectionStatus(item, now) }))
    .filter(item => (filter === 'all' || (filter === 'collecting' ? remaining(item) > 0 : item.status === filter))
      && ((item.student?.full_name || '') + ' ' + (item.class?.name || '') + ' HP-DEMO-' + item.id).toLowerCase().includes(term));
  const open = (item: Invoice) => { setSelected(item.id); form.resetFields(); form.setFieldsValue({ amount: remaining(item), method: 'bank_transfer' }); };
  const submit = (values: { amount: number; method: string; reference?: string }) => {
    const current = state.invoices.find(item => item.id === selected);
    if (!current || !Number.isSafeInteger(values.amount) || values.amount <= 0 || values.amount > remaining(current)) { message.error('Số tiền cần là số nguyên dương, không vượt quá khoản còn phải thu'); return; }
    dispatch({ type: 'pay', id: current.id, amount: values.amount, method: values.method, reference: values.reference || 'DEMO', at: new Date().toISOString() });
    setSelected(null); message.success('Đã ghi nhận khoản thu mẫu');
  };
  const transactions = scoped.flatMap(item => item.payments.map(payment => ({ ...payment, invoice: 'HP-DEMO-' + item.id, student: state.students.find(student => student.id === item.student_id)?.full_name, className: classOf(item.class_id)?.name })))
    .sort((a, b) => b.id - a.id);
  const scopedStudent = studentId ? state.students.find(item => item.id === studentId) : undefined;
  return <div className="crm-page">
    <PageHeader title="Thu học phí" actions={<Button icon={<ReloadOutlined />} onClick={() => { setQuery(''); setFilter('collecting'); setTab('queue'); }}>Tải lại</Button>} />
    {studentId && <Alert type="info" showIcon title={'Đang xem học phí của ' + (scopedStudent?.full_name || 'học viên không tồn tại')}
      action={<Link to="/demo/finance/payments"><Button size="small">Xem tất cả</Button></Link>} />}
    <Row gutter={[16, 16]}>
      <SummaryCard title="Cần thu" value={scoped.reduce((sum, item) => sum + remaining(item), 0)} currency />
      <SummaryCard title="Quá hạn" value={scoped.filter(item => collectionStatus(item, now) === 'overdue').reduce((sum, item) => sum + remaining(item), 0)} currency tone="danger" />
      <SummaryCard title={billingStatusMeta.partial.label} value={scoped.filter(item => paid(item) > 0 && remaining(item) > 0).length} />
      <SummaryCard title="Đã ghi nhận" value={scoped.reduce((sum, item) => sum + paid(item), 0)} currency note="Tổng đã thu của các khoản trong danh sách đang xem" />
    </Row>
    <Card>
      <Space className="crm-filter-controls mb-4 w-full" size={12} wrap>
        <Input allowClear prefix={<SearchOutlined />} aria-label="Tìm theo học viên, lớp hoặc mã khoản thu" placeholder="Học viên, lớp, mã thu" className="crm-filter-search" value={query} onChange={event => setQuery(event.target.value)} />
        <Select aria-label="Trạng thái thu tiền" value={filter} onChange={setFilter} className="crm-filter-select" options={[
          { value: 'collecting', label: 'Cần xử lý' }, { value: 'overdue', label: billingStatusMeta.overdue.label },
          { value: 'partial', label: billingStatusMeta.partial.label }, { value: 'pending', label: billingStatusMeta.pending.label },
          { value: 'paid', label: billingStatusMeta.paid.label }, { value: 'all', label: 'Tất cả' },
        ]} />
      </Space>
      <Tabs activeKey={tab} onChange={setTab} items={[
        { key: 'queue', label: 'Hàng đợi thu tiền', children: <Table rowKey="id" dataSource={rows} scroll={{ x: 1000 }} pagination={paginationProps('khoản thu')}
          locale={{ emptyText: 'Không có khoản phải thu phù hợp' }} columns={[
            { title: 'Học viên', width: 200, render: (_, item) => <Space orientation="vertical" size={0}>
              <Link to={'/demo/lms/students/' + item.student_id} className="font-medium">{item.student?.full_name}</Link>
              <Typography.Text type="secondary" className="text-[13px] whitespace-nowrap">{item.student?.email}</Typography.Text>
            </Space> },
            { title: 'Lớp / Mã khoản thu', width: 170, render: (_, item) => <Space orientation="vertical" size={0}>
              <Typography.Text>{item.class?.name}</Typography.Text>
              <Typography.Text type="secondary">{'HP-DEMO-' + item.id}</Typography.Text>
            </Space> },
            { title: 'Tiến độ thu', width: 190, render: (_, item) => <Space orientation="vertical" size={4} className="w-full">
              <Progress percent={Math.round(paid(item) / item.total * 100)} size="small" status={item.status === 'overdue' ? 'exception' : 'active'} />
              <Typography.Text type="secondary" className="text-[13px] whitespace-nowrap">Đã thu {money(paid(item))}</Typography.Text>
            </Space> },
            { title: 'Còn phải thu', width: 140, align: 'right', sorter: (a, b) => remaining(a) - remaining(b), render: (_, item) => <Typography.Text strong>{money(remaining(item))}</Typography.Text> },
            { title: 'Hạn thu', width: 110, sorter: (a, b) => new Date(a.due).getTime() - new Date(b.due).getTime(), render: (_, item) => date(item.due) },
            { title: 'Trạng thái', width: 170, render: (_, item) => <Space orientation="vertical" size={0}>
              <BillingStatusTag status={item.status} />
              {item.status === 'overdue' && <Typography.Text type="danger" className="text-[13px]">Trễ {Math.max(1, Math.floor((now - new Date(item.due).getTime()) / DAY))} ngày</Typography.Text>}
            </Space> },
            { title: '', width: 110, render: (_, item) => remaining(item) > 0 && <Button size="small" onClick={() => open(item)}>Thu tiền</Button> },
          ]} /> },
        { key: 'history', label: 'Lịch sử giao dịch', children: <Table rowKey="id" scroll={{ x: 900 }} pagination={paginationProps('giao dịch')}
          dataSource={transactions.filter(item => (item.student + ' ' + item.invoice + ' ' + item.className).toLowerCase().includes(term))}
          locale={{ emptyText: 'Chưa có giao dịch' }} columns={[
            { title: 'Mã GD', dataIndex: 'id', width: 90, render: value => '#' + value },
            { title: 'Mã khoản thu', dataIndex: 'invoice', width: 140 },
            { title: 'Học viên', dataIndex: 'student' },
            { title: 'Lớp', dataIndex: 'className' },
            { title: 'Số tiền', dataIndex: 'amount', align: 'right', render: money },
            { title: 'Phương thức', dataIndex: 'method', render: value => <Tag>{methods[value] || value}</Tag> },
            { title: 'Ngày thu', dataIndex: 'paid_at', render: date },
            { title: 'Mã đối soát', dataIndex: 'reference_code' },
          ]} /> },
      ]} />
    </Card>
    <Modal title="Ghi nhận thanh toán" open={!!invoice} onCancel={() => setSelected(null)} okText="Ghi nhận khoản thu mẫu" cancelText="Hủy" onOk={() => form.submit()} forceRender>
      <Alert type="info" showIcon title="Mô phỏng thao tác, không thu tiền thật." className="mb-5" />
      {invoice && <Descriptions size="small" column={1} className="mb-4" items={[
        { key: 'student', label: 'Học viên', children: <strong>{state.students.find(item => item.id === invoice.student_id)?.full_name}</strong> },
        { key: 'remaining', label: 'Còn phải thu', children: <strong>{money(remaining(invoice))}</strong> },
      ]} />}
      <Form form={form} layout="vertical" onFinish={submit}>
        <Form.Item name="amount" label="Số tiền" rules={[{ required: true, message: 'Nhập số tiền' }, { type: 'number', min: 1, max: invoice ? remaining(invoice) : 0, message: 'Số tiền không được vượt khoản còn phải thu' }]}>
          <InputNumber className="w-full" min={1} max={invoice ? remaining(invoice) : undefined} precision={0} suffix="đ" />
        </Form.Item>
        <Form.Item name="method" label="Phương thức" rules={[{ required: true }]}><Select options={Object.entries(methods).map(([value, label]) => ({ value, label }))} /></Form.Item>
        <Form.Item name="reference" label="Mã đối soát minh họa"><Input maxLength={40} placeholder="Ví dụ: DEMO-001" /></Form.Item>
      </Form>
    </Modal>
  </div>;
}

export function DemoRisk() {
  const { state } = useDemo(); const navigate = useNavigate();
  const [classId, setClassId] = useState<number>(); const [query, setQuery] = useState('');
  const [level, setLevel] = useState<string>(); const [selected, setSelected] = useState<number | null>(null);
  const term = query.trim().toLowerCase();
  const all = state.students.filter(item => item.class_id).map(item => ({ ...studentRisk(item, state.invoices), student: item, cls: classOf(item.class_id)! }));
  const rows = all.filter(row => (!classId || row.cls.id === classId)
      && (!level || (level === 'attention' ? supportOrder(row) > 1 : row.risk_level === level))
      && (row.student.full_name + ' ' + row.student.email + ' ' + row.cls.name).toLowerCase().includes(term))
    .sort((a, b) => supportOrder(b) - supportOrder(a) || (b.risk_score ?? -1) - (a.risk_score ?? -1));
  const current = all.find(row => row.student.id === selected);
  return <div className="crm-page">
    <PageHeader title="Cảnh báo bỏ học" />
    <div className="crm-surface">
      <Space wrap size={[12, 12]} className="crm-filter-controls mb-4">
        <Select aria-label="Lớp cần theo dõi" placeholder="Tất cả lớp đang học" allowClear className="crm-filter-select" value={classId} onChange={setClassId}
          options={demoClasses.map(item => ({ value: item.id, label: item.name }))} />
        <Input allowClear prefix={<SearchOutlined />} aria-label="Tìm học viên hoặc lớp" placeholder="Tìm tên, email học viên hoặc lớp" className="crm-filter-search" value={query} onChange={event => setQuery(event.target.value)} />
        <Select aria-label="Lọc mức cần hỗ trợ" placeholder="Tất cả mức hỗ trợ" allowClear className="crm-filter-select" value={level} onChange={setLevel}
          options={[{ value: 'attention', label: 'Cần liên hệ hoặc theo dõi' }, ...Object.entries(supportLevels).map(([value, item]) => ({ value, label: item.label }))]} />
      </Space>
      <Table rowKey={row => row.student.id} dataSource={rows} scroll={{ x: 1040 }} pagination={paginationProps('trường hợp theo lớp')} locale={{ emptyText: 'Không có học viên phù hợp' }} columns={[
        { title: 'Học viên', render: (_, row) => <Person name={row.student.full_name} sub={row.student.email} to={'/demo/lms/students/' + row.student.id} /> },
        { title: 'Lớp học', width: 200, render: (_, row) => <button type="button" className="crm-chip" onClick={() => navigate('/demo/lms/classes/' + row.cls.id)}>{row.cls.name}</button> },
        { title: 'Mức cần hỗ trợ', width: 190, render: (_, row) => <SupportCell data={row} /> },
        { title: 'Chuyên cần', width: 120, render: (_, row) => <AttendanceFact data={row} /> },
        { title: 'Học tập', width: 120, render: (_, row) => <AcademicFact data={row} /> },
        { title: 'Cập nhật', width: 115, render: (_, row) => <span className="text-gray-500">{row.evaluated_at ? date(row.evaluated_at) : '—'}</span> },
        { title: '', key: 'actions', width: 130, render: (_, row) => <Button type="link" onClick={() => setSelected(row.student.id)}>Xem đánh giá</Button> },
      ]} />
    </div>
    <RiskDetailsDrawer open={!!current} onClose={() => setSelected(null)} name={current?.student.full_name} className={current?.cls.name} data={current}
      onProfile={current ? () => navigate('/demo/lms/students/' + current.student.id) : undefined}
      note="Kết quả cố định để minh họa. Demo không chạy mô hình, gửi cảnh báo hoặc liên hệ học viên." />
  </div>;
}

export { NotFound as DemoNotFound };
