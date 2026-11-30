// =========================================================
// feed.js — os DADOS do Mural (sem ecrã):
//  - as regras das 2 aberturas por dia (quando o mural pode ser visto);
//  - publicar, ler e apagar publicações (funções seguras do Supabase,
//    ver supabase/publicacoes.sql).
//
// As 2 aberturas do dia:
//  1) "metade": depois de concluir METADE dos blocos de estudo de hoje
//     (num dia sem blocos de estudo, fica livre desde cedo);
//  2) "noite":  a partir da hora do "como foi o dia?" (Perfil → Preferências).
// Cada abertura, quando usada, deixa o mural aberto durante 10 minutos.
// Publicar é SEMPRE possível: só ver o mural é que é limitado.
// =========================================================

import { locale } from './i18n.js';
import { getCliente } from './supabase.js';
import { getEstado, atualizar } from './storage.js';
import { blocosDoDia, chaveBloco } from './schedule.js';
import { totaisDoDia, percentual } from './counter.js';
import { minutosEstudados } from './social.js';
import { dateKey, toMinutes } from './time.js';

export const DURACAO_ABERTURA_MS = 10 * 60 * 1000;

// ---------- Regras de acesso (função "pura": só depende do que recebe) ----------
// Recebe:  estudos = blocos de estudo de hoje, feitos = { chave: true },
//          usadas = { metade?: ms, noite?: ms }, horaFechar = '21:00', agora = Date
// Devolve: { aberturas: [...], ativa: { id, ateMs } | null }
export function calcularAcesso({ estudos, feitos, usadas, horaFechar, agora }) {
  const agoraMs = agora.getTime();
  const nFeitos = estudos.filter((b) => feitos[chaveBloco(b)]).length;
  const precisa = Math.ceil(estudos.length / 2);
  const minutosAgora = agora.getHours() * 60 + agora.getMinutes();

  const aberturas = [
    {
      id: 'metade',
      titulo: 'Metade do dia',
      liberada: nFeitos >= precisa, // 0 blocos → precisa 0 → liberada
      dica: estudos.length
        ? `Concluir metade dos blocos de hoje (${Math.min(nFeitos, precisa)} de ${precisa})`
        : 'Hoje não tem blocos de estudo: já está liberada',
    },
    {
      id: 'noite',
      titulo: 'Fim do dia',
      liberada: minutosAgora >= toMinutes(horaFechar || '21:00'),
      dica: `A partir das ${horaFechar || '21:00'}`,
    },
  ].map((a) => {
    const inicio = usadas?.[a.id] ?? null;
    const ateMs = inicio ? inicio + DURACAO_ABERTURA_MS : null;
    return { ...a, usada: Boolean(inicio), ateMs, ativa: Boolean(ateMs && agoraMs < ateMs) };
  });

  const ativa = aberturas.find((a) => a.ativa);
  return { aberturas, ativa: ativa ? { id: ativa.id, ateMs: ativa.ateMs } : null };
}

// MODO DE TESTE (só no computador, em localhost): abrir o site com
// ?mural-livre deixa o mural sempre aberto, sem gastar aberturas.
// Lido logo ao carregar, antes de o site limpar a barra de endereço.
// Fica ligado até fechar a aba. No site publicado não tem efeito.
const MURAL_LIVRE = typeof location !== 'undefined'
  && (location.hostname === 'localhost' || location.hostname === '127.0.0.1')
  && (new URLSearchParams(location.search).has('mural-livre') || sessionStorage.getItem('estudinho:mural-livre') === '1');
if (MURAL_LIVRE) sessionStorage.setItem('estudinho:mural-livre', '1');

// O mesmo, a partir do estado guardado (para as telas usarem).
export function acessoDeHoje(agora = new Date()) {
  if (MURAL_LIVRE) {
    const ateMs = agora.getTime() + DURACAO_ABERTURA_MS;
    return {
      aberturas: [{ id: 'teste', titulo: 'Modo de teste', liberada: true, usada: true, ativa: true, ateMs, dica: '' }],
      ativa: { id: 'teste', ateMs },
    };
  }
  const { cronograma, progresso, mural, config } = getEstado();
  const dia = dateKey(agora);
  return calcularAcesso({
    estudos: blocosDoDia(cronograma, agora).filter((b) => b.tipo === 'estudo'),
    feitos: progresso[dia]?.feitos ?? {},
    usadas: mural?.[dia] ?? {},
    horaFechar: config.horaFechar,
    agora,
  });
}

