import React, { useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, CheckCircle2, Flame, Snowflake, Thermometer } from 'lucide-react';

type Tier = 'hot' | 'warm' | 'cold';

interface LeadScenario {
  id: string;
  name: string;
  age: number;
  phone: string;
  course: string;
  source: string;
  target: string;
  engagement: string;
  score: number;
  positiveFactors: Array<{ label: string; impact: string }>;
  negativeFactors: Array<{ label: string; impact: string }>;
  action: string;
}

const SCENARIOS: LeadScenario[] = [
  {
    id: 'lead-1',
    name: 'Nguyễn Mai Anh',
    age: 22,
    phone: '0905 *** 889',
    course: 'IELTS Intensive 6.5+',
    source: 'Facebook (nguồn ghi nhận)',
    target: 'Du học Thạc sĩ Úc',
    engagement: 'Trao đổi tích cực',
    score: 89,
    positiveFactors: [
      { label: 'Mục đích học: du học', impact: 'Tham khảo' },
      { label: 'Tương tác gần nhất: trao đổi tích cực', impact: 'Tham khảo' },
    ],
    negativeFactors: [{ label: 'Hồ sơ mới tạo, cần xác nhận thêm nhu cầu', impact: 'Cần lưu ý' }],
    action: 'Trao đổi để xác nhận mục tiêu học và lịch phù hợp trước khi đề xuất khóa học.',
  },
  {
    id: 'lead-2',
    name: 'Trần Minh Quân',
    age: 20,
    phone: '0934 *** 221',
    course: 'Tiếng Anh Giao Tiếp Phản Xạ',
    source: 'Nhập thủ công',
    target: 'Cải thiện giao tiếp xin việc',
    engagement: 'Bận, hẹn gọi lại',
    score: 58,
    positiveFactors: [
      { label: 'Mục đích học: phục vụ công việc', impact: 'Tham khảo' },
      { label: 'Khóa quan tâm: tiếng Anh giao tiếp', impact: 'Tham khảo' },
    ],
    negativeFactors: [
      { label: 'Tương tác gần nhất: bận, hẹn gọi lại', impact: 'Cần lưu ý' },
      { label: 'Đã thực hiện 3 lần liên hệ', impact: 'Cần lưu ý' },
    ],
    action: 'Xác nhận thời điểm thuận tiện để liên hệ lại và tìm hiểu thêm nhu cầu học.',
  },
  {
    id: 'lead-3',
    name: 'Lê Hoàng Phúc',
    age: 26,
    phone: '0978 *** 654',
    course: 'TOEIC Cấp tốc 650+',
    source: 'Website',
    target: 'Bổ sung chứng chỉ tốt nghiệp',
    engagement: 'Chưa nghe máy',
    score: 22,
    positiveFactors: [{ label: 'Mục đích học: bổ sung chứng chỉ', impact: 'Tham khảo' }],
    negativeFactors: [
      { label: 'Đã gọi 2 lần, chưa nghe máy', impact: 'Cần lưu ý' },
      { label: 'Hồ sơ đã tạo 3 ngày', impact: 'Cần lưu ý' },
    ],
    action: 'Cân nhắc thời điểm và tần suất liên hệ phù hợp. Cập nhật hồ sơ khi có phản hồi mới.',
  },
];

const tierOf = (score: number): Tier => (score >= 80 ? 'hot' : score >= 50 ? 'warm' : 'cold');
const TIER: Record<Tier, { label: string; note: string; color: string; Icon: typeof Flame }> = {
  hot: { label: 'Ưu tiên cao', note: 'Nên liên hệ sớm và xác nhận nhu cầu thực tế.', color: '#d93025', Icon: Flame },
  warm: { label: 'Cần tư vấn thêm', note: 'Tìm hiểu thêm nhu cầu học trước khi đề xuất khóa.', color: '#e8890c', Icon: Thermometer },
  cold: { label: 'Cần theo dõi thêm', note: 'Cân nhắc thời điểm và tần suất liên hệ.', color: '#7c8794', Icon: Snowflake },
};

