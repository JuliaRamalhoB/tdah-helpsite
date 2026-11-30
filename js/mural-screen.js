// =========================================================
// mural-screen.js — a tela "Mural": publicar o dia e ver o dos amigos.
//
// Estética: mural de rede social adolescente dos anos 2010 (fundo escuro
// cheio de rabiscos neon, posts como recortes colados, "humor do dia").
// Regras: publicar é sempre livre; VER o mural só nas 2 aberturas do dia
// (ver feed.js). Enquanto está aberto, mostra quanto tempo falta.
// =========================================================

import {
  acessoDeHoje, usarAbertura, resumoDeHoje, publicar, carregarMural, apagarPublicacao, haQuanto,
} from './feed.js';
import { formatMinutos } from './social.js';
import { mascoteSVG } from './mascot.js';
import { esc, toast, confete } from './ui.js';
import { formatCountdown } from './time.js';
import { getEstado, aoMudar } from './storage.js';

const MAX_TEXTO = 280;

// "MURAL" com cada letra de uma cor neon, ligeiramente torta.
function tituloNeon(texto) {
  return [...texto].map((l, i) => `<span style="--i:${i}">${esc(l)}</span>`).join('');
}

function chipsResumo(r) {
  const chips = [];
  if (r.minutos) chips.push(`⏱ ${formatMinutos(r.minutos)}`);
  if (r.blocos) chips.push(`⭐ ${r.blocos} ${r.blocos === 1 ? 'bloco' : 'blocos'}`);
  if (r.questoes) chips.push(`✏️ ${r.questoes} questões${r.acerto !== null && r.acerto !== undefined ? ` (${r.acerto}%)` : ''}`);
  return chips;
}

