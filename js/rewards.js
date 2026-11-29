// =========================================================
// rewards.js — estrelas, stickers e sequência de dias.
//
// Decisão importante: NADA disto é guardado. É sempre CALCULADO a partir
// do que já existe (blocos marcados, questões, humor). Vantagens:
//  - não há como ficar "dessincronizado" entre computadores;
//  - se desmarcar um bloco por engano, a conta corrige-se sozinha.
// =========================================================

import { getEstado } from './storage.js';
import { dateKey } from './time.js';
import { datasDaSemana, totaisDoDia } from './counter.js';
import { totalCumpridos } from './goals.js';

// ---------- Contas básicas ----------
function blocosFeitosNoDia(estado, dia) {
  return Object.keys(estado.progresso?.[dia]?.feitos ?? {}).length;
}

export function totalEstrelas(estado = getEstado()) {
  return Object.keys(estado.progresso ?? {}).reduce((s, dia) => s + blocosFeitosNoDia(estado, dia), 0);
}

function totalDiasFechados(estado) {
  return Object.keys(estado.humor ?? {}).length;
}

function totalQuestoes(estado) {
  let n = 0;
  for (const dia of Object.values(estado.questoes ?? {})) {
    for (const c of Object.values(dia)) n += c.acertos + c.erros;
  }
  return n;
}

// Um dia "conta" para a sequência se a pessoa fez QUALQUER coisa:
// marcou um bloco, registou questões ou pintou o pixel.
function diaAtivo(estado, dia) {
  return blocosFeitosNoDia(estado, dia) > 0
    || Boolean(estado.humor?.[dia])
    || Object.keys(estado.questoes?.[dia] ?? {}).length > 0
    || (estado.objetivos?.[dia] ?? []).some((o) => (o.valor ?? 0) > 0);
}

function segundaDe(d) {
  const s = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  s.setDate(s.getDate() - ((s.getDay() + 6) % 7));
  return dateKey(s);
}

// ---------- Sequência gentil ----------
// Conta dias seguidos com atividade, andando para trás a partir de hoje.
// Regras gentis:
//  - hoje ainda sem atividade NÃO quebra nada (o dia ainda não acabou);
//  - cada semana (seg–dom) tem 1 "dia de descanso" grátis: um dia sem
//    atividade é perdoado. Só um segundo dia parado na mesma semana para
//    a sequência.
export function calcularSequencia(estado = getEstado(), hoje = new Date()) {
  const d = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  if (!diaAtivo(estado, dateKey(d))) d.setDate(d.getDate() - 1);

  const descansosUsados = new Set(); // semanas onde o descanso já foi usado
  let dias = 0;
  for (let i = 0; i < 3650; i++) {
    const chave = dateKey(d);
    if (diaAtivo(estado, chave)) {
      dias++;
    } else {
      const semana = segundaDe(d);
      if (descansosUsados.has(semana)) break;
      descansosUsados.add(semana);
    }
    d.setDate(d.getDate() - 1);
  }
  return {
    dias,
    descansoUsadoEstaSemana: descansosUsados.has(segundaDe(hoje)),
  };
}

// ---------- Resumo da semana ----------
export function resumoDaSemana(estado = getEstado()) {
  const dias = datasDaSemana(0).map(dateKey);
  let blocos = 0;
  let questoes = 0;
  let pixels = 0;
  let ativos = 0;
  for (const dia of dias) {
    blocos += blocosFeitosNoDia(estado, dia);
    const t = totaisDoDia(dia);
    questoes += t.acertos + t.erros;
    if (estado.humor?.[dia]) pixels++;
    if (diaAtivo(estado, dia)) ativos++;
  }
  return { blocos, questoes, pixels, ativos };
}

