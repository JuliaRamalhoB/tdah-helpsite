// =========================================================
// mascot.js — os mascotes, desenhados em SVG (originais, sem imagens
// com direitos).
//
// Estilo minimalista: cada mascote = uma SILHUETA chapada + OLHOS + BOCA.
// Os olhos e a boca são "peças" trocáveis: o site usa 3 humores prontos
// (foco, feliz, dormindo), e no Mural cada pessoa monta a expressão que
// quiser (olhos + boca) para o post e para as reações.
//
// Cores (variáveis CSS, ver components.css e dark.css):
//   --m-corpo  silhueta (tinta escura; creme no modo noturno)
//   --m-olho   "branco" dos olhos e da boca
//   --acento   um único detalhe com a cor do tema (nariz, antena...)
// =========================================================

export const MASCOTES = [
  { id: 'gatinho', nome: 'Gato' },
  { id: 'coelho', nome: 'Coelho' },
  { id: 'lontra', nome: 'Lontra' },
  { id: 'robo', nome: 'Robô' },
  { id: 'guaxinim', nome: 'Guaxinim' },
  { id: 'nuvem', nome: 'Fantasma' },
];

// Quem escolheu um mascote que já não existe recebe um equivalente.
const ANTIGOS = { panda: 'coelho', cogumelo: 'lontra', passaro: 'lontra', dino: 'guaxinim' };

export function normalizarMascote(id) {
  if (MASCOTES.some((m) => m.id === id)) return id;
  return ANTIGOS[id] ?? 'gatinho';
}

const C = 'var(--m-corpo)';
const O = 'var(--m-olho)';

// ---------- Olhos (sempre um par, à volta de x,y) ----------
export const OLHOS = {
  normal: { nome: 'Normal', d: (x, y) => [x - 13, x + 13].map((a) => `<ellipse cx="${a}" cy="${y}" rx="7" ry="8.5" fill="${O}"/><circle cx="${a + 1.5}" cy="${y + 2}" r="3.6" fill="${C}"/>`).join('') },
  tedio: {
    nome: 'Tédio', // meia-lua com a pálpebra reta: o olhar "nem aí"
    d: (x, y) => [x - 13, x + 13].map((a) => `<path d="M${a - 8.5} ${y - 2}H${a + 8.5}A8.5 8 0 0 1 ${a - 8.5} ${y - 2}Z" fill="${O}"/><path d="M${a - 2.6} ${y - 2}L${a} ${y + 3.2}L${a + 2.6} ${y - 2}Z" fill="${C}"/>`).join(''),
  },
  feliz: { nome: 'Feliz', d: (x, y) => [x - 13, x + 13].map((a) => `<path d="M${a - 7} ${y + 3}Q${a} ${y - 8} ${a + 7} ${y + 3}" fill="none" stroke="${O}" stroke-width="4.2" stroke-linecap="round"/>`).join('') },
  fechado: { nome: 'Sono', d: (x, y) => [x - 13, x + 13].map((a) => `<path d="M${a - 7} ${y}Q${a} ${y + 6} ${a + 7} ${y}" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/>`).join('') },
  bravo: {
    nome: 'Bravo',
    d: (x, y) => {
      const e = x - 13;
      const di = x + 13;
      return `<circle cx="${e}" cy="${y + 1}" r="7.5" fill="${O}"/><circle cx="${di}" cy="${y + 1}" r="7.5" fill="${O}"/>
        <path d="M${e - 10} ${y - 12}H${e + 10}V${y}L${e - 10} ${y - 6}Z" fill="${C}"/>
        <path d="M${di - 10} ${y - 12}H${di + 10}V${y - 6}L${di - 10} ${y}Z" fill="${C}"/>
        <circle cx="${e + 1}" cy="${y + 3}" r="3.4" fill="${C}"/><circle cx="${di - 1}" cy="${y + 3}" r="3.4" fill="${C}"/>`;
    },
  },
  susto: { nome: 'Susto', d: (x, y) => [x - 13, x + 13].map((a) => `<circle cx="${a}" cy="${y}" r="9" fill="${O}"/><circle cx="${a}" cy="${y}" r="2.2" fill="${C}"/>`).join('') },
  desconfiado: {
    nome: 'Desconfiado',
    d: (x, y) => [x - 13, x + 13].map((a) => `<ellipse cx="${a}" cy="${y + 1}" rx="8" ry="5.5" fill="${O}"/><circle cx="${a - 3.5}" cy="${y + 1.5}" r="3.2" fill="${C}"/><path d="M${a - 9.5} ${y - 4.5}H${a + 9.5}" stroke="${C}" stroke-width="3"/>`).join(''),
  },
  brilho: {
    nome: 'Brilho',
    d: (x, y) => [x - 13, x + 13].map((a) => `<path d="M${a} ${y - 9}Q${a + 1.6} ${y - 1.6} ${a + 9} ${y}Q${a + 1.6} ${y + 1.6} ${a} ${y + 9}Q${a - 1.6} ${y + 1.6} ${a - 9} ${y}Q${a - 1.6} ${y - 1.6} ${a} ${y - 9}Z" fill="${O}"/>`).join(''),
  },
  coracao: {
    nome: 'Coração',
    d: (x, y) => [x - 13, x + 13].map((a) => `<path d="M${a} ${y + 7}C${a - 11} ${y} ${a - 8} ${y - 9} ${a} ${y - 4}C${a + 8} ${y - 9} ${a + 11} ${y} ${a} ${y + 7}Z" fill="${O}"/>`).join(''),
  },
};

