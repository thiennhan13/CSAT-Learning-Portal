# Cấu trúc hệ thống CSAT Portal

Điều hướng dùng chung `lib/auth-routing.ts` tại proxy, callback và hai cổng nhân sự. Vai trò nhân sự được ưu tiên trước danh tính Google. API kiểm vai trò trước đọc dữ liệu, RPC và RLS kiểm lại quyền theo đối tượng. Migration 33 siết quyền danh tính, 34 bổ sung URL cho tiếp nhận đơn. [Quyền, URL và triển khai](PORTAL_ACCESS_AND_ROUTES.md).

## Hướng danh tính và tích hợp CSATOJ

Schema19/21/22/29–32 đã áp Supabase hiện tại03/11/2026; 33–34 áp ngày06/11 sau sao lưu/diễn tập. Quyền lookup cũ đã bị thu hồi trong DB. Mười hồ sơ/avatar đã nhập và kiểm checksum04/11; nghiệm thu phiên thật ba vai trò, OJ và thao tác Storage còn theo [PROJECT_STATUS](PROJECT_STATUS.md). Không chạy lại reset hoặc suy trạng thái production từ cây mã.

Đích đã chốt: Google → số điện thoại khớp hồ sơ phụ huynh → tự liên kết với học sinh; không mã mời/OTP/admin duyệt. Học sinh Portal nối tài khoản OJ bằng mã do admin OJ tạo và admin Portal đổi. Danh tính phụ huynh, quan hệ với học sinh và grant OJ là các lớp độc lập. [Bản đồ database và kế hoạch chuyển đổi](PARENT_IDENTITY_DATABASE_DESIGN.md).

Migration30: `parent_identity_links` nối Auth với parent; unique Auth/parent và unique từng phía parent–student. Contact/student viết qua RPC đồng bộ revision/audit; direct writes bị thu hồi. `parent_access` và `parent_portal` thay lookup; proxy refresh, callback PKCE và logout dùng Supabase SSR. Google không thay staff role. Migration31 mở rộng certificates và tutor receipts, giữ ledger/snapshot/đơn giá theo ngày.

Trang `/login` tiếp tục phiên đã được `getUser` xác thực và dùng `portalRole`/`portalHome` để về đúng cổng admin, gia sư hoặc phụ huynh; tài khoản không có vai trò hợp lệ về `/access-denied`. Quyền hiện hành được đọc lại tại đích, gồm hồ sơ gia sư hoạt động và liên kết phụ huynh chưa nối/bị khóa. Cookie Auth được Supabase SSR lưu lâu dài và refresh qua proxy; không lưu số/token vào storage tùy biến. `/login?role=tutor` chọn form nhân sự khi chưa có phiên, không đổi vai trò của phiên đang đăng nhập. Google của nhân sự vẫn về cổng nhân sự. Đăng xuất kết thúc phiên local; không bảo đảm tiếp tục khi browser đã xóa cookie hoặc Auth đã thu hồi phiên.

Migration32: `student_oj_accounts`, `oj_connection_operations`, `oj_class_organizations`, `oj_session_contests`; quota nội bộ theo instance. Operation UUID/digest lưu trước HTTP, receipt phục hồi; mapping pending không đọc. `oj_account_context` service-only tái kiểm actor trong Auth/DB, không lộ roster peers. Read/manage key tách riêng; kiểm instance/schema/grant và quyền trước/sau fetch. Thu hồi parent độc lập grant OJ. Giao diện tải theo phần và thao tác, không polling. Mã cũ28 giữ lịch sử migration nhưng các RPC cũ bị thu hồi.

Reset độc lập migration. Quyết định04/11 thay phạm vi giữ lớp03/11: giữ Auth/tutors/hồ sơ/Storage/intake/catalog/registry/audit, xóa lớp/học sinh/phụ huynh/liên kết/phát sinh rồi nhập lớp mẫu. `portal-reinitialize.cjs` dùng manifest tường minh, backup đã phục hồi/diễn tập đúng hash, shared business/identity/OJ lock và khóa bảng ứng dụng; Auth/Storage chỉ khóa đọc. Reset và nhập qua RPC commit cùng transaction, so fingerprint bảo toàn; upload ảnh qua Storage trước, registry ready chỉ được RPC chuyển attached. Không thay schema hoặc chạy lại migration. Activity reset03/11 giữ mục đích riêng; CLI reset rộng cũ vẫn bị chặn. [Bằng chứng và phạm vi](DATABASE_REINITIALIZATION_20261104.md).

