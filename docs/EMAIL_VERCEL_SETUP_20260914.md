# Thông báo đơn đăng ký qua email và triển khai Vercel

Hướng dẫn hiện hành cho thay đổi ngày 07/11/2026; giữ tên tệp để không làm hỏng liên kết cũ. Migration **36** đã áp Supabase production ngày 07/11 sau backup/diễn tập riêng; không chạy lại. Người dùng xác nhận đã triển khai Resend; deployment/cờ Vercel và thực nhận ba Gmail kiểm riêng. Môi trường khác phải đối chiếu registry trước thao tác. [Trạng thái](PROJECT_STATUS.md).

## Hành vi

Mỗi đơn đăng ký/tư vấn mới hợp lệ gửi thông báo tới đúng ba địa chỉ:

- `csattutor@gmail.com`
- `canhthotho2007@gmail.com`
- `phantranthiennhan1310@gmail.com`

Thư gồm mã đơn, thời gian Việt Nam, liên hệ, khóa học, nền tảng, mục tiêu, lời nhắn và liên kết quản trị. Nội dung dạng văn bản; người nhận cố định ở database, khách không thể thêm người nhận. Reply-To là email khách tự khai nếu có (không phải địa chỉ đã xác minh). Không tự gửi thư xác nhận cho khách hoặc tạo học sinh/lớp.

Lưu đơn và hàng đợi cùng transaction. API trả tiếp nhận sau khi lưu; `after()` thử gửi trong thời gian còn lại của lượt gọi Vercel. Email lỗi không làm mất đơn hoặc yêu cầu khách gửi lại. Provider tiếp nhận (`accepted`) chưa chứng minh cả ba Gmail nhận vào Inbox.

## 1. Chuẩn bị

1. Quyền quản lý project Vercel hiện tại, Supabase đúng môi trường, tài khoản Resend và DNS `csatoj.vn`.
2. Giữ Git integration tới `thiennhan13/CSAT-Learning-Portal`, Production Branch `main`, Node.js **24.x**. Không tạo project Vercel/Supabase mới chỉ để bật email.
3. Trong Resend → Domains, kiểm domain `portal.csatoj.vn` đã có. Thêm đúng TXT/DKIM và SPF/MX **gửi thư** do dashboard cung cấp tại nhà quản lý DNS, rồi Verify đến khi Sending được xác minh. Không đoán giá trị DNS, không thay MX nhận thư của domain gốc hoặc bản ghi website đang chạy. Địa chỉ From dự kiến: `CSAT <thongbao@portal.csatoj.vn>`; chỉ dùng khi domain đó verified. Nếu xác minh subdomain khác, From phải thuộc subdomain đã xác minh.
4. Tạo API key **Sending access**, giới hạn vào domain gửi nếu dashboard hỗ trợ. Lưu key trong kho bí mật/Vercel, không gửi vào chat/Git. Không dùng From `@gmail.com` hoặc sender thử `onboarding@resend.dev` để gửi tới ba người nhận thật. Không cần Gmail API, mật khẩu Gmail hoặc mailbox mới để dùng Resend.
5. Kiểm quota/usage Resend cho ba người nhận mỗi đơn và các thư khác. Chọn gói theo usage thực; không tự nâng gói. Kiểm nhận thư/Spam tại cả ba Gmail, không chỉ trạng thái API.

