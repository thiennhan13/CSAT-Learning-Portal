# Email có điều kiện và tích hợp CSATOJ

Thông báo đơn mới có migration 36 đã áp production; người dùng xác nhận gửi thành công ngày 07/11/2026. Schema mẫu HTML, receipt và nhắc tháng 37 đã áp production theo duyệt của chủ trung tâm; trạng thái deployment/cờ gửi kiểm theo [email Vercel](EMAIL_VERCEL_SETUP_20260914.md). CSATOJ đã có adapter grants/accounts; nghiệm thu thật còn chờ. [PROJECT_STATUS](PROJECT_STATUS.md), [setup](SETUP_VERCEL_SUPABASE.md).

## 1. Phân biệt các tích hợp

**Form website:** intake v2 có consent/idempotency/retry, Origin/rate limit và chỉ báo tiếp nhận sau lưu. Migration 36 thêm hàng đợi thông báo cùng transaction cho đơn mới tới ba Gmail; cần áp SQL và deploy/cấu hình/nghiệm thu riêng. Học liệu giữ sao chép/liên hệ. Production đã bật tiếp nhận; chưa coi email đã hoạt động chỉ từ mã local hoặc cấu hình key. Đọc [PUBLIC_WEBSITE](PUBLIC_WEBSITE.md), [backend](BACKEND_COMPLETION.md) và [runbook email](EMAIL_VERCEL_SETUP_20260914.md).

| Thành phần | Vai trò | Trạng thái |
|---|---|---|
| Supabase URL + anon/service_role | Database, đăng nhập, API nội bộ, Storage | Cần ngay cho Portal; dùng đúng môi trường |
| Resend API key + domain verified | Gửi tư vấn, nhắc gia sư, tổng hợp admin | Đã thêm domain `portal.csatoj.vn` theo chủ trung tâm; còn xác nhận nhà cung cấp, cấu hình và nghiệm thu gửi |
| Hộp thư tên miền | Nhận và trả lời thư như một mailbox | Tùy chọn; không bắt buộc để Resend gửi |
| Gmail API hoặc App Password | Quyền thao tác Gmail/SMTP Gmail | Không cần trong giải pháp đã duyệt |
| API CSATOJ | Bài giải, tổng bài, ranking contest lớp | Portal đã có adapter grants/accounts; dữ liệu activity/quyền và API hosted cần nghiệm thu |

## 2. Những việc phải sửa trước khi bật email tháng

Hai lỗi của nhánh `claim` trong migration 21 được sửa ở **migration 37 đã áp production**, không sửa tệp đã phát hành. Nghiệm thu thực nhận theo từng luồng ở runbook.

### MAIL-01 — không làm quá hạn bản tổng hợp admin vừa tạo

- Hiện tại: thư queued chưa từng thử bị chuyển kiểm tra thủ công khi `review_email_runs.created_at` quá 7 ngày, không phân biệt kind.
- Tình huống: đợt cũ còn việc cần xử lý; bản tổng hợp admin được tạo muộn rồi bị claim coi là quá hạn ngay dù bản thân thư mới tạo.
- Bản 37: dùng `review_email_outbox.created_at` cho tuổi thư admin; giữ tuổi run/cửa sổ tháng cho thư gia sư, snapshot, khóa chống trùng và giới hạn thử.
- Nghiệm thu: đợt hơn 7 ngày, tổng hợp admin mới tạo vẫn đủ điều kiện gửi; thử qua tháng, gọi trùng/đồng thời; không gửi lại thư đã accepted.

### MAIL-02 — giữ khoảng cách retry kể cả worker bị gián đoạn

- Hiện tại: lease hết sau 3 phút có thể được claim lại; nhánh reclaim không kiểm tra `next_attempt_at`. Mốc 5 phút chỉ được ghi ở `finish`, nên khi worker dừng trước finish có thể thử lại quá sớm.
- Bản 37: lưu mốc năm phút ngay lúc claim và kiểm cả nhánh reclaim, gồm khoảng đệm hai phút sau lease ba phút để bảo vệ job legacy. Giữ tối đa ba lần, cửa sổ 23 giờ, payload và idempotency key không đổi.
- Nghiệm thu: worker dừng trước finish; tại hơn 3 phút nhưng chưa đủ 5 phút không claim lại; đủ 5 phút mới được thử; worker cũ hoàn thành trễ không ghi đè lease mới; không xóa/reset job để gửi lại.

Kiểm riêng trong `email-templates-receipts.test.cjs`: digest mới của run cũ, tuổi thư admin, qua tháng, lease crash/đủ năm phút, stale finish và payload không đổi. Local không thay nghiệm thu hộp thư production; đối soát riêng theo runbook.

## Hợp đồng hàng đợi cần giữ