Một ứng dụng Next.js phục vụ website công khai và admin/gia sư/phụ huynh. Không cần tách dịch vụ hoặc repository chỉ để chia frontend/backend. Trạng thái triển khai ở [PROJECT_STATUS](PROJECT_STATUS.md), quy trình ở [frontend](FRONTEND_WORKFLOW.md) và [backend](BACKEND_WORKFLOW.md).

Workspace OJ kiểm cấu hình tại máy chủ và chỉ trả boolean `connection_ready` cho admin, không trả giá trị env/key. UI cảnh báo và chặn lưu kết nối khi cấu hình chưa hợp lệ; API vẫn kiểm lại độc lập trước ghi pending/gọi OJ. Boolean không xác nhận kết nối mạng hoặc grant. Nút Lưu kết nối thực hiện exchange rồi lưu mapping, retry giữ UUID/mã và Kiểm tra kết quả phục hồi qua receipt.

Trang phụ huynh đặt lịch lượt nộp ngay sau hồ sơ học sinh, trọn bề ngang vùng nội dung. `ParentOJProvider` chia sẻ state/request controller giữa `ParentOJActiveDays`, `ParentOJActivity` và `ParentOJPanel`; tải summary mới một lần khi mở cổng. Lịch hoạt động, lịch sử thi và kết quả buổi có trạng thái chờ riêng. Giữ nội dung đang đọc khi tải, nối trang tiếp theo, bỏ phản hồi của buổi đã đổi và dọn dữ liệu OJ khi mất quyền. Ô hồ sơ dùng `summary.data.activity.active_days` của12 tháng gần nhất; lịch dùng state `activity` riêng cho kỳ được chọn. Tổng bài đã thử/giải đúng lấy từ summary tích lũy, lặp cùng nguồn ở Nhịp luyện tập và Kết quả CSATOJ. `kind=activity&year` chỉ đổi lịch/lượt nộp trong kỳ. Chi tiết rating mở sẵn; thu hồi xóa cả3 vùng, thiếu dữ liệu không giả0. Staff giữ lazy load/làm mới/tổ chức. [Contract và trạng thái OJ](CSATOJ_PARENT_DATA_CONTRACT.md).

## Bản đồ website và quyền truy cập

Bản đồ này mô tả route trong mã, không xác nhận đã phát hành. Trạng thái môi trường ở [PROJECT_STATUS](PROJECT_STATUS.md); component và nội dung công khai ở [PUBLIC_WEBSITE](PUBLIC_WEBSITE.md).

| Khu vực | Route chính | Quyền và dữ liệu |
|---|---|---|
| Công khai | `/`, `/roadmap`, `/roadmap/[program]`, `/self-study`, `/enroll`, `/team`, `/achievements`, `/posts`, `/posts/[slug]`, `/free-resources`, `/privacy-policy` | Catalog/nội dung đã duyệt; sitemap chỉ lấy `publicPagePaths` |
| Đăng nhập | `/login`, `/auth/callback` | Google phụ huynh hoặc Auth staff; không lập chỉ mục |
| Báo cáo phụ huynh | `/parents` | Auth + liên kết active; chưa liên kết vào bước nhập số; một học sinh |
| Bản đồ lớp | `/parents/roadmap/[classId]` | Kiểm lại Auth/liên kết/học sinh và giáo án lớp đã công bố; private/no-store/noindex |
| Chuyên đề | `/parents/topics/[slug]` | Quyền phụ huynh hiện hành; không đưa nội dung riêng tư vào sitemap |
| Quản trị | `/admin/**`, gồm `/admin/oj` | Admin; quản lý hồ sơ/lớp/liên kết/ledger có revision và audit |
| Gia sư | `/tutor/**` | Auth, ownership/phân công và RPC tương ứng |
| API | `/api/**` | Kiểm phiên, vai trò, Origin và phạm vi độc lập với menu/trang |

