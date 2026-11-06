# Phát triển frontend

Áp dụng cho website công khai và giao diện admin/gia sư/phụ huynh trong cùng ứng dụng. Quy trình làm việc và lệnh kiểm tra chung ở [CONTRIBUTING](../CONTRIBUTING.md); nghiệp vụ đã chốt ở [DECISIONS](DECISIONS.md), trạng thái theo môi trường ở [PROJECT_STATUS](PROJECT_STATUS.md).

## Nguồn cần đọc

| Phần việc | Nguồn |
|---|---|
| Route, shell, component, dữ liệu | [ARCHITECTURE](ARCHITECTURE.md), [PUBLIC_WEBSITE](PUBLIC_WEBSITE.md) |
| Font, palette, responsive và tương tác | [Design system](PUBLIC_UI_DESIGN_SYSTEM.md), [motion](UI_MOTION_WORKFLOW.md) |
| Tên lớp, nội dung tuyển sinh và giáo trình | [Catalog](PUBLIC_COURSE_CATALOG.md), [chương trình đào tạo](CHUONG_TRINH_DAO_TAO.md) |
| Phụ huynh, chuyên đề và OJ | [Danh tính](PARENT_IDENTITY_DATABASE_DESIGN.md), [chuyên đề](PARENT_TOPICS.md), [contract OJ](CSATOJ_PARENT_DATA_CONTRACT.md) |

## Thực hiện

1. Xác định hành vi cần thay đổi, dữ liệu đầu vào và trạng thái thiếu/lỗi. Đọc caller/API/RPC trước khi nối UI.
2. Tái dùng shell/token/component; giữ Archivo và nhận diện đã duyệt. CSS đặt đúng phạm vi trang, không reset toàn ứng dụng.
3. Hoàn thiện cấu trúc ngữ nghĩa, focus/bàn phím/touch, responsive, reduced motion và trạng thái không JavaScript khi được hỗ trợ. Dọn listener, observer và timer khi rời trang.
4. Dùng nội dung và media đã duyệt; không bịa dữ kiện hoặc giả gửi form thành công. Prototype và ảnh QA nằm ngoài Git/runtime.
5. Chạy kiểm tra phù hợp, xem ảnh thực tế và ghi bằng chứng cùng phần chưa xác minh.

UI riêng của lớp/học phí đặt cùng module trong `features/<miền>/components/`; logic form điểm danh và trình bày báo cáo đặt cạnh module sở hữu. Route giữ phần nối trang và kiểm quyền theo luồng hiện hành. Tách theo cụm tương tác có trạng thái riêng, gom phần nhỏ cùng trách nhiệm để tránh nhiều tệp chỉ chuyển tiếp. Khi dời tệp, cập nhật cả import của caller, loader kiểm thử và tài liệu dẫn đường. [Vị trí hiện hành](ARCHITECTURE.md#tổ-chức-module-lớp-điểm-danh-và-học-phí).

Công cụ thiết kế/trợ lý lập trình là tùy chọn, không cần cấu hình riêng của máy tác giả để đóng góp. Thay đổi nhận diện hoặc nghiệp vụ phải dựa trên quyết định đã được duyệt.

## Hợp đồng và quyền

Phụ huynh dùng Google → nhập số khớp → liên kết một phụ huynh/một số/một học sinh; lookup cũ đã ngừng. Giao diện phải thể hiện chưa liên kết, không khớp, số đã có chủ, bị khóa và thu hồi. Quyền vẫn được kiểm ở server/RPC; Google không xác minh sở hữu số tự nhập.

Giữ `null` có nghĩa, bản nháp/công bố, revision và lịch sử. Tiến độ lớp không phải chứng nhận thành thạo; không suy năng lực từ ranking. Chốt input/output và ca lỗi với backend trước khi thay contract.

## Preview và nghiệm thu

`node scripts/preview-public-site.cjs` mở preview công khai tại `http://127.0.0.1:3100` bằng fixture. Dùng Node 24; Portal cần fixture hoặc Supabase thử riêng. Không nạp cấu hình production để sửa lỗi preview.

UI kiểm mobile/desktop, sáng/tối, bàn phím, back/forward, thiếu/lỗi và không tràn ngang; nội dung đọc kiểm thêm không JavaScript/in. Local dùng Edge, CI dùng Chromium theo [CICD_SETUP](CICD_SETUP.md). Chuyên đề phụ huynh phải dùng build có URL fixture trùng cổng runner. Mock/build không thay nghiệm thu Auth, OJ hoặc Storage thật.
