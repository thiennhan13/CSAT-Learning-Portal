# Thiết lập Vercel–Supabase và phát hành CSAT Portal

Cấu hình Google/grants ở [runbook hiện hành](PORTAL_GOOGLE_GRANTS_ROLLOUT.md), trạng thái thật ở [PROJECT_STATUS](PROJECT_STATUS.md). Supabase hiện tại đã có migration đến 36; reset/nhập lại đã xong. Thông báo đơn mới cần deployment/cờ Vercel và [cấu hình email](EMAIL_VERCEL_SETUP_20260914.md); người dùng xác nhận Resend thành công, chưa kiểm thực nhận ba Gmail. Môi trường khác đối chiếu registry trước thao tác, không chạy lại các bước lịch sử.

## Phát hành giao diện công khai

Trang chủ/lộ trình/catalog dùng Next.js trực tiếp. Ứng dụng có đăng ký API intake v2 (migration18/24), phân loại chương trình (25) và tra cứu số điện thoại phụ huynh (27, thay Auth26); học liệu vẫn xem lại/sao chép/liên hệ. Đọc [runbook ba luồng](BACKEND_COMPLETION.md) trước rollout. Chưa có staging Supabase, nghiệm thu còn chờ; người dùng tự chạy SQL production khi đủ điều kiện. Môi trường mới giữ tiếp nhận tắt đến khi đủ schema/cấu hình và được cho phép. Production hiện đã bật tiếp nhận theo quyết định; không tắt lại chỉ vì đọc runbook này. Thông báo nhân sự đã hoạt động theo xác nhận người dùng; schema 37 hỗ trợ receipt/tháng đã áp, trạng thái phát hành xem PROJECT_STATUS. Môi trường mới giữ công tắc tắt cho đến khi sẵn sàng. Tài nguyên/QA xem [PUBLIC_WEBSITE](PUBLIC_WEBSITE.md).

