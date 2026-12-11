// =========================================================
// sw.js — service worker: faz o site abrir mesmo SEM internet.
//
// Como funciona, em resumo:
//  1) "install": guarda numa cache todos os ficheiros do site.
//  2) "fetch": cada vez que o site pede um ficheiro, este código decide
//     de onde ele vem:
//       - ficheiros do próprio site → tenta a internet primeiro (para ter
//         sempre a versão mais nova); se falhar, usa a cópia guardada;
//       - fontes do Google e a biblioteca do Supabase → usa a cópia
//         guardada se existir (quase nunca mudam);
//       - pedidos ao Supabase (login, dados) → NUNCA guarda; vão sempre
//         à internet. Sem internet, o sync.js já lida com isso.
//
// IMPORTANTE: ao mudar a lista de ficheiros, aumenta o número da VERSAO.
// =========================================================

const VERSAO = 'estudinho-v28';

// Caminhos relativos a este ficheiro: funcionam em localhost e em
// juliaramalhoB.github.io/tdah-helpsite/.
const ARQUIVOS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'assets/icon.svg',
  'assets/icon-192.png',
  'assets/icon-512.png',
  'css/tokens.css',
  'css/layout.css',
  'css/components.css',
  'css/screens.css',
  'css/questions.css',
  'css/mood.css',
  'css/collection.css',
  'css/goals.css',
  'css/dark.css',
  'css/floating.css',
  'css/friends.css',
  'css/mural.css',
  'css/mobile.css',
  'js/alerts.js',
  'js/app-icon.js',
  'js/auth.js',
  'js/backup.js',
  'js/chart.js',
  'js/collection.js',
  'js/config.js',
  'js/corner-stickers.js',
  'js/counter.js',
  'js/csv.js',
  'js/editor.js',
  'js/face-picker.js',
  'js/feed.js',
  'js/floating.js',
  'js/friends-screen.js',
  'js/invites.js',
  'js/goals.js',
  'js/i18n.js',
  'js/i18n-en.js',
  'js/goals-screen.js',
  'js/guide.js',
  'js/main.js',
  'js/mascot.js',
  'js/messages.js',
  'js/mood.js',
  'js/mural-screen.js',
  'js/pixels.js',
  'js/profile.js',
  'js/questions.js',
  'js/rewards.js',
  'js/schedule.js',
  'js/social.js',
  'js/storage.js',
  'js/supabase.js',
  'js/sync.js',
  'js/time.js',
  'js/timer.js',
  'js/today.js',
  'js/ui.js',
];

const EXTERNOS_GUARDAVEIS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net'];

self.addEventListener('install', (evento) => {
  // cache: 'reload' = buscar ao servidor, ignorando a cache normal do
  // navegador (o GitHub Pages manda guardar os ficheiros 10 minutos, e
  // sem isto a versão nova podia guardar cópias velhas).
  evento.waitUntil(caches.open(VERSAO).then((cache) =>
    cache.addAll(ARQUIVOS.map((a) => new Request(a, { cache: 'reload' })))));
  self.skipWaiting(); // a versão nova assume logo, sem esperar fechar abas
});

self.addEventListener('activate', (evento) => {
  // Apaga caches de versões antigas.
  evento.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== VERSAO).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (evento) => {
  const pedido = evento.request;
  if (pedido.method !== 'GET') return; // POST/PATCH (ex.: guardar no Supabase) passam direto
  const url = new URL(pedido.url);

  if (url.origin === self.location.origin) {
    evento.respondWith(redePrimeiro(pedido));
  } else if (EXTERNOS_GUARDAVEIS.includes(url.hostname)) {
    evento.respondWith(cachePrimeiro(pedido));
  }
  // Tudo o resto (Supabase...) segue normalmente pela internet.
});

async function redePrimeiro(pedido) {
  const cache = await caches.open(VERSAO);
  try {
    // cache: 'no-cache' = pergunta sempre ao servidor se há versão nova
    // (se não houver, ele responde "igual" num instante). Assim uma
    // atualização aparece logo, sem esperar os 10 min do GitHub.
    const resposta = await fetch(pedido.url, { cache: 'no-cache' });
    if (resposta.ok) cache.put(pedido, resposta.clone());
    return resposta;
  } catch {
    // Sem internet: usa a cópia. Para páginas (navegação), devolve o index.
    const guardado = await cache.match(pedido, { ignoreSearch: true });
    if (guardado) return guardado;
    if (pedido.mode === 'navigate') return cache.match('index.html');
    throw new Error('Sem internet e sem cópia guardada.');
  }
}

async function cachePrimeiro(pedido) {
  const cache = await caches.open(VERSAO);
  const guardado = await cache.match(pedido);
  if (guardado) return guardado;
  const resposta = await fetch(pedido);
  // "opaque" = resposta de outro site sem CORS (ex.: fontes): ainda dá para guardar.
  if (resposta.ok || resposta.type === 'opaque') cache.put(pedido, resposta.clone());
  return resposta;
}
