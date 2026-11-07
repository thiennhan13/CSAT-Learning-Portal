# CSAT Learning Portal — quản trị và bàn giao

Repository chính thức là [thiennhan13/CSAT-Learning-Portal](https://github.com/thiennhan13/CSAT-Learning-Portal), nhánh `main`. Mọi thay đổi và phát hành tiếp theo thực hiện tại đây.

Người dùng xác nhận định hướng **public**; private trong bảng kiểm là trạng thái chưa chuyển. Quy trình Git: push main khi được yêu cầu, việc khác dùng nhánh codex riêng; PR không bắt buộc. Không tự đổi settings hoặc visibility từ việc chuẩn hóa tài liệu.

Ngày 06/11/2026 đã hợp nhất commit riêng `67065a1` với bảy commit cập nhật Portal từ mốc chung `44a1a9e`. Git giữ lịch sử hai phía. Phiên bản package là 2.1.0, tên package `csat-learning-portal`. Các bản vá dependency, migration 33–34, quyền ba cổng, URL tiếng Anh và trạng thái chờ OJ nằm trong bản hợp nhất. [Trạng thái nghiệm thu](PROJECT_STATUS.md).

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

## Phát triển

Clone repo này hoặc đổi `origin` của workspace hiện có sang URL trên. Đọc [CONTRIBUTING](../.github/CONTRIBUTING.md), dùng Node 24 và dữ liệu thử theo [CI](CICD_SETUP.md). Quyền sử dụng theo [LICENSE](../LICENSE.md), báo cáo bảo mật theo [SECURITY](../.github/SECURITY.md).

Đổi Git remote không đổi tên hoặc di chuyển thư mục local. Dùng `git rev-parse --show-toplevel` để xác định thư mục và `git remote -v` để kiểm nguồn; tên thư mục không quyết định repository nhận commit.

## Dịch vụ triển khai

Git không chuyển secrets, quyền thành viên hoặc tích hợp của các dịch vụ. Trên Vercel, kiểm project đang kết nối `thiennhan13/CSAT-Learning-Portal`, Production Branch là `main`, rồi xác minh deployment theo SHA và tên miền. Kiểm Supabase Preview cùng Actions trên repo đích. Supabase production đã áp migration 33–34, không chạy lại.

CI và trạng thái production được ghi riêng trong [PROJECT_STATUS](PROJECT_STATUS.md).
