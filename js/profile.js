// =========================================================
// profile.js — o perfil de cada pessoa: nome, tema de cores, mascote e
// matérias. Aparece na 1.ª vez (depois do login) e pode ser editado depois.
// =========================================================

import { MASCOTES, mascoteSVG, normalizarMascote } from './mascot.js';
import { esc, icone } from './ui.js';
import { aplicarIcone } from './app-icon.js';

export const TEMAS = [
  { id: 'morango', nome: 'Morango', cor: '#ffb3c8' },
  { id: 'menta', nome: 'Menta', cor: '#9fe2c6' },
  { id: 'lavanda', nome: 'Lavanda', cor: '#cdb9ff' },
  { id: 'pessego', nome: 'Pêssego', cor: '#ffc6a0' },
  { id: 'ceu', nome: 'Céu', cor: '#a9d6ff' },
];

export function aplicarTema(id) {
  const valido = TEMAS.some((t) => t.id === id);
  document.documentElement.dataset.theme = valido ? id : 'morango';
  // O ícone (neurónio) segue a cor escolhida; sem cor escolhida, azul.
  aplicarIcone(valido ? id : 'padrao');
}

// Modo noturno. Também fica lembrado no navegador (fora da conta) para a
// tela de login já abrir escura, sem "piscar" em claro.
const CHAVE_MODO = 'estudinho:modo';
export function aplicarModo(escuro) {
  if (escuro) document.documentElement.dataset.modo = 'escuro';
  else delete document.documentElement.dataset.modo;
  try { localStorage.setItem(CHAVE_MODO, escuro ? 'escuro' : 'claro'); } catch { /* sem espaço: ignora */ }
}

export function aplicarAnimacoes(ligadas) {
  document.documentElement.classList.toggle('sem-animacoes', !ligadas);
}

// Desenha o formulário de perfil dentro de "root".
// aoSalvar(perfil) é chamado com { nome, tema, mascote, materias }.
export function montarFormPerfil(root, { perfil, textoBotao = 'Salvar', aoSalvar }) {
  const base = perfil ?? { nome: '', tema: 'morango', mascote: 'gatinho', materias: [] };
  // Mascotes antigos (panda, cogumelo) aparecem já trocados pelo equivalente novo.
  const atual = { ...base, mascote: normalizarMascote(base.mascote) };
  let materias = [...(atual.materias ?? [])];

  root.innerHTML = `
    <form class="form-pilha" novalidate>
      <label class="campo">
        <span>Seu nome ou apelido</span>
        <input name="nome" maxlength="30" autocomplete="nickname" value="${esc(atual.nome)}" required>
      </label>

      <fieldset class="perfil-secao">
        <legend>Cor preferida</legend>
        <div class="amostras">
          ${TEMAS.map((t) => `
            <label class="amostra" title="${t.nome}">
              <input type="radio" name="tema" value="${t.id}" ${t.id === atual.tema ? 'checked' : ''}>
              <span style="background:${t.cor}">${t.nome}</span>
            </label>`).join('')}
        </div>
      </fieldset>

      <fieldset class="perfil-secao">
        <legend>Mascote</legend>
        <div class="mascotes">
          ${MASCOTES.map((m) => `
            <label class="mascote-opcao">
              <input type="radio" name="mascote" value="${m.id}" ${m.id === atual.mascote ? 'checked' : ''}>
              <span>${mascoteSVG(m.id, 'feliz')}${m.nome}</span>
            </label>`).join('')}
        </div>
      </fieldset>

      <div class="perfil-secao">
        <span class="rotulo">Matérias que você estuda</span>
        <div class="linha-adicionar campo-linha">
          <input name="novaMateria" placeholder="Ex.: Matemática" maxlength="40" aria-label="Nova matéria">
          <button type="button" class="botao botao--secundario" data-adicionar>${icone('mais')} Adicionar</button>
        </div>
        <ul class="chips" data-chips></ul>
        <small class="dica suave">Aparecem como sugestão ao criar blocos. Pode deixar para depois.</small>
      </div>

      <p class="erro-campo" data-erro hidden></p>
      <button class="botao" type="submit">${esc(textoBotao)}</button>
    </form>`;

  const form = root.querySelector('form');
  const chips = root.querySelector('[data-chips]');
  const nova = form.elements.novaMateria;

  function desenharChips() {
    chips.innerHTML = materias.map((m, i) => `
      <li class="chip">${esc(m)}
        <button type="button" data-remover="${i}" aria-label="Remover ${esc(m)}">${icone('fechar')}</button>
      </li>`).join('');
  }

  function adicionar() {
    const valor = nova.value.trim();
    if (valor && !materias.some((m) => m.toLowerCase() === valor.toLowerCase())) {
      materias.push(valor);
      desenharChips();
    }
    nova.value = '';
    nova.focus();
  }

  root.querySelector('[data-adicionar]').addEventListener('click', adicionar);
  nova.addEventListener('keydown', (e) => {
    // Enter aqui adiciona a matéria em vez de enviar o formulário inteiro.
    if (e.key === 'Enter') { e.preventDefault(); adicionar(); }
  });
  chips.addEventListener('click', (e) => {
    const b = e.target.closest('[data-remover]');
    if (!b) return;
    materias.splice(Number(b.dataset.remover), 1);
    desenharChips();
  });

  // Pré-visualização: ao escolher uma cor, o site inteiro muda logo.
  form.addEventListener('change', (e) => {
    if (e.target.name === 'tema') aplicarTema(e.target.value);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (nova.value.trim()) adicionar(); // não perder o que ficou escrito
    const nome = form.elements.nome.value.trim();
    if (!nome) {
      const erro = root.querySelector('[data-erro]');
      erro.textContent = 'Escreve um nome (pode ser um apelido!).';
      erro.hidden = false;
      form.elements.nome.focus();
      return;
    }
    aoSalvar({
      nome,
      tema: form.elements.tema.value || 'morango',
      mascote: form.elements.mascote.value || 'gatinho',
      materias,
    });
  });

  desenharChips();
}
