# CSAT Learning Portal — quản trị và bàn giao

Repository chính thức là [thiennhan13/CSAT-Learning-Portal](https://github.com/thiennhan13/CSAT-Learning-Portal), nhánh `main`. Mọi thay đổi và phát hành tiếp theo thực hiện tại đây.

Ngày 06/11/2026 đã hợp nhất commit riêng `67065a1` với bảy commit cập nhật Portal từ mốc chung `44a1a9e`. Git giữ lịch sử hai phía. Phiên bản package là 2.1.0, tên package `csat-learning-portal`. Các bản vá dependency, migration 33–34, quyền ba cổng, URL tiếng Anh và trạng thái chờ OJ nằm trong bản hợp nhất. [Trạng thái nghiệm thu](PROJECT_STATUS.md).

## Phát triển

Clone repo này hoặc đổi `origin` của workspace hiện có sang URL trên. Đọc [CONTRIBUTING](../CONTRIBUTING.md), dùng Node 24 và dữ liệu thử theo [CI](CICD_SETUP.md). Quyền sử dụng theo [LICENSE](../LICENSE.md), báo cáo bảo mật theo [SECURITY](../SECURITY.md).

## Dịch vụ triển khai

Git không chuyển secrets, quyền thành viên hoặc tích hợp của các dịch vụ. Trên Vercel, kiểm project đang kết nối `thiennhan13/CSAT-Learning-Portal`, Production Branch là `main`, rồi xác minh deployment theo SHA và tên miền. Kiểm Supabase Preview cùng Actions trên repo đích. Supabase production đã áp migration 33–34, không chạy lại.

CI và trạng thái production được ghi riêng trong [PROJECT_STATUS](PROJECT_STATUS.md).
