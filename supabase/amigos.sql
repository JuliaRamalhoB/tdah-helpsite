-- =========================================================
-- amigos.sql — fase 2 do "estudar junto": amizades e "estudando agora".
-- Cola isto no Supabase: SQL Editor → New query → Run.
-- Precisa do convites.sql já corrido antes. Pode ser corrido de novo.
--
-- Ideia geral (segurança primeiro):
--  - As tabelas NÃO podem ser lidas diretamente pelo site. Tudo o que se
--    vê dos amigos passa por funções (rpc) que só devolvem dados de quem é
--    mesmo teu amigo. Assim não há como "espreitar" outras pessoas.
--  - Cada pessoa só escreve o PRÓPRIO perfil público e o PRÓPRIO estado.
--  - O código de amizade é o mesmo código do convite (convites.sql).
--    Usar um código para pedir amizade NÃO gasta usos do convite.
-- =========================================================

-- ---------- 1) Perfil público: o que os amigos veem de ti ----------
create table if not exists public.estudinho_perfis (
  user_id       uuid primary key references auth.users (id) on delete cascade,
  nome          text not null check (char_length(nome) between 1 and 30),
  mascote       text not null default 'gatinho' check (char_length(mascote) <= 20),
  atualizado_em timestamptz not null default now()
);

-- ---------- 2) Estado de estudo ("estudando agora", minutos de hoje) ----------
-- O site atualiza esta linha mais ou menos de minuto a minuto enquanto está
-- aberto. Se a linha ficar "velha" (> 3 min), a pessoa conta como offline.
create table if not exists public.estudinho_status (
  user_id       uuid primary key references auth.users (id) on delete cascade,
  fase          text not null default 'livre'
                  check (fase in ('estudo', 'pausa', 'livre', 'fim', 'vazio', 'oculto')),
  materia       text check (char_length(materia) <= 40),
  ate           text check (ate ~ '^\d{2}:\d{2}$'),     -- até que horas (ex.: '15:00')
  dia           text check (dia ~ '^\d{4}-\d{2}-\d{2}$'),
  minutos_hoje  int  not null default 0 check (minutos_hoje between 0 and 1440),
  atualizado_em timestamptz not null default now()
);

-- ---------- 3) Amizades ----------
-- Um par por amizade, sempre com user_a < user_b (para não haver a
-- mesma amizade duas vezes, "A-B" e "B-A").
create table if not exists public.estudinho_amizades (
  user_a     uuid not null references auth.users (id) on delete cascade,
  user_b     uuid not null references auth.users (id) on delete cascade,
  estado     text not null check (estado in ('pendente', 'aceita')),
  pedido_por uuid not null references auth.users (id) on delete cascade,
  criado_em  timestamptz not null default now(),
  primary key (user_a, user_b),
  check (user_a < user_b)
);

-- ---------- 4) Fechar as tabelas ----------
alter table public.estudinho_perfis   enable row level security;
alter table public.estudinho_status   enable row level security;
alter table public.estudinho_amizades enable row level security;
revoke all on public.estudinho_perfis, public.estudinho_status, public.estudinho_amizades from anon, authenticated;

-- Cada pessoa escreve só a PRÓPRIA linha de perfil e de estado.
grant select, insert, update on public.estudinho_perfis, public.estudinho_status to authenticated;

drop policy if exists "estudinho: perfil próprio" on public.estudinho_perfis;
create policy "estudinho: perfil próprio" on public.estudinho_perfis
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "estudinho: status próprio" on public.estudinho_status;
create policy "estudinho: status próprio" on public.estudinho_status
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
-- (amizades: nenhuma permissão direta; só pelas funções abaixo)

-- ---------- 5) Ajudante: ordenar o par ----------
create or replace function public.estudinho_par(a uuid, b uuid)
returns table (x uuid, y uuid)
language sql immutable
as $$ select least(a, b), greatest(a, b) $$;

-- ---------- 6) Amizade automática pelo convite ----------
-- Quando alguém cria conta pelo teu convite (linha nova em
-- estudinho_cadastros), ficam logo amigos.
create or replace function public.estudinho_amizade_do_convite()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if new.convidado_por is not null and new.convidado_por <> new.user_id then
    insert into estudinho_amizades (user_a, user_b, estado, pedido_por)
    select p.x, p.y, 'aceita', new.convidado_por from estudinho_par(new.user_id, new.convidado_por) p
    on conflict (user_a, user_b) do update set estado = 'aceita';
  end if;
  return new;
end;
$$;

drop trigger if exists estudinho_amizade_do_convite on public.estudinho_cadastros;
create trigger estudinho_amizade_do_convite
  after insert on public.estudinho_cadastros
  for each row execute function public.estudinho_amizade_do_convite();

-- Quem JÁ entrou por convite antes deste ficheiro também fica amigo.
insert into public.estudinho_amizades (user_a, user_b, estado, pedido_por)
select least(c.user_id, c.convidado_por), greatest(c.user_id, c.convidado_por), 'aceita', c.convidado_por
  from public.estudinho_cadastros c
 where c.convidado_por is not null and c.convidado_por <> c.user_id
