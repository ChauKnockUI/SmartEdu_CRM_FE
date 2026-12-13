# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

SmartEdu CRM phục vụ trung tâm ngoại ngữ vừa và nhỏ, hoạt động độc lập, tuyển sinh qua nhiều kênh trực tuyến (Facebook, Zalo, giới thiệu, đến trực tiếp). Quy mô dự kiến 3–15 nhân sự, 100–800 học viên; giai đoạn đầu kiểm chứng với trung tâm tiếng Anh tại Đà Nẵng.

Hai nhóm người dùng được ưu tiên **ngang nhau** (đã xác nhận). Màn hình nào cũng tự xác định người dùng chính của nó:

- **Nhân viên tư vấn (vai trò `sale`)**: dùng hằng ngày. Việc chính là biết nên liên hệ khách nào trước, ghi lại kết quả tư vấn, chuyển khách qua các giai đoạn, thu học phí và nhắc nợ.
- **Quản lý trung tâm (vai trò `admin`)**: người quyết định mua phần mềm. Việc chính là xem tình hình tuyển sinh và doanh thu, đo hiệu quả từng nguồn khách và từng nhân viên tư vấn, phân công lead, phát hiện sớm vấn đề.

Các vai trò khác cũng dùng chung sản phẩm:

- **Giáo viên (`teacher`)**: lịch dạy, điểm danh, nhập điểm, tài liệu, nhận xét.
- **Học viên (`student`)**: lịch học, chuyên cần, điểm, học phí.
- **Chủ nền tảng (super admin, ứng dụng `platform`)**: quản lý các trung tâm, gói dịch vụ, doanh thu thuê bao.

Đề cương tách riêng "nhân viên giáo vụ". Trong code hiện chỉ có 4 vai trò `admin`, `sale`, `teacher`, `student`, nên việc của giáo vụ (lớp, lịch, học phí) đang do `admin` đảm nhận. *Điều này suy ra từ code, chưa được xác nhận là quyết định cuối cùng.*

## Product Purpose

Giúp một trung tâm ngoại ngữ nhỏ quản lý tập trung khách hàng và hoạt động đào tạo với chi phí thấp, đồng thời tuyển sinh hiệu quả hơn nhờ xếp hạng ưu tiên khách hàng tiềm năng dựa trên dữ liệu. Sản phẩm thay thế cách làm thủ công, rời rạc bằng Excel, Zalo và sổ tay.

Sản phẩm thành công khi:

- Nhân viên tư vấn không bỏ sót khách và biết ưu tiên ai.
- Quản lý đo được hiệu quả theo nguồn khách và theo nhân viên.
- Xếp lịch không bị trùng.
- Học viên có nguy cơ bỏ học được phát hiện sớm (mục tiêu: báo trước 2–3 tuần).

## Positioning

Các phần mềm quản lý trung tâm hiện có chủ yếu dừng ở việc lưu dữ liệu. SmartEdu nói cho nhân viên tư vấn biết **nên liên hệ ai trước, vì sao, và chăm sóc thế nào**: điểm khả năng đăng ký kèm lý do, giải thích được và có gợi ý hành động. Sản phẩm đi theo mô hình SaaS: trả theo tháng, dùng ngay, nhiều trung tâm dùng chung nhưng dữ liệu tách biệt hoàn toàn.

## Operating Context

- **Thiết bị:** chủ yếu dùng trên máy tính ở văn phòng; điện thoại là phụ, dùng để gọi khách hoặc xem nhanh lead (đã xác nhận). Các màn hình chính vẫn phải dùng được trên điện thoại.
- **Ngôn ngữ và định dạng:** toàn bộ giao diện bằng tiếng Việt. Ngày dạng DD/MM/YYYY, tiền dạng `1.000.000 đ`.
- **Luồng tuyển sinh:** Mới tiếp nhận → Đã liên hệ → Quan tâm → Học thử → Đã đăng ký → Chuyển thành học viên → Xếp lớp → Học phí. Nhánh "Thất bại" phải ghi lý do.
- **Luồng đào tạo:** lớp → lịch buổi học → điểm danh → sổ điểm (khóa sổ cuối khóa) → cảnh báo nguy cơ bỏ học.
- **Đa trung tâm:** mỗi trung tâm có tên miền phụ riêng (ví dụ `anhduong.localhost`). Tên miền chính hiển thị landing page; `/demo` là bản demo công khai dùng dữ liệu giả lập.
- **Nguồn lead:** nhập lead từ CSV; có Google Form thu lead (`google-form-crm-trung-tam-tieng-anh.gs`); có thể gửi email chăm sóc qua Gmail theo cấu hình của từng trung tâm.

## Capabilities and Constraints

**Đã có:**

- Lead:
  - bảng theo giai đoạn, danh sách, nhập CSV, chặn lead trùng
  - phân công nhân viên tư vấn, lịch sử chăm sóc (gọi, email, ghi chú, đổi trạng thái), gửi email
  - điểm chấm bằng AI (nóng/ấm/lạnh), cảnh báo lead quá 3 ngày chưa liên hệ
  - báo cáo theo nguồn, giá trị cơ hội đang chăm sóc
