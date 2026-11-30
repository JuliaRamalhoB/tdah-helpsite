// =========================================================
// mood.js — diário de humor: dados, carinhas e o cartão "como foi o dia?".
//
// Formato guardado em estado.humor:
//   { '2026-11-29': { produtividade: 4, gostei: 5 } }   (escalas de 1 a 5)
//
// O cartão é um <dialog> único, colado ao <body> (e não dentro de uma tela),
// para poder abrir por cima de qualquer tela sem ser apagado quando a tela
// muda.
// =========================================================

import { getEstado, atualizar } from './storage.js';
import { mascoteSVG } from './mascot.js';
import { toast } from './ui.js';
import { dateKey, formatDataCurta } from './time.js';

export const ESCALAS = {
  produtividade: {
    pergunta: 'Quão produtivo foi o dia?',
    titulo: 'Produtividade',
    rotulos: ['Bem devagar', 'Um pouquinho', 'Na média', 'Rendeu!', 'Super produtivo'],
  },
  gostei: {
    pergunta: 'O quanto você gostou do dia?',
    titulo: 'Gostei do dia',
    rotulos: ['Dia difícil', 'Mais ou menos', 'Ok', 'Gostei', 'Amei'],
  },
};

export function humorDoDia(dia) {
  return getEstado().humor?.[dia] ?? null;
}

export function guardarHumor(dia, produtividade, gostei) {
  if (dia > dateKey()) return; // nunca guardar dias futuros
  atualizar((estado) => {
    estado.humor ??= {};
    estado.humor[dia] = { produtividade, gostei };
  });
}

// ---------- Carinhas (SVG) ----------
// Uma carinha por nível. A cor vem da classe .nivel-N (ver mood.css), por
// isso combina com o tema e com a grade de pixels.
const OLHOS_PONTO = '<circle cx="14" cy="17" r="2.2"/><circle cx="26" cy="17" r="2.2"/>';
const BOCAS = {
  1: '<path d="M12 17h4M24 17h4" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M14 28q3-3 6 0t6 0" fill="none" stroke-width="2.2" stroke-linecap="round"/>',
  2: `${OLHOS_PONTO}<path d="M15 27h10" stroke-width="2.4" stroke-linecap="round"/>`,
  3: `${OLHOS_PONTO}<path d="M14 25q6 4 12 0" fill="none" stroke-width="2.4" stroke-linecap="round"/>`,
  4: `${OLHOS_PONTO}<path d="M13 24q7 7 14 0" fill="none" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="10" cy="23" rx="2.6" ry="1.6" fill="#ff9db8" stroke="none"/><ellipse cx="30" cy="23" rx="2.6" ry="1.6" fill="#ff9db8" stroke="none"/>`,
  5: `<path d="M11 18q3-5 6 0M23 18q3-5 6 0" fill="none" stroke-width="2.3" stroke-linecap="round"/>
      <path d="M13 23q7 9 14 0z" fill="#ff8fab" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="9.5" cy="23" rx="2.6" ry="1.6" fill="#ff9db8" stroke="none"/><ellipse cx="30.5" cy="23" rx="2.6" ry="1.6" fill="#ff9db8" stroke="none"/>
      <path d="M33 6l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z" fill="#f2b705" stroke="none"/>`,
};

export function carinha(nivel, escala = 'produtividade') {
  return `<svg class="carinha nivel-${nivel} escala-${escala}" viewBox="0 0 40 40" aria-hidden="true">
    <circle cx="20" cy="20" r="17" class="carinha-fundo"/>
    <g fill="#3a2c40" stroke="#3a2c40">${BOCAS[nivel]}</g>
  </svg>`;
}

// ---------- O cartão "Como foi o dia?" ----------
let dialogo = null;

function garantirDialogo() {
  if (dialogo) return dialogo;
  dialogo = document.createElement('dialog');
  dialogo.className = 'dialogo dialogo-humor';
  dialogo.setAttribute('aria-labelledby', 'titulo-humor');
  document.body.append(dialogo);
  return dialogo;
}

export function cartaoAberto() {
  return Boolean(dialogo?.open);
}

