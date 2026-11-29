import React, { useState } from 'react';
import { Sparkles, Bot, PhoneCall, AlertTriangle, ArrowUpRight, CheckCircle2 } from 'lucide-react';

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
  badge: { label: string; bg: string; text: string; border: string; icon: string };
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
    badge: {
      label: 'ƯU TIÊN CAO · MẪU',
      bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', icon: '🔥',
    },
    positiveFactors: [
      { label: 'Mục đích học: du học', impact: 'Tham khảo' },
      { label: 'Tương tác gần nhất: trao đổi tích cực', impact: 'Tham khảo' },
    ],
    negativeFactors: [
      { label: 'Hồ sơ mới tạo, cần xác nhận thêm nhu cầu', impact: 'Cần lưu ý' },
    ],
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
    badge: {
      label: 'CẦN TƯ VẤN THÊM · MẪU',
      bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', icon: '⚡',
    },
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
    badge: {
      label: 'CẦN THEO DÕI THÊM · MẪU',
      bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-300', icon: '❄️',
    },
    positiveFactors: [
      { label: 'Mục đích học: bổ sung chứng chỉ', impact: 'Tham khảo' },
    ],
    negativeFactors: [
      { label: 'Đã gọi 2 lần, chưa nghe máy', impact: 'Cần lưu ý' },
      { label: 'Hồ sơ đã tạo 3 ngày', impact: 'Cần lưu ý' },
    ],
    action: 'Cân nhắc thời điểm và tần suất liên hệ phù hợp. Cập nhật hồ sơ khi có phản hồi mới.',
  },
];

