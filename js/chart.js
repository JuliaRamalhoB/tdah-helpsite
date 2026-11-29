// =========================================================
// chart.js — gráfico de barras da semana, feito à mão em SVG.
//
// Cada dia é uma barra empilhada: acertos em baixo, erros em cima, com um
// espacinho de 2px entre as duas partes. Por cima vai o total de questões.
// Sem bibliotecas: um SVG é só texto, por isso dá para gerá-lo com template
// strings, como o resto do site.
//
// Acessibilidade:
//  - a cor nunca é a única pista: há legenda, total escrito e tabela;
//  - cada dia é focável com Tab e tem um aria-label com os números;
//  - as cores (--g-acerto / --g-erro, em tokens.css) foram validadas para
//    contraste e daltonismo em todos os temas.
// =========================================================

import { esc } from './ui.js';
import { formatDataCurta } from './time.js';

const L = 560;          // largura do desenho (viewBox)
const A = 230;          // altura
const MARGEM = { topo: 26, base: 40, esq: 34, dir: 8 };
const GAP = 2;          // espaço entre segmentos empilhados
const RAIO = 4;         // cantos arredondados só no TOPO da barra

const NOMES_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

// Retângulo com os 2 cantos de cima arredondados (a base fica reta,
// "assente" no eixo).
function barraTopoRedondo(x, y, w, h, r) {
  const rr = Math.min(r, h, w / 2);
  return `M${x},${y + h} V${y + rr} Q${x},${y} ${x + rr},${y} H${x + w - rr} Q${x + w},${y} ${x + w},${y + rr} V${y + h} Z`;
}

// Escolhe um máximo "redondo" para o eixo (5, 10, 20, 50...).
function maximoBonito(valor) {
  if (valor <= 5) return 5;
  const passos = [10, 20, 25, 50, 100, 200, 250, 500, 1000];
  return passos.find((p) => p >= valor) ?? Math.ceil(valor / 1000) * 1000;
}

