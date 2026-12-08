/* Cấu hình bản chạy trên teach.engonow.com. mode 'review' giữ dải "bản xem thử" và noindex cho tới khi CEO duyệt.
   relay: máy chủ chuyển tin cho Đấu trường và Thảo luận. Chưa nối thì để null (hai mục này chỉ chạy thử trên cùng máy).
   Khi có dự án Supabase: relay: { type: 'supabase', url: 'https://<mã dự án>.supabase.co', key: '<khoá công khai sb_publishable_...>' }
   Chỉ dùng khoá công khai (publishable / anon). Không bao giờ đặt khoá secret hay service_role vào file này. */
/* Link giao bài và mã QR dùng đúng tên miền trang đang chạy (teach.engonow.com hoặc tên miền thử của Vercel). */
var EOT_ORIGIN = location.origin + '/';
window.EOT_CONFIG = { env: 'web', mode: 'review', siteUrl: EOT_ORIGIN, joinBase: EOT_ORIGIN, relay: { type: 'supabase', url: 'https://qbulieqnopiivfccqwyq.supabase.co', key: 'sb_publishable_vBlIhaOm1JXXGvPStlPO9A_4aBHDaIW' }, logEndpoint: '', leadEndpoint: '' };