Trong `/parents`: tổng quan → Nhịp luyện tập → Nhận xét → Lộ trình → Buổi học → Kết quả CSATOJ → Đồng hành cùng con (gia sư, học phí, định hướng lớp). Bản đồ lớp và chuyên đề là trang đọc riêng; không thêm mục menu trùng hoặc đưa chúng vào sitemap công khai.

## Phân chia trách nhiệm

| Tầng | Trách nhiệm | Ranh giới |
|---|---|---|
| Route/layout/component | Trang, dữ liệu để hiển thị, responsive, tương tác và accessibility | Không thay Auth/quyền/transaction |
| API/Server Action | Validation, phiên/Origin/phạm vi, gọi nghiệp vụ và ánh xạ lỗi | Không tin client/UUID/menu ẩn |
| Contract/read model | Request/response, enum, revision, draft/published, null và lỗi | Giữ tương thích khi mở rộng |
| RPC/RLS/PostgreSQL | Quyền, ghi atomic, audit/snapshot và dữ liệu hiệu lực | Không bỏ qua qua helper ghi trực tiếp |
| Storage/tích hợp | Avatar/outbox/email và API bên ngoài khi được bật | Service key chỉ server, tác động thật đúng quyền |

proxy.ts định tuyến/làm mới phiên, không thay quyền API/database. app/(auth) là route group không tạo tiền tố URL.

CAPTCHA đăng nhập: server page `/login` chỉ truyền public presentation từ `lib/login-captcha.ts`; `components/auth/LoginCaptcha.tsx` quản lý script/widget theo vai trò. Hai API `/api/parents/auth` và `/api/auth/login` gọi Siteverify trước nghiệp vụ, đối chiếu hostname APP_ORIGIN và action riêng; secret không đi vào client/Supabase/DB. Bật qua biến môi trường, không migration, không thêm CAPTCHA cho tiếp nhận đơn. Xem [hướng dẫn cấu hình và nghiệm thu](LOGIN_CAPTCHA.md).

Module service Supabase có guard `server-only`; API dùng service role vẫn phải kiểm tra quyền/phạm vi trước RPC. Header bảo vệ cấu hình trong `next.config.ts`; CSP đang Report-Only, không có collector lưu URL riêng tư và không dùng nonce làm mất static rendering. CSS primitives của shadcn được giữ nguyên ở `app/styles/ui-primitives.css` kèm giấy phép, không cần CLI shadcn trong runtime. Bốn luồng xuất Excel tải SheetJS bằng dynamic import khi người dùng bấm, nội dung báo cáo và quyền lấy dữ liệu giữ nguyên. Trạng thái local/production của gói này nằm ở PROJECT_STATUS.

## Website công khai: dữ liệu đến giao diện

```mermaid
flowchart LR
    C[Catalog tuyển sinh] --> P[Trang Next.js]
    K[Giáo trình đã duyệt] --> R[Diễn giải / mục tiêu học]
    R --> P
    H[Catalog thành tích / bài viết] --> P
    P --> U[HTML / ảnh tối ưu / tương tác]
    U --> F[Đồng ý và Đăng kí ngay]
    F --> L[API intake / RPC lưu đơn]
    U --> M[Học liệu: sao chép / liên hệ]
```