// ---------- Bocas (à volta de x,y) ----------
export const BOCAS = {
  nenhuma: { nome: 'Nenhuma', d: () => '' },
  sorriso: { nome: 'Sorriso', d: (x, y) => `<path d="M${x - 8} ${y - 1}Q${x} ${y + 7} ${x + 8} ${y - 1}" fill="none" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/>` },
  risada: { nome: 'Risada', d: (x, y) => `<path d="M${x - 10} ${y - 3}H${x + 10}Q${x + 10} ${y + 10} ${x} ${y + 10}Q${x - 10} ${y + 10} ${x - 10} ${y - 3}Z" fill="${O}"/><path d="M${x - 5} ${y + 7.5}Q${x} ${y + 3} ${x + 5} ${y + 7.5}" fill="${C}"/>` },
  reta: { nome: 'Reta', d: (x, y) => `<path d="M${x - 7} ${y}H${x + 7}" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/>` },
  o: { nome: 'Ó', d: (x, y) => `<ellipse cx="${x}" cy="${y + 1}" rx="4" ry="5" fill="${O}"/>` },
  nervoso: { nome: 'Nervoso', d: (x, y) => `<path d="M${x - 10} ${y + 1}l3.3-3 3.3 3 3.3-3 3.3 3 3.3-3 3.3 3" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` },
  lingua: { nome: 'Língua', d: (x, y) => `<path d="M${x - 9} ${y - 1}Q${x} ${y + 5} ${x + 9} ${y - 1}" fill="none" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/><path d="M${x + 1} ${y + 2}q0 7 4.5 7t4.5-7.5" fill="var(--acento)" stroke="${O}" stroke-width="2"/>` },
  triste: { nome: 'Triste', d: (x, y) => `<path d="M${x - 8} ${y + 4}Q${x} ${y - 4} ${x + 8} ${y + 4}" fill="none" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/>` },
  dentes: { nome: 'Dentes', d: (x, y) => `<rect x="${x - 11}" y="${y - 4}" width="22" height="9" rx="2.5" fill="${O}"/><path d="M${x - 11} ${y + 0.5}H${x + 11}M${x - 4} ${y - 4}V${y + 5}M${x + 4} ${y - 4}V${y + 5}" stroke="${C}" stroke-width="1.6"/>` },
};

