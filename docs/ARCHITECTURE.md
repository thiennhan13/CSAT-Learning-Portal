# Kiến trúc CSAT Learning Portal

Một ứng dụng Next.js/React phục vụ website công khai và ba cổng admin, gia sư, phụ huynh. Supabase cung cấp Auth, PostgreSQL/RPC/RLS và Storage; Vercel chạy ứng dụng. Node.js 24 là runtime đã chốt. Phiên bản dependency đọc từ package/lockfile; trạng thái triển khai đọc [PROJECT_STATUS](PROJECT_STATUS.md).

## Bản đồ website và quyền truy cập

| Khu vực | Route | Quyền/nguồn |
|---|---|---|
| Công khai | `/`, `/roadmap`, `/roadmap/[program]`, `/self-study`, `/enroll`, `/team`, `/achievements`, `/posts`, `/posts/[slug]`, `/free-resources`, `/privacy-policy` | Catalog/nội dung đã duyệt; sitemap chỉ chứa trang public |
| Đăng nhập | `/login`, `/auth/callback` | Google phụ huynh hoặc Auth nhân sự; không lập chỉ mục |
| Admin | `/admin/**` | Admin do máy chủ xác minh |
| Gia sư | `/tutor/**` | Tutor có hồ sơ hoạt động; nghiệp vụ kiểm phân công/ownership |
| Phụ huynh | `/parents` | Google đủ điều kiện; chưa liên kết thấy nhập số, bị khóa thấy trạng thái, active đọc một con |
| Bản đồ lớp | `/parents/roadmap/[classId]` | Auth/parent active, học sinh/lớp và giáo án công bố |
| Chuyên đề | `/parents/topics/[slug]` | Kiểm quyền hiện hành và chủ đề thuộc giáo án được phép trước đọc Markdown |
| API | `/api/**` | Tự kiểm phiên, vai trò, Origin và đối tượng; không dựa vào việc trang đã qua proxy |

URL chuẩn tiếng Anh; URL cũ và `/parent/**` có alias 308 tại `lib/route-aliases.json`/`next.config.ts`. Slug công khai tách khóa nội dung Markdown. [Ma trận quyền và URL](PORTAL_ACCESS_AND_ROUTES.md).

## Phân chia trách nhiệm

| Tầng | Nơi sửa | Trách nhiệm |
|---|---|---|
| Route/layout | `app/` | Điều phối trang, metadata, đọc dữ liệu được phép |
| Giao diện | `components/`, UI trong `features/` | Hiển thị/tương tác/trạng thái; không tự cấp quyền |
| Nghiệp vụ | `features/`, `lib/`, API/Actions | Contract/validation, Auth/Origin/phạm vi, gọi RPC và ánh xạ lỗi |
| Database | `database/migrations/` | Quyền, transaction, revision, audit, snapshot, idempotency và read models |
| Tích hợp | `lib/supabase/`, OJ/profile/email modules | Service role server-only, Storage/provider và giới hạn tác động |
| Nội dung | `lib/public-*.ts`, curriculum JSON, `content/`, media chọn lọc | Catalog/nội dung đã duyệt; độc lập dữ liệu cá nhân vận hành |

Đọc caller và RPC thực tế trước khi thay đổi. Không di chuyển đồng loạt module hoặc tách nhiều dịch vụ nếu chưa được giao.

## Danh tính và phiên

`lib/auth-routing.ts` dùng chung trong proxy, callback và login. Admin/tutor ưu tiên trước Google; user không có vai trò hợp lệ về `/access-denied`. `current_tutor_id` kiểm hồ sơ tutor hoạt động. API và RPC kiểm lại quyền hiện hành theo thao tác.

`proxy.ts` refresh cookie và giữ cookie trên redirect. Phiên còn hợp lệ mở `/login`, kể cả `?role=tutor`, sẽ về đúng cổng; query chỉ chọn form cho khách. Đăng xuất kiểm Origin và kết thúc phiên trên thiết bị hiện tại.

