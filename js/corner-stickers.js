// =========================================================
// corner-stickers.js — os stickers decorativos dos cantos de cada tela.
//
// Personagens ORIGINAIS de material de estudo (livro, lápis, caneca,
// despertador, lâmpada) num estilo "cool": traço preto grosso, corpo
// creme, partes azuis com textura de pontinhos (meio-tom), olhar meio
// fechado, ténis, e uma borda branca como um autocolante de verdade.
//
// São só decoração (aria-hidden, sem cliques). Cada tela põe o seu sticker
// num sítio diferente do CABEÇALHO, "em pé" em cima do primeiro quadro:
// assim aparece sempre ao abrir a página e nunca fica por trás de nada.
// Ver .sticker-topo em layout.css.
// =========================================================

const TINTA = '#141414';
const CREME = '#f6efe2';
const AZUL = 'url(#estudinho-meio-tom)';
const L = `stroke="${TINTA}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"`;

// Textura azul de pontinhos (como impressão em meio-tom).
const DEFS = `<defs><pattern id="estudinho-meio-tom" width="5" height="5" patternUnits="userSpaceOnUse">
  <rect width="5" height="5" fill="#2563eb"/><circle cx="2.5" cy="2.5" r="1.1" fill="#1745b8"/></pattern></defs>`;

// Olhos "nem aí": pálpebra de cima reta, pupilas a olhar para o lado.
function olhos(x1, x2, y, pele = CREME, olhar = 3) {
  return [x1, x2].map((x) => `
    <ellipse cx="${x}" cy="${y}" rx="9" ry="10" fill="#fff" ${L} stroke-width="3.5"/>
    <circle cx="${x + olhar}" cy="${y + 3}" r="3.6" fill="${TINTA}"/>
    <path d="M${x - 11} ${y - 12}H${x + 11}V${y - 1}H${x - 11}Z" fill="${pele}"/>
    <path d="M${x - 10} ${y - 1}H${x + 10}" ${L} stroke-width="3.5"/>
    <path d="M${x - 8} ${y - 15}l15 -2" ${L} stroke-width="3"/>`).join('');
}

// Perna "de borracha" (tubo creme com contorno) + ténis.
function perna(x, yTopo, yPe, lado = 1) {
  return `<path d="M${x} ${yTopo}V${yPe}" stroke="${TINTA}" stroke-width="13" stroke-linecap="round"/>
    <path d="M${x} ${yTopo}V${yPe}" stroke="${CREME}" stroke-width="6" stroke-linecap="round"/>
    <path d="M${x - 11 * lado} ${yPe - 4}h${20 * lado}q${9 * lado} 0 ${9 * lado} 8v4h${-29 * lado}z" fill="#fff" ${L} stroke-width="3.5"/>
    <path d="M${x - 4 * lado} ${yPe + 1}h${12 * lado}" stroke="#2563eb" stroke-width="3.5" stroke-linecap="round"/>`;
}

// Braço de borracha que termina numa mão redonda.
function braco(d, mao) {
  return `<path d="${d}" fill="none" stroke="${TINTA}" stroke-width="12" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="${CREME}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="${mao[0]}" cy="${mao[1]}" r="7.5" fill="${CREME}" ${L} stroke-width="3.5"/>`;
}

