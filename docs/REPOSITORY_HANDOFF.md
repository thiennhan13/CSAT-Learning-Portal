# CSAT Learning Portal — quản trị và bàn giao

## Repo và phạm vi

Repo đích: `thiennhan13/CSAT-Learning-Portal`, private, nhánh mặc định `main`. Bản sao độc lập giữ lịch sử `main` từ commit `44a1a9e32e5c4c3b881f9b5d7266ec186670f0e7` của repo cũ. Không dùng template/fork; không cấp giấy phép nguồn mở.

Repo cũ `thiennhan13/CtyGiaDinhCSAT` tiếp tục giữ nguyên. Issues, PR, Actions, quyền thành viên, secrets và tích hợp không tự chuyển. Lịch sử Git được giữ, không viết lại; kiểm tra bản hiện hành không chứng nhận toàn bộ lịch sử không có thông tin nhạy cảm.

## Đợt hoàn thiện

Sửa runner/fixture chuyên đề phụ huynh: kiểm chặng bằng định danh giáo trình thay chuỗi trang trí; phân biệt0 buổi và thiếu aggregate; đọc số buổi qua nhãn truy cập; đóng/mở native khi không JavaScript; mô phỏng RPC OJ chưa liên kết với quyền service và scope cụ thể. Preflight buộc SSR chạm fixture và báo rõ build lệch cổng. Không thay API, schema hoặc quy tắc nghiệp vụ production.

README, CONTRIBUTING, SECURITY và workflow hướng tới thành viên phát triển; công cụ biên tập/trợ lý là tùy chọn. Mẫu issue/PR giữ thông tin tái hiện, tiêu chí và bằng chứng ngắn.

## Thiết lập quản trị tiếp theo

- Cấp quyền từng thành viên theo nhiệm vụ; xác định người review nghiệp vụ/database/bảo mật trước khi thêm CODEOWNERS hoặc bắt buộc approval.
- Sau khi hai job CI có kết quả thật, kiểm tra khả năng hỗ trợ ruleset của gói GitHub rồi cấu hình yêu cầu PR, xử lý conversation và đúng status checks. Không tự bật bypass hoặc quyền admin cho thành viên.
- Giữ Actions token chỉ đọc, action khóa SHA, CI dùng fixture/placeholder và không deploy. Xem [CI](CICD_SETUP.md).
- Theo dõi dependency/security alerts theo khả năng của repo private; báo cáo riêng qua kênh nội bộ, không tự bật công khai.
- Lên lịch release/changelog khi nhóm chốt chu kỳ phát hành; chưa tạo tag/release hoặc số liệu nghiệm thu giả.

## Vercel và production

Chủ hệ thống tự kết nối repo mới và triển khai. Đợt chuyển repo không đổi Vercel, domain, biến môi trường, webhook, database, Storage hoặc OJ thật. Website hiện hành tiếp tục theo tích hợp repo cũ cho đến khi chủ hệ thống chủ động thay đổi.

Kết quả local và GitHub CI được ghi riêng trong [PROJECT_STATUS](PROJECT_STATUS.md). CI xanh không xác nhận production đã chạy repo mới.
