// =========================================================
// backup.js — baixar e restaurar uma cópia COMPLETA dos dados (JSON).
// =========================================================

import { locale } from './i18n.js';
import { getEstado, restaurar } from './storage.js';
import { baixarArquivo } from './ui.js';
import { dateKey } from './time.js';

const ASSINATURA = 'estudinho-backup';

export function baixarBackup() {
  const conteudo = {
    app: ASSINATURA,          // para reconhecer o ficheiro ao restaurar
    versao: 1,
    exportadoEm: new Date().toISOString(),
    dados: getEstado(),
  };
  baixarArquivo(`estudinho-backup-${dateKey()}.json`, JSON.stringify(conteudo, null, 2), 'application/json');
}

// Lê o ficheiro e devolve { ok, mensagem, dados }. NÃO restaura sozinho:
// quem chama pede confirmação primeiro (restaurar substitui tudo).
export async function lerBackup(arquivo) {
  let json;
  try {
    json = JSON.parse(await arquivo.text());
  } catch {
    return { ok: false, mensagem: 'Esse arquivo não é um backup válido (o JSON está estragado).' };
  }
  if (json?.app !== ASSINATURA || typeof json.dados !== 'object' || json.dados === null) {
    return { ok: false, mensagem: 'Esse arquivo não parece um backup do Estudinho.' };
  }
  const d = json.dados;
  if (!Array.isArray(d.cronograma ?? []) || typeof (d.progresso ?? {}) !== 'object') {
    return { ok: false, mensagem: 'O backup está incompleto ou foi alterado à mão.' };
  }
  const quando = json.exportadoEm ? new Date(json.exportadoEm).toLocaleString(locale()) : 'data desconhecida';
  return { ok: true, mensagem: `Backup de ${quando}`, dados: d };
}

export function aplicarBackup(dados) {
  restaurar(dados);
}
