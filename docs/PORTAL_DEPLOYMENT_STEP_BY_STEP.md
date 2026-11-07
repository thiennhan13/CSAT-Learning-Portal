# Triển khai và nghiệm thu CSAT Portal

Hướng dẫn cho môi trường mới hoặc phần cấu hình còn thiếu. Trên Supabase hiện tại, migration đến 34, reset/nhập lớp mẫu và 10 hồ sơ/avatar đã thực hiện; không chạy lại để cập nhật ứng dụng. Google provider đã bật. Trạng thái kiểm chứng, không lấy từ file local, ở [PROJECT_STATUS](PROJECT_STATUS.md).

Hiện chưa có Supabase/OJ thử riêng; tiếp tục fixture/mã/docs khi môi trường chưa sẵn sàng và ghi phần nghiệm thu thật còn thiếu. Hướng dẫn này không cấp quyền thay production, reset hoặc nhập trùng tám hồ sơ đang chờ admin.

## Bước 1 — Xác định Supabase hiện tại; môi trường thử cho tính năng

**Bạn thao tác:**

1. Mở Vercel → project Portal → Settings → Environment Variables. Xem `NEXT_PUBLIC_SUPABASE_URL` của Production để xác định project thật đang dùng; ghi project ref vào biên bản nội bộ. Không gửi secret qua chat. `.env` trên máy không chứng minh đích production.
2. Mở Supabase Dashboard, chọn đúng project theo ref đó; chạy truy vấn chỉ đọc:

   ```sql
   SELECT version FROM csat_internal.schema_migrations ORDER BY version;
   ```

3. Nếu cần nghiệm thu tính năng Google/OJ/Storage tách biệt, tạo project Supabase thử **riêng, trống**, chẳng hạn CSAT Portal Test. Lưu mật khẩu database trong nơi quản lý secret. Không dùng dữ liệu học sinh/gia sư thật làm fixture ở project thử.
4. Ghi riêng Project URL, anon key và service role của project thử. Chỉ service role ở server; không ghi vào `NEXT_PUBLIC_*`. Xem [setup](SETUP_VERCEL_SUPABASE.md) khi dashboard hiển thị nhiều loại key.

**Đạt khi:** xác định đúng project đang dùng, không dùng nhầm key. Không tạo lại database hoặc chạy reset đã xong04/11. Các bước2–7 là nhánh nghiệm thu tính năng, không phải yêu cầu phải xóa database hiện có.

## Bước 2 — Dựng schema trên Supabase thử trống

Supabase thử → SQL Editor → New query. Mở file SQL trong repo, sao chép toàn bộ nội dung vào query rồi Run. Mỗi file chạy riêng; lỗi thì dừng, không bỏ qua precondition.

1. Chạy [CSAT_master_schema.sql](../database/CSAT_master_schema.sql) **một lần, chỉ trên project thử trống**. Baseline này đến10.
2. Chạy từng migration11 →27 trong [thư mục migrations](../database/migrations), tăng dần theo số cuối tên file.
3. Bỏ28 cũ; chạy29 →30 →31 →32 →33 →34 theo precondition. Adapter mới không cần28; môi trường đã có28 vẫn giữ lịch sử.
4. Chạy [avatar storage setup](../database/verification/20260923_tutor_avatar_storage_setup.sql). Đây là SQL có ghi bucket/policy. Chỉ dùng sau22 ở project được phép.
5. Chạy [kiểm tra Google/gia sư](../database/verification/20261031_google_tutor_readiness.sql) và [kiểm tra profile/avatar](../database/verification/20260923_tutor_profiles.sql).

**Đạt khi:** registry có30–34 cùng dependency19/21/22/29; có cột `certificates`, RPC `save_tutor_profile`, bảng identity/grants và bucket `tutor-avatars`. `invalid_avatar_links=0`; quyền ghi/cleanup không bị mở cho anon. Xem [database README](../database/README.md) nếu registry khác dự kiến.

## Bước 3 — Đăng ký Google OAuth

Google provider của project đang cấu hình đã bật. Nếu trung tâm quản lý được OAuth client hiện có, kiểm lại client đó; không cần tạo trùng. Project thử nên có client thử riêng.

