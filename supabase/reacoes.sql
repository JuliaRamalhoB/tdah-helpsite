-- =========================================================
-- reacoes.sql — Mural, parte 2: expressão do post e reações.
-- Cola isto no Supabase: SQL Editor → New query → Run.
-- Precisa do publicacoes.sql já corrido. Pode ser corrido de novo.
--
-- O que muda:
--  - Cada post guarda a EXPRESSÃO do mascote de quem escreveu (olhos +
--    boca) e, se a pessoa já respondeu "como foi o dia?", a nota de
--    produtividade (1 a 5) do quadro de Humor.
--  - Reações: os amigos reagem com o PRÓPRIO mascote, escolhendo olhos e
--    boca, e podem juntar uma resposta em texto. 1 reação por pessoa em
--    cada post (pode trocar ou apagar).
-- =========================================================

-- ---------- 1) Colunas novas nos posts ----------
alter table public.estudinho_publicacoes
  add column if not exists olhos text check (olhos ~ '^[a-z]{1,15}$'),
  add column if not exists boca  text check (boca  ~ '^[a-z]{1,15}$'),
  add column if not exists produtividade int check (produtividade between 1 and 5);

-- ---------- 2) Reações ----------
create table if not exists public.estudinho_reacoes (
  publicacao_id uuid not null references public.estudinho_publicacoes (id) on delete cascade,
  user_id       uuid not null references auth.users (id) on delete cascade,
  olhos         text not null check (olhos ~ '^[a-z]{1,15}$'),
  boca          text not null check (boca  ~ '^[a-z]{1,15}$'),
  texto         text check (char_length(texto) between 1 and 200),
  criado_em     timestamptz not null default now(),
  primary key (publicacao_id, user_id)
);
alter table public.estudinho_reacoes enable row level security;
revoke all on public.estudinho_reacoes from anon, authenticated;

-- Ajudante: "posso ver este post?" (é meu, ou de um amigo aceite)
create or replace function public.estudinho_vejo_post(p_id uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from estudinho_publicacoes pub
     where pub.id = p_id
       and (pub.user_id = auth.uid() or exists (
             select 1 from estudinho_amizades a
              where a.estado = 'aceita'
                and a.user_a = least(auth.uid(), pub.user_id)
                and a.user_b = greatest(auth.uid(), pub.user_id)))
  );
$$;

-- ---------- 3) Publicar (versão nova, com expressão e produtividade) ----------
drop function if exists public.estudinho_publicar(text, boolean, int, int, int, int);

create or replace function public.estudinho_publicar(
  p_texto text, p_olhos text, p_boca text, p_produtividade int,
  p_minutos int, p_blocos int, p_questoes int, p_acerto int
)
returns uuid
language plpgsql security definer set search_path = public
as $$
declare novo uuid;
begin
  if auth.uid() is null then raise exception 'É preciso ter sessão iniciada.'; end if;
  if (select count(*) from estudinho_publicacoes
       where user_id = auth.uid() and criado_em > now() - interval '24 hours') >= 10 then
    raise exception 'limite_diario';
  end if;
  insert into estudinho_publicacoes
    (user_id, texto, olhos, boca, produtividade, resumo_minutos, resumo_blocos, resumo_questoes, resumo_acerto)
  values
    (auth.uid(), btrim(p_texto), p_olhos, p_boca, p_produtividade, p_minutos, p_blocos, p_questoes, p_acerto)
  returning id into novo;
  return novo;
end;
$$;

