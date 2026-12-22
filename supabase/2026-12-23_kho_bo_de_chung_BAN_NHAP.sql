-- CẬP NHẬT 23/12/2026, 04:04: lược đồ ĐÃ CHẠY trên Supabase (dự án qbulieqnopiivfccqwyq) bằng migration
-- `teach_kho_bo_de_chung_va_giao_vien`. Bản đã chạy khác bản nháp dưới đây ở bốn điểm:
--   1. các hàm is_teacher, is_admin nằm trong schema `private`, không gọi được qua API;
--   2. chỉ phiên đăng nhập bằng Google mới được tính là giáo viên;
--   3. chủ bộ đề, email chủ và ngày tạo do trigger `sets_guard` ghi, người dùng không tự đặt và không đổi được;
--   4. bảng `teachers` có bốn luật riêng cho đọc, thêm, sửa, gỡ.
-- Phép thử phân quyền (17 ca, tự hoàn tác) CHƯA chạy xong: đang chờ xác nhận trên Supabase.
-- Bản đúng nguyên văn sẽ được chép vào thư mục này ở đợt 2; tới lúc đó, nguồn chuẩn là lịch sử migration trên Supabase.

-- Engonow Teach · kho bộ đề chung và tài khoản giáo viên · BẢN NHÁP, CHƯA CHẠY TRÊN SUPABASE
-- Quyết định của CEO 23/12/2026 (vòng 3, Q17–Q20): giáo viên đăng nhập bằng Gmail riêng, admin duyệt danh sách email;
-- chủ bộ đề được sửa và xoá; giáo viên khác được dùng và sao chép; admin xoá được mọi bộ; bộ đã xoá nằm thùng rác 30 ngày.
-- Học sinh không đăng nhập. Không bảng nào ở đây chứa dữ liệu học sinh.
-- Chỉ khoá publishable nằm trong trang; không bao giờ đặt khoá secret hay service_role vào mã nguồn.

create table if not exists public.teachers (
  email      text primary key check (email = lower(email)),
  role       text not null default 'teacher' check (role in ('teacher', 'admin')),
  added_by   text,
  added_at   timestamptz not null default now()
);

create table if not exists public.sets (
  id          uuid primary key default gen_random_uuid(),
  owner       uuid not null default auth.uid() references auth.users (id),
  owner_email text not null default lower(auth.jwt() ->> 'email'),
  title       text not null check (char_length(title) between 1 and 120),
  subject     text not null,
  grade       int,
  strand      text,
  game        text not null check (game in ('quiz', 'pairs', 'board', 'sort', 'order', 'fill')),
  data        jsonb not null check (pg_column_size(data) < 200000),
  copied_from uuid references public.sets (id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz
);
create index if not exists sets_owner_idx on public.sets (owner);
create index if not exists sets_live_idx  on public.sets (updated_at desc) where deleted_at is null;

create or replace function public.is_teacher() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.teachers t where t.email = lower(auth.jwt() ->> 'email')) $$;
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.teachers t where t.email = lower(auth.jwt() ->> 'email') and t.role = 'admin') $$;

alter table public.teachers enable row level security;
alter table public.sets     enable row level security;

-- Danh sách giáo viên: giáo viên thấy danh sách; chỉ admin thêm, sửa, gỡ.
create policy teachers_read  on public.teachers for select to authenticated using (public.is_teacher());
create policy teachers_admin on public.teachers for all    to authenticated using (public.is_admin()) with check (public.is_admin());

-- Bộ đề: giáo viên trong danh sách thấy mọi bộ chưa xoá; bộ trong thùng rác chỉ chủ bộ đề và admin thấy.
create policy sets_read   on public.sets for select to authenticated
  using (public.is_teacher() and (deleted_at is null or owner = auth.uid() or public.is_admin()));
create policy sets_insert on public.sets for insert to authenticated
  with check (public.is_teacher() and owner = auth.uid());
-- Sửa và đưa vào thùng rác (đặt deleted_at): chỉ chủ bộ đề hoặc admin.
create policy sets_update on public.sets for update to authenticated
  using (public.is_teacher() and (owner = auth.uid() or public.is_admin()))
  with check (owner = (select s.owner from public.sets s where s.id = sets.id));   -- không đổi được chủ bộ đề
-- Xoá hẳn: chỉ admin (việc dọn thùng rác sau 30 ngày chạy bằng tác vụ định kỳ phía máy chủ).
create policy sets_delete on public.sets for delete to authenticated using (public.is_admin());

create or replace function public.touch_updated_at() returns trigger language plpgsql as
$$ begin new.updated_at = now(); return new; end $$;
drop trigger if exists sets_touch on public.sets;
create trigger sets_touch before update on public.sets for each row execute function public.touch_updated_at();

-- Học sinh mở link giao bài của một bộ trong kho chung: đọc đúng một bộ theo mã, không liệt kê được kho.
create or replace function public.get_set(set_id uuid) returns table (id uuid, title text, subject text, grade int, strand text, game text, data jsonb)
language sql stable security definer set search_path = public as
$$ select s.id, s.title, s.subject, s.grade, s.strand, s.game, s.data from public.sets s where s.id = set_id and s.deleted_at is null $$;
revoke all on function public.get_set(uuid) from public;
grant execute on function public.get_set(uuid) to anon, authenticated;

-- Dọn thùng rác sau 30 ngày (cần tiện ích pg_cron; chạy tay được nếu chưa bật):
-- delete from public.sets where deleted_at < now() - interval '30 days';

-- Hai admin đầu tiên (điền email thật trước khi chạy):
-- insert into public.teachers (email, role, added_by) values ('<email CEO>', 'admin', 'khởi tạo'), ('<email Academic Lead>', 'admin', 'khởi tạo');