Nguồn: [Resend verified domains](https://resend.com/docs/dashboard/domains/introduction), [Send Email](https://resend.com/docs/api-reference/emails/send-email).

## 2. Cấu hình Vercel

Project → Settings → Environment Variables, chọn **Production**; nhập giá trị không kèm ngoặc kép ngoài:

| Biến | Giá trị |
|---|---|
| `APP_ORIGIN` | `https://portal.csatoj.vn` (không `/` cuối) |
| `CONSULTATIONS_ENABLED` | `true` — giữ tiếp nhận hiện có |
| `CONSULTATIONS_HASH_KEY` | Giữ secret hiện có; môi trường mới tạo chuỗi ngẫu nhiên riêng ≥32 ký tự |
| `CONSULTATIONS_EMAIL_ENABLED` | Ban đầu `false`, đổi `true` ở bước bật gửi |
| `CSAT_EMAIL_FROM` | `CSAT <thongbao@portal.csatoj.vn>` sau xác minh domain |
| `RESEND_API_KEY` | Key Sending access của đúng domain |
| `CRON_SECRET` | Giữ secret cron hiện có; môi trường mới tạo chuỗi ngẫu nhiên riêng ≥32 ký tự |
| Supabase URL / anon / service role | Giữ cấu hình cùng project theo [setup](SETUP_VERCEL_SUPABASE.md); service role chỉ phía server |

Không có biến danh sách Gmail: ba người nhận đã cố định trong migration 36. `CSAT_EMAIL_REPLY_TO` thuộc email tháng, không điều khiển Reply-To của đơn mới. `VERCEL_ENV` do Vercel tự cấp; không thêm/giả giá trị. Development/Preview luôn chặn gửi thật; không đặt key production ở đó. Giữ `parent_portal_settings.email_enabled=false`: nhiệm vụ này không bật email tháng.

Lưu biến chỉ áp dụng cho deployment mới; cần Deploy/Redeploy sau khi đổi. [Vercel environment variables](https://vercel.com/docs/environment-variables).

## 3. Database rồi mới triển khai mã

1. Chạy bộ kiểm CONTRIBUTING bằng fixture, kiểm registry Supabase **chỉ đọc** và backup/diễn tập theo [database README](../database/README.md). Không chạy lại migration 35/reset/master schema.
2. Khi được giao quyền áp SQL đúng môi trường, áp duy nhất [20261107_36_registration_notifications.sql](../database/migrations/20261107_36_registration_notifications.sql), cần 19/34/35. Migration tạo trigger, cột phân biệt đơn mới và RPC lấy hàng đợi; giữ dữ liệu cũ, thu hồi writer v1 không còn caller. Không tạo hàng đợi cho đơn cũ hoặc sửa payload/provider của thư cũ.
3. Kiểm registry có `20261107_36`, trigger `registration_notification`, RLS/grants, đơn/lịch sử cũ và số liệu bảo toàn. SQL áp production là thao tác riêng; deploy Vercel không tự chạy SQL.
4. Đưa commit đã kiểm vào `main` theo quyền được giao rồi deploy Git hoặc Redeploy đúng commit, Node 24. Giữ cờ email `false` đến khi cấu hình hoàn tất. Xác nhận deployment Ready và domain trỏ đúng bản. Không triển khai mã mới trước migration vì mã cũ của `submit_registration` chưa tạo thông báo.
5. Kiểm hai lịch trong Vercel → Cron Jobs: lịch tháng cũ và `/api/cron/consultation-emails` (`0 0 * * *`, khoảng 07:00 Việt Nam mỗi ngày). Cron được khai báo trong `vercel.json`; route kiểm Bearer `CRON_SECRET`. Nếu Cron Jobs đang Disable, cần bật lại lịch phù hợp. Lịch tháng vẫn không gửi khi cờ DB tắt.

Migration bắt đầu xếp hàng cho đơn mới ngay cả khi cờ gửi đang tắt. Khi bật gửi, các đơn phát sinh **sau migration 36** còn queued sẽ được xử lý; kiểm tổng hợp backlog trước khi bật. Đơn trước 36 và hàng đợi legacy không được cron mới tự gửi.

## 4. Bật và nghiệm thu

1. Sau khi From/domain/key và database đã sẵn sàng, đặt `CONSULTATIONS_EMAIL_ENABLED=true`, Redeploy và xác nhận bản mới Ready.
2. Gửi **một đơn thử có nhãn rõ, dữ liệu giả** qua `/enroll` trên domain chuẩn khi được phép. Xác nhận đơn xuất hiện ở `/admin/consultations` và thông báo tới cả ba Gmail (kể cả Spam). Không nhập hồ sơ học sinh thật để thử.
3. Trong Resend kiểm cùng mã đơn, ba người nhận, trạng thái phát thư, From và Reply-To. Retry cùng request ID không tạo thêm đơn/thư; Resend giữ khóa chống trùng **24 giờ**, payload được giữ nguyên từ lần thử đầu. [Idempotency](https://resend.com/docs/dashboard/emails/idempotency-keys).
4. Chỉ đọc tổng hợp để đối soát; không in payload/số điện thoại trong log:

```sql
SELECT status, count(*)
FROM public.consultation_email_outbox
WHERE registration_notification
GROUP BY status;
```

5. Nếu lỗi key/domain/quota, sửa cấu hình rồi Redeploy. Vercel Cron Jobs → Run giúp xử lý hàng đợi đúng endpoint; tối đa 20 ứng viên/lượt, chạy tuần tự trong ngân sách 50 giây. Có thể cần nhiều lượt khi tồn nhiều đơn. Route không xử lý email tháng.

## 5. Lỗi, retry và dừng gửi

- Lượt gửi ngay có thể bị gián đoạn; hàng đợi vẫn tồn tại. Lease đang chạy được bảo vệ; lease hết sau 3 phút cho phép phục hồi. Lần gửi thất bại đã ghi nhận chờ ít nhất 5 phút trước retry, tối đa 3 lần và dưới 23 giờ từ lần thử đầu.
- Lịch ngày là dự phòng phù hợp giới hạn tần suất Hobby, **không bảo đảm retry trong 5 phút**. Thư đã thử nhưng mơ hồ có thể qua cửa sổ 23 giờ trước lịch hôm sau và chuyển `manual_review`. Muốn retry tự động nhanh, cần quyết định lịch gọi endpoint mỗi 5–10 phút trên gói/dịch vụ phù hợp, cùng Bearer secret; không tự đổi gói. [Vercel cron limits](https://vercel.com/docs/cron-jobs/usage-and-pricing).
- Trong phiên admin, có thể gọi POST `/api/admin/consultations` với `{"action":"retry","request_id":"UUID-của-đơn"}` từ cùng origin để thử một đơn sau thời gian chờ. API giữ quyền admin/Origin; không dùng service key trong trình duyệt. `not_claimed` có thể là đang có lease, chưa đến giờ, đã accepted hoặc cần đối soát; không coi là đã gửi xong.
- `manual_review` không tự reset. Kiểm Resend/Gmail theo mã đơn, tiếp nhận thủ công nếu cần; giữ bằng chứng và dùng luồng `/api/admin/emails/reconcile` hiện có để ghi đối soát bằng admin. Không xóa outbox/đổi request ID/payload để lách chống trùng hoặc gửi lại sau cửa sổ an toàn.
- Dừng gửi: đặt `CONSULTATIONS_EMAIL_ENABLED=false`, Redeploy. Vẫn nhận/lưu đơn, giữ hàng đợi và lịch sử; không thu hồi được thư nhà cung cấp đã nhận. Không rollback bằng xóa đơn/registry hoặc chạy lại migration cũ.

Chỉ đóng nghiệm thu production sau khi đã áp migration, deploy đúng mã và cả ba hộp thư thực nhận. Kiểm thử local/mock hoặc provider `accepted` không thay bước này. Email tháng và MAIL-01/02 có phạm vi riêng trong [FUTURE_INTEGRATIONS](FUTURE_INTEGRATIONS.md).
