// =========================================================
// goals-screen.js — a tela "Objetivos": metas pessoais de cada dia,
// fora do cronograma (ex.: 20 questões, rever erros, terminar capítulo).
// Os dados vivem em goals.js; aqui é só o ecrã.
// =========================================================

import { locale, t } from './i18n.js';
import { aoMudar, getEstado } from './storage.js';
import {
  TIPOS, SUGESTOES, objetivosDoDia, progressoDe, resumoDoDia, validarObjetivo,
  salvarObjetivo, apagarObjetivo, mudarValor, copiarObjetivos,
} from './goals.js';
import { esc, icone, toast, confete, soltarEstrelinhas } from './ui.js';
import { dateKey } from './time.js';

const CELEBRAR = [
  'Objetivo cumprido! 🎉',
  'Conseguiu! Que orgulho ✨',
  'Meta batida! Você é incrível 🌟',
  'Feito! Pode riscar da lista 💛',
];

function diaMais(chave, n) {
  const [a, m, d] = chave.split('-').map(Number);
  return dateKey(new Date(a, m - 1, d + n));
}

// Versão curta para a lista de evolução: "qua, 25/11".
function rotuloCurto(chave, hoje) {
  if (chave === hoje) return 'Hoje';
  if (chave === diaMais(hoje, -1)) return 'Ontem';
  const [a, m, d] = chave.split('-').map(Number);
  const semana = new Date(a, m - 1, d).toLocaleDateString(locale(), { weekday: 'short' }).replace('.', '');
  return `${semana}, ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`;
}

function rotuloDia(chave, hoje) {
  if (chave === hoje) return 'Hoje';
  if (chave === diaMais(hoje, -1)) return 'Ontem';
  if (chave === diaMais(hoje, 1)) return 'Amanhã';
  const [a, m, d] = chave.split('-').map(Number);
  return new Date(a, m - 1, d).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'short' }).replace('.', '');
}

