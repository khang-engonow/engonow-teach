/* Cấu hình bản chạy trên teach.engonow.com. mode 'review' giữ dải "bản xem thử" và noindex cho tới khi CEO duyệt.
   relay: máy chủ chuyển tin cho Đấu trường và Thảo luận. Chưa nối thì để null (hai mục này chỉ chạy thử trên cùng máy).
   Khi có dự án Supabase: relay: { type: 'supabase', url: 'https://<mã dự án>.supabase.co', key: '<khoá công khai sb_publishable_...>' }
   Chỉ dùng khoá công khai (publishable / anon). Không bao giờ đặt khoá secret hay service_role vào file này. */
window.EOT_CONFIG = { env: 'web', mode: 'review', siteUrl: 'https://teach.engonow.com/', joinBase: 'https://teach.engonow.com/', relay: null, logEndpoint: '', leadEndpoint: '' };
