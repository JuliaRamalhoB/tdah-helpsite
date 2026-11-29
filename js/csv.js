// =========================================================
// csv.js — ler e escrever CSV sem bibliotecas.
//
// Porque não usar simplesmente texto.split(',')? Porque um objetivo pode ter
// vírgulas lá dentro, por exemplo: "Ler, resumir e revisar". No CSV isso
// vem entre aspas, e um split simples partiria a frase ao meio.
// =========================================================

// O Excel em português grava CSV com ";" em vez de ",". Para não dar erro a
// quem exporta do Excel, adivinho o separador olhando para a 1.ª linha.
export function detectarSeparador(texto) {
  const primeira = texto.split(/\r?\n/).find((l) => l.trim()) ?? '';
  const pontoVirgula = (primeira.match(/;/g) || []).length;
  const virgula = (primeira.match(/,/g) || []).length;
  return pontoVirgula > virgula ? ';' : ',';
}

// Devolve uma lista de { linha, campos }. Guardo o número da linha original
// para as mensagens de erro poderem dizer "Linha 4".
export function parseCSV(textoOriginal, separador) {
  // Alguns programas põem um caractere invisível (BOM) no início do ficheiro.
  const texto = textoOriginal.replace(/^﻿/, '');
  const sep = separador ?? detectarSeparador(texto);

  const linhas = [];
  let campos = [];
  let campo = '';
  let dentroDeAspas = false;
  let linhaAtual = 1;
  let inicioDaLinha = 1;

  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];

    if (dentroDeAspas) {
      if (c === '"') {
        // "" dentro de aspas significa uma aspa literal.
        if (texto[i + 1] === '"') { campo += '"'; i++; }
        else dentroDeAspas = false;
      } else {
        if (c === '\n') linhaAtual++;
        campo += c;
      }
      continue;
    }

    if (c === '"') {
      dentroDeAspas = true;
    } else if (c === sep) {
      campos.push(campo);
      campo = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && texto[i + 1] === '\n') i++; // fim de linha do Windows (\r\n)
      campos.push(campo);
      linhas.push({ linha: inicioDaLinha, campos });
      campos = [];
      campo = '';
      linhaAtual++;
      inicioDaLinha = linhaAtual;
    } else {
      campo += c;
    }
  }
  // Última linha (se o ficheiro não termina com "Enter").
  if (campo !== '' || campos.length) {
    campos.push(campo);
    linhas.push({ linha: inicioDaLinha, campos });
  }

  // Linhas totalmente vazias são ignoradas.
  return linhas.filter((l) => l.campos.some((c) => c.trim() !== ''));
}

function escaparCampo(valor) {
  const s = String(valor ?? '');
  return /[",;\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

// Lista de listas → texto CSV (com \r\n, que é o que o Excel prefere).
export function toCSV(linhas) {
  return linhas.map((l) => l.map(escaparCampo).join(',')).join('\r\n') + '\r\n';
}