// ---------- Silhuetas ----------
// cara: onde ficam os olhos (ex, ey) e a boca (bx, by), em 120×120.
const CORPOS = {
  gatinho: {
    cara: { ex: 60, ey: 64, bx: 60, by: 82 },
    corpo: `<path d="M27 54L31 16L56 34ZM93 54L89 16L64 34Z" fill="${C}" stroke="${C}" stroke-width="6" stroke-linejoin="round"/>
      <ellipse cx="60" cy="68" rx="40" ry="34" fill="${C}"/>
      <path d="M6 66H22M8 78L22 74M114 66H98M112 78L98 74" stroke="${C}" stroke-width="4" stroke-linecap="round"/>`,
  },
  coelho: {
    cara: { ex: 60, ey: 76, bx: 60, by: 93 },
    corpo: `<rect x="35" y="6" width="19" height="58" rx="9.5" fill="${C}" transform="rotate(-8 44 60)"/>
      <rect x="66" y="6" width="19" height="58" rx="9.5" fill="${C}" transform="rotate(8 76 60)"/>
      <ellipse cx="60" cy="80" rx="38" ry="31" fill="${C}"/>`,
  },
  // Lontra: cabeça larga, orelhas pequeninas, bigodes e gola de camisola.
  lontra: {
    cara: { ex: 60, ey: 56, bx: 60, by: 80 },
    corpo: `<circle cx="27" cy="38" r="8" fill="${C}"/><circle cx="93" cy="38" r="8" fill="${C}"/>
      <ellipse cx="60" cy="62" rx="38" ry="32" fill="${C}"/>
      <rect x="30" y="88" width="60" height="22" rx="8" fill="${C}"/>
      <path d="M38 93v12M45 93v12M52 93v12M59 93v12M66 93v12M73 93v12M80 93v12" stroke="${O}" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>
      <path d="M53 68h14l-7 7z" fill="var(--acento)" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M4 66L26 70M6 76L26 74M116 66L94 70M114 76L94 74" stroke="${C}" stroke-width="3" stroke-linecap="round"/>`,
  },
  robo: {
    cara: { ex: 60, ey: 62, bx: 60, by: 82 },
    corpo: `<path d="M60 34V16" stroke="${C}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="60" cy="13" r="6.5" fill="var(--acento)" stroke="${C}" stroke-width="3"/>
      <rect x="12" y="54" width="12" height="22" rx="4" fill="${C}"/><rect x="96" y="54" width="12" height="22" rx="4" fill="${C}"/>
      <rect x="22" y="32" width="76" height="70" rx="14" fill="${C}"/>`,
  },
  // Guaxinim: orelhas pontudas, tufos nas bochechas, a "máscara" escura
  // à volta dos olhos marcada por uma faixa clara por cima e manchas claras
  // nas bochechas, e um nariz pequenino com a cor do tema.
  guaxinim: {
    cara: { ex: 60, ey: 64, bx: 60, by: 90 },
    corpo: `<path d="M25 46L29 14L52 31ZM95 46L91 14L68 31Z" fill="${C}" stroke="${C}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M33 37L34 24L44 31ZM87 37L86 24L76 31Z" fill="${O}" opacity=".85"/>
      <path d="M20 66C20 42 38 30 60 30C82 30 100 42 100 66L113 74L101 78L108 86L96 87C90 100 76 106 60 106C44 106 30 100 24 87L12 86L19 78L7 74L20 66Z" fill="${C}" stroke="${C}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M30 51Q60 33 90 51" fill="none" stroke="${O}" stroke-width="4.5" stroke-linecap="round"/>
      <ellipse cx="31" cy="81" rx="7" ry="4.5" fill="${O}"/><ellipse cx="89" cy="81" rx="7" ry="4.5" fill="${O}"/>
      <ellipse cx="60" cy="79" rx="5" ry="3.6" fill="var(--acento)" stroke="${O}" stroke-width="1.6"/>`,
  },
  nuvem: {
    cara: { ex: 60, ey: 56, bx: 60, by: 74 },
    corpo: `<path d="M24 108V56C24 34 40 20 60 20C80 20 96 34 96 56V108L86 99L76 108L66 99L60 106L54 99L44 108L34 99Z" fill="${C}" stroke="${C}" stroke-width="3" stroke-linejoin="round"/>`,
  },
};

// Humores do site → olhos + boca.
const HUMORES = {
  feliz: { olhos: 'feliz', boca: 'risada' },
  foco: { olhos: 'tedio', boca: 'reta' },
  dormindo: { olhos: 'fechado', boca: 'o' },
};

export const OLHOS_PADRAO = 'normal';
export const BOCA_PADRAO = 'sorriso';

// Devolve o SVG como texto. "rotulo" vira o texto alternativo (acessibilidade).
// olhos/boca (opcionais) substituem os do humor: é assim que se monta a
// expressão de um post ou de uma reação.
export function mascoteSVG(tipo = 'gatinho', humor = 'foco', { classe = '', rotulo = '', olhos, boca } = {}) {
  const { corpo, cara } = CORPOS[normalizarMascote(tipo)];
  const h = HUMORES[humor] ?? HUMORES.foco;
  const o = OLHOS[olhos] ?? OLHOS[h.olhos];
  const b = BOCAS[boca] ?? BOCAS[h.boca];
  const zzz = humor === 'dormindo' && !olhos
    ? `<text class="zzz" x="96" y="30" font-size="17">z</text><text class="zzz" x="106" y="17" font-size="12">z</text>`
    : '';
  const aria = rotulo ? `role="img" aria-label="${rotulo}"` : 'aria-hidden="true"';
  return `<svg class="mascote ${classe}" viewBox="0 0 120 120" ${aria}>${corpo}${o.d(cara.ex, cara.ey)}${b.d(cara.bx, cara.by)}${zzz}</svg>`;
}