Google phụ huynh dùng Supabase SSR/PKCE: API auth kiểm Turnstile/budget → callback đổi code → xác định cổng theo vai trò. `parentSession()` xác thực Auth và `parent_access`; nhập số gọi `claim_parent_phone`. `parent_accounts.phone` là nguồn khớp, `parent_student_links` và `parent_identity_links` cưỡng chế một–một. Admin nhập/sửa qua `admin_save_student`/`admin_save_parent`; chuyển/khóa có revision/lý do/audit.

Migration 30 tạo identity/contact atomic; 33 siết vai trò hiện hành ở RPC/RLS. Lookup/provisioning lịch sử đã bị thu hồi. [Mô hình danh tính](PARENT_IDENTITY_DATABASE_DESIGN.md).

## Luồng dữ liệu nghiệp vụ

```mermaid
flowchart LR
    U[Trang theo vai trò] --> N[API hoặc Server Action]
    N --> A[Validation, Auth, Origin, phạm vi]
    A --> R[RPC và RLS]
    R --> D[Dữ liệu, audit, snapshot]
    N --> S[Storage avatar]
    N --> O[CSATOJ qua server adapter]
```

| Miền | Bảng/nguồn chính | Bất biến |
|---|---|---|
| Con người | students, tutors, parent_accounts, parent_student_links, parent_identity_links | Không ghép quyền bằng tên/email; nguồn số chuẩn; một–một |
| Lớp/lịch | classes, class_students, class_enrollments, sessions; tutor/fee history | Enrollment/phân công/giá theo ngày hiệu lực và roster |
| Điểm danh | session_attendance, roster/fee verification | Snapshot, không sửa trực tiếp dữ liệu đã chốt |
| Kế toán | billing_periods/sessions/items, adjustments, payments/payment_events | Chốt atomic, chứng từ gốc giữ nguyên, điều chỉnh và thu/hoàn qua ledger |
| Học tập | templates/defaults, learning_records/history, reviews/corrections | Nháp/công bố, revision và giáo án hiệu lực |
| Gia sư | tutor_public_profiles, tutor_avatar_assets | Ownership/revision, lưu hiển thị ngay, ảnh đang dùng không bị cleanup |
| Đăng ký | consultation_requests, consultation_status_history | Intake v2 lưu chung, request ID/revision/audit; không tạo email |
| OJ | student_oj_accounts, oj_connection_operations, class organizations/session contests | Grant revision tách Portal revision, pending không cấp dữ liệu |
| Nội bộ | csat_internal schema_migrations, budgets/operation results | Không mở bảng nội bộ trực tiếp cho client |

SQL là nguồn schema/chữ ký hàm; type trong ứng dụng không chứng minh DB môi trường đã đúng. [Database workflow](BACKEND_WORKFLOW.md), [học phí](BILLING_LOGIC.md).

### CSATOJ

Adapter server-only dùng exchange/receipt/accounts. Lưu operation UUID/digest trước HTTP; mapping unique student và instance/profile. Timeout phục hồi receipt cùng UUID, không thử mù hoặc nâng grant revision. Context RPC kiểm actor, roster buổi và grant; kiểm quyền trước/sau fetch.

`ParentOJProvider` chia sẻ summary/activity/contests và controller theo nguồn. Summary tải mới một lần mỗi mount cổng phụ huynh; lịch sử/năm/buổi tải theo thao tác, không polling. Giữ nội dung cũ khi tải/lỗi mạng, nối trang tiếp theo, bỏ phản hồi cũ khi đổi buổi; thu hồi quyền dọn dữ liệu OJ. Ô ngày cố định 12 tháng; lịch năm có state riêng. Thiếu dữ liệu giữ null.

Mapping lớp–organization/buổi–contest thuộc Portal; không suy roster lịch sử từ membership hiện tại. [Contract phụ huynh](CSATOJ_PARENT_DATA_CONTRACT.md), [runbook](PORTAL_GOOGLE_GRANTS_ROLLOUT.md).

### Lộ trình và chuyên đề