Phát hành qua project Vercel hiện phục vụ `portal.csatoj.vn`. Trước deploy xác minh đúng project/domain, giữ nguyên các biến nghiệp vụ và không tạo project thứ hai. Nếu dùng CLI: đăng nhập tại máy, `vercel link` tới project hiện có rồi `vercel deploy --prod` sau khi kiểm thử bản cuối. Không đưa token vào chat hoặc lệnh được lưu trong tài liệu. `.vercelignore` loại tài nguyên nguồn lớn và tài liệu nội bộ. [Tham khảo Vercel CLI](https://vercel.com/docs/cli/deploy).

Sau deploy được phép: kiểm tra `/`, `/lo-trinh`, các lớp A/B/C/E/K, `/dang-ky-hoc`, `/thanh-tich` và liên kết đăng nhập; xác nhận menu/theme/ảnh/font và CTA tư vấn hoạt động. Ghi URL deployment, thời điểm và kết quả vào PROJECT_STATUS. Nếu lỗi giao diện, rollback deployment trước trên Vercel; không khôi phục hoặc sửa database để xử lý lỗi CSS.

Đây là hướng dẫn thực hiện, không xác nhận đã áp dụng trên production. Trạng thái và ngày kiểm chứng môi trường chỉ duy trì tại [PROJECT_STATUS](PROJECT_STATUS.md); mọi tác động thật cần quyền phù hợp.

Dùng tài liệu này làm đầu mối cấu hình cho mã đến migration27. Các tài liệu phát hành trước giữ vai trò lịch sử; ba luồng mới cần 18→24, 23→25 và 23→26→27, không cần 19/21/22. Email/hồ sơ và bucket có chuỗi nghiệm thu riêng bên dưới. Danh sách việc sau này: [FUTURE_INTEGRATIONS.md](FUTURE_INTEGRATIONS.md).

> Đối chiếu registry/cấu trúc/grants thực trước phát hành. Migration 20 và 23 đã được ghi nhận áp dụng; không chạy lại hoặc suy từ số lớn nhất rằng các migration trước đó đều có. Xem trạng thái production trong PROJECT_STATUS.

## 1. Chọn trạng thái phát hành trước khi nghiệm thu email/API

| Chức năng | Có thể dùng ngay sau khi cấu hình đúng | Phụ thuộc |
|---|---|---|
| Trang chủ, lộ trình | Có | Bản ứng dụng đã triển khai |
| Admin, gia sư, cổng phụ huynh | Có | Supabase đúng môi trường, migration và liên kết tài khoản/dữ liệu |
| Hồ sơ, giới thiệu, thành tích gia sư | Có | Migration 22 |
| Avatar | Có | Migration 22 và bucket/policy riêng bên dưới; không cần API CSATOJ |
| Form đăng ký lưu Portal | Đã phát hành; nghiệm thu đơn hợp lệ đến admin còn chờ | Migration18/24/34, hash key, cờ tiếp nhận và admin xử lý |
| Thông báo đơn mới | Migration 36 đã áp, cần kiểm deployment/cờ gửi và thực nhận | Resend do người dùng xác nhận thành công; theo [runbook](EMAIL_VERCEL_SETUP_20260914.md), kiểm cả ba Gmail |
| Nhắc tháng, tổng hợp admin | Schema 37 đã áp; bật cờ DB sau deployment tương thích | MAIL-01/02 đã sửa; nghiệm thu hộp thư và theo dõi ngày 28 riêng |
| Số bài/ranking CSATOJ | Adapter đã có, nghiệm thu thật còn chờ | Cấu hình grants/accounts, mapping và quyền hợp lệ; nhập API key đơn thuần chưa đủ |

Thiếu Resend không làm hỏng build hay các tính năng không gửi thư khi giữ công tắc tắt. Thiếu schema hoặc Supabase key lại ảnh hưởng các chức năng dùng database. Thiếu bucket khiến thao tác tải ảnh thất bại; lưu hồ sơ chữ không cần bucket.

Môi trường mới mặc định: `CONSULTATIONS_ENABLED=false`, `CONSULTATIONS_EMAIL_ENABLED=false`, email tháng tắt trong admin. Form đăng ký đã nối API nhưng chỉ báo tiếp nhận sau lưu thành công. Khi được phép bật riêng `CONSULTATIONS_ENABLED=true`; email giữ tắt và nhân sự kiểm tra `/admin/consultations` đầu/cuối ngày. Form học liệu giữ sao chép/liên hệ.

## 2. Vercel — cấu hình project

1. Mở đúng project phục vụ `portal.csatoj.vn`; kiểm tra repository, Production Branch và Root Directory. Không tạo project thứ hai nếu project hiện tại đã đúng.
2. Framework: **Next.js**; Root Directory là thư mục chứa `package.json` (repository này ở gốc); Install Command `npm ci`; Build Command `npm run build`; giữ Output Directory mặc định của Next.js, không cấu hình static export.
3. Dùng Node.js 24 cho local, CI và deploy theo `.nvmrc`/engines. Kiểm chứng dependency/CI/Preview trước phát hành được phép và đối chiếu runtime deployment; không tự đổi dashboard. [Node release schedule](https://github.com/nodejs/Release), [Node trên Vercel](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions).
4. Settings → Domains: xác nhận `portal.csatoj.vn` hợp lệ và HTTPS hoạt động. Giữ DNS website hiện có nếu đang đúng; bản ghi gửi email sẽ cấu hình riêng.
   SEO và Search Console dùng URL-prefix riêng cho Portal theo [PUBLIC_SEO](PUBLIC_SEO.md). Tệp xác minh HTML do chủ trung tâm cung cấp không cần biến môi trường; chỉ cấu hình GOOGLE_SITE_VERIFICATION nếu chủ động dùng phương thức meta tag. Giữ tệp xác minh sau khi Google xác nhận.
5. Kiểm tra giới hạn Functions đáp ứng route cron `maxDuration=60` và form tư vấn `maxDuration=30`; giữ Node.js runtime cho xử lý avatar bằng sharp. Không cần volume/ổ đĩa bền vững, SMTP server hay biến đổi ảnh Supabase.
6. Chọn gói phù hợp hoạt động trung tâm. Hobby dành cho sử dụng cá nhân phi thương mại; không lấy việc lịch cron chạy được làm bằng chứng gói phù hợp. [Điều kiện Hobby](https://vercel.com/docs/plans/hobby).
7. CI và Vercel có thể chạy độc lập. Cấu hình bảo vệ nhánh/điều kiện phát hành hoặc chỉ phát hành commit đã qua kiểm tra; không mặc định CI fail sẽ tự ngăn Vercel deploy. Workflow hiện dùng giá trị giả, không cần đưa secret production vào GitHub Actions chỉ để build.

### Biến môi trường Production

Vào Settings → Environment Variables, chọn **Production**. Nhập giá trị không kèm dấu ngoặc kép bên ngoài. Khóa bí mật lưu trực tiếp vào dashboard/kho mật khẩu, không gửi qua chat hoặc commit.

| Biến | Giá trị/cách lấy | Cần lúc nào |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL của Supabase production | Bắt buộc cho tính năng dữ liệu |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Khóa anon phù hợp project, theo cấu hình ứng dụng hiện tại | Bắt buộc; không điền service key vào đây |
| `SUPABASE_SERVICE_ROLE_KEY` | Khóa service_role cùng project | Bắt buộc cho API máy chủ; bí mật, không thêm NEXT_PUBLIC |
| `APP_ORIGIN` | `https://portal.csatoj.vn` | Đặt ngay, không dấu `/` cuối; kiểm tra Origin form và link email |
| `CRON_SECRET` | Chuỗi ngẫu nhiên riêng, ít nhất 32 ký tự | Đặt trước khi để lịch cron hoạt động; thiếu thì route trả 401 |
| `CONSULTATIONS_HASH_KEY` | Chuỗi ngẫu nhiên khác, ít nhất 32 ký tự | Trước khi bật nhận form; giữ ổn định giữa deployment |
| `AUTH_RATE_LIMIT_KEY` | Secret HMAC riêng cho giới hạn login; mã có fallback service-role key | Khuyến nghị cấu hình ổn định trên server, không NEXT_PUBLIC |
| `CONSULTATIONS_ENABLED` | `false` cho môi trường mới; production đã bật | Đổi `true` khi đã kiểm thử lưu form và có người xử lý |
| `TURNSTILE_LOGIN_ENABLED` | `true` khi cấu hình widget đầy đủ | Production đã bật; chỉ cho login |
| `TURNSTILE_SITE_KEY` | Site Key công khai của widget Managed | Truyền có chọn lọc vào trang login |
| `TURNSTILE_SECRET_KEY` | Secret Key cùng widget, chỉ server | Không NEXT_PUBLIC; xem [CAPTCHA](LOGIN_CAPTCHA.md) |
| `CONSULTATIONS_EMAIL_ENABLED` | `false`, sau cấu hình chuyển `true` và Redeploy | Theo [rollout thông báo đơn](EMAIL_VERCEL_SETUP_20260914.md); không bật email tháng |
| `CONSULTATIONS_RECEIPT_ENABLED` | Production `true` sau 37/mã mới; môi trường khác `false` | Thư cảm ơn riêng tới email người điền đơn |
| `CSAT_EMAIL_FROM` | `CSAT <thongbao@portal.csatoj.vn>` khi domain verified | Dùng domain gửi được Resend xác minh; không dùng Gmail làm From |
| `CSAT_EMAIL_REPLY_TO` | `csattutor@gmail.com` | Đặt trước khi bật email tháng |
| `RESEND_API_KEY` | Khóa Sending access, giới hạn domain đã xác minh | Chưa kiểm chứng cấu hình hiện tại; không dùng khóa giả để vượt kiểm tra cấu hình |

`VERCEL_ENV` do Vercel quản lý, không tự thêm/ghi đè. Sau thay đổi biến phải tạo deployment mới hoặc Redeploy; không chỉ lưu dashboard rồi kiểm tra deployment cũ. [Environment variables](https://vercel.com/docs/environment-variables).

### Preview và Development

- Dùng Supabase thử riêng và các khóa của project thử. Không sao chép service_role production vào Preview.
- `APP_ORIGIN` phải khớp URL của môi trường thử; với URL Preview thay đổi có thể bỏ biến này để API form kiểm tra theo origin của request URL. Không để APP_ORIGIN production rồi kỳ vọng form trên Preview gửi được.
- Turnstile dùng widget/khóa thử theo [LOGIN_CAPTCHA](LOGIN_CAPTCHA.md); khi bật cần APP_ORIGIN rõ ràng, không áp cách bỏ APP_ORIGIN của form cho xác minh CAPTCHA.
- Hai công tắc tư vấn mặc định `false`; chỉ bật nhận form để kiểm thử dữ liệu giả trên database thử. Gửi email thật bị chặn bởi code trên Preview/Development.
- Không đưa Resend key production vào Preview. Không sửa VERCEL_ENV để lách chặn gửi.
- Build xanh không chứng minh kết nối database/Storage thật hoạt động; cần kiểm tra chức năng sau deploy thử.

## 3. Supabase — database và tài khoản

### Đối chiếu và backup trước khi thay đổi

Trong SQL Editor đúng project, kiểm tra chỉ đọc:

```sql
SELECT version FROM csat_internal.schema_migrations ORDER BY version;
```

Repo dùng registry `csat_internal.schema_migrations`, không dùng bảng lịch sử của Supabase CLI `supabase_migrations.schema_migrations`. Nếu công cụ dò bảng CLI nhận `42P01`, kiểm tra tồn tại bằng `to_regclass('supabase_migrations.schema_migrations')` trước khi truy vấn; không tạo bảng giả hoặc chạy lại migration để xóa cảnh báo. Việc bảng CLI không tồn tại không chứng minh schema nghiệp vụ bị thiếu.

Bằng chứng production có ngày và các migration còn thiếu xem PROJECT_STATUS. Đối chiếu lại trước thực hiện; nếu kết quả khác, dựa vào kết quả thực. Nếu chưa có registry hoặc thiếu migration nền, dừng đối chiếu quy trình khởi tạo; không chạy ngẫu nhiên migration 18 trở đi.

Tạo backup có thể phục hồi và lưu số lượng tổng hợp các dữ liệu liên quan trước khi chạy SQL. Backup database không chứa byte ảnh trong Storage; cần sao lưu tệp riêng sau khi dùng avatar. Không mặc định mọi gói đều có backup/PITR giống nhau. [Supabase backups](https://supabase.com/docs/guides/platform/backups).

### Thứ tự migration cho bản hiện tại

Chỉ chạy các file còn thiếu, từng file và kiểm chứng ngay sau đó. Vercel không tự áp dụng các file SQL này khi deploy.

| Thứ tự | File trong `database/migrations/` | SQL kiểm chứng trong `database/verification/` |
|---|---|---|
| 18 | `20260913_18_consultations.sql` | `20260913_consultations.sql` |
| 19 | `20260914_19_email_operations.sql` | `20260914_email_operations.sql` |
| 20 (đã ghi nhận áp dụng; không chạy lại) | `20260922_20_curriculum_frameworks.sql` | `20260922_curriculum_frameworks.sql` |
| 21 | `20260922_21_parent_email_completion.sql` | `20260922_parent_email_completion.sql` |
| 22 | `20260923_22_tutor_profiles.sql` | `20260923_tutor_profiles.sql` |
| 23 (đã áp; không chạy lại) | `20261008_23_parent_class_progress.sql` | `tests/parent-class-progress.test.cjs`; đối chiếu RPC/grants và dữ liệu tổng hợp |
| 24 (cần 18) | `20261012_24_registration_intake.sql` | `20261012_backend_preflight.sql`, `20261012_backend_postflight.sql` |
| 25 (cần 23) | `20261012_25_class_program_codes.sql` | Cùng pre/postflight; đối chiếu preservation digest |
| 26 (cần 23) | `20261012_26_parent_password_auth.sql` | Đã phát hành; giữ nguyên migration lịch sử |
| 27 (cần 26) | `20261014_27_parent_phone_access.sql` | Lookup lịch sử; đã bị30 thay thế |
| 29 | `20261024_29_login_identity_budget.sql` | Budget login; cần27 |
| 30 | `20261031_30_parent_google_identity.sql` | Google một–một, claim/contact atomic; cần29 |
| 31 | `20261031_31_profiles_and_tutor_receipts.sql` | Chứng chỉ/thu tiền gia sư; cần22/30 |
| 32 | `20261031_32_oj_account_grants.sql` | OJ grants/accounts; cần31 |
| 33 | `20261105_33_portal_roles.sql` | Tách ba cổng/RPC/RLS; cần32 |
| 34 | `20261105_34_registration_routes.sql` | URL đăng ký tiếng Anh; cần24 |
| 35 (đã áp production 07/11/2026; không chạy lại) | `20261106_35_account_removal.sql` | Lưu trữ/xóa hoàn toàn; cần34, backup/phục hồi/diễn tập và đối soát dữ liệu/quyền. Auth/Storage thật nghiệm thu riêng theo PROJECT_STATUS |

Registry/SQL là nguồn dependency thực. Dựng môi trường hiện hành cần Google30 và quyền33, không dừng ở lookup27. Schema hồ sơ/thu tiền/OJ còn phụ thuộc19/21/22/31/32; đọc [database README](../database/README.md). Các verification lookup/provisioning kiểm hợp đồng lịch sử, không dùng để kết luận Google hiện hành lỗi.

Không chạy lại migration đã có, không chạy master schema/reset lên database có dữ liệu. Migration 20 chuyển khung kiến thức lớp và lưu snapshot/lịch sử; đối chiếu Cơ bản A/B/A+B, Nâng cao C+D, bản nháp/công bố và chặng cần xác nhận. Không tự chuyển Luyện thi tùy chỉnh thành HSGQG.

Các file verification nêu trên dùng để kiểm tra; riêng file có tên `tutor_avatar_storage_setup.sql` bên dưới **là lệnh thay đổi**, không phải kiểm tra chỉ đọc.

### Auth và quyền truy cập

- Phụ huynh dùng Google qua Supabase Auth, nhập số khớp để tự nhận một con; không Phone provider/OTP/mật khẩu phụ huynh hoặc lookup12 giờ. Nhân sự Google vẫn giữ vai trò, vào cổng nhân sự.
- Admin tạo hồ sơ liên hệ trước, không tạo Auth thay phụ huynh; OAuth tạo/tiếp tục tài khoản đúng cấu hình. Không chạy provisioning/reset mật khẩu cũ.
- Supabase Site URL dùng origin Portal; allowlist chính xác `<APP_ORIGIN>/auth/callback`. Google OAuth client dùng callback Supabase `/auth/v1/callback`; local/Preview dùng project thử. [Hướng dẫn Google](PORTAL_DEPLOYMENT_STEP_BY_STEP.md).
- Gia sư cần role tutor, tutors.auth_uid và hồ sơ hoạt động; admin do máy chủ xác minh. API/RPC kiểm lại phạm vi dữ liệu, không cấp role từ user metadata tự sửa.
- Google không chứng minh sở hữu số tự khai (SEC-02). Giữ cơ chế tự nhận số đã chốt, không tự thêm OTP/duyệt.
- Giữ RLS/Origin/TLS và quyền hàm. Lỗi 42501 phải đối chiếu RPC, actor và phân công tại thời điểm gọi; SQL Editor/service role không tự có ngữ cảnh admin ứng dụng.
- SMTP Supabase cho mời/khôi phục tài khoản khác Resend nhắc tháng/tư vấn; không bật mail từ việc cấu hình Google.

## 4. Supabase Storage — avatar gia sư

Sau migration 22, chạy trên môi trường thử trước:

[database/verification/20260923_tutor_avatar_storage_setup.sql](../database/verification/20260923_tutor_avatar_storage_setup.sql).

Script tạo bucket và quyền; khi được phép production thì chạy cùng file trên project production. Không chỉ tạo bucket thủ công rồi bỏ qua policy.

| Thuộc tính | Cấu hình |
|---|---|
| ID/name | `tutor-avatars` |
| Public | `true` |
| File size limit | `204800` byte (200 KiB) |
| Allowed MIME types | `image/webp` |
| Ghi trực tiếp từ trình duyệt | Bị chặn cho anon/authenticated; upload đi qua API kiểm tra quyền |

Người dùng chọn JPG/PNG/WebP tối đa 3 MiB; máy chủ kiểm tra ảnh, xử lý 512×512 và nén trước khi tải lên bucket. Vì vậy giới hạn bucket 200 KiB khác giới hạn file đầu vào là đúng.

Public nghĩa ai có URL đều xem được ảnh; không có nghĩa ai cũng được upload/xóa. [Public buckets](https://supabase.com/docs/guides/storage/buckets/fundamentals).

Nghiệm thu: tải/thay/gỡ ảnh qua form gia sư và admin; kiểm tra phụ huynh thấy đúng ảnh, không đọc hồ sơ ngoài liên kết; thử quyền trái phép; xác nhận ảnh cũ còn nguyên khi lưu lỗi. Verification phải có `invalid_avatar_links=0`, `anon_may_write=false`, `authenticated_may_cleanup=false`. Kiểm tra Storage/egress thực tế trong dashboard.

Đã kiểm thử local bằng môi trường giả; Storage Supabase thật còn chờ môi trường thử được phép. Hướng dẫn dọn ảnh và phục hồi: [TUTOR_PROFILES_20260923.md](TUTOR_PROFILES_20260923.md). Không thêm cron dọn ảnh.

## 5. Cron khi email đang tắt

Repository đã có `/api/cron/monthly-reviews`, lịch `0 1 28 * *` (UTC), tức 08:00 ngày 28 Việt Nam. Vercel tự đăng ký theo `vercel.json` trên deployment production; không tạo thêm lịch tương tự ở Supabase.

- Giữ email tháng tắt tại `/admin/learning` (`parent_portal_settings.email_enabled=false`). Có thể điền sẵn người nhận admin `csattutor@gmail.com` nhưng chưa bật checkbox.


- Nếu giữ cron enabled: đặt CRON_SECRET và áp dụng schema đầy đủ; luồng trả trạng thái disabled trước kiểm tra Resend khi công tắc DB tắt. Nếu chưa muốn lịch gọi, Disable Cron Jobs trong Vercel và ghi lại cần bật sau.
- Thiếu CRON_SECRET trả 401; có secret nhưng thiếu RPC/schema có thể trả 503. Đây là lỗi cấu hình cron, không phải yêu cầu phải có Gmail API.
- Không bấm Run để thử email toàn hệ thống. Sau này dùng công cụ thư mẫu riêng.
- Vercel không tự retry cron thất bại. Hobby có thể chạy trong khoảng 08:00–08:59; kiểm tra sau 09:00. [Quản lý cron](https://vercel.com/docs/cron-jobs/manage-cron-jobs), [giới hạn lịch](https://vercel.com/docs/cron-jobs/usage-and-pricing).

**Chưa bật email tháng trước khi duyệt và phát hành bản 37**: bản local sửa tuổi tổng hợp admin và khoảng cách retry sau crash, bổ sung nhắc điểm danh/nhận xét/thu học phí cho mọi gia sư có lớp hoạt động. Chủ trung tâm sửa lời văn tại `content/emails/templates.json`; xem [mẫu và bước bật sau duyệt](EMAIL_VERCEL_SETUP_20260914.md), [MAIL-01/02](FUTURE_INTEGRATIONS.md). Không suy migration local đã áp production.

## 6. Checklist phát hành không gửi email

- [ ] Xác nhận đúng project/branch; rà soát toàn bộ thay đổi local và commit phát hành, loại `.env`, prototype, Excel, scratch và dữ liệu thử.
- [ ] Môi trường thử dùng Supabase riêng; migration tối thiểu18/23–27, tra cứu phụ huynh/chống spam chung và ba luồng được nghiệm thu thật. Avatar chỉ nghiệm thu/bật khi có22 và bucket/policy; không gộp vào điều kiện ba luồng này.
- [ ] Kiểm thử bản cuối trên runtime lựa chọn: database/API, TypeScript, lint, production build, giao diện và upload.
- [ ] Người dùng thực hiện production theo quyền; backup/restore thử, SQL aggregate trước/sau; chỉ áp migration còn thiếu trong bảo trì, cấp tài khoản rồi deploy. Bucket/policy thuộc phạm vi riêng, không tự tạo.
- [ ] Cấu hình Vercel Production như bảng; email tháng và CONSULTATIONS_EMAIL_ENABLED tắt.
- [ ] Deploy đúng commit; kiểm tra `/`, `/lo-trinh`, `/parents`, `/tutor/profile`, chi tiết gia sư admin và dữ liệu học phí/nhận xét.
- [ ] Nếu nhận form: bật CONSULTATIONS_ENABLED, Redeploy, thử yêu cầu do trung tâm quản lý; kiểm tra lưu admin dù không gửi thư.
- [ ] Ghi nhận deployment ID/commit, migration cuối, kết quả smoke test, người phụ trách vận hành và nơi lưu backup (không ghi secret).

Kiểm thử local/CI không thay nghiệm thu Storage thật hoặc bản phát hành có thay đổi mới. Khi lỗi: giữ công tắc gửi tắt, rollback ứng dụng tương thích; không reset database hoặc xóa hàng đợi. Migration 22 đã chặn đường sửa giới thiệu cũ nên rollback về app cũ không khôi phục chức năng ghi hồ sơ đó.
