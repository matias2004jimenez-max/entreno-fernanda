-- Ejecutar una vez en Supabase: SQL Editor → New query → pegar y Run.
-- Guarda los datos de la app (un documento JSON por cuenta). Cada cuenta solo ve los suyos.

create table if not exists public.entreno_data (
  user_id    uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.entreno_data enable row level security;

drop policy if exists "leer lo propio" on public.entreno_data;
drop policy if exists "crear lo propio" on public.entreno_data;
drop policy if exists "editar lo propio" on public.entreno_data;

create policy "leer lo propio" on public.entreno_data
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "crear lo propio" on public.entreno_data
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "editar lo propio" on public.entreno_data
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
