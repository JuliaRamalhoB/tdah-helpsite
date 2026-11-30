// =========================================================
// counter.js — os DADOS do contador de questões (sem ecrã).
//
// Formato guardado em estado.questoes:
//   { '2026-11-29': { 'Matemática': { acertos: 7, erros: 3 } } }
// "Feitas" não é guardado: é sempre acertos + erros. Guardar só o que não
// se pode calcular evita os números ficarem incoerentes.
// =========================================================

import { getEstado, atualizar } from './storage.js';
import { dateKey } from './time.js';

// Pilha do "desfazer". Fica na memória (não no localStorage): desfazer só
// faz sentido para cliques recentes. Vive aqui, fora da tela, para não se
// perder ao trocar de separador.
const pilhaDesfazer = [];

export function contagem(dia, materia) {
  const c = getEstado().questoes?.[dia]?.[materia];
  return { acertos: c?.acertos ?? 0, erros: c?.erros ?? 0 };
}

function gravarContagem(estado, dia, materia, acertos, erros) {
  estado.questoes ??= {};
  estado.questoes[dia] ??= {};
  if (acertos <= 0 && erros <= 0) {
    // Não guardo zeros: mantém o histórico limpo.
    delete estado.questoes[dia][materia];
    if (!Object.keys(estado.questoes[dia]).length) delete estado.questoes[dia];
  } else {
    estado.questoes[dia][materia] = { acertos: Math.max(0, acertos), erros: Math.max(0, erros) };
  }
}

// campo: 'acertos' ou 'erros'
export function somar(dia, materia, campo) {
  // Entra na pilha do "desfazer" ANTES de gravar: gravar avisa as telas,
  // que se redesenham logo e já têm de ver o botão "Desfazer" ligado.
  // (Antes estava ao contrário e o botão só ligava na 2.ª questão.)
  pilhaDesfazer.push({ dia, materia, campo });
  atualizar((estado) => {
    const atual = estado.questoes?.[dia]?.[materia] ?? { acertos: 0, erros: 0 };
    const novo = { ...atual, [campo]: atual[campo] + 1 };
    gravarContagem(estado, dia, materia, novo.acertos, novo.erros);
  });
}

export function podeDesfazer() {
  return pilhaDesfazer.length > 0;
}

// Desfaz o último +1. Devolve o que foi desfeito (para a mensagem).
export function desfazer() {
  const ultimo = pilhaDesfazer.pop(); // sai da pilha antes de gravar (mesmo motivo)
  if (!ultimo) return null;
  atualizar((estado) => {
    const atual = estado.questoes?.[ultimo.dia]?.[ultimo.materia] ?? { acertos: 0, erros: 0 };
    const novo = { ...atual, [ultimo.campo]: Math.max(0, atual[ultimo.campo] - 1) };
    gravarContagem(estado, ultimo.dia, ultimo.materia, novo.acertos, novo.erros);
  });
  return ultimo;
}

// Correção manual (ex.: fez 20 questões no papel e quer lançar de uma vez).
export function definir(dia, materia, acertos, erros) {
  atualizar((estado) => gravarContagem(estado, dia, materia, acertos, erros));
  // Depois de corrigir à mão, os "+1" antigos já não fazem sentido desfazer.
  for (let i = pilhaDesfazer.length - 1; i >= 0; i--) {
    if (pilhaDesfazer[i].dia === dia && pilhaDesfazer[i].materia === materia) pilhaDesfazer.splice(i, 1);
  }
}

// Totais de um dia, por matéria e no geral.
export function totaisDoDia(dia) {
  const doDia = getEstado().questoes?.[dia] ?? {};
  const porMateria = Object.entries(doDia)
    .map(([materia, c]) => ({ materia, acertos: c.acertos, erros: c.erros }))
    .sort((a, b) => (b.acertos + b.erros) - (a.acertos + a.erros));
  const acertos = porMateria.reduce((s, m) => s + m.acertos, 0);
  const erros = porMateria.reduce((s, m) => s + m.erros, 0);
  return { porMateria, acertos, erros };
}

// As 7 datas (segunda a domingo) da semana que contém "data",
// deslocada "deslocamento" semanas (−1 = semana passada).
export function datasDaSemana(deslocamento = 0, data = new Date()) {
  const segunda = new Date(data.getFullYear(), data.getMonth(), data.getDate());
  const diasDesdeSegunda = (segunda.getDay() + 6) % 7; // domingo (0) vira 6
  segunda.setDate(segunda.getDate() - diasDesdeSegunda + deslocamento * 7);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(segunda);
    d.setDate(segunda.getDate() + i);
    return d;
  });
}

export function resumoSemana(datas) {
  const dias = datas.map((d) => {
    const t = totaisDoDia(dateKey(d));
    return { data: d, dia: dateKey(d), acertos: t.acertos, erros: t.erros };
  });
  // Totais por matéria na semana (para a lista por baixo do gráfico).
  const materias = new Map();
  for (const { dia } of dias) {
    for (const m of totaisDoDia(dia).porMateria) {
      const acc = materias.get(m.materia) ?? { materia: m.materia, acertos: 0, erros: 0 };
      acc.acertos += m.acertos;
      acc.erros += m.erros;
      materias.set(m.materia, acc);
    }
  }
  return {
    dias,
    acertos: dias.reduce((s, d) => s + d.acertos, 0),
    erros: dias.reduce((s, d) => s + d.erros, 0),
    porMateria: [...materias.values()].sort((a, b) => (b.acertos + b.erros) - (a.acertos + a.erros)),
  };
}

// % de acerto arredondada, ou null se ainda não fez nenhuma.
export function percentual(acertos, erros) {
  const feitas = acertos + erros;
  return feitas ? Math.round((acertos / feitas) * 100) : null;
}

export function hojeChave() {
  return dateKey(new Date());
}
