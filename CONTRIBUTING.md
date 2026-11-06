# Hướng dẫn đóng góp

Dành cho thành viên được cấp quyền phát triển CSAT Learning Portal. Đọc [README](README.md), [SECURITY](SECURITY.md), [hiện trạng](docs/PROJECT_STATUS.md) và [quyết định nghiệp vụ](docs/DECISIONS.md) trước khi nhận việc.

## Chuẩn bị

- Node.js 24.x, Git và dependency theo lockfile: `npm ci`; bộ database: `npm ci --prefix database/tests`.
- Dùng fixture hoặc Supabase thử riêng, cấu hình theo `.env.example`. Không sao chép secret, hồ sơ thật hoặc cấu hình tài khoản giữa thành viên.
- Kiểm tra working tree/remote và giữ thay đổi có sẵn. Mặc định dùng nhánh `codex/<muc-tieu>`. Khi người dùng yêu cầu commit/push, được dùng main theo phạm vi đã giao; không tự commit/push khi chỉ được yêu cầu sửa hoặc rà soát.

## Quy trình

1. Xác định vấn đề, phạm vi và tiêu chí nghiệm thu trong issue hoặc nhiệm vụ đã thống nhất.
2. Đọc luồng gọi, hợp đồng dữ liệu, quyền và kiểm thử liên quan; triển khai thay đổi nhỏ, có thể review.
3. Chạy kiểm thử phù hợp và bộ kiểm tra thay đổi; cập nhật tài liệu sở hữu thông tin bị thay đổi.
4. Nếu dùng PR, theo mẫu: vấn đề, hành vi mới, bằng chứng kiểm thử và tác động database/phát hành. PR không bắt buộc cho mọi thay đổi; vẫn review diff/guard trước commit được yêu cầu.
5. Hỏi người dùng trước thay đổi lớn về nghiệp vụ, contract/schema/kiến trúc, nhận diện, quy trình hoặc dữ liệu. Không tự đổi visibility, bảo vệ nhánh hoặc bật dịch vụ trong nhiệm vụ sửa mã/docs. Triển khai và ghi production theo ủy quyền đúng phạm vi.

## Mở rộng tính năng

| Phần thay đổi | Yêu cầu |
|---|---|
| Giao diện | Tái dùng shell/token/component; đủ trạng thái thiếu, lỗi, focus và responsive. Theo [frontend workflow](docs/FRONTEND_WORKFLOW.md) |
| API/tích hợp | Chốt input/output, validation, null, lỗi, quyền và revision; kiểm quyền ở server/RPC, không dựa vào nút ẩn |
| Dữ liệu | Migration mới, giữ migration đã phát hành; kiểm nâng cấp, quyền và bảo toàn lịch sử. Theo [backend workflow](docs/BACKEND_WORKFLOW.md) và [database README](database/README.md) |
| Nội dung | Dùng catalog/giáo trình đã duyệt; không tạo thành tích, số liệu hoặc cam kết đầu ra |

Giữ nháp/công bố, snapshot và lịch sử tài chính. Ngoại lệ Xóa hoàn toàn theo DECISIONS chỉ đi qua operation admin có audit, giữ dữ liệu dùng chung. Một thao tác ghi đi qua luồng nghiệp vụ hiện có; không tạo helper bỏ qua quyền hoặc RPC. Thay đổi hợp đồng cần cập nhật caller và ca tương thích cùng thay đổi. Không suy năng lực học sinh từ ranking hoặc tự thay quyền liên kết phụ huynh.

## Kiểm tra thay đổi

```sh
npm run check:repo
npm run test:repo
npm run test:db
npm run typecheck
npm run lint:strict
npm run build
```

UI chạy thêm browser QA tương ứng: mobile/desktop, bàn phím, sáng/tối, không JavaScript và in khi có hỗ trợ. Database có PGlite/API và PostgreSQL native trên Windows; ca skipped phải được ghi riêng. Tài liệu thuần túy chỉ cần diff, liên kết và repo guard. [CI](docs/CICD_SETUP.md) liệt kê runner và cách chạy fixture.

Chọn từng tệp để stage, đọc diff và chạy `node scripts/check-repository.cjs --staged` trước commit. Không đưa dữ liệu thật vào PR hoặc artifact. Công cụ soạn thảo/trợ lý là tùy chọn; kết quả vẫn phải được review và kiểm chứng như mọi đóng góp khác.

## Báo lỗi và bàn giao

Báo lỗi bằng mẫu issue, kèm môi trường, bước tái hiện và kết quả mong muốn; lược dữ liệu cá nhân. Lỗ hổng hoặc lộ secret báo riêng theo [SECURITY](SECURITY.md).

Bàn giao ngắn: thay đổi, lý do, kiểm thử đã chạy, giới hạn và việc tiếp theo. Cập nhật [PROJECT_STATUS](docs/PROJECT_STATUS.md) theo môi trường; build/local/CI không thay nghiệm thu production. Không tự chạy migration, gửi email, ghi dữ liệu thật hoặc cấu hình Vercel từ một PR đã xanh.
