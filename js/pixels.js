// =========================================================
// pixels.js — a tela "Humor": cada dia vira um pixel colorido.
//
// Duas grades à escolha: "Produtividade" e "Gostei do dia".
// Duas vistas: Mês (calendário com quadrados grandes) e Ano (o clássico
// "year in pixels": 12 colunas de meses × 31 linhas de dias).
// Tocar num pixel mostra o resumo desse dia ao lado, e dá para editar.
// =========================================================

import { locale } from './i18n.js';
import { getEstado, aoMudar } from './storage.js';
import { ESCALAS, humorDoDia, carinha, abrirCartaoHumor } from './mood.js';
import { totaisDoDia, percentual } from './counter.js';
import { blocosDoDia } from './schedule.js';
import { esc, icone } from './ui.js';
import { dateKey, pad2 } from './time.js';

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const DIAS_CAB = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

function chaveDe(ano, mes, dia) {
  return `${ano}-${pad2(mes + 1)}-${pad2(dia)}`;
}

function diasNoMes(ano, mes) {
  return new Date(ano, mes + 1, 0).getDate(); // dia 0 do mês seguinte = último dia deste
}

export function montarPixels(el) {
  const hoje = new Date();
  let escala = 'produtividade';  // ou 'gostei'
  let vista = 'mes';             // ou 'ano'
  let ano = hoje.getFullYear();
  let mes = hoje.getMonth();
  let selecionado = dateKey(hoje);
  const hojeChave = dateKey(hoje);

  el.innerHTML = `
    <section class="pixels">
      <header class="pixels-topo">
        <div>
          <p class="eyebrow">diário de humor</p>
          <h1>Mood pixels</h1>
        </div>
        <button type="button" class="botao" data-fechar-dia>${icone('estrela')} Fechar o dia</button>
      </header>
      <div class="pixels-grid">
        <article class="card pixels-card">
          <span class="fita">pixels</span>
          <div class="pixels-controles">
            <div class="alternador" role="tablist" aria-label="Qual grade" data-escalas></div>
            <div class="alternador" role="tablist" aria-label="Mês ou ano" data-vistas></div>
          </div>
          <div class="pixels-nav">
            <button type="button" class="botao botao--fantasma botao--icone" data-nav="-1" aria-label="Anterior">‹</button>
            <h2 data-titulo></h2>
            <button type="button" class="botao botao--fantasma botao--icone" data-nav="1" aria-label="Seguinte">›</button>
          </div>
          <div data-grade></div>
          <div class="pixels-legenda" data-legenda></div>
          <p class="pixels-conta suave" data-conta></p>
        </article>
        <aside class="card detalhe-dia" data-detalhe aria-live="polite"></aside>
      </div>
    </section>`;

  const $ = (s) => el.querySelector(s);

  function nivelDe(dia) {
    return humorDoDia(dia)?.[escala] ?? null;
  }

  function textoDoPixel(dia, d) {
    const n = nivelDe(dia);
    const data = d.toLocaleDateString(locale(), { day: 'numeric', month: 'long' });
    if (dia > hojeChave) return `${data}: ainda não chegou`;
    return n ? `${data}: ${n} de 5, ${ESCALAS[escala].rotulos[n - 1]}` : `${data}: sem registro`;
  }

  // Um pixel = um botão (dá para focar com Tab e abrir com Enter).
  function pixel(dia, d, conteudo = '') {
    const n = nivelDe(dia);
    const futuro = dia > hojeChave;
    const classes = ['pixel', `escala-${escala}`, n ? `nivel-${n}` : 'sem-registro',
      futuro ? 'futuro' : '', dia === hojeChave ? 'hoje' : '', dia === selecionado ? 'selecionado' : ''].join(' ');
    return `<button type="button" class="${classes}" data-dia="${dia}" ${futuro ? 'disabled' : ''}
      aria-label="${esc(textoDoPixel(dia, d))}" title="${esc(textoDoPixel(dia, d))}">${conteudo}</button>`;
  }

  // ---------- Vista Mês: calendário ----------
  function gradeMes() {
    const primeiro = new Date(ano, mes, 1);
    const vazios = (primeiro.getDay() + 6) % 7; // quantos dias antes da 1.ª segunda
    const celulas = [];
    for (let i = 0; i < vazios; i++) celulas.push('<span class="pixel-espaco"></span>');
    for (let dia = 1; dia <= diasNoMes(ano, mes); dia++) {
      const chave = chaveDe(ano, mes, dia);
      const n = nivelDe(chave);
      // Número do dia + nível escrito: a cor nunca é a única pista.
      celulas.push(pixel(chave, new Date(ano, mes, dia),
        `<span class="pixel-dia">${dia}</span>${n ? `<span class="pixel-nivel">${n}</span>` : ''}`));
    }
    return `
      <div class="grade-mes">
        ${DIAS_CAB.map((d) => `<span class="grade-cab">${d}</span>`).join('')}
        ${celulas.join('')}
      </div>`;
  }

  // ---------- Vista Ano: 12 colunas × 31 linhas ----------
  function gradeAno() {
    let html = '<div class="grade-ano"><span></span>';
    html += MESES.map((m) => `<span class="grade-cab">${m[0]}</span>`).join('');
    for (let dia = 1; dia <= 31; dia++) {
      html += `<span class="grade-linha">${dia}</span>`;
      for (let m = 0; m < 12; m++) {
        html += dia <= diasNoMes(ano, m)
          ? pixel(chaveDe(ano, m, dia), new Date(ano, m, dia))
          : '<span class="pixel-espaco"></span>'; // ex.: 30 de fevereiro
      }
    }
    return `${html}</div>`;
  }

  function desenharGrade() {
    $('[data-escalas]').innerHTML = Object.entries(ESCALAS).map(([k, e]) =>
      `<button type="button" role="tab" aria-selected="${k === escala}" data-escala="${k}">${e.titulo}</button>`).join('');
    $('[data-vistas]').innerHTML = [['mes', 'Mês'], ['ano', 'Ano']].map(([k, t]) =>
      `<button type="button" role="tab" aria-selected="${k === vista}" data-vista="${k}">${t}</button>`).join('');

    $('[data-titulo]').textContent = vista === 'mes' ? `${MESES[mes]} ${ano}` : String(ano);
    // Dá para ver meses/anos futuros (os dias futuros aparecem, mas ficam
    // bloqueados: só se pinta um dia quando ele já chegou).

    $('[data-grade]').innerHTML = vista === 'mes' ? gradeMes() : gradeAno();

    $('[data-legenda]').innerHTML = `
      ${ESCALAS[escala].rotulos.map((r, i) => `
        <span><i class="pixel-amostra escala-${escala} nivel-${i + 1}"></i>${i + 1} · ${r}</span>`).join('')}
      <span><i class="pixel-amostra sem-registro"></i>sem registro</span>`;

    // Contagem gentil: quantos pixels pintados (sem médias nem "notas").
    const { humor = {} } = getEstado();
    const prefixo = vista === 'mes' ? `${ano}-${pad2(mes + 1)}` : `${ano}`;
    const n = Object.keys(humor).filter((k) => k.startsWith(prefixo)).length;
    $('[data-conta]').textContent = n
      ? `${n} ${n === 1 ? 'pixel pintado' : 'pixels pintados'} ${vista === 'mes' ? 'neste mês' : 'neste ano'} ✨`
      : 'Nenhum pixel ainda. O primeiro aparece quando fechar o dia 🌱';
  }

  // ---------- Resumo do dia escolhido ----------
  function desenharDetalhe() {
    const dia = selecionado;
    const [a, m, d] = dia.split('-').map(Number);
    const data = new Date(a, m - 1, d);
    const h = humorDoDia(dia);
    const { cronograma, progresso } = getEstado();
    const feitos = Object.keys(progresso[dia]?.feitos ?? {}).length;
    const estudos = blocosDoDia(cronograma, data).filter((b) => b.tipo === 'estudo').length;
    const q = totaisDoDia(dia);
    const pct = percentual(q.acertos, q.erros);
    const linhaHumor = (k) => h ? `
      <div class="detalhe-humor">${carinha(h[k], k)}
        <div><span class="suave">${ESCALAS[k].titulo}</span><strong>${h[k]} de 5 · ${ESCALAS[k].rotulos[h[k] - 1]}</strong></div>
      </div>` : '';

    $('[data-detalhe]').innerHTML = `
      <span class="fita fita--manteiga">${dia === hojeChave ? 'hoje' : 'dia'}</span>
      <h2>${esc(data.toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' }))}</h2>
      ${h ? linhaHumor('produtividade') + linhaHumor('gostei') : '<p class="suave">Este dia ainda não tem pixel.</p>'}
      <dl class="detalhe-numeros">
        <div><dt>Blocos feitos</dt><dd>${feitos}${estudos ? ` <small>de ${estudos}</small>` : ''}</dd></div>
        <div><dt>Questões</dt><dd>${q.acertos + q.erros}${pct === null ? '' : ` <small>${pct}%</small>`}</dd></div>
      </dl>
      <button type="button" class="botao ${h ? 'botao--secundario' : ''}" data-editar-dia>
        ${icone('editar')} ${h ? 'Editar humor' : 'Pintar este dia'}
      </button>`;
  }

  function desenharTudo() {
    desenharGrade();
    desenharDetalhe();
  }

  function aoClicar(e) {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.escala) { escala = b.dataset.escala; desenharGrade(); return; }
    if (b.dataset.vista) {
      vista = b.dataset.vista;
      // Ao voltar para o mês, mostra o mês do dia selecionado.
      if (vista === 'mes') { const [a, m] = selecionado.split('-').map(Number); ano = a; mes = m - 1; }
      desenharGrade();
      return;
    }
    if (b.dataset.nav) {
      const passo = Number(b.dataset.nav);
      if (vista === 'ano') ano += passo;
      else { mes += passo; if (mes < 0) { mes = 11; ano--; } if (mes > 11) { mes = 0; ano++; } }
      desenharGrade();
      return;
    }
    if (b.dataset.dia) {
      selecionado = b.dataset.dia;
      desenharTudo();
      el.querySelector(`[data-dia="${selecionado}"]`)?.focus();
      return;
    }
    if ('editarDia' in b.dataset) { abrirCartaoHumor(selecionado); return; }
    if ('fecharDia' in b.dataset) {
      selecionado = hojeChave;
      abrirCartaoHumor(hojeChave);
    }
  }

  el.addEventListener('click', aoClicar);
  const pararEstado = aoMudar(() => desenharTudo());
  desenharTudo();

  return () => {
    pararEstado();
    el.removeEventListener('click', aoClicar);
  };
}