// ---------- Stickers ----------
// tipo: o que é contado; meta: quanto é preciso para ganhar.
export const STICKERS = [
  { id: 'bloco-1', nome: 'Primeiro passo', tipo: 'blocos', meta: 1, desenho: 'estrela' },
  { id: 'bloco-10', nome: 'Dez blocos', tipo: 'blocos', meta: 10, desenho: 'coracao' },
  { id: 'bloco-25', nome: 'Florzinha', tipo: 'blocos', meta: 25, desenho: 'flor' },
  { id: 'bloco-50', nome: 'Arco-íris', tipo: 'blocos', meta: 50, desenho: 'arco' },
  { id: 'bloco-100', nome: 'Coroa de estudos', tipo: 'blocos', meta: 100, desenho: 'coroa' },
  { id: 'dia-1', nome: 'Primeiro pixel', tipo: 'dias', meta: 1, desenho: 'lua' },
  { id: 'dia-7', nome: 'Semana de pixels', tipo: 'dias', meta: 7, desenho: 'nuvem' },
  { id: 'dia-30', nome: 'Mês colorido', tipo: 'dias', meta: 30, desenho: 'planeta' },
  { id: 'seq-3', nome: '3 dias seguidos', tipo: 'sequencia', meta: 3, desenho: 'broto' },
  { id: 'seq-7', nome: '7 dias seguidos', tipo: 'sequencia', meta: 7, desenho: 'foguete' },
  { id: 'seq-14', nome: '14 dias seguidos', tipo: 'sequencia', meta: 14, desenho: 'cogumelo' },
  { id: 'q-50', nome: '50 questões', tipo: 'questoes', meta: 50, desenho: 'lapis' },
  { id: 'q-200', nome: '200 questões', tipo: 'questoes', meta: 200, desenho: 'livro' },
  { id: 'obj-1', nome: 'Na mosca!', tipo: 'objetivos', meta: 1, desenho: 'alvo' },
  { id: 'obj-10', nome: 'Dez metas', tipo: 'objetivos', meta: 10, desenho: 'medalha' },
];

const ROTULO_TIPO = {
  blocos: (m) => `Concluir ${m} ${m === 1 ? 'bloco' : 'blocos'}`,
  dias: (m) => `Fechar ${m} ${m === 1 ? 'dia' : 'dias'} com pixel`,
  sequencia: (m) => `${m} dias seguidos`,
  questoes: (m) => `Fazer ${m} questões`,
  objetivos: (m) => `Cumprir ${m} ${m === 1 ? 'objetivo' : 'objetivos'}`,
};

export function progressoStickers(estado = getEstado()) {
  const valores = {
    blocos: totalEstrelas(estado),
    dias: totalDiasFechados(estado),
    sequencia: calcularSequencia(estado).dias,
    questoes: totalQuestoes(estado),
    objetivos: totalCumpridos(estado),
  };
  return STICKERS.map((s) => ({
    ...s,
    atual: Math.min(valores[s.tipo], s.meta),
    ganho: valores[s.tipo] >= s.meta,
    como: ROTULO_TIPO[s.tipo](s.meta),
  }));
}

export function idsGanhos(estado = getEstado()) {
  return new Set(progressoStickers(estado).filter((s) => s.ganho).map((s) => s.id));
}

