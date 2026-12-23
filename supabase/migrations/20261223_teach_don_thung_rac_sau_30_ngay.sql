-- ĐÃ CHẠY trên Supabase ngày 23/12/2026, migration `teach_don_thung_rac_sau_30_ngay`.
-- Thùng rác 30 ngày (Q20): mỗi đêm 02:17 giờ Việt Nam (19:17 UTC), xoá hẳn các bộ đề đã nằm trong thùng rác quá 30 ngày.
create extension if not exists pg_cron;
select cron.schedule('teach-don-thung-rac', '17 19 * * *', $job$delete from public.sets where deleted_at is not null and deleted_at < now() - interval '30 days'$job$);
