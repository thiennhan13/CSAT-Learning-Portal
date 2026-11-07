# Thay đổi và phiên bản

Gói nguồn và checksum khi công bố sẽ nằm tại [GitHub Releases](https://github.com/thiennhan13/CSAT-Learning-Portal/releases). Repo này chưa có tag/Release khi kiểm ngày 06/11/2026. Quy trình đóng gói ở [RELEASES](RELEASES.md); nghiệm thu môi trường ở [PROJECT_STATUS](PROJECT_STATUS.md).

## Chưa phát hành

- Bản email 37: mẫu HTML/văn bản có logo csat-mark đầy đủ, căn giữa; lời văn tập trung, giữ sửa đổi chủ trung tâm. Receipt riêng cho đơn mới có email, nhắc gia sư ngày 28 theo lớp, sửa tuổi digest và retry sau crash. Migration 37 đã áp production sau backup/diễn tập; mã/cấu hình và thực nhận đối soát riêng. [Hướng dẫn](EMAIL_VERCEL_SETUP_20260914.md).

- Thông báo đơn đăng ký mới tới ba Gmail được chỉ định: migration 36 lưu hàng đợi cùng đơn, gửi sau phản hồi, chống trùng và cron ngày dự phòng. Đã áp SQL production ngày 07/11 sau backup/diễn tập và đối soát bảo toàn 92 bảng; có hướng dẫn cấu hình Resend/Vercel. Thực nhận ba Gmail cần nghiệm thu riêng. Email tháng vẫn tắt.

- Thu gọn tài liệu ở gốc: CONTRIBUTING/SECURITY vào `.github/`, changelog vào `docs/`; gom hướng dẫn phát triển và quy định motion, bỏ theo dõi hướng dẫn agent/workflow local. Repo guard và đóng gói nguồn chặn force-add các tệp local.
- Tách **Lưu trữ** và **Xóa hoàn toàn** cho học sinh/gia sư; phụ huynh xóa cứng. Thao tác học sinh xóa phụ huynh/Auth đi kèm và giải phóng số. Migration 35 bổ sung operation thử lại Auth/Storage và ngoại lệ dọn lịch sử riêng có audit; đã áp production ngày 07/11/2026, nghiệm thu Auth/Storage thật còn chờ.
- Gom lịch học, học sinh/học phí và điều kiện lớp vào module lớp; tải snapshot có xử lý lỗi/phản hồi cũ, giá theo ngày hiệu lực và lệnh ghi có request ID. Dùng chung catalog công khai, gỡ action không còn caller và sửa gia sư tạo/hủy buổi gọi nhầm API admin.
- Tách quyền admin/gia sư/phụ huynh tại điều hướng, API và RPC; Google nhân sự trở về đúng cổng. Giữ phiên và sửa CAPTCHA khởi tạo lại sau đăng nhập thành công.
- Thêm migration 33 siết quyền Portal và 34 hỗ trợ URL tiếp nhận tiếng Anh. Đã áp trên Supabase production ngày 06/11/2026; không chạy lại hoặc reset dữ liệu khi cập nhật ứng dụng.
- URL chuẩn tiếng Anh và bí danh 308; footer bốn nhóm, danh mục công khai 10 gia sư đã đối chiếu, trạng thái chờ theo vùng.
- OJ giữ nội dung khi tải, nối phân trang, chặn phản hồi cũ và xóa dữ liệu khi thu hồi quyền.
- Sửa mất focus tìm kiếm khi đóng chuyên đề Tự học; bổ sung kiểm thử quyền, URL, OJ và chẩn đoán fixture trong CI.
- Hợp nhất lịch sử và chuẩn hóa metadata, README, docs trên repository chính thức `CSAT-Learning-Portal`.

Các thay đổi này nằm sau tag lịch sử `v2.1.0` tại `4963d06`. Package vẫn giữ phiên bản nền 2.1.0; trước phát hành mới phải tăng phiên bản package/lockfile và tạo tag mới, không dời tag cũ. Deployment ứng dụng được theo dõi riêng với GitHub Release.

## 2.1.0 — mốc mã nguồn lịch sử `4963d06`

- Trang phụ huynh: nền trắng, palette CSAT, lịch lượt nộp ô vuông, ba ô luyện tập tách màu, chỉ số ngày cố định12 tháng.
- Lộ trình: thanh pixel theo nội dung giáo án, tối đa100%; điện thoại đọc danh sách và mở bản đồ lớp tại route riêng có kiểm quyền.
- CSATOJ: bản gọn tiếng Việt, chi tiết rating mở sẵn, tải mới mỗi lượt truy cập và giữ trạng thái thiếu/thu hồi.
- Vá dependency: Next.js/eslint-config-next16.4.1, Zod4.6.6, minimatch11.0.1 và postcss-selector-parser6.1.5 theo advisory hiện hành.
- Chuẩn hóa repository chính thức, metadata package, giấy phép sử dụng nội bộ, liên hệ và tài liệu release/SEO.
- Bản đồ Tự học giữ ngữ cảnh history.state của router khi đổi hash, tránh mất ngữ cảnh back/forward.
- Đồng bộ fixture CI với nhãn, tiến độ, danh sách mobile và request OJ hiện hành.

Node.js24. Không thêm migration hoặc yêu cầu reset. OJ/activity thật, phiên Google với bộ dữ liệu mới và pilot học phí tiếp tục theo cổng nghiệm thu; release mã nguồn không xác nhận các bước đó đã xong.