-- ---------- 4) Reagir / tirar a reação ----------
create or replace function public.estudinho_reagir(p_publicacao uuid, p_olhos text, p_boca text, p_texto text)
returns void
language plpgsql security definer set search_path = public
as $$
declare autor uuid;
begin
  if auth.uid() is null then raise exception 'É preciso ter sessão iniciada.'; end if;
  select user_id into autor from estudinho_publicacoes where id = p_publicacao;
  if autor is null or not estudinho_vejo_post(p_publicacao) then raise exception 'sem_acesso'; end if;
  if autor = auth.uid() then raise exception 'proprio_post'; end if;
  insert into estudinho_reacoes (publicacao_id, user_id, olhos, boca, texto)
  values (p_publicacao, auth.uid(), p_olhos, p_boca, nullif(btrim(coalesce(p_texto, '')), ''))
  on conflict (publicacao_id, user_id) do update
    set olhos = excluded.olhos, boca = excluded.boca, texto = excluded.texto, criado_em = now();
end;
$$;

create or replace function public.estudinho_tirar_reacao(p_publicacao uuid)
returns void
language sql security definer set search_path = public
as $$
  delete from estudinho_reacoes where publicacao_id = p_publicacao and user_id = auth.uid();
$$;

-- ---------- 5) Ler o mural (versão nova: com expressão e reações) ----------
drop function if exists public.estudinho_feed(timestamptz, int);

create or replace function public.estudinho_feed(p_antes timestamptz default null, p_limite int default 30)
returns table (
  id uuid, user_id uuid, nome text, mascote text, minha boolean,
  texto text, olhos text, boca text, produtividade int,
  resumo_minutos int, resumo_blocos int, resumo_questoes int, resumo_acerto int,
  criado_em timestamptz, reacoes jsonb
)
language sql stable security definer set search_path = public
as $$
  select pub.id, pub.user_id,
         coalesce(p.nome, 'Alguém'), coalesce(p.mascote, 'gatinho'),
         pub.user_id = auth.uid(),
         pub.texto, pub.olhos, pub.boca, pub.produtividade,
         pub.resumo_minutos, pub.resumo_blocos, pub.resumo_questoes, pub.resumo_acerto,
         pub.criado_em,
         coalesce((
           select jsonb_agg(jsonb_build_object(
                    'nome', coalesce(rp.nome, 'Alguém'), 'mascote', coalesce(rp.mascote, 'gatinho'),
                    'olhos', r.olhos, 'boca', r.boca, 'texto', r.texto,
                    'minha', r.user_id = auth.uid(), 'criado_em', r.criado_em)
                  order by r.criado_em)
             from estudinho_reacoes r
             left join estudinho_perfis rp on rp.user_id = r.user_id
            where r.publicacao_id = pub.id
         ), '[]'::jsonb)
    from estudinho_publicacoes pub
    left join estudinho_perfis p on p.user_id = pub.user_id
   where auth.uid() is not null
     and (p_antes is null or pub.criado_em < p_antes)
     and (
       pub.user_id = auth.uid()
       or exists (
         select 1 from estudinho_amizades a
          where a.estado = 'aceita'
            and a.user_a = least(auth.uid(), pub.user_id)
            and a.user_b = greatest(auth.uid(), pub.user_id)
       )
     )
   order by pub.criado_em desc
   limit least(greatest(coalesce(p_limite, 30), 1), 50);
$$;

-- ---------- 6) Quem pode chamar ----------
revoke all on function public.estudinho_vejo_post(uuid) from public, anon, authenticated;
revoke all on function public.estudinho_publicar(text, text, text, int, int, int, int, int) from public, anon, authenticated;
revoke all on function public.estudinho_reagir(uuid, text, text, text) from public, anon, authenticated;
revoke all on function public.estudinho_tirar_reacao(uuid) from public, anon, authenticated;
revoke all on function public.estudinho_feed(timestamptz, int) from public, anon, authenticated;

grant execute on function public.estudinho_publicar(text, text, text, int, int, int, int, int) to authenticated;
grant execute on function public.estudinho_reagir(uuid, text, text, text) to authenticated;
grant execute on function public.estudinho_tirar_reacao(uuid) to authenticated;
grant execute on function public.estudinho_feed(timestamptz, int) to authenticated;
