/* Cấu hình bản chạy trên teach.engonow.com. mode 'review' giữ dải "bản xem thử" và noindex cho tới khi CEO duyệt.
   relay: máy chủ chuyển tin cho Đấu trường và Thảo luận. Chưa nối thì để null (hai mục này chỉ chạy thử trên cùng máy).
   Khi có dự án Supabase: relay: { type: 'supabase', url: 'https://<mã dự án>.supabase.co', key: '<khoá công khai sb_publishable_...>' }
   Chỉ dùng khoá công khai (publishable / anon). Không bao giờ đặt khoá secret hay service_role vào file này. */
/* logEndpoint, leadEndpoint: địa chỉ /exec của Apps Script gắn với bảng tính "Engonow Teach · Lượt dùng và email" trong tài khoản engonow@gmail.com
   (EO-TECH-GUIDE-TEACH-01). Đây là địa chỉ công khai, chỉ nhận dữ liệu, không phải khoá. Để rỗng thì trang không gửi gì. */
/* Link giao bài và mã QR dùng đúng tên miền trang đang chạy (teach.engonow.com hoặc tên miền thử của Vercel). */
var EOT_ORIGIN = location.origin + '/';
window.EOT_CONFIG = { env: 'web', mode: 'live', flags: { cloud: true /* kho chung của giáo viên: bật 23/12/2026 sau khi đăng nhập Google chạy thật */, cocreate: false }, siteUrl: EOT_ORIGIN, joinBase: EOT_ORIGIN, relay: { type: 'supabase', url: 'https://qbulieqnopiivfccqwyq.supabase.co', key: 'sb_publishable_vBlIhaOm1JXXGvPStlPO9A_4aBHDaIW' }, logEndpoint: 'https://script.google.com/macros/s/AKfycbxSv6tPL-8mv91Kg2X3MV8kV7cey0qEeWplY47qxJ3TJppraoMvn9N0WxG1ACBkAX-xDQ/exec', leadEndpoint: 'https://script.google.com/macros/s/AKfycbxSv6tPL-8mv91Kg2X3MV8kV7cey0qEeWplY47qxJ3TJppraoMvn9N0WxG1ACBkAX-xDQ/exec' };

/* mở bằng tệp hoặc localhost: phòng cùng máy, không gửi lượt dùng */
if (location.protocol==='file:' || ['localhost','127.0.0.1','[::1]'].includes(location.hostname)) window.EOT_CONFIG={env:'local',mode:'live',relay:null,logEndpoint:'',leadEndpoint:'',siteUrl:location.href.split('#')[0],joinBase:location.href.split('#')[0]};
