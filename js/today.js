// =========================================================
// today.js — a tela "Hoje": relógio grande + lista de blocos do dia.
//
// Para não "piscar" o ecrã todo a cada segundo, separo duas coisas:
//  - atualizarRelogio(): corre a CADA segundo e só mexe nos números/anel;
//  - desenharLista(): só corre quando algo muda de verdade (marcaste um
//    bloco, mudou o bloco atual, mudou o dia...).
// =========================================================

import { getEstado, atualizar, aoMudar } from './storage.js';
import { aoTique } from './timer.js';
import { chaveBloco } from './schedule.js';
import { mascoteSVG } from './mascot.js';
import { abrirCartaoHumor } from './mood.js';
import { esc, icone, toast, soltarEstrelinhas, confete } from './ui.js';
import { formatCountdown, formatDuracao, formatDataLonga, segundosParaHora, toMinutes } from './time.js';
import { PARABENS, DIA_COMPLETO, SUGESTOES_PAUSA, sortear, escolherFixo } from './messages.js';
import { calcularSequencia } from './rewards.js';
import { objetivosDoDia, progressoDe } from './goals.js';
import { contagem, somar, desfazer, podeDesfazer } from './counter.js';
import { flutuanteSuportado, abrirRelogioFlutuante } from './floating.js';
import { contarEstudandoAgora } from './social.js';
import { nuvemAtiva } from './supabase.js';

const RAIO = 96;
const CIRCUNFERENCIA = 2 * Math.PI * RAIO;

