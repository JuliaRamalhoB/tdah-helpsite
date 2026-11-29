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
// Se estes campos ficarem vazios, o site funciona em "modo local":
// sem login, e os dados ficam só neste navegador.
//
// Este projeto Supabase é PARTILHADO com o site de aulas particulares
// (o plano grátis só permite 2 projetos). Não há conflito: o Estudinho usa
// só a tabela "estudinho_estados" e guarda a sessão numa chave própria.
// =========================================================

export const SUPABASE_URL = 'https://thnpicjrzqiivnifmhjp.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRobnBpY2pyenFpaXZuaWZtaGpwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc2NDU5MzYsImV4cCI6MjA5MzIyMTkzNn0.-vIc6-R6oBZMyJT6SE5hLP5-nZQPNlaft8w6tyomZfE';
