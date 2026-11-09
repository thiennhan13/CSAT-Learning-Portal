# CSAT Learning Portal — quản trị và bàn giao

Repository chính thức là [thiennhan13/CSAT-Learning-Portal](https://github.com/thiennhan13/CSAT-Learning-Portal), nhánh `main`. Mọi thay đổi và phát hành tiếp theo thực hiện tại đây.

Người dùng xác nhận định hướng **public**; private trong bảng kiểm là trạng thái chưa chuyển. Theo chỉ đạo 09/11/2026, mọi commit trong phạm vi công việc đưa thẳng lên `main` sau review/kiểm chứng, không mặc định dùng nhánh riêng hoặc PR. Không force-push hoặc tự đổi settings/visibility từ việc chuẩn hóa tài liệu.

Ngày 06/11/2026 đã hợp nhất commit riêng `67065a1` với bảy commit cập nhật Portal từ mốc chung `44a1a9e`. Git giữ lịch sử hai phía. Phiên bản package là 2.1.0, tên package `csat-learning-portal`. Các bản vá dependency, migration 33–34, quyền ba cổng, URL tiếng Anh và trạng thái chờ OJ nằm trong bản hợp nhất. [Trạng thái nghiệm thu](PROJECT_STATUS.md).

## Tiếp nhận mã nguồn

Dùng `git rev-parse --show-toplevel` để xác định thư mục làm việc và `git remote -v` để kiểm đích fetch/push. Xem nhánh và thay đổi đang có bằng `git status -sb`, `git diff` và `git diff --cached`. Kiểm `node --version` là 24.x. Dùng fixture hoặc project thử cho Portal. [Chạy local](../README.md#chạy-local) · [Bảo mật](../.github/SECURITY.md) · [Giấy phép](../LICENSE.md).

Tra yêu cầu nghiệp vụ trong [DECISIONS](DECISIONS.md), tìm route và module trong [ARCHITECTURE](ARCHITECTURE.md), rồi chọn cách kiểm tra theo phần [Frontend](../.github/CONTRIBUTING.md#frontend) hoặc [Backend](../.github/CONTRIBUTING.md#backend). Ba luồng dưới đây có thể lần trực tiếp từ giao diện tới kiểm thử.

| Thao tác | Từ giao diện đến dữ liệu | Test để đọc cùng |
|---|---|---|
| Khách gửi đơn đăng ký | [PublicConsultation](../components/marketing/PublicConsultation.tsx) gửi đơn tới [API tiếp nhận](../app/api/consultations/route.ts). API xác nhận khi `submit_registration` trả đúng ID đơn. Trigger ở [migration 36](../database/migrations/20261107_36_registration_notifications.sql) và [37](../database/migrations/20261107_37_email_templates_receipts.sql) xếp thư vào hàng đợi trong cùng giao dịch. | [Phản hồi API](../database/tests/consultation-api.test.cjs), [thông báo và thư cảm ơn](../database/tests/email-templates-receipts.test.cjs) |
| Phụ huynh liên kết con và xem luyện tập | [ParentLinkForm](../components/auth/ParentLinkForm.tsx) gửi số tới [API liên kết](../app/api/parents/link/route.ts) để gọi `claim_parent_phone` theo [quyền tại migration 33](../database/migrations/20261105_33_portal_roles.sql). [Trang phụ huynh](../app/parents/page.tsx) đọc `parent_portal`. Khi tải kết quả OJ, [adapter](../lib/oj-account-api.ts) kiểm cả liên kết phụ huynh–học sinh và quyền OJ. | [Liên kết một–một](../database/tests/portal-identity.test.cjs), [quyền và dữ liệu OJ](../scripts/tests/oj-api.test.cjs) |
| Gia sư ghi nhận đã thu | [Trang thu học phí](../app/tutor/payments/page.tsx) gửi chứng từ, số dư dự kiến và ID yêu cầu tới [API thu tiền](../app/api/tutor/payments/route.ts). RPC `tutor_record_receipt` ở [migration 31](../database/migrations/20261031_31_profiles_and_tutor_receipts.sql) kiểm phân công hiện tại và ghi đủ dư nợ dương của chứng từ đã chốt. | [Quyền thu và số dư](../database/tests/portal-grants.test.cjs), [hai yêu cầu đồng thời](../database/tests/portal-concurrency.test.cjs) |

## Đối soát bản hợp nhất 06/11/2026

| Phần | Kết quả |
|---|---|
| Git | `7a0fcbf` chứa cả `128bfb5` và `67065a1`; main local/remote khớp tại lúc kiểm, không thiếu commit hai phía |
| Mã ứng dụng/database | Cây `app`, `components`, `features`, `lib`, `database`, proxy và cấu hình Next giữ nguyên so với `128bfb5`; không hạ dependency hoặc sửa migration đã phát hành |
| CI | Giữ cả hai job Node 24/PostgreSQL 17, kiểm quyền/URL và OJ; bổ sung fixture chuyên đề ổn định và artifact lỗi JSON tối đa 7 ngày từ commit `67065a1`. [CI của `7a0fcbf`](https://github.com/thiennhan13/CSAT-Learning-Portal/actions/runs/42223733801) đã đạt cả hai job |
| Release | Repo đích chưa có tag/Release. Tag local `v2.1.0` là mốc `4963d06`; không chứa mã hợp nhất. Package 2.1.0 là phiên bản nền, phần mới ghi Chưa phát hành |
| Quyền GitHub | Private, main mặc định; Actions bật/token đọc. Protection/ruleset trả 403 yêu cầu nâng gói hoặc public; cảnh báo bảo mật chưa đọc được qua API |
| Vercel | GitHub ghi deployment Production `7600976401` của `7a0fcbf` success. URL deployment yêu cầu Vercel SSO; chưa đọc runtime/env hoặc xác minh cấu hình domain bằng dashboard |
| Domain | `portal.csatoj.vn`: `/team` 200, `/gia-su` 308 thẳng `/team`, `/parents` chưa phiên 307 `/login`, `/login` 200; sitemap có 17 URL tiếng Anh |

Không sao chép settings hoặc phát hành tag chỉ để làm hai repo giống nhau. CI, Releases và deploy có lịch sử riêng, không thể chuyển bằng merge. Kết quả CI đúng SHA và nghiệm thu phiên thật tiếp tục ghi tại PROJECT_STATUS.

## Dịch vụ triển khai

Git không chuyển secrets, quyền thành viên hoặc tích hợp của các dịch vụ. Trên Vercel, kiểm project đang kết nối `thiennhan13/CSAT-Learning-Portal`, Production Branch là `main`, rồi xác minh deployment theo SHA và tên miền. Đối chiếu CI theo SHA trên GitHub Actions và schema theo registry của đúng project Supabase. Mốc đã xác minh và những luồng còn chờ nghiệm thu được ghi tại [PROJECT_STATUS](PROJECT_STATUS.md). [Pipeline CI](CICD_SETUP.md) · [Quy ước migration](../database/README.md).
