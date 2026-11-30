// =========================================================
// editor.js — a tela "Cronograma":
//   - importar CSV/JSON (arrastar ou escolher)
//   - baixar o modelo e exportar o cronograma atual
//   - editor simples: adicionar, editar e apagar blocos
// =========================================================

import { t } from './i18n.js';
import { getEstado, atualizar } from './storage.js';
import {
  importarCronograma, validarBloco, encontrarSobreposicoes, exportarCSV, modeloCSV,
  porInicio, ehData, rotuloDia,
} from './schedule.js';
import { atualizarRelogioAgora } from './timer.js';
import { ORDEM_DIAS, NOMES_DIAS, weekdayKey, formatDataCurta } from './time.js';
import { esc, icone, toast, baixarArquivo } from './ui.js';

const MAX_ERROS_VISIVEIS = 8;

export function montarCronograma(el) {
  // Começa no dia da semana de hoje: é o mais provável de querer mexer.
  let aba = weekdayKey();
  let editandoId = null; // null = a criar um bloco novo

  el.innerHTML = `
    <section>
      <header class="crono-topo">
        <p class="eyebrow">seu horário</p>
        <h1>Cronograma</h1>
        <p>Importe um arquivo ou ajuste os blocos aqui. Reimportar troca o horário, mas os blocos que você já marcou continuam marcados.</p>
      </header>

      <div class="crono-grid">
        <div class="card importar">
          <span class="fita">importar</span>
          <h2>Carregar arquivo</h2>
          <label class="zona-arquivo" data-zona>
            <input type="file" accept=".csv,.json,text/csv,application/json" class="visually-hidden" data-arquivo>
            ${icone('subir')}
            <strong>Arraste o arquivo aqui</strong>
            <span>ou clique para escolher (.csv ou .json)</span>
          </label>
          <div class="resultado-import" data-resultado aria-live="polite"></div>
          <div class="grupo-botoes">
            <button type="button" class="botao botao--secundario" data-modelo>${icone('baixar')} Baixar modelo</button>
            <button type="button" class="botao botao--secundario" data-exportar>${icone('baixar')} Exportar CSV</button>
          </div>
          <details class="formato">
            <summary>Como é o formato do CSV?</summary>
            <p>Colunas: dia, início, fim, tipo, matéria, objetivo. O dia pode ser
              <strong>seg, ter, qua, qui, sex, sab, dom</strong> (repete toda semana) ou uma data
              <strong>AAAA-MM-DD</strong> (vale só nesse dia e substitui a semana).</p>
            <code>dia,inicio,fim,tipo,materia,objetivo
seg,14:00,14:50,estudo,Matemática,Resolver 10 questões
seg,14:50,15:00,pausa,,Beber água e alongar</code>
          </details>
        </div>

        <div class="card editor">
          <span class="fita fita--manteiga">editar</span>
          <div class="editor-cabecalho">
            <h2 data-titulo></h2>
            <button type="button" class="botao" data-novo>${icone('mais')} Novo bloco</button>
          </div>
          <div class="abas" role="tablist" aria-label="Escolher o dia" data-abas></div>
          <form class="form-bloco" data-form hidden novalidate></form>
          <ul class="lista-editor" data-lista></ul>
        </div>
      </div>
    </section>`;

  const $ = (sel) => el.querySelector(sel);
  const resultado = $('[data-resultado]');
  const form = $('[data-form]');

  // ---------- Abas e lista ----------
  function desenhar() {
    const { cronograma } = getEstado();
    const contar = (dia) => cronograma.filter((b) => b.dia === dia).length;
    const nDatas = cronograma.filter((b) => ehData(b.dia)).length;

    $('[data-abas]').innerHTML = [...ORDEM_DIAS, 'datas'].map((d) => {
      const n = d === 'datas' ? nDatas : contar(d);
      const nome = d === 'datas' ? 'Datas' : NOMES_DIAS[d].slice(0, 3);
      return `<button type="button" role="tab" data-aba="${d}" aria-selected="${d === aba}">
        ${nome}${n ? `<span class="conta">${n}</span>` : ''}</button>`;
    }).join('');

    $('[data-titulo]').textContent = aba === 'datas' ? 'Datas especiais' : `Blocos de ${NOMES_DIAS[aba]}`;

    const lista = aba === 'datas'
      ? cronograma.filter((b) => ehData(b.dia)).sort((a, b) => a.dia.localeCompare(b.dia) || porInicio(a, b))
      : cronograma.filter((b) => b.dia === aba).sort(porInicio);

    if (!lista.length) {
      $('[data-lista]').innerHTML = `<li class="suave" style="background:none">
        ${aba === 'datas' ? 'Nenhuma data especial. Use para dias com horário diferente (provas, feriados…).' : 'Nenhum bloco neste dia ainda.'}
      </li>`;
      return;
    }

    let ultimaData = '';
    $('[data-lista]').innerHTML = lista.map((b) => {
      let cabecalho = '';
      if (aba === 'datas' && b.dia !== ultimaData) {
        ultimaData = b.dia;
        cabecalho = `<li class="data-grupo">${formatDataCurta(b.dia)}</li>`;
      }
      const titulo = b.tipo === 'pausa' ? 'Pausa' : esc(b.materia);
      return `${cabecalho}
        <li class="${b.tipo === 'pausa' ? 'e-pausa' : ''}">
          <span class="hora">${b.inicio}–${b.fim}</span>
          <span class="texto"><strong>${titulo}</strong>${b.objetivo ? `<span>${esc(b.objetivo)}</span>` : ''}</span>
          <span class="acoes">
            <button type="button" class="botao botao--fantasma botao--icone" data-editar="${b.id}" aria-label="Editar bloco das ${b.inicio}">${icone('editar')}</button>
            <button type="button" class="botao botao--fantasma botao--icone" data-apagar="${b.id}" aria-label="Apagar bloco das ${b.inicio}">${icone('lixo')}</button>
          </span>
        </li>`;
    }).join('');
  }

  // ---------- Formulário de bloco ----------
  function abrirForm(bloco) {
    editandoId = bloco?.id ?? null;
    const { perfil } = getEstado();
    const diaInicial = bloco?.dia ?? (aba === 'datas' ? '' : aba);
    const ehDataInicial = bloco ? ehData(bloco.dia) : aba === 'datas';

    form.innerHTML = `
      <label class="campo">
        <span>Dia</span>
        <select name="diaTipo">
          ${ORDEM_DIAS.map((d) => `<option value="${d}" ${!ehDataInicial && d === diaInicial ? 'selected' : ''}>${NOMES_DIAS[d]} (toda semana)</option>`).join('')}
          <option value="data" ${ehDataInicial ? 'selected' : ''}>Uma data específica…</option>
        </select>
      </label>
      <label class="campo" data-campo-data ${ehDataInicial ? '' : 'hidden'}>
        <span>Data</span>
        <input type="date" name="data" value="${ehDataInicial ? esc(diaInicial) : ''}">
      </label>
      <label class="campo"><span>Início</span><input type="time" name="inicio" value="${bloco?.inicio ?? ''}" required></label>
      <label class="campo"><span>Fim</span><input type="time" name="fim" value="${bloco?.fim ?? ''}" required></label>
      <label class="campo">
        <span>Tipo</span>
        <select name="tipo">
          <option value="estudo" ${bloco?.tipo !== 'pausa' ? 'selected' : ''}>Estudo</option>
          <option value="pausa" ${bloco?.tipo === 'pausa' ? 'selected' : ''}>Pausa</option>
        </select>
      </label>
      <label class="campo">
        <span>Matéria</span>
        <input name="materia" list="lista-materias" maxlength="40" value="${esc(bloco?.materia ?? '')}">
        <datalist id="lista-materias">${(perfil?.materias ?? []).map((m) => `<option value="${esc(m)}">`).join('')}</datalist>
      </label>
      <label class="campo largo"><span>Objetivo</span><input name="objetivo" maxlength="120" value="${esc(bloco?.objetivo ?? '')}" placeholder="Ex.: Resolver 10 questões de funções"></label>
      <p class="erro-campo largo" data-erro hidden></p>
      <div class="grupo-botoes">
        <button type="button" class="botao botao--fantasma" data-cancelar>Cancelar</button>
        <button type="submit" class="botao">${bloco ? 'Salvar alterações' : 'Adicionar bloco'}</button>
      </div>`;
    form.hidden = false;
    form.elements.inicio.focus();
  }

  function fecharForm() {
    form.hidden = true;
    form.innerHTML = '';
    editandoId = null;
  }

  form.addEventListener('change', (e) => {
    if (e.target.name === 'diaTipo') {
      form.querySelector('[data-campo-data]').hidden = e.target.value !== 'data';
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = form.elements;
    const dia = f.diaTipo.value === 'data' ? f.data.value : f.diaTipo.value;
    const { bloco, erros } = validarBloco({
      id: editandoId,
      dia,
      inicio: f.inicio.value,
      fim: f.fim.value,
      tipo: f.tipo.value,
      materia: f.materia.value,
      objetivo: f.objetivo.value,
    });

    const erroEl = form.querySelector('[data-erro]');
    const mostrar = (texto) => { erroEl.textContent = texto; erroEl.hidden = false; };
    if (erros.length) {
      // Primeira letra maiúscula: as mensagens de validação começam em minúscula.
      return mostrar(erros.map((x) => x.mensagem.charAt(0).toUpperCase() + x.mensagem.slice(1)).join(' '));
    }

    const outros = getEstado().cronograma.filter((b) => b.id !== bloco.id);
    const choque = encontrarSobreposicoes([...outros, bloco]).find(([a, b]) => a.id === bloco.id || b.id === bloco.id);
    if (choque) {
      const outro = choque[0].id === bloco.id ? choque[1] : choque[0];
      return mostrar(`Esse horário encosta no bloco das ${outro.inicio}–${outro.fim} (${rotuloDia(outro.dia)}). Ajuste o início ou o fim.`);
    }

    atualizar((estado) => {
      const i = estado.cronograma.findIndex((b) => b.id === bloco.id);
      if (i >= 0) estado.cronograma[i] = bloco;
      else estado.cronograma.push(bloco);
    });
    const eraEdicao = Boolean(editandoId);
    aba = ehData(bloco.dia) ? 'datas' : bloco.dia;
    fecharForm();
    desenhar();
    atualizarRelogioAgora();
    toast(eraEdicao ? 'Bloco atualizado ✨' : 'Bloco salvo ✨');
  });

  // ---------- Importar ----------
  async function importarArquivo(arquivo) {
    if (!arquivo) return;
    if (!/\.(csv|json|txt)$/i.test(arquivo.name)) {
      resultado.innerHTML = '<div class="problemas"><p>Esse arquivo não é CSV nem JSON.</p>Escolha um arquivo terminado em .csv ou .json.</div>';
      return;
    }
    const texto = await arquivo.text();
    const { blocos, erros } = importarCronograma(arquivo.name, texto);

    if (erros.length) {
      const visiveis = erros.slice(0, MAX_ERROS_VISIVEIS);
      const resto = erros.length - visiveis.length;
      resultado.innerHTML = `
        <div class="problemas">
          <p>Quase! Ainda não importei nada. Ajuste ${erros.length === 1 ? 'este ponto' : 'estes pontos'} e tente de novo:</p>
          <ul>${visiveis.map((x) => `<li><strong>${esc(x.onde)}${x.coluna ? `, coluna "${esc(x.coluna)}"` : ''}:</strong> ${esc(x.mensagem)}</li>`).join('')}</ul>
          ${resto > 0 ? `<p class="suave" style="font-weight:600;margin-top:6px">…e mais ${resto}.</p>` : ''}
        </div>`;
      return;
    }

    const temAntigo = getEstado().cronograma.length > 0;
    if (temAntigo && !confirm(t('Isto troca o cronograma atual pelo do arquivo. O que você já marcou fica guardado. Continuar?'))) return;

    atualizar((estado) => { estado.cronograma = blocos; });
    resultado.innerHTML = `<p class="ok">Pronto! ${blocos.length} blocos importados. 🎉</p>`;
    desenhar();
    atualizarRelogioAgora();
  }

  const zona = $('[data-zona]');
  const inputArquivo = $('[data-arquivo]');
  inputArquivo.addEventListener('change', () => {
    importarArquivo(inputArquivo.files[0]);
    inputArquivo.value = ''; // permite escolher o mesmo arquivo de novo
  });
  // Arrastar e soltar: é preciso "preventDefault" para o navegador não abrir o ficheiro.
  zona.addEventListener('dragover', (e) => { e.preventDefault(); zona.classList.add('arrastando'); });
  zona.addEventListener('dragleave', () => zona.classList.remove('arrastando'));
  zona.addEventListener('drop', (e) => {
    e.preventDefault();
    zona.classList.remove('arrastando');
    importarArquivo(e.dataTransfer.files[0]);
  });

  // ---------- Cliques gerais ----------
  el.addEventListener('click', (e) => {
    const alvo = e.target.closest('button');
    if (!alvo) return;

    if (alvo.dataset.aba) { aba = alvo.dataset.aba; fecharForm(); desenhar(); return; }
    if ('novo' in alvo.dataset) { abrirForm(null); return; }
    if ('cancelar' in alvo.dataset) { fecharForm(); return; }
    if ('modelo' in alvo.dataset) { baixarArquivo('modelo-cronograma.csv', modeloCSV()); return; }
    if ('exportar' in alvo.dataset) {
      const { cronograma } = getEstado();
      if (!cronograma.length) { toast('Ainda não tem blocos para exportar.'); return; }
      baixarArquivo('meu-cronograma.csv', exportarCSV(cronograma));
      return;
    }
    if (alvo.dataset.editar) {
      abrirForm(getEstado().cronograma.find((b) => b.id === alvo.dataset.editar));
      return;
    }
    if (alvo.dataset.apagar) {
      if (!confirm(t('Apagar este bloco?'))) return;
      atualizar((estado) => { estado.cronograma = estado.cronograma.filter((b) => b.id !== alvo.dataset.apagar); });
      fecharForm();
      desenhar();
      atualizarRelogioAgora();
    }
  });

  desenhar();
  return () => {};
}
