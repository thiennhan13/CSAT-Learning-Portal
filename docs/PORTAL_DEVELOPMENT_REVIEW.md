# Đối chiếu phạm vi Portal

Bản nghiên cứu trước triển khai đã được thay bằng tài liệu hiện hành dưới đây. Không dùng mô tả baseline cũ để khôi phục lookup, mô hình nhiều–nhiều, adapter bindings hoặc mặc định người chưa có role là tutor.

| Phạm vi đã chốt | Đã có trong mã | Nguồn và phần cần kiểm tiếp |
|---|---|---|
| Google, một phụ huynh/một số/một con | Migration 30/33, claim/contact atomic, revision/audit và reader hiện hành | [Danh tính/database](PARENT_IDENTITY_DATABASE_DESIGN.md); nghiệm thu phiên thật, tranh chấp/chuyển/khóa |
| Tách ba cổng, giữ phiên | Auth routing dùng chung, refresh cookie, API/RPC/RLS; Google nhân sự về cổng nhân sự | [Quyền/URL](PORTAL_ACCESS_AND_ROUTES.md); nghiệm thu ba vai trò |
| Kết nối học sinh CSATOJ | Migration 32/33, exchange/receipt/accounts, mapping/revision/quota | [Contract phụ huynh](CSATOJ_PARENT_DATA_CONTRACT.md), [runbook](PORTAL_GOOGLE_GRANTS_ROLLOUT.md); OJ thật còn chờ |
| Trang phụ huynh | Palette/nền trắng/menu trái, lịch lượt nộp ô vuông, ba chỉ số, tiến độ pixel và bản đồ mobile | [Quyết định UI](DECISIONS.md), [audit](PARENT_UI_AUDIT.md); không còn chọn nhiều con |
| Gia sư/học phí | Certificates, avatar registry, gia sư thu đủ dư nợ chứng từ theo phân công hiện tại | [Hồ sơ](TUTOR_PROFILES_20260923.md), [học phí](BILLING_LOGIC.md); nghiệm thu Storage/ledger thật |
| Website và release | URL tiếng Anh, catalog đội ngũ chọn lọc, package nội bộ và CI | [Website](PUBLIC_WEBSITE.md), [release](RELEASES.md); public/release mới chưa thực hiện |

Trạng thái theo môi trường và backlog duy nhất nằm tại [PROJECT_STATUS](PROJECT_STATUS.md). [ARCHITECTURE](ARCHITECTURE.md) sở hữu bản đồ module, [CONTRIBUTING](../.github/CONTRIBUTING.md) sở hữu quy trình làm việc. Tài liệu đối chiếu này không cấp quyền chạy reset, migration hoặc phát hành.

Không thêm đăng nhập học sinh Portal, thanh toán ngân hàng, email báo cáo phụ huynh, CMS hoặc tái cấu trúc toàn hệ thống từ backlog. Những việc đó cần yêu cầu/quyết định riêng.
