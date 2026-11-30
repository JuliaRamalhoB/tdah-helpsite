// =========================================================
// mural-screen.js — a tela "Mural": publicar o dia e ver o dos amigos.
//
// Visual: feed limpo de rede social (uma coluna, posts separados por
// linhas finas), com as cores do tema e o modo noturno do resto do site.
// Regras: publicar é sempre livre; VER o mural só nas 2 aberturas do dia
// (ver feed.js). Enquanto está aberto, mostra quanto tempo falta.
// =========================================================

import {
  acessoDeHoje, usarAbertura, resumoDeHoje, publicar, carregarMural, apagarPublicacao, haQuanto,
} from './feed.js';
import { formatMinutos } from './social.js';
import { mascoteSVG } from './mascot.js';
import { esc, toast } from './ui.js';
import { formatCountdown } from './time.js';
import { getEstado, aoMudar } from './storage.js';

const MAX_TEXTO = 280;

// Ícones pequenos de traço, desenhados aqui (só o mural usa).
const ICONE_CADEADO = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>';
const ICONE_OK = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

// "2h30 · 3 blocos · 30 questões (83%)"
function textoResumo(r) {
  const partes = [];
  if (r.minutos) partes.push(formatMinutos(r.minutos));
  if (r.blocos) partes.push(`${r.blocos} ${r.blocos === 1 ? 'bloco' : 'blocos'}`);
  if (r.questoes) partes.push(`${r.questoes} questões${r.acerto !== null && r.acerto !== undefined ? ` (${r.acerto}%)` : ''}`);
  return partes.join(' · ');
}

function htmlPost(p) {
  const resumo = textoResumo({ minutos: p.resumo_minutos, blocos: p.resumo_blocos, questoes: p.resumo_questoes, acerto: p.resumo_acerto });
  const humor = p.produtivo === true
    ? '<span class="post-humor post-humor--sim">Produtivo</span>'
    : p.produtivo === false ? '<span class="post-humor post-humor--nao">Não rolou</span>' : '';
  return `
    <li class="post">
      <div class="post-avatar">${mascoteSVG(p.mascote, 'feliz')}</div>
      <div class="post-corpo">
        <header class="post-topo">
          <strong class="post-nome">${esc(p.nome)}</strong>
          <span class="post-quando">· ${esc(haQuanto(p.criado_em))}</span>
          ${p.minha ? `<button type="button" class="post-apagar" data-apagar="${esc(p.id)}">Apagar</button>` : ''}
        </header>
        <p class="post-texto">${esc(p.texto)}</p>
        ${humor || resumo ? `<div class="post-meta">${humor}${resumo ? `<span class="post-resumo">${esc(resumo)}</span>` : ''}</div>` : ''}
      </div>
    </li>`;
}