- Đào tạo: học viên, giáo viên, phòng, khóa học, lớp, xếp lớp và phát hiện trùng, lịch học, điểm danh, sổ điểm có khóa sổ, tài liệu lớp, bài tập.
- Tài chính: khoản phải thu, thu học phí, công nợ, biên lai.
- AI: chấm điểm lead và cảnh báo bỏ học (dịch vụ Python riêng, `SmartEdu_CRM_AI`).
- Nền tảng SaaS: đăng ký trung tâm tự phục vụ, gói dịch vụ, ứng dụng quản trị nền tảng.

**Ràng buộc:**

- Công nghệ:
  - Frontend React + Vite + Ant Design v6 + Tailwind.
  - Backend Express + Prisma + PostgreSQL (Supabase), đa trung tâm trên cùng một cơ sở dữ liệu, có cơ chế tự lọc theo trung tâm.
  - Dự báo bằng Python.
- Không bao giờ để dữ liệu giữa các trung tâm lộ sang nhau.
- Đề cương xếp ngoài phạm vi: thanh toán trực tuyến tự động, ứng dụng di động riêng, tùy biến giao diện thương hiệu cho từng trung tâm, đánh giá chất lượng giảng dạy. Tài liệu lớp, bài tập và sổ điểm cũng được ghi ngoài phạm vi nhưng **đã được làm trong code**.

**Còn thiếu cho quản lý và nhân viên tư vấn** (đã nêu, chưa làm):

- hẹn lịch liên hệ lại
- bảng hiệu suất theo từng nhân viên tư vấn
- phễu theo lịch sử và xu hướng theo tháng
- lý do mất lead có cấu trúc
- thời gian phản hồi lead mới
- học thử gắn với buổi học
- mục tiêu tháng

## Brand Commitments

- Tên sản phẩm: **SmartEdu CRM**.
- Logo dạng chữ "S" trên ô vuông (`.crm-brand-mark`), cùng `public/smartedu-mark.svg`.
- Ràng buộc người dùng đặt ra cho giao diện ứng dụng:
  - gọn, dễ dùng, nhất quán giữa các vai trò
  - không lòe loẹt
  - không trông như do AI tạo.
- **Kiểu giao diện đã chọn (09/12/2026):** chuẩn ngành CRM, làm đến nơi. Độ chỉn chu phải ngang **HubSpot CRM, Stripe Dashboard, Linear**. Đây là chuẩn để so, không phải giao diện để sao chép.
  - Người chấm đồ án chê bản cũ: đơn giản, cũ, chữ nhiều và nhỏ, lặp lại, không bắt mắt.
  - Bắt buộc giữ Ant Design và cấu trúc menu, trang. Sidebar tối không còn bắt buộc.
  - Đợt này chỉ đổi giao diện, không thêm tính năng.
- Câu chữ: tiếng Việt rõ ràng, nói đúng việc người dùng cần làm. Không phóng đại khả năng của AI: kết quả AI là tham khảo, con người quyết định.

## Evidence on Hand

- **Bảng giá đã chốt:** Starter 299.000 đ, Pro 790.000 đ, Enterprise 1.990.000 đ mỗi tháng; dùng thử 14 ngày (`AdminDashboard/src/features/landing/landingContent.ts`).
- **Dữ liệu mẫu:** trung tâm "Trung tâm Anh ngữ Ánh Dương" (`anhduong`) trên môi trường phát triển; dữ liệu demo giả lập trong `AdminDashboard/src/features/demo/demoData.ts`; file mẫu `leads_import_sample.csv`.
- **Tài liệu:**
  - đề cương: `docs/Đề cương Đồ án tốt nghiệp- Hồ Hải Châu_ Trương Thị Thương (1).docx`
  - chương 1 luận văn, kế hoạch 8 tuần: `docs/`
  - bàn giao và API nền tảng: `SmartEdu_CRM_BE/docs/`
  - phân quyền: `AdminDashboard/RBAC-GUIDE.md` (một phần mô tả chức năng dự kiến, không phải đã có).
- **Chưa có, không được bịa:** khách hàng hoặc trung tâm đang dùng thật, lời chứng thực, số liệu hiệu quả thực tế, kết quả F1 của mô hình AI, logo đối tác. Mô hình AI hiện huấn luyện trên dữ liệu khảo sát và dữ liệu mô phỏng; điều này phải được nói rõ khi trình bày.

## Product Principles

1. **Chỉ ra việc cần làm tiếp, không chỉ lưu dữ liệu.** Mỗi màn hình CRM trả lời được "bây giờ nên làm gì, với ai".
2. **Hai góc nhìn, một sự thật.** Nhân viên tư vấn thấy việc của mình; quản lý thấy toàn cảnh và từng người. Cả hai cùng đọc từ một dữ liệu, cùng thuật ngữ, cùng cách tính.
3. **Giải thích được.** Điểm AI, cảnh báo và chỉ số luôn kèm lý do hoặc cách tính. Không có con số nào là hộp đen.
4. **Nhất quán giữa các vai trò.** Cùng một khái niệm (buổi học, lead, khoản thu) trông và hoạt động giống nhau với admin, sale, giáo viên, học viên. Chỉ khác phạm vi dữ liệu và quyền.
5. **Rẻ để học, nhanh để dùng.** Phù hợp trung tâm nhỏ không có người phụ trách IT; dùng mẫu giao diện quen thuộc, ít bước, không cần đào tạo.
