// =========================================================
// mascot.js — os mascotes, desenhados em SVG (sem imagens com direitos).
//
// Cada mascote = um "corpo" + uma "cara" partilhada. A cara muda com o humor:
//   'feliz'    → olhos ^ ^ e sorriso aberto (ao concluir um bloco)
//   'foco'     → olhos redondos e sorriso pequeno (a estudar)
//   'dormindo' → olhos fechados e "z z" (nas pausas e fora de horário)
// O corpo usa a cor do tema (var(--mascote)), por isso combina sozinho.
//
// Robô e Dino são a versão "não fofa": sem bochechas, olhos de LED / olhar
// determinado, e cores próprias (não mudam com o tema).
// =========================================================

export const MASCOTES = [
  { id: 'gatinho', nome: 'Gatinho' },
  { id: 'panda', nome: 'Panda' },
  { id: 'cogumelo', nome: 'Cogumelo' },
  { id: 'nuvem', nome: 'Nuvem' },
  { id: 'robo', nome: 'Robô' },
  { id: 'dino', nome: 'Dino' },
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

function zzz(humor) {
  return humor === 'dormindo'
    ? `<text class="zzz" x="94" y="30" font-size="16">z</text><text class="zzz" x="105" y="18" font-size="12">z</text>`
    : '';
}

// Olhos de LED dentro do visor do robô.
function caraRobo(humor) {
  const led = '#5ee6ff';
  if (humor === 'feliz') {
    return `<path d="M39 64q7-11 14 0M67 64q7-11 14 0" fill="none" stroke="${led}" stroke-width="4" stroke-linecap="round"/>
            <path d="M50 72q10 6 20 0" fill="none" stroke="${led}" stroke-width="3" stroke-linecap="round"/>`;
  }
  if (humor === 'dormindo') {
    return `<path d="M40 61h12M68 61h12" stroke="#3a8fa3" stroke-width="4" stroke-linecap="round"/>${zzz(humor)}`;
  }
  return `<rect x="40" y="53" width="12" height="12" rx="2.5" fill="${led}"/><rect x="68" y="53" width="12" height="12" rx="2.5" fill="${led}"/>
          <path d="M52 73h16" stroke="${led}" stroke-width="3" stroke-linecap="round"/>`;
}

// Olhar "determinado" do dino: pálpebra reta por cima dos olhos.
function caraDino(humor) {
  const t = `fill="none" stroke="${TINTA}" stroke-width="3.4" stroke-linecap="round"`;
  if (humor === 'feliz') {
    // Feliz mas "confiante": mesmo olhar determinado + sorriso com dentes.
    return `<circle cx="42" cy="58" r="7.5" fill="#fff" stroke="${TINTA}" stroke-width="2.5"/><circle cx="78" cy="58" r="7.5" fill="#fff" stroke="${TINTA}" stroke-width="2.5"/>
            <circle cx="44" cy="59" r="3.6" fill="${TINTA}"/><circle cx="76" cy="59" r="3.6" fill="${TINTA}"/>
            <path d="M33 50l18 3M87 50l-18 3" ${t}/>
            <path d="M42 89q18 14 36 0z" fill="#3a2c40"/><path d="M48 90l4 5 4-4 4 5 4-5 4 4 4-5z" fill="#fff"/>`;
  }
  if (humor === 'dormindo') {
    return `<path d="M35 58q7 4 14 0M71 58q7 4 14 0" ${t}/><path d="M50 94q10 3 20 0" ${t}/>${zzz(humor)}`;
  }
  return `<circle cx="42" cy="58" r="7.5" fill="#fff" stroke="${TINTA}" stroke-width="2.5"/><circle cx="78" cy="58" r="7.5" fill="#fff" stroke="${TINTA}" stroke-width="2.5"/>
          <circle cx="43" cy="60" r="3.6" fill="${TINTA}"/><circle cx="77" cy="60" r="3.6" fill="${TINTA}"/>
          <path d="M33 52h18M69 52h18" ${t}/>
          <path d="M48 94q14 4 26-3" ${t}/>`;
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
  robo: (h) => `
    <path d="M60 24V12" stroke="${TINTA}" stroke-width="3"/>
    <circle cx="60" cy="10" r="5.5" fill="#ff7a59" ${LINHA}/>
    <rect x="9" y="52" width="12" height="28" rx="4" fill="#8e9aa6" ${LINHA}/>
    <rect x="99" y="52" width="12" height="28" rx="4" fill="#8e9aa6" ${LINHA}/>
    <rect x="18" y="24" width="84" height="82" rx="16" fill="#b9c4ce" ${LINHA}/>
    <rect x="28" y="38" width="64" height="44" rx="10" fill="#263039" stroke="${TINTA}" stroke-width="2.5"/>
    <rect x="44" y="88" width="32" height="10" rx="3" fill="#8e9aa6" stroke="${TINTA}" stroke-width="2"/>
    <path d="M52 88v10M60 88v10M68 88v10" stroke="${TINTA}" stroke-width="2"/>
    <circle cx="28" cy="94" r="3" fill="#8e9aa6"/><circle cx="92" cy="94" r="3" fill="#8e9aa6"/>
    ${caraRobo(h)}`,
  dino: (h) => `
    <path d="M34 36L42 12L54 30ZM52 28L62 6L72 28ZM70 30L82 12L88 38Z" fill="#4f8a5b" ${LINHA}/>
    <ellipse cx="60" cy="68" rx="46" ry="40" fill="#7fb685" ${LINHA}/>
    <ellipse cx="60" cy="86" rx="30" ry="17" fill="#a9d49c"/>
    <circle cx="53" cy="80" r="2.6" fill="${TINTA}"/><circle cx="67" cy="80" r="2.6" fill="${TINTA}"/>
    <path d="M20 66l8 4M18 76l9 1M100 66l-8 4M102 76l-9 1" stroke="#4f8a5b" stroke-width="3" stroke-linecap="round"/>
    ${caraDino(h)}`,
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