Curriculum JSON → template/default → giáo án lớp → bản công bố cho phụ huynh. Mã A/B/AB/C/E/PREVOI/K theo migration 25; nội dung C/D giữ khóa lịch sử. Tiến độ lớp dùng số buổi completed đã kết thúc / số nội dung hiệu lực, tối đa 100%, không chứng nhận thành thạo.

`parent_portal` trả projection được phép → `ParentPortalView`. Thứ tự: tổng quan → Nhịp luyện tập → Nhận xét → Lộ trình → Buổi học → CSATOJ → Đồng hành cùng con (gia sư/học phí/định hướng lớp). Mobile đọc danh sách và mở bản đồ lớp riêng; desktop giữ bản đồ trong báo cáo.

43 chủ đề/54 bài tại `content/parent-topics/`, metadata trong `lib/parent-topic-catalog/`. Server kiểm quyền trước đọc bài, Shiki render server-only; nội dung tĩnh có thể cache nhưng Auth/ngữ cảnh học sinh không cache chung. Private/no-store/noindex; file tracing đóng gói Markdown, không công khai qua sitemap. [Chuyên đề](PARENT_TOPICS.md).

### Hồ sơ, ảnh và website

Hồ sơ Portal ghi qua API/RPC có revision/audit; certificates đã có trong migration 31. Avatar multipart → kiểm quyền/ảnh qua Sharp → Storage → lưu registry/profile → cleanup sau thành công. Bucket public để xem, client không ghi trực tiếp. [Hồ sơ](TUTOR_PROFILES_20260923.md).

Danh mục `/team` là `lib/public-team.json` đã biên tập, độc lập bảng tài khoản/hồ sơ nội bộ. Đổi trạng thái gia sư cần cập nhật danh mục và phát hành lại, không tuyên bố đồng bộ DB tự động.

Public catalog tại `lib/public-courses.ts`, nội dung roadmap/outcomes và public posts/achievements. `/self-study` dùng snapshot/diagrams riêng, không thay giáo án công bố hay đồng bộ năng lực học sinh. [Website](PUBLIC_WEBSITE.md), [bản đồ kiến thức](KNOWLEDGE_MAP.md).

## Ranh giới giao diện và vận hành

Giữ Archivo; CSS public trong scope public, Portal có layout/palette riêng và nền phụ huynh trắng. Media tối ưu được chọn; prototype/log/ảnh QA ngoài runtime/Git. Listener/observer/rAF dọn khi unmount; giữ bàn phím/reduced motion/no-JS theo tính năng. [Design system](PUBLIC_UI_DESIGN_SYSTEM.md).

Turnstile chỉ ở login, server Siteverify kiểm token/hostname/action. CSP Report-Only; Bot Protection Log theo quyết định hiện hành. Không tự enforce/nới quyền. [Bảo mật](../SECURITY.md), [CAPTCHA](LOGIN_CAPTCHA.md).

Cron trong vercel.json là `0 1 28 * *` UTC (08:00 Việt Nam), chỉ nhắc/tổng hợp khi được bật. Intake v2 không tạo mail, MAIL-01/02 còn mở. [Email/vận hành](FREE_TIER_OPERATIONS.md).

Test/preview dùng dữ liệu giả, Edge local/Chromium CI. Script audit/maintenance/email/avatar phải đọc chế độ và môi trường trước chạy; preview/dry-run không thay quyền apply/send. Reset một lần 04/11 đã xong, không là bước deploy. [Biên bản](DATABASE_REINITIALIZATION_20261104.md).

## Tài liệu và quy trình

DECISIONS giữ lựa chọn, PROJECT_STATUS giữ bằng chứng/backlog, tài liệu này giữ kiến trúc. [CONTRIBUTING](../CONTRIBUTING.md) quy định nhánh, kiểm thử và bàn giao; [CI](CICD_SETUP.md) chạy kiểm tra, [RELEASES](RELEASES.md) quản lý version/gói/tag. Vercel Git có thể deploy độc lập CI; deployment không tự áp SQL hoặc chứng minh nghiệm thu nghiệp vụ.
