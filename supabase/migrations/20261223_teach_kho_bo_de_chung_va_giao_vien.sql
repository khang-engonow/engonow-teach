-- Engonow Teach · kho bộ đề chung và danh sách giáo viên (quyết định CEO 23/12/2026, Q17–Q20)
-- ĐÃ CHẠY trên Supabase (dự án qbulieqnopiivfccqwyq) ngày 23/12/2026, migration `teach_kho_bo_de_chung_va_giao_vien`.
-- Giáo viên đăng nhập bằng Google; admin duyệt danh sách email. Chủ bộ đề sửa và xoá; giáo viên khác đọc và sao chép;
-- admin xoá được mọi bộ; bộ đã xoá nằm thùng rác 30 ngày. Không bảng nào chứa dữ liệu học sinh.
-- Chỉ khoá publishable nằm trong trang; không bao giờ đặt khoá secret hay service_role vào mã nguồn.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create table public.teachers (
  email    text primary key check (email = lower(email) and position('@' in email) > 1),
  role     text not null default 'teacher' check (role in ('teacher', 'admin')),
  added_by text,
  added_at timestamptz not null default now()
);

create table public.sets (
  id          uuid primary key default gen_random_uuid(),
  owner       uuid not null references auth.users (id),
  owner_email text not null,
  title       text not null check (char_length(title) between 1 and 120),
  subject     text not null check (char_length(subject) <= 20),
  grade       int,
  strand      text check (strand is null or char_length(strand) <= 60),
  game        text not null check (game in ('quiz', 'pairs', 'board', 'sort', 'order', 'fill')),
  data        jsonb not null check (pg_column_size(data) < 200000),
  copied_from uuid references public.sets (id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz
);
create index sets_owner_idx on public.sets (owner);
create index sets_copied_from_idx on public.sets (copied_from);
create index sets_live_idx on public.sets (updated_at desc) where deleted_at is null;

-- Chỉ phiên đăng nhập bằng Google mới được tính là giáo viên: email do Google xác nhận, không tự khai được.
create function private.is_teacher() returns boolean language sql stable security definer set search_path = '' as
$$ select coalesce((auth.jwt() -> 'app_metadata' -> 'providers') ? 'google', false)
      and exists (select 1 from public.teachers t where t.email = lower(coalesce(auth.jwt() ->> 'email', ''))) $$;
create function private.is_admin() returns boolean language sql stable security definer set search_path = '' as
$$ select coalesce((auth.jwt() -> 'app_metadata' -> 'providers') ? 'google', false)
      and exists (select 1 from public.teachers t where t.email = lower(coalesce(auth.jwt() ->> 'email', '')) and t.role = 'admin') $$;
revoke all on function private.is_teacher() from public;
revoke all on function private.is_admin() from public;
grant execute on function private.is_teacher() to authenticated;
grant execute on function private.is_admin() to authenticated;

-- Chủ bộ đề, email chủ, ngày tạo do máy chủ ghi; người dùng không tự đặt và không đổi được.
create function private.sets_guard() returns trigger language plpgsql set search_path = '' as
$$
begin
  if tg_op = 'INSERT' then
    if auth.uid() is not null then
      new.owner := auth.uid(); new.owner_email := lower(coalesce(auth.jwt() ->> 'email', ''));
      new.created_at := now(); new.deleted_at := null;
    end if;
    new.updated_at := now();
  else
    new.id := old.id; new.owner := old.owner; new.owner_email := old.owner_email; new.created_at := old.created_at;
    new.updated_at := now();
  end if;
  return new;
end
$$;
create trigger sets_guard before insert or update on public.sets for each row execute function private.sets_guard();

alter table public.teachers enable row level security;
alter table public.sets     enable row level security;

create policy teachers_select on public.teachers for select to authenticated using ((select private.is_teacher()));
create policy teachers_insert on public.teachers for insert to authenticated with check ((select private.is_admin()));
create policy teachers_update on public.teachers for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy teachers_delete on public.teachers for delete to authenticated using ((select private.is_admin()));

create policy sets_select on public.sets for select to authenticated
  using ((select private.is_teacher()) and (deleted_at is null or owner = (select auth.uid()) or (select private.is_admin())));
create policy sets_insert on public.sets for insert to authenticated
  with check ((select private.is_teacher()) and owner = (select auth.uid()));
create policy sets_update on public.sets for update to authenticated
  using ((select private.is_teacher()) and (owner = (select auth.uid()) or (select private.is_admin())))
  with check ((select private.is_teacher()));
create policy sets_delete on public.sets for delete to authenticated using ((select private.is_admin()));

revoke all on public.teachers from anon;
revoke all on public.sets from anon;
grant select, insert, update, delete on public.teachers to authenticated;
grant select, insert, update, delete on public.sets to authenticated;

-- Học sinh mở link giao bài của một bộ trong kho chung: đọc đúng một bộ theo mã, không liệt kê được kho, không thấy email chủ bộ đề.
create function public.get_set(set_id uuid) returns table (id uuid, title text, subject text, grade int, strand text, game text, data jsonb)
language sql stable security definer set search_path = '' as
$$ select s.id, s.title, s.subject, s.grade, s.strand, s.game, s.data from public.sets s where s.id = set_id and s.deleted_at is null $$;
revoke all on function public.get_set(uuid) from public;
grant execute on function public.get_set(uuid) to anon, authenticated;
