-- FORJA — tabela de backup na nuvem (Supabase)
-- Rode no SQL Editor do seu projeto Supabase.
-- Cada usuário tem UMA linha com todo o estado do app em JSON.
-- RLS garante que cada um só lê e escreve a própria linha.

create table if not exists public.forja_data (
  user_id    uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data       jsonb       not null,
  updated_at timestamptz not null default now()
);

alter table public.forja_data enable row level security;

drop policy if exists "forja: ler a própria linha" on public.forja_data;
create policy "forja: ler a própria linha" on public.forja_data
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "forja: criar a própria linha" on public.forja_data;
create policy "forja: criar a própria linha" on public.forja_data
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "forja: atualizar a própria linha" on public.forja_data;
create policy "forja: atualizar a própria linha" on public.forja_data
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.forja_data from anon;
grant select, insert, update on public.forja_data to authenticated;
