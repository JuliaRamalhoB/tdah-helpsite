// =========================================================
// friends-screen.js — a tela "Amigos": quem está estudando agora, a lista
// de amigos (com os minutos de hoje), pedidos e "adicionar amigo".
//
// A lista atualiza sozinha a cada 30 segundos enquanto a tela está aberta.
// Os dados vêm do social.js; aqui é só o ecrã.
// =========================================================

import { t } from './i18n.js';
import { carregarAmigos, pedirAmizade, responderPedido, removerAmigo, formatMinutos } from './social.js';
import { montarCartaoConvite, limparCodigo } from './invites.js';
import { mascoteSVG } from './mascot.js';
import { esc, icone, toast } from './ui.js';

const ATUALIZAR_A_CADA_MS = 30 * 1000;

function linhaSituacao(a) {
  if (a.situacao === 'estudando') {
    return `<span class="amigo-situacao amigo-situacao--estudando">estudando ${a.materia ? esc(a.materia) : ''}${a.ate ? ` até ${esc(a.ate)}` : ''}</span>`;
  }
  if (a.situacao === 'pausa') return `<span class="amigo-situacao amigo-situacao--pausa">em pausa${a.ate ? ` até ${esc(a.ate)}` : ''}</span>`;
  if (a.situacao === 'online') return '<span class="amigo-situacao amigo-situacao--online">online</span>';
  return '<span class="amigo-situacao">offline</span>';
}

function cartaoAmigo(a, { remover = false } = {}) {
  const humor = a.situacao === 'estudando' ? 'foco' : a.situacao === 'offline' ? 'dormindo' : 'feliz';
  return `
    <li class="amigo amigo--${a.situacao}">
      <span class="amigo-mascote">${mascoteSVG(a.mascote, humor)}</span>
      <span class="amigo-texto">
        <strong>${esc(a.nome)}</strong>
        ${linhaSituacao(a)}
      </span>
      <span class="amigo-minutos" title="Blocos de estudo concluídos hoje">${a.oculto ? '—' : formatMinutos(a.minutosHoje)}<small>hoje</small></span>
      ${remover ? `<button type="button" class="botao botao--fantasma botao--icone" data-remover="${esc(a.id)}" data-nome="${esc(a.nome)}" aria-label="Desfazer amizade com ${esc(a.nome)}" title="Desfazer amizade">${icone('fechar')}</button>` : ''}
    </li>`;
}

