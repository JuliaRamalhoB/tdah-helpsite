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
//
// Se esticares a janelinha (≥ 220px de altura), aparecem também os botões
// "+1 acertei / +1 errei" — quem decide isso é o CSS (floating.css), com
// uma media query que mede o tamanho da PRÓPRIA janelinha.
// =========================================================

import { getEstado } from './storage.js';
import { blocosDoDia } from './schedule.js';
import { calcularRelogio } from './timer.js';
import { nowSeconds, formatCountdown, dateKey } from './time.js';
import { mascoteSVG } from './mascot.js';
import { esc } from './ui.js';
import { contagem, somar, desfazer, podeDesfazer } from './counter.js';

let janela = null; // a janela flutuante aberta (ou null)
let materiaAgora = 'Geral'; // para onde vão os "+1" (atualizada a cada segundo)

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
      <div class="flutuante-topo">
        <div class="flutuante-mascote" data-mascote></div>
        <div class="flutuante-texto">
          <p class="flutuante-tempo" data-tempo>--:--</p>
          <p class="flutuante-rotulo" data-rotulo></p>
          <p class="flutuante-materia" data-materia></p>
        </div>
      </div>
      <div class="flutuante-questoes">
        <p class="flutuante-placar" data-placar></p>
        <div class="flutuante-botoes">
          <button type="button" class="botao" data-somar="acertos">+1 acertei</button>
          <button type="button" class="botao grande--erro" data-somar="erros">+1 errei</button>
          <button type="button" class="botao botao--fantasma" data-desfazer title="Desfazer o último +1" aria-label="Desfazer">↶</button>
        </div>
      </div>
    </div>`;

  // Cliques nos botões de questões (os mesmos dados da tela Questões).
  doc.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const dia = dateKey(new Date());
    if (b.dataset.somar) somar(dia, materiaAgora, b.dataset.somar);
    else if ('desfazer' in b.dataset) desfazer();
    else return;
    desenhar(doc); // atualiza já, sem esperar pelo próximo segundo
    b.classList.remove('pulo');
    void b.offsetWidth; // "reinicia" a animação se clicares várias vezes
    b.classList.add('pulo');
  });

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

  let tempo = '00:00';
  let rotulo = 'dia livre';
  let materia = '';
  if (r.fase === 'fim') { tempo = 'Fim!'; rotulo = 'acabaram os blocos de hoje'; }
  else if (r.fase === 'livre') {
    // Sem bloco agora: parado em 00:00, como no relógio grande.
    rotulo = 'nada agendado agora';
    materia = `Próximo: ${r.proximoBloco.materia || 'Pausa'} às ${r.proximoBloco.inicio}`;
  } else if (r.fase !== 'vazio') {
    tempo = formatCountdown(r.alvoS - agoraS);
    rotulo = r.rotulo;
    materia = r.fase === 'estudo' ? r.atual.materia : 'Pausa ☕';
  }

  const caixa = doc.querySelector('.flutuante');
  caixa.dataset.fase = r.fase;
  doc.querySelector('[data-tempo]').textContent = tempo;
  doc.querySelector('[data-rotulo]').textContent = rotulo;
  doc.querySelector('[data-materia]').innerHTML = esc(materia);

  // Questões: contam para a matéria do bloco de estudo (fora dele, "Geral").
  materiaAgora = r.fase === 'estudo' ? (r.atual.materia || 'Geral') : 'Geral';
  const { acertos, erros } = contagem(dateKey(agora), materiaAgora);
  doc.querySelector('[data-placar]').innerHTML =
    `${esc(materiaAgora)}: <strong>${acertos}</strong> certas · <strong>${erros}</strong> erradas`;
  doc.querySelector('[data-desfazer]').disabled = !podeDesfazer();

  // Mesmo humor do mascote da tela Hoje (sem a parte "feliz após check").
  const humor = r.fase === 'estudo' ? 'foco' : r.fase === 'fim' ? 'feliz' : 'dormindo';
  const el = doc.querySelector('[data-mascote]');
  const chave = `${perfil?.mascote}-${humor}`;
  if (el.dataset.chave !== chave) {
    el.innerHTML = mascoteSVG(perfil?.mascote, humor);
    el.dataset.chave = chave;
  }
}