function htmlPost(p, indice) {
  const resumo = chipsResumo({ minutos: p.resumo_minutos, blocos: p.resumo_blocos, questoes: p.resumo_questoes, acerto: p.resumo_acerto });
  const humor = p.produtivo === true
    ? '<span class="post-humor post-humor--sim">humor: produtivo 🔥</span>'
    : p.produtivo === false ? '<span class="post-humor post-humor--nao">humor: não rolou 💤</span>' : '';
  return `
    <li class="post" style="--inclina:${indice % 2 ? 0.6 : -0.6}deg">
      <div class="post-foto">${mascoteSVG(p.mascote, p.produtivo === false ? 'dormindo' : 'feliz')}</div>
      <div class="post-corpo">
        <header class="post-topo">
          <strong class="post-nome">${esc(p.nome)}</strong>
          <span class="post-quando">${esc(haQuanto(p.criado_em))}</span>
          ${p.minha ? `<button type="button" class="post-apagar" data-apagar="${esc(p.id)}">apagar</button>` : ''}
        </header>
        ${humor}
        <p class="post-texto">${esc(p.texto)}</p>
        ${resumo.length ? `<ul class="post-resumo">${resumo.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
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
        <h1 class="mural-titulo" aria-label="Mural">${tituloNeon('MURAL')}</h1>
        <p class="mural-sub">o que rolou no estudo da galera hoje</p>
      </header>

      <div class="mural-grid">
        <form class="mural-postar" data-form novalidate>
          <span class="mural-fita">postar</span>
          <div class="postar-topo">
            <div class="post-foto post-foto--pequena">${mascoteSVG(perfil?.mascote, 'feliz')}</div>
            <strong>${esc(perfil?.nome ?? '')}</strong>
          </div>
          <textarea name="texto" rows="4" maxlength="${MAX_TEXTO}" placeholder="O que você estudou hoje? Conta aí ✨" aria-label="Texto da publicação"></textarea>
          <div class="postar-humor" role="radiogroup" aria-label="Humor do dia (opcional)">
            <span>humor do dia:</span>
            <button type="button" role="radio" aria-checked="false" data-humor="sim">produtivo 🔥</button>
            <button type="button" role="radio" aria-checked="false" data-humor="nao">não rolou 💤</button>
          </div>
          <label class="postar-resumo">
            <input type="checkbox" name="resumo" checked>
            <span>Juntar o resumo de hoje <span class="postar-resumo-chips" data-resumo></span></span>
          </label>
          <div class="postar-rodape">
            <span class="postar-conta" data-conta>0/${MAX_TEXTO}</span>
            <button class="mural-botao" type="submit">Postar!</button>
          </div>
        </form>

        <div class="mural-feed" data-feed aria-live="polite"></div>
      </div>
    </section>`;

  const $ = (s) => el.querySelector(s);
  const form = $('[data-form]');

  // ---------- Compositor ----------
  function desenharResumo() {
    const chips = chipsResumo(resumoDeHoje());
    $('[data-resumo]').textContent = chips.length ? `(${chips.join(' · ')})` : '(ainda vazio hoje)';
  }

  form.addEventListener('input', () => {
    $('[data-conta]').textContent = `${form.elements.texto.value.length}/${MAX_TEXTO}`;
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
    const texto = form.elements.texto.value.trim();
    if (!texto) { form.elements.texto.focus(); toast('Escreve alguma coisinha antes de postar 🙂'); return; }
    const botao = form.querySelector('[type="submit"]');
    botao.disabled = true;
    try {
      await publicar({ texto, produtivo, resumo: form.elements.resumo.checked ? resumoDeHoje() : null });
      form.reset();
      produtivo = null;
      form.querySelectorAll('[data-humor]').forEach((x) => x.setAttribute('aria-checked', 'false'));
      $('[data-conta]').textContent = `0/${MAX_TEXTO}`;
      if (getEstado().config.animacoes) confete(24);
      toast(acessoDeHoje().ativa ? 'Postado! ✨' : 'Postado! Os amigos veem quando abrirem o mural ✨');
      if (acessoDeHoje().ativa) carregar(true);
    } catch (erro) {
      console.warn(erro);
      toast(erro.message === 'limite_diario'
        ? 'Já postaste 10 vezes nas últimas 24 h. Volta amanhã 💛'
        : 'Não consegui postar agora. Confere a internet e tenta de novo.', 4000);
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
      $('[data-feed]').innerHTML = `<div class="mural-aviso">Não consegui carregar o mural agora.
        Confere a internet${String(erro?.message ?? '').includes('estudinho_feed') ? ' (ou falta correr o publicacoes.sql no Supabase)' : ''}.</div>`;
    }
  }

  function desenharCadeado(acesso) {
    const disponivel = acesso.aberturas.find((a) => a.liberada && !a.usada);
    $('[data-feed]').innerHTML = `
      <div class="mural-cadeado">
        <div class="cadeado-icone" aria-hidden="true">🔒</div>
        <h2>O mural está fechado</h2>
        <p>Ele abre 2 vezes por dia, 10 minutos de cada vez, para o foco continuar nos estudos.</p>
        <ul class="cadeado-aberturas">
          ${acesso.aberturas.map((a) => `
            <li class="${a.usada ? 'usada' : a.liberada ? 'liberada' : ''}">
              <strong>${a.usada ? '✓' : a.liberada ? '🔓' : '🔒'} ${esc(a.titulo)}</strong>
              <span>${a.usada ? 'já usada hoje' : esc(a.dica)}</span>
            </li>`).join('')}
        </ul>
        ${disponivel
          ? `<button type="button" class="mural-botao" data-abrir="${disponivel.id}">Abrir o mural (10 min)</button>`
          : `<p class="cadeado-nota">${acesso.aberturas.every((a) => a.usada) ? 'As 2 aberturas de hoje já foram. Amanhã tem mais 🌙' : 'Enquanto isso, dá para postar ali ao lado.'}</p>`}
      </div>`;
  }

  function desenharFeed() {
    const acesso = acessoDeHoje();
    if (!acesso.ativa) { desenharCadeado(acesso); return; }
    const restante = Math.max(0, Math.round((acesso.ativa.ateMs - Date.now()) / 1000));
    $('[data-feed]').innerHTML = `
      <div class="mural-tempo">mural aberto · fecha em <strong data-restante>${formatCountdown(restante)}</strong></div>
      ${posts.length ? `<ul class="posts">${posts.map(htmlPost).join('')}</ul>` : `
        <div class="mural-aviso">Ninguém postou ainda. Seja a primeira pessoa! ✨<br>
          <small>Só aparecem posts seus e dos seus amigos (aba Amigos).</small></div>`}
      ${haMais ? '<button type="button" class="mural-botao mural-botao--claro" data-mais>Ver mais antigos</button>' : ''}`;
  }

  // A cada segundo: atualiza o relógio "fecha em", e redesenha quando o
  // mural abre ou fecha (ou quando uma abertura fica liberada).
  function tique() {
    const acesso = acessoDeHoje();
    const chave = JSON.stringify(acesso.aberturas.map((a) => [a.liberada, a.usada, a.ativa]));
    if (chave !== chaveAcesso) {
      chaveAcesso = chave;
      if (acesso.ativa && !ultimaCarga) { $('[data-feed]').innerHTML = '<div class="mural-aviso">Carregando…</div>'; carregar(true); } else desenharFeed();
      return;
    }
    if (acesso.ativa) {
      const el2 = $('[data-restante]');
      if (el2) el2.textContent = formatCountdown(Math.max(0, Math.round((acesso.ativa.ateMs - Date.now()) / 1000)));
      // Com o mural aberto, busca posts novos a cada minuto.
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
        toast('Não consegui apagar agora 😕');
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