- Payload và idempotency key ổn định qua retry; From/recipient theo snapshot, không sửa job đã thử gửi.
- Email tháng/receipt bản 37: lease ba phút, retry cách ít nhất năm phút kể cả crash, tối đa ba lần và cửa sổ tự động dưới 23 giờ. Không sửa payload của run legacy.
- `accepted` chỉ là nhà cung cấp tiếp nhận. Không tự retry accepted; hết cửa sổ/số lần hoặc kết quả chưa rõ chuyển kiểm tra thủ công.
- Worker chỉ ghi finish nếu đúng lease, kiểm kết quả `updated`; dành thời gian cho ghi kết quả, không reset/xóa job để gửi lại.
- Đợt tháng duy nhất từ ngày 28 theo giờ Việt Nam, một thư/gia sư. Phạm vi lấy từ roster và phân công hiện hành, không đồng nhất với học sinh đã điểm danh có mặt.
- Khôi phục đợt bị bỏ lỡ trong tháng từ ngày 28 hoặc tháng liền trước ngày 1–7; ghi snapshot lúc khôi phục, không giả thời điểm cũ.
- Tổng hợp admin giữ số liệu tại lúc lập đợt và liên kết Portal để xem hiện tại. Không suy “xử lý hết” thành “gửi thành công hết”.
- Tuổi thư chưa từng gửi cần phân biệt loại thư theo MAIL-01; giữ lịch sử/hàng chờ cũ và đối soát riêng.

## 3. Khi sẵn sàng Resend/domain gửi

Chủ trung tâm thực hiện tài khoản/DNS và giữ secret; developer chuẩn bị bản phát hành/sửa lỗi; admin kiểm tra địa chỉ gia sư và vận hành hàng đợi.

