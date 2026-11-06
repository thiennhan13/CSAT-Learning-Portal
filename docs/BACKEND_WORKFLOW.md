# Phát triển backend

Áp dụng cho API, Supabase Auth, RPC/RLS, dữ liệu và tích hợp. Quy trình làm việc ở [CONTRIBUTING](../CONTRIBUTING.md); ranh giới module ở [ARCHITECTURE](ARCHITECTURE.md), trạng thái môi trường ở [PROJECT_STATUS](PROJECT_STATUS.md).

## Hợp đồng trước khi sửa

Xác định caller, input/output, validation, quyền, revision, null và ca lỗi. Thay đổi tương thích phải cập nhật caller và kiểm thử cùng thay đổi; không coi menu ẩn hoặc UUID là quyền truy cập. Một thao tác ghi đi qua validation → quyền → transaction/RPC → audit/snapshot; không tạo đường ghi bỏ qua nghiệp vụ.

| Luồng | Nguồn hiện hành |
|---|---|
| Google, liên kết phụ huynh và thu hồi | [Thiết kế danh tính](PARENT_IDENTITY_DATABASE_DESIGN.md), [runbook](PORTAL_GOOGLE_GRANTS_ROLLOUT.md) |
| CSATOJ grants/accounts | [Contract phụ huynh](CSATOJ_PARENT_DATA_CONTRACT.md), [hướng dẫn kết nối](PORTAL_DEPLOYMENT_STEP_BY_STEP.md) |
| Database và migration | [Database README](../database/README.md), [kiến trúc](ARCHITECTURE.md) |
| Email, quota và tác vụ nền | [Tích hợp](FUTURE_INTEGRATIONS.md), [vận hành](FREE_TIER_OPERATIONS.md) |

Mã hiện hành dùng Google/claim và migration30–34 cho danh tính, hồ sơ/thu tiền và OJ; lookup27/provisioning26 là lịch sử đã ngừng. Kiểm cấu trúc, grants, dependency và registry thực tế thay vì suy từ số migration lớn nhất hoặc mô tả cũ. Không chạy lại migration/reset lịch sử.

## Thực hiện

1. Đọc hợp đồng, RPC/bảng, quyền và kiểm thử liên quan; dùng fixture hoặc database thử tách biệt.
2. Giữ lịch sử, snapshot và giá trị theo ngày hiệu lực; kỳ đã chốt dùng điều chỉnh có audit.
3. Migration đã phát hành giữ nguyên. Nếu cần schema mới, thêm migration sau số cuối thực tế và kiểm toàn bộ phụ thuộc/nâng cấp.
4. Kiểm quyền/chéo đối tượng, validation, retry/idempotency, revision và tranh chấp đồng thời theo tác động của thay đổi.
5. Cập nhật tài liệu sở hữu contract và bằng chứng môi trường. Bàn giao phần chưa nghiệm thu thay vì suy từ mock hoặc CI.

Service role chỉ ở server và không thay kiểm quyền. Liên kết phụ huynh một–một được cưỡng chế ở DB; lỗi không lộ tài khoản chủ. OJ kiểm quyền/revision trước và sau fetch, thu hồi không dùng dữ liệu cũ. Không bật email hoặc tạo tác vụ gửi mới ngoài phạm vi đã duyệt. SEC-01/SEC-02 và MAIL-01/MAIL-02 tiếp tục theo dõi tại PROJECT_STATUS.

## Kiểm thử và phát hành

Chạy bộ kiểm tra trong CONTRIBUTING, gồm database/API với PGlite và PostgreSQL native trên Windows. Ghi rõ ca skipped; test tranh chấp và restore chạy ở môi trường thử. API tests tự đặt `APP_ORIGIN` trùng fixture, không nới Origin/TLS/RLS để chữa lỗi cấu hình.

Auth, Storage, OJ và backup cần nghiệm thu riêng trên môi trường được phép. Migration/ghi dữ liệu production, gửi email và phát hành cần ủy quyền đúng phạm vi. Việc cấu hình và triển khai Vercel do chủ hệ thống thực hiện; CI không chạy migration hoặc deploy. Khi lỗi, giữ dữ liệu/hàng đợi/audit và chuẩn bị sửa bù hoặc phiên bản ứng dụng tương thích.