export const LiveLeadScoringDemo: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('lead-1');
  const [engagementToggled, setEngagementToggled] = useState<boolean>(false);
  const [taskCreated, setTaskCreated] = useState<string | null>(null);

  const scenario = SCENARIOS.find((s) => s.id === selectedId) || SCENARIOS[0];

  // Sample values illustrate a change in the last engagement status; no model is called.
  const computedScore =
    selectedId === 'lead-2' && engagementToggled ? 82 : scenario.score;
  const badge = computedScore >= 80 ? SCENARIOS[0].badge : computedScore >= 50 ? SCENARIOS[1].badge : SCENARIOS[2].badge;
  const positiveFactors = selectedId === 'lead-2' && engagementToggled
    ? [...scenario.positiveFactors, { label: 'Tương tác gần nhất: trao đổi tích cực', impact: 'Tham khảo' }]
    : scenario.positiveFactors;
  const negativeFactors = selectedId === 'lead-2' && engagementToggled
    ? scenario.negativeFactors.slice(1)
    : scenario.negativeFactors;

  return (
    <div
      data-ui="smartedu-lead-scoring-demo"
      className="w-full bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-100 font-sans"
    >
      {/* Top Console Bar */}
      <div className="px-4 py-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-rose-500/80" />
          <div className="w-3 h-3 rounded-full bg-amber-500/80" />
          <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
          <span className="text-xs font-mono text-slate-400 ml-2">
            SmartEdu · Mô phỏng chấm điểm người quan tâm
          </span>
        </div>
        <div className="flex items-center space-x-1.5 text-[11px] text-emerald-400 font-mono bg-emerald-950/60 border border-emerald-800/60 px-2 py-0.5 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>Kịch bản minh họa</span>
        </div>
      </div>

      <p className="px-4 py-3 text-xs leading-relaxed text-amber-200 bg-amber-950/30 border-b border-slate-800">
        Dữ liệu và điểm số được chuẩn bị sẵn để minh họa thao tác, không phải dự đoán trực tiếp.
        Các yếu tố bên dưới là thông tin tham khảo theo kịch bản, không phải giá trị SHAP được tính từ mô hình.
      </p>

      {/* Lead Tabs Switcher */}
      <div className="px-4 pt-3 pb-2 bg-slate-900/90 border-b border-slate-800 flex flex-wrap gap-2">
        {SCENARIOS.map((s) => {
          const isActive = s.id === selectedId;
          return (
            <button
              key={s.id}
              onClick={() => {
                setSelectedId(s.id);
                setEngagementToggled(false);
                setTaskCreated(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center space-x-2 ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-900/40'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <span>{s.badge.icon}</span>
              <span>{s.name}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${isActive ? 'bg-blue-700 text-blue-100' : 'bg-slate-700 text-slate-300'}`}>
                {s.course.split(' ')[0]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Content Area */}
      <div className="p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Lead Info & Probability Gauge */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4">
            <div className="flex items-start justify-between">
              <div>
                <h4 className="text-base font-bold text-white flex items-center">
                  {scenario.name}
                  <span className="text-xs text-slate-400 font-normal ml-2">({scenario.age} tuổi)</span>
                </h4>
                <p className="text-xs text-slate-400 font-mono mt-0.5">{scenario.phone}</p>
              </div>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${badge.bg} ${badge.text} ${badge.border}`}
              >
                {badge.label}
              </span>
            </div>

            <div className="mt-3 pt-3 border-t border-slate-800/80 grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-500 block text-[10px] uppercase tracking-wider">Khóa quan tâm</span>
                <span className="text-slate-200 font-medium">{scenario.course}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase tracking-wider">Nguồn Lead</span>
                <span className="text-slate-200 font-medium">{scenario.source}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase tracking-wider">Mục tiêu</span>
                <span className="text-slate-200 font-medium truncate block">{scenario.target}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase tracking-wider">Tương tác gần nhất</span>
                <span className="text-slate-200 font-medium">{selectedId === 'lead-2' && engagementToggled ? 'Trao đổi tích cực' : scenario.engagement}</span>
              </div>
            </div>
          </div>

          {/* Sample priority score */}
          <div className="bg-gradient-to-br from-slate-950 to-slate-900 border border-slate-800 rounded-xl p-4 text-center">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-center">
              <Bot className="w-3.5 h-3.5 mr-1.5 text-blue-400" />
              Điểm ưu tiên tư vấn · minh họa
            </span>

            <div className="my-3 flex items-center justify-center">
              <div className="relative flex items-center justify-center">
                <span className="text-4xl md:text-5xl font-black tracking-tight text-white font-mono">
                  {computedScore}/100
                </span>
              </div>
            </div>

            {/* Score Bar */}
            <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden mb-2">
              <div
                className={`h-full transition-all duration-500 ${
                  computedScore >= 80
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                    : computedScore >= 50
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-400'
                    : 'bg-gradient-to-r from-slate-500 to-slate-400'
                }`}
                style={{ width: `${computedScore}%` }}
              />
            </div>

            <p className="text-[11px] text-slate-400">
              {computedScore >= 80
                ? 'Ưu tiên cao trong kịch bản · Cần xác nhận nhu cầu thực tế'
                : computedScore >= 50
                ? 'Cần tư vấn thêm trong kịch bản · Tìm hiểu nhu cầu học'
                : 'Cần theo dõi thêm · Cân nhắc thời điểm và tần suất liên hệ'}
            </p>

            {/* Simulated engagement toggle for Lead 2 */}
            {selectedId === 'lead-2' && (
              <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-slate-300">Mô phỏng lần trao đổi tiếp theo:</span>
                <button
                  onClick={() => setEngagementToggled(!engagementToggled)}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                    engagementToggled
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {engagementToggled ? '✓ Trao đổi tích cực' : 'Thử phản hồi tích cực'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right column: sample factors and suggested conversation */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
          {/* Qualitative factors from the sample scenario */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center">
                <Sparkles className="w-3.5 h-3.5 mr-1.5 text-blue-400" />
                Yếu tố tham khảo theo kịch bản
              </h5>
              <span className="text-[10px] text-slate-500 font-mono">Dữ liệu mẫu</span>
            </div>

            <div className="space-y-2 text-xs">
              {positiveFactors.map((f, i) => (
                <div
                  key={`pos-${i}`}
                  className="p-2 rounded-lg bg-emerald-950/30 border border-emerald-900/40 flex items-center justify-between"
                >
                  <div className="flex items-center space-x-2 text-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                    <span>{f.label}</span>
                  </div>
                  <span className="font-mono font-bold text-emerald-400 ml-2">{f.impact}</span>
                </div>
              ))}

              {negativeFactors.map((f, i) => (
                <div
                  key={`neg-${i}`}
                  className="p-2 rounded-lg bg-rose-950/20 border border-rose-900/40 flex items-center justify-between"
                >
                  <div className="flex items-center space-x-2 text-rose-200">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
                    <span>{f.label}</span>
                  </div>
                  <span className="font-mono font-bold text-rose-400 ml-2">{f.impact}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Action Recommendation */}
          <div className="bg-blue-950/40 border border-blue-900/50 rounded-xl p-4">
            <span className="text-[11px] font-bold text-blue-300 uppercase tracking-wider flex items-center mb-1">
              <PhoneCall className="w-3.5 h-3.5 mr-1.5 text-blue-400" />
              Gợi ý trao đổi cho tư vấn viên · minh họa
            </span>
            <p className="text-xs text-slate-200 leading-relaxed">{scenario.action}</p>

            <div className="mt-3 flex items-center justify-between pt-2 border-t border-blue-900/40">
              <span className="text-[11px] text-slate-400">Thao tác mô phỏng trong trang</span>
              {taskCreated === scenario.id ? (
                <span className="inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded bg-emerald-600/90 text-white animate-in fade-in duration-200">
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                  Đã mô phỏng tạo nhiệm vụ
                </span>
              ) : (
                <button
                  type="button"
                  className="inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white transition-colors"
                  onClick={() => {
                    setTaskCreated(scenario.id);
                    setTimeout(() => setTaskCreated(null), 3000);
                  }}
                >
                  Mô phỏng tạo nhiệm vụ
                  <ArrowUpRight className="w-3 h-3 ml-1" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
