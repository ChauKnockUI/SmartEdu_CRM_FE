# Demo SmartEdu CRM

Mở /demo để khám phá; không cần tài khoản hoặc backend nghiệp vụ.

- Dữ liệu khởi tạo: demoData.ts.
- Trạng thái chung: DemoLayout.tsx. Khung (sidebar, header) dùng chung với trang trung tâm: shared/components/CrmShell.tsx.
- Các màn hình: DemoPages.tsx, dựng bằng cùng component và class của trang trung tâm (SummaryCard, LeadPipelineBoard, crm-workspace...).
- Chuyển lead không tự ghi danh, không tự tạo học phí. Học viên mới liên kết về hồ sơ lead.
- Mọi khoản thu đều giả lập. Kết quả AI được chuẩn bị sẵn.
- Tải lại hoặc đặt lại sẽ khôi phục dữ liệu. Điều hướng trong demo giữ cùng phiên dữ liệu.
- Nhánh demo nằm ngoài AuthProvider để không xử lý token thật; nhánh nghiệp vụ giữ kiểm tra quyền.

## Kiểm tra

Chạy từ thư mục frontend:

```text
node scripts/check-demo-state.mjs
npm run build
```
