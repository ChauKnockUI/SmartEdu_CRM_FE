import { Button, Space } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { getLeadGuidance } from '../leadGuidance';
import { LeadCareSummary } from './LeadCareSummary';
import { isIntakeModel, scoreFieldLabels } from '../leadScore';

export function LeadConsultationPanel({ lead, activities, onScore, loading }: {
  lead: any; activities: any[]; onScore: () => void; loading: boolean;
}) {
  const guidance = getLeadGuidance(lead, activities);
  const basis = lead.aiAssessment?.assessment_basis;
  const fields = lead.aiAssessment?.active_features || [];
  const currentScore = lead.aiAssessment?.model_status === 'scored' ? lead.aiScore : null;
  const description = isIntakeModel(lead.aiAssessment?.model_version)
    ? 'Điểm xếp ưu tiên theo ' + fields.map((field: string) => scoreFieldLabels[field]).filter(Boolean).join(', ') + '. Phản hồi tư vấn được dùng để chọn bước chăm sóc.'
    : basis === 'profile_only' ? 'Nguồn, nghề nghiệp và mục tiêu học.'
    : basis === 'response_pending' ? 'Hồ sơ ban đầu; chưa có kết quả liên hệ để bổ sung.'
    : basis === 'profile_and_response' ? 'Hồ sơ ban đầu và phản hồi đã ghi nhận.'
    : basis === 'crm_history' ? 'Thông tin lead và lịch sử chăm sóc đã ghi nhận.'
    : 'Cần cập nhật đánh giá để xác định dữ liệu đang dùng.';
  return (
    <details className="crm-lead-advice">
      <summary>Gợi ý chăm sóc <span>· {guidance.title}</span></summary>
      <div className="crm-lead-advice-body">
        <p>{guidance.action}</p>
        {guidance.question && <p><strong>Gợi ý trao đổi:</strong> {guidance.question}</p>}
        <p className="text-gray-500">{guidance.reason}</p>
        {!guidance.closed && <div className="crm-lead-advice-score">
          <Space wrap>
            <LeadCareSummary lead={lead} compact />
            <Button type="text" size="small" icon={<ReloadOutlined />} loading={loading} onClick={onScore}>Cập nhật</Button>
          </Space>
          <p>{description}</p>
          {!!currentScore?.positive_factors?.length && <p>Yếu tố kéo điểm lên: {currentScore.positive_factors.join(' · ')}</p>}
          {!!currentScore?.negative_factors?.length && <p>Yếu tố kéo điểm xuống: {currentScore.negative_factors.join(' · ')}</p>}
          {currentScore?.scored_at && <p className="text-xs text-gray-400">Đánh giá lúc {dayjs(currentScore.scored_at).format('DD/MM/YYYY HH:mm')}</p>}
        </div>}
      </div>
    </details>
  );
}
