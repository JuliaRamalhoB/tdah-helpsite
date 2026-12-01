// =========================================================
// main.js — o ponto de partida. Decide o que mostrar:
//   1) sem sessão            → tela de login (auth.js)
//   2) com sessão, sem perfil → criar perfil (profile.js)
//   3) tudo pronto           → o site, com menu e telas
// Também cuida do "roteamento": #hoje, #cronograma... na barra de endereço.
// Uso o "#" porque o GitHub Pages só serve ficheiros: com # o navegador
// nunca pede ao servidor uma página que não existe.
// =========================================================

import { abrirGuia } from './guide.js';
import { ligarTraducao, t, idioma, IDIOMAS, definirIdioma } from './i18n.js';
import { nuvemAtiva, getCliente } from './supabase.js';
import { carregar, getEstado, atualizar, aoMudar } from './storage.js';
import { iniciarSync, pararSync, aoMudarEstadoSync } from './sync.js';
import { montarEntrada, montarNovaSenha, sair } from './auth.js';
import { montarCartaoConvite, limparURL } from './invites.js';
import { montarAmigos } from './friends-screen.js';
import { montarMural } from './mural-screen.js';
import { ligarStatus, pararStatus, publicarPerfil } from './social.js';
import { montarFormPerfil, aplicarTema, aplicarAnimacoes, aplicarModo } from './profile.js';
import { montarHoje } from './today.js';
import { montarCronograma } from './editor.js';
import { montarQuestoes } from './questions.js';
import { montarPixels } from './pixels.js';
import { verificarFimDoDia } from './mood.js';
import { montarColecao } from './collection.js';
import { montarObjetivos } from './goals-screen.js';
import { idsGanhos, STICKERS } from './rewards.js';
import { baixarBackup, lerBackup, aplicarBackup } from './backup.js';
import { SUGESTOES_PAUSA, sortear } from './messages.js';
import { iniciarRelogio, pararRelogio, aoTique } from './timer.js';
import { fecharRelogioFlutuante } from './floating.js';
import { prepararAudio, avisarTransicao, tocarSino } from './alerts.js';
import { mascoteSVG } from './mascot.js';
import { stickerCantoSVG, posicaoSticker } from './corner-stickers.js';
import { esc, icone, toast, confete } from './ui.js';
import { formatCountdown } from './time.js';

const app = document.getElementById('app');

// Idioma: com o inglês escolhido, traduz tudo o que aparece no ecrã (ver i18n.js).
ligarTraducao();

const ROTAS = {
  hoje: { titulo: 'Hoje', icone: 'hoje', montar: montarHoje },
  objetivos: { titulo: 'Objetivos', icone: 'foco', montar: montarObjetivos },
  questoes: { titulo: 'Questões', icone: 'questoes', montar: montarQuestoes },
  humor: { titulo: 'Humor', icone: 'humor', montar: montarPixels },
  cronograma: { titulo: 'Cronograma', icone: 'cronograma', montar: montarCronograma },
  colecao: { titulo: 'Coleção', icone: 'estrela', montar: montarColecao },
  // Amigos precisa de contas na nuvem; no modo local nem aparece.
  ...(nuvemAtiva ? {
    amigos: { titulo: 'Amigos', icone: 'amigos', montar: montarAmigos },
    mural: { titulo: 'Mural', icone: 'mural', montar: montarMural },
  } : {}),
};

// Telas "sociais": somem do menu no modo sem social (Perfil → Preferências).
const TELAS_SOCIAIS = ['amigos', 'mural'];
function rotasVisiveis() {
  const semSocial = getEstado().config.semSocial;
  return Object.fromEntries(Object.entries(ROTAS).filter(([id]) => !(semSocial && TELAS_SOCIAIS.includes(id))));
}

function menuHTML() {
  return Object.entries(rotasVisiveis())
    .map(([id, r]) => `<a href="#${id}" data-rota="${id}">${icone(r.icone)}<span>${r.titulo}</span></a>`).join('');
}