export function montarAmigos(el) {
  let temporizador = null;
  let ativa = true;

  el.innerHTML = `
    <section class="amigos">
      <header class="crono-topo">
        <p class="eyebrow">estudar junto</p>
        <h1>Amigos</h1>
        <p>Veja quem está estudando agora. Os minutos contam só os blocos de estudo já concluídos hoje.</p>
      </header>
      <div class="amigos-grid">
        <div class="amigos-coluna">
          <article class="card" data-agora></article>
          <article class="card" data-lista></article>
        </div>
        <div class="amigos-coluna">
          <article class="card" data-pedidos hidden></article>
          <article class="card">
            <span class="fita fita--manteiga">adicionar</span>
            <h2>Adicionar amigo</h2>
            <p class="suave" style="margin:6px 0 12px">Pede o código da pessoa (está no perfil dela, em "Convidar amigos").</p>
            <form class="convite-linha" data-form-pedido>
              <input name="codigo" maxlength="9" placeholder="Ex.: ABCD2345" autocomplete="off" aria-label="Código do amigo">
              <button class="botao" type="submit">Pedir</button>
            </form>
            <p class="suave" data-msg-pedido style="margin:8px 0 0;font-size:.92rem" aria-live="polite"></p>
            <h3 class="amigos-subtitulo">O seu código e link</h3>
            <div data-meu-convite></div>
          </article>
        </div>
      </div>
    </section>`;

  const $ = (s) => el.querySelector(s);
  montarCartaoConvite($('[data-meu-convite]'));

  async function desenhar() {
    let dados;
    try {
      dados = await carregarAmigos();
    } catch (erro) {
      console.warn('amigos:', erro);
      if (!ativa) return;
      $('[data-agora]').innerHTML = `<p class="suave" style="margin:0">Não consegui carregar os amigos agora.
        Confere a internet${String(erro?.message ?? '').includes('estudinho_meus_amigos') ? ' (ou falta correr o amigos.sql no Supabase)' : ''}.</p>`;
      $('[data-lista]').hidden = true;
      return;
    }
    if (!ativa) return;
    const { amigos, recebidos, enviados } = dados;
    const agora = amigos.filter((a) => a.situacao === 'estudando' || a.situacao === 'pausa');

    $('[data-agora]').innerHTML = `
      <span class="fita">agora</span>
      <h2>Estudando agora</h2>
      ${agora.length
        ? `<ul class="amigos-lista">${agora.map((a) => cartaoAmigo(a)).join('')}</ul>`
        : `<p class="suave" style="margin:8px 0 0">${amigos.length
          ? 'Ninguém está estudando neste momento. Que tal ser a primeira pessoa? 🌱'
          : 'Ainda não tem amigos por aqui. Manda o seu link de convite ou adiciona alguém pelo código →'}</p>`}`;

    const lista = $('[data-lista]');
    lista.hidden = !amigos.length;
    lista.innerHTML = `
      <h2>Todos os amigos <span class="suave" style="font-size:1rem">(${amigos.length})</span></h2>
      <ul class="amigos-lista">${amigos.map((a) => cartaoAmigo(a, { remover: true })).join('')}</ul>`;

    const pedidos = $('[data-pedidos]');
    pedidos.hidden = !recebidos.length && !enviados.length;
    pedidos.innerHTML = `
      <span class="fita">pedidos</span>
      <h2>Pedidos de amizade</h2>
      <ul class="amigos-lista">
        ${recebidos.map((p) => `
          <li class="amigo">
            <span class="amigo-mascote">${mascoteSVG(p.mascote, 'feliz')}</span>
            <span class="amigo-texto"><strong>${esc(p.nome)}</strong><span class="amigo-situacao">pediu amizade</span></span>
            <span class="grupo-botoes amigo-acoes">
              <button type="button" class="botao" data-aceitar="${esc(p.id)}">Aceitar</button>
              <button type="button" class="botao botao--fantasma" data-recusar="${esc(p.id)}">Recusar</button>
            </span>
          </li>`).join('')}
        ${enviados.map((p) => `
          <li class="amigo">
            <span class="amigo-mascote">${mascoteSVG(p.mascote, 'dormindo')}</span>
            <span class="amigo-texto"><strong>${esc(p.nome)}</strong><span class="amigo-situacao">aguardando resposta</span></span>
            <button type="button" class="botao botao--fantasma" data-recusar="${esc(p.id)}">Cancelar</button>
          </li>`).join('')}
      </ul>`;
  }

  async function agir(fn, sucesso) {
    try {
      await fn();
      if (sucesso) toast(sucesso);
    } catch (erro) {
      console.warn(erro);
      toast('Não deu certo agora. Tenta de novo 😕');
    }
    desenhar();
  }

  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.aceitar) agir(() => responderPedido(b.dataset.aceitar, true), 'Agora são amigos! 🎉');
    else if (b.dataset.recusar) agir(() => responderPedido(b.dataset.recusar, false));
    else if (b.dataset.remover) {
      if (!confirm(t(`Desfazer a amizade com ${b.dataset.nome}? Vocês deixam de se ver por aqui.`))) return;
      agir(() => removerAmigo(b.dataset.remover), 'Amizade desfeita.');
    }
  });

  const formPedido = $('[data-form-pedido]');
  formPedido.elements.codigo.addEventListener('input', (e) => { e.target.value = limparCodigo(e.target.value); });
  formPedido.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = $('[data-msg-pedido]');
    const codigo = limparCodigo(formPedido.elements.codigo.value);
    if (codigo.length !== 8) { msg.textContent = 'O código tem 8 letras/números.'; return; }
    try {
      const r = await pedirAmizade(codigo);
      msg.textContent = r.texto;
      if (r.ok) formPedido.reset();
    } catch (erro) {
      console.warn(erro);
      msg.textContent = 'Não deu certo agora. Confere a internet e tenta de novo.';
    }
    desenhar();
  });

  desenhar();
  temporizador = setInterval(desenhar, ATUALIZAR_A_CADA_MS);

  return () => {
    ativa = false;
    clearInterval(temporizador);
  };
}
