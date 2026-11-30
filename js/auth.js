// =========================================================
// auth.js — tela de entrar, criar conta (com convite) e recuperar senha.
//
// Esta tela não "decide" nada sobre o que vem depois: quando o login dá
// certo, o Supabase avisa o main.js (onAuthStateChange) e é ele que abre o
// site. Assim há um único sítio a controlar "quem está com sessão".
//
// Três modos:
//  - entrar:    email + senha;
//  - criar:     código de convite + email + senha (a conta é criada no
//               servidor, ver invites.js);
//  - recuperar: manda um email com link para escolher uma senha nova.
// =========================================================

import { IDIOMAS, idioma, definirIdioma } from './i18n.js';
import { getCliente } from './supabase.js';
import { mascoteSVG } from './mascot.js';
import { esc } from './ui.js';
import { conviteDaURL, limparCodigo, limparURL, criarContaComConvite } from './invites.js';

// As mensagens de erro do Supabase vêm em inglês; traduzo as mais comuns.
function traduzirErro(erro) {
  const m = String(erro?.message ?? '').toLowerCase();
  if (m.includes('invalid login credentials')) return 'Email ou senha não conferem. Confere e tenta de novo.';
  if (m.includes('password should be at least')) return 'A senha precisa ter pelo menos 8 caracteres.';
  if (m.includes('same password') || m.includes('different from the old')) return 'A senha nova tem de ser diferente da antiga.';
  if (m.includes('email not confirmed')) return 'Falta confirmar o email: abre a mensagem que recebeste.';
  if (m.includes('unable to validate email') || m.includes('invalid email')) return 'Esse email não parece válido.';
  if (m.includes('rate limit') || m.includes('security purposes')) return 'Muitas tentativas seguidas. Espera um minutinho e tenta de novo.';
  if (m.includes('fetch')) return 'Não consegui falar com o servidor. Estás com internet?';
  return 'Não deu certo agora. Tenta de novo daqui a pouco.';
}

const TEXTO_BOTAO = { entrar: 'Entrar', criar: 'Criar conta', recuperar: 'Mandar link' };
const TEXTO_A_ENVIAR = { entrar: 'Entrando…', criar: 'Criando…', recuperar: 'Enviando…' };