const PERSONAGENS = {
  // Livro a andar, com etiqueta na capa onde fica a cara.
  livro: () => `
    ${perna(70, 146, 174, -1)}${perna(100, 146, 174)}
    ${braco('M40 104q-18 8-15 30', [26, 138])}
    <rect x="38" y="30" width="86" height="120" rx="8" fill="${AZUL}" ${L}/>
    <path d="M124 38h8q4 0 4 4v100q0 4-4 4h-8" fill="${CREME}" ${L}/>
    <path d="M129 46v92" stroke="${TINTA}" stroke-width="1.6"/>
    <path d="M48 30v120" stroke="${TINTA}" stroke-width="3"/>
    <rect x="56" y="52" width="60" height="56" rx="10" fill="${CREME}" ${L} stroke-width="3.5"/>
    ${olhos(74, 98, 76)}
    <path d="M78 96q8 5 16-1" fill="none" ${L} stroke-width="3.5"/>`,

  // Lápis encostado, a fazer o "V" de paz.
  lapis: () => `
    ${perna(70, 140, 174, -1)}${perna(94, 140, 174)}
    <g transform="rotate(-7 82 100)">
      <path d="M56 44h50v96l-25 34-25-34z" fill="${CREME}" ${L}/>
      <path d="M56 140l25 34 25-34" fill="${CREME}" ${L}/>
      <path d="M74 164l7 10 7-10z" fill="${TINTA}"/>
      <rect x="56" y="22" width="50" height="20" rx="6" fill="${AZUL}" ${L}/>
      <rect x="56" y="40" width="50" height="10" fill="#fff" ${L} stroke-width="3"/>
      ${olhos(70, 94, 82)}
      <path d="M76 104q6 4 12 0" fill="none" ${L} stroke-width="3.5"/>
    </g>
    ${braco('M106 98q18-6 22-24', [128, 72])}
    <path d="M124 68l-3-17M131 68l5-16" stroke="${TINTA}" stroke-width="9" stroke-linecap="round"/>
    <path d="M124 68l-3-17M131 68l5-16" stroke="${CREME}" stroke-width="3.5" stroke-linecap="round"/>`,

  // Caneca de café com vapor e faixa azul.
  caneca: () => `
    ${perna(64, 144, 174, -1)}${perna(94, 144, 174)}
    <path d="M114 78q26 0 26 24t-26 24" fill="none" stroke="${TINTA}" stroke-width="15" stroke-linecap="round"/>
    <path d="M114 78q26 0 26 24t-26 24" fill="none" stroke="${CREME}" stroke-width="7" stroke-linecap="round"/>
    <path d="M40 60h76v76q0 10-10 10H50q-10 0-10-10z" fill="${CREME}" ${L}/>
    <path d="M42 114h72v20H42z" fill="${AZUL}"/>
    <path d="M40 60h76v76q0 10-10 10H50q-10 0-10-10z" fill="none" ${L}/>
    <ellipse cx="78" cy="61" rx="37" ry="7" fill="${TINTA}"/>
    <path d="M64 46q-7-8 0-16t0-16M90 44q-6-7 0-14t0-14" fill="none" ${L} stroke-width="3"/>
    ${olhos(66, 90, 86)}
    <path d="M70 102q8 4 15-2" fill="none" ${L} stroke-width="3.5"/>`,

  // Despertador com sinos azuis.
  despertador: () => `
    ${perna(66, 138, 174, -1)}${perna(96, 138, 174)}
    <circle cx="48" cy="46" r="15" fill="${AZUL}" ${L}/>
    <circle cx="112" cy="46" r="15" fill="${AZUL}" ${L}/>
    <path d="M80 48V36" ${L}/><circle cx="80" cy="32" r="5" fill="${CREME}" ${L} stroke-width="3"/>
    <circle cx="80" cy="96" r="48" fill="${CREME}" ${L}/>
    <circle cx="80" cy="96" r="40" fill="none" stroke="${TINTA}" stroke-width="2"/>
    <path d="M80 60v6M80 126v6M44 96h6M110 96h6" ${L} stroke-width="3"/>
    ${olhos(68, 92, 90)}
    <path d="M73 110q7 4 14 0" fill="none" ${L} stroke-width="3.5"/>
    ${braco('M126 100q14 4 14 22', [140, 126])}`,

  // Lâmpada (ideia!) com base azul e risquinhos de brilho.
  lampada: () => `
    ${perna(70, 140, 174, -1)}${perna(92, 140, 174)}
    <path d="M30 40l-10-8M130 40l10-8M80 14V2M26 76H14M134 76h12" ${L} stroke-width="3.5"/>
    <path d="M80 22c-30 0-46 22-46 44 0 18 10 28 18 38v14h56v-14c8-10 18-20 18-38 0-22-16-44-46-44z" fill="${CREME}" ${L}/>
    <rect x="52" y="118" width="56" height="24" rx="5" fill="${AZUL}" ${L}/>
    <path d="M54 126h52M54 134h52" stroke="${TINTA}" stroke-width="2.4"/>
    ${olhos(68, 92, 66)}
    <path d="M73 88q7 5 14 0" fill="none" ${L} stroke-width="3.5"/>`,
};

// Que sticker aparece em cada tela, e ONDE (dentro do cabeçalho):
//   x:   distância a partir da direita do cabeçalho (ou 'fora': à direita
//        da coluna, usado no Mural, que é uma coluna estreita centrada)
//   rot: inclinação em graus
//   ancora: (opcional) outro elemento em vez do cabeçalho; o sticker fica
//        pendurado no canto de cima, à direita, desse elemento
const POR_TELA = {
  hoje: { desenho: 'despertador', ancora: '.relogio-card', rot: 8 }, // canto do quadro do relógio
  objetivos: { desenho: 'lampada', x: '33%', rot: 5 },
  questoes: { desenho: 'lapis', x: '14%', rot: -4 },
  humor: { desenho: 'caneca', x: '230px', rot: 6 },        // ao lado do botão "Fechar o dia"
  cronograma: { desenho: 'livro', x: '10%', rot: -7 },
  colecao: { desenho: 'livro', x: '46%', rot: 6 },
  amigos: { desenho: 'caneca', x: '2%', rot: -5 },
  mural: { desenho: 'lapis', x: '34%', rot: 6 },          // entre o título e o "Aberto/Fechado"
};

export function posicaoSticker(tela) {
  return POR_TELA[tela] ?? null;
}

export function stickerCantoSVG(tela) {
  const desenho = PERSONAGENS[POR_TELA[tela]?.desenho];
  if (!desenho) return '';
  const corpo = desenho();
  // A borda branca de autocolante é o mesmo desenho, por baixo, com um
  // contorno largo branco (ver .st-borda no CSS).
  return `<svg viewBox="-12 -12 184 212" aria-hidden="true">${DEFS}<g class="st-borda">${corpo}</g><g>${corpo}</g></svg>`;
}
