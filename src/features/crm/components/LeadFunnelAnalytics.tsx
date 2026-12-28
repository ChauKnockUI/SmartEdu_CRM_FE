import { paginationProps } from '../../../shared/utils/pagination';
import { Card, Col, Row, Table } from 'antd';
import { LeadStageChart } from '../../dashboard/DashboardCharts';
import type { LeadSourceOption } from '@/services/api/lead.service';
import { getLeadSourceLabel } from '../leadSources';

interface LeadFunnelAnalyticsProps {
  sourceOptions: LeadSourceOption[];
  data: any;
  loading: boolean;
  userRole?: string;
}

export function LeadFunnelAnalytics({ sourceOptions, data, loading }: LeadFunnelAnalyticsProps) {
  const summary = data?.summary || {};
  const stages = data?.stages || [];
  const sources = data?.sourcePerformance || [];

  return (
    <div className="space-y-4">
      <Row gutter={[16, 16]}>
        <Col xs={24} xl={12}>
          <Card title="Lead theo giai đoạn" loading={loading}>
            <LeadStageChart stages={stages} showNeedsCare />
          </Card>
        </Col>
        <Col xs={24} xl={12}>
          <Card title="Đăng ký theo nguồn" loading={loading} styles={{ body: { padding: '0 16px 16px' } }}>
            <Table size="small" dataSource={sources} rowKey="source" pagination={sources.length > 6 ? paginationProps('nguồn', { pageSize: 6, showSizeChanger: false }) : false} scroll={{ x: 380 }} columns={[
              { title: 'Nguồn', dataIndex: 'source', render: value => getLeadSourceLabel(value, sourceOptions) },
              { title: 'Lead', dataIndex: 'total', align: 'right' },
              { title: 'Đăng ký', dataIndex: 'enrolled', align: 'right' },
              { title: 'Tỷ lệ', dataIndex: 'conversionRate', align: 'right', render: value => value + '%' },
            ]} />
          </Card>
        </Col>
      </Row>
      {data && <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-600">
        Học phí các khóa lead đang quan tâm (chưa thu): <span className="font-semibold text-gray-800">{Number(summary.activePipelineValue || 0).toLocaleString('vi-VN')} đ</span>
      </div>}
    </div>
  );
}
