// =========================================================
// mural-screen.js — a tela "Mural": publicar o dia e ver o dos amigos.
//
// Visual: feed limpo de rede social (uma coluna, posts separados por
// linhas finas), com as cores do tema e o modo noturno do resto do site.
//
// Expressões: o avatar de cada post é o mascote de quem escreveu, com a
// cara (olhos + boca) que a pessoa escolheu ao publicar. As reações são o
// mascote de quem reage, também com olhos + boca à escolha, e podem levar
// uma resposta em texto.
//
// Regras: publicar é sempre livre; VER o mural só nas 2 aberturas do dia
// (ver feed.js). Enquanto está aberto, mostra quanto tempo falta.
// =========================================================

import { t } from './i18n.js';
import {
  acessoDeHoje, usarAbertura, resumoDeHoje, produtividadeDeHoje,
  publicar, carregarMural, apagarPublicacao, reagir, tirarReacao, haQuanto,
} from './feed.js';
import { formatMinutos } from './social.js';
import { mascoteSVG, OLHOS_PADRAO, BOCA_PADRAO } from './mascot.js';
import { seletorCaraHTML, lerCliquePeca } from './face-picker.js';
import { ESCALAS } from './mood.js';
import { esc, toast } from './ui.js';
import { formatCountdown } from './time.js';
import { getEstado, aoMudar } from './storage.js';

const MAX_TEXTO = 280;
const MAX_RESPOSTA = 200;

const ICONE_CADEADO = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>';
const ICONE_OK = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

// "Rendeu! · 2h30 · 3 blocos · 30 questões (83%)"
function textoResumo(r) {
  const partes = [];
  if (r.produtividade) partes.push(ESCALAS.produtividade.rotulos[r.produtividade - 1]);
  if (r.minutos) partes.push(formatMinutos(r.minutos));
  if (r.blocos) partes.push(`${r.blocos} ${r.blocos === 1 ? 'bloco' : 'blocos'}`);
  if (r.questoes) partes.push(`${r.questoes} questões${r.acerto !== null && r.acerto !== undefined ? ` (${r.acerto}%)` : ''}`);
  return partes.join(' · ');
}

const cara = (mascote, olhos, boca, classe = '') =>
  mascoteSVG(mascote, 'feliz', { olhos: olhos || OLHOS_PADRAO, boca: boca || BOCA_PADRAO, classe });

