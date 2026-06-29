-- 中山農場 勤務・配置管理：Supabase SQL Editorで一度だけ実行してください。
create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  role text not null default 'employee' check (role in ('admin', 'employee')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.work_schedules (
  id uuid primary key default gen_random_uuid(),
  work_date date not null,
  employee_name text not null,
  start_time time,
  end_time time,
  work_location text,
  work_task text,
  is_day_off boolean not null default false,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint valid_work_time check (is_day_off or end_time > start_time)
);

-- 旧バージョンから更新する場合にも対応
alter table public.work_schedules add column if not exists is_day_off boolean not null default false;
alter table public.work_schedules alter column start_time drop not null;
alter table public.work_schedules alter column end_time drop not null;
alter table public.work_schedules alter column work_location drop not null;
alter table public.work_schedules alter column work_task drop not null;

create index if not exists work_schedules_date_idx on public.work_schedules(work_date);
create index if not exists work_schedules_employee_idx on public.work_schedules(employee_name);

create or replace function public.set_updated_at()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin new.updated_at = now(); return new; end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists work_schedules_updated_at on public.work_schedules;
create trigger work_schedules_updated_at before update on public.work_schedules for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.work_schedules enable row level security;

drop policy if exists "schedules_select_authenticated" on public.work_schedules;
drop policy if exists "schedules_select_by_role" on public.work_schedules;
drop policy if exists "schedules_insert_admin" on public.work_schedules;
drop policy if exists "schedules_update_admin" on public.work_schedules;
drop policy if exists "schedules_delete_admin" on public.work_schedules;
drop policy if exists "schedules_public_read" on public.work_schedules;
drop policy if exists "schedules_public_manage" on public.work_schedules;

create policy "schedules_public_read" on public.work_schedules for select to anon, authenticated using (true);
create policy "schedules_public_manage" on public.work_schedules for all to anon, authenticated using (true) with check (true);
