// =========================================================
// storage.js — onde vivem os dados de UMA pessoa.
//
// Ideia "local-first": o site lê e escreve SEMPRE no localStorage do
// navegador (é instantâneo e funciona sem internet). O sync.js, por fora,
// vai copiando para a nuvem (Supabase) quando há internet.
//
// Cada pessoa tem a sua própria "gaveta" no localStorage, identificada pelo
// id da conta. Assim, se duas pessoas usarem o mesmo computador, os dados
// não se misturam.
// =========================================================

const PREFIXO = 'estudinho:estado:';

// Formato dos dados. Se um dia mudar, aumento "versao" e escrevo uma migração.
export function estadoInicial() {
  return {
    versao: 1,
    atualizadoEm: 0,          // Date.now() da última alteração (para a sincronização)
    perfil: null,             // { nome, tema, mascote, materias: [] }
    // horaFechar: a partir desta hora, o site pergunta "como foi o dia?"
    // compartilharEstudo: os amigos veem quando estou estudando (aba Amigos)
    // semSocial: "modo sem social" — esconde Amigos e Mural e não mostra
    //            nada de mim aos amigos
    config: { som: false, vibrar: true, animacoes: true, horaFechar: '21:00', modoEscuro: false, compartilharEstudo: true, semSocial: false },
    cronograma: [],           // lista de blocos (ver schedule.js)
    progresso: {},            // { '2026-11-29': { feitos: { [chaveBloco]: true } } }
    questoes: {},             // { '2026-11-29': { 'Matemática': { acertos, erros } } }
    humor: {},                // { '2026-11-29': { produtividade: 1-5, gostei: 1-5 } }
    objetivos: {},            // { '2026-11-29': [ { id, titulo, tipo, meta, valor, materia } ] }
    mural: {},                // { '2026-11-29': { metade: ms, noite: ms } } aberturas usadas
  };
}

let estado = estadoInicial();
let usuarioId = null;
const ouvintes = new Set();

// Junta os dados guardados com o estado inicial, para que campos novos
// (adicionados em versões futuras do site) existam sempre.
function completar(dados) {
  const base = estadoInicial();
  return { ...base, ...dados, config: { ...base.config, ...(dados?.config ?? {}) } };
}

export function carregar(id) {
  usuarioId = id;
  try {
    const texto = localStorage.getItem(PREFIXO + id);
    estado = texto ? completar(JSON.parse(texto)) : estadoInicial();
  } catch {
    // Dados corrompidos? Começa do zero em vez de o site deixar de abrir.
    estado = estadoInicial();
  }
  avisar('carregar');
}

export function getEstado() {
  return estado;
}

export function getUsuarioId() {
  return usuarioId;
}

// A ÚNICA forma de mudar dados: atualizar(e => { e.algo = ... }).
// Centralizar aqui garante que tudo é gravado e que as telas são avisadas.
export function atualizar(alterar) {
  alterar(estado);
  estado.atualizadoEm = Date.now();
  gravar();
  avisar('local');
}

// Usado pela sincronização quando a versão da nuvem é mais recente.
// Não mexe em atualizadoEm, para não parecer uma alteração nova.
export function substituir(novo) {
  estado = completar(novo);
  gravar();
  avisar('nuvem');
}

// Restaurar um backup: troca TUDO e conta como alteração nova (origem
// 'local'), para que a sincronização envie o backup para a nuvem.
export function restaurar(dados) {
  estado = completar(dados);
  estado.atualizadoEm = Date.now();
  gravar();
  avisar('local');
}

function gravar() {
  if (!usuarioId) return;
  try {
    localStorage.setItem(PREFIXO + usuarioId, JSON.stringify(estado));
  } catch (erro) {
    console.warn('Não consegui gravar no navegador:', erro);
  }
}

// Quem quiser saber de alterações regista uma função aqui.
// Devolve uma função para cancelar o registo (importante ao trocar de tela).
export function aoMudar(fn) {
  ouvintes.add(fn);
  return () => ouvintes.delete(fn);
}

function avisar(origem) {
  ouvintes.forEach((fn) => fn(estado, origem));
}
