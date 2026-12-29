-- =====================================================================
--  RAFAELLA FAGUNDES · Cílios & Sobrancelhas
--  Schema do banco de dados (Supabase / Postgres)
--  Cole tudo isto no SQL Editor do Supabase e clique em RUN.
-- =====================================================================

-- ---------- Enum de status de agendamento ----------
do $$ begin
  create type appointment_status as enum ('pendente', 'confirmado', 'concluido', 'cancelado');
exception when duplicate_object then null; end $$;

-- =====================================================================
--  PROFILES  (1 linha por usuário autenticado)
--  role: 'cliente' (padrão) ou 'admin' (a Rafaella)
-- =====================================================================
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text,
  phone       text,
  role        text not null default 'cliente' check (role in ('cliente','admin')),
  created_at  timestamptz not null default now()
);

-- Cria o profile automaticamente quando um usuário se cadastra
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'phone', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =====================================================================
--  SERVICES  (serviços oferecidos: cílios, brow, henna, cursos...)
-- =====================================================================
create table if not exists public.services (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  description   text,
  duration_min  int  not null default 60,
  price         numeric(10,2) not null default 0,
  category      text default 'cilios',
  active        boolean not null default true,
  sort_order    int default 0,
  created_at    timestamptz not null default now()
);

-- =====================================================================
--  AVAILABILITY  (janelas de atendimento por dia da semana)
--  weekday: 0=domingo ... 6=sábado
-- =====================================================================
create table if not exists public.availability (
  id          uuid primary key default gen_random_uuid(),
  weekday     int  not null check (weekday between 0 and 6),
  start_time  time not null,
  end_time    time not null,
  slot_min    int  not null default 60,
  active      boolean not null default true
);

-- =====================================================================
--  BLOCKED DATES  (folgas / feriados — dias sem atendimento)
-- =====================================================================
create table if not exists public.blocked_dates (
  id      uuid primary key default gen_random_uuid(),
  date    date not null unique,
  reason  text
);

-- =====================================================================
--  APPOINTMENTS  (agendamentos)
-- =====================================================================
create table if not exists public.appointments (
  id           uuid primary key default gen_random_uuid(),
  client_id    uuid not null references public.profiles(id) on delete cascade,
  service_id   uuid references public.services(id) on delete set null,
  starts_at    timestamptz not null,
  ends_at      timestamptz,
  status       appointment_status not null default 'pendente',
  notes        text,
  created_at   timestamptz not null default now()
);
create index if not exists idx_appointments_starts on public.appointments(starts_at);
create index if not exists idx_appointments_client on public.appointments(client_id);
-- impede dois agendamentos no mesmo horário de início
create unique index if not exists uniq_appointment_slot
  on public.appointments(starts_at)
  where status <> 'cancelado';

-- =====================================================================
--  GALLERY  (vídeos/fotos do trabalho exibidos no site)
-- =====================================================================
create table if not exists public.gallery (
  id          uuid primary key default gen_random_uuid(),
  title       text,
  media_url   text not null,
  media_type  text not null default 'image' check (media_type in ('image','video')),
  poster_url  text,
  sort_order  int default 0,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

-- =====================================================================
--  ROW LEVEL SECURITY
-- =====================================================================
alter table public.profiles      enable row level security;
alter table public.services      enable row level security;
alter table public.availability  enable row level security;
alter table public.blocked_dates enable row level security;
alter table public.appointments  enable row level security;
alter table public.gallery       enable row level security;

-- helper: o usuário atual é admin?
create or replace function public.is_admin()
returns boolean
language sql security definer stable set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

-- ---------- PROFILES ----------
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

-- ---------- SERVICES (leitura pública; escrita só admin) ----------
drop policy if exists "services_read_all" on public.services;
create policy "services_read_all" on public.services for select using (true);
drop policy if exists "services_admin_write" on public.services;
create policy "services_admin_write" on public.services
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------- AVAILABILITY (leitura pública; escrita só admin) ----------
drop policy if exists "availability_read_all" on public.availability;
create policy "availability_read_all" on public.availability for select using (true);
drop policy if exists "availability_admin_write" on public.availability;
create policy "availability_admin_write" on public.availability
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------- BLOCKED DATES ----------
drop policy if exists "blocked_read_all" on public.blocked_dates;
create policy "blocked_read_all" on public.blocked_dates for select using (true);
drop policy if exists "blocked_admin_write" on public.blocked_dates;
create policy "blocked_admin_write" on public.blocked_dates
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------- GALLERY (leitura pública; escrita só admin) ----------
drop policy if exists "gallery_read_all" on public.gallery;
create policy "gallery_read_all" on public.gallery for select using (active or public.is_admin());
drop policy if exists "gallery_admin_write" on public.gallery;
create policy "gallery_admin_write" on public.gallery
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------- APPOINTMENTS ----------
-- cliente vê os próprios; admin vê todos
drop policy if exists "appt_select" on public.appointments;
create policy "appt_select" on public.appointments
  for select using (client_id = auth.uid() or public.is_admin());
-- cliente cria para si mesmo
drop policy if exists "appt_insert_own" on public.appointments;
create policy "appt_insert_own" on public.appointments
  for insert with check (client_id = auth.uid());
-- cliente pode cancelar/alterar os próprios; admin pode tudo
drop policy if exists "appt_update" on public.appointments;
create policy "appt_update" on public.appointments
  for update using (client_id = auth.uid() or public.is_admin())
  with check (client_id = auth.uid() or public.is_admin());
drop policy if exists "appt_delete" on public.appointments;
create policy "appt_delete" on public.appointments
  for delete using (client_id = auth.uid() or public.is_admin());

-- =====================================================================
--  SEED — dados iniciais
-- =====================================================================
insert into public.services (name, description, duration_min, price, category, sort_order) values
  ('Volume Brasileiro',  'Técnica fio a fio com leques leves e naturais.', 120, 150.00, 'cilios', 1),
  ('Mega Volume Egípcio','Volume marcante e preenchido para olhar dramático.', 150, 180.00, 'cilios', 2),
  ('Capping (retenção +30 dias)','Técnica de capping para máxima retenção e durabilidade.', 120, 170.00, 'cilios', 3),
  ('Design de Sobrancelhas','Design personalizado com mapeamento facial.', 45, 50.00, 'brow', 4),
  ('Design + Henna','Design de sobrancelhas com aplicação de henna.', 60, 70.00, 'brow', 5),
  ('Curso de Extensão de Cílios','Formação completa para se tornar Lash Designer.', 480, 1200.00, 'curso', 6)
on conflict do nothing;

-- Horários de atendimento: ter a sáb, 9h–18h, slots de 30min
insert into public.availability (weekday, start_time, end_time, slot_min) values
  (2, '09:00', '18:00', 30),
  (3, '09:00', '18:00', 30),
  (4, '09:00', '18:00', 30),
  (5, '09:00', '18:00', 30),
  (6, '09:00', '16:00', 30)
on conflict do nothing;

-- =====================================================================
--  COMO VIRAR ADMIN (a Rafaella):
--  1) Cadastre-se normalmente pelo site com o e-mail dela.
--  2) Rode no SQL Editor (troque o e-mail):
--     update public.profiles set role = 'admin'
--       where id = (select id from auth.users where email = 'email-da-rafaella@exemplo.com');
-- =====================================================================
