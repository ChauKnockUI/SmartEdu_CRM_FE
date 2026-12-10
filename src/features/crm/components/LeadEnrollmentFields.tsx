import { Form, Select } from 'antd';

export const startLabels: Record<string, string> = {
  immediate: 'Ngay khi có lớp', 'within six months': 'Trong 6 tháng tới',
  'next year': 'Năm sau', 'not decided': 'Chưa quyết định', others: 'Thời điểm khác',
};
export const channelLabels: Record<string, string> = {
  'word of mouth': 'Người quen giới thiệu', 'online search': 'Tìm kiếm trực tuyến',
  'social media': 'Mạng xã hội', advertisements: 'Quảng cáo', email: 'Email',
  sms: 'Tin nhắn SMS', 'multiple sources': 'Nhiều kênh', other: 'Khác',
};
export const occupationLabels: Record<string, string> = {
  student_y1_y2: 'Sinh viên năm 1-2', student_y3_y4: 'Sinh viên năm 3-4',
  working_professional: 'Người đi làm', unemployed: 'Chưa có việc làm',
};
export const studyPurposeLabels: Record<string, string> = {
  study_abroad: 'Du học', pass_exam: 'Thi chứng chỉ', career_advancement: 'Thăng tiến công việc',
  'knowledge gain': 'Bổ sung kiến thức', 'getting better jobs': 'Tìm công việc tốt hơn',
  'required for continuing current job': 'Đáp ứng yêu cầu công việc hiện tại',
  'required for getting promotion': 'Đáp ứng điều kiện thăng chức',
};
export const options = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

export function LeadEnrollmentFields() {
  return <>
    <Form.Item name="preferred_start" label="Thời điểm muốn bắt đầu" getValueFromEvent={value => value ?? null}>
      <Select allowClear options={options(startLabels)} placeholder="Chưa ghi nhận" />
    </Form.Item>
    <Form.Item name="self_reported_channel" label="Kênh biết đến trung tâm do khách tự khai" getValueFromEvent={value => value ?? null}>
      <Select allowClear options={options(channelLabels)} placeholder="Chưa ghi nhận" />
    </Form.Item>
  </>;
}
