// The lead model returns explanation items as "<label>: <value>", with values taken
// from its public training vocabulary (English). Translate them for display; stored
// scores keep the raw text so older and newer results read the same way.

const FEATURE_LABELS: Record<string, string> = {
  course_interest: 'Khóa quan tâm',
  preferred_start: 'Thời điểm muốn học',
  study_goal: 'Mục tiêu học',
  self_reported_channel: 'Kênh khách biết đến',
  crm_lead_source: 'Nguồn khách',
  current_occupation: 'Nghề nghiệp',
};

const LABELS: Record<string, string> = {
  'Nguồn CRM': 'Nguồn khách',
  'Kênh khách tự khai': 'Kênh khách biết đến',
};

const VALUES: Record<string, Record<string, string>> = {
  'Nguồn khách': {
    bing: 'Bing', google: 'Google', 'direct traffic': 'Truy cập trực tiếp', 'olark chat': 'Chat trên website',
    'organic search': 'Tìm kiếm tự nhiên', reference: 'Người quen giới thiệu', 'referral sites': 'Website giới thiệu',
    'welingak website': 'Website đối tác',
  },
  'Nghề nghiệp': {
    businessman: 'Kinh doanh', housewife: 'Nội trợ', other: 'Khác', student: 'Sinh viên',
    unemployed: 'Chưa đi làm', 'working professional': 'Đang đi làm',
  },
  'Thời điểm muốn học': {
    immediate: 'Học ngay', 'next year': 'Năm sau', 'not decided': 'Chưa quyết định', others: 'Khác',
    'within six months': 'Trong 6 tháng tới',
  },
  'Kênh khách biết đến': {
    advertisements: 'Quảng cáo', email: 'Email', 'multiple sources': 'Nhiều kênh', 'online search': 'Tìm kiếm trực tuyến',
    other: 'Khác', sms: 'SMS', 'social media': 'Mạng xã hội', 'student of someschool': 'Qua trường học',
    'word of mouth': 'Truyền miệng',
  },
  'Mục tiêu học': {
    'getting better jobs': 'Tìm công việc tốt hơn', 'knowledge gain': 'Nâng cao kiến thức', others: 'Khác',
    'required for continuing current job': 'Phục vụ công việc hiện tại', 'required for getting promotion': 'Để thăng tiến',
  },
  'Khóa quan tâm': { finance_or_accounting: 'Tài chính – kế toán' },
};

export interface LeadFactor { label: string; value: string }

export function translateLeadFactor(text: string): LeadFactor {
  const index = text.indexOf(':');
  if (index < 0) return { label: '', value: text };
  const rawLabel = text.slice(0, index).trim();
  const rawValue = text.slice(index + 1).trim();
  const label = LABELS[rawLabel] || rawLabel;
  return { label, value: VALUES[label]?.[rawValue.toLowerCase()] || rawValue };
}

export function getLeadFeatureLabels(features: unknown): string[] {
  return Array.isArray(features) ? features.map(feature => FEATURE_LABELS[feature] || '').filter(Boolean) : [];
}
