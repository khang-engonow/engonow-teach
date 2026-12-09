# Thư viện bên thứ ba nằm trong repo

| File | Gói | Phiên bản | Giấy phép | Nguồn |
|---|---|---|---|---|
| `supabase-2.120.0.js` | `@supabase/supabase-js` (bản UMD) | 2.120.0 | MIT | `npm pack @supabase/supabase-js@2.120.0`, file `dist/umd/supabase.js` |

Vì sao nằm trong repo: Đấu trường và Thảo luận cần thư viện này ngay lúc mở phòng. Tải từ CDN lúc chạy thì một lần CDN lỗi,
hoặc mạng trường chặn CDN, là mọi phòng không mở được; phiên bản thả nổi (`@2`) còn có thể đổi mà không ai duyệt.

Đổi phiên bản: chép file mới vào thư mục này với tên có số phiên bản, sửa đường dẫn `LIB` trong `relayTransport` (`js/live.js`),
chạy `test_relay.py` và `test_live2.py`, rồi xoá file cũ.