// Redesenha só o menu (ex.: ligou o modo sem social com o perfil aberto).
// Se a tela atual deixou de existir, volta para o Hoje.
function atualizarMenu() {
  const nav = app.querySelector('.nav');
  if (!nav) return;
  nav.innerHTML = menuHTML();
  const id = location.hash.slice(1);
  if (!rotasVisiveis()[id]) location.hash = '#hoje';
  else rotear();
}

let desmontarTela = null;
let shellMontado = false;
// undefined = "ainda não sei"; null = "sem sessão". A diferença importa:
// o primeiro aviso do Supabase pode ser "sem sessão" e tem de mostrar o login.
let usuarioAtual;
// Veio do link "esqueci a senha" do email? Leio JÁ, antes de o Supabase
// arrumar a barra de endereço. Nesse caso, em vez de abrir o site, pede a
// senha nova primeiro.
let recuperandoSenha = /type=recovery/.test(location.hash + location.search);
let pararTitulo = null;
let stickersConhecidos = null; // para avisar quando aparece um sticker novo

// ---------- Moldura (menu + área da tela) ----------
function montarShell() {
  const { perfil } = getEstado();
  app.innerHTML = `
    <div class="shell">
      <aside class="sidebar">
        <a class="marca" href="#hoje">${mascoteSVG(perfil.mascote, 'feliz')}<span class="logo" aria-label="neurOn">neurOn<span class="logo-ic" aria-hidden="true">ic</span></span></a>
        <nav class="nav" aria-label="Principal">
          ${menuHTML()}
        </nav>
        <!-- Só no celular: as abas que não cabem no menu de baixo + o perfil. -->
        <button type="button" class="nav-mais" data-abrir-mais aria-haspopup="dialog">${icone('menu')}<span>Mais</span></button>
        <div class="sidebar-pe">
          <button type="button" class="botao botao--secundario" data-abrir-perfil>${icone('perfil')} ${esc(perfil.nome)}</button>
          <span class="estado-sync" data-sync data-estado="ok">${nuvemAtiva ? 'sincronizado' : 'modo local'}</span>
        </div>
      </aside>
      <main id="tela" class="tela" tabindex="-1"></main>
    </div>
    <dialog class="dialogo" data-dialogo-perfil aria-label="Perfil e preferências"></dialog>
    <dialog class="folha-mais" data-folha-mais aria-label="Mais"></dialog>`;
  shellMontado = true;
  app.querySelector('[data-abrir-perfil]').addEventListener('click', abrirDialogoPerfil);
  app.querySelector('[data-abrir-mais]').addEventListener('click', abrirFolhaMais);
  rotear();
}

// Sticker decorativo: entra no cabeçalho da tela (o 1.º <header>), num
// sítio que muda de aba para aba (ver corner-stickers.js).
function colocarSticker(tela, rota) {
  const pos = posicaoSticker(rota);
  const alvo = tela.querySelector(pos?.ancora ?? 'header');
  if (!pos || !alvo) return;
  const el = document.createElement('div');
  el.className = `sticker-topo${pos.x === 'fora' ? ' sticker-topo--fora' : ''}${pos.ancora ? ' sticker-topo--canto' : ''}`;
  el.setAttribute('aria-hidden', 'true');
  el.style.setProperty('--x', pos.x);
  el.style.setProperty('--rot', `${pos.rot}deg`);
  el.innerHTML = stickerCantoSVG(rota);
  if (!pos.ancora) alvo.classList.add('tem-sticker');
  alvo.append(el);
}

// ---------- Celular: menu de baixo com 4 abas + "Mais" ----------
const ABAS_NO_CELULAR = 4;

