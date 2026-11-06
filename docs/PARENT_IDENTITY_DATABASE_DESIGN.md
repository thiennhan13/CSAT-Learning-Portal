# Danh tính học sinh, phụ huynh và CSATOJ

Tài liệu mô tả **cấu trúc đang có trong mã**, thay bản nghiên cứu trước triển khai. Quyết định ở [DECISIONS](DECISIONS.md), trạng thái môi trường ở [PROJECT_STATUS](PROJECT_STATUS.md). Đọc SQL hiện hành trước khi đổi schema; không chạy lại migration/reset.

## Hai liên kết độc lập

```mermaid
flowchart LR
    G[Google qua Supabase Auth] --> I[parent_identity_links]
    I --> P[parent_accounts: phone chuẩn hóa]
    P --> L[parent_student_links: một–một]
    L --> S[students: student_id]
    S --> C[Lớp, nhận xét, điểm danh, học phí Portal]
    S --> M[student_oj_accounts: instance/profile/grant]
    M --> O[CSATOJ accounts]
```

Admin nhập học sinh/liên hệ tại Portal, admin OJ tạo mã, admin Portal đổi mã cho học sinh. Phụ huynh Google nhận quyền qua số khớp, không dùng mã OJ/mã mời Portal. Học sinh không có đăng nhập Portal riêng.

## Bảng và nguồn quyền

| Bảng | Vai trò hiện hành |
|---|---|
| `students` | Hồ sơ học sinh, student ID ổn định; tên/số/username không thay khóa |
| `parent_accounts` | Hồ sơ phụ huynh, phone chuẩn hóa unique; nguồn khớp số |
| `parent_student_links` | Unique riêng parent và student theo migration 30, không còn mô hình nhiều–nhiều |
| `parent_identity_links` | Auth UID/parent unique, trạng thái/revision, nguồn phone_match/admin_transfer và audit |
| `tutors` | Auth UID và trạng thái gia sư; không tự cấp vai trò cho Google mới |
| `student_oj_accounts` | Một mapping theo student, unique instance/profile; grant revision OJ tách revision Portal |
| `oj_connection_operations` | UUID/digest trước HTTP, trạng thái exchange/receipt; không lưu mã bản rõ |
| `oj_class_organizations`, `oj_session_contests` | Mapping lớp/buổi do Portal quản lý |
| `parent_lookup_sessions`, provisioning/bindings cũ | Giữ lịch sử schema; quyền/reader cũ đã bị thu hồi, không phục hồi để chữa lỗi |

Migration 30 tạo identity và RPC nhập liệu atomic; 31 bổ sung certificates/thu tiền gia sư; 32 bổ sung grants/accounts; 33 siết ba vai trò và RLS; 34 hỗ trợ URL đăng ký. [Dependency/registry](../database/README.md).

## Ghi liên hệ và nhận số

- Thêm/sửa học sinh dùng `admin_save_student`; sửa hồ sơ phụ huynh dùng `admin_save_parent`. Giữ đồng bộ parent/student/link, kiểm revision/audit; không ghi trực tiếp để bỏ qua transaction.
- Google phụ huynh gọi API `/api/parents/link` → `claim_parent_phone`. Không nhận student ID từ client để tự cấp quyền.
- Chuẩn hóa số nội địa/`+84`/`0084` về cùng số đầy đủ. Cùng Auth thử lại nhận kết quả hiện có; Google khác gặp số đã có chủ nhận `409 PHONE_ALREADY_LINKED`, không lộ Gmail/học sinh.
- DB khóa/unique xử lý tranh chấp; một tài khoản không nhận thêm số/con. Không khớp chỉ thấy bước liên kết, không tự tạo học sinh hoặc liệt kê tên gần đúng.
- Admin chuyển/khóa qua `admin_transfer_parent`, yêu cầu revision/lý do, Google đích từng đăng nhập và đủ điều kiện phụ huynh. Thu hồi quyền cũ/cấp quyền mới trong transaction, giữ audit.

Google không chứng minh sở hữu số tự khai. Đây là giới hạn SEC-02 đã được chấp nhận; không tự thêm OTP hoặc admin duyệt.

## Đọc dữ liệu và vai trò

`portalRole`/`portalHome` dùng chung tại điều hướng/callback/login. Admin và tutor được ưu tiên trước Google; parent chỉ hợp lệ khi Google và không có role nhân sự. Gia sư phải còn hồ sơ hoạt động.

`parentSession()` xác thực Auth rồi đọc `parent_access`; `parent_portal` kiểm liên kết hiện hành trước trả projection. Trang chính, chuyên đề, bản đồ lớp và OJ đều kiểm quyền lại ở server/RPC. Không cấp quyền parent như vai trò bổ sung cho nhân sự; giữ bản ghi liên kết lịch sử để admin xử lý, không xóa Auth.

API trả 401 khi chưa Auth, 403 khi sai quyền; trang sai cổng về cổng đúng. RLS và helper migration 33 đối chiếu danh tính/trạng thái hiện hành. OJ của admin/gia sư vẫn có phạm vi nghiệp vụ riêng.

## OJ và học phí

Exchange lưu operation trước HTTP; timeout phục hồi bằng receipt cùng UUID. Pending không cấp dữ liệu; không nâng grant revision để thử mù. Reader kiểm quyền trước/sau fetch; grant thu hồi hoặc revision không khớp thì dừng trả dữ liệu mapping. Thu hồi phụ huynh độc lập grant OJ của học sinh. [Contract](CSATOJ_PARENT_DATA_CONTRACT.md), [vận hành](PORTAL_GOOGLE_GRANTS_ROLLOUT.md).

Lớp/roster, phân công/giá theo ngày và ledger nằm tại Portal, không suy từ membership/ranking OJ. Gia sư dùng `tutor_payment_accounts`/`tutor_record_receipt` để thu toàn bộ dư nợ dương của chứng từ đã chốt trong lớp hiện phụ trách; admin giữ chốt/đính chính/hoàn/đảo. [Học phí](BILLING_LOGIC.md).

Hồ sơ gia sư dùng `tutor_public_profiles` với achievements/certificates nhiều dòng, university/introduction và avatar registry; đã có migration 22/31. [Hồ sơ](TUTOR_PROFILES_20260923.md). Không thêm cột trùng hoặc upload chứng chỉ.

## Kiểm chứng khi thay đổi

Kiểm một–một, hai Google tranh số, request lặp, form revision cũ, chuyển/khóa giữa request, thay ID trên URL và Google trùng nhân sự. Với OJ kiểm receipt/revision/roster/429/cursor; với thu tiền kiểm phân công hiện tại, expected balance và request UUID.

Test fixture/PostgreSQL không thay phiên Supabase/OJ thật. Reset/nhập lại 04/11 đã xong, phạm vi ở [biên bản](DATABASE_REINITIALIZATION_20261104.md); không thuộc luồng liên kết thường ngày.
