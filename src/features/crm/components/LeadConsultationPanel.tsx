import { Button, Tag, Tooltip } from 'antd';
import { ArrowDownOutlined, ArrowUpOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { getLeadGuidance } from '../leadGuidance';
import { getLeadAssessmentLabel, getLeadScore, getScoreTagColor } from '../leadScore';
import { getLeadFeatureLabels, translateLeadFactor } from '../leadFactors';

function FactorList({ title, items, tone }: { title: string; items?: string[]; tone: 'up' | 'down' }) {
  const factors = (items || []).slice(0, 3).map(translateLeadFactor);
  return (
    <div className="crm-lead-factors">
      <div className={`crm-lead-factors-title is-${tone}`}>
        {tone === 'up' ? <ArrowUpOutlined aria-hidden /> : <ArrowDownOutlined aria-hidden />}
        {title}
      </div>
      {factors.length ? (
        <ul>
          {factors.map(({ label, value }) => (
            <li key={`${label}:${value}`}>{label && <span>{label}</span>}{value}</li>
          ))}
        </ul>
      ) : <p className="crm-lead-factors-empty">Không có yếu tố nổi bật</p>}
    </div>
  );
}

export function LeadConsultationPanel({ lead, activities, onScore, loading }: {
  lead: any; activities: any[]; onScore: () => void; loading: boolean;
}) {
  const guidance = getLeadGuidance(lead, activities);
  const assessment = lead.aiAssessment;
  const fresh = assessment?.model_status === 'scored';
  const score = getLeadScore(lead);
  const features = getLeadFeatureLabels(assessment?.active_features);
  const basis = score === null ? 'Lead chưa được chấm điểm. Bấm Đánh giá lại để chấm.'
    : fresh && features.length ? `Điểm dựa trên: ${features.join(', ')}.`
    : assessment?.model_status === 'stale' ? 'Thông tin lead vừa thay đổi; cần đánh giá lại.'
    : assessment?.model_status === 'unavailable' ? 'AI tạm chưa sẵn sàng; đang hiển thị điểm lần trước nếu có.'
    : 'Cần đánh giá lại để biết điểm dựa trên thông tin nào.';
  const scoredAt = lead.aiScore?.scored_at ? dayjs(lead.aiScore.scored_at).format('DD/MM/YYYY HH:mm') : null;
  const stage = fresh ? getLeadAssessmentLabel(lead) : score === null ? '' : 'Điểm lần trước';

  return (
    <details className="crm-lead-advice">
      <summary>Gợi ý chăm sóc <span>· {guidance.title}</span></summary>
      <div className="crm-lead-advice-body">
        <div className="crm-lead-advice-guide">
          <p className="crm-lead-advice-action">{guidance.action}</p>
          {guidance.question && (
            <div className="crm-lead-advice-question">
              <span>Có thể hỏi khách</span>
              <p>“{guidance.question}”</p>
            </div>
          )}
          <p className="crm-lead-advice-note">{guidance.reason}</p>
        </div>

        {!guidance.closed && (
          <section className="crm-lead-advice-score" aria-label="Điểm tham khảo">
            <div className="crm-lead-advice-score-head">
              <div className="crm-lead-advice-score-value">
                <span>Điểm tham khảo</span>
                <Tooltip title={score === null ? 'Lead chưa có điểm; bấm Đánh giá lại.'
                  : fresh ? 'Điểm mô hình tham khảo, chưa phải tỷ lệ đăng ký đã kiểm chứng tại trung tâm.'
                  : 'Điểm lần trước; cần đánh giá lại.'}>
                  <Tag color={getScoreTagColor(score)} className="crm-lead-advice-tag">
                    {score === null ? 'Chưa có điểm' : `${score}%`}
                  </Tag>
                </Tooltip>
                {stage && <em>{stage}</em>}
              </div>
              <Button size="small" icon={<ReloadOutlined />} loading={loading} onClick={onScore}>Đánh giá lại</Button>
            </div>
            <p className="crm-lead-advice-note">{basis}</p>
            {score !== null && (
              <div className="crm-lead-factor-grid">
                <FactorList title="Làm tăng điểm" items={lead.aiScore?.positive_factors} tone="up" />
                <FactorList title="Làm giảm điểm" items={lead.aiScore?.negative_factors} tone="down" />
              </div>
            )}
            {scoredAt && (
              <p className="crm-lead-advice-foot">
                Đánh giá lúc {scoredAt}. Các yếu tố chỉ là tương quan thống kê, không phải lý do khách đăng ký hay chưa đăng ký.
              </p>
            )}
          </section>
        )}
      </div>
    </details>
  );
}
