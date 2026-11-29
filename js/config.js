// =========================================================
// config.js — ligação ao Supabase (contas e sincronização na nuvem)
//
// Onde encontrar estes valores: painel do Supabase → Project Settings → API
//   - "Project URL"            → SUPABASE_URL
//   - "anon public" (ou "publishable") key → SUPABASE_ANON_KEY
//
// A chave "anon" é PÚBLICA por natureza: pode ir para o GitHub sem problema.
// Quem protege os dados de cada pessoa são as regras RLS do banco
// (ver supabase/schema.sql). NUNCA coloques aqui a chave "service_role".
//
// Enquanto estes campos estiverem vazios, o site funciona em "modo local":
// sem login, e os dados ficam só neste navegador. Útil para testar.
// =========================================================

export const SUPABASE_URL = '';
export const SUPABASE_ANON_KEY = '';
