# Trạng thái dự án và việc còn lại

## Repository và môi trường

| Phạm vi | Trạng thái đã kiểm |
|---|---|
| Nguồn chính thức | `thiennhan13/CSAT-Learning-Portal`, main; mọi phát triển tiếp theo tại đây |
| Git 09/11/2026 | Đưa bản `095bd84` (V2/tag lớp và ghi nhận làm mới DB) lên main bằng fast-forward, giữ toàn bộ lịch sử. Người dùng chốt từ nay mọi commit đi thẳng main; cập nhật DECISIONS/CONTRIBUTING/bàn giao và hướng dẫn local. Ứng dụng giữ bằng chứng kiểm local bên dưới; CI và deployment của lần push main kiểm riêng |
| Cấu trúc tài liệu 07/11 | Gốc giữ README/LICENSE cùng cấu hình cần thiết; CONTRIBUTING/SECURITY ở `.github/`, changelog ở `docs/`. Quy tắc agent/workflow chỉ ở local, bị chặn khỏi Git/deploy/gói nguồn; CI YAML được giữ |
| Đối chiếu Git 07/11/2026 | Bản email `4b2faf1` đã commit/push fast-forward lên main từ `4a63668`; giữ lời văn chủ trung tâm sửa, không đổi migration 35/36. Bằng chứng triển khai ghi bằng commit tài liệu riêng |
| Visibility | Định hướng người dùng xác nhận: **public**, giấy phép sử dụng nội bộ CSAT. Repo thực tế còn **private** khi kiểm 06/11; chưa đổi trong đợt rà docs |
| CI | [Run `42343249904` của `4ff250d`](https://github.com/thiennhan13/CSAT-Learning-Portal/actions/runs/42343249904): **success**, cả Quality Node 24 và PostgreSQL 17 Windows đạt, tiếp nối bản ứng dụng `4b2faf1` cũng đã đạt. Cập nhật xác nhận lịch sau đó chỉ đổi tài liệu, có guard/diff check riêng |
| Deploy 07/11 | `4b2faf1`: GitHub/Vercel ghi Production `7617032677` **success**. [Deployment](https://csat-learning-portal-r84aeyjyg-thiennhan13s-projects.vercel.app). Node 24; người dùng xác nhận đã lưu receipt/reply-to trước push. Không đọc giá trị env Vercel |
| Domain 07/11 | Sau bản email: `/` và `/enroll` 200; `/admin/learning` chưa phiên 307; hai cron không Bearer 401; `/content/emails/templates.json` 404; logo PNG public 200, checksum khớp file repo đầy đủ |
| Database | Supabase đã áp đến **41** ngày 09/11 theo quyền người dùng; registry 36 phiên bản, mới nhất `20261109_41`. Bước áp 38 giữ nguyên digest dữ liệu 92 bảng. 39 xóa đúng 2 V1 không có tham chiếu, giữ 2 V2 chuẩn docs; 40/41 giữ nguyên dữ liệu. Cả 39/40/41 đối soát hash 90 bảng khác và từng dòng V2/default/config. Không chạy lại migration/reset đã áp |
| Chương trình 09/11 | Đã áp 39–41 production: chỉ còn basic V2 (24 chủ đề A/B) và advanced V2 (19 chủ đề C/D), 2 default giữ nguyên. Đọc lại production xác nhận khớp toàn bộ JSON chuẩn và 43 mã roadmap A/B/C; tên/diễn giải public vẫn theo biên tập riêng đã duyệt. AB/AC/BC/ABC phối nguồn; E không gộp kể cả khi đổi phân loại; K chọn A/B/C hoặc nội dung riêng. Snapshot lưu nguồn ID/version, revision/nháp/công bố/lịch sử; không thêm template chuẩn. Auth admin/email/settings giữ nguyên. UI K và placeholder E đã kiểm local; **chưa deploy ứng dụng**, chưa ghi thành đã hiện trên web production |
| Tag loại lớp local 09/11 | Tạo/tìm lớp hiển thị năm tag A/B/C/E/K; A/B/C gộp được, E/K riêng, tag không tương thích mờ và disabled. Tìm A+B dùng OR trả A/B/AB/AC/BC/ABC, kết hợp tên/trạng thái và reset trang. K vẫn chỉ mang tag K dù giáo án chọn A/B/C. Danh sách lớp hiện từng tag; mã tổ hợp chỉ giữ nội bộ theo schema 40, không cần migration mới. Tạo lớp giữ request ID khi thử lại cùng payload, chặn gửi lặp và ngày kết thúc trước ngày bắt đầu |
| Kiểm chương trình local | Node 24.22.1: **348/348 DB/API, 56/56 repo**, không skip; TypeScript, lint toàn repo và build placeholder đạt. PostgreSQL17 native diễn tập từ fresh-start qua39/40, tạo ABC đủ43 chủ đề và kiểm thu tiền đồng thời đạt. Edge toàn bộ parent-topic/backend fixture: **47/47 ca, 4.214 assertions** ở375/768/1440px, gồm54 bài, quyền theo nguồn/công bố/loại trừ, K chọn nguồn, E placeholder, tag OR/phân trang, tạo ABC/thử lại và đổi phân loại có conflict. Repo guard không có finding; 39/40/41 khớp hash bản đã áp. Không seed dữ liệu thật/gửi thư, chưa nghiệm thu hosted bằng học sinh/phụ huynh thật hoặc chạy CI cho bản thay đổi này |
| Làm mới 09/11 | Đã thực hiện production theo phạm vi người dùng sửa/duyệt, không tạo backup mới: xóa 66 Auth bằng Admin API, 10 avatar bằng Storage API và dữ liệu nghiệp vụ cũ. Kết quả lúc làm sạch: 1 Auth/1 identity admin, 1 dòng gia sư admin, 4 template, 2 default, 1 settings; chỉ đạo sau đó bỏ V1 nên hiện còn 2 template V2 như dòng chương trình bên trên. Profile công khai/avatar admin ban đầu không có, không tạo nội dung thay thế. Settings/email tháng/người nhận giữ nguyên qua hash, cờ tháng **true**. Mẫu thư trong Git và hàm render không đổi. Không seed lớp/học sinh hoặc gửi email thử |
| Nghiệm thu làm mới | Chủ dự án xác nhận đã thu hồi 2 grant OJ; cả hai trả 404 account_unavailable qua API đọc trước khi xóa mapping, không tự coi 404 là bằng chứng trạng thái grant độc lập. Auth ngoài admin không còn identity/session/refresh token/flow. 73 FK, 47 public RLS, 19 CHECK tiền hữu hạn; guard tạm đã gỡ và quyền schema phục hồi đúng manifest. Kiểm riêng kết nối mới: Auth Admin API đọc đúng admin, role authenticated của admin đọc được cấu hình/giáo trình/danh sách rỗng. `/`, `/enroll`, `/login` 200, admin chưa phiên 307, cron thiếu Bearer 401 |
| Sự cố trong bảo trì | Auth Admin xóa báo 500 do GoTrue cần USAGE public để xử lý FK sau khi thu hồi quyền PUBLIC tạm. Đã diễn tập và sửa guard để giữ quyền nội bộ GoTrue, client vẫn bị chặn, rồi hoàn tất xóa. Người dùng báo không vào admin trong cửa sổ chặn schema. Đã gỡ toàn bộ guard/khôi phục ACL, kiểm admin còn mật khẩu/identity/vai trò hoạt động. **Người dùng xác nhận đã đăng nhập được sau khôi phục**; không đổi mật khẩu/token admin |
| Kiểm chứng local 09/11 | Node 24: toàn bộ 342 kiểm thử DB/API và 52 kiểm thử repo đạt, gồm PostgreSQL 17 native; kiểm bổ sung quyền đọc profile và tương thích GoTrue/guard sau đó đạt riêng. Công cụ làm sạch kiểm unknown/stale preview, rollback khi lỗi và hash bảo toàn admin/config/giáo trình. Kiểm 2 lượt thu tiền đồng thời chỉ ghi 1 giao dịch. Không chạy CI hoặc deploy ứng dụng trong đợt này |
| Migration 35 | Đã áp production sau backup và phục hồi/diễn tập trên PostgreSQL local riêng; không restore đè production. Đối soát dữ liệu 90 bảng, RLS và quyền RPC đạt, không có operation xóa mới lúc áp. Ứng dụng tương thích `16bf24a` đã có deployment success; nghiệm thu Auth/Storage thật còn riêng |
| Migration 36 | Đã áp production ngày 07/11 sau backup và diễn tập restore local riêng; dữ liệu 92 bảng giữ nguyên, registry tăng đúng một dòng, trigger/marker/RLS/quyền đạt. Không tạo hàng đợi cho đơn cũ; email tháng vẫn tắt. Sau triển khai, chủ trung tâm xác nhận đã gửi email thành công; không gửi thử thật trong đợt áp SQL |
| Bản email 37 | 37 đã áp, mã `4b2faf1` production success; logo csat-mark đầy đủ/căn giữa, nội dung giữ sửa đổi người dùng. Người dùng xác nhận hai biến Vercel đã lưu. Cờ DB tháng **true**, revision 2, ba Gmail tổng hợp được giữ sau làm mới 09/11; audit/hàng đợi/lớp cũ đã xóa theo quyền đợt này. Chưa tạo run/gửi tháng sớm; thực nhận receipt/mẫu mới và lịch Vercel đối soát riêng |
| Staging | Chưa có Supabase/OJ thử riêng. Fixture, PGlite/PostgreSQL và CI không được ghi thành nghiệm thu hosted |
| Release | Package/lockfile giữ nền 2.1.0; repo mới chưa có tag/Release khi kiểm 06/11. Tag lịch sử `v2.1.0` ở `4963d06` không chứa bản merge; phần mới ở [Chưa phát hành](CHANGELOG.md#chưa-phát-hành) |

[Đối soát repository](REPOSITORY_HANDOFF.md), [quy trình release](RELEASES.md). Đổi remote không di chuyển thư mục local hoặc chuyển settings/secrets/tag/Release của GitHub.

## Đã có trong mã

| Chức năng | Phạm vi hiện hành | Nghiệm thu còn lại |
|---|---|---|
| Quyền và đăng nhập | Tách admin/gia sư/Google phụ huynh tại proxy, API, RPC/RLS; giữ phiên, callback đúng vai trò; không reset CAPTCHA sau thành công | Phiên thật ba vai trò, sai cổng/trang con/API, khóa giữa phiên, refresh/logout và Google trùng nhân sự |
| Phụ huynh | Google → số khớp → một con; trạng thái chưa khớp/đã có chủ/khóa; reader dùng quyền hiện hành | Gmail thứ hai, chuyển/khóa và tranh chấp trên Supabase thật |
| UI phụ huynh | Palette đã duyệt, nền trắng, menu trái; lịch nộp ô vuông toàn ngang và ba số riêng; tiến độ pixel; bản đồ lớp mobile riêng | OJ/activity thật, dữ liệu dài/rỗng và phiên phụ huynh được phép |
| CSATOJ | Exchange/receipt/accounts, mapping/grant revision, quota; tải theo vùng, giữ nội dung/nối trang và chặn phản hồi cũ; không polling | Kết nối thật, activity, hai contest, hạng lớp/contest, cursor, 429 và thu hồi |
| Gia sư | Hồ sơ/chứng chỉ nhiều mục, revision/audit, avatar registry; lưu hiển thị ngay | Upload/thay/gỡ bằng phiên thật, lỗi Storage/DB và quyền sửa |
| Lớp/điểm danh/học phí | Enrollment/phân công/giá theo ngày, roster/snapshot, chốt atomic, ledger; gia sư thu đủ dư nợ chứng từ theo phân công hiện tại | Pilot lớp, vắng/chuyển/nghỉ, hai người thu, đổi gia sư và phụ huynh/admin đối soát ledger |
| Lưu trữ/xóa tài khoản | Hai nút riêng cho học sinh/gia sư; phụ huynh xóa cứng, operation Auth/Storage thử lại; học sinh cả hai mode giải phóng phụ huynh/số. Xóa hoàn toàn có thể thay đổi lịch sử/báo cáo riêng | DB 35 đã áp; nghiệm thu Supabase Auth/Storage thật trên môi trường thử; dọn phụ huynh cũ bằng cùng luồng sau khi được phép |
| Module lớp | Ba cụm lịch, học sinh/học phí và điều kiện lớp; hook snapshot/error/retry, request ID và ngày hiệu lực Việt Nam; đã kiểm Edge | Theo dõi tích hợp khi phát hành, không đồng nghĩa đã nghiệm thu nghiệp vụ dữ liệu thật |
| Website | URL tiếng Anh/308, footer, đội ngũ 10 hồ sơ chọn lọc, chương trình/đăng ký, thành tích/bài viết, Tự học, chính sách riêng tư | Search Console/index/CWV, một đơn hợp lệ đến admin; không CMS hoặc form gửi giả |
| Email | Thông báo ba Gmail đã gửi thành công theo xác nhận người dùng. Schema 37 production hỗ trợ HTML/văn bản, receipt cho đơn mới và nhắc gia sư theo lớp ngày 28; đã sửa MAIL-01/02 | Kiểm deployment/cờ gửi và hộp thư thực tế của mẫu mới; theo dõi đợt ngày 28 |

Luồng/quyền ở [ARCHITECTURE](ARCHITECTURE.md), [PORTAL_ACCESS_AND_ROUTES](PORTAL_ACCESS_AND_ROUTES.md); giao diện chi tiết ở [PARENT_UI_AUDIT](PARENT_UI_AUDIT.md), dữ liệu OJ ở [contract](CSATOJ_PARENT_DATA_CONTRACT.md). Không suy đã nghiệm thu toàn bộ chỉ vì có mã hoặc deployment success.

## Dữ liệu đã thực hiện — không chạy lại

Đợt 04/11 giữ Auth, tutors/hồ sơ/avatar/Storage, đơn tư vấn/lịch sử, catalog/template/default/registry và audit; thay lớp, học sinh/phụ huynh/liên kết cùng phát sinh theo phạm vi được duyệt.

Đã nhập một lớp B/nhóm 04/11–31/12/2026, bốn học sinh/bốn phụ huynh; phí trung tâm 80.000đ/buổi và học phí 100.000đ/học sinh/buổi. Mười hồ sơ/avatar khớp đã nhập và kiểm URL/checksum; tám hồ sơ còn lại để admin xử lý. Bucket/policy đã có. Không tạo buổi/điểm danh hoặc OJ grant trong đợt nhập đó. Các con số là snapshot 04/11, không phải số liệu live.

Backup đã phục hồi/đối soát và diễn tập trước thao tác; biên bản [DATABASE_REINITIALIZATION_20261104](DATABASE_REINITIALIZATION_20261104.md) giữ phạm vi và bằng chứng. Đây không phải quyền reset định kỳ.

## Bằng chứng kiểm chứng

- **Sau deployment bản email 37:** bật riêng `parent_portal_settings.email_enabled`, revision 1→2, thêm ba Gmail trung tâm vào danh sách trước đó trống, có audit; không sửa liên hệ hoặc dữ liệu học/tài chính. Kiểm renderer trên Supabase bằng dữ liệu giả chỉ đọc: cả năm mẫu đúng logo/căn giữa, escape, HTML/văn bản và dưới ngưỡng cắt thư. Sáu kiểm HTTP/domain và checksum logo đạt. Review run/outbox và receipt đều 0 sau kiểm; không gửi thử hoặc tạo đơn giả. Chủ tài khoản xác nhận cả hai Cron Jobs **Enabled**, chưa chạy thử. Lịch tháng cấu hình 08:00 Việt Nam ngày 28; lịch phục hồi đơn/receipt 07:00 hằng ngày. Thử cron bằng khóa local trước đó trả 401 do khác khóa Vercel; không đổi secret hoặc tắt bảo vệ. Chưa nghiệm thu cron có xác thực/thực nhận thư mới. Trước đợt phát hành đã có một thông báo accepted và một thông báo failed `provider_http_401`; giữ nguyên để admin đối soát theo request ID, không reset/gửi lại mù.

- **Supabase production migration 37, ngày 07/11:** backup bốn schema `public`/`csat_internal`/`auth`/`storage` (metadata), kiểm checksum/archive, restore vào PostgreSQL local riêng rồi diễn tập đúng SQL SHA-256 `351be2314ab65505d0152b13203f94c466abcfe808e67c2b62be20c0fd5b5242` đạt. Transaction production bảo toàn dữ liệu các cột cũ của **92 bảng**, registry **31→32**, mới nhất `20261107_37`; 13 kiểm tra cấu trúc/quyền/RLS/trigger/logo đạt. Không restore production, backfill receipt, đổi Auth/Storage policy hoặc áp lại 35/36. Backup/manifest/kết quả ở kho nội bộ ngoài Git.

- **Bản email 37, local Node 24.22.1 ngày 07/11:** kiểm lại toàn bộ DB/API **336/336 không skip**, gồm PostgreSQL 17 cạnh tranh claim/budget; repo **52/52**, typecheck/lint strict/build placeholder Next 16.4.1 đạt. Edge năm mẫu ở 320/375/700px sáng/tối đạt **300 checks**, gồm logo đúng nguồn 1200×603, đầy đủ/căn giữa/đúng tỷ lệ, bàn phím và không overflow. UI quản trị đạt tám bố cục, preview trước tạo đợt, lớp không thiếu nhận xét, tạo không gửi và đối soát. Không gửi email thật hoặc tạo đơn giả để kiểm thử. Local/Edge không thay nghiệm thu Gmail/Outlook thật.

- **Thông báo đơn mới 07/11, local Node 24.22.1:** repo/package 52/52; toàn bộ DB/API 330/330, không skip, gồm PostgreSQL 17 với hai submission cùng ID và hai worker claim một thư. Kiểm chọn lọc lại API sau thay đổi cuối đạt 11/11; kiểm migration/legacy queue đạt. Trước phát hành main chạy lại toàn bộ 52/330, typecheck, lint strict, build placeholder Next 16.4.1 và guard 724 tệp/0 finding đạt. Chỉ đổi backend/cấu hình/docs, không đổi UI nên không chạy lại browser QA. CI/deployment kiểm riêng theo SHA phát hành; không gửi email thử thật trong đợt này.
- **Supabase production migration 36, ngày 07/11:** backup `public`/`csat_internal`/`auth`/`storage` (metadata), checksum và archive đọc được; restore vào PostgreSQL local loopback riêng rồi diễn tập cùng SQL SHA-256 `3273acdce7253df5fe7987d781109fb537524f63d15b2d9b487f0c2c061ae3cc` đạt. Transaction production bảo toàn dữ liệu các cột cũ của 92 bảng; registry 30→31, mới nhất `20261107_36`. Trigger, marker, ba Gmail, RLS, quyền worker/claim và thu hồi writer v1 đạt; không backfill hoặc reset dữ liệu. Backup/manifest/đối soát lưu ngoài Git tại kho đã chọn. Không restore production, không đổi Storage/Auth hoặc bật email tháng. Cấu hình và thực nhận email đối soát riêng theo [runbook](EMAIL_VERCEL_SETUP_20260914.md).

- **Chuẩn hóa tài liệu 07/11, Node 24 và dependency đúng lockfile:** repo/package 52/52, DB/API 325/325 không skip, typecheck, lint strict, build placeholder và guard 721 tệp/0 finding đạt. Index xác nhận 16 tệp gốc, chỉ README/LICENSE là Markdown, không còn tệp agent/workflow được theo dõi. Kiểm nguyên văn bảo toàn quy định motion và các liên kết mới đạt. Không chạy lại browser QA vì không đổi UI/runtime; không ghi production hoặc chạy migration trong đợt này. CI/deployment của commit dọn tài liệu được kiểm riêng sau push, không suy từ bằng chứng của `16bf24a`.
- **Local bản merge, Node 24 ngày 06/11:** repo 50/50; database/API 294/294 không skip, gồm PostgreSQL thật; typecheck/lint strict/build đạt. Edge chuyên đề 39 nhóm/4.114 assertions.
- **Kiểm chọn lọc trước merge ngày 06/11:** quyền/URL/footer/đội ngũ 206 checks ở 320–1440px; CAPTCHA giả 77 checks; Tự học 322 assertions/20 bố cục; public 41 nhóm/658 checks và HTTP 17 URL. Fixture OJ đạt tải chậm/phân trang/thu hồi và nghiệp vụ thu/chứng chỉ.
- **Google thật 04/11:** người dùng xác nhận Google → nhập số → thấy đúng học sinh ở bản trước reset. Không thay nghiệm thu bộ dữ liệu mới hoặc mọi vai trò.
- **Supabase:** kiểm registry/quyền sau migration 33–34 ngày 06/11 đạt. Kiểm này không xác nhận đăng nhập thật hoặc API OJ.
- **Supabase production, ngày 07/11:** áp duy nhất migration 35 theo quyền người dùng. Backup bốn schema `public`/`csat_internal`/`auth`/`storage` (metadata), phục hồi vào PostgreSQL loopback và diễn tập cùng SHA-256 SQL đạt. Transaction production đối chiếu digest các cột cũ của 90 bảng trước/sau, giữ nguyên dữ liệu; registry tăng đúng một dòng lên 30 phiên bản. RLS, quyền start/status/finish, ràng buộc một–một và operation/context rỗng đạt. Không xóa tài khoản/hồ sơ thật hoặc thay Storage policy; backup không chứa byte avatar. Backup và kết quả chi tiết lưu nội bộ ngoài Git.
- **Kiểm lại production chỉ đọc ngày 07/11:** registry vẫn mới nhất `20261106_35` với 30 phiên bản; ba RPC start/status/finish, RLS hai bảng private và trigger Auth guard tồn tại. Không áp lại migration hoặc restore production.
- **Lưu trữ/xóa và module, local Node 24 ngày 06/11:** repo 50/50; toàn bộ database/API 325/325 không skip, gồm 12 ca migration 35 với PostgreSQL 17 cạnh tranh claim/transfer/enrollment/xóa trùng, dữ liệu dùng chung và migration fail atomic khi định nghĩa lệch. Typecheck, lint strict, build placeholder và repo guard 726 tệp/0 finding đạt. Trạng thái CI/deployment của commit đã push được ghi trong bảng môi trường phía trên.
- **Edge trên build cuối, fixture loopback:** tài khoản 21/21 (hai nút, cảnh báo, hủy/focus/busy, Auth lỗi rồi tải lại/thử lại, danh sách lưu trữ, dọn Auth/Storage); cụm lớp 25/25 (form, giá/ngày hiệu lực, lịch lẻ/loạt, lỗi tải/thử lại, mobile/tối); hồi quy 48/48 (đổi tên, học phí, điểm danh, lịch gia sư và năm khóa công khai). Đã xem ảnh desktop/mobile/sáng–tối. Chưa thay nghiệm thu phiên và Auth/Storage Supabase thật hoặc production.

Log/ảnh/backup lưu nội bộ; lịch sử chi tiết từng lần sửa trong Git và tài liệu chuyên đề. Không nối các kết quả cũ thành một lần suite mới.

## Backlog và điều kiện đóng

| ID | Việc còn lại | Điều kiện |
|---|---|---|
| AUTH-01 | Nghiệm thu Auth/CAPTCHA/quyền | Ba vai trò, Google nhân sự, sai cổng/API/RPC, expiry/refresh/logout, khóa và thu hồi trên môi trường được phép |
| PARENT-01 | Portal thực tế | Một con/nhiều lớp, bản công bố, thu hồi, nhận xét, học phí và responsive; không thử luồng nhiều con |
| OJ-01 | Nghiệm thu CSATOJ | Cùng tài khoản ở admin/parent, activity là lượt nộp, hạng đúng phạm vi, timeout/receipt/revision/429/cursor và roster có quyền |
| PROFILE-01 | Hồ sơ/avatar | Upload/thay/gỡ/lỗi DB–Storage, revision/quyền khi tạo gia sư mới; hồ sơ chờ khớp cũ đã xóa trong đợt 09/11 |
| BILLING-01 | Pilot lớp/thu tiền | Roster và giá theo ngày, kỳ chốt, idempotency/concurrency, đổi gia sư và cùng ledger |
| INTAKE-01 | Nhận đơn | Đối chiếu một đơn hợp lệ từ form đến admin, kể cả khi gửi lại cùng ID. Xác nhận đúng nguồn, khóa học và revision khi cập nhật trạng thái. Thực nhận email theo MAIL-03 |
| UI-01 | Lỗi theo trường của form đăng ký | Dùng fields từ API 422, invalid/focus, giữ bản nhập/request ID; cần kiểm lại caller khi nhận việc |
| SEC-01 | Mật khẩu khởi tạo gia sư | Chốt và kiểm luồng mời/đổi mật khẩu cùng xử lý tài khoản cũ; không reset hàng loạt |
| SEC-02 | Không xác minh sở hữu số | Giới hạn được chấp nhận của luồng tự nhận số; không đổi sang OTP/admin duyệt khi chưa có quyết định mới |
| SEC-03 | Hạn mức nguồn claim phụ huynh | API dùng nguồn+UID nhưng RPC authenticated tự băm UID cho cả hai khóa. Cần chuyển claim sang đường service xác minh actor/nguồn, phối hợp API+migration và deploy cùng nhau; 38 chưa sửa mục này để giữ ứng dụng đang chạy tương thích |
| DB-01 | Môi trường thử | Supabase/OJ riêng và nghiệm thu JWT/RLS/tích hợp thật; chain/concurrency fixture đã có |
| OPS-01 | Backup/khôi phục định kỳ | Đã restore cho đợt reset/migration; lịch, mã hóa, offsite và thời hạn giữ chưa chốt |
| GH-01 | Public và bảo vệ repo | Review dữ liệu/lịch sử/asset trước công khai; private hiện tại có API protection/ruleset 403, security alerts chưa xác minh |
| RELEASE-01 | Release tiếp theo | Chọn phiên bản mới, package/lock/tag khớp, CI đúng commit đạt, gói/checksum và ghi chú; không dời tag 2.1.0 |
| SEO-01 | Google Search | Người dùng xác minh/gửi sitemap, kiểm mẫu URL mới và index/CWV; chưa có quyền Search Console |
| MAIL-01 | Tuổi thư tổng hợp admin | Đã sửa trong 37 production: theo tuổi thư admin, giữ snapshot; kiểm qua tháng/7 ngày đạt |
| MAIL-02 | Retry worker crash | Đã sửa trong 37 production: mốc năm phút tại claim, chặn reclaim sớm và stale finish |
| MAIL-03 | Thực nhận thư mới | Mẫu/luồng đã duyệt, 37 đã áp; kiểm deployment/cờ gửi, receipt từ đơn hợp lệ và thư gia sư ngày 28 theo [runbook](EMAIL_VERCEL_SETUP_20260914.md) |
| DEP-01 | Dependency | Giữ bản vá hiện có; kiểm advisory theo thời điểm thay đổi, không dùng audit cũ làm bằng chứng hiện tại |
| DATA-01 | Hồ sơ vận hành | Admin xác nhận liên hệ/trạng thái, sửa có audit; không lấy số học sinh thay số phụ huynh |
| ACCOUNT-01 | Nghiệm thu lưu trữ/xóa hosted | DB 35 đã áp; còn Auth/Storage thử thật, retry sau timeout/tải lại, bảo vệ tài khoản nhân sự và kiểm số được nhận lại; chỉ dọn dữ liệu cũ theo phạm vi được giao |
| CONTENT-01 | E/K/PreVOI | Chờ nội dung được duyệt; hai poster thành tích chưa đủ xác minh tiếp tục ngoài runtime |

Backlog ghi việc còn lại, không tự cấp quyền thực hiện. Quyết định thay đổi lớn cần hỏi người dùng; quy trình thực hiện ở [CONTRIBUTING](../.github/CONTRIBUTING.md).
