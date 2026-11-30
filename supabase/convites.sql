-- =========================================================
-- convites.sql — contas criadas por CONVITE (fase 1 do "estudar junto").
-- Cola isto no Supabase: SQL Editor → New query → Run.
-- Pode ser corrido de novo sem estragar nada.
--
-- Como funciona:
--  - A criação de contas do Supabase continua DESLIGADA (por causa do site
--    das aulas, que usa o mesmo projeto).
--  - Cada pessoa com conta tem UM código de convite (8 letras/números).
--  - Quem recebe o link com o código cria a conta pela função
--    "estudinho-cadastro" (pasta supabase/functions). Essa função corre no
--    servidor do Supabase com a chave secreta e é a ÚNICA que cria contas.
--  - Cada código serve para no máximo 20 contas (dá para mudar à mão).
-- =========================================================

-- ---------- 1) Códigos de convite: um por pessoa ----------
create table if not exists public.estudinho_convites (
  codigo    text primary key check (codigo ~ '^[A-Z0-9]{8}$'),
  dono      uuid not null unique references auth.users (id) on delete cascade,
  usos      int  not null default 0,
  max_usos  int  not null default 20,
  ativo     boolean not null default true,
  criado_em timestamptz not null default now()
);

alter table public.estudinho_convites enable row level security;
-- Ninguém mexe direto na tabela pelo site. Ler o próprio código e criar
-- um novo só acontece pela função estudinho_meu_convite() (abaixo).
revoke all on public.estudinho_convites from anon, authenticated;

-- ---------- 2) Quem convidou quem ----------
-- Fica guardado para a fase 2 (grupos): quem entra pelo teu convite
-- poderá ficar logo no teu grupo.
create table if not exists public.estudinho_cadastros (
  user_id       uuid primary key references auth.users (id) on delete cascade,
  convidado_por uuid references auth.users (id) on delete set null,
  codigo        text,
  criado_em     timestamptz not null default now()
);

alter table public.estudinho_cadastros enable row level security;
revoke all on public.estudinho_cadastros from anon, authenticated;

-- ---------- 3) "Qual é o meu convite?" (cria um se ainda não tiver) ----------
-- security definer = corre com permissões do dono da função, por isso
-- consegue escrever na tabela mesmo com o revoke acima. Só devolve o
-- código de QUEM CHAMOU (auth.uid()), nunca o de outra pessoa.
create or replace function public.estudinho_meu_convite()
returns table (codigo text, usos int, max_usos int)
language plpgsql
security definer
set search_path = public
as $$
declare
  -- Sem 0/O, 1/I/L: letras fáceis de ler e de ditar.
  alfabeto constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  bytes bytea;
  novo  text;
  i     int;
begin
  if auth.uid() is null then
    raise exception 'É preciso ter sessão iniciada.';
  end if;

  if not exists (select 1 from estudinho_convites c where c.dono = auth.uid()) then
    loop
      -- gen_random_uuid() usa aleatoriedade "forte" (difícil de adivinhar).
      -- Uso 8 bytes dele (evito os bytes 6 e 8, que têm bits fixos).
      bytes := uuid_send(gen_random_uuid());
      novo := '';
      for i in 0..7 loop
        novo := novo || substr(alfabeto, 1 + get_byte(bytes, case when i < 6 then i else i + 4 end) % length(alfabeto), 1);
      end loop;
      begin
        insert into estudinho_convites (codigo, dono) values (novo, auth.uid());
        exit;
      exception when unique_violation then
        -- Código repetido (raríssimo) → tenta outro. Ou outra aba acabou de
        -- criar o convite desta pessoa → já está, sai do ciclo.
        if exists (select 1 from estudinho_convites c where c.dono = auth.uid()) then
          exit;
        end if;
      end;
    end loop;
  end if;

  return query
    select c.codigo, c.usos, c.max_usos from estudinho_convites c where c.dono = auth.uid();
end;
$$;

-- ---------- 4) Usar / devolver um convite (SÓ a função do servidor) ----------
-- Gasta 1 uso de forma atómica (duas pessoas ao mesmo tempo não passam
-- do limite). Devolve o dono do convite, ou NULL se o código não serve.
create or replace function public.estudinho_usar_convite(p_codigo text)
returns uuid
language sql
security definer
set search_path = public
as $$
  update estudinho_convites
     set usos = usos + 1
   where codigo = upper(p_codigo) and ativo and usos < max_usos
  returning dono;
$$;

-- Se a conta não chegou a ser criada (ex.: email já existe), devolve o uso.
create or replace function public.estudinho_devolver_convite(p_codigo text)
returns void
language sql
security definer
set search_path = public
as $$
  update estudinho_convites set usos = greatest(usos - 1, 0) where codigo = upper(p_codigo);
$$;

-- ---------- 5) Quem pode chamar cada função ----------
-- O Supabase dá permissão a toda a gente nas funções novas; tiro e dou só
-- a quem precisa.
revoke all on function public.estudinho_meu_convite()            from public, anon, authenticated;
revoke all on function public.estudinho_usar_convite(text)       from public, anon, authenticated;
revoke all on function public.estudinho_devolver_convite(text)   from public, anon, authenticated;

grant execute on function public.estudinho_meu_convite()          to authenticated;
grant execute on function public.estudinho_usar_convite(text)     to service_role;
grant execute on function public.estudinho_devolver_convite(text) to service_role;