on conflict (user_a, user_b) do update set estado = 'aceita';

-- ---------- 7) Pedir amizade com o código de alguém ----------
-- Devolve: 'pedido_enviado' | 'agora_amigos' (a outra pessoa já te tinha
-- pedido) | 'ja_amigos' | 'ja_pedido' | 'codigo_invalido' | 'proprio'
create or replace function public.estudinho_pedir_amizade(p_codigo text)
returns text
language plpgsql security definer set search_path = public
as $$
declare
  eu    uuid := auth.uid();
  outro uuid;
  par   record;
  atual record;
begin
  if eu is null then raise exception 'É preciso ter sessão iniciada.'; end if;

  select c.dono into outro from estudinho_convites c
   where c.codigo = upper(regexp_replace(p_codigo, '[^A-Za-z0-9]', '', 'g'));
  if outro is null then return 'codigo_invalido'; end if;
  if outro = eu then return 'proprio'; end if;

  select * into par from estudinho_par(eu, outro);
  select * into atual from estudinho_amizades a where a.user_a = par.x and a.user_b = par.y;

  if not found then
    insert into estudinho_amizades (user_a, user_b, estado, pedido_por) values (par.x, par.y, 'pendente', eu);
    return 'pedido_enviado';
  elsif atual.estado = 'aceita' then
    return 'ja_amigos';
  elsif atual.pedido_por = eu then
    return 'ja_pedido';
  else
    update estudinho_amizades set estado = 'aceita' where user_a = par.x and user_b = par.y;
    return 'agora_amigos';
  end if;
end;
$$;

-- ---------- 8) Aceitar / recusar um pedido, ou desfazer amizade ----------
create or replace function public.estudinho_responder_amizade(p_outro uuid, p_aceitar boolean)
returns void
language plpgsql security definer set search_path = public
as $$
declare par record;
begin
  if auth.uid() is null then raise exception 'É preciso ter sessão iniciada.'; end if;
  select * into par from estudinho_par(auth.uid(), p_outro);
  if p_aceitar then
    -- Só se aceita um pedido que a OUTRA pessoa fez.
    update estudinho_amizades set estado = 'aceita'
     where user_a = par.x and user_b = par.y and estado = 'pendente' and pedido_por = p_outro;
  else
    delete from estudinho_amizades
     where user_a = par.x and user_b = par.y and estado = 'pendente';
  end if;
end;
$$;

create or replace function public.estudinho_remover_amizade(p_outro uuid)
returns void
language plpgsql security definer set search_path = public
as $$
declare par record;
begin
  if auth.uid() is null then raise exception 'É preciso ter sessão iniciada.'; end if;
  select * into par from estudinho_par(auth.uid(), p_outro);
  delete from estudinho_amizades where user_a = par.x and user_b = par.y;
end;
$$;

-- ---------- 9) A minha lista: amigos + pedidos, com o estado de cada um ----------
-- tipo: 'amigo' | 'recebido' (pediram-me) | 'enviado' (pedi eu)
-- Só amigos aceites mostram o estado de estudo; pedidos mostram só nome e mascote.
create or replace function public.estudinho_meus_amigos()
returns table (
  user_id uuid, tipo text, nome text, mascote text,
  fase text, materia text, ate text, dia text, minutos_hoje int, atualizado_em timestamptz
)
language sql stable security definer set search_path = public
as $$
  with minhas as (
    select case when a.user_a = auth.uid() then a.user_b else a.user_a end as outro,
           case when a.estado = 'aceita' then 'amigo'
                when a.pedido_por = auth.uid() then 'enviado'
                else 'recebido' end as tipo
      from estudinho_amizades a
     where auth.uid() in (a.user_a, a.user_b)
  )
  select m.outro, m.tipo,
         coalesce(p.nome, 'Alguém'), coalesce(p.mascote, 'gatinho'),
         case when m.tipo = 'amigo' then s.fase end,
         case when m.tipo = 'amigo' then s.materia end,
         case when m.tipo = 'amigo' then s.ate end,
         case when m.tipo = 'amigo' then s.dia end,
         case when m.tipo = 'amigo' then s.minutos_hoje end,
         case when m.tipo = 'amigo' then s.atualizado_em end
    from minhas m
    left join estudinho_perfis p on p.user_id = m.outro
    left join estudinho_status s on s.user_id = m.outro;
$$;

-- ---------- 10) Quem pode chamar cada função ----------
revoke all on function public.estudinho_pedir_amizade(text)               from public, anon, authenticated;
revoke all on function public.estudinho_responder_amizade(uuid, boolean)  from public, anon, authenticated;
revoke all on function public.estudinho_remover_amizade(uuid)             from public, anon, authenticated;
revoke all on function public.estudinho_meus_amigos()                     from public, anon, authenticated;
revoke all on function public.estudinho_amizade_do_convite()              from public, anon, authenticated;

grant execute on function public.estudinho_pedir_amizade(text)              to authenticated;
grant execute on function public.estudinho_responder_amizade(uuid, boolean) to authenticated;
grant execute on function public.estudinho_remover_amizade(uuid)            to authenticated;
grant execute on function public.estudinho_meus_amigos()                    to authenticated;