1. Mở [Google Cloud Console](https://console.cloud.google.com/), chọn/tạo project của trung tâm.
2. Vào **Google Auth Platform → Branding**. Điền tên CSAT Portal, email hỗ trợ và email quản trị. Khi console yêu cầu website/chính sách, dùng URL thực đã công bố của trung tâm.
3. Vào **Audience → External**. Khi đang Testing, thêm Gmail thử trong Test users. Chỉ chuyển sang In production khi sẵn sàng mở cho phụ huynh; hoàn thành yêu cầu xác minh mà Google hiển thị nếu có.
4. Vào **Data Access**: dùng `openid`, `userinfo.email`, `userinfo.profile`. Không cần quyền Gmail/Drive.
5. Vào **Clients → Create client → Web application**.
6. **Authorized JavaScript origins** của client thử: `http://localhost:3000`; thêm origin Preview cố định nếu sử dụng. Client production dùng origin tên miền Portal thật.
7. Mở Supabase project thử → Authentication → Sign In / Providers → Google; sao chép **Callback URL**. Dán nguyên URL đó vào **Authorized redirect URIs** của Google, thường là `https://<project-ref-thử>.supabase.co/auth/v1/callback`.
8. Create. Lưu Client ID và Client Secret vào **Google provider trong Supabase project thử**, bật provider và Save. Không đặt Google Client Secret vào frontend/Vercel.

**Đạt khi:** OAuth client Web đúng project, callback Google trỏ Supabase đúng ref. [Tài liệu Supabase Google](https://supabase.com/docs/guides/auth/social-sign-in/auth-google).

## Bước 4 — Cho phép callback về local và chuẩn bị CAPTCHA

Supabase thử → Authentication → URL Configuration:

| Trường | Giá trị cho local |
|---|---|
| Site URL | `http://localhost:3000` nếu project thử hiện chỉ dùng local |
| Redirect URLs | Thêm chính xác `http://localhost:3000/auth/callback` |

Nếu sử dụng Preview cố định, thêm đúng `<ORIGIN_PREVIEW>/auth/callback`; khi chuyển Site URL sang Preview, vẫn giữ callback local trong allowlist. Production giữ Site URL là origin chính thức và callback chính xác; không dùng wildcard production.

**Hai URL cần phân biệt:** Google Console nhận `...supabase.co/auth/v1/callback`; Supabase Redirect URLs nhận `...Portal/auth/callback`. [Quy tắc Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls).

Cloudflare Turnstile: tạo/chọn widget dành cho phát triển, cho phép hostname `localhost`, lấy Site Key/Secret Key của widget đó. Giữ bật kiểm tra ở bước đăng nhập; không dùng lại token ở Supabase CAPTCHA. Hướng dẫn cụ thể ở [LOGIN_CAPTCHA](LOGIN_CAPTCHA.md).

## Bước 5 — Chạy local bằng Supabase thử

1. Kiểm `node --version` là24.x. Mở terminal tại thư mục repo.
2. Trong `.env.development.local` ngoài Git, đặt các biến dưới đây bằng giá trị **project thử**. Nếu file đang có nội dung khác, giữ và chỉnh đúng biến, không ghi đè toàn bộ:

   ```dotenv
   APP_ORIGIN="http://localhost:3000"
   NEXT_PUBLIC_SUPABASE_URL="<PROJECT_URL_THỬ>"
   NEXT_PUBLIC_SUPABASE_ANON_KEY="<ANON_KEY_THỬ>"
   SUPABASE_SERVICE_ROLE_KEY="<SERVICE_ROLE_THỬ>"
   TURNSTILE_LOGIN_ENABLED="true"
   TURNSTILE_SITE_KEY="<SITE_KEY_LOCAL>"
   TURNSTILE_SECRET_KEY="<SECRET_KEY_LOCAL>"
   CSAT_OJ_ENABLED="false"
   CONSULTATIONS_EMAIL_ENABLED="false"
   PORTAL_MAINTENANCE="false"
   ```

3. Chạy `npm ci`, sau đó `npm run dev -- --hostname localhost --port 3000`.
4. Mở `http://localhost:3000/login`. Giữ nguyên hostname `localhost` trong toàn luồng, không đổi sang127.0.0.1.
5. Thử Google bằng Gmail đã thêm trong Test users. Phải trở về `/parents`; tài khoản chưa liên kết hiện bước nhập số, không tự có quyền gia sư.

**Đạt khi:** CAPTCHA hoạt động, Google quay đúng callback, refresh và logout đúng. Muốn thử nghiệp vụ admin, dùng tài khoản admin thử được cấp role từ dữ liệu Auth do quản trị kiểm soát theo [setup tài khoản](SETUP_VERCEL_SUPABASE.md), không cấp role từ metadata người dùng tự sửa.

## Bước 6 — Nối OJ trên môi trường thử

1. Quản trị OJ chuẩn bị instance thử, read key và manage key riêng theo [hợp đồng OJ](CSATOJ_INTEGRATION.md). Không dùng global sync key.
2. Đặt server env `CSAT_OJ_ORIGIN` (HTTPS origin), `CSAT_OJ_INSTANCE_ID`, `CSAT_OJ_READ_KEY`, `CSAT_OJ_MANAGE_KEY` cho local/Preview thử; sau khi đủ cấu hình đặt `CSAT_OJ_ENABLED=true`, khởi động lại ứng dụng.
3. Admin tạo học sinh giả tại Portal. Admin OJ tạo mã kết nối của tài khoản học sinh thử đó.
4. Portal → `/admin/oj` → chọn đúng học sinh → nhập mã43 ký tự và lý do → **Lưu kết nối**. Nút này đổi mã với OJ rồi lưu mapping vào Portal; không có bước lưu riêng. Nếu timeout, **Kiểm tra kết quả** đối soát receipt không cần mã; **Thử lại kết nối** dùng cùng mã/UUID. Không đổi mã/lặp yêu cầu mới để thử mù.
5. Gắn organization ID cho lớp và hai contest ID cho buổi theo UI/quyền. Dùng phụ huynh thử đã liên kết để xem số bài, contest, hạng và tình trạng grant.

**Đạt khi:** admin/phụ huynh thấy cùng tài khoản; thu hồi grant làm mất dữ liệu OJ; OJ lỗi vẫn đọc được phần Portal. Không chạy test quota/thử lỗi bằng tài khoản học sinh thật.

### Khi báo “Kết nối CSATOJ chưa được bật”

Đây là lỗi kiểm cấu hình backend Portal, xảy ra trước khi tạo pending operation hoặc gọi OJ. Không chứng minh mã kết nối sai và không liên quan Google OAuth. Kiểm đúng Vercel project của `portal.csatoj.vn`, Environment Variables, môi trường **Production**:

| Biến Portal | Giá trị/nguồn |
|---|---|
| `CSAT_OJ_ENABLED` | Chuỗi `true` |
| `CSAT_OJ_ORIGIN` | `https://csatoj.vn`, không thêm `/api/csat/v2/` |
| `CSAT_OJ_INSTANCE_ID` | UUID `CSAT_PORTAL_INSTANCE_ID` đang dùng ở OJ |
| `CSAT_OJ_READ_KEY` | `CSAT_PORTAL_READ_KEY` của OJ |
| `CSAT_OJ_MANAGE_KEY` | `CSAT_PORTAL_MANAGE_KEY` của OJ |

Hai key32–512 ký tự và khác nhau. Giữ instance/key hiện có nếu hợp lệ, không tự tạo một bộ khác chỉ ở Portal. Nhập key trực tiếp trong dashboard, không gửi qua chat hoặc thêm `NEXT_PUBLIC_`. Lưu biến rồi **Redeploy**: deployment cũ không tự nhận thay đổi env ([hướng dẫn Vercel](https://vercel.com/docs/environment-variables/managing-environment-variables)).

Người vận hành OJ kiểm cấu hình đang chạy: `CSAT_PORTAL_ACCOUNT_ACCESS_MODE='grants'`, `CSAT_PORTAL_CONNECTIONS_ENABLED=True`, `CSAT_PORTAL_ACCOUNTS_ENABLED=True`; hai cờ cũ `CSAT_PORTAL_V2_ENABLED`/`CSAT_PORTAL_API_ENABLED` giữ `False`. Reload dịch vụ theo runbook OJ sau đổi cấu hình. Instance và key phải khớp hai phía. Không dùng global sync key/API cũ.

Sau redeploy, mở lại `/admin/oj`. Banner cấu hình tắt/không hợp lệ phải hết; đây mới là kiểm hợp lệ biến, chưa chứng minh OJ truy cập được. Tạo mã mới trên OJ ngay trước khi nhập (dùng một lần/10 phút), chọn đúng học sinh, nhập mã/lý do rồi **Lưu kết nối**. Đạt khi thấy đúng username đã lưu và đọc được số liệu. Không cần chạy lại migration32 để chữa lỗi env.

## Bước 7 — Nghiệm thu thử và chuẩn bị phát hành

Kiểm một lớp giả/hai contest; một Google nhận đúng số; Google khác bị từ chối cùng số; chuyển/khóa thu hồi quyền cũ. Tạo gia sư giả, lưu thành tích/chứng chỉ, upload → thay → gỡ ảnh; kiểm revision và quyền sửa. Thử thu đủ dư nợ, request lặp và đổi gia sư. Chạy bộ kiểm local trong [runbook](PORTAL_GOOGLE_GRANTS_ROLLOUT.md).

Vercel Preview dùng project thử; Settings → Environment Variables → Preview, đặt env tương ứng, `APP_ORIGIN` khớp origin Preview; Node24. Google/Supabase/Turnstile phải cho phép đúng origin/hostname của Preview. Kiểm lại deployment sau mỗi thay đổi env; không giả `VERCEL_ENV`.

**Đạt khi:** có bằng chứng nghiệp vụ và Storage thật trên môi trường thử. Test local xanh hoặc provider đã bật không thay bước này.

## Bước 8 — Cập nhật gia sư

Mười hồ sơ/ảnh đã khớp được nhập ngày 04/11; không nhập lại gói đó. Tám chưa khớp, gồm bảy người mới và một hồ sơ khác email, tiếp tục để admin xử lý; không tự tạo Auth hoặc đổi tài khoản để ghép tên.

1. Admin mở /admin/tutors hoặc gia sư mở /tutor/profile, cập nhật đúng hồ sơ qua form/RPC.
2. Thành tích/chứng chỉ mỗi dòng một mục, tối đa 2.000 ký tự/trường; đại học/ngành 200, giới thiệu 2.000. Chỉ admin sửa thông tin nền ngoại lệ.
3. Ảnh upload qua form/registry; lưu xong tải lại kiểm, xung đột revision phải đối chiếu bản mới. Trường thiếu để trống, không tự thêm dữ kiện.
4. Danh mục /team là nguồn biên tập riêng gồm 10 hồ sơ được duyệt; không công bố email/phone/Zalo/Facebook, ID nội bộ hoặc tệp HTML nguồn.

Tệp chuẩn bị riêng không thuộc dependency của repo. [Quy trình hồ sơ/avatar](TUTOR_PROFILES_20260923.md).

## Bước 9 — Triển khai production khi được giao

1. Xác minh repository CSAT-Learning-Portal, commit, Vercel project/domain, Node 24, Supabase ref/registry và cờ tính năng. Không suy từ .env hoặc CI.
2. Xác định migration còn thiếu trên đúng môi trường; Supabase hiện tại đã có đến34. Nếu thay schema/dữ liệu, chuẩn bị backup/restore và phương án triển khai tương thích theo phạm vi được duyệt. Reset không phải bước phát hành.
3. Commit/push theo [quy trình Git](../.github/CONTRIBUTING.md); Vercel Git có thể deploy độc lập CI. Kiểm CI của đúng SHA và deployment thực, không tự coi CI fail sẽ chặn deploy.
4. Nếu công việc cần bảo trì, kiểm PORTAL_MAINTENANCE và writer/cron theo runbook. Cờ này chặn cả Auth/admin, nên không thử đăng nhập hoặc nhập hồ sơ qua UI trong lúc đang bật.
5. Nghiệm thu ba vai trò, parent link/thu hồi, OJ, avatar và pilot ledger trong phạm vi được phép; chưa đạt thì ghi rõ, không gắn nhãn nghiệm thu hoàn tất. Giữ email tắt.
6. Kiểm alias/canonical/sitemap, theo dõi mã lỗi/số lượng; không ghi phone/token/mã OJ. Khi lỗi, dùng rollback/restore đã được chuẩn bị cho thay đổi đó.

[CI/CD](CICD_SETUP.md), [cấu hình Vercel–Supabase](SETUP_VERCEL_SUPABASE.md), [release mã nguồn](RELEASES.md). GitHub Release là bước riêng với version/tag/gói/checksum.

## Gặp lỗi thì kiểm ở đâu?

| Hiện tượng | Kiểm tra |
|---|---|
| `redirect_uri_mismatch` | Callback URI trong Google phải đúng Supabase project ref và `/auth/v1/callback` |
| Google trả về nhầm domain | `APP_ORIGIN`, Supabase Redirect URLs và cookie cùng hostname |
| Google báo access blocked khi Testing | Đúng Gmail trong Test users, đúng OAuth client |
| CAPTCHA không sẵn sàng | Cặp key/hostname/action, không tắt kiểm tra để thử tiếp |
| Đăng nhập503 trước khi mở Google | Migration29/30, budget RPC, key server và cấu hình CAPTCHA |
| “Hồ sơ đang chờ cập nhật database” | Migration19/21/22/30/31 và schema cache; không ghi bảng trực tiếp |
| Avatar không lưu được | Bucket/policy, service key server-only, RPC/registry và giới hạn ảnh |
| OJ chưa kết nối/503 | Migration32, instance/origin/read/manage key, quota và receipt pending |