export function montarMural(el) {
  const { perfil } = getEstado();
  let ativa = true;
  let posts = [];
  let haMais = false;
  let chaveAcesso = '';      // para só redesenhar o feed quando o acesso muda
  let ultimaCarga = 0;

  // Expressão do MEU post (lembrada enquanto a tela está aberta).
  const minhaCara = { olhos: OLHOS_PADRAO, boca: BOCA_PADRAO };
  let escolhendoCara = false;

  // Reação a ser montada (só uma de cada vez).
  let reagindo = null;       // { id, olhos, boca, texto, jaTinha }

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
          <button type="button" class="post-avatar post-avatar--botao" data-mudar-cara title="Escolher a cara do seu mascote" aria-label="Escolher a cara do seu mascote"></button>
          <div class="postar-corpo">
            <textarea name="texto" rows="2" maxlength="${MAX_TEXTO}" placeholder="O que você estudou hoje?" aria-label="Texto da publicação"></textarea>
            <div data-seletor-post hidden></div>
            <!-- Quem publica decide: com isto desmarcado, o post leva só o texto. -->
            <label class="postar-resumo" title="Desmarque para publicar só o texto">
              <input type="checkbox" name="resumo" checked>
              <span>Mostrar o que fiz hoje <span class="postar-resumo-texto" data-resumo></span></span>
            </label>
            <div class="postar-rodape">
              <button type="button" class="link-cara" data-mudar-cara>Mudar a cara</button>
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
  function desenharMinhaCara() {
    $('.post-avatar--botao').innerHTML = cara(perfil?.mascote, minhaCara.olhos, minhaCara.boca);
    const seletor = $('[data-seletor-post]');
    seletor.hidden = !escolhendoCara;
    seletor.innerHTML = escolhendoCara ? seletorCaraHTML({ mascote: perfil?.mascote, ...minhaCara }) : '';
    form.querySelector('.link-cara').textContent = escolhendoCara ? 'Pronto' : 'Mudar a cara';
  }

  function resumoAtual() {
    return { ...resumoDeHoje(), produtividade: produtividadeDeHoje() };
  }

  function desenharResumo() {
    const texto = textoResumo(resumoAtual());
    $('[data-resumo]').textContent = texto ? `(${texto})` : '(ainda vazio hoje)';
  }

  form.addEventListener('input', () => {
    $('[data-conta]').textContent = `${textarea.value.length}/${MAX_TEXTO}`;
    // A caixa cresce com o texto, como nas redes sociais.
    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight}px`;
  });

  form.addEventListener('click', (e) => {
    if (e.target.closest('[data-mudar-cara]')) {
      escolhendoCara = !escolhendoCara;
      desenharMinhaCara();
      return;
    }
    const peca = lerCliquePeca(e);
    if (peca) {
      Object.assign(minhaCara, peca);
      desenharMinhaCara();
    }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const texto = textarea.value.trim();
    if (!texto) { textarea.focus(); toast('Escreve alguma coisa antes de publicar.'); return; }
    const botao = form.querySelector('[type="submit"]');
    botao.disabled = true;
    try {
      const comResumo = form.elements.resumo.checked;
      const r = resumoAtual();
      await publicar({
        texto,
        olhos: minhaCara.olhos,
        boca: minhaCara.boca,
        produtividade: comResumo ? r.produtividade : null,
        resumo: comResumo ? r : null,
      });
      form.reset();
      textarea.style.height = '';
      escolhendoCara = false;
      desenharMinhaCara();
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

  // ---------- Um post ----------
  function htmlPost(p) {
    const resumo = textoResumo({
      produtividade: p.produtividade, minutos: p.resumo_minutos, blocos: p.resumo_blocos,
      questoes: p.resumo_questoes, acerto: p.resumo_acerto,
    });
    const reacoes = p.reacoes ?? [];
    const respostas = reacoes.filter((r) => r.texto);
    const minha = reacoes.find((r) => r.minha);
    const aberto = reagindo?.id === p.id;

    return `
      <li class="post" data-post="${esc(p.id)}">
        <div class="post-avatar">${cara(p.mascote, p.olhos, p.boca)}</div>
        <div class="post-corpo">
          <header class="post-topo">
            <strong class="post-nome">${esc(p.nome)}</strong>
            <span class="post-quando">· ${esc(haQuanto(p.criado_em))}</span>
            ${p.minha ? `<button type="button" class="post-apagar" data-apagar="${esc(p.id)}">Apagar</button>` : ''}
          </header>
          <p class="post-texto" translate="no">${esc(p.texto)}</p>
          ${resumo ? `<p class="post-resumo">${esc(resumo)}</p>` : ''}

          ${reacoes.length || !p.minha ? `
            <div class="post-reacoes">
              ${reacoes.map((r) => `<span class="reacao" title="${esc(r.nome)}">${cara(r.mascote, r.olhos, r.boca)}</span>`).join('')}
              ${p.minha ? '' : `<button type="button" class="reagir" data-reagir="${esc(p.id)}" aria-expanded="${aberto}">
                ${minha ? 'Sua reação' : 'Reagir'}</button>`}
            </div>` : ''}

          ${respostas.length ? `
            <ul class="respostas">
              ${respostas.map((r) => `
                <li class="resposta">
                  <span class="reacao reacao--pequena">${cara(r.mascote, r.olhos, r.boca)}</span>
                  <p translate="no"><strong>${esc(r.nome)}</strong> ${esc(r.texto)}</p>
                </li>`).join('')}
            </ul>` : ''}

          ${aberto ? `
            <div class="reagir-painel">
              <div class="reagir-topo">
                <span class="reagir-preview">${cara(perfil?.mascote, reagindo.olhos, reagindo.boca)}</span>
                <input class="reagir-texto" data-texto-reacao maxlength="${MAX_RESPOSTA}" placeholder="Responder (opcional)" value="${esc(reagindo.texto)}" aria-label="Resposta em texto (opcional)">
              </div>
              ${seletorCaraHTML({ mascote: perfil?.mascote, olhos: reagindo.olhos, boca: reagindo.boca })}
              <div class="reagir-acoes">
                ${reagindo.jaTinha ? '<button type="button" class="botao botao--fantasma" data-tirar-reacao>Tirar reação</button>' : ''}
                <button type="button" class="botao botao--fantasma" data-cancelar-reacao>Cancelar</button>
                <button type="button" class="botao" data-enviar-reacao>Enviar</button>
              </div>
            </div>` : ''}
        </div>
      </li>`;
  }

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
        Confere a internet${String(erro?.message ?? '').includes('estudinho_feed') ? ' (ou falta correr o reacoes.sql no Supabase)' : ''}.</p>`;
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
    if (!acesso.ativa) { reagindo = null; desenharCadeado(acesso); return; }
    $('[data-feed]').innerHTML = posts.length
      ? `<ul class="posts">${posts.map(htmlPost).join('')}</ul>
         ${haMais ? '<button type="button" class="botao botao--fantasma mural-mais" data-mais>Ver publicações mais antigas</button>' : ''}`
      : '<p class="mural-vazio">Ainda não há publicações. Aparecem aqui as suas e as dos seus amigos (aba Amigos).</p>';
    if (reagindo) el.querySelector('[data-texto-reacao]')?.focus({ preventScroll: true });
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
      // Com o mural aberto, busca novidades a cada minuto (mas não no
      // meio de uma reação, para não apagar o que se está a escrever).
      if (!reagindo && Date.now() - ultimaCarga > 60 * 1000) carregar(true);
    }
  }

  // ---------- Cliques no feed ----------
  $('[data-feed]').addEventListener('input', (e) => {
    if (e.target.matches('[data-texto-reacao]') && reagindo) reagindo.texto = e.target.value;
  });

  el.addEventListener('click', async (e) => {
    if (e.target.closest('[data-form]')) return; // o compositor trata dos seus

    const abrir = e.target.closest('[data-abrir]');
    if (abrir) { usarAbertura(abrir.dataset.abrir); ultimaCarga = 0; chaveAcesso = ''; tique(); return; }
    if (e.target.closest('[data-mais]')) { carregar(false); return; }

    // Abrir / fechar o painel de reação de um post.
    const btReagir = e.target.closest('[data-reagir]');
    if (btReagir) {
      const id = btReagir.dataset.reagir;
      if (reagindo?.id === id) { reagindo = null; } else {
        const minha = posts.find((p) => p.id === id)?.reacoes?.find((r) => r.minha);
        reagindo = {
          id, jaTinha: Boolean(minha),
          olhos: minha?.olhos ?? 'brilho', boca: minha?.boca ?? 'risada', texto: minha?.texto ?? '',
        };
      }
      desenharFeed();
      return;
    }
    if (reagindo) {
      const peca = lerCliquePeca(e);
      if (peca) { Object.assign(reagindo, peca); desenharFeed(); return; }
      if (e.target.closest('[data-cancelar-reacao]')) { reagindo = null; desenharFeed(); return; }
      if (e.target.closest('[data-enviar-reacao]') || e.target.closest('[data-tirar-reacao]')) {
        const tirar = Boolean(e.target.closest('[data-tirar-reacao]'));
        const { id, olhos, boca, texto } = reagindo;
        try {
          if (tirar) await tirarReacao(id);
          else await reagir(id, { olhos, boca, texto: texto.trim() });
          reagindo = null;
          toast(tirar ? 'Reação tirada.' : 'Reação enviada.');
          carregar(true);
        } catch (erro) {
          console.warn(erro);
          toast('Não consegui enviar agora. Tenta de novo.');
        }
        return;
      }
    }

    const apagar = e.target.closest('[data-apagar]');
    if (apagar && confirm(t('Apagar esta publicação?'))) {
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

  // Enter na resposta = enviar.
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.matches('[data-texto-reacao]')) {
      e.preventDefault();
      el.querySelector('[data-enviar-reacao]')?.click();
    }
  });

  desenharMinhaCara();
  desenharResumo();
  tique();
  const temporizador = setInterval(tique, 1000);
  // Marcou um bloco ou respondeu "como foi o dia?": o resumo muda.
  const pararEstado = aoMudar(() => { desenharResumo(); });

  return () => {
    ativa = false;
    clearInterval(temporizador);
    pararEstado();
  };
}
