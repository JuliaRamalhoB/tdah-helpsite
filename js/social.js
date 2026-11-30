// =========================================================
// social.js — os DADOS da parte "estudar junto" (sem ecrã):
//  - publicar o meu perfil público (nome + mascote) e o meu estado
//    ("estou a estudar Matemática até às 15:00", minutos de hoje);
//  - ler a lista de amigos e pedidos (só pelas funções seguras do
//    Supabase, ver supabase/amigos.sql);
//  - pedir, aceitar, recusar e desfazer amizades.
// =========================================================

import { getCliente, nuvemAtiva } from './supabase.js';
import { getEstado, getUsuarioId } from './storage.js';
import { aoTique } from './timer.js';
import { chaveBloco } from './schedule.js';
import { segundosParaHora, toMinutes, dateKey } from './time.js';

// Quanto tempo sem notícias até alguém contar como offline.
// O site manda o estado ~1x por minuto; 3 min dá folga para abas em
// segundo plano (o Chrome abranda-as).
const OFFLINE_DEPOIS_MS = 3 * 60 * 1000;
const ENVIAR_A_CADA_MS = 60 * 1000;

// ---------- Minutos estudados hoje ----------
// Conta só blocos de ESTUDO marcados como feitos (o planeado não conta).
export function minutosEstudados(dia, blocos) {
  const feitos = getEstado().progresso[dia]?.feitos ?? {};
  const total = blocos
    .filter((b) => b.tipo === 'estudo' && feitos[chaveBloco(b)])
    .reduce((soma, b) => soma + Math.max(0, toMinutes(b.fim) - toMinutes(b.inicio)), 0);
  return Math.min(total, 1440);
}

