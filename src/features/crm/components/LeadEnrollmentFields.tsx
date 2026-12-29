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
const options = (labels: Record<string, string>) =>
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
