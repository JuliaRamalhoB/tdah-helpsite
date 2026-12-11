// =========================================================
// ui.js — ajudantes pequenos para a interface:
// escapar texto, mostrar "toasts", ícones SVG, baixar ficheiros.
// =========================================================

// MUITO importante: qualquer texto vindo da pessoa (nome, matéria,
// objetivo...) passa por aqui antes de ir para innerHTML. Sem isto, um
// objetivo com "<script>" no CSV seria executado como código.
export function esc(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

let temporizadorToast = null;
// acao (opcional): { rotulo: 'Desfazer', aoClicar: () => {...} } mostra um
// botão dentro do aviso (ex.: desfazer um apagar, sem pedir confirmação antes).
export function toast(mensagem, duracaoMs = 2600, acao = null) {
  const el = document.getElementById('toast');
  el.textContent = '';
  const texto = document.createElement('span');
  texto.textContent = mensagem;
  el.append(texto);
  el.classList.toggle('com-acao', Boolean(acao));
  if (acao) {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'toast-acao';
    botao.textContent = acao.rotulo;
    botao.addEventListener('click', () => {
      clearTimeout(temporizadorToast);
      el.classList.remove('visivel', 'com-acao');
      acao.aoClicar();
    }, { once: true });
    el.append(botao);
  }
  el.classList.add('visivel');
  clearTimeout(temporizadorToast);
  temporizadorToast = setTimeout(() => el.classList.remove('visivel', 'com-acao'), duracaoMs);
}

export function reduzirMovimento() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
    || document.documentElement.classList.contains('sem-animacoes');
}

// Cria um ficheiro na memória e "clica" num link para o baixar.
// O ﻿ no início ajuda o Excel a perceber os acentos (UTF-8).
export function baixarArquivo(nome, conteudo, tipo = 'text/csv') {
  const prefixo = tipo.startsWith('text/csv') ? '﻿' : '';
  const blob = new Blob([prefixo + conteudo], { type: `${tipo};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Ícones desenhados à mão em SVG (traço arredondado, combina com as fontes).
// currentColor = usam a cor do texto à volta.
const TRACO = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
const ICONES = {
  hoje: `<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>`,
  questoes: `<path d="M5 19l1.2-4.4L16.5 4.3a1.9 1.9 0 0 1 2.7 0l.5.5a1.9 1.9 0 0 1 0 2.7L9.4 17.8z"/><path d="M14.5 6.3l3.2 3.2"/>`,
  humor: `<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><path d="M14.5 17.2c.8 1.3 1.6 2 2.5 2s1.7-.7 2.5-2"/>`,
  cronograma: `<rect x="3.5" y="5" width="17" height="15.5" rx="3.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="8.5" cy="14.5" r=".6" fill="currentColor"/><circle cx="12" cy="14.5" r=".6" fill="currentColor"/>`,
  estrela: `<path d="M12 3.2l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.6l-5.2 2.7 1-5.8L3.5 9.4l5.9-.8z" fill="currentColor"/>`,
  foco: `<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>`,
  sair: `<path d="M14 4.5h3.5a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H14M10 16l-4-4 4-4M6 12h9.5"/>`,
  fechar: `<path d="M6 6l12 12M18 6L6 18"/>`,
  janela: `<rect x="3" y="4.5" width="18" height="15" rx="3"/><rect x="11.5" y="11.5" width="7" height="5.5" rx="1.5" fill="currentColor"/>`,
  mais: `<path d="M12 5v14M5 12h14"/>`,
  editar: `<path d="M4.5 19.5l1-4L15.8 5.2a1.8 1.8 0 0 1 2.6 0l.4.4a1.8 1.8 0 0 1 0 2.6L8.5 18.5z"/>`,
  lixo: `<path d="M4.5 7h15M9.5 7V4.8h5V7M6.5 7l.8 12.2h9.4l.8-12.2"/>`,
  baixar: `<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14"/>`,
  subir: `<path d="M12 15.5V4.5M7.5 9L12 4.5 16.5 9"/><path d="M4.5 14.5v3a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3"/>`,
  cha: `<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8.5 3.5c-.6 1 .6 1.6 0 2.6M12 3.5c-.6 1 .6 1.6 0 2.6"/>`,
  amigos: `<circle cx="9" cy="9" r="3.5"/><path d="M3 19.5c.9-3 3.1-4.6 6-4.6s5.1 1.6 6 4.6"/><circle cx="16.5" cy="7.5" r="2.8"/><path d="M16 12.6c2.4 0 4.2 1.3 5 3.9"/>`,
  menu: `<circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/>`,
  mural: `<rect x="3.5" y="4" width="17" height="16" rx="2.5"/><path d="M7 8.5h6M7 12h10M7 15.5h4"/><path d="M15.5 15.2l1.3 1.3 2.2-2.6"/>`,
  ajuda: `<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.8"/><path d="M12 17.2h.01"/>`,
  perfil: `<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20c1.3-3.6 4-5.3 7.5-5.3s6.2 1.7 7.5 5.3"/>`,
};

export function icone(nome) {
  const estrela = nome === 'estrela';
  return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" ${estrela ? '' : TRACO}>${ICONES[nome] ?? ''}</svg>`;
}

// Confete rápido (≈1,5 s) para momentos grandes: dia completo, sticker novo.
// Poucas peças e curto de propósito, para não distrair.
export function confete(quantidade = 36) {
  if (reduzirMovimento()) return;
  const cores = ['#ffb3c8', '#ffd966', '#9fe2c6', '#cdb9ff', '#a9d6ff', '#ffc6a0'];
  const caixa = document.createElement('div');
  caixa.className = 'confete';
  caixa.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < quantidade; i++) {
    const p = document.createElement('i');
    p.style.left = `${Math.random() * 100}%`;
    p.style.background = cores[i % cores.length];
    p.style.animationDelay = `${Math.random() * 250}ms`;
    p.style.setProperty('--deriva', `${(Math.random() - 0.5) * 160}px`);
    p.style.setProperty('--giro', `${Math.random() * 720 - 360}deg`);
    caixa.append(p);
  }
  document.body.append(caixa);
  setTimeout(() => caixa.remove(), 1900);
}

// Estrelinhas que "saltam" de um ponto do ecrã (ao marcar um bloco).
export function soltarEstrelinhas(elemento, quantidade = 6) {
  if (reduzirMovimento()) return;
  const r = elemento.getBoundingClientRect();
  for (let i = 0; i < quantidade; i++) {
    const s = document.createElement('div');
    s.className = 'estrelinha';
    s.innerHTML = icone('estrela');
    const angulo = (Math.PI * 2 * i) / quantidade + Math.random() * 0.6;
    const distancia = 40 + Math.random() * 30;
    s.style.left = `${r.left + r.width / 2 - 14}px`;
    s.style.top = `${r.top + r.height / 2 - 14}px`;
    s.style.setProperty('--dx', `${Math.cos(angulo) * distancia}px`);
    s.style.setProperty('--dy', `${Math.sin(angulo) * distancia}px`);
    document.body.append(s);
    s.addEventListener('animationend', () => s.remove());
  }
}
