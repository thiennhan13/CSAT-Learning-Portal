# Local, Google và hồ sơ gia sư

## Chọn đúng môi trường

Chạy Next.js trên máy không có nghĩa database là localhost. URL Supabase quyết định đích; không dùng .env local làm bằng chứng project production. Chỉ đọc tên/ref cần thiết, không in key hoặc connection URL.

- Preview public: Node 24 → `npm ci` → `node scripts/preview-public-site.cjs`; dùng fixture, không cần DB thật.
- Phát triển Portal: fixture hoặc Supabase thử riêng theo [.env.example](../.env.example) và [hướng dẫn từng bước](PORTAL_DEPLOYMENT_STEP_BY_STEP.md).
- Registry production, bucket và đợt nhập hồ sơ/avatar đã được đối soát tại [PROJECT_STATUS](PROJECT_STATUS.md). Khi dựng project thử trống, dùng chuỗi migration trong [database README](../database/README.md#khởi-tạo-database-thử-mới) và fixture giả.
- Môi trường thử chưa sẵn sàng thì tiếp tục mã/fixture/docs và ghi phần tích hợp chưa nghiệm thu; không dùng tài khoản/dump production làm dữ liệu test.

## Google và liên kết

Google provider đã được người dùng cấu hình. Không tạo trùng client chỉ vì bắt đầu task mới. Hai callback khác nhau:

| Nơi cấu hình | Đích |
|---|---|
| Google OAuth Web client | Callback Supabase `https://<project-ref>.supabase.co/auth/v1/callback` |
| Supabase Redirect URLs | `<APP_ORIGIN>/auth/callback` của Portal |

Kiểm origin/hostname nhất quán, đúng project, CAPTCHA login và Google audience/test users theo [bước 3–5](PORTAL_DEPLOYMENT_STEP_BY_STEP.md). Google phụ huynh tự nhận một con khi số khớp; Google nhân sự về cổng nhân sự. Không OTP/mã mời Portal hoặc lookup cũ.

## Gia sư

Nhóm 10 hồ sơ/ảnh đã khớp được nhập ngày 04/11; tám chưa khớp để admin xử lý. Không phụ thuộc CSV/tệp scratch của máy tác giả để khởi động repo.

Cập nhật thường ngày tại `/admin/tutors` hoặc `/tutor/profile` qua form/RPC có revision. Thành tích/chứng chỉ mỗi dòng một mục, tối đa 2.000 ký tự/trường; đại học/ngành 200, giới thiệu 2.000, thông tin nền ngoại lệ 300 và chỉ admin sửa. Nội dung thiếu để trống, không tạo Auth/đổi email để ghép tên. Avatar qua form/registry; chứng chỉ chỉ văn bản.

Danh mục công khai `/team` là nguồn biên tập riêng, không tự lấy dữ liệu nội bộ hoặc liên hệ cá nhân. [Hồ sơ/avatar](TUTOR_PROFILES_20260923.md), [quyền và danh mục](PORTAL_ACCESS_AND_ROUTES.md).

Hướng dẫn Google/OJ/triển khai sở hữu tại [PORTAL_DEPLOYMENT_STEP_BY_STEP](PORTAL_DEPLOYMENT_STEP_BY_STEP.md); trạng thái và việc còn lại sở hữu tại [PROJECT_STATUS](PROJECT_STATUS.md).
