// =========================================================
// i18n.js — idiomas do site: Português (padrão) e English.
//
// Como funciona (escolha pensada para não mexer em 35 ficheiros):
//  - O site continua a ser escrito em português.
//  - Com o inglês escolhido, um "observador" (MutationObserver) olha para
//    tudo o que aparece no ecrã e troca os textos pela tradução do
//    dicionário (js/i18n-en.js). Vale também para o que aparece depois:
//    avisos, cartões, listas que se redesenham...
//  - Só se troca um texto que seja EXATAMENTE uma frase do dicionário (ou
//    que encaixe num dos padrões com números). Texto escrito pelas pessoas
//    (posts, nomes, matérias) praticamente nunca coincide; e o que estiver
//    dentro de translate="no" nunca é tocado.
//  - Datas: as telas pedem o formato a locale() ('pt-BR' ou 'en-GB').
//  - Textos que não vão para o ecrã (confirm(), título da aba) passam por t().
//
// Para traduzir uma frase nova: acrescentá-la em js/i18n-en.js.
// =========================================================

import { EXATO, PADROES } from './i18n-en.js';

const CHAVE = 'estudinho:idioma';

export const IDIOMAS = [
  { id: 'pt', nome: 'Português' },
  { id: 'en', nome: 'English' },
];

// 1.º a escolha guardada; senão, o idioma do navegador (quem tem o
// navegador em inglês já abre em inglês).
function lerIdioma() {
  try {
    const guardado = localStorage.getItem(CHAVE);
    if (guardado === 'pt' || guardado === 'en') return guardado;
  } catch { /* sem localStorage */ }
  const nav = (typeof navigator !== 'undefined' && navigator.language) || 'pt';
  return nav.toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

let atual = lerIdioma();

export function idioma() {
  return atual;
}

export function locale() {
  return atual === 'en' ? 'en-GB' : 'pt-BR';
}

// Troca o idioma e recarrega a página (o jeito mais simples e seguro de
// todas as telas aparecerem já no idioma novo).
export function definirIdioma(id, { recarregar = true } = {}) {
  if (id !== 'pt' && id !== 'en') return;
  try { localStorage.setItem(CHAVE, id); } catch { /* ignora */ }
  if (id === atual) return;
  atual = id;
  if (recarregar) location.reload();
}

// Traduz um texto solto (para confirm(), título da aba...).
export function t(texto) {
  if (atual === 'pt' || texto == null) return texto;
  return traduzirTexto(String(texto)) ?? texto;
}

// ---------- O tradutor ----------
// Devolve a tradução, ou null se não houver. Mantém espaços das pontas.
function traduzirTexto(texto) {
  // Espaços repetidos e quebras de linha contam como um espaço só.
  const limpo = texto.trim().replace(/\s+/g, ' ');
  if (!limpo) return null;
  let traduzido = traduzirLimpo(limpo);
  if (traduzido === undefined || traduzido === limpo) return null;
  const inicio = texto.match(/^\s*/)[0];
  const fim = texto.match(/\s*$/)[0];
  return inicio + traduzido + fim;
}

// Tenta: frase exata → padrões → "(...)" → partes separadas por " · ".
function traduzirLimpo(limpo) {
  let traduzido = EXATO[limpo];
  if (traduzido === undefined) {
    for (const [re, fn] of PADROES) {
      const m = limpo.match(re);
      if (m) { traduzido = typeof fn === 'function' ? fn(...m.slice(1)) : fn; break; }
    }
  }
  if (traduzido !== undefined) return traduzido;
  // Começa com "· " (ex.: "· há 5 min"): traduz o resto.
  const ponto = limpo.match(/^· (.+)$/);
  if (ponto) {
    const resto = traduzirLimpo(ponto[1]);
    return resto === undefined ? undefined : `· ${resto}`;
  }
  // Entre parênteses: "(Rendeu! · 1h50)" → traduz o de dentro.
  const par = limpo.match(/^\((.+)\)$/);
  if (par) {
    const dentro = traduzirLimpo(par[1]);
    return dentro === undefined ? undefined : `(${dentro})`;
  }
  // Várias partes: "Rendeu! · 2h30 · 3 blocos" → traduz cada uma.
  if (limpo.includes(' · ')) {
    const partes = limpo.split(' · ');
    let mudou = false;
    const novas = partes.map((pt) => {
      const x = traduzirLimpo(pt);
      if (x !== undefined && x !== pt) { mudou = true; return x; }
      return pt;
    });
    return mudou ? novas.join(' · ') : undefined;
  }
  return undefined;
}

const ATRIBUTOS = ['placeholder', 'title', 'aria-label'];

// Zonas que nunca se traduzem: marcadas com translate="no" (ex.: texto
// escrito pelas pessoas).
function protegido(el) {
  return el?.closest?.('[translate="no"], .notranslate');
}

function traduzirAtributos(el) {
  for (const a of ATRIBUTOS) {
    const v = el.getAttribute(a);
    if (v) {
      const novo = traduzirTexto(v);
      if (novo !== null) el.setAttribute(a, novo);
    }
  }
}

function traduzirNo(no) {
  if (no.nodeType === Node.TEXT_NODE) {
    const pai = no.parentElement;
    // O conteúdo de uma caixa de texto é o que a pessoa escreveu: não se toca.
    if (!pai || protegido(pai) || pai.closest('script, style, textarea')) return;
    const novo = traduzirTexto(no.nodeValue);
    if (novo !== null) no.nodeValue = novo;
    return;
  }
  if (no.nodeType !== Node.ELEMENT_NODE || protegido(no)) return;
  traduzirAtributos(no);
  // Botões <input type="button" value="...">
  if (no.tagName === 'INPUT' && (no.type === 'button' || no.type === 'submit') && no.value) {
    const novo = traduzirTexto(no.value);
    if (novo !== null) no.value = novo;
  }
  for (const filho of no.childNodes) traduzirNo(filho);
}

// Liga a tradução automática (só faz algo com o inglês escolhido).
export function ligarTraducao() {
  document.documentElement.lang = atual === 'en' ? 'en' : 'pt-BR';
  if (atual === 'pt') return;
  traduzirNo(document.documentElement);
  const observador = new MutationObserver((mudancas) => {
    for (const m of mudancas) {
      if (m.type === 'characterData') traduzirNo(m.target);
      else if (m.type === 'attributes') { if (!protegido(m.target)) traduzirAtributos(m.target); }
      else m.addedNodes.forEach(traduzirNo);
    }
  });
  observador.observe(document.documentElement, {
    childList: true, subtree: true, characterData: true,
    attributes: true, attributeFilter: ATRIBUTOS,
  });
}