- Catalog lib/public-courses.ts sở hữu A/B/C/E/K, facts/giá/đối tượng/ảnh/hashtag; JSON curriculum quyết định mã/tên/thứ tự, lib/public-roadmap-content.ts diễn giải, lib/public-course-outcomes.ts giữ mục tiêu học.
- RoadmapCourseSection/CourseKnowledge render tổng quan; FlagshipCourseSection giữ riêng một mục E. CourseDetailContent/CourseStageNavigation/CourseOutcomes render chi tiết; native disclosure/mũi tên chỉ điều hướng, không ghi tiến độ.
- C là tên công khai của toàn bộ C/D và các lớp nâng cao tương lai; giữ 19 chủ đề C01–D07, scope CD, template và lớp quản lý hiện có. A+B chỉ gộp nội bộ; public tách A/B. E tuyển chọn từ lớp C khi đủ năng lực và đạt bài thi riêng, không bắt buộc hoàn thành toàn bộ lớp C, không map vào voi/PreVOI. K chọn nguồn chéo chương trình là thiết kế tương lai, chưa triển khai.
- /enroll đọc query course theo whitelist. CTA từ lớp truyền mặc định; route lớp có ưu tiên hơn query. PublicConsultation dùng schema intake v2, consent và API `/api/consultations` → `submit_registration`; có cấu hình tắt/lỗi và idempotency. Đơn đăng ký mới không tạo outbox/email. Học liệu giữ luồng xem lại/sao chép/liên hệ.
- /achievements là static route, lib/public-achievements.ts và WebP responsive dựng sẵn; tách hồ sơ Portal, không API/CMS. /posts lấy lib/public-posts.ts; /team dùng chung TutorShowcase.
- /free-resources tái dùng PracticeVideo/form frontend. Footer/dock lấy lib/public-contact.ts. /login là switch Phụ huynh/Gia sư dùng handler riêng, /tutor qua proxy rồi redirect nếu chưa có phiên.
- `/self-study` giữ dữ liệu/quan hệ của project `csat-roadmap`; JSON/SVG gốc tại `public/self-study`, SVG trình bày Sổ tay được sinh riêng tại `public/self-study/notebook` và ánh xạ qua `lib/self-study-diagrams.json`. Markup/runtime scoped qua `SelfStudyRoadmap`; React effect dọn fetch/listener/observer khi rời trang. Snapshot public độc lập curriculum và thư viện bài phụ huynh, không API hoặc trạng thái học sinh. [Nguồn và hành vi](KNOWLEDGE_MAP.md).

Bản đồ route/component và hành vi ở [PUBLIC_WEBSITE](PUBLIC_WEBSITE.md); nội dung tuyển sinh ở [catalog](PUBLIC_COURSE_CATALOG.md). Không để tài liệu kiến trúc thành nhật ký chỉnh màu/kích thước.

## Ranh giới UI và tài nguyên

CSS public scope .csat-public; font toàn hệ thống Archivo. PublicHeader tái dùng menu tại login/ParentShell, nội dung nghiệp vụ nằm ngoài scope marketing.

Trang chủ giữ `HomeExperience` và `TutorShowcase` ở máy chủ; `HomeLearningWidgets` sở hữu hai phần tương tác, `TutorHeroMotion` chỉ quản lý chuyển động quanh nội dung truyền qua children. SVG `CodeIcon` không bắt buộc client. Không chuyển cả cây nội dung tĩnh thành client chỉ vì một phần có hook. `Reveal` dùng geometry từ IntersectionObserver để tránh đọc layout rồi ghi class lặp lại khi hydrate.

CSS riêng học liệu/video nằm trong `learning-practice.css`, chỉ nhập ở trang học liệu; CSS theme E nhập tại phần E và danh mục đăng ký. Các selector dùng chung giữ ở stylesheet chung; kiểm tra điều hướng hai chiều để tránh giao diện phụ thuộc thứ tự tải CSS. Bóng đèn dùng cùng một WebP nhỏ cho ảnh và mask để tái sử dụng cache, ảnh hero eager/fetchPriority high.

`RoadmapExperience` dựng hero, mô tả lớp và `CourseKnowledge` trên server. `RoadmapSelection` giữ provider không thêm DOM, bộ chọn, context tư vấn và các liên kết chi tiết đọc lựa chọn hiện hành; nội dung server đi qua children, không nhập vào cây client. `RoadmapAssembly` sở hữu riêng hiệu ứng ghép biểu tượng. Query/hash, khôi phục lịch sử và focus vẫn do client xử lý; tổng quan không cần đọc query ở server và tiếp tục được prerender tĩnh.

`roadmap-detail-base.css` chỉ nhập ở route chi tiết trước các override `course-detail.css`; CSS tổng quan, reset, token và shell giữ phạm vi cũ. CSS select/intake vẫn nằm trong stylesheet chung: thử tách riêng đã tăng request và FCP ở tổng quan nên không giữ. Không xóa rule theo Coverage một lần tải hoặc trì hoãn CSS thiết yếu. Khi đổi ranh giới component, kiểm tra CSS của bản production build và điều hướng client vì chunk có thể được Next gộp hoặc prefetch.