export function montarEntrada(root) {
  const conviteLink = conviteDaURL();
  // Quem chega por um link de convite vai direto para "Criar conta".
  let modo = conviteLink ? 'criar' : 'entrar';

  root.innerHTML = `
    <main class="entrada">
      <section class="card entrada-card">
        <div class="entrada-mascotes">
          ${mascoteSVG('gatinho', 'feliz')}${mascoteSVG('robo', 'foco')}${mascoteSVG('nuvem', 'dormindo')}
        </div>
        <h1><span class="logo" aria-label="neurOn">neurOn<span class="logo-ic" aria-hidden="true">ic</span></span></h1>
        <p class="subtitulo">Um bloco de cada vez, no seu ritmo.</p>

        <div class="entrada-abas" role="tablist" aria-label="Entrar ou criar conta" data-abas>
          <button type="button" role="tab" data-modo="entrar">Entrar</button>
          <button type="button" role="tab" data-modo="criar">Criar conta</button>
        </div>
        <p class="entrada-titulo-recuperar" data-titulo-recuperar hidden>Esqueceu a senha? Sem stress.</p>

        <form class="form-pilha" novalidate>
          <label class="campo" data-so="criar">
            <span>Código de convite</span>
            <input name="codigo" autocomplete="off" autocapitalize="characters" spellcheck="false"
              maxlength="9" placeholder="Ex.: ABCD2345" value="${esc(conviteLink)}">
            <small class="dica">Quem te convidou encontra este código no perfil.</small>
          </label>
          <label class="campo">
            <span>Email</span>
            <input name="email" type="email" autocomplete="email" required>
          </label>
          <label class="campo" data-so="entrar criar">
            <span>Senha</span>
            <input name="senha" type="password" autocomplete="current-password" required>
            <small class="dica" data-so="criar">Pelo menos 8 caracteres.</small>
          </label>
          <p class="dica suave" data-so="recuperar" style="margin:0">Mandamos um link para esse email. Abre-o neste computador para escolher uma senha nova.</p>
          <p class="erro-campo" data-erro hidden></p>
          <button class="botao" type="submit" data-enviar>Entrar</button>
        </form>

        <div class="entrada-rodape">
          <button type="button" class="link-botao" data-ir="recuperar" data-so="entrar">Esqueci a senha</button>
          <button type="button" class="link-botao" data-ir="entrar" data-so="recuperar">← Voltar para entrar</button>
        </div>
        <div class="entrada-idioma" translate="no">
          ${IDIOMAS.map((i) => `<button type="button" class="link-botao" data-trocar-idioma="${i.id}" aria-pressed="${i.id === idioma()}">${i.nome}</button>`).join('<span aria-hidden="true">·</span>')}
        </div>
      </section>
    </main>`;

  const form = root.querySelector('form');
  const erroEl = root.querySelector('[data-erro]');
  const botao = root.querySelector('[data-enviar]');
  const { email, senha, codigo } = form.elements;

  function mudarModo(novo) {
    modo = novo;
    root.querySelectorAll('[data-modo]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.modo === modo)));
    // Mostra só os campos deste modo (data-so="entrar criar"...).
    root.querySelectorAll('[data-so]').forEach((el) => { el.hidden = !el.dataset.so.split(' ').includes(modo); });
    root.querySelector('[data-abas]').hidden = modo === 'recuperar';
    root.querySelector('[data-titulo-recuperar]').hidden = modo !== 'recuperar';
    botao.textContent = TEXTO_BOTAO[modo];
    senha.autocomplete = modo === 'criar' ? 'new-password' : 'current-password';
    erroEl.hidden = true;
  }

  root.querySelectorAll('[data-modo]').forEach((b) => b.addEventListener('click', () => mudarModo(b.dataset.modo)));
  root.querySelectorAll('[data-trocar-idioma]').forEach((b) => b.addEventListener('click', () => definirIdioma(b.dataset.trocarIdioma)));
  root.querySelectorAll('[data-ir]').forEach((b) => b.addEventListener('click', () => {
    mudarModo(b.dataset.ir);
    email.focus();
  }));
  // Mostra o código "arrumado" enquanto se escreve (maiúsculas, sem espaços).
  codigo.addEventListener('input', () => { codigo.value = limparCodigo(codigo.value); });

  function mostrarErro(texto) {
    erroEl.textContent = texto;
    erroEl.hidden = false;
  }

  function mostrarMensagem(html) {
    form.innerHTML = `<p class="aviso-local">${html}</p>
      <button type="button" class="botao botao--secundario" data-voltar>Voltar</button>`;
    form.querySelector('[data-voltar]').addEventListener('click', () => montarEntrada(root));
    root.querySelector('.entrada-rodape').hidden = true;
  }

  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const em = email.value.trim();
    const pass = senha.value;
    const cod = limparCodigo(codigo.value);

    if (!em) return mostrarErro('Preenche o email.');
    if (modo !== 'recuperar' && !pass) return mostrarErro('Preenche a senha.');
    if (modo === 'criar') {
      if (cod.length !== 8) return mostrarErro('O código de convite tem 8 letras/números.');
      if (pass.length < 8) return mostrarErro('A senha precisa ter pelo menos 8 caracteres.');
    }

    botao.disabled = true;
    botao.textContent = TEXTO_A_ENVIAR[modo];
    try {
      const sb = await getCliente();
      if (modo === 'entrar') {
        const { error } = await sb.auth.signInWithPassword({ email: em, password: pass });
        if (error) throw error;
      } else if (modo === 'criar') {
        const r = await criarContaComConvite({ codigo: cod, email: em, senha: pass });
        if (!r.ok) return mostrarErro(r.mensagem);
        limparURL(); // o convite já foi usado: tira-o da barra de endereço
        // Conta criada: entra logo com ela.
        const { error } = await sb.auth.signInWithPassword({ email: em, password: pass });
        if (error) throw error;
      } else {
        const { error } = await sb.auth.resetPasswordForEmail(em, {
          // O link do email volta para esta mesma página.
          redirectTo: location.origin + location.pathname,
        });
        if (error) throw error;
        // Mesmo se o email não tiver conta, a mensagem é igual: assim ninguém
        // descobre quais emails estão registados.
        mostrarMensagem(`Se existir uma conta com <strong>${esc(em)}</strong>, chega um email com o link
          em alguns minutos. Olha também a caixa de spam.`);
        return;
      }
      // Sucesso: o main.js recebe o evento SIGNED_IN e troca de tela.
    } catch (erro) {
      mostrarErro(traduzirErro(erro));
    } finally {
      if (botao.isConnected) {
        botao.disabled = false;
        botao.textContent = TEXTO_BOTAO[modo];
      }
    }
  });

  mudarModo(modo);
  (modo === 'criar' && !conviteLink ? codigo : email).focus();
}

// ---------- Escolher senha nova (depois de abrir o link do email) ----------
// O link do email já inicia sessão; aqui a pessoa só escolhe a senha nova.
export function montarNovaSenha(root, aoTerminar) {
  root.innerHTML = `
    <main class="entrada">
      <section class="card entrada-card">
        <div class="entrada-mascotes">${mascoteSVG('lontra', 'feliz')}</div>
        <h1>Senha nova</h1>
        <p class="subtitulo">Escolhe uma senha nova para a sua conta.</p>
        <form class="form-pilha" novalidate>
          <label class="campo">
            <span>Senha nova</span>
            <input name="senha" type="password" autocomplete="new-password" required>
            <small class="dica">Pelo menos 8 caracteres.</small>
          </label>
          <label class="campo">
            <span>Repete a senha</span>
            <input name="repetir" type="password" autocomplete="new-password" required>
          </label>
          <p class="erro-campo" data-erro hidden></p>
          <button class="botao" type="submit" data-enviar>Salvar senha</button>
        </form>
      </section>
    </main>`;

  const form = root.querySelector('form');
  const erroEl = root.querySelector('[data-erro]');
  const botao = root.querySelector('[data-enviar]');

  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const senha = form.elements.senha.value;
    erroEl.hidden = true;
    const falhar = (t) => { erroEl.textContent = t; erroEl.hidden = false; };
    if (senha.length < 8) return falhar('A senha precisa ter pelo menos 8 caracteres.');
    if (senha !== form.elements.repetir.value) return falhar('As duas senhas não são iguais.');

    botao.disabled = true;
    botao.textContent = 'Salvando…';
    try {
      const sb = await getCliente();
      const { error } = await sb.auth.updateUser({ password: senha });
      if (error) throw error;
      aoTerminar();
    } catch (erro) {
      falhar(traduzirErro(erro));
      botao.disabled = false;
      botao.textContent = 'Salvar senha';
    }
  });

  form.elements.senha.focus();
}

export async function sair() {
  const sb = await getCliente();
  await sb?.auth.signOut();
}