1. Dùng tài khoản Resend hiện có của trung tâm; không tạo lại tài khoản/domain vì hướng dẫn cũ.
2. Domains → kiểm tra domain đã thêm là `portal.csatoj.vn`, đối chiếu đúng bản ghi DNS do tài khoản Resend cấp với Cloudflare. Giữ bản ghi website và MX hiện có; không tự đoán SPF/DKIM/MX, thay CNAME return-path đang có bằng mẫu trên mạng hoặc tạo hai SPF trên cùng hostname. [Hướng dẫn Cloudflare của Resend](https://resend.com/docs/guides/dns/cloudflare).
3. Xác nhận domain verified và Sending enabled. Chốt địa chỉ From thuộc `portal.csatoj.vn`; đề xuất `CSAT <thongbao@portal.csatoj.vn>`, chưa coi là địa chỉ đã duyệt/cấu hình. Hướng dẫn cũ dùng `notify.csatoj.vn`, còn guard trong `scripts/email-smoke.cjs` chỉ chấp nhận sender cũ: phải cập nhật guard và test cùng lựa chọn mới trước gửi mẫu. Không cần mua mailbox cho địa chỉ gửi này; Gmail vẫn nhận phản hồi. [Resend Verified Domains](https://resend.com/docs/dashboard/domains/introduction). Rà soát DMARC và chọn chính sách phù hợp; không tự áp reject khi chưa đối soát các nguồn gửi.
4. Tạo API key **Sending access**, giới hạn domain nếu có lựa chọn. Lưu key vào Vercel Production; không cấp khóa production cho Preview/CI. [Resend API keys](https://resend.com/docs/api-reference/api-keys/create-api-key).
5. Điền `RESEND_API_KEY`, `CSAT_EMAIL_FROM`, `CSAT_EMAIL_REPLY_TO=csattutor@gmail.com`, kiểm tra `APP_ORIGIN`, `CRON_SECRET`. Giữ các công tắc gửi tắt và Redeploy.
6. Kiểm tra hạn mức gửi/ngày, tốc độ và giới hạn tài khoản thực. Số gia sư dưới 100 không đảm bảo mọi đợt luôn nằm trong hạn mức khi cộng thư tư vấn/tổng hợp/retry.
7. Sau khi được phép gửi thật, dùng `scripts/email-smoke.cjs`: mẫu giả, người nhận cố định Gmail trung tâm, không đọc học sinh hoặc xử lý toàn bộ hàng đợi. Xem trước bằng lệnh bên dưới; thêm `--send` mới gửi thật. Mỗi mẫu dùng một UUID-v4 mới; khi retry giữ UUID, kind và trạng thái trong `scratch/email-smoke`, không xóa để lách khóa chống trùng.

```sh
node scripts/email-smoke.cjs --id=<UUID-v4> --kind=reminder
```

Các kind: `consultation`, `reminder`, `digest`. Công cụ dùng biến môi trường của tiến trình, không tự nạp file `.env`; truyền secret bằng cơ chế quản lý secret, không ghi lên dòng lệnh. Công cụ gửi mẫu riêng không dựa vào công tắc email tháng; chỉ thêm `--send` sau khi được phép. Nếu đổi sender khác mẫu đã duyệt, cần sửa guard và test của công cụ trước, không bỏ guard tùy tiện.

8. Kiểm tra Resend tiếp nhận và Gmail thực nhận (cả Spam), tiếng Việt, link Portal, From/Reply-To; không coi accepted là đã tới Inbox.
9. Thông báo đơn mới hiện theo migration 36 và [runbook riêng](EMAIL_VERCEL_SETUP_20260914.md): ba Gmail cố định, không backfill hoặc tự gửi hàng chờ legacy. Chỉ bật `CONSULTATIONS_EMAIL_ENABLED` sau khi schema/mã/domain/key sẵn sàng. Không cần sửa MAIL-01/02 của email tháng để gửi thông báo đơn.
10. Khi MAIL-01/02 đã sửa và nghiệm thu, điền người nhận tổng hợp trong `/admin/learning`, xem trước danh sách rồi bật email tháng. Bật lại Cron Jobs nếu trước đó đã Disable. Không cần redeploy riêng khi chỉ đổi checkbox lưu trong database.

Cron tháng giữ lịch hiện có; thông báo đơn mới có cron ngày dự phòng riêng theo runbook email. Admin kiểm tra sau 09:00 ngày 28 khi email tháng được bật, xử lý hàng chờ theo quyền; đơn tư vấn kiểm tra đầu/cuối ngày. Cron không tự công bố nhận xét hoặc chốt sổ. Không bổ sung email báo cáo tự động cho phụ huynh.

Dừng gửi: tắt email tháng trong admin; tắt CONSULTATIONS_EMAIL_ENABLED và Redeploy; có thể Disable Cron Jobs để dừng lượt gọi mới. Không thu hồi được thư đã được nhà cung cấp tiếp nhận. Giữ hàng đợi/lịch sử để đối chiếu.

## 4. Nếu sau này chuyển nơi nhận sang mailbox tên miền

Đây là tùy chọn, không nằm trong điều kiện bắt buộc bật Resend. Chỉ làm khi trung tâm cung cấp địa chỉ mailbox thật đã nhận/gửi được.

| Chỗ cần đổi | Cách đổi |
|---|---|
| Reply-To nhắc/tổng hợp | `CSAT_EMAIL_REPLY_TO` trên Vercel, rồi Redeploy |
| Người nhận tổng hợp admin | Cấu hình `/admin/learning`, lưu database |
| Người nhận thông tin tư vấn | Migration 36 cố định ba Gmail đã chốt; đổi người nhận tương lai cần thay đổi có kiểm chứng, không sửa snapshot đã thử gửi |
| Công cụ gửi mẫu | `scripts/email-smoke.cjs` đang cố định Gmail/sender; cập nhật guard và test nếu trung tâm muốn đổi |
| Nội dung công khai/hướng dẫn | Rà soát nơi hiển thị địa chỉ liên hệ, chỉ thay địa chỉ được xác nhận |

Không thay recipient/from/payload của job đã thử gửi vì có thể phá tính nhất quán khi retry. Những yêu cầu tư vấn đã lưu mang snapshot người nhận cũ; thay cấu hình/mã không tự đổi hàng cũ. Đối chiếu và xử lý riêng nếu cần, không reset outbox.

Nếu thêm gửi thư mời/khôi phục mật khẩu bằng Supabase Auth sau này: đó là cấu hình SMTP và luồng xác thực riêng, cần kiểm thử redirect/token/rate limit. Không mặc định RESEND_API_KEY của email nghiệp vụ đã cấu hình thay cho SMTP Auth.

## 5. Tích hợp API CSATOJ

Adapter hiện hành dùng connections/exchange, receipt cùng UUID và accounts theo migration32/33. Sync contest VNOJ/bindings/parent-batch là hướng cũ đã ngừng, không bật lại hoặc dùng global sync key để nối Portal.

Nguồn hiện hành:
- [CSATOJ_INTEGRATION](CSATOJ_INTEGRATION.md): adapter và ranh giới.
- [Contract phụ huynh](CSATOJ_PARENT_DATA_CONTRACT.md): lượt nộp theo ngày, bài thử/AC, hạng/rating, trạng thái thiếu/ẩn/đóng băng và phân trang.
- [Runbook](PORTAL_GOOGLE_GRANTS_ROLLOUT.md#cấu-hình-và-vận-hành-oj): instance/read/manage, exchange/receipt, quota và quyền.
- [Danh tính/database](PARENT_IDENTITY_DATABASE_DESIGN.md): một parent/một con, OJ độc lập quyền phụ huynh và roster Portal.

Chưa nghiệm thu OJ thật. Thử một con/nhiều lớp, một lớp/hai contest; kiểm timeout, receipt, grant revision/thu hồi, quota/cursor và quyền trong lúc fetch. Không suy tiến bộ/thành thạo từ ranking, không dựng lịch số bài AC thay lịch lượt nộp.

## 6. Theo dõi tiến độ

Trạng thái, bằng chứng và backlog chỉ duy trì trong [PROJECT_STATUS](PROJECT_STATUS.md): DB-01/PROFILE-01 cho schema/Storage, OPS-01 cho vận hành/khôi phục, MAIL-01/02/03 cho email, OJ-01 cho CSATOJ. Không giữ bảng trạng thái trùng ở tài liệu tích hợp.

Bật từng luồng sau nghiệm thu và quyền phù hợp; thư mẫu phải thực nhận, không chỉ accepted. Đổi mailbox là lựa chọn riêng cần địa chỉ được xác nhận và xử lý snapshot hàng đợi. Không ghi secret vào Markdown, không đánh dấu hoàn thành từ build local.