CoursePosterPreview: tổng quan interactive=false trả ảnh/div tĩnh, chi tiết/đăng ký mở native dialog và fallback WebP khi no-JS. CSS trigger relative chỉ khớp ảnh không phải background; description-band giữ absolute independent thứ tự tải chunk. Ảnh lớn chỉ dựng khi mở, không API/scroll lock.

PublicSectionNavigation là hai nút fixed overlay, không dành cột; đến section/header liền kề. Reveal/listener/observer/rAF dọn khi đổi route. PracticeVideo dừng ngoài viewport/tab ẩn, fallback poster/no-JS/reduce. Style và trạng thái đọc ở [design system](PUBLIC_UI_DESIGN_SYSTEM.md)/[motion](UI_MOTION_WORKFLOW.md).

Runtime chỉ chứa media tối ưu đã chọn; raw source, prototype và công cụ local ngoài Git/gói build. Không import scratch/internal để chạy ứng dụng.

SEO public dùng domain chuẩn và helper `lib/public-seo.ts`; sitemap/llms lấy catalog, JSON-LD render server qua `lib/public-structured-data.ts`, ảnh chia sẻ là PNG tĩnh. Không đưa chuyên đề/hồ sơ private vào sitemap, llms hoặc schema. Metadata/noindex không thay quyền API/RPC. Xem [SEO và Search Console](PUBLIC_SEO.md).

## Luồng nghiệp vụ

```mermaid
flowchart LR
    U[Trình duyệt theo vai trò] --> N[Next.js API / Actions]
    N --> A[Validation / phiên / quyền]
    A --> R[PostgreSQL RPC / RLS]
    R --> D[Dữ liệu / audit / snapshot]
    N --> S[Storage avatar]
    N --> E[Resend khi được bật]
    V[Cron ngày 28] --> N
```

## Ranh giới quyền

| Vai trò | Cơ chế | Điểm mã cần đọc |
|---|---|---|
| Admin | Supabase Auth; role từ `app_metadata`, API và RPC kiểm tra quyền | `lib/business-api.ts`, `lib/auth-routing.ts`, `lib/supabase/server.ts` |
| Gia sư | Supabase Auth; `tutors.auth_uid`, hoạt động/phân công hoặc quyền lịch sử theo RPC | `app/api/tutor/`, `features/attendance/`, migrations quyền |
| Phụ huynh hiện tại | Google PKCE + phone claim một–một; quyền DB hiện hành, không nhận lookup cookie cũ | `lib/parent-auth.ts`, `app/api/parents/link/route.ts`, `app/parents/page.tsx` |
| Tác vụ máy chủ | Service-role client sau kiểm tra quyền/secret và điều kiện nghiệp vụ | `lib/supabase/service.ts`, email/profile API |

Phụ huynh đăng nhập Google qua Supabase Auth; `parentSession()` xác thực `getUser` và đọc `parent_access`. Tài khoản chưa liên kết nhập số tại `/parents`, API `/api/parents/link` gọi RPC claim atomic; các reader kiểm liên kết active hiện hành. Số tự nhập chưa được xác minh sở hữu, SEC-02 vẫn mở. Lookup27 và RPC phiên theo số là lịch sử đã thu hồi, không dùng làm đường truy cập. Gia sư/admin giữ Auth; budget đăng nhập vẫn kiểm tại máy chủ/DB.

Hai bảng nội bộ `csat_internal.auth_attempts` và `csat_internal.parent_auth_provisioning` bật RLS, không có policy cho client và thu hồi quyền truy cập trực tiếp. Hàm SECURITY DEFINER chạy bằng chủ sở hữu bảng thực hiện nghiệp vụ qua quyền EXECUTE giới hạn; không dùng FORCE RLS để thay cho kiểm tra quyền trong RPC. RLS này bổ sung khả năng chặn client nếu vô tình được cấp quyền bảng sau này, không chặn vai trò BYPASSRLS.

## Dữ liệu theo miền nghiệp vụ

