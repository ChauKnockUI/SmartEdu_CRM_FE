import { LeadEnrollmentFields } from './components/LeadEnrollmentFields';
import { paginationProps } from '../../shared/utils/pagination';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Button,
  DatePicker,
  Dropdown,
  Drawer,
  Form,
  Input,
  Modal,
  Segmented,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Tooltip,
  Upload,
  message,
} from 'antd';
import {
  DownloadOutlined,
  EllipsisOutlined,
  FilterOutlined,
  InboxOutlined,
  PlusOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import type { UploadProps } from 'antd';
import { useNavigate, useSearchParams } from 'react-router';
import { PageHeader } from '../../shared/components/PageHeader';
import { useAuth } from '@/shared/contexts/AuthContext';
import { leadService, type LeadSourceOption } from '@/services/api/lead.service';
import { courseService } from '@/services/api/course.service';
import { userService } from '@/services/api/user.service';
import { LeadPipelineBoard } from './components/LeadPipelineBoard';
import { LeadFunnelAnalytics } from './components/LeadFunnelAnalytics';
import { MarkLostModal } from './components/MarkLostModal';
import { LeadEnrollmentModal } from './components/LeadEnrollmentModal';
import { LeadAssignmentModal } from './components/LeadAssignmentModal';
import { useDetailNavigation } from '../../shared/hooks/useDetailNavigation';
import { useSearchInput } from '../../shared/hooks/useSearchInput';
import { clearListCache } from '../../services/api/listCache';
import { getLeadScore } from './leadScore';
import { LeadCareSummary } from './components/LeadCareSummary';
import { getLeadSourceLabel } from './leadSources';
import { LeadNextStep } from './components/LeadNextStep';
import { LeadOverviewStats } from './components/LeadOverviewStats';
import { InitialAvatar } from '../../shared/components/InitialAvatar';
import { leadContactBlockReason, leadConvertBlockReason } from './leadAssignment';
import { readLeadLocation, writeLeadLocation, LEAD_CARE_OPTIONS, type LeadViewMode } from './leadFilters';
import { LEAD_STATUSES, getLeadStatus, LEAD_ACTIONS, LEAD_MESSAGES } from './leadStatus';

const { RangePicker } = DatePicker;
const pageSizeOptions = [10, 25, 50, 100];
// The stage board orders each column by priority, so it needs every lead at once, not a page of the newest.
const PIPELINE_LIMIT = 300;

const occupationOptions = [
  { label: 'Học sinh (cấp 2, cấp 3)', value: 'high_school' },
  { label: 'Sinh viên năm 1-2', value: 'student_y1_y2' },
  { label: 'Sinh viên năm 3-4', value: 'student_y3_y4' },
  { label: 'Người đi làm', value: 'working_professional' },
  { label: 'Chưa đi làm / đang tìm việc', value: 'unemployed' },
  { label: 'Khác', value: 'other' },
];

const studyPurposeOptions = [
  { label: 'Du học', value: 'study_abroad' },
  { label: 'Thi chứng chỉ', value: 'pass_exam' },
  { label: 'Thăng tiến công việc', value: 'career_advancement' },
];

function parseCsvLine(line: string) {
  const result: string[] = [];
  let current = '';
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];
    if (char === '"' && quoted && next === '"') {
      current += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === ',' && !quoted) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current.trim());
  return result;
}

function parseCsv(text: string) {
  const lines = text.split(/\r?\n/).filter((line) => line.trim());
  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]).map((header) => header.trim());
  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    return headers.reduce<Record<string, string>>((row, header, index) => {
      row[header] = values[index] || '';
      return row;
    }, {});
  });
}

