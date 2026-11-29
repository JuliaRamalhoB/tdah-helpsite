// =========================================================
// timer.js — o "cérebro" do relógio.
//
// Duas partes:
//  1) calcularRelogio(): função PURA (só faz contas, não mexe no ecrã).
//     Recebe os blocos de hoje e a hora atual e diz em que fase estamos e
//     quanto falta. Por ser pura, é fácil de testar e de perceber.
//  2) iniciarRelogio(): um "tique-taque" global que, a cada segundo, faz a
//     conta e avisa quem estiver a ouvir (tela Hoje, título da aba, avisos).
//
// Tudo é baseado na hora REAL do computador, não num cronómetro que conta
// para trás. Assim, mesmo que o navegador "adormeça" a aba, quando ela
// volta o tempo está certo.
// =========================================================

import { toMinutes, nowSeconds, dateKey } from './time.js';
import { blocosDoDia } from './schedule.js';
import { getEstado } from './storage.js';

// Converte "14:00" para segundos desde a meia-noite, para comparar com agora.
function comSegundos(b) {
  return { ...b, iniS: toMinutes(b.inicio) * 60, fimS: toMinutes(b.fim) * 60 };
}

// Devolve um objeto que descreve o momento atual:
//   fase:    'estudo' | 'pausa' | 'livre' (entre blocos) | 'fim' (acabou o dia) | 'vazio'
//   inicioS / alvoS: começo e fim do "trecho" que o anel está a contar
//   rotulo:  texto por baixo do relógio ("até a pausa"...)
//   atual:   o bloco de agora (se houver)
//   restanteBlocoS, proximaPausa, proximoBloco: para as linhas pequenas
export function calcularRelogio(blocosDeHoje, agoraS) {
  const bs = blocosDeHoje.map(comSegundos);
  if (!bs.length) return { fase: 'vazio' };

  const i = bs.findIndex((b) => agoraS >= b.iniS && agoraS < b.fimS);

  // Fora de qualquer bloco: ou estamos entre blocos, ou o dia já acabou.
  if (i === -1) {
    const proximo = bs.find((b) => b.iniS > agoraS);
    if (!proximo) return { fase: 'fim' };
    const anterior = [...bs].reverse().find((b) => b.fimS <= agoraS);
    return {
      fase: 'livre',
      inicioS: anterior ? anterior.fimS : null,
      alvoS: proximo.iniS,
      rotulo: 'até o próximo bloco',
      proximoBloco: proximo,
    };
  }

  const atual = bs[i];

  // Junta blocos COLADOS do mesmo tipo (ex.: dois blocos de estudo seguidos).
  // Pediste que o relógio conte até à próxima PAUSA, não até ao fim do bloco.
  let primeiro = i;
  while (primeiro > 0 && bs[primeiro - 1].tipo === atual.tipo && bs[primeiro - 1].fimS === bs[primeiro].iniS) primeiro--;
  let ultimo = i;
  while (ultimo < bs.length - 1 && bs[ultimo + 1].tipo === atual.tipo && bs[ultimo + 1].iniS === bs[ultimo].fimS) ultimo++;

  const alvoS = bs[ultimo].fimS;
  const seguinte = bs[ultimo + 1];
  const seguinteColado = Boolean(seguinte && seguinte.iniS === alvoS);

  let rotulo;
  if (atual.tipo === 'estudo') rotulo = seguinteColado ? 'até a pausa' : 'até terminar o estudo';
  else rotulo = seguinteColado ? 'até voltar a estudar' : 'de pausa';

  return {
    fase: atual.tipo,
    inicioS: bs[primeiro].iniS,
    alvoS,
    rotulo,
    atual,
    restanteBlocoS: atual.fimS - agoraS,
    proximaPausa: atual.tipo === 'estudo' ? bs.slice(i + 1).find((b) => b.tipo === 'pausa') ?? null : null,
    proximoBloco: bs[i + 1] ?? null,
  };
}

// ---------- Tique-taque global ----------
const ouvintes = new Set();
let ultimo = null;
let temporizador = null;

function tique() {
  const agora = new Date();
  const blocos = blocosDoDia(getEstado().cronograma, agora);
  const agoraS = nowSeconds(agora);
  ultimo = { ...calcularRelogio(blocos, agoraS), agoraS, blocos, dia: dateKey(agora), data: agora };
  ouvintes.forEach((fn) => fn(ultimo));
  // Agenda o próximo tique para o início do próximo segundo "redondo",
  // assim o relógio não vai ficando dessincronizado.
  temporizador = setTimeout(tique, 1000 - (Date.now() % 1000) + 5);
}

export function iniciarRelogio() {
  if (temporizador) return;
  tique();
}

export function pararRelogio() {
  clearTimeout(temporizador);
  temporizador = null;
}

// Força um tique já (ex.: logo a seguir a importar um cronograma novo).
export function atualizarRelogioAgora() {
  if (!temporizador) return;
  clearTimeout(temporizador);
  tique();
}

export function aoTique(fn) {
  ouvintes.add(fn);
  if (ultimo) fn(ultimo);
  return () => ouvintes.delete(fn);
}
