// =========================================================
// sync.js — copia os dados entre o navegador e a nuvem (Supabase).
//
// Modelo bem simples, de propósito: cada pessoa tem UMA linha na tabela
// "estados", com todos os dados num campo JSON. Ganha a versão mais recente
// (comparando "atualizadoEm"). Ponto fraco a saber: se dois computadores
// mexerem ao MESMO tempo, a última gravação ganha. Para uma pessoa a estudar
// num computador de cada vez, isto chega e é fácil de perceber.
// =========================================================

import { getCliente } from './supabase.js';
import { getEstado, substituir, aoMudar } from './storage.js';

// Nome com prefixo porque o projeto Supabase é partilhado com outro site:
// assim fica claro de quem é a tabela e não há risco de colisão de nomes.
const TABELA = 'estudinho_estados';
const ESPERA_ENVIO_MS = 1500; // junta várias alterações seguidas num só envio

let usuarioId = null;
let temporizador = null;
let ligado = false;
let mostrarEstado = () => {};

// Para a barra lateral mostrar "sincronizado" / "sem internet".
export function aoMudarEstadoSync(fn) {
  mostrarEstado = fn;
}

export async function iniciarSync(id) {
  usuarioId = id;
  await puxar();

  if (ligado) return; // os "ouvintes" abaixo só podem ser registados uma vez
  ligado = true;

  // Só envia alterações feitas aqui (origem 'local'), não as que vieram da nuvem.
  aoMudar((_estado, origem) => {
    if (origem === 'local' && usuarioId) agendarEnvio();
  });

  // Ao voltar ao separador ou à internet, vai ver se há novidades
  // (por exemplo, alterações feitas noutro computador).
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && usuarioId) puxar();
    if (document.visibilityState === 'hidden' && temporizador) enviarAgora();
  });
  window.addEventListener('online', () => usuarioId && puxar());
}

export function pararSync() {
  usuarioId = null;
  clearTimeout(temporizador);
  temporizador = null;
}

export async function puxar() {
  const sb = await getCliente();
  if (!sb || !usuarioId) return;
  mostrarEstado('sincronizando');
  try {
    const { data, error } = await sb.from(TABELA).select('dados').eq('user_id', usuarioId).maybeSingle();
    if (error) throw error;

    const local = getEstado();
    const remoto = data?.dados;
    if (remoto && (remoto.atualizadoEm ?? 0) > (local.atualizadoEm ?? 0)) {
      substituir(remoto);
    } else if (!remoto || (local.atualizadoEm ?? 0) > (remoto.atualizadoEm ?? 0)) {
      await enviarAgora();
    }
    mostrarEstado('ok');
  } catch (erro) {
    console.warn('Sincronização falhou (provavelmente sem internet):', erro);
    mostrarEstado('offline');
  }
}

function agendarEnvio() {
  clearTimeout(temporizador);
  temporizador = setTimeout(enviarAgora, ESPERA_ENVIO_MS);
}

async function enviarAgora() {
  clearTimeout(temporizador);
  temporizador = null;
  const sb = await getCliente();
  if (!sb || !usuarioId) return;
  mostrarEstado('sincronizando');
  try {
    const { error } = await sb.from(TABELA).upsert({
      user_id: usuarioId,
      dados: getEstado(),
      atualizado_em: new Date().toISOString(),
    });
    if (error) throw error;
    mostrarEstado('ok');
  } catch (erro) {
    console.warn('Não consegui enviar para a nuvem:', erro);
    mostrarEstado('offline');
  }
}
