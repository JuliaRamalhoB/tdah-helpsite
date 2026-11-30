// =========================================================
// estudinho-cadastro — cria uma conta NOVA, mas só com código de convite.
//
// Corre NO SERVIDOR do Supabase (Edge Function), nunca no navegador.
// Porquê aqui? Criar contas com a criação pública desligada exige a chave
// secreta "service_role". Essa chave nunca pode ir para o site (quem a
// tiver manda em tudo). Dentro da Edge Function, o próprio Supabase
// fornece-a em Deno.env, e ela nunca sai do servidor.
//
// Pedido (POST, JSON): { "codigo": "ABCD2345", "email": "...", "senha": "..." }
// Respostas:
//   200 { ok: true }
//   400 { erro: "dados_invalidos" | "convite_invalido" | "senha_fraca" | "falhou" }
//   409 { erro: "email_existe" }
//   500 { erro: "servidor" }
//
// Publicar: ver README → "Contas por convite".
// =========================================================

import { createClient } from 'npm:@supabase/supabase-js@2';

// CORS: deixa o site (outro endereço, github.io) chamar esta função.
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function responder(status: number, corpo: Record<string, unknown>) {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  });
}

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return responder(405, { erro: 'metodo' });

  let corpo: Record<string, unknown>;
  try {
    corpo = await req.json();
  } catch {
    return responder(400, { erro: 'dados_invalidos' });
  }

  // Limpo tudo o que vem do navegador: nunca confiar no que chega.
  const email = String(corpo.email ?? '').trim().toLowerCase();
  const senha = String(corpo.senha ?? '');
  const codigo = String(corpo.codigo ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');

  if (!EMAIL_VALIDO.test(email) || email.length > 254 || codigo.length !== 8) {
    return responder(400, { erro: 'dados_invalidos' });
  }
  if (senha.length < 8 || senha.length > 72) {
    return responder(400, { erro: 'senha_fraca' });
  }

  const admin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  // 1) Gasta um uso do convite ANTES de criar a conta. Assim, se 2 pessoas
  //    usarem o último lugar ao mesmo tempo, só uma passa.
  const { data: dono, error: erroConvite } = await admin.rpc('estudinho_usar_convite', { p_codigo: codigo });
  if (erroConvite) {
    console.error('usar_convite', erroConvite);
    return responder(500, { erro: 'servidor' });
  }
  if (!dono) return responder(400, { erro: 'convite_invalido' });

  // 2) Cria a conta já confirmada (o email grátis do Supabase quase não
  //    envia mensagens, por isso não peço confirmação por email).
  const { data: criado, error: erroConta } = await admin.auth.admin.createUser({
    email,
    password: senha,
    email_confirm: true,
    user_metadata: { origem: 'estudinho' },
  });

  if (erroConta || !criado?.user) {
    // Não criou: devolve o uso do convite.
    await admin.rpc('estudinho_devolver_convite', { p_codigo: codigo });
    const msg = String(erroConta?.message ?? '').toLowerCase();
    if (msg.includes('already') || msg.includes('registered') || msg.includes('exists')) {
      return responder(409, { erro: 'email_existe' });
    }
    if (msg.includes('password')) return responder(400, { erro: 'senha_fraca' });
    console.error('createUser', erroConta);
    return responder(400, { erro: 'falhou' });
  }

  // 3) Anota quem convidou quem (para os grupos da fase 2).
  const { error: erroRegisto } = await admin.from('estudinho_cadastros').insert({
    user_id: criado.user.id,
    convidado_por: dono,
    codigo,
  });
  // Se só isto falhar, a conta já existe e funciona; não vale a pena falhar tudo.
  if (erroRegisto) console.error('cadastros', erroRegisto);

  return responder(200, { ok: true });
});
