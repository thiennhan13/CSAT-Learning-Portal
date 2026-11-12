# Bàn giao tích hợp Portal ↔ CSATOJ

Đối chiếu ngày **12/11/2026**. Nguồn Portal: [thiennhan13/CSAT-Learning-Portal](https://github.com/thiennhan13/CSAT-Learning-Portal), nhánh `main`. Tài liệu này dành cho phía OJ; [PROJECT_STATUS](PROJECT_STATUS.md#repository-và-môi-trường) sở hữu bằng chứng CI/deployment mới nhất.

## Tiến độ và thay đổi cần biết

- Portal đã có exchange/receipt, đọc accounts, kết quả buổi và lịch lượt nộp. Bản `8b6c31a` bổ sung nhập **tên/slug tổ chức**, đã push main, CI Node 24/PostgreSQL 17 và Vercel Production **success**; bằng chứng tại PROJECT_STATUS.
- Contest nhận ID số hoặc mã chữ. Tổ chức chỉ nhận tên đầy đủ/slug ở giao diện; cả hai vẫn lưu **ID số OJ có sẵn** làm khóa nội bộ. Giữ mapping cũ, không tạo ID mới hoặc đối tượng trên OJ.
- Thay đổi này dùng API accounts/grants hiện có: **không yêu cầu endpoint, migration, cờ hoặc biến môi trường OJ mới**.
- Mã OJ local đã có `data.activity` tại `judge/csat_portal/activity.py`, gọi từ `accounts.py`, đặc tả `docs/PORTAL_ACTIVITY.md`. Chưa xác nhận commit/cờ đang chạy trên VPS hoặc nghiệm thu hai hệ thống bằng dữ liệu thử được phép.

## Ranh giới trách nhiệm

| Portal | CSATOJ |
|---|---|
| Hồ sơ học sinh, lớp, buổi, roster lịch sử; mapping student/profile, class/organization, session/contest | Tài khoản OJ, tổ chức/membership, contest, bài nộp, điểm và hạng |
| Phụ huynh đăng nhập Google → nhận một hồ sơ qua số điện thoại; một phụ huynh/một số/một học sinh | Admin OJ cấp mã một lần cho tài khoản học sinh; quản lý grant/revision và thu hồi |
| Kiểm quyền phụ huynh/nhân sự và mapping trước–sau HTTP | Kiểm grant và phạm vi công bố trước–sau tổng hợp dữ liệu |

Không dùng mã OJ làm mã đăng nhập phụ huynh. Mô tả mã mời phụ huynh trong tài liệu OJ cũ đã được Portal thay bằng Google/phone claim. Không chia sẻ phone, Gmail, học phí hoặc Google Auth sang OJ. Không tự tạo tài khoản, membership hay đăng ký contest; không gọi bindings/parent-batch legacy.

## Kết nối máy chủ

Base URL: `https://csatoj.vn/api/csat/v2/`. Env Portal hiện có: `CSAT_OJ_ENABLED`, `CSAT_OJ_ORIGIN`, `CSAT_OJ_INSTANCE_ID`, `CSAT_OJ_READ_KEY`, `CSAT_OJ_MANAGE_KEY`. Read/manage là hai key riêng, chỉ lưu server; không đưa vào browser, URL, Git hoặc log.

Mọi request có `X-CSAT-OJ-Instance`, `X-CSAT-Portal-Key`; route accounts có profile ID thêm `X-CSAT-Grant-Revision`. POST dùng JSON. Giữ HTTPS, không redirect, timeout upstream 8 giây, `private, no-store`; tôn trọng quota/`Retry-After`. Envelope: `api_version="csat-portal-v2"`, `instance_id`, `as_of`, `data`.

| API OJ | Portal sử dụng |
|---|---|
| `POST connections/exchange/` | Manage key; `{code, request_id}`. Mã 43 ký tự, một lần/10 phút. Portal lưu UUIDv4 và digest trước HTTP |
| `GET connections/exchanges/<request_id>/` | Đối soát cùng UUID khi timeout; không tự tăng grant revision. 404 receipt không đủ kết luận exchange thất bại |
| `GET accounts/<profile_id>/` | Summary và `data.activity`; chọn năm qua `from`/`until` hiện có. Tổng tích lũy không bị thay bởi lịch năm |
| `GET accounts/<profile_id>/organizations/?limit=20&cursor=…` | `items` gồm `organization_id`, `slug`, `name`, `url`; `next_cursor: null` là hết danh sách |
| `GET accounts/<profile_id>/contests/` và `contests/<key>/` | ID số và mã `key` là hai trường khác nhau; chỉ đọc contest trong phạm vi tài khoản có grant |
| `POST accounts/<profile_id>/class-results/` | Chỉ đọc; gửi contest IDs, roster lịch sử, `roster_complete` và grant revision từng thành viên. Kết quả gồm hạng/tổng theo quyền |

## Cách mapping hoạt động

**Contest của buổi:** tối đa 20 ID số/mã, phân cách bằng dấu phẩy. Tra mã cần chọn học sinh có liên kết OJ active và đã đăng ký/tham gia contest. Mọi mã phải đổi được thành ID an toàn, không trùng trước khi lưu một lần. ID số vẫn lưu trực tiếp, chưa kiểm tồn tại từ xa. Để trống và lưu để gỡ tất cả contest của buổi.

**Tổ chức của lớp:** chọn học sinh có grant và thuộc tổ chức. Nhập tên đầy đủ hoặc slug sau `/organization/`, không nhập số/URL. Portal đọc hết membership, ưu tiên slug chính xác; tên so sánh Unicode NFC, không phân biệt hoa thường/khoảng trắng nhưng giữ dấu. Tên trùng phải dùng slug. Giới hạn 25 trang × 20 mục/20 giây; lỗi, danh sách chưa đủ, cursor lặp hoặc tài khoản thay đổi đều không lưu, giữ bản nhập để thử lại.

Mapping thuộc Portal và ghi qua RPC có kiểm quyền/revision. Organization chỉ để đối chiếu, không quyết định roster hoặc hạng lớp. Phụ huynh không thấy phần quản lý organization; contest được hiển thị tại **Kết quả CSATOJ → Kết quả và xếp hạng theo buổi** khi có quyền đọc/công bố.

## Nội dung cần phía OJ xác nhận

1. Commit/cờ grants đang chạy trên môi trường đích, instance đúng và hai key hoạt động; chỉ báo trạng thái, không gửi secret.
2. Với tài khoản thử được phép: organization tên/slug/ID và cursor; contest key/ID đã đăng ký; hai contest cùng roster, hạng lớp và toàn contest. Kiểm trùng tên, đổi membership, revoked/revision 409, quota 429 và thu hồi giữa request.
3. Bản đang chạy có `data.activity`: đối chiếu từng ngày/tổng lượt, ngày Việt Nam, năm nhuận, 0 khác null và frozen/withheld theo [contract dữ liệu phụ huynh](CSATOJ_PARENT_DATA_CONTRACT.md). Không suy số bài AC hoặc mức thành thạo từ lượt nộp/hạng.
4. Exchange timeout → đối soát receipt cùng UUID; không reset operation hoặc đổi UUID để thử lại mù. Pilot một học sinh/nhiều lớp và một lớp/hai contest ở cả hai hệ thống.

Bằng chứng bàn giao: môi trường, commit hai phía, thời điểm/múi giờ, endpoint đã ẩn định danh, HTTP/error code và UUID nếu là exchange. Không gửi mã kết nối, key, cookie hoặc payload học sinh thật. Build/fixture/CI/Vercel success chưa thay nghiệm thu này.

## Điểm nối mã và kiểm thử

[OJWorkspace](../components/oj/OJWorkspace.tsx) → [API mapping](../app/api/oj/links/route.ts) / [reader có kiểm quyền](../lib/oj-account-api.ts) → [transport grants](../lib/oj-grants-server.ts), [schema/resolver](../lib/oj-grants.ts) → RPC trong [migration 32](../database/migrations/20261031_32_oj_account_grants.sql).

Local Node 24.22.1: **59/59 repo, 353/353 database/API**, không skip; typecheck/lint/build và Edge 320–1440px đạt. Ca kiểm tại [OJ API tests](../scripts/tests/oj-api.test.cjs), [grant/RPC tests](../database/tests/portal-grants.test.cjs), [Edge fixture](../scripts/run-oj-ui.cjs). Không ghi OJ/Supabase thật trong đợt sửa này. Phía OJ đọc `PORTAL_HANDOFF.md` → `PORTAL_CONNECTION_API.md` → `PORTAL_ACCOUNT_API.md` → `PORTAL_ACTIVITY.md` cùng tài liệu này.
