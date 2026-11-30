-- =========================================================
-- publicacoes.sql — fase 3 do "estudar junto": o Mural.
-- Cola isto no Supabase: SQL Editor → New query → Run.
-- Precisa do convites.sql e do amigos.sql já corridos. Pode ser corrido de novo.
--
-- Mesma ideia de segurança da fase 2: a tabela está FECHADA ao site.
-- Publicar, apagar e ler o mural passa só por funções que verificam
-- quem pede: cada pessoa vê as próprias publicações e as dos amigos
-- aceites, e só apaga as suas.
-- =========================================================

create table if not exists public.estudinho_publicacoes (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users (id) on delete cascade,
  texto           text not null check (char_length(texto) between 1 and 280),
  produtivo       boolean,          -- true = foi produtivo, false = não foi, null = não disse
  -- Resumo do dia (opcional), calculado pelo site na hora de publicar.
  resumo_minutos  int check (resumo_minutos  between 0 and 1440),
  resumo_blocos   int check (resumo_blocos   between 0 and 100),
  resumo_questoes int check (resumo_questoes between 0 and 10000),
  resumo_acerto   int check (resumo_acerto   between 0 and 100),
  criado_em       timestamptz not null default now()
);

create index if not exists estudinho_publicacoes_por_data
  on public.estudinho_publicacoes (criado_em desc);

alter table public.estudinho_publicacoes enable row level security;
revoke all on public.estudinho_publicacoes from anon, authenticated;

-- ---------- Publicar ----------
-- Limite: 10 publicações por 24 h (contra spam; ninguém precisa de mais).
create or replace function public.estudinho_publicar(
  p_texto text, p_produtivo boolean,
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
    (user_id, texto, produtivo, resumo_minutos, resumo_blocos, resumo_questoes, resumo_acerto)
  values
    (auth.uid(), btrim(p_texto), p_produtivo, p_minutos, p_blocos, p_questoes, p_acerto)
  returning id into novo;
  return novo;
end;
$$;

-- ---------- Apagar (só as próprias) ----------
create or replace function public.estudinho_apagar_publicacao(p_id uuid)
returns void
language sql security definer set search_path = public
as $$
  delete from estudinho_publicacoes where id = p_id and user_id = auth.uid();
$$;

-- ---------- Ler o mural: as minhas + as dos amigos aceites ----------
-- p_antes: para "carregar mais" (publicações mais antigas que esta data).
create or replace function public.estudinho_feed(p_antes timestamptz default null, p_limite int default 30)
returns table (
  id uuid, user_id uuid, nome text, mascote text, minha boolean,
  texto text, produtivo boolean,
  resumo_minutos int, resumo_blocos int, resumo_questoes int, resumo_acerto int,
  criado_em timestamptz
)
language sql stable security definer set search_path = public
as $$
  select pub.id, pub.user_id,
         coalesce(p.nome, 'Alguém'), coalesce(p.mascote, 'gatinho'),
         pub.user_id = auth.uid(),
         pub.texto, pub.produtivo,
         pub.resumo_minutos, pub.resumo_blocos, pub.resumo_questoes, pub.resumo_acerto,
         pub.criado_em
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

-- ---------- Quem pode chamar ----------
revoke all on function public.estudinho_publicar(text, boolean, int, int, int, int) from public, anon, authenticated;
revoke all on function public.estudinho_apagar_publicacao(uuid)                   from public, anon, authenticated;
revoke all on function public.estudinho_feed(timestamptz, int)                    from public, anon, authenticated;

grant execute on function public.estudinho_publicar(text, boolean, int, int, int, int) to authenticated;
grant execute on function public.estudinho_apagar_publicacao(uuid)                   to authenticated;
grant execute on function public.estudinho_feed(timestamptz, int)                    to authenticated;
