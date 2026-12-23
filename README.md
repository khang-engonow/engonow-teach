# Engonow Teach

Trò chơi lớp học cho giáo viên Tiếng Anh, Toán và Khoa học tự nhiên. Chiếu lên màn hình, cho cả lớp quét mã QR, hoặc giao thẻ ghi nhớ và bài kiểm tra để học sinh tự ôn. Không cần tài khoản.

Trạng thái: **bản dùng thử**. Thư viện là bản nháp, chờ Bộ phận Học thuật của Engonow duyệt.

## Có gì trong trang

- Năm trò chơi trên màn chiếu: lật thẻ ghép cặp, bảng câu hỏi theo đội, phân loại, sắp xếp thứ tự, trắc nghiệm; thêm vòng quay chọn đội.
- Thẻ ghi nhớ (lật thẻ, học, gõ đáp án) cho mọi bộ đề; mặt sau thẻ có thể kèm định nghĩa và câu ví dụ tiếng Anh.
- Bài kiểm tra tự làm, hai cách: Luyện tập (báo đúng sai ngay) và Kiểm tra (đi lại giữa các câu, đổi đáp án, đánh dấu, tính giờ, nộp bài rồi xem lại đáp án và giải thích).
- Đấu trường và Thảo luận bằng điện thoại qua máy chủ chuyển tin (xem phần Cấu hình). Học sinh quét mã QR, bấm link, hoặc mở trang rồi bấm "Vào phòng" và nhập mã 6 số.
- Đấu trường có **mục tiêu chung của lớp** ("Lớp cùng thắng"): giáo viên chọn mốc 60, 70 hoặc 80% câu đúng của cả lớp (mặc định 70%). Thanh tiến độ hiện sau mỗi câu; bảng xếp hạng top 10 chỉ hiện ở giữa trận và cuối trận; cuối trận có mục "Tiến bộ nhất". Em đang nối mạng mà không trả lời tính là chưa đúng; em rớt mạng không tính vào câu đó.
- Thảo luận, khi cả lớp tương tác cùng lúc: "đèn lớp" trên màn chiếu (mỗi em một đèn không tên, nhấp nháy khi đang viết, sáng khi đã gửi), tên bật lên khi một em vào phòng, mừng khi cả lớp đã trả lời. Điện thoại báo "ý của em đã lên màn chiếu", cho xem kết quả của lớp sau khi thầy cô bấm hiện, tán thành ý của bạn (tối đa 3 ý mỗi câu hỏi) và gửi ba nhãn phản ứng (Hay, Đồng ý, Em chưa rõ). Âm báo tắt theo mặc định, chỉ bật được trên màn giáo viên.
- Thảo luận, bản 23/12/2026: mỗi em gửi được tối đa 4 lần ở Câu hỏi mở (mỗi ý tới 60 từ) và ở Đoạn văn (mỗi bài tới 300 từ), chỗ xuống dòng được giữ nguyên. Tường Đoạn văn hiện nhiều bài cùng lúc trên màn chiếu; nút "Phóng to" chiếu riêng một bài, "Tất cả bài" quay lại. Đám mây từ không đổi.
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

Thư viện kết nối (`@supabase/supabase-js` 2.120.0) nằm trong `js/vendor/`, không tải từ CDN lúc mở phòng; xem `js/vendor/README.md` khi cần đổi phiên bản.

Chữ ký phòng: mỗi phòng mở trên máy chủ chuyển tin có một cặp khoá ECDSA P-256 tạo ngay trên máy giáo viên. Mọi tin phát xuống đều được ký; khoá công khai nằm trong mã QR và link vào phòng (`#join-<mã>.<khoá>`). Điện thoại vào bằng mã QR hoặc link bỏ qua tin không có chữ ký đúng và tin cũ phát lại. Hai giới hạn: em tự gõ mã 6 số thì không có khoá nên không được bảo vệ; chữ ký không che nội dung, kênh gửi lên vẫn là kênh công khai với ai biết mã phòng.

Sức chứa: gói miễn phí của Supabase có trần số kết nối cùng lúc. Khi chạm trần, màn giáo viên và điện thoại hiện "Phòng đang đầy" thay cho lỗi mạng chung chung.

## Quy tắc màu

- Garnet `#BA3638`, garnet đậm `#8E2728`, màu mực `#1F2937`, kem `#FFF7F2`, xám `#6C757D`: mọi thứ còn lại, kể cả thanh bình chọn và bốn ô đáp án.
- Xanh `#2D6FE0`: chỉ ở NOVA.
- Vàng `#C9A24B`: chỉ cho thành tích (sao, huy hiệu, pháo giấy).
- Đúng và sai luôn kèm chữ hoặc hình, không chỉ báo bằng màu.

Kiểu của thẻ bộ đề, nút "Xem thêm" và menu trên điện thoại nằm trong `css/ux.css`. Kiểu của mục tiêu lớp và bảng top 10 nằm trong `css/goal.css`.

## Dữ liệu

Trang không yêu cầu đăng nhập và không thu dữ liệu học sinh. Bộ đề giáo viên tự soạn và tiến độ học lưu trong trình duyệt trên máy của người dùng.

Từ 09/12/2026 trang gửi hai loại tin tới một địa chỉ `/exec` của Google Apps Script (`logEndpoint`, `leadEndpoint` trong `js/config.js`), ghi vào bảng tính "Engonow Teach · Lượt dùng và email" trong tài khoản engonow@gmail.com:

- **Lượt dùng ẩn danh:** tên sự kiện, số tuần và vài con số (loại trò chơi, số đội, số câu, số máy đang chơi, chế độ). Không có tên, email, mã máy, nội dung bộ đề, câu trả lời hay điểm.
- **Email đăng ký nhận bộ đề mới:** chỉ khi giáo viên tự điền và đánh dấu đồng ý; kèm môn, câu đồng ý và thời điểm.

Để hai địa chỉ rỗng thì trang không gửi gì. Trang `#privacy` phải luôn khớp với những gì trang thật sự gửi; bộ kiểm `test_log.py` giữ điều này.

## Bản quyền

© 2026 Công ty TNHH Đầu tư Giáo dục Quốc tế EngoNow. Bảo lưu mọi quyền. Tên ENGONOW, logo và linh vật NOVA là tài sản của Engonow; nội dung thư viện không được dùng lại cho mục đích thương mại khi chưa có văn bản đồng ý.

Góp ý: contact@engonow.com

## Ảnh xem trước khi gửi link

`og-image.png` (1200×630) và các thẻ `og:`, `twitter:` trong `index.html`. Ảnh và địa chỉ trang đang trỏ về engonow-teach.vercel.app; khi teach.engonow.com chạy được thì đổi `og:url` sang tên miền đó (ảnh trên vercel.app vẫn dùng được). Đổi ảnh thì tăng số `?v=` (đang là 2) để Zalo, Facebook lấy ảnh mới.

## Teach 5, đợt 1 (23/12/2026)

- **Bài test tính giờ**: trang Giao bài có thẻ "Bài test tính giờ". Thầy cô chọn số phút và số câu, gửi link hoặc mã QR dạng `#test-<phút>-<số câu, 0 là tất cả>-<mã bộ>`. Học sinh bấm Bắt đầu là đồng hồ chạy; tải lại trang không được thêm giờ và không mất đáp án (giữ trong thẻ trình duyệt); hết giờ bài tự nộp. Điểm không gửi đi đâu: học sinh sao chép dòng kết quả gửi thầy cô.
- **Đọc to**: thẻ ghi nhớ của bộ đề tiếng Anh có nút "Nghe đọc" (phím L), dùng giọng có sẵn của máy, ưu tiên giọng Anh.
- **Soạn nháp với AI** (`#ai`): mẫu lệnh cho sáu loại bộ đề; kết quả dán thẳng vào ô Nội dung của trang Soạn. Trang không gọi AI.
- **Cùng kiến tạo** (sau cờ): kiểu Thảo luận ba bước Góp, Nối, Chốt. Bật trên một máy giáo viên: mở trang với `?flag=cocreate` (tắt: `?flag=off`). Bật cho mọi người: thêm `flags: { cocreate: true }` vào `js/config.js`. Điện thoại của học sinh không cần cờ.
- **Kho chung của giáo viên** (sau cờ `cloud`): trong "Bộ đề của tôi", giáo viên đăng nhập bằng Google, đưa bộ đề trên máy lên kho, chép bộ của đồng nghiệp về, đưa bộ của mình vào thùng rác; admin xoá hẳn. Quyền do Supabase quyết định (xem `supabase/`). Bật trên một máy: `?flag=cloud`. Bật cho mọi người: `flags: { cloud: true }` trong `js/config.js`, sau khi đăng nhập Google đã chạy trên Supabase.

## Đấu trường: xem lại bài sau trận (23/12/2026)

- **Màn chiếu**: khi hiện đáp án, câu trắc nghiệm cũng hiện giải thích (trước đây chỉ câu điền từ có).
- **Điện thoại, sau mỗi câu**: tô lựa chọn của em và đáp án đúng; giải thích để dành cho cuối trận.
- **Điện thoại, cuối trận** (cả hai cách chơi): "Xem lại bài của em" gồm sơ đồ ô số (✓ đúng, ✗ sai, – bỏ trống), nút lọc "Câu sai", từng câu có lựa chọn của em, đáp án và giải thích. Thầy cô đóng phòng rồi phần này vẫn nằm trong thẻ của em (`sessionStorage`, khoá `eot.rv`).
- **Ô "Cho học sinh xem lại đáp án và giải thích sau trận"** ở phòng chờ, mặc định bật. Tắt thì đáp án cả bài và giải thích không được gửi xuống điện thoại; em chỉ thấy số câu đúng.
- **Màn giáo viên, "Review together"**: sơ đồ đủ mọi câu kèm tỉ lệ đúng của lớp; sắp xếp theo thứ tự trong bài, khó nhất trước, dễ nhất trước. Bấm một ô mở bảng chiếu: câu hỏi, số em chọn từng phương án (không kèm tên), đáp án, giải thích; phím ← → đi lần lượt, Esc đóng.
- **File điểm**: thêm một cột cho mỗi câu (1 đúng, 0 sai, để trống là không trả lời).
- **Thẻ bộ đề** trắc nghiệm và điền từ ghi "12/20 câu có giải thích". Câu thiếu giải thích chỉ hiện đáp án.
- Đường truyền: gói xem lại đi qua kênh nội dung chia gói có sẵn (`setContent`), mã phiên bản bắt đầu bằng `r`. Bài làm của học sinh không đi kèm gói.

