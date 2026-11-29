// =========================================================
// goals.js — os DADOS dos objetivos do dia (sem ecrã).
//
// Formato guardado em estado.objetivos:
//   { '2026-11-29': [ { id, titulo, tipo, meta, valor, materia } ] }
//
// Três tipos:
//   'tarefa'   → feito / não feito (valor 0 ou 1, meta 1)
//   'numero'   → conta até uma meta com +1 / −1 (ex.: ler 15 páginas)
//   'questoes' → meta de questões que conta SOZINHA a partir do contador
//                (não guarda "valor": é sempre lido de estado.questoes,
//                assim nunca há dois números diferentes para a mesma coisa)
// =========================================================

import { getEstado, atualizar } from './storage.js';
import { totaisDoDia } from './counter.js';

export const TIPOS = {
  tarefa: { nome: 'Tarefa', dica: 'Feito ou não feito (ex.: terminar o capítulo 3)' },
  numero: { nome: 'Número', dica: 'Contar até uma meta (ex.: ler 15 páginas)' },
  questoes: { nome: 'Questões', dica: 'Conta sozinho pelo contador de questões' },
};

// Ideias rápidas: um toque preenche o formulário.
export const SUGESTOES = [
  { titulo: 'Fazer 20 questões', tipo: 'questoes', meta: 20 },
  { titulo: 'Rever os erros', tipo: 'tarefa', meta: 1 },
  { titulo: 'Terminar um capítulo', tipo: 'tarefa', meta: 1 },
  { titulo: 'Ler 10 páginas', tipo: 'numero', meta: 10 },
  { titulo: 'Fazer flashcards', tipo: 'numero', meta: 15 },
  { titulo: 'Assistir 1 videoaula', tipo: 'tarefa', meta: 1 },
];

function novoId() {
  return crypto.randomUUID?.() ?? `o${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

export function objetivosDoDia(dia, estado = getEstado()) {
  return estado.objetivos?.[dia] ?? [];
}

// Quanto já foi feito de um objetivo (para os 3 tipos).
export function progressoDe(obj, dia) {
  let valor;
  if (obj.tipo === 'questoes') {
    const t = totaisDoDia(dia);
    valor = obj.materia
      ? (t.porMateria.find((m) => m.materia === obj.materia)?.acertos ?? 0)
        + (t.porMateria.find((m) => m.materia === obj.materia)?.erros ?? 0)
      : t.acertos + t.erros;
  } else {
    valor = obj.valor ?? 0;
  }
  const meta = obj.tipo === 'tarefa' ? 1 : Math.max(1, obj.meta);
  return { valor, meta, completo: valor >= meta, fracao: Math.min(1, valor / meta) };
}

export function resumoDoDia(dia, estado = getEstado()) {
  const lista = objetivosDoDia(dia, estado);
  const completos = lista.filter((o) => progressoDe(o, dia).completo).length;
  return { total: lista.length, completos };
}

// ---------- Alterações ----------
// Valida e normaliza o que vem do formulário. Devolve { obj } ou { erro }.
export function validarObjetivo(cru) {
  const titulo = String(cru.titulo ?? '').trim();
  if (!titulo) return { erro: 'Escreve o que quer alcançar (ex.: "Rever os erros").' };
  const tipo = TIPOS[cru.tipo] ? cru.tipo : 'tarefa';
  let meta = 1;
  if (tipo !== 'tarefa') {
    meta = Number(cru.meta);
    if (!Number.isInteger(meta) || meta < 1 || meta > 9999) {
      return { erro: 'A meta precisa ser um número inteiro, de 1 para cima.' };
    }
  }
  return {
    obj: {
      id: cru.id || novoId(),
      titulo: titulo.slice(0, 80),
      tipo,
      meta,
      valor: tipo === 'questoes' ? 0 : Math.min(Number(cru.valor) || 0, tipo === 'tarefa' ? 1 : 99999),
      materia: tipo === 'questoes' ? String(cru.materia ?? '').trim() : '',
    },
  };
}

export function salvarObjetivo(dia, obj) {
  atualizar((estado) => {
    estado.objetivos ??= {};
    const lista = (estado.objetivos[dia] ??= []);
    const i = lista.findIndex((o) => o.id === obj.id);
    if (i >= 0) lista[i] = obj;
    else lista.push(obj);
  });
}

export function apagarObjetivo(dia, id) {
  atualizar((estado) => {
    const lista = (estado.objetivos?.[dia] ?? []).filter((o) => o.id !== id);
    if (lista.length) estado.objetivos[dia] = lista;
    else delete estado.objetivos?.[dia];
  });
}

// passo: +1 / −1 (tipo 'numero') ou alternar (tipo 'tarefa').
export function mudarValor(dia, id, passo) {
  let completouAgora = false;
  atualizar((estado) => {
    const obj = estado.objetivos?.[dia]?.find((o) => o.id === id);
    if (!obj || obj.tipo === 'questoes') return;
    const antes = progressoDe(obj, dia).completo;
    if (obj.tipo === 'tarefa') obj.valor = obj.valor ? 0 : 1;
    else obj.valor = Math.max(0, (obj.valor ?? 0) + passo);
    completouAgora = !antes && progressoDe(obj, dia).completo;
  });
  return completouAgora;
}

// Copia os objetivos de um dia para outro, com o progresso a zero.
export function copiarObjetivos(deDia, paraDia) {
  const origem = objetivosDoDia(deDia);
  if (!origem.length) return 0;
  atualizar((estado) => {
    estado.objetivos ??= {};
    estado.objetivos[paraDia] = [
      ...(estado.objetivos[paraDia] ?? []),
      ...origem.map((o) => ({ ...o, id: novoId(), valor: 0 })),
    ];
  });
  return origem.length;
}

// Total de objetivos cumpridos em todos os dias (para os stickers).
export function totalCumpridos(estado = getEstado()) {
  let n = 0;
  for (const [dia, lista] of Object.entries(estado.objetivos ?? {})) {
    n += lista.filter((o) => progressoDe(o, dia).completo).length;
  }
  return n;
}