export const LiveLeadScoringDemo: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('lead-1');
  const [engagementToggled, setEngagementToggled] = useState<boolean>(false);
  const [taskCreated, setTaskCreated] = useState<string | null>(null);

  const scenario = SCENARIOS.find((s) => s.id === selectedId) || SCENARIOS[0];

  // Sample values illustrate a change in the last engagement status; no model is called.
  const computedScore = selectedId === 'lead-2' && engagementToggled ? 82 : scenario.score;
  const tier = tierOf(computedScore);
  const { label: tierLabel, note, color, Icon } = TIER[tier];
  const positiveFactors =
    selectedId === 'lead-2' && engagementToggled
      ? [...scenario.positiveFactors, { label: 'Tương tác gần nhất: trao đổi tích cực', impact: 'Tham khảo' }]
      : scenario.positiveFactors;
  const negativeFactors =
    selectedId === 'lead-2' && engagementToggled ? scenario.negativeFactors.slice(1) : scenario.negativeFactors;

  return (
    <div data-ui="smartedu-lead-scoring-demo" className="lp-sim">
      <div className="lp-sim-top">
        <div className="lp-seg" role="group" aria-label="Chọn hồ sơ mẫu">
          {SCENARIOS.map((s) => {
            const T = TIER[tierOf(s.score)].Icon;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={s.id === selectedId}
                onClick={() => {
                  setSelectedId(s.id);
                  setEngagementToggled(false);
                  setTaskCreated(null);
                }}
              >
                <T size={15} aria-hidden="true" color={TIER[tierOf(s.score)].color} />
                {s.name}
              </button>
            );
          })}
        </div>
        <span className="lp-sim-flag">Hồ sơ mẫu, điểm chuẩn bị sẵn để minh họa</span>
      </div>

      <div className="lp-sim-body">
        <div className="lp-sim-col">
          <div>
            <div className="lp-sim-name">{scenario.name}</div>
            <div className="lp-sim-meta">
              {scenario.age} tuổi · <span className="lp-num">{scenario.phone}</span>
            </div>
          </div>

          <dl className="lp-sim-facts">
            <div>
              <dt>Khóa quan tâm</dt>
              <dd>{scenario.course}</dd>
            </div>
            <div>
              <dt>Nguồn lead</dt>
              <dd>{scenario.source}</dd>
            </div>
            <div>
              <dt>Mục tiêu</dt>
              <dd>{scenario.target}</dd>
            </div>
            <div>
              <dt>Tương tác gần nhất</dt>
              <dd>{selectedId === 'lead-2' && engagementToggled ? 'Trao đổi tích cực' : scenario.engagement}</dd>
            </div>
          </dl>

          <div style={{ display: 'grid', gap: 12 }}>
            <span className="lp-sim-h">Điểm ưu tiên tư vấn</span>
            <div className="lp-sim-score" aria-live="polite">
              <strong>{computedScore}</strong>
              <span>/100</span>
            </div>
            <div className="lp-sim-meter" aria-hidden="true">
              <span style={{ width: `${computedScore}%`, background: color }} />
            </div>
            <span className="lp-sim-tier" data-tier={tier}>
              <Icon size={14} aria-hidden="true" />
              {tierLabel}
            </span>
            <span className="lp-small">{note}</span>
          </div>

          {selectedId === 'lead-2' && (
            <div className="lp-sim-toggle">
              <span>Mô phỏng lần trao đổi tiếp theo: khách phản hồi tích cực</span>
              <button
                type="button"
                role="switch"
                aria-checked={engagementToggled}
                aria-label="Thử phản hồi tích cực"
                className="lp-switch"
                onClick={() => setEngagementToggled(!engagementToggled)}
              />
            </div>
          )}
        </div>

        <div className="lp-sim-col">
          <div style={{ display: 'grid', gap: 10 }}>
            <span className="lp-sim-h">Điều gì làm điểm tăng, giảm</span>
            <ul className="lp-sim-factors">
              {positiveFactors.map((f) => (
                <li key={`pos-${f.label}`} className="lp-sim-factor" data-sign="pos">
                  <ArrowUp size={16} aria-hidden="true" />
                  <span>{f.label}</span>
                  <em>Kéo điểm lên</em>
                </li>
              ))}
              {negativeFactors.map((f) => (
                <li key={`neg-${f.label}`} className="lp-sim-factor" data-sign="neg">
                  <ArrowDown size={16} aria-hidden="true" />
                  <span>{f.label}</span>
                  <em>Kéo điểm xuống</em>
                </li>
              ))}
            </ul>
          </div>

          <div className="lp-sim-action">
            <span className="lp-sim-h">Gợi ý cho tư vấn viên</span>
            <p>{scenario.action}</p>
            <div className="lp-sim-action-foot">
              {taskCreated === scenario.id ? (
                <span className="lp-sim-done" role="status">
                  <CheckCircle2 size={15} aria-hidden="true" />
                  Đã mô phỏng tạo nhiệm vụ
                </span>
              ) : (
                <button
                  type="button"
                  className="lp-btn lp-btn-primary lp-btn-sm"
                  onClick={() => {
                    setTaskCreated(scenario.id);
                    setTimeout(() => setTaskCreated(null), 3000);
                  }}
                >
                  Mô phỏng tạo nhiệm vụ
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
