// =========================================================
// collection.js — a tela "Coleção": o que você já fez esta semana,
// a sequência gentil de dias, as estrelas e o álbum de stickers.
// =========================================================

import { getEstado, aoMudar } from './storage.js';
import { progressoStickers, stickerSVG, totalEstrelas, calcularSequencia, resumoDaSemana } from './rewards.js';
import { mascoteSVG } from './mascot.js';
import { esc } from './ui.js';

export function montarColecao(el) {
  function desenhar() {
    const estado = getEstado();
    const semana = resumoDaSemana(estado);
    const seq = calcularSequencia(estado);
    const estrelas = totalEstrelas(estado);
    const stickers = progressoStickers(estado);
    const ganhos = stickers.filter((s) => s.ganho).length;

    // Frase da semana: sempre a valorizar o que EXISTE, nunca o que falta.
    const algo = semana.blocos + semana.questoes + semana.pixels > 0;
    const frase = algo
      ? `Você esteve presente em ${semana.ativos} ${semana.ativos === 1 ? 'dia' : 'dias'} esta semana. Isso é constância! 💛`
      : 'A semana está só começando. Qualquer passinho já conta 🌱';

    el.innerHTML = `
      <section class="colecao">
        <header class="crono-topo">
          <p class="eyebrow">suas conquistas</p>
          <h1>Coleção</h1>
        </header>

        <div class="colecao-topo">
          <article class="card semana-resumo">
            <span class="fita">esta semana</span>
            <div class="semana-resumo-cabeca">
              ${mascoteSVG(estado.perfil?.mascote, 'feliz', { classe: 'mascote--respira' })}
              <div>
                <h2>Olha o que você já fez esta semana</h2>
                <p class="suave">${frase}</p>
              </div>
            </div>
            <dl class="numeros-semana">
              <div><dt>Blocos feitos</dt><dd>${semana.blocos}</dd></div>
              <div><dt>Questões</dt><dd>${semana.questoes}</dd></div>
              <div><dt>Pixels pintados</dt><dd>${semana.pixels}</dd></div>
            </dl>
          </article>

          <article class="card sequencia-card">
            <span class="fita fita--manteiga">sequência</span>
            <p class="sequencia-numero"><span>${seq.dias}</span> ${seq.dias === 1 ? 'dia' : 'dias'}</p>
            <p class="suave">seguidos com algum estudo</p>
            <p class="descanso ${seq.descansoUsadoEstaSemana ? 'usado' : ''}">
              ${seq.descansoUsadoEstaSemana
                ? '☁️ Dia de descanso desta semana já usado. Tudo bem!'
                : '☁️ Dia de descanso disponível esta semana: um dia parado não zera nada.'}
            </p>
          </article>
        </div>

        <article class="card album">
          <span class="fita">álbum</span>
          <div class="album-cabeca">
            <h2>Stickers <span class="suave">${ganhos} de ${stickers.length}</span></h2>
            <p class="estrelas-total" aria-label="${estrelas} estrelas">⭐ <strong>${estrelas}</strong> ${estrelas === 1 ? 'estrela' : 'estrelas'} <span class="suave">(1 por bloco concluído)</span></p>
          </div>
          <ul class="stickers">
            ${stickers.map((s) => `
              <li class="${s.ganho ? 'ganho' : 'bloqueado'}">
                ${stickerSVG(s.desenho, { ganho: s.ganho })}
                <strong>${s.ganho ? esc(s.nome) : '???'}</strong>
                <span class="suave">${esc(s.como)}</span>
                ${s.ganho ? '' : `<span class="mini-barra" aria-label="${s.atual} de ${s.meta}"><span style="width:${(s.atual / s.meta) * 100}%"></span></span>`}
              </li>`).join('')}
          </ul>
        </article>
      </section>`;
  }

  desenhar();
  const parar = aoMudar(desenhar);
  return () => parar();
}
