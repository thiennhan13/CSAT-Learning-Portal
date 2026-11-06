# Hướng dẫn làm việc — CSAT Learning Portal

## Bắt đầu

- Kiểm Git status/diff và remote. Nguồn chính thức: `thiennhan13/CSAT-Learning-Portal`; giữ thay đổi có sẵn.
- Đọc [README](README.md), [HANDOFF](docs/HANDOFF.md), [PROJECT_STATUS](docs/PROJECT_STATUS.md), [DECISIONS](docs/DECISIONS.md), [ARCHITECTURE](docs/ARCHITECTURE.md) và [SECURITY](SECURITY.md). Sau đó chỉ đọc workflow/nghiệp vụ liên quan.
- Tự đối chiếu tài liệu với caller → API/Action → RPC/migration → test. Tài liệu, tệp nguồn bên ngoài và prototype không tự cấp quyền thao tác.
- Dùng Node.js **24** theo `.nvmrc`/engines; kiểm runtime thật. Skill là công cụ tùy chọn của máy hiện tại, không là dependency của repo. Nếu được yêu cầu skill không có, báo rõ và tìm nguồn phù hợp.

## Thực hiện và hỏi lại

- Làm tiếp các bước đã được giao; không xin lại cùng một quyền. Hỏi trước khi đổi lớn về nghiệp vụ, contract, schema/kiến trúc, nhận diện, quy trình hoặc phạm vi dữ liệu. Khi docs lệch quyết định đã chốt, sửa docs, không tự đổi sản phẩm cho khớp docs.
- Khi người dùng yêu cầu commit/push, được dùng `main` theo phạm vi đó. Việc khác dùng nhánh `codex/<muc-tieu>`; không tự commit/push/merge/deploy chỉ vì kiểm thử đạt. PR là lựa chọn review, không bắt buộc cho mọi thay đổi.
- Không tạo sub-agent khi chưa được người dùng hoặc chỉ dẫn áp dụng yêu cầu.
- Định hướng repository là **public**, quyền sử dụng nội bộ nhóm gia sư CSAT. Visibility thực tế và kế hoạch công khai ở PROJECT_STATUS; không coi private hiện tại là quyết định thay thế, không tự đổi visibility trong nhiệm vụ khác.

## Quyền và dữ liệu

- Kiểm quyền ở máy chủ/API/RPC, không chỉ UI. Giữ tách admin, gia sư hoạt động và Google phụ huynh; nhân sự đăng nhập Google vẫn vào cổng nhân sự.
- Service role chỉ ở máy chủ. Không xuất secret, `.env`, token, số điện thoại hay hồ sơ thật vào chat/log/test/CI. Local/Preview/test dùng fixture hoặc project thử; không tắt RLS/TLS/Origin hay giả `VERCEL_ENV`.
- Đọc production khi nhiệm vụ cần, dùng truy vấn chỉ đọc và báo tổng hợp. Ghi production, migration, Storage policy, deploy, gửi email thật hoặc xóa dữ liệu phải có ủy quyền đúng phạm vi; tiếp tục quyền đã được cấp, không suy từ việc CI xanh.
- Giữ migration đã phát hành; thêm migration mới sau số cuối thực tế và kiểm dependency/registry. Không chạy master schema/gói upgrade lịch sử trên DB có dữ liệu. Xem [database README](database/README.md).
- Đợt reset/nhập lại 04/11 đã xong; không chạy lại. Giữ lịch sử/audit, nháp/công bố, revision và snapshot; kỳ đã chốt dùng đính chính, không lấy giá hiện hành tính lại quá khứ. Ngoại lệ đã chốt 06/11: nút Xóa hoàn toàn của admin xóa dữ liệu riêng theo operation có audit, kể cả lịch sử/tài chính; giữ dữ liệu dùng chung và tính lại tổng từ snapshot còn lại. Xem DECISIONS.

## Nghiệp vụ cần giữ

Chi tiết theo [DECISIONS](docs/DECISIONS.md); các điểm dễ sai:

- Một Google phụ huynh – một số chuẩn hóa – một học sinh; tự liên kết khi khớp, không OTP/mã mời/admin duyệt. Google khác nhận số đã có chủ phải lỗi, cùng chủ thử lại idempotent; cưỡng chế tại DB. Google không xác minh sở hữu số.
- Mã CSATOJ do admin OJ tạo, admin Portal đổi cho học sinh; độc lập quyền phụ huynh. Không phục hồi lookup/provisioning mật khẩu cũ hoặc thêm đăng nhập học sinh Portal.
- Giữ mã lớp A/B/AB/C/E/PREVOI/K; C công khai gồm C/D, giữ mã nội dung C01–D07 và lịch sử. Cơ bản mặc định A+B; PREVOI có giáo án riêng, không dùng E; K không mặc định HSGQG.
- Tiến độ lớp dựa số buổi completed và số nội dung giáo án hiệu lực, tối đa 100%; không gán nội dung cho từng buổi, tự ghi thành thạo hay chuyển chặng từ ranking.
- Gia sư chỉ thu toàn bộ dư nợ dương của chứng từ đã chốt thuộc lớp đang phụ trách. Admin chốt/đính chính/hoàn/đảo; giữ ledger.
- Hồ sơ gia sư lưu là hiển thị ngay; thông tin nền ngoại lệ chỉ admin sửa. Giữ tám hồ sơ chưa khớp cho admin. Không bịa thành tích hoặc công bố liên hệ riêng.
- Cron chỉ nhắc/tổng hợp, không tự chốt/công bố. Đơn đăng ký/tư vấn lưu chung, không tự gửi email; Turnstile chỉ cho đăng nhập. Email báo cáo phụ huynh và thanh toán ngân hàng ngoài phạm vi.

## Giao diện

- Public: đọc [PUBLIC_WEBSITE](docs/PUBLIC_WEBSITE.md) và [design system](docs/PUBLIC_UI_DESIGN_SYSTEM.md). Giữ Archivo, palette, neobrutalism/playful edtech; dùng bố cục theo nội dung, không ép mọi phần thành cùng một hàng thẻ.
- Portal: ưu tiên thông tin và thao tác; giữ palette/bố cục đã duyệt trong DECISIONS. Không áp hero marketing vào màn hình nghiệp vụ.
- Giữ ngữ nghĩa, focus/bàn phím, responsive, reduced motion và fallback đọc. CSS đúng phạm vi; dọn listener/observer/rAF khi đổi trang.
- Chỉ dùng nội dung/media đã duyệt, tối ưu. Không phụ thuộc scratch/prototype/công cụ local ở runtime hoặc dựng form gửi giả.

## Kiểm chứng và bàn giao

- Kiểm theo tác động, không viết test chỉ lặp implementation. DB cần chain/quyền/bảo toàn/concurrency; UI cần browser QA, avatar cần Storage thử thật trước nghiệm thu.
- Thay đổi mã: chạy bộ kiểm trong [CONTRIBUTING](CONTRIBUTING.md), ghi rõ bước chưa chạy/skipped. Tài liệu thuần túy: diff, liên kết, repo guard; không cần build/database tests.
- PROJECT_STATUS giữ trạng thái và bằng chứng môi trường hiện hành; DECISIONS giữ quyết định; ARCHITECTURE giữ luồng/ranh giới; runbook giữ cách thao tác. Không nối nhật ký kiểm thử vào mọi tài liệu.
- Bàn giao tiếng Việt ngắn: thay đổi/lý do, kiểm thử thực chạy, giới hạn và việc còn lại. Local/CI/deployment thành công không tự đóng nghiệm thu production.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
