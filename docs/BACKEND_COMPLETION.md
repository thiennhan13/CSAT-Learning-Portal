# Backend: tiếp nhận đơn, chương trình và phụ huynh

Tài liệu giữ hợp đồng ba luồng đã duyệt và tiêu chí nghiệm thu. Bản triển khai, registry và kết quả kiểm chứng ở [PROJECT_STATUS](PROJECT_STATUS.md); không coi tên tài liệu là chứng nhận backend đã hoàn tất.

## Tiếp nhận đăng ký và tư vấn

`PublicConsultation` → `/api/consultations` → `submit_registration` (migration 24, cần 18).

- Hai form lưu chung `consultation_requests`, phân biệt nguồn bằng `data.source_path`. Schema v2 có consent, source path và khóa quan tâm; API/RPC kiểm tra dữ liệu, Origin/body, honeypot, rate limit và request ID chống trùng.
- Nút **Đăng kí ngay** gửi trực tiếp, không bước xem lại; lỗi giữ dữ liệu để thử lại. Chỉ thông báo tiếp nhận khi database xác nhận lưu thành công.
- `/admin/consultations` là mục “Đăng ký & tư vấn”: tổng hợp ba trạng thái, tìm tên/số, lọc khóa/nguồn/ngày theo giờ Việt Nam, phân trang 50 đơn. Dialog có liên hệ, sao chép số và lịch sử.
- Admin đổi Mới → Đã liên hệ → Đã hoàn tất bằng revision và `consultation_status_history`; conflict buộc tải lại. Lỗi truy vấn không hiển thị thành số 0.
- Migration 36 bổ sung outbox nguyên tử cho đơn v2 mới; API gửi thông báo sau lưu tới ba Gmail đã chốt. Không tự tạo học sinh/xếp lớp, không gửi đơn cũ hàng loạt. Chưa có ghi chú nội bộ/phân công người xử lý. Học liệu giữ xem lại/sao chép/liên hệ.

Lưu đơn độc lập gửi thư; môi trường chưa áp 36 vẫn giữ hành vi không tạo outbox của migration 24/34. Cấu hình, rollout và phục hồi xem [runbook email](EMAIL_VERCEL_SETUP_20260914.md); email tháng chưa bật.

## Phân loại chương trình

`classes.program_code`: A/B/AB/C/E/PREVOI/K; AB hiển thị A+B. `program_revision`, RPC `admin_set_class_program` và `class_program_history` bảo vệ thay đổi admin có xác nhận.

| Mã | Mặc định giáo án |
|---|---|
| A/B/AB | Phần tương ứng khung basic; Cơ bản mặc định AB |
| C | advanced, giữ đầy đủ C01–D07/scope CD |
| PREVOI | voi và giáo án riêng; không dùng E |
| E/K | custom; chưa tự tạo giáo trình chuẩn mới |

Migration 25 đối soát loại lớp đã nhận diện để bổ sung mã, trường chưa rõ giữ null cho admin xác nhận. Quản lý hiện hành dùng mã, không tiếp tục suy từ tên. Đổi mã không đổi tên/ID lớp, giáo án đã công bố, giá hoặc lịch sử; không tách lớp Cơ bản thành hai lớp vật lý. K phối nguồn chéo chương trình vẫn là đề xuất chờ duyệt.

## Truy cập phụ huynh

Google qua Supabase Auth/PKCE → nhập số chuẩn hóa khớp → liên kết một tài khoản/một số/một học sinh. Turnstile chỉ ở login, không ở claim. Admin/tutor dùng Google vẫn vào cổng nhân sự; không cấp quyền parent bổ sung cho nhân sự.

Migration30/33 kiểm nhận số, chuyển/khóa và reader hiện hành. Lookup27/provisioning26 là lịch sử đã thu hồi; không chạy lại để triển khai Google. Mã OJ độc lập với liên kết phụ huynh. [Danh tính/database](PARENT_IDENTITY_DATABASE_DESIGN.md), [CAPTCHA](LOGIN_CAPTCHA.md).

Google không xác minh sở hữu số tự khai; SEC-02 là giới hạn đã được chấp nhận, không tự thêm OTP/admin duyệt.

## Phụ thuộc và nghiệm thu

Intake dùng18 →24 và URL mới34; phân loại lớp dùng23 →25; danh tính hiện hành dùng30/33 và các dependency theo database README. Không dùng chuỗi lookup27 để dựng hệ thống hiện hành. Không chạy lại migration đã có. Xem [database README](../database/README.md) và [setup](SETUP_VERCEL_SUPABASE.md).

| Luồng | Tiêu chí nghiệm thu còn cần trên môi trường thật được phép |
|---|---|
| Đơn đăng ký | Gửi hợp lệ đến admin; retry/đồng thời không trùng; lỗi giữ bản nhập; quyền đọc và conflict revision đúng; sau 36 một hàng đợi/đơn, ba người nhận đúng và lỗi gửi không làm mất đơn |
| Chương trình | A/B/AB/C và PreVOI/K đúng; đổi mã giữ giáo án nháp/công bố, C/D, học phí và lịch sử |
| Phụ huynh | CAPTCHA và login hai vai trò; phiên hết hạn/thu hồi, hồ sơ khóa, một con/nhiều lớp, bài ngoài quyền bị từ chối |
| Vận hành | Staging, kiểm chuỗi đầy đủ/tối thiểu, backup và phục hồi; fixture không thay Supabase thật |

Mọi kết quả mới cập nhật vào PROJECT_STATUS, không nối biên bản triển khai lặp trong tài liệu này.
