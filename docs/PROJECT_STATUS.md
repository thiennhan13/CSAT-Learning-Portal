# Trạng thái dự án và việc còn lại

## Repository và môi trường

| Phạm vi | Trạng thái đã kiểm |
|---|---|
| Nguồn chính thức | `thiennhan13/CSAT-Learning-Portal`, main; mọi phát triển tiếp theo tại đây |
| Đối chiếu Git 06/11/2026 | Main `fba27da` chứa đầy đủ `128bfb5` và `67065a1`; đi trước main nguồn trước đó 3 commit, không thiếu commit; local/remote khớp khi kiểm |
| Visibility | Định hướng người dùng xác nhận: **public**, giấy phép sử dụng nội bộ CSAT. Repo thực tế còn **private** khi kiểm 06/11; chưa đổi trong đợt rà docs |
| CI | [Merge `7a0fcbf`](https://github.com/thiennhan13/CSAT-Learning-Portal/actions/runs/42223733801) và [commit docs `fba27da`](https://github.com/thiennhan13/CSAT-Learning-Portal/actions/runs/42225578759) đều đạt Quality Node 24 và PostgreSQL 17 Windows khi kiểm 06/11 |
| Deploy 06/11 | GitHub ghi deployment Production `7600976401` của `7a0fcbf` success. Chưa đọc runtime/env trong Vercel; URL deployment trực tiếp yêu cầu SSO |
| Domain 06/11 | `/team` 200, `/gia-su` 308 tới `/team`, `/parents` chưa phiên 307 tới `/login`, `/login` 200; sitemap 17 URL tiếng Anh |
| Database | Supabase hiện tại đã áp 19/21/22/29–32 ngày 03/11 và 33–34 ngày 06/11 sau backup/diễn tập; registry đã kiểm đến `20261105_34`. Không chạy lại |
| Staging | Chưa có Supabase/OJ thử riêng. Fixture, PGlite/PostgreSQL và CI không được ghi thành nghiệm thu hosted |
| Release | Package/lockfile giữ nền 2.1.0; repo mới chưa có tag/Release khi kiểm 06/11. Tag lịch sử `v2.1.0` ở `4963d06` không chứa bản merge; phần mới ở [Chưa phát hành](../CHANGELOG.md#chưa-phát-hành) |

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
| Website | URL tiếng Anh/308, footer, đội ngũ 10 hồ sơ chọn lọc, chương trình/đăng ký, thành tích/bài viết, Tự học, chính sách riêng tư | Search Console/index/CWV, một đơn hợp lệ đến admin; không CMS hoặc form gửi giả |
| Email | Nền outbox/cron lịch sử; intake v2 không tạo mail | Không thuộc phát hành hiện tại; MAIL-01/02 và cấu hình gửi thật chưa đóng |

Luồng/quyền ở [ARCHITECTURE](ARCHITECTURE.md), [PORTAL_ACCESS_AND_ROUTES](PORTAL_ACCESS_AND_ROUTES.md); giao diện chi tiết ở [PARENT_UI_AUDIT](PARENT_UI_AUDIT.md), dữ liệu OJ ở [contract](CSATOJ_PARENT_DATA_CONTRACT.md). Không suy đã nghiệm thu toàn bộ chỉ vì có mã hoặc deployment success.

## Dữ liệu đã thực hiện — không chạy lại

Đợt 04/11 giữ Auth, tutors/hồ sơ/avatar/Storage, đơn tư vấn/lịch sử, catalog/template/default/registry và audit; thay lớp, học sinh/phụ huynh/liên kết cùng phát sinh theo phạm vi được duyệt.

Đã nhập một lớp B/nhóm 04/11–31/12/2026, bốn học sinh/bốn phụ huynh; phí trung tâm 80.000đ/buổi và học phí 100.000đ/học sinh/buổi. Mười hồ sơ/avatar khớp đã nhập và kiểm URL/checksum; tám hồ sơ còn lại để admin xử lý. Bucket/policy đã có. Không tạo buổi/điểm danh hoặc OJ grant trong đợt nhập đó. Các con số là snapshot 04/11, không phải số liệu live.

Backup đã phục hồi/đối soát và diễn tập trước thao tác; biên bản [DATABASE_REINITIALIZATION_20261104](DATABASE_REINITIALIZATION_20261104.md) giữ phạm vi và bằng chứng. Đây không phải quyền reset định kỳ.

## Bằng chứng kiểm chứng

- **Local bản merge, Node 24 ngày 06/11:** repo 50/50; database/API 294/294 không skip, gồm PostgreSQL thật; typecheck/lint strict/build đạt. Edge chuyên đề 39 nhóm/4.114 assertions.
- **Kiểm chọn lọc trước merge ngày 06/11:** quyền/URL/footer/đội ngũ 206 checks ở 320–1440px; CAPTCHA giả 77 checks; Tự học 322 assertions/20 bố cục; public 41 nhóm/658 checks và HTTP 17 URL. Fixture OJ đạt tải chậm/phân trang/thu hồi và nghiệp vụ thu/chứng chỉ.
- **Google thật 04/11:** người dùng xác nhận Google → nhập số → thấy đúng học sinh ở bản trước reset. Không thay nghiệm thu bộ dữ liệu mới hoặc mọi vai trò.
- **Supabase:** kiểm registry/quyền sau migration 33–34 ngày 06/11 đạt. Kiểm này không xác nhận đăng nhập thật hoặc API OJ.
- **Đợt chuẩn hóa hiện tại:** chỉ Markdown; kiểm diff/liên kết/repo guard. Không cần chạy lại build/DB/browser khi mã không đổi.

Log/ảnh/backup lưu nội bộ; lịch sử chi tiết từng lần sửa trong Git và tài liệu chuyên đề. Không nối các kết quả cũ thành một lần suite mới.

## Backlog và điều kiện đóng

| ID | Việc còn lại | Điều kiện |
|---|---|---|
| AUTH-01 | Nghiệm thu Auth/CAPTCHA/quyền | Ba vai trò, Google nhân sự, sai cổng/API/RPC, expiry/refresh/logout, khóa và thu hồi trên môi trường được phép |
| PARENT-01 | Portal thực tế | Một con/nhiều lớp, bản công bố, thu hồi, nhận xét, học phí và responsive; không thử luồng nhiều con |
| OJ-01 | Nghiệm thu CSATOJ | Cùng tài khoản ở admin/parent, activity là lượt nộp, hạng đúng phạm vi, timeout/receipt/revision/429/cursor và roster có quyền |
| PROFILE-01 | Hồ sơ/avatar | Upload/thay/gỡ/lỗi DB–Storage, revision/quyền; tám hồ sơ chưa khớp chờ admin |
| BILLING-01 | Pilot lớp/thu tiền | Roster và giá theo ngày, kỳ chốt, idempotency/concurrency, đổi gia sư và cùng ledger |
| INTAKE-01 | Nhận đơn | Lưu một lần, admin đúng nguồn/khóa học, cập nhật revision; không tự gửi mail |
| UI-01 | Lỗi theo trường của form đăng ký | Dùng fields từ API 422, invalid/focus, giữ bản nhập/request ID; cần kiểm lại caller khi nhận việc |
| SEC-01 | Mật khẩu khởi tạo gia sư | Chốt và kiểm luồng mời/đổi mật khẩu cùng xử lý tài khoản cũ; không reset hàng loạt |
| SEC-02 | Không xác minh sở hữu số | Giới hạn được chấp nhận của luồng tự nhận số; không đổi sang OTP/admin duyệt khi chưa có quyết định mới |
| DB-01 | Môi trường thử | Supabase/OJ riêng và nghiệm thu JWT/RLS/tích hợp thật; chain/concurrency fixture đã có |
| OPS-01 | Backup/khôi phục định kỳ | Đã restore cho đợt reset/migration; lịch, mã hóa, offsite và thời hạn giữ chưa chốt |
| GH-01 | Public và bảo vệ repo | Review dữ liệu/lịch sử/asset trước công khai; private hiện tại có API protection/ruleset 403, security alerts chưa xác minh |
| RELEASE-01 | Release tiếp theo | Chọn phiên bản mới, package/lock/tag khớp, CI đúng commit đạt, gói/checksum và ghi chú; không dời tag 2.1.0 |
| SEO-01 | Google Search | Người dùng xác minh/gửi sitemap, kiểm mẫu URL mới và index/CWV; chưa có quyền Search Console |
| MAIL-01 | Tuổi thư tổng hợp admin | Kiểm vòng đời qua 7 ngày/qua tháng; chỉ nhận việc khi được mở phạm vi email |
| MAIL-02 | Retry worker crash | Reclaim cách 5 phút, lease cũ không ghi đè mới |
| MAIL-03 | Domain/mail/intake | Chốt From và guard domain, Resend/thư nhận thật; thông báo đơn mới cần yêu cầu riêng |
| DEP-01 | Dependency | Giữ bản vá hiện có; kiểm advisory theo thời điểm thay đổi, không dùng audit cũ làm bằng chứng hiện tại |
| DATA-01 | Hồ sơ vận hành | Admin xác nhận liên hệ/trạng thái, sửa có audit; không lấy số học sinh thay số phụ huynh |
| ARCH-01 | Module lớp lớn | Chỉ tách khi có nhiệm vụ, giữ quyền/contract và kiểm thử; chưa duyệt tái cấu trúc toàn hệ thống |
| CONTENT-01 | E/K/PreVOI | Chờ nội dung được duyệt; hai poster thành tích chưa đủ xác minh tiếp tục ngoài runtime |

Backlog ghi việc còn lại, không tự cấp quyền thực hiện. Quyết định thay đổi lớn cần hỏi người dùng; quy trình thực hiện ở [CONTRIBUTING](../CONTRIBUTING.md).
