# Tiếp nhận repository CSAT Learning Portal

Nguồn chính thức: [thiennhan13/CSAT-Learning-Portal](https://github.com/thiennhan13/CSAT-Learning-Portal), nhánh main. Đây là bàn giao mã nguồn/hạ tầng; [bàn giao tích hợp OJ](CSATOJ_INTEGRATION.md) là tài liệu riêng cho phía CSATOJ.

## Bắt đầu làm việc

1. Xác định đúng workspace, nhánh và remote; đọc status/diff/staged diff, giữ thay đổi có sẵn. Dùng Node.js 24 và dependency đúng lockfile.
2. Đọc [PROJECT_STATUS](PROJECT_STATUS.md), [DECISIONS](DECISIONS.md), [ARCHITECTURE](ARCHITECTURE.md); tìm tài liệu chủ quản trong [danh mục](README.md).
3. Lần từ giao diện tới API/RPC/migration/test. Dùng fixture/project thử, kiểm theo [CONTRIBUTING](../.github/CONTRIBUTING.md); không dùng dữ liệu production làm fixture.
4. Review diff/guard trước commit trực tiếp main theo quyết định hiện hành. Không force-push hoặc tự đổi visibility/ruleset. [Giấy phép nội bộ](../LICENSE.md), [bảo mật](../.github/SECURITY.md).

## Ranh giới bàn giao

- Git chuyển mã và lịch sử, không chuyển secrets, settings, quyền thành viên, ruleset, cấu hình Vercel/Supabase/OJ hoặc trạng thái migration. Không sao chép tài khoản/khóa để làm hai môi trường giống nhau.
- Vercel phải nối repo chính thức, Production Branch main và Node 24. Xác minh deployment theo SHA, kiểm CI riêng; database đối chiếu registry của đúng project trước mọi thao tác. Không suy migration đã áp từ build thành công.
- Package 2.1.0 là nền; tag lịch sử không đại diện main hiện tại. [Release](RELEASES.md) sở hữu gói/checksum/tag; [CI/CD](CICD_SETUP.md) sở hữu pipeline. Không phát hành tag để đồng bộ lịch sử repository.
- Biên bản merge, log/ảnh QA và bảo trì đã kết thúc tra Git/kho nội bộ. Trạng thái đang vận hành và backlog chỉ duy trì tại PROJECT_STATUS; không giữ thêm bảng trạng thái trong tài liệu bàn giao này.
