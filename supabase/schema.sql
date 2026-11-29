-- =========================================================
-- schema.sql — cola isto no Supabase: SQL Editor → New query → Run.
--
-- Cria UMA tabela com uma linha por pessoa. Todos os dados (perfil,
-- cronograma, progresso...) vão num campo JSON chamado "dados".
-- =========================================================

create table if not exists public.estudinho_estados (
  user_id uuid primary key references auth.users (id) on delete cascade,
  dados jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now()
);

-- RLS = Row Level Security. Sem isto, QUALQUER pessoa com a chave pública
-- poderia ler os dados de todos. Com isto, cada pessoa só vê a própria linha.
alter table public.estudinho_estados enable row level security;

-- Visitantes sem login (anon) não têm nada a fazer nesta tabela.
revoke all on public.estudinho_estados from anon;
grant select, insert, update on public.estudinho_estados to authenticated;

drop policy if exists "estudinho: ler os próprios dados" on public.estudinho_estados;
create policy "estudinho: ler os próprios dados" on public.estudinho_estados
  for select using (auth.uid() = user_id);

drop policy if exists "estudinho: criar os próprios dados" on public.estudinho_estados;
create policy "estudinho: criar os próprios dados" on public.estudinho_estados
  for insert with check (auth.uid() = user_id);

drop policy if exists "estudinho: atualizar os próprios dados" on public.estudinho_estados;
create policy "estudinho: atualizar os próprios dados" on public.estudinho_estados
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
