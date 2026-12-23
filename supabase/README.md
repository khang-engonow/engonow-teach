# Supabase của Engonow Teach

Dự án: `qbulieqnopiivfccqwyq` (ap-southeast-1). Trang chỉ dùng khoá publishable.

| Việc | Trạng thái (23/12/2026) |
|---|---|
| Bảng `teachers`, `sets` và luật phân quyền (`migrations/20261223_teach_kho_bo_de_chung_va_giao_vien.sql`) | Đã chạy |
| Ba tài khoản đầu tiên trong `teachers` (migration `teach_them_ba_tai_khoan_dau_tien`): hai admin, một giáo viên | Đã chạy |
| Phép thử phân quyền, 23 phép kiểm (tự hoàn tác, không để lại dữ liệu) | Đạt cả 23, chạy 11:42 |
| Tự dọn thùng rác sau 30 ngày (`migrations/20261223_teach_don_thung_rac_sau_30_ngay.sql`, việc `teach-don-thung-rac`, 02:17 mỗi đêm) | Đã bật |
| Mã OAuth trên Google Cloud (dự án `engonow`, client "Engonow Teach (Supabase)", callback trỏ về Supabase) | Đã tạo |
| Bật Google trong Supabase | Đã bật, Client ID đã điền, địa chỉ quay về của trang đã thêm. Còn thiếu Client Secret (12:14 ngày 23/12: Supabase báo "missing OAuth secret") |
| Giao diện đăng nhập và kho chung trên trang (`js/cloud.js`, sau cờ `cloud`) | Đã dựng; chưa thử đăng nhập Google thật |

Danh sách email trong `teachers` không nằm trong kho mã này; xem trên Supabase.