| Miền | Bảng/view tiêu biểu | Bất biến |
|---|---|---|
| Con người | `students`, `tutors`, `parent_accounts`, `parent_student_links` | Không tự ghép người bằng tên; không xóa dây chuyền lịch sử |
| Lớp và lịch | `classes`, `class_students`, `class_enrollments`, `sessions`, lịch sử gia sư/đơn giá | Dùng ngày hiệu lực và roster, không suy từ trạng thái lớp hiện tại |
| Điểm danh | `session_attendance`, `attendance_current`, `session_roster_verifications`, `attendance_fee_verifications` | Snapshot/đính chính; buổi đã chốt không sửa trực tiếp |
| Kế toán | `billing_periods`, `billing_sessions`, `billing_items`, `billing_adjustments`, `payments`, `payment_events` | Chốt thủ công/atomic, thu–hoàn bằng sự kiện, giữ chứng từ gốc |
| Học tập | `learning_templates`, `learning_defaults`, `learning_records`, `learning_history`, `student_reviews` | Nháp/công bố tách riêng, revision và lịch sử |
| Hồ sơ gia sư | `tutor_public_profiles`, `tutor_avatar_assets` (22) | Lưu công bố ngay, ownership/revision, cleanup không xóa ảnh đang dùng |
| Đăng ký/email | `consultation_requests`, `consultation_status_history` (24); outbox cũ (18/19) | Đăng ký v2 không tạo outbox; trạng thái có revision/audit; giữ hàng đợi cũ, không reset job |
| Nội bộ DB | `csat_internal.schema_migrations`, snapshot và dữ liệu đối chiếu | Không mở schema nội bộ cho Data API |

Tên đầy đủ, kiểu và chữ ký hàm phải đọc SQL hiện hành; `types/database.ts` và các type trong `lib/` phục vụ ứng dụng, không chứng minh schema môi trường đã đúng.

## Các đường dữ liệu cần hiểu

**Quản lý và học phí:** form → API/Server Action → validation + phiên + Origin → RPC → transaction/audit → view/RPC báo cáo. `lib/business-client.ts` hỗ trợ client; `lib/business-api.ts` ánh xạ lỗi. Chốt sổ gọi `close_billing_period` với preview token và request ID. Xem [nghiệp vụ học phí](BILLING_LOGIC.md).

**Lộ trình:** nội dung đã duyệt trong `lib/learning-curriculum-20260922.json` và [tài liệu đào tạo](CHUONG_TRINH_DAO_TAO.md) → template/default theo chương trình → cấu hình lớp → bản công bố cho phụ huynh. Migration25 thêm mã A/B/AB/C/E/PREVOI/K, revision/history; AB hiển thị A+B. A/B/AB dùng basic, C advanced C+D; PREVOI dùng voi và giáo án riêng, không E; E/K custom. Đổi phân loại không viết lại tên lớp, giáo án, đơn giá hoặc lịch sử. Gia sư/admin chủ động chọn chặng đang học; chặng đang xem trên UI là trạng thái khác. Template/tag cũ được giữ để bảo toàn lịch sử.

**Phụ huynh:** Supabase Auth + identity active → RPC `parent_portal` kiểm tra học sinh thuộc liên kết → JSON do `lib/parent-learning.ts` định nghĩa → `ParentPortalView`. Thứ tự: học sinh/ngày có nộp bài → lịch luyện tập → nhận xét → lộ trình → buổi học → CSATOJ → gia sư/học phí/định hướng. Thẻ gia sư gộp theo tutor ID, không lộ liên hệ riêng. Logo bên trái, shell/menu riêng; palette phụ huynh scoped, không đổi public/staff.

**Chuyên đề phụ huynh:** danh mục có kiểu `lib/parent-topics.ts` ghép metadata trong `lib/parent-topic-catalog/` với 54 Markdown cho 43 mã tại `content/parent-topics/`, chỉ trên khung chuẩn và giáo án hiệu lực đã công bố. `/parents/topics/[slug]` kiểm tra Auth, quyền parent hiện hành, học sinh, lớp và topic qua RPC ở máy chủ rồi mới đọc toàn văn; SSR private/no-store/noindex, không chung catalog bài đăng công khai. Markdown không HTML/MDX, Shiki server-only tạo các token code; quy ước blockquote câu hỏi được chuyển thành native disclosure bằng `lib/parent-topic-questions.ts`. Client chỉ nhận bài được phép đọc và thao tác sao chép. Next file tracing đóng gói Markdown. [Quyết định và giới hạn](PARENT_TOPICS.md).

