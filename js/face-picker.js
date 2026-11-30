// =========================================================
// face-picker.js — escolher a expressão do mascote (olhos + boca).
// Usado no Mural: na expressão do próprio post e nas reações.
//
// Só devolve HTML; quem usa trata dos cliques em [data-olhos] e
// [data-boca] e volta a desenhar (é simples e evita "estado escondido").
// =========================================================

import { OLHOS, BOCAS, mascoteSVG } from './mascot.js';
import { esc } from './ui.js';

export function seletorCaraHTML({ mascote, olhos, boca }) {
  const botoes = (lista, campo, atual, montar) => Object.entries(lista).map(([id, peca]) => `
    <button type="button" class="cara-peca" data-${campo}="${id}" aria-pressed="${id === atual}" title="${esc(peca.nome)}" aria-label="${esc(peca.nome)}">
      ${montar(id)}
    </button>`).join('');
  return `
    <div class="cara-seletor">
      <div class="cara-grupo">
        <span class="cara-rotulo">Olhos</span>
        <div class="cara-pecas">${botoes(OLHOS, 'olhos', olhos, (id) => mascoteSVG(mascote, 'feliz', { olhos: id, boca: 'nenhuma', classe: 'cara-zoom-olhos' }))}</div>
      </div>
      <div class="cara-grupo">
        <span class="cara-rotulo">Boca</span>
        <div class="cara-pecas">${botoes(BOCAS, 'boca', boca, (id) => mascoteSVG(mascote, 'feliz', { olhos, boca: id, classe: 'cara-zoom-boca' }))}</div>
      </div>
    </div>`;
}

// Lê um clique: devolve { olhos } ou { boca } se foi numa peça, senão null.
export function lerCliquePeca(evento) {
  const b = evento.target.closest('[data-olhos], [data-boca]');
  if (!b) return null;
  return b.dataset.olhos ? { olhos: b.dataset.olhos } : { boca: b.dataset.boca };
}
