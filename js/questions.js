// =========================================================
// questions.js — a tela "Questões": contador grande, resumo de hoje e
// gráfico da semana. Os dados vivem em counter.js; aqui é só o ecrã.
// =========================================================

import { locale } from './i18n.js';
import { getEstado, aoMudar } from './storage.js';
import { aoTique } from './timer.js';
import {
  contagem, somar, desfazer, podeDesfazer, definir, totaisDoDia,
  datasDaSemana, resumoSemana, percentual, hojeChave,
} from './counter.js';
import { graficoSemana, ligarDicas } from './chart.js';
import { blocosDoDia } from './schedule.js';
import { esc, icone, toast } from './ui.js';
import { formatDataLonga } from './time.js';

// Lembrada entre visitas à tela (mas não guardada no navegador).
let materiaManual = null;     // matéria escolhida à mão
let blocoDaEscolha = null;    // bloco atual no momento dessa escolha
let ultimaAcao = null;        // 'acertos' | 'erros' (para a frase gentil)

// Frases positivas. Nenhuma fala de "nota baixa": o foco é o esforço.
function fraseDoMomento(acertos, erros) {
  const feitas = acertos + erros;
  if (feitas === 0) return 'Primeira questão do dia? Bora, sem pressa ✨';
  if (ultimaAcao === 'erros') {
    return ['Errar mostra o que revisar. Isso é ouro 💡', 'Erro anotado = assunto descoberto!', 'Tudo bem errar: é assim que o cérebro aprende.'][feitas % 3];
  }
  if (feitas % 10 === 0) return `${feitas} questões! Que constância 🌟`;
  return ['Cada questão é um treino a mais.', 'Um passinho de cada vez 🐾', 'Você está construindo isso todo dia.'][feitas % 3];
}

