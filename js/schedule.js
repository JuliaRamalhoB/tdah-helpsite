// =========================================================
// schedule.js — tudo sobre o cronograma: validar, importar (CSV/JSON),
// descobrir os blocos de um dia e exportar de volta para CSV.
//
// Um "bloco" é um objeto assim:
//   { id, dia, inicio, fim, tipo, materia, objetivo }
//   dia:  'seg'...'dom' (repete toda semana) ou '2026-12-01' (só nesse dia)
//   tipo: 'estudo' ou 'pausa'
// =========================================================

import { parseCSV, toCSV } from './csv.js';
import {
  toMinutes, fromMinutes, parseDateKey, weekdayKey, dateKey,
  ORDEM_DIAS, NOMES_DIAS, formatDataCurta,
} from './time.js';

export const COLUNAS = ['dia', 'inicio', 'fim', 'tipo', 'materia', 'objetivo'];

// "Sábado " → "sabado". Assim aceitamos maiúsculas, acentos e espaços a mais.
function simplificar(texto) {
  return String(texto ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();
}

// Aceita "seg", "Segunda", "segunda-feira", "SÁB"... e datas AAAA-MM-DD.
export function normalizarDia(valor) {
  const v = simplificar(valor);
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return parseDateKey(v) ? v : null;
  const tres = v.slice(0, 3);
  if (ORDEM_DIAS.includes(tres)) return tres;
  // Também em inglês: mon, tue... (ou Monday, Tuesday...).
  const INGLES = { mon: 'seg', tue: 'ter', wed: 'qua', thu: 'qui', fri: 'sex', sat: 'sab', sun: 'dom' };
  return INGLES[tres] ?? null;
}

export function normalizarTipo(valor) {
  const t = simplificar(valor);
  if (['estudo', 'estudar', 'study'].includes(t)) return 'estudo';
  if (['pausa', 'intervalo', 'descanso', 'break', 'pause', 'rest'].includes(t)) return 'pausa';
  return null;
}

export function ehData(dia) {
  return /^\d{4}-\d{2}-\d{2}$/.test(dia);
}

export function rotuloDia(dia) {
  return ehData(dia) ? formatDataCurta(dia) : NOMES_DIAS[dia];
}

function novoId() {
  // crypto.randomUUID existe em https e em localhost. O "plano B" é só por segurança.
  return crypto.randomUUID?.() ?? `b${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

// Valida UM bloco "cru" (vindo do CSV, do JSON ou do editor).
// Devolve { bloco, erros }. As mensagens são para pessoas, não para programadores.
export function validarBloco(cru) {
  const erros = [];
  const texto = (v) => String(v ?? '').trim();

  const dia = normalizarDia(cru.dia);
  if (!dia) {
    erros.push({
      coluna: 'dia',
      mensagem: /^\d{4}-\d{2}-\d{2}$/.test(texto(cru.dia))
        ? `a data ${texto(cru.dia)} não existe no calendário. Confere o dia e o mês.`
        : texto(cru.dia)
        ? `"${texto(cru.dia)}" não é um dia que eu conheça. Use seg, ter, qua, qui, sex, sab, dom ou uma data como 2026-12-01.`
        : 'falta o dia. Use seg, ter, qua, qui, sex, sab, dom ou uma data como 2026-12-01.',
    });
  }

  const ini = toMinutes(cru.inicio);
  if (ini === null) {
    erros.push({
      coluna: 'inicio',
      mensagem: texto(cru.inicio)
        ? `"${texto(cru.inicio)}" não parece um horário. Escreva assim: 14:00.`
        : 'falta o horário de início (ex.: 14:00).',
    });
  }

  const fim = toMinutes(cru.fim);
  if (fim === null) {
    erros.push({
      coluna: 'fim',
      mensagem: texto(cru.fim)
        ? `"${texto(cru.fim)}" não parece um horário. Escreva assim: 14:50.`
        : 'falta o horário de fim (ex.: 14:50).',
    });
  }

  if (ini !== null && fim !== null && fim <= ini) {
    erros.push({
      coluna: 'fim',
      mensagem: `o fim (${fromMinutes(fim)}) precisa vir depois do início (${fromMinutes(ini)}).`,
    });
  }

  const tipo = normalizarTipo(cru.tipo);
  if (!tipo) {
    erros.push({
      coluna: 'tipo',
      mensagem: texto(cru.tipo)
        ? `"${texto(cru.tipo)}" não é um tipo válido. Use "estudo" ou "pausa".`
        : 'falta o tipo. Use "estudo" ou "pausa".',
    });
  }

  const materia = texto(cru.materia);
  if (tipo === 'estudo' && !materia) {
    erros.push({ coluna: 'materia', mensagem: 'blocos de estudo precisam de uma matéria.' });
  }

  if (erros.length) return { bloco: null, erros };

  return {
    erros,
    bloco: {
      id: cru.id || novoId(),
      dia,
      inicio: fromMinutes(ini),
      fim: fromMinutes(fim),
      tipo,
      materia,
      objetivo: texto(cru.objetivo),
    },
  };
}

// Procura blocos que se sobrepõem no mesmo dia (ex.: 14:00–15:00 e 14:30–15:30).
// Se deixássemos passar, o relógio não saberia qual bloco é o "atual".
export function encontrarSobreposicoes(blocos) {
  const porDia = new Map();
  for (const b of blocos) {
    if (!porDia.has(b.dia)) porDia.set(b.dia, []);
    porDia.get(b.dia).push(b);
  }
  const pares = [];
  for (const lista of porDia.values()) {
    lista.sort(porInicio);
    for (let i = 1; i < lista.length; i++) {
      if (toMinutes(lista[i].inicio) < toMinutes(lista[i - 1].fim)) {
        pares.push([lista[i - 1], lista[i]]);
      }
    }
  }
  return pares;
}

export function porInicio(a, b) {
  return toMinutes(a.inicio) - toMinutes(b.inicio);
}

// Lê o texto de um ficheiro .csv ou .json e devolve { blocos, erros }.
// Cada erro tem { onde, coluna, mensagem } — "onde" é "Linha 4" ou "Item 2".
export function importarCronograma(nomeArquivo, texto) {
  const pareceJSON = /\.json$/i.test(nomeArquivo) || /^\s*[[{]/.test(texto);
  let entradas; // [{ onde, cru }]

  if (pareceJSON) {
    let dados;
    try {
      dados = JSON.parse(texto);
    } catch {
      return { blocos: [], erros: [{ onde: 'Arquivo', mensagem: 'o JSON tem algum erro de formatação (talvez uma vírgula ou aspa a mais/a menos).' }] };
    }
    const lista = Array.isArray(dados) ? dados : dados?.blocos;
    if (!Array.isArray(lista)) {
      return { blocos: [], erros: [{ onde: 'Arquivo', mensagem: 'o JSON precisa ser uma lista de blocos, ou um objeto com "blocos": [ ... ].' }] };
    }
    entradas = lista.map((cru, i) => ({ onde: `Item ${i + 1}`, cru: cru ?? {} }));
  } else {
    const linhas = parseCSV(texto);
    // A 1.ª linha pode ser o cabeçalho (dia,inicio,...). Se for, uso-a para
    // saber a ordem das colunas — assim até funciona com colunas trocadas.
    let ordem = COLUNAS;
    // Cabeçalho também em inglês (day,start,end,type,subject,goal).
    const DO_INGLES = { day: 'dia', start: 'inicio', end: 'fim', type: 'tipo', subject: 'materia', goal: 'objetivo' };
    if (linhas.length && ['dia', 'day'].includes(simplificar(linhas[0].campos[0]))) {
      ordem = linhas.shift().campos.map((c) => DO_INGLES[simplificar(c)] ?? simplificar(c));
    }
    entradas = linhas.map(({ linha, campos }) => {
      const cru = {};
      ordem.forEach((col, i) => { cru[col] = campos[i] ?? ''; });
      return { onde: `Linha ${linha}`, cru };
    });
  }

  if (!entradas.length) {
    return { blocos: [], erros: [{ onde: 'Arquivo', mensagem: 'não encontrei nenhum bloco. O arquivo está vazio?' }] };
  }

  const blocos = [];
  const erros = [];
  const ondeDe = new Map(); // id do bloco → "Linha 4" (para explicar sobreposições)

  for (const { onde, cru } of entradas) {
    const r = validarBloco({ ...cru, id: undefined });
    r.erros.forEach((e) => erros.push({ onde, ...e }));
    if (r.bloco) {
      blocos.push(r.bloco);
      ondeDe.set(r.bloco.id, onde);
    }
  }

  for (const [a, b] of encontrarSobreposicoes(blocos)) {
    erros.push({
      onde: ondeDe.get(b.id),
      coluna: 'inicio',
      mensagem: `o bloco das ${b.inicio} começa antes de terminar o bloco das ${a.inicio}–${a.fim} (${ondeDe.get(a.id)}). Ajuste um dos dois.`,
    });
  }

  return { blocos, erros };
}

// A "impressão digital" de um bloco: se nada mudou, a chave é igual.
// O progresso (checks) é guardado por esta chave, por isso reimportar um
// cronograma mantém as marcas dos blocos iguais e só "solta" os que mudaram.
export function chaveBloco(b) {
  return [b.inicio, b.fim, b.tipo, b.materia, b.objetivo].join('|');
}

// Blocos de um dia concreto, por ordem de horário.
// Regra: se houver blocos com a data exata, eles SUBSTITUEM a semana desse dia.
export function blocosDoDia(cronograma, data = new Date()) {
  const chave = dateKey(data);
  const especificos = cronograma.filter((b) => b.dia === chave);
  const lista = especificos.length ? especificos : cronograma.filter((b) => b.dia === weekdayKey(data));
  return [...lista].sort(porInicio);
}

function ordemDia(dia) {
  const i = ORDEM_DIAS.indexOf(dia);
  return i >= 0 ? `0${i}` : `1${dia}`; // dias da semana primeiro, depois datas
}

export function exportarCSV(cronograma) {
  const ordenado = [...cronograma].sort((a, b) =>
    ordemDia(a.dia).localeCompare(ordemDia(b.dia)) || porInicio(a, b));
  return toCSV([COLUNAS, ...ordenado.map((b) => COLUNAS.map((c) => b[c] ?? ''))]);
}

// Modelo para a pessoa baixar e preencher. A linha com data usa a data de
// daqui a 7 dias, para o exemplo nunca estar "no passado".
export function modeloCSV() {
  const daquiAUmaSemana = new Date();
  daquiAUmaSemana.setDate(daquiAUmaSemana.getDate() + 7);
  const data = dateKey(daquiAUmaSemana);
  return toCSV([
    COLUNAS,
    ['seg', '14:00', '14:50', 'estudo', 'Matemática', 'Resolver 10 questões de funções'],
    ['seg', '14:50', '15:00', 'pausa', '', 'Beber água e alongar'],
    ['seg', '15:00', '15:50', 'estudo', 'Português', 'Ler 1 texto e fazer um resumo curto'],
    ['seg', '15:50', '16:00', 'pausa', '', 'Olhar pela janela 5 minutinhos'],
    ['seg', '16:00', '16:40', 'estudo', 'Matemática', 'Revisar os erros do dia'],
    ['ter', '09:00', '09:50', 'estudo', 'História', 'Ver a videoaula e anotar 5 palavras-chave'],
    ['ter', '09:50', '10:00', 'pausa', '', 'Lanchinho'],
    ['ter', '10:00', '10:50', 'estudo', 'Português', 'Fazer 15 questões de interpretação'],
    [data, '10:00', '11:00', 'estudo', 'Revisão', 'Este dia tem horário especial (só vale nesta data)'],
  ]);
}
