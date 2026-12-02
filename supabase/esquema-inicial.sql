-- Esquema inicial de GymRatApp.
-- Ejecuta todo este archivo en Supabase: SQL Editor -> New query -> Run.
--
-- Cada fila queda ligada a la cuenta que la creó mediante user_id y las
-- políticas RLS. Un usuario nunca puede leer ni modificar datos de otro.

create extension if not exists pgcrypto;

-- Rutinas: el nombre es único por usuario y los ejercicios se guardan como
-- una lista ordenada de textos.
create table if not exists public.rutinas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  nombre text not null,
  ejercicios text[] not null default '{}'::text[],
  posicion integer not null default 0,
  creada_en timestamptz not null default now(),
  constraint rutinas_nombre_longitud
    check (char_length(btrim(nombre)) between 1 and 30)
);

-- Si ya habías creado la tabla con una versión anterior, agrega la columna.
alter table public.rutinas
  add column if not exists posicion integer not null default 0;

create unique index if not exists rutinas_nombre_unico_por_usuario
  on public.rutinas (user_id, lower(btrim(nombre)));

create index if not exists rutinas_por_usuario
  on public.rutinas (user_id, posicion, creada_en);

-- Entrenos: la rutina se guarda como texto para que el historial no cambie
-- si la rutina se renombra o se elimina. Los ejercicios y sus series van en
-- jsonb con la misma forma que usa la aplicación.
create table if not exists public.entrenos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  fecha date not null,
  rutina text not null,
  ejercicios jsonb not null default '[]'::jsonb,
  creado_en timestamptz not null default now()
);

create index if not exists entrenos_por_usuario_y_fecha
  on public.entrenos (user_id, fecha desc, creado_en desc);

alter table public.rutinas enable row level security;
alter table public.entrenos enable row level security;

drop policy if exists "rutinas_ver_propias" on public.rutinas;
create policy "rutinas_ver_propias"
  on public.rutinas
  for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "rutinas_crear_propias" on public.rutinas;
create policy "rutinas_crear_propias"
  on public.rutinas
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "rutinas_actualizar_propias" on public.rutinas;
create policy "rutinas_actualizar_propias"
  on public.rutinas
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "rutinas_eliminar_propias" on public.rutinas;
create policy "rutinas_eliminar_propias"
  on public.rutinas
  for delete
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "entrenos_ver_propios" on public.entrenos;
create policy "entrenos_ver_propios"
  on public.entrenos
  for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "entrenos_crear_propios" on public.entrenos;
create policy "entrenos_crear_propios"
  on public.entrenos
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "entrenos_actualizar_propios" on public.entrenos;
create policy "entrenos_actualizar_propios"
  on public.entrenos
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "entrenos_eliminar_propios" on public.entrenos;
create policy "entrenos_eliminar_propios"
  on public.entrenos
  for delete
  to authenticated
  using (user_id = (select auth.uid()));

revoke all on table public.rutinas from anon, public;
revoke all on table public.entrenos from anon, public;

grant select, insert, update, delete on table public.rutinas to authenticated;
grant select, insert, update, delete on table public.entrenos to authenticated;