**Bản đồ lớp riêng:** dưới768px, báo cáo mở sẵn danh sách nội dung theo chặng, ẩn SVG/điều khiển bản đồ và thay bằng link `/parents/roadmap/[classId]`. Route mới kiểm Auth/parent active, xác thực tham số, gọi lại `parent_portal`, đối chiếu student ID rồi chỉ nhận giáo án lớp đã công bố thuộc projection được phép. `lib/parent-roadmap.ts` chia sẻ lựa chọn giáo án/link chuyên đề hiệu lực giữa hai màn hình; không nhận giáo án từ client. Route private/no-store/noindex, giữ tháng/trang khi quay lại. Desktop vẫn dùng bản đồ trong báo cáo; trang riêng dùng cùng renderer trên mọi kích thước.

Migration23 bổ sung `class_progress?` theo toàn bộ session completed đã kết thúc của lớp được phép xem. UI suy ra chặng theo giáo án hiệu lực, không phụ thuộc tháng/nghỉ riêng. Thanh pixel dùng `min(100, completed_sessions / số nội dung hiệu lực ×100)`; mỗi nội dung là một buổi dự kiến theo quyết định05/11. Thiếu aggregate hoặc mẫu số thì không hiện%; chặng vẫn fallback gia sư công bố. Không ghi nội dung buổi, thành thạo hoặc điều chỉnh giáo án từ phép tính này. Không cần migration mới; trạng thái nghiệm thu ở PROJECT_STATUS.

**Ảnh gia sư:** form multipart → API kiểm tra ownership/revision → Sharp kiểm tra ảnh, xoay/cắt 512×512, WebP ≤200 KiB → Storage → RPC lưu profile → dọn ảnh cũ sau thành công. `tutor_avatar_assets` theo dõi vòng đời để xử lý kết quả ghi không chắc chắn. Bucket public để xem, client không được ghi trực tiếp.

**Đăng ký/email:** endpoint đăng ký mới lưu qua `submit_registration`, giữ nguyên outbox/payload tư vấn cũ; không gọi provider hoặc tạo mail. Admin đổi trạng thái bằng revision và audit. Luồng nhắc tháng vẫn riêng: gộp một thư/gia sư, admin xem hàng đợi/reconcile. Lịch trong `vercel.json` là `0 1 28 * *` UTC (08:00 Việt Nam). MAIL-01/02 vẫn cần sửa trước bật; không có scheduler retry riêng. Học liệu chưa tự gửi.

Kho nội bộ, prototype và cấu hình công cụ local được loại khỏi TypeScript/lint lẫn gói Vercel CLI. Không import các tệp đó từ mã runtime. Tài nguyên phục vụ website chỉ giữ bản được chọn; nguồn thiết kế không phải dependency của build.

## Phân loại script

| Nhóm | Đường dẫn | Tác động |
|---|---|---|
| Chất lượng repo | `scripts/check-repository.cjs`, `scripts/tests/` | Chỉ đọc tệp/index, dữ liệu test giả |
| Test database/API | `database/tests/` | PGlite/PostgreSQL tách biệt, không nạp `.env` production |
| Preview/QA | `scripts/preview-public-site.cjs`, `run-*-ui.cjs`, `database/tests/browser/` | Server localhost, fixture giả; output vào scratch; đọc header script trước chạy |
| Audit DB | `scripts/audit-release.cjs`, `audit-curriculum.cjs` | Nạp cấu hình local, kết nối DB chỉ đọc, log tổng hợp; không chạy mặc định khi onboarding |
| Vận hành | `scripts/email-smoke.cjs`, `tutor-avatar-cleanup.cjs` | Mặc định preview/dry-run; `--send`/`--apply` có tác động thật và cần phép |
| SQL maintenance | `database/maintenance/` | Thay đổi dữ liệu một lần có điều kiện; không phải migration tự động |

Bộ public browser QA dùng Playwright khóa version trong devDependency và bản build placeholder trên loopback. Local dùng Edge có sẵn; CI cài Chromium trên runner. CI chạy nhóm smoke; `PLAYWRIGHT_MODULE` chỉ là override local tùy chọn. Các runner Portal riêng vẫn cần fixture/môi trường theo hướng dẫn tương ứng; không đưa runtime Codex của máy tác giả vào Git.

