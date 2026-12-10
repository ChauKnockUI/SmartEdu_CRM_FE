// The AI service and DB store percentages on a 0..100 scale, including values
// below 1%. Missing scores are distinct from a measured zero.
export const CURRENT_LEAD_MODEL = 'lead_enrollment_lr_6';
export function isIntakeModel(version?: string): boolean {
  return version === CURRENT_LEAD_MODEL || version === 'lead_intake_lr_4';
}

export const scoreFieldLabels: Record<string, string> = {
  course_interest: 'khóa quan tâm', preferred_start: 'thời điểm muốn bắt đầu', study_goal: 'mục tiêu học',
  self_reported_channel: 'kênh khách tự khai', crm_lead_source: 'nguồn lead', current_occupation: 'nghề nghiệp',
  Source_Group: 'nguồn lead', Occupation_Group: 'nhóm nghề nghiệp',
};

export function getLeadScore(lead: any): number | null {
  if (lead?.aiAssessment?.model_status === 'insufficient_profile') return null;
  const probability = lead?.aiAssessment?.conversion_probability;
  if (typeof probability === 'number' && Number.isFinite(probability) && probability >= 0 && probability <= 1) {
    return Math.round(probability * 10000) / 100;
  }
  const value = lead?.aiScore?.probability_score;
  if (value === null || value === undefined || value === '') return null;
  const score = Number(value);
  return Number.isFinite(score) && score >= 0 && score <= 100 ? score : null;
}

export function getLeadAssessmentLabel(lead: any): string {
  const assessment = lead?.aiAssessment;
  if (assessment?.scoring_stage === 'initial') return 'Đánh giá ban đầu';
  if (isIntakeModel(assessment?.model_version)) return 'Đã liên hệ · điểm hồ sơ ban đầu';
  if (assessment?.assessment_basis === 'response_pending') return 'Đã liên hệ, chưa có kết quả';
  if (assessment?.scoring_stage === 'post_contact') return 'Đánh giá sau tương tác';
  return 'Cần cập nhật đánh giá';
}

export function getIntakeRank(lead: any): number | null {
  if (['lost', 'enrolled'].includes(lead?.status) || lead?.aiAssessment?.model_status !== 'scored' ||
      lead.aiAssessment.model_version !== CURRENT_LEAD_MODEL) return null;
  return getLeadScore(lead);
}

export function getScoreTagColor(score: number | null): string {
  if (score === null) return 'default';
  return score >= 80 ? 'green' : score >= 50 ? 'orange' : 'red';
}
