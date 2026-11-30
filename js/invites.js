// =========================================================
// invites.js — convites: criar conta com código e "convidar amigos".
//
// A conta nova NÃO é criada aqui no navegador: este ficheiro só chama a
// função "estudinho-cadastro" que corre no servidor do Supabase (ver
// supabase/functions). É lá que o código de convite é verificado.
// =========================================================

import { getCliente } from './supabase.js';
import { esc, toast } from './ui.js';

// O link de convite é o endereço do site + ?convite=CODIGO.
export function linkDoConvite(codigo) {
  return `${location.origin}${location.pathname}?convite=${encodeURIComponent(codigo)}`;
}

// Código que veio no link (ou '' se não veio nenhum).
export function conviteDaURL() {
  const codigo = new URLSearchParams(location.search).get('convite') ?? '';
  return limparCodigo(codigo);
}

// Aceita "abcd-2345", "ABCD 2345"... e devolve "ABCD2345".
export function limparCodigo(texto) {
  return String(texto).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
}

// Tira o ?convite=... da barra de endereço (depois de usado), sem recarregar.
export function limparURL() {
  if (location.search) history.replaceState(null, '', location.pathname + location.hash);
}

const MENSAGENS = {
  dados_invalidos: 'Confere o email e o código de convite (8 letras/números).',
  convite_invalido: 'Esse código de convite não existe ou já foi usado muitas vezes. Pede um novo a quem te convidou.',
  senha_fraca: 'A senha precisa ter pelo menos 8 caracteres.',
  email_existe: 'Já existe uma conta com esse email. Experimenta "Entrar" ou "Esqueci a senha".',
  servidor: 'O servidor teve um problema. Tenta de novo daqui a pouco.',
  falhou: 'Não consegui criar a conta agora. Tenta de novo daqui a pouco.',
};

// Devolve { ok: true } ou { ok: false, mensagem }.
export async function criarContaComConvite({ codigo, email, senha }) {
  const sb = await getCliente();
  try {
    const { error } = await sb.functions.invoke('estudinho-cadastro', {
      body: { codigo, email, senha },
    });
    if (!error) return { ok: true };
    // Nem chegou à função (sem internet, ou a função ainda não foi
    // publicada no Supabase — aí o navegador bloqueia o pedido).
    if (error.name === 'FunctionsFetchError' || error.name === 'FunctionsRelayError') {
      return { ok: false, mensagem: 'Não consegui falar com o servidor de contas. Confere a internet; se continuar, avisa quem te convidou.' };
    }
    // Respostas 4xx/5xx: a mensagem certa vem no corpo da resposta.
    let codigoErro = 'falhou';
    try { codigoErro = (await error.context.json()).erro ?? 'falhou'; } catch { /* sem corpo */ }
    // A função ainda não foi publicada no Supabase.
    if (error.context?.status === 404) {
      return { ok: false, mensagem: 'Criar conta ainda não está ativo neste site. Avisa quem te convidou.' };
    }
    return { ok: false, mensagem: MENSAGENS[codigoErro] ?? MENSAGENS.falhou };
  } catch {
    return { ok: false, mensagem: 'Não consegui falar com o servidor. Estás com internet?' };
  }
}

// ---------- "Convidar amigos" (no diálogo do perfil) ----------
export async function montarCartaoConvite(el) {
  el.innerHTML = '<p class="suave" style="margin:0">Buscando o seu convite…</p>';
  try {
    const sb = await getCliente();
    const { data, error } = await sb.rpc('estudinho_meu_convite');
    if (error) throw error;
    const convite = Array.isArray(data) ? data[0] : data;
    if (!convite) throw new Error('sem convite');

    const link = linkDoConvite(convite.codigo);
    const restantes = Math.max(0, convite.max_usos - convite.usos);
    el.innerHTML = `
      <p style="margin:0 0 10px">Manda este link para quem você quer chamar. A pessoa cria a conta com o seu código.</p>
      <div class="convite-linha">
        <input readonly value="${esc(link)}" aria-label="Seu link de convite" data-link-convite>
        <button type="button" class="botao botao--secundario" data-copiar-convite>Copiar link</button>
      </div>
      <p class="suave convite-info">Código: <strong class="convite-codigo">${esc(convite.codigo)}</strong> ·
        ${restantes ? `ainda dá para convidar ${restantes} ${restantes === 1 ? 'pessoa' : 'pessoas'}` : 'convites esgotados'}</p>`;

    el.querySelector('[data-copiar-convite]').addEventListener('click', async () => {
      const campo = el.querySelector('[data-link-convite]');
      try {
        await navigator.clipboard.writeText(link);
      } catch {
        // Sem permissão para a área de transferência: seleciona para Ctrl+C.
        campo.select();
        document.execCommand?.('copy');
      }
      toast('Link copiado! É só colar numa mensagem 💌');
    });
  } catch (erro) {
    console.warn('convite:', erro);
    el.innerHTML = '<p class="suave" style="margin:0">Os convites ainda não estão ativos (falta configurar no Supabase).</p>';
  }
}