## Hướng tổ chức module

Cấu trúc hiện tại phù hợp với một ứng dụng Next.js phục vụ quy mô trung tâm: trang/API nằm trong `app`, giao diện có thành phần dùng chung, các thao tác tài chính và học tập quan trọng có RPC/transaction/audit. Chưa có nhu cầu tách thành nhiều dịch vụ; ưu tiên hoàn thiện ranh giới trong ứng dụng hiện có.

Điểm cần chỉnh là tính nhất quán khi phát triển thêm:

- `app/admin/classes/[id]/page.tsx` hơn 1.000 dòng, cùng giữ trạng thái form, truy vấn dữ liệu và nhiều nhóm giao diện. Nên tách danh sách học sinh, lịch/buổi học, thay đổi gia sư/đơn giá và lịch sử thành các phần có trách nhiệm rõ ràng.
- Truy vấn và thao tác hiện nằm ở cả trang, `features/*` và `lib/*`. Với phần sửa mới, để trang điều phối, module nghiệp vụ quản lý query/action/validation, component nhận dữ liệu và xử lý tương tác. Không cần di chuyển đồng loạt chỉ để đổi cây thư mục.
- Quản lý gia sư dùng `app/api/admin/tutors/route.ts` để tạo Auth user và vô hiệu hóa mềm; hồ sơ công khai dùng API profile riêng. Không tái tạo helper ghi/xóa trực tiếp song song với các luồng này.
- Kiểu dữ liệu và validation cần nhất quán giữa UI/API/RPC; các trang lớn còn dùng `any`. Ưu tiên hợp đồng dữ liệu của luồng đang sửa, tránh thay kiểu hàng loạt khi chưa có kiểm thử.
- CI có database test và public browser smoke dùng dependency đã khóa. Tiếp tục chuẩn hóa môi trường thử cho Portal và nghiệm thu staging trước khi coi quy trình phát hành đã hoàn chỉnh.

Tiêu chí sau mỗi đợt tách module: hành vi và quyền không đổi, lịch sử được bảo toàn, kiểm thử liên quan đạt và thành viên mới tìm được nơi sửa một nghiệp vụ mà không phải dò nhiều cách triển khai song song.

Renderer chuyên đề giữ nội dung Markdown trong repo theo quyết định đã chốt. Shiki import riêng C++/github-dark, dùng chung highlighter; cache thân bài/mục lục tối đa 54 nội dung trên worker, khóa theo Markdown và mã chủ đề công khai. Header, ngữ cảnh học sinh–lớp và kết quả RPC không được cache chung; route xác thực/kiểm tra bản công bố mỗi lần đọc rồi mới gọi renderer. Xem [chuyên đề phụ huynh](PARENT_TOPICS.md).

Liên kết luyện tập trong thư viện phụ huynh đi qua `lib/csatoj-practice.ts`, đọc riêng mapping tag đã xác minh; không import toàn bộ trang Tự học vào renderer riêng tư. `prepareParentPractice` bọc mục Luyện tập và thêm CTA trong HAST đã parse, không bật HTML tùy ý. `ParentPortalView` chỉ tạo `practiceLinks` cho giáo án chuẩn đã công bố và chủ đề hiệu lực; `ParentKnowledgeMap` nhận mapping này, `Roadmap` của admin/gia sư giữ hành vi cũ. Hình học/node dọc dùng chung `lib/roadmap-graph.ts` với bộ sinh SVG public, nhưng dữ liệu giáo án và snapshot Tự học độc lập. Không thêm hợp đồng API/RPC hoặc đồng bộ trạng thái OJ.

`SiteBackground` là nền trang trí dùng chung giữa PublicShell và ParentShell, CSS Module độc lập; riêng PublicShell `presentation="map"` của `/self-study` dùng giấy kẻ toàn trang, không footer/nền trang trí, header/menu nổi và cuộn document. CSS mở overflow ngang chỉ khi route có `.self-study-page`; Portal không kế thừa layout/typography marketing. Menu chung tiếp tục qua PublicNavigation/PublicHeader.