export function montarHoje(el) {
  let ultimoTique = null;
  let chaveLista = '';
  let felizAte = 0; // até quando o mascote fica com cara feliz (após um check)

  function feitosDoDia(dia) {
    return getEstado().progresso[dia]?.feitos ?? {};
  }

  // Selo pequeno com a sequência gentil (só aparece a partir de 2 dias).
  function seloSequencia() {
    const { dias } = calcularSequencia();
    return dias >= 2
      ? `<a class="selo selo-sequencia" href="#colecao">🌱 ${dias} dias seguidos</a>`
      : '';
  }

  function desenharEstrutura() {
    const { perfil, cronograma } = getEstado();
    const hoje = new Date();

    el.innerHTML = `
      <section class="hoje">
        <header class="hoje-topo">
          <div>
            <p class="eyebrow">${esc(formatDataLonga(hoje))}</p>
            <h1>Oi, <span class="nome">${esc(perfil?.nome ?? '')}</span>!</h1>
            ${seloSequencia()}
            <a class="amigos-agora" href="#amigos" data-amigos-agora hidden></a>
          </div>
          <div class="grupo-botoes hoje-acoes">
            <button type="button" class="botao botao--fantasma" data-fechar-dia>${icone('estrela')} Fechar o dia</button>
            ${cronograma.length && flutuanteSuportado() ? `<button type="button" class="botao botao--fantasma" data-flutuante title="Um relógio pequenino que fica por cima das outras abas">${icone('janela')} Relógio flutuante</button>` : ''}
            ${cronograma.length ? `<button type="button" class="botao botao--secundario" data-foco>${icone('foco')} <span>Modo foco</span></button>` : ''}
          </div>
        </header>
        ${cronograma.length ? `
          <div class="hoje-grid">
            <article class="card relogio-card" data-relogio>
              <span class="fita">relógio</span>
              <div class="anel-wrap">
                <svg class="anel" viewBox="0 0 220 220" aria-hidden="true">
                  <circle class="anel-fundo" cx="110" cy="110" r="${RAIO - 8}"/>
                  <circle class="anel-trilho" cx="110" cy="110" r="${RAIO}"/>
                  <circle class="anel-progresso" cx="110" cy="110" r="${RAIO}"
                    stroke-dasharray="${CIRCUNFERENCIA}" stroke-dashoffset="0" data-anel/>
                </svg>
                <div class="anel-centro" role="timer" aria-live="off">
                  <p class="anel-tempo" data-tempo>--:--</p>
                  <p class="anel-rotulo" data-rotulo></p>
                </div>
                <div class="anel-mascote" data-mascote></div>
              </div>
              <dl class="relogio-detalhes" data-detalhes></dl>
              <div class="agora-bloco" data-agora></div>
              <div class="foco-questoes" data-foco-questoes></div>
            </article>
            <div class="coluna-blocos">
              <div class="card progresso-card" data-progresso></div>
              <div class="card objetivos-hoje" data-objetivos-hoje></div>
              <ol class="blocos" data-lista aria-label="Blocos de hoje"></ol>
            </div>
          </div>` : `
          <div class="card vazio">
            ${mascoteSVG(perfil?.mascote, 'feliz')}
            <h2>Vamos montar o seu cronograma?</h2>
            <p>Importe um arquivo CSV (tem um modelo prontinho para baixar) ou crie os blocos à mão.</p>
            <a class="botao" href="#cronograma">${icone('cronograma')} Ir para o cronograma</a>
          </div>`}
      </section>`;

    chaveLista = '';
    if (ultimoTique) aoAtualizarTique(ultimoTique);
  }

  // ---------- Lista de blocos + barra de progresso ----------
  function desenharLista(r) {
    const lista = el.querySelector('[data-lista]');
    if (!lista) return;
    const feitos = feitosDoDia(r.dia);
    const estudos = r.blocos.filter((b) => b.tipo === 'estudo');
    const nFeitos = estudos.filter((b) => feitos[chaveBloco(b)]).length;

    el.querySelector('[data-progresso]').innerHTML = estudos.length ? `
      <div class="progresso-topo">
        <h2>Progresso de hoje</h2>
        <strong>${nFeitos} de ${estudos.length} feitos</strong>
      </div>
      <div class="progresso-barra" role="progressbar" aria-valuemin="0" aria-valuemax="${estudos.length}" aria-valuenow="${nFeitos}" aria-label="Blocos feitos hoje">
        <span style="width:${(nFeitos / estudos.length) * 100}%"></span>
      </div>` : `
      <div class="progresso-topo"><h2>Hoje está livre</h2></div>
      <p class="suave" style="margin:0">Nenhum bloco de estudo hoje. Descansar também faz parte! 💛</p>`;

    desenharObjetivos(r.dia);

    if (!r.blocos.length) {
      lista.innerHTML = '';
      return;
    }

    lista.innerHTML = r.blocos.map((b) => {
      const fimS = toMinutes(b.fim) * 60;
      const agora = r.atual?.id === b.id;
      const passado = !agora && fimS <= r.agoraS;
      const estado = agora ? 'agora' : passado ? 'passado' : 'futuro';

      if (b.tipo === 'pausa') {
        return `
          <li class="bloco bloco--pausa bloco--${estado}">
            <div class="bloco-hora"><span>${b.inicio}</span></div>
            <div class="bloco-corpo">${icone('cha')}
              <span><strong>Pausa</strong> · ${esc(b.objetivo || `Ideia: ${escolherFixo(SUGESTOES_PAUSA, r.dia + b.id)}`)}${agora ? ' <span class="selo selo--manteiga">agora</span>' : ''}</span>
            </div>
          </li>`;
      }

      const feito = Boolean(feitos[chaveBloco(b)]);
      const selo = agora
        ? '<span class="selo">agora</span>'
        : passado && !feito ? '<span class="selo selo--manteiga">fica para depois</span>' : '';
      return `
        <li class="bloco bloco--estudo bloco--${estado} ${feito ? 'bloco--feito' : ''}">
          <div class="bloco-hora"><span>${b.inicio}</span><span>${b.fim}</span></div>
          <div class="bloco-corpo">
            <p class="bloco-materia">${esc(b.materia)} ${selo}</p>
            ${b.objetivo ? `<p class="bloco-objetivo">${esc(b.objetivo)}</p>` : ''}
          </div>
          ${botaoCheck(b, feito)}
        </li>`;
    }).join('');
  }

  // Resumo dos objetivos pessoais do dia (a tela completa é "Objetivos").
  function desenharObjetivos(dia) {
    const caixa = el.querySelector('[data-objetivos-hoje]');
    if (!caixa) return;
    const lista = objetivosDoDia(dia);
    const feitos = lista.filter((o) => progressoDe(o, dia).completo).length;
    caixa.innerHTML = lista.length ? `
      <div class="progresso-topo">
        <h2>Objetivos de hoje</h2>
        <a class="link-suave" href="#objetivos">${feitos} de ${lista.length} cumpridos →</a>
      </div>
      <ul class="mini-objetivos">
        ${lista.map((o) => {
          const p = progressoDe(o, dia);
          return `<li class="${p.completo ? 'ok' : ''}"><span>${p.completo ? '⭐' : '○'} ${esc(o.titulo)}</span>
            ${o.tipo === 'tarefa' ? '' : `<span class="num">${p.valor}/${p.meta}</span>`}</li>`;
        }).join('')}
      </ul>` : `
      <div class="progresso-topo">
        <h2>Objetivos de hoje</h2>
        <a class="link-suave" href="#objetivos">+ definir</a>
      </div>
      <p class="suave" style="margin:0">Quer uma meta extra hoje? Ex.: 20 questões, rever os erros.</p>`;
  }

  function botaoCheck(b, feito) {
    return `<button type="button" class="check" role="checkbox" aria-checked="${feito}"
      data-check="${esc(chaveBloco(b))}" aria-label="${esc(b.materia)} ${b.inicio}: marcar como feito">${icone('estrela')}</button>`;
  }

  // ---------- Relógio (corre a cada segundo) ----------
  function atualizarRelogio(r) {
    const cartao = el.querySelector('[data-relogio]');
    if (!cartao) return;
    const tempo = el.querySelector('[data-tempo]');
    const rotulo = el.querySelector('[data-rotulo]');
    const anel = el.querySelector('[data-anel]');
    const detalhes = el.querySelector('[data-detalhes]');
    const agoraEl = el.querySelector('[data-agora]');

    cartao.dataset.fase = r.fase;

    let fracaoPassada = 0; // 0 = anel cheio, 1 = anel vazio
    let detalhesHTML = '';
    let agoraHTML = '';

    if (r.fase === 'vazio') {
      tempo.textContent = '00:00';
      rotulo.textContent = 'dia livre';
      fracaoPassada = 1;
    } else if (r.fase === 'livre') {
      // Sem bloco agora: o relógio fica parado em 00:00 (não conta até o
      // próximo bloco). O próximo bloco aparece por baixo.
      tempo.textContent = '00:00';
      rotulo.textContent = 'nada agendado agora';
      fracaoPassada = 1;
    } else if (r.fase === 'fim') {
      tempo.textContent = 'Fim!';
      rotulo.textContent = 'estudos de hoje concluídos';
      fracaoPassada = 1;
      agoraHTML = '<p style="margin:0">Hora de descansar. Amanhã tem mais 🌙</p>';
    } else {
      const restante = r.alvoS - r.agoraS;
      tempo.textContent = formatCountdown(restante);
      rotulo.textContent = r.rotulo;
      if (r.inicioS !== null && r.alvoS > r.inicioS) {
        fracaoPassada = (r.agoraS - r.inicioS) / (r.alvoS - r.inicioS);
      }
    }

    if (r.fase === 'estudo') {
      detalhesHTML = `
        <div><dt>Bloco atual</dt><dd>${formatDuracao(r.restanteBlocoS)}</dd></div>
        <div><dt>Próxima pausa</dt><dd>${r.proximaPausa ? `às ${r.proximaPausa.inicio}` : '—'}</dd></div>`;
      const feito = Boolean(feitosDoDia(r.dia)[chaveBloco(r.atual)]);
      agoraHTML = `
        <div class="bloco-corpo">
          <p class="bloco-materia">${esc(r.atual.materia)}</p>
          ${r.atual.objetivo ? `<p class="bloco-objetivo">${esc(r.atual.objetivo)}</p>` : ''}
        </div>${botaoCheck(r.atual, feito)}`;
    } else if (r.fase === 'pausa') {
      detalhesHTML = `
        <div><dt>Volta às</dt><dd>${segundosParaHora(r.alvoS)}</dd></div>
        <div><dt>Depois</dt><dd>${esc(r.proximoBloco?.materia || '—')}</dd></div>`;
      agoraHTML = `<div class="bloco-corpo"><p class="bloco-materia">Pausa</p>
        <p class="bloco-objetivo">${esc(r.atual.objetivo || escolherFixo(SUGESTOES_PAUSA, r.dia + r.atual.id))}</p></div>`;
    } else if (r.fase === 'livre') {
      detalhesHTML = `
        <div><dt>Próximo bloco</dt><dd>às ${r.proximoBloco.inicio}</dd></div>
        <div><dt>Matéria</dt><dd>${esc(r.proximoBloco.materia || 'Pausa')}</dd></div>`;
      agoraHTML = `<div class="bloco-corpo"><p class="bloco-materia">Próximo: ${esc(r.proximoBloco.materia || 'Pausa')}</p>
        <p class="bloco-objetivo">Começa às ${r.proximoBloco.inicio}</p></div>`;
    }

    anel.style.strokeDashoffset = String(CIRCUNFERENCIA * Math.min(1, Math.max(0, fracaoPassada)));

    // Só reescrevo o HTML se mudou: evita perder o foco do teclado no botão.
    if (detalhes.dataset.html !== detalhesHTML) {
      detalhes.innerHTML = detalhesHTML;
      detalhes.dataset.html = detalhesHTML;
      detalhes.hidden = !detalhesHTML;
    }
    if (agoraEl.dataset.html !== agoraHTML) {
      agoraEl.innerHTML = agoraHTML;
      agoraEl.dataset.html = agoraHTML;
    }

    // Contador de questões do modo foco (o CSS só o mostra no modo foco).
    const fq = el.querySelector('[data-foco-questoes]');
    const fqHTML = contadorFocoHTML(r);
    if (fq.dataset.html !== fqHTML) {
      fq.innerHTML = fqHTML;
      fq.dataset.html = fqHTML;
    }

    // Humor do mascote: feliz logo após um check; a dormir nas pausas, nos
    // intervalos sem bloco ('livre') e no dia sem blocos. Só fica "em foco"
    // quando há mesmo um bloco de estudo a decorrer.
    const { perfil } = getEstado();
    let humor = 'foco';
    if (Date.now() < felizAte || r.fase === 'fim') humor = 'feliz';
    else if (r.fase === 'pausa' || r.fase === 'livre' || r.fase === 'vazio') humor = 'dormindo';
    const mascoteEl = el.querySelector('[data-mascote]');
    const chaveMascote = `${perfil?.mascote}-${humor}`;
    if (mascoteEl.dataset.chave !== chaveMascote) {
      const classe = humor === 'feliz' ? 'mascote--pula' : 'mascote--respira';
      mascoteEl.innerHTML = mascoteSVG(perfil?.mascote, humor, { classe });
      mascoteEl.dataset.chave = chaveMascote;
    }
  }

  // ---------- Contador de questões dentro do modo foco ----------
  // Conta para a matéria do bloco de estudo atual (fora de um bloco: "Geral").
  // Os números são os MESMOS da tela Questões (usa o counter.js).
  function materiaDoFoco(r) {
    return r.fase === 'estudo' ? (r.atual.materia || 'Geral') : 'Geral';
  }

  function contadorFocoHTML(r) {
    const materia = materiaDoFoco(r);
    const { acertos, erros } = contagem(r.dia, materia);
    return `
      <p class="foco-questoes-titulo"><span>Questões de <strong>${esc(materia)}</strong> hoje</span>
        <span class="num">${acertos} certas · ${erros} erradas</span></p>
      <div class="foco-questoes-botoes">
        <button type="button" class="botao" data-foco-somar="acertos">+1 acertei</button>
        <button type="button" class="botao grande--erro" data-foco-somar="erros">+1 errei</button>
        <button type="button" class="botao botao--fantasma" data-foco-desfazer ${podeDesfazer() ? '' : 'disabled'}>↶ Desfazer</button>
      </div>`;
  }

  function aoAtualizarTique(r) {
    ultimoTique = r;
    // A lista só é redesenhada quando muda o bloco atual, a fase ou o dia.
    const chave = `${r.dia}|${r.fase}|${r.atual?.id ?? ''}|${r.blocos.length}`;
    if (chave !== chaveLista) {
      chaveLista = chave;
      desenharLista(r);
    }
    atualizarRelogio(r);
  }

  // ---------- Cliques (delegação: um só "ouvinte" para a tela toda) ----------
  function aoClicar(e) {
    const check = e.target.closest('[data-check]');
    if (check && ultimoTique) {
      const chave = check.dataset.check;
      const dia = ultimoTique.dia;
      const marcar = check.getAttribute('aria-checked') !== 'true';
      const naLista = Boolean(check.closest('[data-lista]'));
      atualizar((estado) => {
        estado.progresso[dia] ??= { feitos: {} };
        estado.progresso[dia].feitos ??= {};
        if (marcar) estado.progresso[dia].feitos[chave] = true;
        else delete estado.progresso[dia].feitos[chave];
      });
      // A lista foi redesenhada: devolve o foco ao botão "novo" (teclado).
      const zona = naLista ? '[data-lista]' : '[data-agora]';
      const novo = [...el.querySelectorAll(`${zona} [data-check]`)].find((b) => b.dataset.check === chave);
      novo?.focus();
      if (marcar) {
        if (getEstado().config.animacoes) soltarEstrelinhas(novo ?? check);
        felizAte = Date.now() + 3000;
        // Foi o último bloco de estudo que faltava hoje? Celebração maior.
        const feitosAgora = feitosDoDia(dia);
        const estudos = ultimoTique.blocos.filter((b) => b.tipo === 'estudo');
        if (estudos.length && estudos.every((b) => feitosAgora[chaveBloco(b)])) {
          if (getEstado().config.animacoes) confete();
          toast(sortear(DIA_COMPLETO), 4000);
        } else {
          toast(sortear(PARABENS));
        }
      }
      return;
    }
    const somarBotao = e.target.closest('[data-foco-somar]');
    if (somarBotao && ultimoTique) {
      const campo = somarBotao.dataset.focoSomar;
      somar(ultimoTique.dia, materiaDoFoco(ultimoTique), campo);
      // O contador foi redesenhado: devolve o foco ao mesmo botão.
      const novo = el.querySelector(`[data-foco-somar="${campo}"]`);
      novo?.focus();
      if (getEstado().config.animacoes) novo?.classList.add('pulo');
      return;
    }
    if (e.target.closest('[data-foco-desfazer]')) {
      if (desfazer()) toast('Desfeito ↶');
      el.querySelector('[data-foco-desfazer]')?.focus();
      return;
    }
    if (e.target.closest('[data-flutuante]')) {
      abrirRelogioFlutuante().catch(() => toast('Não consegui abrir o relógio flutuante 😕'));
      return;
    }
    if (e.target.closest('[data-foco]')) alternarFoco();
    if (e.target.closest('[data-fechar-dia]')) abrirCartaoHumor();
  }

  function alternarFoco(forcar) {
    const ligado = document.body.classList.toggle('modo-foco', forcar);
    const botao = el.querySelector('[data-foco] span');
    if (botao) botao.textContent = ligado ? 'Sair do foco' : 'Modo foco';
  }

  function aoTeclar(e) {
    if (e.key === 'Escape' && document.body.classList.contains('modo-foco')) alternarFoco(false);
  }

  el.addEventListener('click', aoClicar);
  document.addEventListener('keydown', aoTeclar);

  // "🟢 2 amigos estudando agora" (só com contas na nuvem). Atualiza a
  // cada minuto. Fica escondido se ninguém estiver estudando: zero não
  // é notícia, e assim não distrai.
  async function atualizarAmigosAgora() {
    const link = el.querySelector('[data-amigos-agora]');
    if (!link) return;
    if (getEstado().config.semSocial) { link.hidden = true; return; } // modo sem social
    try {
      const n = await contarEstudandoAgora();
      link.hidden = n === 0;
      link.textContent = n === 1 ? '1 amigo estudando agora' : `${n} amigos estudando agora`;
    } catch {
      link.hidden = true; // sem internet, ou ainda sem a tabela: só não mostra
    }
  }
  let temporizadorAmigos = null;
  if (nuvemAtiva) {
    atualizarAmigosAgora();
    temporizadorAmigos = setInterval(atualizarAmigosAgora, 60 * 1000);
  }

  desenharEstrutura();
  const pararTique = aoTique(aoAtualizarTique);
  const pararEstado = aoMudar((_estado, origem) => {
    // Dados novos (check, ou chegaram da nuvem): força redesenhar a lista.
    if (origem === 'nuvem' || origem === 'carregar') { desenharEstrutura(); return; }
    chaveLista = '';
    if (ultimoTique) aoAtualizarTique(ultimoTique);
  });

  // Função de "limpeza", chamada pelo main.js ao sair desta tela.
  return () => {
    pararTique();
    pararEstado();
    el.removeEventListener('click', aoClicar);
    document.removeEventListener('keydown', aoTeclar);
    clearInterval(temporizadorAmigos);
    alternarFoco(false);
  };
}
