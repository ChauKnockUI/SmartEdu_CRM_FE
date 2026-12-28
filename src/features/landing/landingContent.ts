export type PlanCode = 'starter' | 'pro' | 'enterprise';
/* `price` is the fallback; the landing page shows the price set in the SaaS console when it can load it. */
export const pricingPlans: { code: PlanCode; name: string; price: string; description: string; cta: string; featured?: boolean }[] = [
  { code: 'starter', name: 'Starter', price: '199.000', description: 'Dành cho trung tâm bắt đầu quản lý tập trung.', cta: 'Chọn gói trải nghiệm' },
  { code: 'pro', name: 'Pro', price: '499.000', description: 'Dành cho trung tâm cần kết nối tuyển sinh và đào tạo.', cta: 'Chọn gói trải nghiệm', featured: true },
  { code: 'enterprise', name: 'Enterprise', price: '990.000', description: 'Dành cho đơn vị cần đánh giá phạm vi triển khai lớn.', cta: 'Chọn gói trải nghiệm' },
];
export const faqs = [
  ['SmartEdu phù hợp với trung tâm nào?', 'SmartEdu hướng đến trung tâm ngoại ngữ nhỏ và vừa muốn theo dõi tư vấn, học viên, lớp học và học phí trong cùng hệ thống. Với nhu cầu vận hành lớn hoặc nhiều chi nhánh, cần xác nhận phạm vi đáp ứng trước khi triển khai.'],
  ['Demo khác đăng ký dùng thử như thế nào?', 'Demo mở ngay với dữ liệu minh họa, không cần tài khoản. Bạn có thể thử một số quy trình tiêu biểu; dữ liệu được đặt lại khi tải lại trang. Đăng ký dùng thử tạo không gian riêng để trung tâm bắt đầu thiết lập và sử dụng.'],
  ['Có thể chuyển dữ liệu từ Excel không?', 'Danh sách người quan tâm hiện hỗ trợ nhập CSV. Bạn có thể xuất bảng Excel thành CSV theo mẫu của hệ thống. Các loại dữ liệu khác cần đánh giá riêng; bản demo không tiếp nhận file khách hàng.'],
  ['AI hỗ trợ những công việc gì?', 'AI hỗ trợ đánh giá người quan tâm và nhận diện nguy cơ nghỉ học. Nhân sự cần xem xét dữ liệu và hoàn cảnh thực tế trước khi quyết định. Các kết quả trong demo được chuẩn bị sẵn để minh họa, không phải dự đoán trực tiếp.'],
  ['Dữ liệu nào được sử dụng trong bản demo?', 'Bản demo sử dụng hồ sơ và số liệu giả lập. Điểm AI và các yếu tố tham khảo được chuẩn bị sẵn để minh họa thao tác. Không nhập thông tin khách hàng thật vào demo. Thao tác mô phỏng tạo nhiệm vụ trên landing page chỉ thay đổi hiển thị; dữ liệu trong bản demo được đặt lại khi tải lại trang.'],
  ['Nhân viên có quyền truy cập giống nhau không?', 'Hệ thống phân quyền theo vai trò như quản lý, nhân viên tư vấn, giáo viên và học viên. Chức năng được truy cập phụ thuộc vai trò tài khoản. Demo minh họa một số màn hình quản lý, không thay đổi quyền tài khoản thật.'],
  ['Thời hạn và điều kiện dùng thử là gì?', 'Thời gian dùng thử hiện tại là 14 ngày. Gói khả dụng được kiểm tra khi đăng ký. Quyền lợi từng gói, phí dịch vụ và cách xử lý sau dùng thử cần được chủ sản phẩm xác nhận trước khi sử dụng chính thức.'],
];
