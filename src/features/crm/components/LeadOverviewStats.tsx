import { Row } from 'antd';
import { SummaryCard } from '../../../shared/components/SummaryCard';

export function LeadOverviewStats({ data, manager = false }: { data: any; loading?: boolean; manager?: boolean }) {
  const summary = data?.summary || {};
  const value = (n: unknown) => data ? Number(n) || 0 : null;
  const rate = summary.totalLeads ? Math.round(summary.enrolledCount / summary.totalLeads * 1000) / 10 : 0;
  return (
    <Row gutter={[16, 16]} className="crm-summary-row">
      <SummaryCard title="Đang chăm sóc" value={value(summary.activePipelineCount)}
        caption={manager ? `${summary.unassignedCount || 0} lead chưa phân công` : 'Chưa đăng ký hoặc kết thúc'} />
      <SummaryCard title="Cần liên hệ" value={value(summary.staleLeadsCount)} tone="warning"
        caption="Chưa liên hệ hoặc quá 3 ngày" />
      <SummaryCard title="Đã đăng ký" value={value(summary.enrolledCount)} caption="Theo giai đoạn đã ghi nhận" />
      <SummaryCard title="Tỷ lệ đăng ký" value={data ? rate : null} suffix="%" caption="Trên tổng lead theo bộ lọc" />
    </Row>
  );
}
