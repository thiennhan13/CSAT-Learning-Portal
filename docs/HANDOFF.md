# Tiếp nhận công việc

Nguồn chính thức: `thiennhan13/CSAT-Learning-Portal`, nhánh `main`. Đọc [AGENTS](../AGENTS.md) và kiểm remote/status/diff trước khi làm; không suy repository từ tên thư mục máy.

## Thứ tự đọc

1. [README](../README.md), [SECURITY](../SECURITY.md): chạy local, phạm vi dữ liệu và quyền.
2. [PROJECT_STATUS](PROJECT_STATUS.md): đã có trong mã, bằng chứng theo môi trường và việc còn lại.
3. [DECISIONS](DECISIONS.md): quyết định người dùng đã chốt.
4. [ARCHITECTURE](ARCHITECTURE.md), rồi [frontend](FRONTEND_WORKFLOW.md) hoặc [backend](BACKEND_WORKFLOW.md).
5. Tra tài liệu chuyên đề tại [danh mục](README.md); không nạp toàn bộ lịch sử.

## Ưu tiên hiện tại

- Nghiệm thu thật ba vai trò, Google/CAPTCHA, liên kết và thu hồi; mã và DB đã có, không triển khai lại từ đầu.
- Kiểm OJ thật theo [contract phụ huynh](CSATOJ_PARENT_DATA_CONTRACT.md): một lớp/hai contest, lịch lượt nộp, hạng và thu hồi/revision.
- Nghiệm thu avatar, điểm danh, chốt/thu tiền và intake theo backlog PROJECT_STATUS.
- Chuẩn bị công khai repo và release mới theo [RELEASES](RELEASES.md); không tự đổi visibility hoặc phát hành trong nhiệm vụ khác.

Supabase production đã áp đến 35 ngày 07/11/2026 sau backup/phục hồi/diễn tập, kiểm bảo toàn dữ liệu và quyền. Reset/nhập lớp mẫu và 10 hồ sơ/avatar đã thực hiện; tám hồ sơ chưa khớp chờ admin. Không chạy lại reset/migration hoặc nhập trùng. Bằng chứng chi tiết ở [biên bản dữ liệu](DATABASE_REINITIALIZATION_20261104.md) và PROJECT_STATUS.

## Nơi sửa thường dùng

Lưu trữ/Xóa hoàn toàn dùng migration 35 và `lib/account-removal.ts`; migration đã áp production, nghiệm thu Auth/Storage thật còn chờ. Đọc [chính sách và cách thử lại](PARENT_IDENTITY_DATABASE_DESIGN.md#lưu-trữ-xóa-hoàn-toàn-và-đối-soát) trước xử lý tài khoản. Trang chi tiết lớp đã tách ba cụm và hook snapshot trong `features/classes/`; giữ cả các thay đổi module đã có khi tiếp tục.

| Phạm vi | Nguồn |
|---|---|
| Tên/giá/đối tượng lớp công khai | [Catalog đã duyệt](PUBLIC_COURSE_CATALOG.md), `lib/public-courses.ts`. Trang đăng ký và trang chi tiết lộ trình cùng đọc danh mục này. |
| Diễn giải/mục tiêu lộ trình | `lib/public-roadmap-content.ts`, `lib/public-course-outcomes.ts` |
| Giáo trình | `lib/learning-curriculum-20260922.json`, template/default và bản công bố của lớp |
| Quyền/đăng nhập | `lib/auth-routing.ts`, `lib/parent-auth.ts`, `lib/business-api.ts`, `proxy.ts`, migration 30/33 |
| Chuyên đề | `content/parent-topics/`, `lib/parent-topic-catalog/`, `lib/parent-topics.ts` |
| OJ | `components/oj/ParentOJPanel.tsx`, `lib/oj-account-api.ts`, migration 32/33 |
| Hồ sơ công khai | `lib/public-team.json`; độc lập hồ sơ gia sư Portal |
| Database/thanh toán | `database/migrations/`, BILLING_LOGIC, PARENT_IDENTITY_DATABASE_DESIGN |

## Cách tiếp tục

Xác minh hành vi qua caller/API/RPC/test, thực hiện trong phạm vi đã giao, hỏi trước thay đổi lớn. Người dùng yêu cầu commit/push thì được dùng main; việc khác dùng nhánh `codex/<muc-tieu>`. Kiểm chứng và bàn giao theo [CONTRIBUTING](../CONTRIBUTING.md). Quy trình CI không tự cấp quyền production.
