// =========================================================
// floating.js — o "relógio flutuante": uma janelinha que fica POR CIMA de
// tudo (outras abas, outros programas), como um widget.
//
// Usa a API "Document Picture-in-Picture" do Chrome/Edge (versão 116+).
// É a mesma ideia do vídeo em janela flutuante do YouTube, mas com uma
// página HTML lá dentro. Limitações a saber:
//  - só abre depois de um CLIQUE (o navegador não deixa abrir sozinho);
//  - só existe uma de cada vez;
//  - fecha se fechares a aba do Estudinho (pode ficar noutra aba, só não
//    pode ser fechada);
//  - Firefox e Safari ainda não têm esta API → o botão nem aparece.
// =========================================================

import { getEstado } from './storage.js';
import { blocosDoDia } from './schedule.js';
import { calcularRelogio } from './timer.js';
import { nowSeconds, formatCountdown } from './time.js';
import { mascoteSVG } from './mascot.js';
import { esc } from './ui.js';

let janela = null; // a janela flutuante aberta (ou null)

export function flutuanteSuportado() {
  return 'documentPictureInPicture' in window;
}

export function flutuanteAberto() {
  return Boolean(janela);
}

export function fecharRelogioFlutuante() {
  janela?.close();
  janela = null;
}

export async function abrirRelogioFlutuante() {
  if (!flutuanteSuportado()) return false;
  if (janela) { janela.focus(); return true; }

  janela = await window.documentPictureInPicture.requestWindow({ width: 260, height: 150 });
  const doc = janela.document;
  doc.title = 'Estudinho · relógio';

  // A janela nova nasce vazia: copio para lá os mesmos CSS do site
  // (assim o tema, as fontes e o modo noturno funcionam igual).
  for (const link of document.querySelectorAll('link[rel="stylesheet"]')) {
    const copia = doc.createElement('link');
    copia.rel = 'stylesheet';
    copia.href = link.href; // .href já vem como endereço completo
    doc.head.append(copia);
  }
  doc.body.className = 'flutuante-body';
  doc.body.innerHTML = `
    <div class="flutuante" data-fase="">
      <div class="flutuante-mascote" data-mascote></div>
      <div class="flutuante-texto">
        <p class="flutuante-tempo" data-tempo>--:--</p>
        <p class="flutuante-rotulo" data-rotulo></p>
        <p class="flutuante-materia" data-materia></p>
      </div>
    </div>`;

  // O relógio corre DENTRO da janela flutuante, com o setTimeout dela.
  // Porquê? A aba do site fica escondida quando mudas de aba, e o Chrome
  // "abranda" os temporizadores de abas escondidas (às vezes 1x por
  // minuto). A janela flutuante está sempre visível, por isso não abranda.
  const essa = janela;
  function tique() {
    if (janela !== essa) return; // foi fechada entretanto
    desenhar(doc);
    essa.setTimeout(tique, 1000 - (Date.now() % 1000) + 5);
  }
  tique();

  // Fechou no "x" da própria janela.
  essa.addEventListener('pagehide', () => { if (janela === essa) janela = null; });
  return true;
}

function desenhar(doc) {
  const raiz = doc.documentElement;
  // Mesmo tema e modo que o site (se mudares lá, muda aqui no segundo seguinte).
  raiz.dataset.theme = document.documentElement.dataset.theme ?? 'morango';
  if (document.documentElement.dataset.modo) raiz.dataset.modo = document.documentElement.dataset.modo;
  else delete raiz.dataset.modo;

  const { cronograma, perfil } = getEstado();
  const agora = new Date();
  const agoraS = nowSeconds(agora);
  const r = calcularRelogio(blocosDoDia(cronograma, agora), agoraS);

  let tempo = '☁︎';
  let rotulo = 'dia livre';
  let materia = '';
  if (r.fase === 'fim') { tempo = 'Fim!'; rotulo = 'acabaram os blocos de hoje'; }
  else if (r.fase !== 'vazio') {
    tempo = formatCountdown(r.alvoS - agoraS);
    rotulo = r.rotulo;
    if (r.fase === 'estudo') materia = r.atual.materia;
    else if (r.fase === 'pausa') materia = 'Pausa ☕';
    else materia = `Próximo: ${r.proximoBloco.materia || 'Pausa'} às ${r.proximoBloco.inicio}`;
  }

  const caixa = doc.querySelector('.flutuante');
  caixa.dataset.fase = r.fase;
  doc.querySelector('[data-tempo]').textContent = tempo;
  doc.querySelector('[data-rotulo]').textContent = rotulo;
  doc.querySelector('[data-materia]').innerHTML = esc(materia);

  // Mesmo humor do mascote da tela Hoje (sem a parte "feliz após check").
  const humor = r.fase === 'estudo' ? 'foco' : r.fase === 'fim' ? 'feliz' : 'dormindo';
  const el = doc.querySelector('[data-mascote]');
  const chave = `${perfil?.mascote}-${humor}`;
  if (el.dataset.chave !== chave) {
    el.innerHTML = mascoteSVG(perfil?.mascote, humor);
    el.dataset.chave = chave;
  }
}
