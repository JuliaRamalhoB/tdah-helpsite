-- =========================================================
-- schema.sql — cola isto no Supabase: SQL Editor → New query → Run.
--
-- Cria UMA tabela com uma linha por pessoa. Todos os dados (perfil,
-- cronograma, progresso...) vão num campo JSON chamado "dados".
-- =========================================================

create table if not exists public.estados (
  user_id uuid primary key references auth.users (id) on delete cascade,
  dados jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now()
);

-- RLS = Row Level Security. Sem isto, QUALQUER pessoa com a chave pública
-- poderia ler os dados de todos. Com isto, cada pessoa só vê a própria linha.
alter table public.estados enable row level security;

drop policy if exists "ler os próprios dados" on public.estados;
create policy "ler os próprios dados" on public.estados
  for select using (auth.uid() = user_id);

drop policy if exists "criar os próprios dados" on public.estados;
create policy "criar os próprios dados" on public.estados
  for insert with check (auth.uid() = user_id);

drop policy if exists "atualizar os próprios dados" on public.estados;
create policy "atualizar os próprios dados" on public.estados
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
