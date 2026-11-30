// =========================================================
// app-icon.js — o ícone do site: um neurónio.
//
// Azul por padrão. Quando a pessoa escolhe uma cor (tema), o ícone da
// aba do navegador muda para essa cor, e no iPhone o "Adicionar ao ecrã
// principal" usa a cor escolhida nesse momento.
// (No Android o ícone instalado vem dos PNG fixos em assets/, que são
// azuis: o Android não deixa trocar o ícone depois de instalado.)
// =========================================================

// fundo = cor clarinha do tema; tinta = cor forte (a do neurónio).
export const CORES_ICONE = {
  padrao: { fundo: '#e3eeff', tinta: '#1d5fd6' },
  morango: { fundo: '#ffe4ec', tinta: '#9c2f5e' },
  menta: { fundo: '#dcf6ea', tinta: '#1d6b52' },
  lavanda: { fundo: '#ede5ff', tinta: '#5a3ea3' },
  pessego: { fundo: '#ffeadb', tinta: '#934414' },
  ceu: { fundo: '#e1f0ff', tinta: '#1b5b8f' },
};

// O desenho (512×512): corpo da célula com núcleo, dendrites a ramificar
// para cima e para a esquerda, e o axónio a descer até às terminações.
// maskable = versão sem cantos arredondados e com margem extra (o
// Android corta o ícone em círculo/gota).
export function neuronioSVG(tema = 'padrao', { maskable = false } = {}) {
  const { fundo, tinta } = CORES_ICONE[tema] ?? CORES_ICONE.padrao;
  const t = `stroke="${tinta}" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
  const desenho = `
    <g ${t} stroke-width="24">
      <path d="M196 170 L152 96"/><path d="M168 122 L118 104"/>
      <path d="M246 164 L278 84"/><path d="M265 116 L314 98"/>
      <path d="M150 226 L76 212"/><path d="M106 218 L84 168"/>
      <path d="M170 276 L112 330"/><path d="M138 306 L92 300"/>
      <path d="M262 262 C 300 296, 322 322, 350 362"/>
      <path d="M350 362 L404 356"/><path d="M350 362 L382 412"/><path d="M350 362 L338 420"/>
    </g>
    <g fill="${tinta}">
      <circle cx="406" cy="356" r="17"/><circle cx="384" cy="414" r="17"/><circle cx="338" cy="422" r="17"/>
      <circle cx="214" cy="220" r="68"/>
    </g>
    <circle cx="214" cy="220" r="24" fill="${fundo}"/>`;
  return maskable
    ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="${fundo}"/><g transform="translate(74 70) scale(.72)">${desenho}</g></svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="${fundo}"/><g transform="translate(34 30)">${desenho}</g></svg>`;
}

// SVG → PNG (para o iPhone, que não aceita SVG como ícone).
function svgParaPNG(svg, tamanho) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = c.height = tamanho;
      c.getContext('2d').drawImage(img, 0, 0, tamanho, tamanho);
      resolve(c.toDataURL('image/png'));
    };
    img.onerror = reject;
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}

// Troca o ícone da aba e o do iPhone para a cor do tema.
export async function aplicarIcone(tema = 'padrao') {
  if (typeof document === 'undefined') return;
  const svg = neuronioSVG(tema);
  const icone = document.querySelector('link[rel="icon"]');
  if (icone) icone.href = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  const apple = document.querySelector('link[rel="apple-touch-icon"]');
  if (apple) {
    try { apple.href = await svgParaPNG(neuronioSVG(tema, { maskable: true }), 180); } catch { /* fica o azul */ }
  }
}