export function graficoSemana(dias, hojeChave) {
  const maxFeitas = Math.max(...dias.map((d) => d.acertos + d.erros), 0);
  const topo = maximoBonito(maxFeitas);
  const alturaUtil = A - MARGEM.topo - MARGEM.base;
  const larguraUtil = L - MARGEM.esq - MARGEM.dir;
  const coluna = larguraUtil / dias.length;
  const larguraBarra = Math.min(40, coluna * 0.5);
  const y = (v) => MARGEM.topo + alturaUtil - (v / topo) * alturaUtil;

  // Linhas de grelha discretas em 0, metade e topo (metade só se for inteira:
  // "12.5 questões" não existe).
  const marcas = Number.isInteger(topo / 2) ? [0, topo / 2, topo] : [0, topo];
  const grelha = marcas.map((v) => `
    <line x1="${MARGEM.esq}" x2="${L - MARGEM.dir}" y1="${y(v)}" y2="${y(v)}" class="g-grelha"/>
    <text x="${MARGEM.esq - 8}" y="${y(v) + 4}" class="g-eixo" text-anchor="end">${v}</text>`).join('');

  const barras = dias.map((d, i) => {
    const cx = MARGEM.esq + coluna * i + coluna / 2;
    const x = cx - larguraBarra / 2;
    const feitas = d.acertos + d.erros;
    const hAcertos = (d.acertos / topo) * alturaUtil;
    const hErros = (d.erros / topo) * alturaUtil;
    const base = y(0);
    const ehHoje = d.dia === hojeChave;
    const nome = NOMES_CURTOS[d.data.getDay()];
    const rotulo = `${nome} ${formatDataCurta(d.dia).slice(0, 5)}: ${feitas} questões, ${d.acertos} acertos, ${d.erros} erros`;

    let formas = '';
    if (d.acertos > 0) {
      // Se não há erros, os acertos são o topo da barra → canto redondo.
      formas += d.erros > 0
        ? `<rect x="${x}" y="${base - hAcertos}" width="${larguraBarra}" height="${hAcertos}" class="g-acerto"/>`
        : `<path d="${barraTopoRedondo(x, base - hAcertos, larguraBarra, hAcertos, RAIO)}" class="g-acerto"/>`;
    }
    if (d.erros > 0) {
      const gap = d.acertos > 0 ? GAP : 0;
      const hE = Math.max(1, hErros - gap);
      formas += `<path d="${barraTopoRedondo(x, base - hAcertos - gap - hE, larguraBarra, hE, RAIO)}" class="g-erro"/>`;
    }

    return `
      <g class="g-dia ${ehHoje ? 'g-dia--hoje' : ''}" tabindex="0" role="img" aria-label="${esc(rotulo)}"
         data-tip="${esc(rotulo)}" data-x="${cx}">
        <rect x="${cx - coluna / 2}" y="${MARGEM.topo - 20}" width="${coluna}" height="${alturaUtil + 20}" class="g-alvo"/>
        ${formas}
        ${feitas ? `<text x="${cx}" y="${y(feitas) - 7}" class="g-total" text-anchor="middle">${feitas}</text>` : ''}
        <text x="${cx}" y="${A - MARGEM.base + 20}" class="g-dia-nome" text-anchor="middle">${nome}</text>
        <text x="${cx}" y="${A - MARGEM.base + 35}" class="g-dia-data" text-anchor="middle">${d.data.getDate()}</text>
      </g>`;
  }).join('');

  const tabela = `
    <details class="g-tabela">
      <summary>Ver como tabela</summary>
      <table>
        <thead><tr><th scope="col">Dia</th><th scope="col">Feitas</th><th scope="col">Acertos</th><th scope="col">Erros</th></tr></thead>
        <tbody>${dias.map((d) => `
          <tr><th scope="row">${NOMES_CURTOS[d.data.getDay()]} ${formatDataCurta(d.dia).slice(0, 5)}</th>
            <td>${d.acertos + d.erros}</td><td>${d.acertos}</td><td>${d.erros}</td></tr>`).join('')}
        </tbody>
      </table>
    </details>`;

  return `
    <div class="g-legenda" aria-hidden="true">
      <span><i class="g-amostra g-amostra--acerto"></i>Acertos</span>
      <span><i class="g-amostra g-amostra--erro"></i>Erros</span>
    </div>
    <div class="g-caixa">
      <svg class="grafico" viewBox="0 0 ${L} ${A}" role="group" aria-label="Questões por dia nesta semana">
        ${grelha}
        ${barras}
      </svg>
      <div class="g-dica" role="presentation" hidden></div>
    </div>
    ${tabela}`;
}

// Liga a "dica" (tooltip) que aparece ao passar o rato ou focar um dia.
export function ligarDicas(raiz) {
  const caixa = raiz.querySelector('.g-caixa');
  if (!caixa) return;
  const dica = caixa.querySelector('.g-dica');
  const svg = caixa.querySelector('svg');

  const mostrar = (g) => {
    dica.textContent = g.dataset.tip;
    dica.hidden = false;
    // Converte a posição do desenho (viewBox) para píxeis reais.
    const escala = svg.getBoundingClientRect().width / L;
    const x = Number(g.dataset.x) * escala;
    const metade = dica.offsetWidth / 2;
    dica.style.left = `${Math.min(Math.max(x, metade), caixa.offsetWidth - metade)}px`;
  };
  const esconder = () => { dica.hidden = true; };

  caixa.addEventListener('pointerover', (e) => { const g = e.target.closest('.g-dia'); if (g) mostrar(g); });
  caixa.addEventListener('pointerleave', esconder);
  caixa.addEventListener('focusin', (e) => { const g = e.target.closest('.g-dia'); if (g) mostrar(g); });
  caixa.addEventListener('focusout', esconder);
}