function abrirFolhaMais() {
  const folha = app.querySelector('[data-folha-mais]');
  const { perfil } = getEstado();
  const atual = location.hash.slice(1);
  const resto = Object.entries(rotasVisiveis()).slice(ABAS_NO_CELULAR);
  folha.innerHTML = `
    <div class="folha-corpo" tabindex="-1">
      <span class="folha-pega" aria-hidden="true"></span>
      <nav class="folha-abas" aria-label="Mais telas">
        ${resto.map(([id, r]) => `<a href="#${id}" ${id === atual ? 'aria-current="page"' : ''}>${icone(r.icone)}<span>${r.titulo}</span></a>`).join('')}
      </nav>
      <button type="button" class="botao botao--secundario folha-perfil" data-folha-perfil>${mascoteSVG(perfil.mascote, 'feliz')} ${esc(perfil.nome)} · Perfil</button>
      <span class="estado-sync" data-estado="${app.querySelector('[data-sync]')?.dataset.estado ?? 'ok'}">${app.querySelector('[data-sync]')?.textContent ?? ''}</span>
    </div>`;
  folha.onclick = (e) => {
    // Tocar fora (no fundo escuro) ou num link fecha a folha.
    if (e.target === folha || e.target.closest('a')) folha.close();
    if (e.target.closest('[data-folha-perfil]')) { folha.close(); abrirDialogoPerfil(); }
  };
  folha.showModal();
  // Sem anel de foco no 1.º botão ao abrir (só aparece se usar o teclado).
  folha.querySelector('.folha-corpo').focus();
}