// Abre o cartão para um dia. "auto" = foi o site que abriu sozinho (fim do
// dia); nesse caso, "Agora não" lembra-se e não insiste outra vez hoje.
export function abrirCartaoHumor(dia = dateKey(), { auto = false, aoGuardar } = {}) {
  // Um dia que ainda não chegou não pode ser preenchido.
  if (dia > dateKey()) { toast('Esse dia ainda não chegou 🙂'); return; }
  const d = garantirDialogo();
  if (d.open) return;
  const atual = humorDoDia(dia);
  const ehHoje = dia === dateKey();
  const { perfil } = getEstado();
  const escolha = { produtividade: atual?.produtividade ?? null, gostei: atual?.gostei ?? null };

  const grupo = (chave) => `
    <fieldset class="escala">
      <legend>${ESCALAS[chave].pergunta}</legend>
      <div class="escala-opcoes">
        ${ESCALAS[chave].rotulos.map((rotulo, i) => `
          <label class="escala-opcao">
            <input type="radio" name="${chave}" value="${i + 1}" ${escolha[chave] === i + 1 ? 'checked' : ''}>
            <span>${carinha(i + 1, chave)}<small>${rotulo}</small></span>
          </label>`).join('')}
      </div>
    </fieldset>`;

  d.innerHTML = `
    <form method="dialog" class="dialogo-corpo humor-form">
      <div class="humor-cabeca">
        ${mascoteSVG(perfil?.mascote, 'feliz', { classe: 'humor-mascote' })}
        <div>
          <p class="eyebrow">${ehHoje ? 'fechar o dia' : formatDataCurta(dia)}</p>
          <h2 id="titulo-humor" tabindex="-1">${ehHoje ? 'Como foi o seu dia?' : 'Como foi esse dia?'}</h2>
          <p class="suave" style="margin:2px 0 0">Só tocar. Não precisa escrever nada 💛</p>
        </div>
      </div>
      ${grupo('produtividade')}
      ${grupo('gostei')}
      <div class="grupo-botoes humor-botoes">
        <button type="button" class="botao botao--fantasma" data-adiar>${auto ? 'Agora não' : 'Cancelar'}</button>
        <button type="submit" class="botao" data-guardar ${escolha.produtividade && escolha.gostei ? '' : 'disabled'}>Pintar o pixel do dia</button>
      </div>
    </form>`;

  const form = d.querySelector('form');
  const guardar = d.querySelector('[data-guardar]');

  form.addEventListener('change', (e) => {
    escolha[e.target.name] = Number(e.target.value);
    guardar.disabled = !(escolha.produtividade && escolha.gostei);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!escolha.produtividade || !escolha.gostei) return;
    guardarHumor(dia, escolha.produtividade, escolha.gostei);
    d.close();
    toast(ehHoje ? 'Pixel de hoje pintado 🎨 Descansa bem!' : 'Pixel atualizado 🎨');
    aoGuardar?.();
  });

  d.querySelector('[data-adiar]').addEventListener('click', () => {
    if (auto) adiarHoje();
    d.close();
  });
  // Esc também conta como "agora não".
  d.oncancel = () => { if (auto) adiarHoje(); };

  d.showModal();
  // Foco no título (e não na 1.ª carinha): senão a moldura de foco na
  // "Bem devagar" parecia já uma resposta escolhida.
  d.querySelector('#titulo-humor').focus();
}

// ---------- Lembrete automático ----------
// sessionStorage: esquece-se ao fechar o navegador. Assim, "Agora não"
// não insiste nesta visita, mas na próxima vez que abrir o site lembra.
const CHAVE_ADIADO = 'estudinho:humor-adiado';

function adiarHoje() {
  sessionStorage.setItem(CHAVE_ADIADO, dateKey());
}

function adiadoHoje() {
  return sessionStorage.getItem(CHAVE_ADIADO) === dateKey();
}

// Chamado a cada segundo pelo main.js (com o resultado do relógio).
// Abre o cartão sozinho se: hoje ainda não tem humor, não foi adiado, e
// (o último bloco do dia já acabou OU já passou da hora configurada).
export function verificarFimDoDia(relogio) {
  if (cartaoAberto() || adiadoHoje() || humorDoDia(relogio.dia)) return;
  if (document.querySelector('dialog[open]')) return; // outro diálogo aberto
  const hora = getEstado().config.horaFechar || '21:00';
  const [h, m] = hora.split(':').map(Number);
  const passouDaHora = relogio.agoraS >= (h * 60 + m) * 60;
  const acabaramOsBlocos = relogio.fase === 'fim';
  if (passouDaHora || acabaramOsBlocos) abrirCartaoHumor(relogio.dia, { auto: true });
}
