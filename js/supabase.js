// =========================================================
// supabase.js — cria (uma só vez) o cliente do Supabase.
//
// A biblioteca vem de um CDN como ES module, por isso não há build step nem
// npm. Uso import() "dinâmico": só é descarregada se o Supabase estiver
// configurado. No modo local o site nem precisa dela.
// =========================================================

import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

export const nuvemAtiva = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

const URL_BIBLIOTECA = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

let clientePromessa = null;

export function getCliente() {
  if (!nuvemAtiva) return Promise.resolve(null);
  // Guardo a promessa (e não o cliente) para que duas chamadas seguidas não
  // criem dois clientes ao mesmo tempo.
  clientePromessa ??= import(URL_BIBLIOTECA).then(({ createClient }) =>
    createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        // Todos os sites em juliaramalhoB.github.io partilham o MESMO
        // localStorage. Como este projeto Supabase também serve outro site,
        // uma chave própria impede que a sessão do Estudinho "vaze" para lá
        // (e vice-versa): entrar/sair aqui não mexe no outro site.
        storageKey: 'estudinho-sessao',
      },
    }));
  return clientePromessa;
}