// ---------- Desenhos dos stickers (SVG 64×64) ----------
// Contorno branco grosso = efeito "autocolante recortado".
const T = '#3a2c40';
const DESENHOS = {
  estrela: `<path d="M32 8l7 15 16 2-12 11 3 16-14-8-14 8 3-16L9 25l16-2z" fill="#ffd966"/>`,
  coracao: `<path d="M32 54C14 41 8 31 12 21c3-8 14-10 20-2 6-8 17-6 20 2 4 10-2 20-20 33z" fill="#ff9db8"/>`,
  flor: `<g fill="#ffb3c8"><circle cx="32" cy="17" r="10"/><circle cx="46" cy="29" r="10"/><circle cx="40" cy="45" r="10"/><circle cx="24" cy="45" r="10"/><circle cx="18" cy="29" r="10"/></g><circle cx="32" cy="33" r="8" fill="#ffd966"/>`,
  arco: `<g fill="none" stroke-width="7" stroke-linecap="round"><path d="M10 46a22 22 0 0 1 44 0" stroke="#ff9db8"/><path d="M18 46a14 14 0 0 1 28 0" stroke="#ffd966"/><path d="M26 46a6 6 0 0 1 12 0" stroke="#9fe2c6"/></g>`,
  coroa: `<path d="M10 46l4-26 10 12 8-16 8 16 10-12 4 26z" fill="#ffd966"/><circle cx="32" cy="38" r="4" fill="#ff9db8"/>`,
  lua: `<path d="M40 10a22 22 0 1 0 14 34A18 18 0 0 1 40 10z" fill="#cdb9ff"/><circle cx="48" cy="16" r="2.5" fill="#ffd966"/>`,
  nuvem: `<path d="M18 46a10 10 0 0 1 0-20 13 13 0 0 1 25-4 11 11 0 0 1 4 24z" fill="#a9d6ff"/>`,
  planeta: `<circle cx="32" cy="32" r="15" fill="#ffc6a0"/><ellipse cx="32" cy="34" rx="26" ry="7" fill="none" stroke="#cdb9ff" stroke-width="4" transform="rotate(-15 32 34)"/>`,
  broto: `<path d="M32 54V30" stroke="#5f9e6e" stroke-width="5" stroke-linecap="round"/><path d="M32 32c-14 0-18-10-16-18 10 0 16 6 16 18zM32 28c2-12 10-16 18-14 0 10-8 14-18 14z" fill="#9fe2c6"/>`,
  foguete: `<path d="M32 8c10 8 12 22 8 34H24c-4-12-2-26 8-34z" fill="#e1f0ff"/><circle cx="32" cy="26" r="5" fill="#a9d6ff"/><path d="M24 42l-8 8 10-2zM40 42l8 8-10-2z" fill="#ff9db8"/><path d="M28 46h8l-4 10z" fill="#ffd966"/>`,
  cogumelo: `<path d="M10 34c0-14 10-22 22-22s22 8 22 22z" fill="#ff9db8"/><rect x="22" y="32" width="20" height="20" rx="8" fill="#fff6e8"/><circle cx="24" cy="22" r="4" fill="#fff"/><circle cx="40" cy="24" r="3" fill="#fff"/>`,
  lapis: `<path d="M14 50l4-12 26-26 8 8-26 26z" fill="#ffd966"/><path d="M14 50l4-12 8 8z" fill="#ffe4c4"/><path d="M44 12l8 8 4-4-8-8z" fill="#ff9db8"/>`,
  alvo: `<circle cx="32" cy="32" r="22" fill="#ff9db8"/><circle cx="32" cy="32" r="14" fill="#fff"/><circle cx="32" cy="32" r="6" fill="#ff9db8"/><path d="M32 32L52 12M46 10l6 2 2 6" fill="none" stroke-width="3" stroke-linecap="round"/>`,
  medalha: `<path d="M22 8l10 18 10-18z" fill="#a9d6ff"/><circle cx="32" cy="40" r="16" fill="#ffd966"/><path d="M32 31l3 6 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z" fill="#fff6e8"/>`,
  livro: `<path d="M10 16c8-4 16-4 22 2v34c-6-6-14-6-22-2z" fill="#a9d6ff"/><path d="M54 16c-8-4-16-4-22 2v34c6-6 14-6 22-2z" fill="#cdb9ff"/>`,
};

export function stickerSVG(desenho, { ganho = true } = {}) {
  const corpo = DESENHOS[desenho] ?? DESENHOS.estrela;
  // O contorno branco é o mesmo desenho, mais grosso, por baixo.
  return `<svg class="sticker ${ganho ? '' : 'sticker--bloqueado'}" viewBox="0 0 64 64" aria-hidden="true">
    <g class="sticker-contorno">${corpo}</g>
    <g class="sticker-corpo" stroke="${T}" stroke-width="2" stroke-linejoin="round">${corpo}</g>
  </svg>`;
}