export function montarObjetivos(el) {
  const hoje = dateKey();
  let dia = hoje;
  let editando = null;      // id do objetivo em edição, 'novo', ou null
  let rascunho = null;      // valores pré-preenchidos (sugestões)

  el.innerHTML = `
    <section class="objetivos">
      <header class="crono-topo">
        <p class="eyebrow">metas suas, fora do cronograma</p>
        <h1>Objetivos</h1>
      </header>
      <div class="objetivos-grid">
        <article class="card objetivos-dia quadro-cortica" data-dia></article>
        <aside class="card evolucao" data-evolucao></aside>
      </div>
    </section>`;

  const $ = (s) => el.querySelector(s);

  // ---------- Um objetivo ----------
  function cartaoObjetivo(o) {
    const p = progressoDe(o, dia);
    const futuro = dia > hoje;
    const classe = `objetivo objetivo--${o.tipo} ${p.completo ? 'objetivo--completo' : ''}`;
    const acoes = `
      <span class="objetivo-acoes">
        <button type="button" class="botao botao--fantasma botao--icone" data-editar="${o.id}" aria-label="Editar ${esc(o.titulo)}">${icone('editar')}</button>
        <button type="button" class="botao botao--fantasma botao--icone" data-apagar="${o.id}" aria-label="Apagar ${esc(o.titulo)}">${icone('lixo')}</button>
      </span>`;

    if (o.tipo === 'tarefa') {
      return `
        <li class="${classe}">
          <button type="button" class="check" role="checkbox" aria-checked="${p.completo}" data-alternar="${o.id}"
            aria-label="${esc(o.titulo)}: marcar como feito" ${futuro ? 'disabled' : ''}>${icone('estrela')}</button>
          <div class="objetivo-corpo">
            <p class="objetivo-titulo">${esc(o.titulo)}</p>
            ${p.completo ? '<span class="selo">conseguiu! ✨</span>' : ''}
          </div>
          ${acoes}
        </li>`;
    }

    const textoMeta = o.tipo === 'questoes'
      ? `${p.valor} de ${p.meta} questões${o.materia ? ` de ${esc(o.materia)}` : ''}`
      : `${p.valor} de ${p.meta}`;
    const controles = o.tipo === 'numero'
      ? `<div class="objetivo-botoes">
           <button type="button" class="botao botao--secundario botao--icone" data-passo="-1" data-id="${o.id}" aria-label="Menos 1" ${futuro || !p.valor ? 'disabled' : ''}>−1</button>
           <button type="button" class="botao" data-passo="1" data-id="${o.id}" aria-label="Mais 1 em ${esc(o.titulo)}" ${futuro ? 'disabled' : ''}>+1</button>
         </div>`
      : `<a class="botao botao--secundario" href="#questoes">${icone('questoes')} Abrir contador</a>`;

    return `
      <li class="${classe}">
        <div class="objetivo-corpo">
          <p class="objetivo-titulo">${esc(o.titulo)} ${p.completo ? '<span class="selo">conseguiu! ✨</span>' : ''}</p>
          <div class="objetivo-meta">
            <div class="progresso-barra" role="progressbar" aria-valuemin="0" aria-valuemax="${p.meta}" aria-valuenow="${Math.min(p.valor, p.meta)}" aria-label="${esc(o.titulo)}">
              <span style="width:${p.fracao * 100}%"></span>
            </div>
            <strong>${textoMeta}</strong>
          </div>
          ${o.tipo === 'questoes' ? '<small class="suave">Conta sozinho com o contador de questões.</small>' : ''}
        </div>
        ${controles}
        ${acoes}
      </li>`;
  }

  // ---------- Formulário (novo / editar) ----------
  function formulario(o) {
    const v = o ?? rascunho ?? { titulo: '', tipo: 'tarefa', meta: 10, materia: '' };
    const { perfil } = getEstado();
    return `
      <form class="objetivo-form" data-form novalidate>
        ${o ? '' : `
          <div class="sugestoes">
            <span class="suave">Ideias rápidas:</span>
            ${SUGESTOES.map((s, i) => `<button type="button" class="chip-sugestao" data-sugestao="${i}">${esc(s.titulo)}</button>`).join('')}
          </div>`}
        <label class="campo largo"><span>Objetivo</span>
          <input name="titulo" maxlength="80" value="${esc(v.titulo)}" placeholder="Ex.: Rever os erros de ontem" required></label>
        <fieldset class="tipos largo">
          <legend>Tipo</legend>
          ${Object.entries(TIPOS).map(([k, t]) => `
            <label class="tipo-opcao">
              <input type="radio" name="tipo" value="${k}" ${v.tipo === k ? 'checked' : ''}>
              <span><strong>${t.nome}</strong><small>${t.dica}</small></span>
            </label>`).join('')}
        </fieldset>
        <label class="campo" data-campo-meta ${v.tipo === 'tarefa' ? 'hidden' : ''}><span>Meta</span>
          <input type="number" name="meta" min="1" step="1" inputmode="numeric" value="${v.tipo === 'tarefa' ? 10 : v.meta}"></label>
        <label class="campo" data-campo-materia ${v.tipo === 'questoes' ? '' : 'hidden'}><span>Só de uma matéria? (opcional)</span>
          <input name="materia" list="materias-objetivo" maxlength="40" value="${esc(v.materia ?? '')}" placeholder="Todas">
          <datalist id="materias-objetivo">${(perfil?.materias ?? []).map((m) => `<option value="${esc(m)}">`).join('')}</datalist></label>
        <p class="erro-campo largo" data-erro hidden></p>
        <div class="grupo-botoes largo">
          <button type="button" class="botao botao--fantasma" data-cancelar>Cancelar</button>
          <button type="submit" class="botao">${o ? 'Salvar' : 'Adicionar objetivo'}</button>
        </div>
      </form>`;
  }

  // ---------- Coluna do dia ----------
  function desenharDia() {
    const lista = objetivosDoDia(dia);
    const r = resumoDoDia(dia);
    const ontem = diaMais(dia, -1);
    const podeCopiar = !lista.length && objetivosDoDia(ontem).length > 0;
    const editado = lista.find((o) => o.id === editando);

    $('[data-dia]').innerHTML = `
      <span class="fita">${dia === hoje ? 'hoje' : 'dia'}</span>
      <div class="dia-nav">
        <button type="button" class="botao botao--fantasma botao--icone" data-mudar-dia="-1" aria-label="Dia anterior">‹</button>
        <div class="dia-nav-titulo">
          <h2>${esc(rotuloDia(dia, hoje))}</h2>
          ${r.total ? `<span class="suave">${r.completos} de ${r.total} ${r.total === 1 ? 'objetivo cumprido' : 'objetivos cumpridos'}</span>` : ''}
        </div>
        <button type="button" class="botao botao--fantasma botao--icone" data-mudar-dia="1" aria-label="Dia seguinte" ${dia >= diaMais(hoje, 7) ? 'disabled' : ''}>›</button>
      </div>
      ${dia !== hoje ? `<button type="button" class="botao botao--fantasma voltar-hoje" data-ir-hoje>Voltar para hoje</button>` : ''}

      ${lista.length ? `<ul class="lista-objetivos">${lista.map((o) => (o.id === editando ? `<li class="objetivo-editando">${formulario(o)}</li>` : cartaoObjetivo(o))).join('')}</ul>` : `
        <div class="objetivos-vazio">
          <p>${dia > hoje ? 'Planeje os objetivos deste dia 🗓️' : 'Nenhum objetivo para este dia ainda.'}</p>
          <p class="suave">Escolha 1 a 3 coisas importantes. Menos é mais 💛</p>
        </div>`}

      ${editando === 'novo' ? formulario(null) : `
        <div class="grupo-botoes">
          <button type="button" class="botao" data-novo>${icone('mais')} Novo objetivo</button>
          ${podeCopiar ? `<button type="button" class="botao botao--secundario" data-copiar>Repetir os de ${dia === hoje ? 'ontem' : 'dia anterior'}</button>` : ''}
        </div>`}`;

    if (editando === 'novo' || editado) $('[data-form] [name="titulo"]')?.focus();
  }

  // ---------- Evolução (últimos 7 dias) ----------
  function desenharEvolucao() {
    const dias = Array.from({ length: 7 }, (_, i) => diaMais(hoje, -i));
    let cumpridos = 0;
    const linhas = dias.map((d) => {
      const lista = objetivosDoDia(d);
      const r = resumoDoDia(d);
      cumpridos += r.completos;
      return `
        <li>
          <button type="button" class="evolucao-dia ${d === dia ? 'ativo' : ''}" data-ver-dia="${d}">
            <span class="evolucao-nome">${esc(rotuloCurto(d, hoje))}</span>
            ${lista.length ? `
              <span class="evolucao-pontos" aria-hidden="true">${lista.map((o) => `<i class="${progressoDe(o, d).completo ? 'ok' : ''}"></i>`).join('')}</span>
              <span class="evolucao-num">${r.completos}/${r.total}</span>` : '<span class="suave evolucao-num">—</span>'}
          </button>
        </li>`;
    }).join('');

    $('[data-evolucao]').innerHTML = `
      <span class="fita fita--manteiga">evolução</span>
      <h2>Últimos 7 dias</h2>
      <p class="evolucao-total"><strong>${cumpridos}</strong> ${cumpridos === 1 ? 'objetivo cumprido' : 'objetivos cumpridos'} ✨</p>
      <ul class="evolucao-lista">${linhas}</ul>
      <p class="suave legenda-pontos"><i class="ok"></i> cumprido &nbsp; <i></i> ainda não</p>`;
  }

  function desenharTudo() {
    desenharDia();
    desenharEvolucao();
  }

  // ---------- Eventos ----------
  function aoClicar(e) {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;

    if (d.passo) {
      const completou = mudarValor(dia, d.id, Number(d.passo));
      el.querySelector(`[data-passo="${d.passo}"][data-id="${d.id}"]`)?.focus();
      if (completou) celebrar(el.querySelector(`[data-passo="${d.passo}"][data-id="${d.id}"]`));
      return;
    }
    if (d.alternar) {
      const completou = mudarValor(dia, d.alternar, 0);
      const novo = el.querySelector(`[data-alternar="${d.alternar}"]`);
      novo?.focus();
      if (completou) celebrar(novo);
      return;
    }
    if (d.mudarDia) { dia = diaMais(dia, Number(d.mudarDia)); editando = null; desenharTudo(); return; }
    if ('irHoje' in d) { dia = hoje; editando = null; desenharTudo(); return; }
    if (d.verDia) { dia = d.verDia; editando = null; desenharTudo(); return; }
    if ('novo' in d) { editando = 'novo'; rascunho = null; desenharDia(); return; }
    if ('cancelar' in d) { editando = null; rascunho = null; desenharDia(); return; }
    if (d.sugestao) {
      rascunho = { ...SUGESTOES[Number(d.sugestao)], materia: '' };
      desenharDia();
      return;
    }
    if (d.editar) { editando = d.editar; desenharDia(); return; }
    if (d.apagar) {
      if (confirm(t('Apagar este objetivo?'))) apagarObjetivo(dia, d.apagar);
      return;
    }
    if ('copiar' in d) {
      const n = copiarObjetivos(diaMais(dia, -1), dia);
      toast(`${n} ${n === 1 ? 'objetivo copiado' : 'objetivos copiados'} ✨`);
    }
  }

  function celebrar(origem) {
    if (getEstado().config.animacoes) {
      if (origem) soltarEstrelinhas(origem);
      if (resumoDoDia(dia).completos === resumoDoDia(dia).total) confete();
    }
    toast(CELEBRAR[Math.floor(Math.random() * CELEBRAR.length)]);
  }

  function aoMudarForm(e) {
    if (e.target.name !== 'tipo') return;
    const form = e.target.form;
    form.querySelector('[data-campo-meta]').hidden = e.target.value === 'tarefa';
    form.querySelector('[data-campo-materia]').hidden = e.target.value !== 'questoes';
  }

  function aoSubmeter(e) {
    e.preventDefault();
    const f = e.target;
    const atual = editando !== 'novo' ? objetivosDoDia(dia).find((o) => o.id === editando) : null;
    const { obj, erro } = validarObjetivo({
      id: atual?.id,
      valor: atual?.valor,
      titulo: f.elements.titulo.value,
      tipo: f.elements.tipo.value,
      meta: f.elements.meta.value,
      materia: f.elements.materia.value,
    });
    if (erro) {
      const p = f.querySelector('[data-erro]');
      p.textContent = erro;
      p.hidden = false;
      return;
    }
    editando = null;
    rascunho = null;
    salvarObjetivo(dia, obj); // o aoMudar redesenha a tela
    toast(atual ? 'Objetivo atualizado ✨' : 'Objetivo adicionado ✨');
  }

  el.addEventListener('click', aoClicar);
  el.addEventListener('change', aoMudarForm);
  el.addEventListener('submit', aoSubmeter);
  const parar = aoMudar(() => {
    // Não redesenha a meio de uma edição (perderia o que está escrito).
    if (editando) { desenharEvolucao(); return; }
    desenharTudo();
  });
  desenharTudo();

  return () => {
    parar();
    el.removeEventListener('click', aoClicar);
    el.removeEventListener('change', aoMudarForm);
    el.removeEventListener('submit', aoSubmeter);
  };
}