export function montarQuestoes(el) {
  let semana = 0;            // 0 = esta semana, −1 = passada...
  let corrigindo = false;
  let blocoAtual = null;     // bloco de estudo a decorrer agora (do relógio)

  // A matéria "ativa": a escolhida à mão (se ainda for o mesmo bloco),
  // senão a do bloco atual, senão a primeira que houver.
  function materiaAtiva() {
    if (materiaManual && blocoDaEscolha === (blocoAtual?.id ?? null)) return materiaManual;
    materiaManual = null;
    return blocoAtual?.materia || listaMaterias()[0] || 'Geral';
  }

  function listaMaterias() {
    const { perfil, cronograma } = getEstado();
    const dia = hojeChave();
    const todas = [
      blocoAtual?.materia,
      ...blocosDoDia(cronograma).filter((b) => b.tipo === 'estudo').map((b) => b.materia),
      ...(perfil?.materias ?? []),
      ...totaisDoDia(dia).porMateria.map((m) => m.materia),
      materiaManual,
    ].filter(Boolean);
    // Sem repetidas, mantendo a ordem (a do bloco atual fica primeiro).
    return [...new Set(todas)];
  }

  el.innerHTML = `
    <section class="questoes">
      <header class="crono-topo">
        <p class="eyebrow">${esc(formatDataLonga())}</p>
        <h1>Questões</h1>
      </header>
      <div class="questoes-grid">
        <article class="card contador" data-contador></article>
        <div class="questoes-lado">
          <article class="card" data-hoje></article>
          <article class="card semana" data-semana></article>
        </div>
      </div>
    </section>`;

  const $ = (s) => el.querySelector(s);

  // ---------- Contador ----------
  function desenharContador() {
    const dia = hojeChave();
    const materia = materiaAtiva();
    const { acertos, erros } = contagem(dia, materia);
    const pct = percentual(acertos, erros);

    $('[data-contador]').innerHTML = `
      <span class="fita">contador</span>
      <div class="materias-escolha" role="radiogroup" aria-label="Matéria">
        ${listaMaterias().map((m) => `
          <button type="button" role="radio" aria-checked="${m === materia}" data-materia="${esc(m)}">
            ${esc(m)}${m === blocoAtual?.materia ? ' <span class="selo">agora</span>' : ''}
          </button>`).join('')}
        <button type="button" class="outra" data-outra aria-label="Outra matéria">${icone('mais')}</button>
      </div>
      <form class="outra-form" data-outra-form hidden>
        <input name="nome" maxlength="40" placeholder="Nome da matéria" aria-label="Nome da outra matéria">
        <button class="botao botao--secundario" type="submit">Usar</button>
      </form>

      <dl class="placar" aria-live="polite">
        <div><dt>Feitas</dt><dd>${acertos + erros}</dd></div>
        <div><dt>Acertos</dt><dd>${acertos}</dd></div>
        <div><dt>Acerto</dt><dd>${pct === null ? '—' : `${pct}%`}</dd></div>
      </dl>

      <div class="botoes-grandes">
        <button type="button" class="botao grande grande--acerto" data-somar="acertos">
          <span class="mais1">+1</span> acertei
        </button>
        <button type="button" class="botao grande grande--erro" data-somar="erros">
          <span class="mais1">+1</span> errei
        </button>
      </div>

      <p class="frase">${esc(fraseDoMomento(acertos, erros))}</p>

      <div class="grupo-botoes contador-acoes">
        <button type="button" class="botao botao--fantasma" data-desfazer ${podeDesfazer() ? '' : 'disabled'}>↶ Desfazer</button>
        <button type="button" class="botao botao--fantasma" data-corrigir>${icone('editar')} Corrigir números</button>
      </div>

      <form class="corrigir-form" data-corrigir-form ${corrigindo ? '' : 'hidden'}>
        <label class="campo"><span>Acertos</span><input type="number" name="acertos" min="0" step="1" inputmode="numeric" value="${acertos}"></label>
        <label class="campo"><span>Erros</span><input type="number" name="erros" min="0" step="1" inputmode="numeric" value="${erros}"></label>
        <div class="grupo-botoes">
          <button type="button" class="botao botao--fantasma" data-cancelar-correcao>Cancelar</button>
          <button type="submit" class="botao">Salvar</button>
        </div>
      </form>`;
  }

  // ---------- Hoje por matéria ----------
  function desenharHoje() {
    const t = totaisDoDia(hojeChave());
    const pct = percentual(t.acertos, t.erros);
    $('[data-hoje]').innerHTML = `
      <span class="fita fita--manteiga">hoje</span>
      <div class="resumo-topo">
        <h2>Hoje no total</h2>
        <strong>${t.acertos + t.erros} feitas${pct === null ? '' : ` · ${pct}% de acerto`}</strong>
      </div>
      ${t.porMateria.length ? `
        <ul class="por-materia">
          ${t.porMateria.map((m) => `
            <li><span>${esc(m.materia)}</span>
              <span class="num">${m.acertos + m.erros} feitas · ${m.acertos} certas</span></li>`).join('')}
        </ul>` : '<p class="suave" style="margin:0">Ainda nada por aqui. As questões de hoje aparecem nesta lista.</p>'}`;
  }

  // ---------- Semana ----------
  function desenharSemana() {
    const datas = datasDaSemana(semana);
    const r = resumoSemana(datas);
    const pct = percentual(r.acertos, r.erros);
    const fmt = new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short' });
    const intervalo = `${fmt.format(datas[0])} – ${fmt.format(datas[6])}`.replace(/\./g, '');
    const titulo = semana === 0 ? 'Esta semana' : semana === -1 ? 'Semana passada' : `Há ${-semana} semanas`;

    $('[data-semana]').innerHTML = `
      <span class="fita">semana</span>
      <div class="semana-topo">
        <button type="button" class="botao botao--fantasma botao--icone" data-semana-nav="-1" aria-label="Semana anterior">‹</button>
        <div class="semana-titulo"><h2>${titulo}</h2><span class="suave">${intervalo}</span></div>
        <button type="button" class="botao botao--fantasma botao--icone" data-semana-nav="1" aria-label="Próxima semana" ${semana >= 0 ? 'disabled' : ''}>›</button>
      </div>
      <dl class="semana-totais">
        <div><dt>Feitas</dt><dd>${r.acertos + r.erros}</dd></div>
        <div><dt>Acertos</dt><dd>${r.acertos}</dd></div>
        <div><dt>Acerto</dt><dd>${pct === null ? '—' : `${pct}%`}</dd></div>
      </dl>
      ${r.acertos + r.erros ? graficoSemana(r.dias, hojeChave()) : `
        <p class="suave semana-vazia">Nenhuma questão nesta semana${semana === 0 ? ' ainda. O gráfico enche conforme você treina 🌱' : '.'}</p>`}
      ${r.porMateria.length ? `
        <ul class="por-materia">
          ${r.porMateria.map((m) => `<li><span>${esc(m.materia)}</span><span class="num">${m.acertos + m.erros} feitas · ${percentual(m.acertos, m.erros)}%</span></li>`).join('')}
        </ul>` : ''}`;
    ligarDicas($('[data-semana]'));
  }

  function desenharTudo() {
    desenharContador();
    desenharHoje();
    desenharSemana();
  }

  // ---------- Eventos ----------
  function aoClicar(e) {
    const b = e.target.closest('button');
    if (!b) return;

    if (b.dataset.somar) {
      const campo = b.dataset.somar;
      somar(hojeChave(), materiaAtiva(), campo);
      ultimaAcao = campo;
      // Devolve o foco ao mesmo botão (a tela foi redesenhada).
      el.querySelector(`[data-somar="${campo}"]`)?.focus();
      if (getEstado().config.animacoes) {
        const novo = el.querySelector(`[data-somar="${campo}"]`);
        novo?.classList.add('pulo');
      }
      return;
    }
    if (b.dataset.materia) {
      materiaManual = b.dataset.materia;
      blocoDaEscolha = blocoAtual?.id ?? null;
      corrigindo = false;
      ultimaAcao = null;
      desenharContador();
      el.querySelector(`[data-materia="${CSS.escape(materiaManual)}"]`)?.focus();
      return;
    }
    if ('outra' in b.dataset) {
      const f = $('[data-outra-form]');
      f.hidden = !f.hidden;
      if (!f.hidden) f.elements.nome.focus();
      return;
    }
    if ('desfazer' in b.dataset) {
      const d = desfazer();
      if (d) toast(`Desfeito: −1 ${d.campo === 'acertos' ? 'acerto' : 'erro'} em ${d.materia}`);
      ultimaAcao = null;
      return;
    }
    if ('corrigir' in b.dataset) {
      corrigindo = !corrigindo;
      desenharContador();
      if (corrigindo) $('[data-corrigir-form]').elements.acertos.focus();
      return;
    }
    if ('cancelarCorrecao' in b.dataset) {
      corrigindo = false;
      desenharContador();
      return;
    }
    if (b.dataset.semanaNav) {
      semana = Math.min(0, semana + Number(b.dataset.semanaNav));
      desenharSemana();
    }
  }

  function aoSubmeter(e) {
    e.preventDefault();
    const f = e.target;
    if (f.matches('[data-outra-form]')) {
      const nome = f.elements.nome.value.trim();
      if (!nome) return;
      materiaManual = nome;
      blocoDaEscolha = blocoAtual?.id ?? null;
      desenharContador();
      return;
    }
    if (f.matches('[data-corrigir-form]')) {
      const a = Number(f.elements.acertos.value);
      const r = Number(f.elements.erros.value);
      if (!Number.isInteger(a) || !Number.isInteger(r) || a < 0 || r < 0) {
        toast('Use números inteiros, de 0 para cima.');
        return;
      }
      corrigindo = false;
      definir(hojeChave(), materiaAtiva(), a, r);
      toast('Números corrigidos ✨');
    }
  }

  el.addEventListener('click', aoClicar);
  el.addEventListener('submit', aoSubmeter);

  // O bloco atual pode mudar enquanto a tela está aberta (ex.: 14:50 → 15:00).
  const pararTique = aoTique((r) => {
    const novo = r.fase === 'estudo' ? r.atual : null;
    if ((novo?.id ?? null) !== (blocoAtual?.id ?? null)) {
      blocoAtual = novo;
      desenharContador();
    }
  });
  const pararEstado = aoMudar(() => desenharTudo());

  desenharTudo();
  return () => {
    pararTique();
    pararEstado();
    el.removeEventListener('click', aoClicar);
    el.removeEventListener('submit', aoSubmeter);
  };
}