export function montarMural(el) {
  let ativa = true;
  let produtivo = null;      // true | false | null
  let posts = [];
  let haMais = false;
  let chaveAcesso = '';      // para só redesenhar o feed quando o acesso muda
  let ultimaCarga = 0;

  const { perfil } = getEstado();

  el.innerHTML = `
    <section class="mural">
      <header class="mural-topo">
        <div>
          <p class="eyebrow">estudar junto</p>
          <h1>Mural</h1>
        </div>
        <span class="mural-estado" data-estado></span>
      </header>

      <div class="mural-coluna">
        <form class="mural-postar" data-form novalidate>
          <div class="post-avatar">${mascoteSVG(perfil?.mascote, 'feliz')}</div>
          <div class="postar-corpo">
            <textarea name="texto" rows="2" maxlength="${MAX_TEXTO}" placeholder="O que você estudou hoje?" aria-label="Texto da publicação"></textarea>
            <div class="postar-opcoes">
              <div class="postar-humor" role="radiogroup" aria-label="Como foi o dia (opcional)">
                <button type="button" role="radio" aria-checked="false" data-humor="sim">Produtivo</button>
                <button type="button" role="radio" aria-checked="false" data-humor="nao">Não rolou</button>
              </div>
              <label class="postar-resumo" title="Junta os números de hoje ao post">
                <input type="checkbox" name="resumo" checked>
                <span>Resumo do dia <span class="postar-resumo-texto" data-resumo></span></span>
              </label>
            </div>
            <div class="postar-rodape">
              <span class="postar-conta" data-conta>0/${MAX_TEXTO}</span>
              <button class="botao" type="submit">Publicar</button>
            </div>
          </div>
        </form>

        <div class="mural-feed" data-feed aria-live="polite"></div>
      </div>
    </section>`;

  const $ = (s) => el.querySelector(s);
  const form = $('[data-form]');
  const textarea = form.elements.texto;

  // ---------- Compositor ----------
  function desenharResumo() {
    const texto = textoResumo(resumoDeHoje());
    $('[data-resumo]').textContent = texto ? `(${texto})` : '(ainda vazio hoje)';
  }

  form.addEventListener('input', () => {
    $('[data-conta]').textContent = `${textarea.value.length}/${MAX_TEXTO}`;
    // A caixa cresce com o texto, como nas redes sociais.
    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight}px`;
  });

  form.addEventListener('click', (e) => {
    const b = e.target.closest('[data-humor]');
    if (!b) return;
    const valor = b.dataset.humor === 'sim';
    produtivo = produtivo === valor ? null : valor; // clicar de novo desmarca
    form.querySelectorAll('[data-humor]').forEach((x) => {
      x.setAttribute('aria-checked', String(produtivo !== null && (x.dataset.humor === 'sim') === produtivo));
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const texto = textarea.value.trim();
    if (!texto) { textarea.focus(); toast('Escreve alguma coisa antes de publicar.'); return; }
    const botao = form.querySelector('[type="submit"]');
    botao.disabled = true;
    try {
      await publicar({ texto, produtivo, resumo: form.elements.resumo.checked ? resumoDeHoje() : null });
      form.reset();
      textarea.style.height = '';
      produtivo = null;
      form.querySelectorAll('[data-humor]').forEach((x) => x.setAttribute('aria-checked', 'false'));
      $('[data-conta]').textContent = `0/${MAX_TEXTO}`;
      const aberto = Boolean(acessoDeHoje().ativa);
      toast(aberto ? 'Publicado.' : 'Publicado. Os amigos veem quando abrirem o mural.');
      if (aberto) carregar(true);
    } catch (erro) {
      console.warn(erro);
      toast(erro.message === 'limite_diario'
        ? 'Já publicaste 10 vezes nas últimas 24 h. Volta amanhã.'
        : 'Não consegui publicar agora. Confere a internet e tenta de novo.', 4000);
    } finally {
      botao.disabled = false;
    }
  });

  // ---------- Feed (com cadeado) ----------
  async function carregar(doZero) {
    try {
      const novos = await carregarMural(doZero || !posts.length ? null : posts[posts.length - 1].criado_em);
      if (!ativa) return;
      posts = doZero ? novos : [...posts, ...novos];
      haMais = novos.length === 30;
      ultimaCarga = Date.now();
      desenharFeed();
    } catch (erro) {
      console.warn('mural:', erro);
      if (!ativa) return;
      $('[data-feed]').innerHTML = `<p class="mural-vazio">Não consegui carregar o mural agora.
        Confere a internet${String(erro?.message ?? '').includes('estudinho_feed') ? ' (ou falta correr o publicacoes.sql no Supabase)' : ''}.</p>`;
    }
  }

  function desenharEstado(acesso) {
    const estado = $('[data-estado]');
    if (acesso.ativa) {
      const s = Math.max(0, Math.round((acesso.ativa.ateMs - Date.now()) / 1000));
      estado.className = 'mural-estado mural-estado--aberto';
      estado.innerHTML = `Aberto · fecha em <strong data-restante>${formatCountdown(s)}</strong>`;
    } else {
      estado.className = 'mural-estado';
      estado.textContent = 'Fechado';
    }
  }

  function desenharCadeado(acesso) {
    const disponivel = acesso.aberturas.find((a) => a.liberada && !a.usada);
    const todasUsadas = acesso.aberturas.every((a) => a.usada);
    $('[data-feed]').innerHTML = `
      <div class="mural-fechado">
        <span class="mural-fechado-icone">${ICONE_CADEADO}</span>
        <h2>O mural abre 2 vezes por dia</h2>
        <p class="suave">10 minutos de cada vez, para o foco ficar nos estudos. Publicar está sempre liberado.</p>
        <ul class="aberturas">
          ${acesso.aberturas.map((a) => `
            <li class="abertura ${a.usada ? 'abertura--usada' : a.liberada ? 'abertura--liberada' : ''}">
              <span class="abertura-icone">${a.usada || a.liberada ? ICONE_OK : ICONE_CADEADO}</span>
              <span class="abertura-texto"><strong>${esc(a.titulo)}</strong>
                <span>${a.usada ? 'Já usada hoje' : a.liberada ? 'Liberada' : esc(a.dica)}</span></span>
            </li>`).join('')}
        </ul>
        ${disponivel
          ? `<button type="button" class="botao" data-abrir="${disponivel.id}">Abrir o mural · 10 min</button>`
          : `<p class="suave mural-nota">${todasUsadas ? 'As 2 aberturas de hoje já foram. Amanhã tem mais.' : 'Assim que uma abertura for liberada, o botão aparece aqui.'}</p>`}
      </div>`;
  }

  function desenharFeed() {
    const acesso = acessoDeHoje();
    desenharEstado(acesso);
    if (!acesso.ativa) { desenharCadeado(acesso); return; }
    $('[data-feed]').innerHTML = posts.length
      ? `<ul class="posts">${posts.map(htmlPost).join('')}</ul>
         ${haMais ? '<button type="button" class="botao botao--fantasma mural-mais" data-mais>Ver publicações mais antigas</button>' : ''}`
      : `<p class="mural-vazio">Ainda não há publicações. Aparecem aqui as suas e as dos seus amigos (aba Amigos).</p>`;
  }

  // A cada segundo: atualiza o "fecha em", e redesenha quando o mural
  // abre ou fecha (ou quando uma abertura fica liberada).
  function tique() {
    const acesso = acessoDeHoje();
    const chave = JSON.stringify(acesso.aberturas.map((a) => [a.liberada, a.usada, a.ativa]));
    if (chave !== chaveAcesso) {
      chaveAcesso = chave;
      if (acesso.ativa && !ultimaCarga) {
        desenharEstado(acesso);
        $('[data-feed]').innerHTML = '<p class="mural-vazio">Carregando…</p>';
        carregar(true);
      } else {
        desenharFeed();
      }
      return;
    }
    if (acesso.ativa) {
      const restante = $('[data-restante]');
      if (restante) restante.textContent = formatCountdown(Math.max(0, Math.round((acesso.ativa.ateMs - Date.now()) / 1000)));
      // Com o mural aberto, busca publicações novas a cada minuto.
      if (Date.now() - ultimaCarga > 60 * 1000) carregar(true);
    }
  }

  el.addEventListener('click', async (e) => {
    const abrir = e.target.closest('[data-abrir]');
    if (abrir) { usarAbertura(abrir.dataset.abrir); ultimaCarga = 0; chaveAcesso = ''; tique(); return; }
    if (e.target.closest('[data-mais]')) { carregar(false); return; }
    const apagar = e.target.closest('[data-apagar]');
    if (apagar && confirm('Apagar esta publicação?')) {
      try {
        await apagarPublicacao(apagar.dataset.apagar);
        posts = posts.filter((p) => p.id !== apagar.dataset.apagar);
        desenharFeed();
        toast('Publicação apagada.');
      } catch {
        toast('Não consegui apagar agora.');
      }
    }
  });

  desenharResumo();
  tique();
  const temporizador = setInterval(tique, 1000);
  // Marcou um bloco noutra tela/computador? O resumo e a abertura "metade" mudam.
  const pararEstado = aoMudar(() => { desenharResumo(); });

  return () => {
    ativa = false;
    clearInterval(temporizador);
    pararEstado();
  };
}
