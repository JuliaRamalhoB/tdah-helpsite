// =========================================================
// mascot.js — os mascotes, desenhados em SVG (sem imagens com direitos).
//
// Cada mascote = um "corpo" + uma "cara" partilhada. A cara muda com o humor:
//   'feliz'    → olhos ^ ^ e sorriso aberto (ao concluir um bloco)
//   'foco'     → olhos redondos e sorriso pequeno (a estudar)
//   'dormindo' → olhos fechados e "z z" (nas pausas e fora de horário)
// O corpo usa a cor do tema (var(--mascote)), por isso combina sozinho.
// =========================================================

export const MASCOTES = [
  { id: 'gatinho', nome: 'Gatinho' },
  { id: 'panda', nome: 'Panda' },
  { id: 'cogumelo', nome: 'Cogumelo' },
  { id: 'nuvem', nome: 'Nuvem' },
];

const TINTA = '#3a2c40';
const LINHA = `stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"`;

// dy = deslocamento vertical da cara; corOlhos = branco no panda (olhos nas manchas)
function cara(humor, dy = 0, corOlhos = TINTA) {
  const y = 66 + dy;
  const t = `fill="none" stroke="${corOlhos}" stroke-width="3.2" stroke-linecap="round"`;
  const boca = `fill="none" stroke="${TINTA}" stroke-width="3" stroke-linecap="round"`;
  let olhos;
  let sorriso;
  if (humor === 'feliz') {
    olhos = `<path d="M41 ${y + 2} q5 -8 10 0" ${t}/><path d="M69 ${y + 2} q5 -8 10 0" ${t}/>`;
    sorriso = `<path d="M52 ${y + 9} q8 9 16 0 z" fill="#ff8fab" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"/>`;
  } else if (humor === 'dormindo') {
    olhos = `<path d="M41 ${y} q5 5 10 0" ${t}/><path d="M69 ${y} q5 5 10 0" ${t}/>`;
    sorriso = `<circle cx="60" cy="${y + 11}" r="2.6" fill="${TINTA}"/>`;
  } else {
    const brilho = corOlhos === TINTA ? '#fff' : TINTA;
    olhos = `<circle cx="46" cy="${y}" r="4.6" fill="${corOlhos}"/><circle cx="74" cy="${y}" r="4.6" fill="${corOlhos}"/>
             <circle cx="47.6" cy="${y - 1.6}" r="1.4" fill="${brilho}"/><circle cx="75.6" cy="${y - 1.6}" r="1.4" fill="${brilho}"/>`;
    sorriso = `<path d="M54 ${y + 9} q3 3.5 6 0 q3 3.5 6 0" ${boca}/>`;
  }
  const bochechas = `<ellipse cx="36" cy="${y + 9}" rx="6" ry="3.6" fill="#ff9db8" opacity=".6"/>
                     <ellipse cx="84" cy="${y + 9}" rx="6" ry="3.6" fill="#ff9db8" opacity=".6"/>`;
  const zzz = humor === 'dormindo'
    ? `<text class="zzz" x="92" y="30" font-size="16">z</text><text class="zzz" x="103" y="18" font-size="12">z</text>`
    : '';
  return bochechas + olhos + sorriso + zzz;
}

const CORPOS = {
  gatinho: (h) => `
    <path d="M26 54 L30 16 L54 36 Z" fill="var(--mascote)" ${LINHA}/>
    <path d="M94 54 L90 16 L66 36 Z" fill="var(--mascote)" ${LINHA}/>
    <path d="M33 40 L34 26 L44 34 Z M87 40 L86 26 L76 34 Z" fill="#ffb3c8"/>
    <ellipse cx="60" cy="70" rx="42" ry="35" fill="var(--mascote)" ${LINHA}/>
    <path d="M12 70 l14 2 M12 79 l14 -2 M108 70 l-14 2 M108 79 l-14 -2" stroke="${TINTA}" stroke-width="2.4" stroke-linecap="round"/>
    ${cara(h)}`,
  panda: (h) => `
    <circle cx="30" cy="38" r="13" fill="${TINTA}"/>
    <circle cx="90" cy="38" r="13" fill="${TINTA}"/>
    <ellipse cx="60" cy="70" rx="42" ry="36" fill="#fff" ${LINHA}/>
    <ellipse cx="45" cy="66" rx="10" ry="12" transform="rotate(25 45 66)" fill="${TINTA}"/>
    <ellipse cx="75" cy="66" rx="10" ry="12" transform="rotate(-25 75 66)" fill="${TINTA}"/>
    ${cara(h, 0, '#fff')}`,
  cogumelo: (h) => `
    <rect x="30" y="50" width="60" height="56" rx="24" fill="#fff6e8" ${LINHA}/>
    <path d="M10 60 Q10 12 60 12 Q110 12 110 60 Q60 70 10 60 Z" fill="var(--acento)" ${LINHA}/>
    <circle cx="38" cy="34" r="7" fill="#fff"/><circle cx="66" cy="24" r="5" fill="#fff"/>
    <circle cx="86" cy="42" r="6.5" fill="#fff"/><circle cx="56" cy="46" r="4" fill="#fff"/>
    ${cara(h, 14)}`,
  nuvem: (h) => `
    <path d="M30 100 Q8 100 10 80 Q10 60 30 60 Q30 34 56 36 Q70 20 88 36 Q112 38 110 62 Q118 76 108 92 Q102 100 90 100 Z" fill="#fff" ${LINHA}/>
    <path d="M30 100 Q8 100 10 80" fill="none" stroke="var(--acento)" stroke-width="5" stroke-linecap="round" opacity=".7"/>
    ${cara(h, 8)}`,
};

// Devolve o SVG como texto. "rotulo" vira o texto alternativo (acessibilidade).
export function mascoteSVG(tipo = 'gatinho', humor = 'foco', { classe = '', rotulo = '' } = {}) {
  const corpo = CORPOS[tipo] ?? CORPOS.gatinho;
  const aria = rotulo ? `role="img" aria-label="${rotulo}"` : 'aria-hidden="true"';
  return `<svg class="mascote ${classe}" viewBox="0 0 120 120" ${aria}>${corpo(humor)}</svg>`;
}
