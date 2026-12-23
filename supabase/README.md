# Supabase của Engonow Teach

Dự án: `qbulieqnopiivfccqwyq` (ap-southeast-1). Trang chỉ dùng khoá publishable.

| Việc | Trạng thái (23/12/2026) |
|---|---|
| Bảng `teachers`, `sets` và luật phân quyền (`migrations/20261223_teach_kho_bo_de_chung_va_giao_vien.sql`) | Đã chạy |
| Ba tài khoản đầu tiên trong `teachers` (migration `teach_them_ba_tai_khoan_dau_tien`): engonow@ và office.engonow@ là admin, teacher.engonow@ là giáo viên | Đã chạy |
| Phép thử phân quyền 17 ca (tự hoàn tác) | Chưa chạy: Supabase hỏi xác nhận, chưa có trả lời |
| Tự dọn thùng rác sau 30 ngày | Chưa bật |
| Đăng nhập Google (Authentication → Providers → Google) | Chưa bật |
| Giao diện đăng nhập và kho chung trên trang | Chưa dựng |

Danh sách email trong `teachers` không nằm trong kho mã này; xem trên Supabase.