function rotear() {
  if (!shellMontado) return;
  const id = location.hash.slice(1);
  const rotas = rotasVisiveis();
  const rota = rotas[id] ? id : 'hoje';
  if (!rotas[id]) history.replaceState(null, '', '#hoje');

  desmontarTela?.();
  const tela = document.getElementById('tela');
  desmontarTela = ROTAS[rota].montar(tela);
  colocarSticker(tela, rota);
  app.querySelectorAll('[data-rota]').forEach((a) => {
    if (a.dataset.rota === rota) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  // No celular, as abas a partir da 5.ª ficam dentro do "Mais": se a tela
  // aberta é uma delas, o botão "Mais" fica marcado.
  const posicao = Object.keys(rotasVisiveis()).indexOf(rota);
  app.querySelector('[data-abrir-mais]')?.classList.toggle('ativo', posicao >= ABAS_NO_CELULAR);
  // Leva o foco para a tela nova (ajuda quem usa leitor de tela/teclado).
  tela.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', rotear);

// ---------- Diálogo de perfil e preferências ----------
function abrirDialogoPerfil() {
  const dialogo = app.querySelector('[data-dialogo-perfil]');
  const { perfil, config } = getEstado();
  dialogo.innerHTML = `
    <div class="dialogo-corpo">
      <button type="button" class="botao botao--fantasma botao--icone dialogo-fechar" data-fechar aria-label="Fechar">${icone('fechar')}</button>
      <h2 style="margin-bottom:12px">Seu perfil</h2>
      <button type="button" class="botao botao--secundario botao-guia" data-abrir-guia>${icone('ajuda')} Como o neurOn funciona</button>
      <div data-form-perfil></div>

      <h2 style="margin:32px 0 8px">Preferências</h2>
      <label class="interruptor"><span>Modo noturno</span><input type="checkbox" data-config="modoEscuro" ${config.modoEscuro ? 'checked' : ''}></label>
      <label class="interruptor"><span>Som suave nos avisos de pausa</span><input type="checkbox" data-config="som" ${config.som ? 'checked' : ''}></label>
      <label class="interruptor"><span>Vibrar (onde houver suporte)</span><input type="checkbox" data-config="vibrar" ${config.vibrar ? 'checked' : ''}></label>
      <label class="interruptor"><span>Animações e estrelinhas</span><input type="checkbox" data-config="animacoes" ${config.animacoes ? 'checked' : ''}></label>
      ${nuvemAtiva ? `<label class="interruptor"><span>Mostrar aos amigos quando estou estudando</span><input type="checkbox" data-config="compartilharEstudo" ${config.compartilharEstudo !== false ? 'checked' : ''} ${config.semSocial ? 'disabled' : ''}></label>
      <label class="interruptor"><span>Modo sem social<small class="suave dica-interruptor">Esconde Amigos e Mural, e os amigos deixam de ver quando você estuda.</small></span><input type="checkbox" data-config="semSocial" ${config.semSocial ? 'checked' : ''}></label>` : ''}
      <p class="suave" style="font-size:.88rem">Os avisos só tocam com o site aberto (pode estar em outra aba).</p>
      <label class="linha-config" translate="no"><span>Idioma · Language</span>
        <select data-idioma class="hora-fechar">${IDIOMAS.map((i) => `<option value="${i.id}" ${i.id === idioma() ? 'selected' : ''}>${i.nome}</option>`).join('')}</select></label>
      <label class="linha-config"><span>Perguntar "como foi o dia?" a partir das</span>
        <input type="time" data-hora-fechar value="${esc(config.horaFechar || '21:00')}" class="hora-fechar"></label>
      <p class="suave" style="font-size:.88rem">Também pergunta quando o último bloco do dia termina.</p>

      ${nuvemAtiva ? `<h2 style="margin:32px 0 8px">Convidar amigos</h2>
      <div data-convite></div>` : ''}

      <h2 style="margin:32px 0 8px">Seus dados</h2>
      <p class="aviso-local">${nuvemAtiva
        ? 'Seus dados ficam guardados neste navegador e na sua conta (nuvem). Mesmo assim, vale baixar um backup de vez em quando.'
        : 'Seus dados vivem SÓ neste navegador. Se limpar o navegador ou trocar de computador, eles somem. Baixe um backup de vez em quando!'}</p>
      <div class="grupo-botoes">
        <button type="button" class="botao botao--secundario" data-backup>${icone('baixar')} Baixar backup</button>
        <label class="botao botao--secundario">${icone('subir')} Restaurar backup
          <input type="file" accept=".json,application/json" class="visually-hidden" data-restaurar></label>
      </div>
      <p class="suave" style="font-size:.88rem" data-msg-backup></p>

      ${nuvemAtiva ? `<div class="grupo-botoes" style="margin-top:20px">
        <button type="button" class="botao botao--secundario" data-sair>${icone('sair')} Sair da conta</button></div>` : ''}
    </div>`;

  const caixaConvite = dialogo.querySelector('[data-convite]');
  if (caixaConvite) montarCartaoConvite(caixaConvite);

  montarFormPerfil(dialogo.querySelector('[data-form-perfil]'), {
    perfil,
    textoBotao: 'Salvar perfil',
    aoSalvar: (novo) => {
      atualizar((e) => { e.perfil = novo; });
      publicarPerfil(novo); // nome/mascote que os amigos veem
      aplicarTema(novo.tema);
      dialogo.close();
      montarShell(); // redesenha o menu com o nome/mascote novos
      toast('Perfil salvo');
    },
  });

  dialogo.onclick = async (e) => {
    if (e.target.closest('[data-fechar]')) dialogo.close();
    if (e.target.closest('[data-sair]')) { dialogo.close(); await sair(); }
    if (e.target.closest('[data-backup]')) baixarBackup();
    if (e.target.closest('[data-abrir-guia]')) { dialogo.close(); abrirGuia({ comSocial: nuvemAtiva && !getEstado().config.semSocial }); }
  };
  dialogo.onchange = async (e) => {
    if ('restaurar' in e.target.dataset) {
      const arquivo = e.target.files[0];
      e.target.value = '';
      if (!arquivo) return;
      const r = await lerBackup(arquivo);
      const msg = dialogo.querySelector('[data-msg-backup]');
      if (!r.ok) { msg.textContent = r.mensagem; return; }
      if (!confirm(t(`${r.mensagem}. Restaurar substitui TODOS os dados atuais por estes. Continuar?`))) return;
      aplicarBackup(r.dados);
      stickersConhecidos = idsGanhos();
      dialogo.close();
      aplicarTema(getEstado().perfil?.tema);
      aplicarAnimacoes(getEstado().config.animacoes);
      aplicarModo(getEstado().config.modoEscuro);
      montarShell();
      toast('Backup restaurado');
      return;
    }
    if ('idioma' in e.target.dataset) { definirIdioma(e.target.value); return; } // recarrega a página
    if ('horaFechar' in e.target.dataset) {
      if (e.target.value) atualizar((estado) => { estado.config.horaFechar = e.target.value; });
      return;
    }
    const chave = e.target.dataset.config;
    if (!chave) return;
    atualizar((estado) => { estado.config[chave] = e.target.checked; });
    if (chave === 'animacoes') aplicarAnimacoes(e.target.checked);
    if (chave === 'modoEscuro') aplicarModo(e.target.checked);
    if (chave === 'som' && e.target.checked) tocarSino(true); // amostra do som
    if (chave === 'semSocial') {
      atualizarMenu();
      // "Mostrar aos amigos" não faz sentido com o modo sem social ligado.
      const mostrar = dialogo.querySelector('[data-config="compartilharEstudo"]');
      if (mostrar) mostrar.disabled = e.target.checked;
      toast(e.target.checked ? 'Modo sem social ligado' : 'Amigos e Mural de volta');
    }
  };
  // Ao fechar sem salvar, volta ao tema guardado (a pré-visualização pode tê-lo mudado).
  dialogo.onclose = () => aplicarTema(getEstado().perfil?.tema);
  dialogo.showModal();
}

// ---------- Primeiro perfil ----------
function montarOnboarding() {
  shellMontado = false;
  app.innerHTML = `
    <main class="entrada">
      <section class="card entrada-card entrada-card--largo">
        <span class="fita">boas-vindas!</span>
        <h1 style="margin-bottom:4px">Vamos deixar tudo com a sua cara</h1>
        <p class="subtitulo">Dá para mudar depois, a qualquer momento.</p>
        <div data-form-perfil></div>
      </section>
    </main>`;
  montarFormPerfil(app.querySelector('[data-form-perfil]'), {
    perfil: null,
    textoBotao: 'Começar a estudar',
    aoSalvar: (perfil) => {
      atualizar((e) => { e.perfil = perfil; });
      aplicarTema(perfil.tema);
      abrirSite();
    },
  });
}

// ---------- Avisos de pausa e título da aba ----------
// Fica ligado em qualquer tela (não só no "Hoje"), por isso mora aqui.
function ligarAvisos() {
  let faseAnterior = null;
  pararTitulo?.();
  pararTitulo = aoTique((r) => {
    const fase = r.fase;
    if (faseAnterior && faseAnterior !== fase) {
      const config = getEstado().config;
      if (faseAnterior === 'estudo' && fase === 'pausa') {
        avisarTransicao(true, config);
        toast(`Hora da pausa! ${r.atual.objetivo || sortear(SUGESTOES_PAUSA)}`, 6000);
      } else if (faseAnterior === 'pausa' && fase === 'estudo') {
        avisarTransicao(false, config);
        toast(`Bora voltar? Agora: ${r.atual.materia}`, 5000);
      }
    }
    faseAnterior = fase;

    // Fim do dia: pergunta "como foi o dia?" (só uma vez, e só se faltar).
    if (shellMontado) verificarFimDoDia(r);

    // O tempo no título da aba ajuda a ver quanto falta mesmo noutra aba.
    if (fase === 'estudo' || fase === 'pausa') {
      document.title = `${formatCountdown(r.alvoS - r.agoraS)} ${r.rotulo} · neurOn`;
    } else {
      document.title = 'neurOn';
    }
  });
}

function abrirSite() {
  stickersConhecidos = idsGanhos();
  aplicarTema(getEstado().perfil?.tema);
  aplicarAnimacoes(getEstado().config.animacoes);
  aplicarModo(getEstado().config.modoEscuro);
  montarShell();
  iniciarRelogio();
  ligarAvisos();
  publicarPerfil();
  ligarStatus(); // "estudando agora" para os amigos
}

// ---------- Arranque ----------
async function iniciarComUsuario(id) {
  limparURL(); // um ?convite=... já não serve para quem tem sessão
  carregar(id);
  aplicarTema(getEstado().perfil?.tema);
  if (nuvemAtiva) {
    app.innerHTML = '<p class="carregando">Buscando seus dados…</p>';
    await iniciarSync(id);
  }
  if (getEstado().perfil) abrirSite();
  else montarOnboarding();
}

function fecharSessao() {
  pararRelogio();
  pararStatus();
  fecharRelogioFlutuante(); // ao sair da conta, o widget também fecha
  pararTitulo?.();
  pararSync();
  desmontarTela?.();
  desmontarTela = null;
  shellMontado = false;
  document.title = 'neurOn';
  aplicarTema(null); // sem conta: cores padrão e ícone azul
  montarEntrada(app);
}

// Se os dados mudarem vindos da NUVEM (outro computador), o menu e o tema
// podem ter mudado; redesenho a moldura.
aoMudar((estado, origem) => {
  if (origem !== 'nuvem') return;
  if (!estado.perfil) return;
  aplicarTema(estado.perfil.tema);
  aplicarModo(estado.config.modoEscuro);
  if (shellMontado) montarShell();
});

// Sticker novo? Só conta para alterações feitas AQUI (não as que chegam da
// nuvem), e espera um pouco para não tapar a mensagem do check.
aoMudar((_estado, origem) => {
  if (!stickersConhecidos) return;
  const agora = idsGanhos();
  if (origem === 'local') {
    const novos = STICKERS.filter((s) => agora.has(s.id) && !stickersConhecidos.has(s.id));
    if (novos.length) {
      setTimeout(() => {
        toast(`Sticker novo: ${novos.map((s) => s.nome).join(', ')}! Veja na Coleção`, 4500);
        if (getEstado().config.animacoes) confete();
      }, 2200);
    }
  }
  stickersConhecidos = agora;
});

aoMudarEstadoSync((estado) => {
  const el = app.querySelector('[data-sync]');
  if (!el) return;
  el.dataset.estado = estado;
  el.textContent = { ok: 'sincronizado', sincronizando: 'sincronizando…', offline: 'sem internet (guardado aqui)' }[estado];
});

async function arrancar() {
  prepararAudio();

  if (!nuvemAtiva) {
    // Sem Supabase configurado: uma "pessoa local" fixa, dados só neste navegador.
    await iniciarComUsuario('local');
    return;
  }

  let sb;
  try {
    sb = await getCliente();
  } catch {
    app.innerHTML = `<main class="entrada"><div class="card entrada-card vazio">
      ${mascoteSVG('nuvem', 'dormindo')}
      <h2>Sem conexão</h2>
      <p>Não consegui carregar o login. Confere a internet e recarrega a página.</p>
      <button class="botao" onclick="location.reload()">Tentar de novo</button></div></main>`;
    return;
  }

  // O Supabase avisa sempre que a sessão muda (entrou, saiu, renovou).
  // O setTimeout evita chamar outras funções do Supabase DENTRO deste aviso,
  // algo que a documentação deles pede para não fazer (pode travar).
  sb.auth.onAuthStateChange((evento, sessao) => {
    setTimeout(() => {
      const id = sessao?.user?.id ?? null;
      if (evento === 'PASSWORD_RECOVERY') recuperandoSenha = true;
      if (id && recuperandoSenha) {
        // Entrou pelo link do email: escolhe a senha nova antes de tudo.
        recuperandoSenha = false;
        if (shellMontado) { desmontarTela?.(); desmontarTela = null; shellMontado = false; pararRelogio(); }
        usuarioAtual = id;
        history.replaceState(null, '', location.pathname + '#hoje');
        montarNovaSenha(app, () => {
          toast('Senha nova salva');
          iniciarComUsuario(id);
        });
        return;
      }
      if (id === usuarioAtual) return; // ex.: só renovou o token
      usuarioAtual = id;
      if (id) iniciarComUsuario(id);
      else fecharSessao();
    }, 0);
  });
}

// ---------- Funcionar offline (PWA) ----------
// O service worker (sw.js) guarda os ficheiros do site para abrir sem
// internet. Caminho RELATIVO ('sw.js'): assim funciona também dentro de
// /tdah-helpsite/ no GitHub Pages.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch((erro) => console.warn('Service worker falhou:', erro));
  });
}

arrancar();