// 85 → "1h25"; 40 → "40 min"; 0 → "0 min"
export function formatMinutos(min) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`;
}

// ---------- Publicar o meu perfil público ----------
export async function publicarPerfil(perfil = getEstado().perfil) {
  if (!nuvemAtiva || !perfil || !getUsuarioId()) return;
  try {
    const sb = await getCliente();
    const { error } = await sb.from('estudinho_perfis').upsert({
      user_id: getUsuarioId(),
      nome: String(perfil.nome || 'Alguém').slice(0, 30),
      mascote: perfil.mascote || 'gatinho',
      atualizado_em: new Date().toISOString(),
    });
    if (error) throw error;
  } catch (erro) {
    console.warn('perfil público:', erro?.message ?? erro);
  }
}

// ---------- Publicar o meu estado (enquanto o site está aberto) ----------
let pararTique = null;
let ultimaChave = '';
let ultimoEnvio = 0;
let pausadoAte = 0; // se a tabela ainda não existir, não insistir a cada segundo

function retrato(r) {
  const { config } = getEstado();
  // No modo sem social, nada de mim aparece aos amigos.
  const compartilhar = config.compartilharEstudo !== false && !config.semSocial;
  if (!compartilhar) {
    return { fase: 'oculto', materia: null, ate: null, dia: r.dia, minutos_hoje: 0 };
  }
  const estudoOuPausa = r.fase === 'estudo' || r.fase === 'pausa';
  return {
    fase: r.fase,
    materia: r.fase === 'estudo' ? String(r.atual.materia || '').slice(0, 40) || null : null,
    ate: estudoOuPausa ? segundosParaHora(r.alvoS) : null,
    dia: r.dia,
    minutos_hoje: minutosEstudados(r.dia, r.blocos),
  };
}

async function enviar(dados) {
  try {
    const sb = await getCliente();
    const { error } = await sb.from('estudinho_status').upsert({
      user_id: getUsuarioId(),
      ...dados,
      atualizado_em: new Date().toISOString(),
    });
    if (error) throw error;
  } catch (erro) {
    console.warn('estado de estudo:', erro?.message ?? erro);
    pausadoAte = Date.now() + 10 * 60 * 1000; // tenta de novo daqui a 10 min
  }
}

export function ligarStatus() {
  if (!nuvemAtiva) return;
  pararStatus();
  pararTique = aoTique((r) => {
    if (!getUsuarioId() || Date.now() < pausadoAte) return;
    const dados = retrato(r);
    const chave = JSON.stringify(dados);
    // Envia logo que algo muda (ex.: começou um bloco) ou, sem mudanças,
    // 1x por minuto (é isso que diz aos amigos "continuo aqui").
    if (chave !== ultimaChave || Date.now() - ultimoEnvio >= ENVIAR_A_CADA_MS) {
      ultimaChave = chave;
      ultimoEnvio = Date.now();
      enviar(dados);
    }
  });
}

export function pararStatus() {
  pararTique?.();
  pararTique = null;
  ultimaChave = '';
  ultimoEnvio = 0;
}

// ---------- Ler amigos ----------
// Devolve { amigos, recebidos, enviados } ou lança erro.
// Cada amigo ganha "situacao": 'estudando' | 'pausa' | 'online' | 'offline'.
export async function carregarAmigos() {
  const sb = await getCliente();
  const { data, error } = await sb.rpc('estudinho_meus_amigos');
  if (error) throw error;
  const hoje = dateKey();
  const agora = Date.now();
  const lista = (data ?? []).map((p) => {
    const recente = p.atualizado_em && agora - new Date(p.atualizado_em).getTime() < OFFLINE_DEPOIS_MS;
    let situacao = 'offline';
    if (recente && p.fase === 'estudo') situacao = 'estudando';
    else if (recente && p.fase === 'pausa') situacao = 'pausa';
    else if (recente && p.fase !== 'oculto') situacao = 'online';
    return {
      id: p.user_id,
      tipo: p.tipo,
      nome: p.nome,
      mascote: p.mascote,
      situacao,
      materia: p.materia,
      ate: p.ate,
      oculto: p.fase === 'oculto',
      // Minutos só contam se forem de HOJE (senão são de ontem).
      minutosHoje: p.dia === hoje ? p.minutos_hoje ?? 0 : 0,
    };
  });
  const ordem = { estudando: 0, pausa: 1, online: 2, offline: 3 };
  const amigos = lista.filter((p) => p.tipo === 'amigo')
    .sort((a, b) => ordem[a.situacao] - ordem[b.situacao] || a.nome.localeCompare(b.nome, 'pt'));
  return {
    amigos,
    recebidos: lista.filter((p) => p.tipo === 'recebido'),
    enviados: lista.filter((p) => p.tipo === 'enviado'),
  };
}

// Só o número de amigos a estudar agora (para a linha da tela Hoje).
export async function contarEstudandoAgora() {
  const { amigos } = await carregarAmigos();
  return amigos.filter((a) => a.situacao === 'estudando').length;
}

// ---------- Pedidos de amizade ----------
const RESPOSTAS_PEDIDO = {
  pedido_enviado: { ok: true, texto: 'Pedido enviado! Aparece aqui quando a pessoa aceitar.' },
  agora_amigos: { ok: true, texto: 'Agora são amigos! 🎉' },
  ja_amigos: { ok: false, texto: 'Vocês já são amigos 💛' },
  ja_pedido: { ok: false, texto: 'Já pediste. Falta a pessoa aceitar.' },
  codigo_invalido: { ok: false, texto: 'Não encontrei ninguém com esse código. Confere as letras.' },
  proprio: { ok: false, texto: 'Esse é o teu próprio código 😄' },
};

export async function pedirAmizade(codigo) {
  const sb = await getCliente();
  const { data, error } = await sb.rpc('estudinho_pedir_amizade', { p_codigo: codigo });
  if (error) throw error;
  return RESPOSTAS_PEDIDO[data] ?? { ok: false, texto: 'Não deu certo agora.' };
}

export async function responderPedido(outroId, aceitar) {
  const sb = await getCliente();
  const { error } = await sb.rpc('estudinho_responder_amizade', { p_outro: outroId, p_aceitar: aceitar });
  if (error) throw error;
}

export async function removerAmigo(outroId) {
  const sb = await getCliente();
  const { error } = await sb.rpc('estudinho_remover_amizade', { p_outro: outroId });
  if (error) throw error;
}
