# Trạng thái dự án và việc còn lại

## Repository và môi trường

Các mốc dưới đây là bằng chứng tại lần kiểm, không phải số liệu live. Mã, migration, deployment và nghiệm thu hai hệ thống được ghi riêng.

| Phạm vi | Mốc đã kiểm |
|---|---|
| Repository | `thiennhan13/CSAT-Learning-Portal`, nhánh `main`; commit trực tiếp sau review/kiểm chứng, không force-push. Bản ứng dụng tên/slug OJ: `8b6c31a` ngày 12/11 |
| CI bản ứng dụng | [Run 43228487071](https://github.com/thiennhan13/CSAT-Learning-Portal/actions/runs/43228487071), `8b6c31a`: **success**, Quality Node 24 và PostgreSQL 17 Windows đều đạt |
| Vercel 12/11 | `8b6c31a`, Production `7738707229` **success**. [Deployment](https://csat-learning-portal-agh7ti7ij-thiennhan13s-projects.vercel.app). Không suy từ deployment rằng OJ/Google/Storage thật đã nghiệm thu |
| Supabase 14/11 | Đã áp **43**, registry 38 phiên bản, mới nhất `20261114_43`. Thêm RPC đọc hồ sơ học sinh theo phân công; đối chiếu dữ liệu 92 bảng và ACL/RLS cũ không đổi. Kết nối mới kiểm registry, quyền và đọc/từ chối đúng phạm vi đạt. Không chạy lại migration/reset |
| Email | Thông báo ba Gmail đã gửi thành công theo xác nhận người dùng. 36–37 đã áp; mẫu csat-mark/receipt/nhắc tháng đã triển khai. Người dùng xác nhận lưu hai biến receipt/reply-to và hai Cron Jobs Enabled. Cờ tháng DB đã bật, người nhận tổng hợp giữ qua làm mới 09/11. Thực nhận receipt/mẫu tháng và cron có xác thực còn cần đối soát |
| Staging | Chưa có bằng chứng Supabase/OJ thử riêng. Fixture/PGlite/PostgreSQL/CI không thay nghiệm thu hosted |
| GitHub/Release | Định hướng public, giấy phép nội bộ CSAT; lần kiểm 06/11 repo còn private, protection/ruleset trả 403. Package giữ nền 2.1.0; tag lịch sử `4963d06` không đại diện main hiện tại. Không tự đổi visibility/tag hoặc tạo Release |

Đợt dọn tài liệu 12/11 chỉ đổi Markdown; không dùng trạng thái của đợt đó thay kiểm chứng bản ứng dụng 14/11. [Bàn giao OJ](CSATOJ_INTEGRATION.md), [database](../database/README.md), [phát hành](RELEASES.md).

**Thay đổi 14/11:** đã bổ sung hồ sơ đầy đủ chỉ đọc cho gia sư theo học sinh đang phụ trách (gồm lịch sử lớp khác/nhận xét nháp), chẩn đoán bootstrap xác minh và pop-up cookie theo lựa chọn mới nhất. Người dùng đã cho phép áp migration, cập nhật CI và commit/push main; **43 đã áp production**, kiểm sau commit database bằng kết nối chỉ đọc mới đạt. Các môi trường chưa áp 43 vẫn giữ fallback admin; trang hồ sơ mới của gia sư trả 503 hướng dẫn, không tự nới quyền. Không cần biến môi trường/package mới. CI/deploy ứng dụng phải kiểm riêng sau push.

## Đã có trong mã

| Chức năng | Phạm vi hiện hành | Nghiệm thu còn lại |
|---|---|---|
| Đăng nhập/quyền | Ba cổng admin/gia sư/Google phụ huynh; proxy/API/RPC/RLS. Turnstile một gate trước form, proof phiên tab; giữ xác minh khi reload/sai mật khẩu, logout vô hiệu hóa | Nghiệm thu ba vai trò, refresh và khóa giữa phiên theo AUTH-01 |
| Phụ huynh | Google → số khớp → một con; reader theo quyền hiện hành, chuyển/khóa có revision | Gmail khác, tranh chấp/chuyển/khóa và dữ liệu học/tài chính thật |
| CSATOJ | Exchange/receipt/accounts; contest nhận ID số/mã; tổ chức chỉ nhận tên/slug qua membership học sinh có grant; khóa nội bộ/revision, phân trang/thu hồi, không polling | Kết nối thật, activity, hai contest, hạng, cursor/429, timeout/receipt và thu hồi hai phía |
| Chương trình/lớp | A/B/C phối nguồn, E riêng, K nguồn hoặc nội dung riêng; snapshot/công bố. Ba cụm lịch, học sinh/học phí, điều kiện lớp; giá theo ngày hiệu lực | Pilot đổi lớp/gia sư/giá, point-in-time roster, chốt và thu cùng ledger |
| Quyền gia sư | Tạo học sinh mới trong lớp phụ trách, gia hạn kèm lịch, đổi loại theo revision; 43 đã áp production, thêm hồ sơ/lịch sử đầy đủ chỉ đọc cho đúng học sinh, không mở danh sách tổng hoặc quyền sửa giá/chốt sổ | Nghiệm thu phiên trình duyệt thật, chuyển gia sư/ngừng học và thu hồi giữa phiên |
| Hồ sơ/avatar | Certificates nhiều mục, revision; upload/cleanup theo registry và Storage | Upload/thay/gỡ, lỗi DB–Storage và quyền thật |
| Lưu trữ/xóa | Hai nút cho học sinh/gia sư; phụ huynh xóa cứng. Operation Auth/Storage thử lại, giải phóng số; ngoại lệ dọn lịch sử riêng có audit | Auth/Storage hosted, timeout/tải lại, bảo vệ nhân sự và nhận lại số |
| Website/nội dung | URL tiếng Anh/308, đội ngũ chọn lọc, carousel A/B/C/E/K; Tự học, 43 chủ đề/54 bài riêng có quyền, chính sách Messenger | Index/CWV/Search Console, một đơn hợp lệ tới admin và nghiệm thu dữ liệu thật |
| Email | Gửi ngay sau lưu đơn qua hàng đợi bền vững, cron phục hồi ngày; receipt riêng và nhắc gia sư ngày 28, không tự chốt/thu tiền | Thực nhận mẫu mới và đợt tháng theo [runbook](EMAIL_VERCEL_SETUP_20260914.md) |

[ARCHITECTURE](ARCHITECTURE.md) sở hữu luồng, [DECISIONS](DECISIONS.md) sở hữu quyết định, [contract OJ](CSATOJ_PARENT_DATA_CONTRACT.md) sở hữu trường/ngữ nghĩa dữ liệu.

## Bằng chứng kiểm chứng

- **Đăng nhập 21/11, production `5b2aa53`.** GET/HEAD từ dấu trang cũ trả 308 đến `portal.csatoj.vn/login`, giữ `?role=tutor`. API ở tên miền cũ trả 403 với `CSAT-ORIGIN` và request ID; trên tên miền chính, bootstrap trả 200 và nhận lại cookie. Gia sư đã mở dấu trang cũ và đăng nhập thành công trên máy từng báo CF110200 theo xác nhận của người dùng. [Runbook đăng nhập](LOGIN_CAPTCHA.md).

- **Hồ sơ/cookie/đăng nhập, local 14/11, Node 24.22.1:** repo **59/59**, database/API **357/357**, không skip, gồm migration 43 trên PostgreSQL 17 native; typecheck/lint strict/build fixture đạt. Edge: login **202** kiểm, hồ sơ/cookie **31** kiểm, public smoke **36 nhóm / 32 bố cục / 335 assertions**, HTTP 17 trang đạt; pop-up/từ chối trên Next build thật đạt. Đã xem ảnh 320–1440px, sáng/tối; sửa tab hồ sơ mobile chồng nội dung và tương phản liên kết. Kiểm từ chối/đổi tab/SDK đã tải, giữ binding/proof, fallback admin trước 43. Build đạt sau giữ cache CSS lỗi trong scratch và cho phép tải font. Không gọi Auth/Cloudflare/đo lường thật, không gửi đơn/email, áp migration hoặc sửa dữ liệu production. Lỗi CSAT-SERVER/CF110200 của máy riêng vẫn cần request ID/log thật để xác định nguyên nhân gốc.
- **Migration 43, production 14/11:** kiểm đúng project/registry 42 trước áp; áp duy nhất 43 trong transaction, đối chiếu dữ liệu 92 bảng và quyền/RLS trước khi commit. Registry tăng 37→38; kết nối mới xác nhận function, quyền authenticated, chặn anon/service role và gia sư không hợp lệ, đọc đủ projection với một phân công hiện hành. Không tạo/sửa hồ sơ, Auth, Storage hoặc dữ liệu học phí; không reset/restore database. Kiểm RPC bằng ngữ cảnh vai trò tại database không thay nghiệm thu đăng nhập/phiên trình duyệt thật.

- **OJ/UX, local 12/11, Node 24.22.1:** repo **59/59**, database/API **353/353**, không skip; typecheck/lint strict/build fixture đạt. Edge 320–1440px sáng/tối/bàn phím đạt: key→ID, tên/slug qua nhiều trang, thiếu học sinh/trùng tên, OJ lỗi, revision conflict, giữ nhập và gửi lặp; hồi quy phụ huynh/OJ đạt, đã xem ảnh. Build sạch đạt sau giữ cache CSS lỗi trong scratch. Không đổi schema/env hoặc ghi OJ/Supabase thật.
- **Login gate, local 12/11:** database/API 353/353; API login 29/29; Edge 185 kiểm trên build, gồm cookie thật của route local, tab mới/reload/back-cache/logout, bộ nhớ bị chặn, retry/429, focus và no-JS. Hồi quy quyền/URL/giữ phiên 206 kiểm, HTTP 17 trang đạt. CF110200 riêng một máy chưa tái hiện/kết luận.
- **Trang chủ, local 11/11:** 42 nhóm/32 bố cục/840 assertions, 320–1440px, sáng/tối/no-JS/in; HTTP 17 trang đạt. Không suy đây là nghiệm thu bằng dữ liệu thật.
- **Email 37:** DB/API 336/336, repo 52/52 tại lần kiểm 07/11; năm mẫu ở 320/375/700px sáng/tối, 300 kiểm và UI quản trị đạt. MAIL-01/02 đã sửa trong 37: tuổi tổng hợp theo thư admin và chờ năm phút kể cả worker crash. Đây là bằng chứng lịch sử, không gộp thành một suite mới hoặc chứng minh thực nhận tháng.

## Dữ liệu và bảo trì đã kết thúc

Đợt làm mới **09/11** thay trạng thái nhập mẫu **04/11**: xóa 66 Auth ngoài admin, 10 avatar và dữ liệu vận hành theo phạm vi riêng; giữ admin/dòng gia sư, cấu hình/email, giáo trình. Mốc sau 39–41 còn hai nguồn V2/hai mặc định. Các số là ảnh chụp lúc thao tác, không mô tả dữ liệu hiện tại.

Người dùng xác nhận thu hồi hai grant OJ và đăng nhập admin lại sau khôi phục ACL bảo trì. Không xóa tài khoản/bài nộp OJ. Đợt 09/11 không tạo backup mới theo chỉ đạo riêng. Các lần backup được diễn tập trước đó phục hồi vào PostgreSQL local, **không restore đè production**; dump database không chứa byte avatar. Không chạy lại reset/nhập mẫu để sửa chức năng. [Giới hạn bảo trì](../database/README.md#bảo-trì-và-dữ-liệu-lịch-sử).

## Chuẩn hóa tài liệu 12/11

Gỡ 21 tài liệu chuyển hướng, kế hoạch đã thay thế và nhật ký triển khai/QA khỏi cây hiện hành; quy tắc còn giá trị được gộp vào nguồn chủ quản. Giữ SQL/fixture và tệp còn được migration tham chiếu. [Danh mục](README.md) xác định trách nhiệm; [bàn giao OJ](CSATOJ_INTEGRATION.md) là tài liệu riêng để chia sẻ. Kiểm Node 24: repo 59/59; 102 Markdown, 428 liên kết tương đối và 28 tiêu đề đích không lỗi. Không đổi mã ứng dụng, migration hoặc dữ liệu production trong đợt dọn docs. Lịch sử chi tiết dùng Git/kho nội bộ.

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
| MAIL-03 | Thực nhận thư mới | Mẫu/luồng đã duyệt, 37 đã áp; kiểm deployment/cờ gửi, receipt từ đơn hợp lệ và thư gia sư ngày 28 theo [runbook](EMAIL_VERCEL_SETUP_20260914.md) |
| DEP-01 | Dependency | Giữ bản vá hiện có; kiểm advisory theo thời điểm thay đổi, không dùng audit cũ làm bằng chứng hiện tại |
| DATA-01 | Hồ sơ vận hành | Admin xác nhận liên hệ/trạng thái, sửa có audit; không lấy số học sinh thay số phụ huynh |
| ACCOUNT-01 | Nghiệm thu lưu trữ/xóa hosted | DB 35 đã áp; còn Auth/Storage thử thật, retry sau timeout/tải lại, bảo vệ tài khoản nhân sự và kiểm số được nhận lại; chỉ dọn dữ liệu cũ theo phạm vi được giao |
| CONTENT-01 | E/K/PreVOI | Chờ nội dung được duyệt; hai poster thành tích chưa đủ xác minh tiếp tục ngoài runtime |

Backlog ghi việc còn lại, không tự cấp quyền thực hiện. Quyết định thay đổi lớn cần hỏi người dùng; quy trình thực hiện ở [CONTRIBUTING](../.github/CONTRIBUTING.md).
