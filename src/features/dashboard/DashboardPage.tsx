import { SummaryCard as KpiCard } from '../../shared/components/SummaryCard';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Button, Card, Col, Empty, List, Row, Segmented, Space, Spin, Tag, Timeline, message } from 'antd';
import {
  BookOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  DollarOutlined,
  DownloadOutlined,
  FileTextOutlined,
  PhoneOutlined,
  RiseOutlined,
  ReloadOutlined,
  TeamOutlined,
  UserAddOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { Link } from 'react-router';
import { PageHeader } from '../../shared/components/PageHeader';
import { useAuth } from '../../shared/contexts/AuthContext';
import { dashboardService, type DashboardMaterial, type DashboardOverview } from '../../services/api/dashboard.service';
import { downloadMaterial, materialFileSize } from '../../services/api/material.service';
import { leadService } from '../../services/api/lead.service';
import { useDetailNavigation } from '../../shared/hooks/useDetailNavigation';
import { SupportPriority } from '../../shared/components/DropoutRisk';
import { DashboardWorkCard } from './DashboardWorkCard';
import { DashboardCard } from './DashboardCard';
import { AttendanceChart, LeadSourcesChart, LeadStageChart, RevenueChart, formatCurrency, type LeadStagePoint } from './DashboardCharts';
import { StudentDashboard } from './StudentDashboard';
import { SessionStatusTag } from '../lms/sessionStatus';
import { paginationProps } from '../../shared/utils/pagination';
import type { AttendanceSummary } from '../../shared/utils/attendance';
import { InfoHint } from '../../shared/components/InfoHint';

const dashboardTitles = { admin: 'Tổng quan trung tâm', sale: 'Tổng quan tư vấn', teacher: 'Tổng quan giảng dạy' };

const formatTime = (value?: string) => value?.match(/(?:^|T)(\d{2}:\d{2})/)?.[1] || '--:--';
const formatDate = (value?: string) => (value ? dayjs(value).format('DD/MM/YYYY') : '');

const emptyOverview = (role: DashboardOverview['role']): DashboardOverview => ({
  role,
  kpis: {},
  charts: {},
  alerts: [],
  activities: [],
  lists: {},
});

function EmptyState({ text = 'Chưa có dữ liệu' }: { text?: string }) {
  return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={text} className="my-6" />;
}

type LeadFunnelSummary = { stages: LeadStagePoint[]; summary?: { totalLeads?: number; activePipelineValue?: number } };

export function LeadStatusSummary({ data, error }: { data: LeadFunnelSummary | null; error?: string | null }) {
  if (error) return <Alert type="warning" showIcon message="Chưa tải được dữ liệu Lead" description="Vui lòng bấm Tải lại để thử lại." />;
  if (!data) return <div className="flex h-32 items-center justify-center"><Spin /></div>;
  const stages = data.stages ?? [];
  const total = data.summary?.totalLeads ?? stages.reduce((sum, stage) => sum + stage.count, 0);
  const pipelineValue = data.summary?.activePipelineValue ?? 0;
  return <div className="space-y-3">
    <div className="flex items-center justify-between text-xs text-gray-500">
      <span>{total.toLocaleString('vi-VN')} Lead theo trạng thái hiện tại</span>
      <InfoHint label="Cách đọc thống kê Lead">
        <p>Phân bố theo trạng thái hiện tại, không phải lịch sử chuyển bước.</p>
        <p>Giá trị khóa quan tâm chưa phải doanh thu đã thu. Tỷ lệ đăng ký = Đã đăng ký / tổng Lead.</p>
      </InfoHint>
    </div>
    <LeadStageChart stages={stages} />
    {total > 0 && <div className="flex flex-wrap justify-between gap-2 border-t border-gray-100 pt-3 text-xs text-gray-500">
      <span>Giá trị khóa quan tâm</span><strong className="text-gray-800">{formatCurrency(pipelineValue)}</strong>
    </div>}
  </div>;
}

export function AttendanceSummaryLine({ summary, scope }: { summary?: AttendanceSummary; scope: string }) {
  return <div className="crm-attendance-strip text-sm">
    <div className="crm-attendance-scope">Phạm vi: {scope}</div>
    {summary?.marked ? <>
      <Space wrap><span>Có mặt: {summary.present}</span><span>Muộn: {summary.late}</span>
        <span>Vắng không phép: {summary.absent}</span><span>Vắng có phép: {summary.excused}</span></Space>
      <p>Tỷ lệ tham gia = (Có mặt + Muộn) / {summary.marked} bản ghi đã điểm danh, gồm cả vắng có phép.</p>
      <p>Chỉ buổi đã kết thúc, không gồm buổi/lớp đã hủy.</p>
    </> : <div className="text-gray-500">Chưa có dữ liệu điểm danh trong phạm vi này.</div>}
  </div>;
}

function DashboardSchedule({ items, todayIds = [], nextId, onOpen, pageSize = 5, teacher = false, emptyText }: {
  items: any[]; todayIds?: number[]; nextId?: number; onOpen: (id: number) => void; pageSize?: number; teacher?: boolean; emptyText?: string;
}) {
  return <List className={`crm-dashboard-list${teacher ? ' crm-teaching-schedule' : ''}`} dataSource={items} rowKey="id"
    locale={{ emptyText: emptyText || 'Chưa có buổi học trong 7 ngày tới' }}
    pagination={items.length > pageSize ? paginationProps('buổi học', { pageSize, showSizeChanger: false }) : false}
    renderItem={item => <List.Item
      actions={[<Button key="session" type={teacher ? 'default' : 'link'} size="small" onClick={() => onOpen(item.id)}>{teacher ? 'Mở buổi' : 'Xem buổi học'}</Button>]}>
      <div className={teacher ? 'crm-teaching-slot' : 'min-w-0'}>
        {teacher && <div className="crm-session-time"><strong>{formatTime(item.startTime)}</strong><span>– {formatTime(item.endTime)}</span></div>}
        <div className="min-w-0">
        <div className="crm-dashboard-item-title"><strong>{item.name}</strong>
          {item.id === nextId ? <Tag color="blue">Buổi tiếp theo</Tag> : todayIds.includes(item.id) && <Tag color="blue">Hôm nay</Tag>}
          {(item.status !== 'scheduled' || item.scheduleChange?.isMakeup || item.scheduleChange?.pendingMakeup)
            && <SessionStatusTag status={item.status} scheduleChange={item.scheduleChange} />}
        </div>
        <div className="crm-dashboard-meta"><span>{formatDate(item.date)}{!teacher && ` · ${formatTime(item.startTime)}–${formatTime(item.endTime)}`}</span>
          <span>{item.room || 'Chưa có phòng'}</span></div>
        </div></div>
    </List.Item>} />;
}

function TeacherSchedule({ items, todayIds, onOpen }: { items: any[]; todayIds: number[]; onOpen: (id: number) => void }) {
  const today = items.filter(item => todayIds.includes(item.id));
  const [period, setPeriod] = useState<'today' | 'week'>(today.length ? 'today' : 'week');
  const next = items.find(item => new Date(`${String(item.date).slice(0, 10)}T${formatTime(item.startTime)}:00+07:00`).getTime() > Date.now());
  return <>
    <div className="crm-agenda-toolbar"><Segmented value={period} onChange={setPeriod}
      options={[{ value: 'today', label: `Hôm nay (${today.length})` }, { value: 'week', label: `7 ngày (${items.length})` }]} />
    </div>
    <DashboardSchedule key={period} items={period === 'today' ? today : items} todayIds={todayIds} nextId={next?.id}
      teacher pageSize={3} onOpen={onOpen} emptyText={period === 'today' ? 'Hôm nay chưa có lịch dạy' : 'Chưa có lịch dạy trong 7 ngày tới'} />
  </>;
}

function TeacherMaterials({ items, onOpen }: { items: DashboardMaterial[]; onOpen: (path: string) => void }) {
  const [downloading, setDownloading] = useState<number>();
  const busy = useRef(false), mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const download = async (item: DashboardMaterial) => {
    if (busy.current) return;
    busy.current = true; setDownloading(item.id);
    try { await downloadMaterial(item.id, item.fileName); }
    catch (error) { if (mounted.current) message.error(error instanceof Error ? error.message : 'Không tải được tài liệu.'); }
    finally { busy.current = false; if (mounted.current) setDownloading(undefined); }
  };
  return <List className="crm-dashboard-materials" rowKey="id" dataSource={items}
    locale={{ emptyText: 'Chưa có tài liệu trong các lớp và buổi bạn phụ trách' }}
    pagination={items.length > 3 ? paginationProps('tài liệu gần đây', { pageSize: 3, showSizeChanger: false }) : false}
    renderItem={item => <List.Item><article className="crm-teacher-file">
      <div className="crm-material-title" title={item.title}><FileTextOutlined /><strong>{item.title}</strong></div>
      <div className="crm-file-class" title={item.className}>{item.className || `Lớp #${item.classId}`}</div>
      <div className="crm-material-meta">{item.schedule
        ? `Buổi ${dayjs(item.schedule.date).format('DD/MM')} · ${formatTime(item.schedule.start_time || undefined)}` : 'Chung cả lớp'}</div>
      <div className="crm-file-details" title={item.fileName}><span>{item.fileName?.split('.').pop()?.toUpperCase() || 'Tài liệu'}
        {item.fileSize != null && ` · ${materialFileSize(item.fileSize)}`}</span><span>Tải lên {formatDate(item.date)}</span></div>
      <div className="crm-file-actions"><Button size="small" icon={<DownloadOutlined />} loading={downloading === item.id}
        disabled={!item.fileName || downloading !== undefined && downloading !== item.id} onClick={() => download(item)}>Tải về</Button>
        <Button type="link" size="small" onClick={() => onOpen(item.action || `/lms/classes/${item.classId}?tab=materials`)}>Mở tài liệu</Button>
      </div>
    </article>
    </List.Item>} />;
}

export function DashboardPage() {
  const { user, token } = useAuth();
  const role = user?.role || 'admin';
  const scope = JSON.stringify([user?.id, role, token]);
  const { openDetail } = useDetailNavigation();
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [overviewOwner, setOverviewOwner] = useState('');
  const [funnelData, setFunnelData] = useState<LeadFunnelSummary | null>(null);
  const [funnelError, setFunnelError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const controller = new AbortController();
    setLoading(true);
    setFunnelData(null);
    setFunnelError(null);

    dashboardService.getOverview(controller.signal, token || undefined)
      .then((data) => {
        if (!mounted) return;
        setOverview(data);
        setOverviewOwner(scope);
        setError(null);
      })
      .catch((err) => {
        if (!mounted) return;
        setOverview(null); setOverviewOwner(scope);
        setError(err.message || 'Không tải được dữ liệu dashboard.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    // Tải thông số phễu chuyển đổi cho Admin & Sale
    if (role === 'admin' || role === 'sale') {
      leadService.getFunnel()
        .then((res) => {
          if (!mounted) return;
          if (res?.data) setFunnelData(res.data);
          else setFunnelError('Không tải được dữ liệu Lead');
        })
        .catch(() => { if (mounted) setFunnelError('Không tải được dữ liệu Lead'); });
    }

    return () => {
      mounted = false;
      controller.abort();
    };
  }, [scope, revision]);

  const data = useMemo(() => overviewOwner === scope && overview ? overview : emptyOverview(role), [overview, role, overviewOwner, scope]);
  const metricsLoading = loading || overviewOwner !== scope;
  if (role === 'student') {
    return <StudentDashboard key={scope} name={user?.name} overview={data} loading={metricsLoading} error={error}
      revision={revision} onReload={() => setRevision(value => value + 1)} />;
  }
  const kpis = data.kpis || {};
  const lists = data.lists || {};
  const summaryAlerts = (data.alerts || []).filter(item => !['debts', 'stale-leads'].includes(item.id));
  const overviewReady = !metricsLoading && !error;
  const teacherSessions = Array.from(new Map(
    [...(lists.todayClasses || []), ...(lists.upcomingSessions || [])].map((item: any) => [item.id, item] as const)
  ).values()).sort((a, b) => String(a.date).localeCompare(String(b.date)) || formatTime(a.startTime).localeCompare(formatTime(b.startTime)));
  const attendanceNote = <AttendanceSummaryLine summary={data.attendance} scope={role === 'teacher'
    ? 'Các buổi bạn phụ trách · Toàn bộ lịch sử' : 'Tất cả lớp, gồm lớp đã nghỉ · Toàn bộ lịch sử'} />;

  return (
    <div className={`crm-page crm-dashboard${role === 'teacher' ? ' crm-teacher-dashboard' : ''}`}>
      <PageHeader title={dashboardTitles[role]}
        description={`${user?.name || 'Tài khoản'} · ${new Intl.DateTimeFormat('vi-VN', {
          timeZone: 'Asia/Ho_Chi_Minh', weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric',
        }).format(new Date())}`}
        actions={<Space>
          {role === 'teacher' && <Button type="primary" icon={<CalendarOutlined />} onClick={() => openDetail('/lms/myschedule')}>Lịch dạy</Button>}
          <Button icon={<ReloadOutlined />} onClick={() => setRevision(value => value + 1)}>Tải lại</Button>
        </Space>} />
      {metricsLoading && role === 'admin' && <div className="flex min-h-[160px] items-center justify-center"><Spin size="large" /></div>}
      {error && (
        <Alert
          type="warning"
          showIcon
          message="Chưa tải được dữ liệu dashboard"
          description="Không tải được số liệu tổng quan. Danh sách công việc vẫn tải độc lập; bạn có thể bấm Tải lại để thử lại."
        />
      )}

      {!metricsLoading && !error && data.role === 'admin' && (
          <Row className="crm-summary-grid crm-dashboard-kpis" gutter={[16, 16]}>
            <KpiCard title="Lead mới trong tháng" value={kpis.newLeads || 0} prefix={<UserAddOutlined />} to={data.links?.newLeads} caption="Theo ngày tạo Lead" note="Theo ngày tạo, bao gồm mọi trạng thái" />
            <KpiCard title="Tỷ lệ đăng ký" value={kpis.conversionRate || 0} prefix={<RiseOutlined />} suffix="%" to={data.links?.conversionRate} caption="Đã đăng ký / tổng Lead" note="Đã đăng ký / tổng Lead" />
            <KpiCard title="Học viên đang học" value={kpis.activeStudents || 0} prefix={<TeamOutlined />} caption="Hồ sơ đang hoạt động" />
            <KpiCard title="Doanh thu tháng" value={kpis.monthRevenue || 0} prefix={<DollarOutlined />} currency caption="Theo giao dịch thanh toán" />
          </Row>
      )}

      {role === 'admin' && (
        <>
          <Row className="crm-dashboard-row" gutter={[16, 16]}>
            <Col xs={24} lg={15}>
              <DashboardCard title="Doanh thu 6 tháng gần nhất">
                {metricsLoading ? <div className="flex h-[225px] items-center justify-center"><Spin /></div>
                  : error ? <Alert type="warning" showIcon message="Chưa tải được số liệu doanh thu" />
                    : <RevenueChart months={data.charts?.revenueLast6Months} />}
              </DashboardCard>
            </Col>
            <Col xs={24} lg={9}>
              <DashboardWorkCard key={scope} revision={revision} alerts={summaryAlerts} overviewError={!!error} heading="Việc cần xử lý" />
            </Col>
          </Row>

          {overviewReady && <Row className="crm-dashboard-row" gutter={[16, 16]}>
            <Col xs={24} lg={12}>
              <DashboardCard title="Phân bố trạng thái Lead" extra={<Link to="/crm/leads?tab=funnel">Xem báo cáo</Link>}>
                <LeadStatusSummary data={funnelData} error={funnelError} />
              </DashboardCard>
            </Col>
            <Col xs={24} lg={12}>
              <DashboardCard title="Nguồn Lead">
                <LeadSourcesChart sources={data.charts?.leadSources} />
              </DashboardCard>
            </Col>
          </Row>}
          {!metricsLoading && !error && <Row gutter={[16, 16]}>
            <Col xs={24}>
              <DashboardCard title="Hoạt động gần đây">
                {data.activities?.length ? (
                  <Timeline items={data.activities.map((item) => ({ children: <div><strong>{item.actor}</strong> {item.text} - {formatTime(item.time)}
                    {item.action && <Button type="link" size="small" onClick={() => openDetail(item.action!)}>Xem Lead</Button>}</div> }))} />
                ) : (
                  <EmptyState text="Chưa có hoạt động gần đây" />
                )}
              </DashboardCard>
            </Col>
          </Row>}
        </>
      )}

      {!metricsLoading && !error && data.role === 'sale' && (
          <Row className="crm-summary-grid crm-dashboard-kpis" gutter={[16, 16]}>
            <KpiCard title="Lead của tôi" value={kpis.myLeads || 0} prefix={<UserAddOutlined />} to={data.links?.myLeads} caption="Lead đang được phân công" />
            <KpiCard title="Cần chăm sóc" value={kpis.needsCare || 0} prefix={<PhoneOutlined />} to={data.links?.needsCare}
              caption="Chưa liên hệ hoặc quá 3 ngày" note="Chưa liên hệ hoặc đã quá 3 ngày" attention={(kpis.needsCare || 0) > 0} />
            <KpiCard title="Tỷ lệ đăng ký" value={kpis.conversionRate || 0} prefix={<RiseOutlined />} suffix="%" to={data.links?.conversionRate} caption="Trong Lead đang phụ trách" note="Đã đăng ký / tổng Lead của tôi" />
            <KpiCard title="Công nợ cần thu" value={kpis.debtToCollect || 0} prefix={<DollarOutlined />} currency
              to={data.links?.debtToCollect} caption="Trong phạm vi phụ trách" note="Học viên từ Lead đang phụ trách" />
          </Row>
      )}

      {!metricsLoading && !error && data.role === 'teacher' && (
          <Row className="crm-summary-grid crm-dashboard-kpis crm-teacher-kpis" gutter={[16, 16]}>
            <KpiCard title="Lớp phụ trách" value={kpis.activeClasses || 0} prefix={<BookOutlined />} to="/lms/classes" caption="Đang học và sắp mở" note="Lớp đang học và sắp mở do bạn phụ trách" />
            <KpiCard title="Học viên phụ trách" value={kpis.students || 0} prefix={<TeamOutlined />} to="/lms/students" caption="Trong các lớp phụ trách" />
            <KpiCard title="Buổi dạy / 7 ngày" value={kpis.sessionsThisWeek || 0} prefix={<CalendarOutlined />} caption="Từ hôm nay" note="Từ hôm nay, không gồm buổi nghỉ/hủy" />
            <KpiCard title="Tỷ lệ tham gia" value={kpis.attendanceRate ?? null} prefix={<CheckCircleOutlined />} suffix="%" caption="Các buổi đã kết thúc" note={attendanceNote} />
          </Row>
      )}

      {role !== 'admin' && <Row gutter={[16, 16]}>
        <Col xs={24} lg={role === 'teacher' ? 15 : 16} className="crm-dashboard-stack">
          {metricsLoading && <Card><div className="flex min-h-[160px] items-center justify-center"><Spin /></div></Card>}
          {error && <DashboardCard title="Tổng quan"><EmptyState text="Chưa tải được nội dung tổng quan" /></DashboardCard>}
          {overviewReady && role === 'sale' && <>
            <DashboardCard title="Phân bố trạng thái Lead" extra={<Link to="/crm/leads?tab=funnel">Xem báo cáo</Link>}>
              <LeadStatusSummary data={funnelData} error={funnelError} />
            </DashboardCard>
            <DashboardCard title="Hoạt động gần đây">
              {data.activities?.length ? <Timeline items={data.activities.map(item => ({ children: <div>
                <strong>{item.actor}</strong> {item.text} · {formatTime(item.time)}
                {item.action && <Button type="link" size="small" onClick={() => openDetail(item.action!)}>Xem Lead</Button>}
              </div> }))} /> : <EmptyState text="Chưa có hoạt động gần đây" />}
            </DashboardCard>
          </>}
          {overviewReady && role === 'teacher' && <>
            <DashboardCard title="Lịch dạy" extra={<Link to="/lms/myschedule">Xem toàn bộ lịch</Link>}>
              <TeacherSchedule items={teacherSessions} todayIds={(lists.todayClasses || []).map((item: any) => item.id)}
                onOpen={id => openDetail(`/lms/sessions/${id}`)} />
            </DashboardCard>
          </>}
        </Col>
        <Col xs={24} lg={role === 'teacher' ? 9 : 8} className="crm-dashboard-stack">
          <DashboardWorkCard key={scope} revision={revision} alerts={summaryAlerts}
            heading={role === 'sale' ? 'Việc cần theo dõi' : 'Việc cần xử lý'}
            onReload={role === 'teacher' ? () => setRevision(value => value + 1) : undefined}
            extraGroup={overviewReady && role === 'teacher' ? { title: 'Học viên cần hỗ trợ', count: kpis.supportCases || 0, content: <>
              <List className="crm-dashboard-list" dataSource={lists.attentionStudents || []} rowKey="id"
              locale={{ emptyText: 'Chưa có học viên cần hỗ trợ' }}
              pagination={(lists.attentionStudents || []).length > 3 ? paginationProps('học viên theo lớp', { pageSize: 3, showSizeChanger: false }) : false}
              renderItem={(item: any) => <List.Item actions={[<Button key="support" type="link" size="small" onClick={() => openDetail(item.action)}>Xem hồ sơ</Button>]}>
                <div className="min-w-0"><div className="crm-dashboard-item-title"><strong>{item.name}</strong><SupportPriority data={item.risk} /></div>
                  <div className="crm-dashboard-meta">{item.className}</div></div>
              </List.Item>} />
              <Link className="mt-4 inline-block" to={data.links?.dropoutAttention || '/ai/predictions?risk_level=attention'}>Xem tất cả trường hợp cần hỗ trợ</Link>
            </> } : undefined} />
          {overviewReady && role === 'teacher' && <DashboardCard title="Chuyên cần các lớp phụ trách">
            {data.attendance?.marked ? <AttendanceChart summary={data.attendance} />
              : <EmptyState text="Chưa có dữ liệu điểm danh" />}
          </DashboardCard>}
        </Col>
      </Row>}
      {overviewReady && role === 'teacher' && <DashboardCard title="Tài liệu gần đây" extra={<Link to="/lms/classes">Lớp phụ trách</Link>}>
        <TeacherMaterials key={scope} items={lists.materials || []} onOpen={openDetail} />
      </DashboardCard>}
    </div>
  );
}