// Gasta uma abertura (fica guardada na conta, para valer em todos os
// computadores). Também apaga registos com mais de 7 dias.
export function usarAbertura(id, agora = new Date()) {
  const dia = dateKey(agora);
  atualizar((estado) => {
    estado.mural ??= {};
    estado.mural[dia] ??= {};
    estado.mural[dia][id] ??= agora.getTime();
    const limite = new Date(agora);
    limite.setDate(limite.getDate() - 7);
    for (const d of Object.keys(estado.mural)) {
      if (d < dateKey(limite)) delete estado.mural[d];
    }
  });
}

// ---------- Resumo do dia (para juntar à publicação) ----------
export function resumoDeHoje(agora = new Date()) {
  const { cronograma, progresso } = getEstado();
  const dia = dateKey(agora);
  const blocos = blocosDoDia(cronograma, agora);
  const feitos = progresso[dia]?.feitos ?? {};
  const t = totaisDoDia(dia);
  return {
    minutos: minutosEstudados(dia, blocos),
    blocos: blocos.filter((b) => b.tipo === 'estudo' && feitos[chaveBloco(b)]).length,
    questoes: t.acertos + t.erros,
    acerto: percentual(t.acertos, t.erros),
  };
}

// ---------- Supabase ----------
// Nota de produtividade (1 a 5) que a pessoa deu hoje no quadro de Humor,
// ou null se ainda não respondeu "como foi o dia?".
export function produtividadeDeHoje(agora = new Date()) {
  return getEstado().humor?.[dateKey(agora)]?.produtividade ?? null;
}

// olhos/boca = a expressão do mascote de quem publica.
export async function publicar({ texto, olhos, boca, produtividade, resumo }) {
  const sb = await getCliente();
  const { error } = await sb.rpc('estudinho_publicar', {
    p_texto: texto,
    p_olhos: olhos,
    p_boca: boca,
    p_produtividade: produtividade,
    p_minutos: resumo ? resumo.minutos : null,
    p_blocos: resumo ? resumo.blocos : null,
    p_questoes: resumo ? resumo.questoes : null,
    p_acerto: resumo ? resumo.acerto : null,
  });
  if (error) {
    if (String(error.message).includes('limite_diario')) throw new Error('limite_diario');
    throw error;
  }
}

export async function carregarMural(antes = null) {
  const sb = await getCliente();
  const { data, error } = await sb.rpc('estudinho_feed', { p_antes: antes, p_limite: 30 });
  if (error) throw error;
  return data ?? [];
}

// Reagir ao post de um amigo: o MEU mascote com olhos + boca, e uma
// resposta em texto opcional. Reagir de novo troca a reação anterior.
export async function reagir(publicacaoId, { olhos, boca, texto }) {
  const sb = await getCliente();
  const { error } = await sb.rpc('estudinho_reagir', {
    p_publicacao: publicacaoId, p_olhos: olhos, p_boca: boca, p_texto: texto || null,
  });
  if (error) throw error;
}

export async function tirarReacao(publicacaoId) {
  const sb = await getCliente();
  const { error } = await sb.rpc('estudinho_tirar_reacao', { p_publicacao: publicacaoId });
  if (error) throw error;
}

export async function apagarPublicacao(id) {
  const sb = await getCliente();
  const { error } = await sb.rpc('estudinho_apagar_publicacao', { p_id: id });
  if (error) throw error;
}

// "agora", "há 5 min", "há 3 h", "ontem", "12/11"
export function haQuanto(iso, agora = new Date()) {
  const quando = new Date(iso);
  const min = Math.floor((agora - quando) / 60000);
  if (min < 1) return 'agora';
  if (min < 60) return `há ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24 && quando.getDate() === agora.getDate()) return `há ${h} h`;
  const ontem = new Date(agora);
  ontem.setDate(ontem.getDate() - 1);
  if (dateKey(quando) === dateKey(ontem)) return 'ontem';
  return quando.toLocaleDateString(locale(), { day: '2-digit', month: '2-digit' });
}
