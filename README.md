# Engonow Teach

Trò chơi lớp học cho giáo viên Tiếng Anh, Toán và Khoa học tự nhiên. Chiếu lên màn hình, cho cả lớp quét mã QR, hoặc giao thẻ ghi nhớ và bài kiểm tra để học sinh tự ôn. Không cần tài khoản.

Trạng thái: **bản dùng thử**. Thư viện là bản nháp, chờ Bộ phận Học thuật của Engonow duyệt.

## Có gì trong trang

- Năm trò chơi trên màn chiếu: lật thẻ ghép cặp, bảng câu hỏi theo đội, phân loại, sắp xếp thứ tự, trắc nghiệm; thêm vòng quay chọn đội.
- Thẻ ghi nhớ (lật thẻ, học, gõ đáp án) cho mọi bộ đề; mặt sau thẻ có thể kèm định nghĩa và câu ví dụ tiếng Anh.
- Bài kiểm tra tự làm, hai cách: Luyện tập (báo đúng sai ngay) và Kiểm tra (đi lại giữa các câu, đổi đáp án, đánh dấu, tính giờ, nộp bài rồi xem lại đáp án và giải thích).
- Đấu trường và Thảo luận bằng điện thoại qua máy chủ chuyển tin (xem phần Cấu hình). Học sinh quét mã QR, bấm link, hoặc mở trang rồi bấm "Vào phòng" và nhập mã 6 số.
- Lộ trình đánh số, thư viện có ô tìm và sắp xếp:
  - Lớp 6–9 theo Chương trình GDPT 2018: 27 bộ.
  - Collocation B2 theo 20 chủ đề, dùng cho IELTS: 200 cụm từ, 44 bộ.
  - Bộ luyện theo định dạng đề Tiếng Anh Kỳ thi tốt nghiệp THPT (định dạng từ năm 2025): 6 bộ.
  - Bộ luyện theo định dạng phần Tiếng Anh của bài thi V-ACT: 5 bộ.
  - Từ vựng và Ngữ pháp THPT, 24 chuyên đề trộn A2, B1, B2: 240 câu có giải thích và 120 thẻ có định nghĩa, ví dụ; 36 bộ.
- Giáo viên tự soạn bộ đề, hoặc tải lên từ file Excel theo mẫu. Trang "Lật thẻ" nhận thêm hai cột không bắt buộc (định nghĩa tiếng Anh, ví dụ tiếng Anh); trang "Trắc nghiệm" nhận thêm cột Giải thích.

Câu hỏi và bài đọc trong thư viện do Đội ngũ học thuật Engonow tự soạn theo định dạng đề. Đây không phải đề thi chính thức.

## Chạy thử trên máy

Trang là HTML, CSS và JavaScript thuần, không cần bước build.

```
python3 -m http.server 8080
```

Rồi mở http://localhost:8080

## Cấu hình

`js/config.js`:

- `mode: 'review'` giữ dải "Bản dùng thử". Đổi thành `'live'` khi nội dung đã được duyệt.
- `relay`: máy chủ chuyển tin cho Đấu trường và Thảo luận (Supabase Realtime, chỉ phát tin, không lưu gì). Để `null` thì hai mục này chỉ chạy trên cùng một máy và màn giáo viên hiện cảnh báo thay cho mã QR. Dạng cấu hình:

```js
relay: { type: 'supabase', url: 'https://<mã dự án>.supabase.co', key: '<khoá công khai sb_publishable_...>' }
```

Chỉ dùng khoá công khai (publishable). Không đặt khoá secret hay service_role vào repo này.

## Dữ liệu

Trang không yêu cầu đăng nhập và không thu dữ liệu học sinh. Bộ đề giáo viên tự soạn và tiến độ học lưu trong trình duyệt trên máy của người dùng.

## Bản quyền

© 2026 Công ty TNHH Đầu tư Giáo dục Quốc tế EngoNow. Bảo lưu mọi quyền. Tên ENGONOW, logo và linh vật NOVA là tài sản của Engonow; nội dung thư viện không được dùng lại cho mục đích thương mại khi chưa có văn bản đồng ý.

Góp ý: contact@engonow.com

## Ảnh xem trước khi gửi link

`og-image.png` (1200×630) và các thẻ `og:`, `twitter:` trong `index.html`. Ảnh và địa chỉ trang đang trỏ về engonow-teach.vercel.app; khi teach.engonow.com chạy được thì đổi `og:url` sang tên miền đó (ảnh trên vercel.app vẫn dùng được). Đổi ảnh thì tăng số `?v=` (đang là 2) để Zalo, Facebook lấy ảnh mới.