export function LeadsListPage() {
  const navigate = useNavigate();
  const { openDetail } = useDetailNavigation();
  const [convertLead, setConvertLead] = useState<any>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const { filters, viewMode } = useMemo(() => readLeadLocation(searchParams), [searchParams]);
  const filterKey = writeLeadLocation(filters, 'pipeline').toString();
  const { user } = useAuth();
  const identity = `${user?.id}:${user?.role}`;
  const latestIdentity = useRef(identity); latestIdentity.current = identity;
  const [dataOwner, setDataOwner] = useState('');
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [importVisible, setImportVisible] = useState(false);
  const [form] = Form.useForm();
  const [leads, setLeads] = useState<any[]>([]);
  const [sourceOptions, setSourceOptions] = useState<LeadSourceOption[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [sales, setSales] = useState<any[]>([]);
  const [assignment, setAssignment] = useState<{ leads: any[]; bulk: boolean; owner: string } | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [overview, setOverview] = useState<any>(null);
  const listRequest = useRef(0);
  const refreshTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [importing, setImporting] = useState(false);
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);
  const { searchDraft, setSearchDraft, submitSearch } = useSearchInput(filters.search || '', search => handleFilterChange({ search: search || undefined }));
  const [pagination, setPagination] = useState({ current: 1, pageSize: 50, total: 0 });
  const [lostTargetLead, setLostTargetLead] = useState<any | null>(null);
  const panelFilters = (value: typeof filters) => [value.status, value.assigned_to, value.source, value.course_id,
    value.care || value.needs_care, value.dateRange].filter(Boolean).length;
  // The filter panel opens by itself when the URL already carries a filter; the user may still fold it away.
  const [moreFilters, setMoreFilters] = useState(() => panelFilters(filters) > 0);
  const [showLost, setShowLost] = useState(false);
  const latestView = useRef({ filters, pagination });
  latestView.current = { filters, pagination };

  const fetchLeads = async (page = pagination.current, pageSize = pagination.pageSize, nextFilters = filters): Promise<void> => {
    const requestId = ++listRequest.current;
    const board = viewMode === 'pipeline';
    if (board) page = 1;
    try {
      setLoading(true);
      const params = {
        page,
        limit: board ? PIPELINE_LIMIT : pageSize,
        status: nextFilters.status,
        source: nextFilters.source,
        course_id: nextFilters.course_id,
        assigned_to: nextFilters.assigned_to,
        needs_care: nextFilters.needs_care || undefined,
        care: nextFilters.care,
        search: nextFilters.search,
        date_from: nextFilters.dateRange?.[0]?.startOf('day').toISOString(),
        date_to: nextFilters.dateRange?.[1]?.endOf('day').toISOString(),
        sort_by: 'createdAt',
        sort_dir: 'desc',
      };
      const current = () => requestId === listRequest.current && identity === latestIdentity.current;
      // The list shows as soon as it arrives; the summary figures fill in when the report lands.
      const report = leadService.getFunnel(params);
      report.then(result => { if (current()) setOverview(result.data); }, () => { if (current()) setOverview(null); });
      const res = await leadService.getAll(params);
      if (!current()) return;
      const lastPage = Math.max(1, Math.ceil((res.pagination?.total || 0) / pageSize));
      if (!board && page > lastPage) return fetchLeads(lastPage, pageSize, nextFilters);
      setLeads(res.data || []);
      setSelectedIds([]);
      setDataOwner(identity);
      setLoadError('');
      setPagination({
        current: board ? 1 : res.pagination?.page || page,
        pageSize: board ? pageSize : res.pagination?.limit || pageSize,
        total: res.pagination?.total || 0,
      });
    } catch (err: any) {
      if (requestId === listRequest.current && identity === latestIdentity.current) setLoadError(err.message || 'Không tải được danh sách lead');
    } finally {
      if (requestId === listRequest.current && identity === latestIdentity.current) setLoading(false);
    }
  };

  const refreshList = (resetPage = false) => {
    clearListCache();
    const current = latestView.current;
    return fetchLeads(resetPage ? 1 : current.pagination.current, current.pagination.pageSize, current.filters);
  };

  const coursesRequested = useRef(false);
  const fetchCourses = async () => {
    if (coursesRequested.current) return;
    coursesRequested.current = true;
    try {
      const res = await courseService.getAll(1, 200);
      setCourses(res.data || []);
    } catch (err) {
      coursesRequested.current = false;
      console.error(err);
    }
  };

  const fetchSources = async () => {
    try {
      const res = await leadService.getSources();
      setSourceOptions(res.data);
    } catch (err: any) {
      message.error(err.message || 'Không tải được danh mục nguồn lead');
    }
  };

  const fetchSales = async () => {
    if (user?.role !== 'admin') return;
    try {
      const res = await userService.getSales();
      setSales(res.data || []);
    } catch (err) {
      console.error(err);
      message.error('Không tải được danh sách sale');
    }
  };

  const handleViewModeChange = (mode: LeadViewMode) => {
    setSearchParams(writeLeadLocation(filters, mode), { replace: true });
  };

  useEffect(() => {
    fetchSources();
    fetchSales();
    return () => {
      listRequest.current++;
      refreshTimers.current.forEach(clearTimeout);
      refreshTimers.current = [];
    };
  }, [user?.role]);

  // Tab changes retain pagination; only actual filters or the current user reload page 1.
  useEffect(() => {
    setSelectedIds([]);
    fetchLeads(1, pagination.pageSize, filters);
  }, [filterKey, user?.id, user?.role]);

  // The board loads every lead and the table loads one page, so moving between them reloads the list.
  const previousViewMode = useRef(viewMode);
  useEffect(() => {
    const previous = previousViewMode.current;
    previousViewMode.current = viewMode;
    if (previous === viewMode || (previous !== 'pipeline' && viewMode !== 'pipeline')) return;
    fetchLeads(1, pagination.pageSize, filters);
  }, [viewMode]);

  const courseOptions = courses.map((course) => ({
    label: course.name,
    value: course.id,
  }));

  const handleFilterChange = (patch: any) => {
    const next = { ...filters, ...patch };
    if (patch.care === 'unassigned') next.assigned_to = undefined;
    if (patch.assigned_to !== undefined && next.care === 'unassigned') next.care = undefined;
    setSearchParams(writeLeadLocation(next, viewMode), { replace: true });
  };

  const handleCreateLead = async (values: any) => {
    if (creating) return;
    try {
      setCreating(true);
      const created = await leadService.create(values);
      message.success(LEAD_MESSAGES.created);
      setDrawerVisible(false);
      form.resetFields();
      refreshList(true);

      if (created?.data?.id) {
        refreshTimers.current.push(setTimeout(() => refreshList(), 2500));
      }
    } catch (err: any) {
      if (err.status === 409 && err.duplicateFields?.length) {
        form.setFields(err.duplicateFields.map((name: string) => ({
          name, errors: [name === 'phone' ? 'Số điện thoại đã tồn tại trong danh sách lead' : 'Email đã tồn tại trong danh sách lead'],
        })));
        message.warning(err.message);
      } else message.error(err.message || LEAD_MESSAGES.createFailed);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: 'Xóa lead?',
      content: 'Lead và lịch sử tương tác liên quan sẽ bị xóa.',
      okText: 'Xóa',
      okType: 'danger',
      cancelText: 'Hủy',
      onOk: async () => {
        try {
          await leadService.remove(id);
          message.success(LEAD_MESSAGES.deleted);
          refreshList();
        } catch (err: any) {
          message.error(err.message || LEAD_MESSAGES.deleteFailed);
          throw err;
        }
      },
    });
  };

  const handleConvert = (lead: any) => {
    const reason = leadConvertBlockReason(lead);
    if (reason) { message.warning(reason); return; }
    setConvertLead(lead);
  };

  const openAssignModal = (lead: any) => {
    setAssignment({ leads: [lead], bulk: false, owner: identity });
  };

  const handleCsvFile: UploadProps['beforeUpload'] = async (file) => {
    try {
      setImporting(true);
      setImportErrors([]);
      const text = await file.text();
      const rows = parseCsv(text);
      if (!rows.length) {
        message.warning('File CSV không có dữ liệu hợp lệ');
        return Upload.LIST_IGNORE;
      }

      let success = 0;
      let failed = 0;
      const errors: string[] = [];
      for (const [index, row] of rows.entries()) {
        try {
          await leadService.create({
            full_name: row.full_name || row.name || row['họ tên'] || row['ho ten'],
            phone: row.phone || row.sdt || row['số điện thoại'] || row['so dien thoai'],
            email: row.email,
            source: row.source || row.lead_source || 'other',
            occupation: row.occupation,
            study_purpose: row.study_purpose,
            preferred_start: row.preferred_start || undefined,
            self_reported_channel: row.self_reported_channel || undefined,
            course_id: row.course_id ? Number(row.course_id) : undefined,
          });
          success += 1;
        } catch (err: any) {
          failed += 1;
          errors.push(`Dòng dữ liệu ${index + 1}: ${err.message || 'Không tạo được lead'}`);
        }
      }

      setImportErrors(errors);
      if (failed) message.warning(`Import xong: ${success} lead thành công, ${failed} dòng bị chặn hoặc lỗi`);
      else {
        message.success(`Import xong: ${success} lead thành công`);
        setImportVisible(false);
      }
      refreshList(true);
      refreshTimers.current.push(setTimeout(() => refreshList(), 3000));
    } catch (err: any) {
      message.error(err.message || 'Không đọc được file CSV');
    } finally {
      setImporting(false);
    }

    return Upload.LIST_IGNORE;
  };

  const downloadTemplate = () => {
    const template = [
      'full_name,phone,email,source,occupation,study_purpose,course_id,preferred_start,self_reported_channel',
      'Nguyen Van A,0901234567,a@example.com,google_ads,student_y3_y4,study_abroad,1,immediate,word of mouth',
    ].join('\n');
    const blob = new Blob([template], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'lead-import-template.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const columns: ColumnsType<any> = useMemo(() => [
    {
      title: 'Lead',
      dataIndex: 'full_name',
      width: 190,
      render: (name: string, record: any) => (
        <div className="crm-person">
          <InitialAvatar name={name} />
          <div className="crm-person-text">
            <button type="button" className="crm-person-name" onClick={() => navigate(`/crm/leads/${record.id}`)}>{name}</button>
            <span>{record.phone || 'Chưa có số điện thoại'}</span>
          </div>
        </div>
      ),
    },
    { title: 'Khóa học', width: 100, render: (_, record) => record.course?.name || <span className="text-gray-400">Chưa chọn</span> },
    {
      title: 'Nguồn',
      width: 100,
      dataIndex: 'lead_source',
      render: (value) => getLeadSourceLabel(value, sourceOptions),
    },
    {
      title: 'Trạng thái',
      width: 122,
      dataIndex: 'status',
      render: (status: string) => <Tag color={getLeadStatus(status)?.color || 'default'}>{getLeadStatus(status)?.label || status}</Tag>,
    },
    {
      title: 'Điểm',
      width: 106,
      sorter: (a, b) => (getLeadScore(a) ?? -1) - (getLeadScore(b) ?? -1),
      render: (_, record) => {
        return <LeadCareSummary lead={record} compact />;
      },
    },
    { title: 'Việc tiếp theo', width: 204, render: (_, record) => <LeadNextStep lead={record} /> },
    { title: 'Phụ trách', width: 130, render: (_, record) => record.assignedUser
      ? <span className="crm-person is-compact"><InitialAvatar name={record.assignedUser.full_name} size="sm" /><span>{record.assignedUser.full_name}</span></span>
      : <span className="text-gray-400">Chưa phân công</span> },
    {
      title: '',
      key: 'actions',
      width: 48,
      render: (_, record) => (
          <Dropdown menu={{ items: [
            { key: 'detail', label: 'Chi tiết', onClick: () => navigate(`/crm/leads/${record.id}`) },
            ...(!['enrolled', 'lost'].includes(record.status) ? [{ key: 'contact', label: <Tooltip title={leadContactBlockReason(record)}><span>{LEAD_ACTIONS.contact}</span></Tooltip>,
              disabled: !!leadContactBlockReason(record), onClick: () => navigate(`/crm/leads/${record.id}?contact=1`) }] : []),
            ...(record.student?.id ? [{ key: 'student', label: 'Xem hồ sơ học viên', onClick: () => openDetail(`/lms/students/${record.student.id}?tab=classes`) }] : []),
            ...(user?.role === 'admin' ? [{ key: 'assign', label: LEAD_ACTIONS.assign, onClick: () => openAssignModal(record) }] : []),
            { key: 'convert', label: <Tooltip title={leadConvertBlockReason(record)}><span>{LEAD_ACTIONS.convert}</span></Tooltip>,
              disabled: !!leadConvertBlockReason(record), onClick: () => handleConvert(record) },
            ...(!['enrolled', 'lost'].includes(record.status) ? [{ key: 'lost', label: LEAD_ACTIONS.lost, onClick: () => setLostTargetLead(record) }] : []),
            ...(user?.role === 'admin' ? [{ key: 'delete', label: 'Xóa lead', danger: true, onClick: () => handleDelete(record.id) }] : []),
          ] }} trigger={['click']}><Button aria-label={`Thao tác với ${record.full_name}`} type="text" icon={<EllipsisOutlined />} /></Dropdown>
      ),
    },
  ], [navigate, user?.role, pagination.current, sourceOptions]);

  const tableData = dataOwner === identity ? leads : [];
  const visibleOverview = dataOwner === identity ? overview : null;
  const filterCount = panelFilters(filters);
  const filtersOpen = moreFilters;
  // Courses only feed the filter panel and the create form, so they load when one of those opens.
  useEffect(() => { if (filtersOpen || drawerVisible) fetchCourses(); }, [filtersOpen, drawerVisible]);
  useEffect(() => { if (filterCount > 0) setMoreFilters(true); }, [filterCount > 0]);
  const clearFilters = () => { setSearchDraft(''); setMoreFilters(false); setSearchParams(writeLeadLocation({}, viewMode), { replace: true }); };
  const workspaceBar = <div className="crm-workspace-bar">
    <Segmented className="crm-view-switch" value={viewMode} onChange={value => handleViewModeChange(value as LeadViewMode)}
      options={[{ value: 'pipeline', label: 'Bảng theo giai đoạn' }, { value: 'table', label: 'Danh sách' }, { value: 'funnel', label: 'Báo cáo chuyển đổi' }]} />
    <div className="crm-workspace-tools">
      {viewMode === 'pipeline' && <label className="crm-switch-label">
        <Switch size="small" checked={showLost || filters.status === 'lost'} disabled={filters.status === 'lost'} onChange={setShowLost} />
        Hiện lead thất bại
      </label>}
      <Input.Search aria-label="Tìm lead" placeholder="Tên, số điện thoại, email" allowClear className="crm-workspace-search" value={searchDraft} onChange={event => setSearchDraft(event.target.value)} onSearch={submitSearch} />
      <Button icon={<FilterOutlined />} aria-expanded={filtersOpen} className={filtersOpen || filterCount ? 'crm-filter-toggle is-active' : 'crm-filter-toggle'}
        onClick={() => setMoreFilters(value => !value)}>
        Bộ lọc{filterCount ? ` (${filterCount})` : ''}
      </Button>
    </div>
  </div>;
  const filterPanel = filtersOpen && <div className="crm-workspace-filters">
    <Select aria-label="Lọc giai đoạn" placeholder="Tất cả giai đoạn" allowClear className="crm-filter-status" value={filters.status} options={LEAD_STATUSES.map(({ value, label }) => ({ value, label }))} onChange={status => handleFilterChange({ status })} />
    {user?.role === 'admin' && <Select aria-label="Lọc sale phụ trách" placeholder="Tất cả sale" allowClear className="crm-filter-select" value={filters.assigned_to} options={[{ label: 'Chưa phân công', value: 'unassigned' }, ...sales.map(sale => ({ label: sale.full_name, value: sale.id }))]} onChange={assigned_to => handleFilterChange({ assigned_to })} />}
    <Select aria-label="Lọc nguồn lead" placeholder="Tất cả nguồn" allowClear className="crm-filter-status" value={filters.source} options={sourceOptions} onChange={source => handleFilterChange({ source })} />
    <Select aria-label="Lọc khóa học" placeholder="Tất cả khóa học" allowClear className="crm-filter-select" value={filters.course_id} options={courseOptions} onChange={course_id => handleFilterChange({ course_id })} />
    <Select aria-label="Lọc nhóm chăm sóc" placeholder="Tất cả nhóm chăm sóc" allowClear className="crm-filter-select"
      value={filters.care || (filters.needs_care ? 'needs_care' : undefined)}
      options={LEAD_CARE_OPTIONS.filter(item => user?.role === 'admin' || item.value !== 'unassigned')}
      onChange={care => handleFilterChange({ care: care === 'needs_care' ? undefined : care, needs_care: care === 'needs_care' })} />
    <RangePicker aria-label="Lọc ngày tạo" placeholder={['Tạo từ ngày', 'Đến ngày']} value={filters.dateRange} onChange={dateRange => handleFilterChange({ dateRange })} />
    {Object.values(filters).some(Boolean) && <Button type="link" onClick={clearFilters}>Xóa bộ lọc</Button>}
  </div>;

  return (
    <div className="crm-page">
      <PageHeader
        title="Lead"
        actions={
          <Space wrap>
            <Button icon={<ReloadOutlined />} loading={loading} onClick={() => refreshList()}>Tải lại</Button>
            <Button icon={<InboxOutlined />} onClick={() => setImportVisible(true)}>Import CSV</Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setDrawerVisible(true)}>Thêm lead</Button>
          </Space>
        }
      />

      {loadError && <Alert type="error" showIcon message={loadError} description="Chưa tải được dữ liệu mới. Dữ liệu đang hiển thị thuộc lần tải thành công trước đó."
        action={<Button size="small" onClick={() => refreshList()}>Thử lại</Button>} />}
      <LeadOverviewStats data={visibleOverview} loading={loading} manager={user?.role === 'admin'} />

      <section className="crm-workspace" aria-label="Danh sách lead">
        {workspaceBar}
        {filterPanel}
        {viewMode === 'table' && user?.role === 'admin' && selectedIds.length > 0 && <div className="crm-workspace-selection" role="status">
          <span>Đã chọn {selectedIds.length} Lead</span>
          <Button type="primary" size="small" disabled={loading || !!loadError} onClick={() => setAssignment({
            leads: tableData.filter(lead => selectedIds.includes(lead.id)), bulk: true, owner: identity,
          })}>Phân công đã chọn</Button>
          <Button type="text" size="small" onClick={() => setSelectedIds([])}>Bỏ chọn</Button>
        </div>}
        {viewMode === 'pipeline' && <>
          <LeadPipelineBoard
            leads={tableData}
            sourceOptions={sourceOptions}
            loading={loading}
            onRefresh={() => refreshList()}
            onConvert={handleConvert}
            includeLost={filters.status === 'lost'}
            showLost={showLost}
            onShowLostChange={setShowLost}
          />
          {dataOwner === identity && pagination.total > PIPELINE_LIMIT && <div className="crm-workspace-foot">
            <p className="crm-board-limit">Bảng đang hiển thị {PIPELINE_LIMIT} lead mới nhất trên tổng {pagination.total}. Dùng bộ lọc để thu hẹp danh sách.</p>
          </div>}
        </>}
        {viewMode === 'table' && <div className="crm-workspace-body">
          <Table
            columns={columns}
            dataSource={tableData}
            rowKey="id"
            loading={loading}
            rowSelection={user?.role === 'admin' ? {
              selectedRowKeys: selectedIds,
              onChange: keys => {
                if (keys.length > 50) message.info('Mỗi lượt chọn tối đa 50 Lead.');
                setSelectedIds(keys.slice(0, 50).map(Number));
              },
              getCheckboxProps: lead => ({ disabled: loading || !!loadError || ['enrolled', 'lost'].includes(lead.status) }),
            } : undefined}
            className="crm-lead-table" scroll={{ x: 1040 }}
            pagination={paginationProps('lead', {
              current: pagination.current,
              pageSize: pagination.pageSize,
              total: dataOwner === identity ? pagination.total : 0,
              pageSizeOptions,
              onChange: (page, pageSize) => fetchLeads(page, pageSize),
            })}
          />
        </div>}
        {viewMode === 'funnel' && <div className="crm-workspace-body">
          <LeadFunnelAnalytics
            sourceOptions={sourceOptions}
            data={visibleOverview}
            loading={loading}
            userRole={user?.role}
          />
        </div>}
      </section>

      <Drawer title="Tạo lead mới" width={540} onClose={() => setDrawerVisible(false)} open={drawerVisible}>
        <Form form={form} layout="vertical" onFinish={handleCreateLead}>
          <Form.Item name="full_name" label="Họ tên" rules={[{ required: true, message: 'Nhập họ tên' }]}>
            <Input placeholder="Nguyễn Văn A" />
          </Form.Item>
          <Form.Item name="phone" label="Số điện thoại" rules={[{ required: true, message: 'Nhập số điện thoại' },
            { pattern: /^[0-9]{10}$/, transform: value => value?.trim(), message: 'Số điện thoại phải có đúng 10 chữ số' }]}>
            <Input placeholder="0901234567" inputMode="numeric" />
          </Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true, whitespace: true, message: 'Nhập email' },
            { type: 'email', transform: value => value?.trim(), message: 'Email không hợp lệ' }, { max: 255, message: 'Email tối đa 255 ký tự' }]}>
            <Input placeholder="email@gmail.com" />
          </Form.Item>
          <Form.Item name="source" label="Nguồn lead" rules={[{ required: true, message: 'Chọn nguồn lead' }]}>
            <Select options={sourceOptions.filter(source => !source.legacy)} placeholder="Chọn nguồn" />
          </Form.Item>
          <Form.Item name="occupation" label="Nghề nghiệp" rules={[{ required: true, message: 'Chọn nghề nghiệp' }]}>
            <Select options={occupationOptions} placeholder="Chọn nghề nghiệp" />
          </Form.Item>
          <Form.Item name="study_purpose" label="Mục tiêu học" rules={[{ required: true, message: 'Chọn mục tiêu học' }]}>
            <Select options={studyPurposeOptions} placeholder="Chọn mục tiêu" />
          </Form.Item>
          <LeadEnrollmentFields />
          <Form.Item name="course_id" label="Khóa quan tâm" rules={[{ required: true, message: 'Chọn khóa quan tâm' }]}>
            <Select options={courseOptions} placeholder="Chọn khóa học" showSearch optionFilterProp="label" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={creating}>Tạo lead</Button>
              <Button onClick={() => setDrawerVisible(false)}>Hủy</Button>
            </Space>
          </Form.Item>
        </Form>
      </Drawer>

      {assignment?.owner === identity && user?.role === 'admin' && <LeadAssignmentModal
        leads={assignment.leads} sales={sales} bulk={assignment.bulk} onClose={() => setAssignment(null)}
        onAssigned={() => { if (identity === latestIdentity.current) refreshList(); }} />}

      <Drawer title="Import leads từ CSV" width={560} onClose={() => setImportVisible(false)} open={importVisible}>
        <Alert
          type="info"
          showIcon
          className="mb-4"
          message="CSV cần các cột: full_name, phone, email, source, occupation, study_purpose, course_id. Hai cột tùy chọn là preferred_start và self_reported_channel."
          description={`Nguồn lead dùng đúng mã lưu trong DB: ${sourceOptions.filter(source => !source.legacy).map(source => source.value).join(', ')}. occupation: ${occupationOptions.map(option => option.value).join(', ')}. study_purpose: ${studyPurposeOptions.map(option => option.value).join(', ')}.`}
        />
        <Space className="mb-4">
          <Button icon={<DownloadOutlined />} onClick={downloadTemplate}>Tải file mẫu</Button>
        </Space>
        <Upload.Dragger accept=".csv,text/csv" beforeUpload={handleCsvFile} showUploadList={false} disabled={importing}>
          <p className="ant-upload-drag-icon"><InboxOutlined /></p>
          <p className="ant-upload-text">Kéo thả hoặc bấm để chọn file CSV</p>
          <p className="ant-upload-hint">Email bắt buộc và phân biệt hoa/thường. Số điện thoại phải có đúng 10 chữ số. Dòng trùng điện thoại hoặc email sẽ bị chặn.</p>
        </Upload.Dragger>
        {importErrors.length > 0 && <Alert type="warning" showIcon className="mt-4"
          message={`${importErrors.length} dòng bị chặn hoặc lỗi`}
          description={<div className="max-h-60 overflow-y-auto space-y-1">{importErrors.map((error, index) => <div key={index}>{error}</div>)}</div>} />}
      </Drawer>

      <LeadEnrollmentModal open={!!convertLead} lead={convertLead} onCancel={() => setConvertLead(null)}
        onSuccess={studentId => { setConvertLead(null); openDetail(`/lms/students/${studentId}?tab=classes`); }} />
      <MarkLostModal
        open={!!lostTargetLead}
        lead={lostTargetLead}
        onCancel={() => setLostTargetLead(null)}
        onSuccess={() => {
          setLostTargetLead(null);
          refreshList();
        }}
      />
    </div>
  );
}
