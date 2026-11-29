// =========================================================
// auth.js — tela de entrar / criar conta (Supabase Auth, email + senha).
//
// Esta tela não "decide" nada sobre o que vem depois: quando o login dá
// certo, o Supabase avisa o main.js (onAuthStateChange) e é ele que abre o
// site. Assim há um único sítio a controlar "quem está com sessão".
// =========================================================

import { getCliente } from './supabase.js';
import { mascoteSVG } from './mascot.js';
import { esc } from './ui.js';

// As mensagens de erro do Supabase vêm em inglês; traduzo as mais comuns.
function traduzirErro(erro) {
  const m = String(erro?.message ?? '').toLowerCase();
  if (m.includes('invalid login credentials')) return 'Email ou senha não conferem. Confere e tenta de novo.';
  if (m.includes('already registered')) return 'Já existe uma conta com esse email. Experimenta "Entrar".';
  if (m.includes('password should be at least')) return 'A senha precisa ter pelo menos 6 caracteres.';
  if (m.includes('email not confirmed')) return 'Falta confirmar o email: abre a mensagem que o Supabase te enviou.';
  if (m.includes('unable to validate email') || m.includes('invalid email')) return 'Esse email não parece válido.';
  if (m.includes('signups not allowed') || m.includes('signup is disabled')) return 'Criar conta está desligado neste site. Pede a quem cuida do site para criar a sua conta.';
  if (m.includes('rate limit')) return 'Muitas tentativas seguidas. Espera um minutinho e tenta de novo.';
  if (m.includes('fetch')) return 'Não consegui falar com o servidor. Estás com internet?';
  return 'Não deu certo agora. Tenta de novo daqui a pouco.';
}

export function montarEntrada(root) {
  let modo = 'entrar'; // ou 'criar'

  root.innerHTML = `
    <main class="entrada">
      <section class="card entrada-card">
        <div class="entrada-mascotes">
          ${mascoteSVG('gatinho', 'feliz')}${mascoteSVG('cogumelo', 'foco')}${mascoteSVG('nuvem', 'dormindo')}
        </div>
        <h1>Estudinho</h1>
        <p class="subtitulo">Um bloco de cada vez, no seu ritmo.</p>

        <div class="entrada-abas" role="tablist" aria-label="Escolher entre entrar ou criar conta">
          <button type="button" role="tab" data-modo="entrar" aria-selected="true">Entrar</button>
          <button type="button" role="tab" data-modo="criar" aria-selected="false">Criar conta</button>
        </div>

        <form class="form-pilha" novalidate>
          <label class="campo">
            <span>Email</span>
            <input name="email" type="email" autocomplete="email" required>
          </label>
          <label class="campo">
            <span>Senha</span>
            <input name="senha" type="password" autocomplete="current-password" minlength="6" required>
            <small class="dica" data-dica-senha hidden>Pelo menos 6 caracteres.</small>
          </label>
          <p class="erro-campo" data-erro hidden></p>
          <button class="botao" type="submit" data-enviar>Entrar</button>
        </form>
      </section>
    </main>`;

  const form = root.querySelector('form');
  const erroEl = root.querySelector('[data-erro]');
  const botao = root.querySelector('[data-enviar]');
  const senha = form.elements.senha;

  function mudarModo(novo) {
    modo = novo;
    root.querySelectorAll('[data-modo]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.modo === modo)));
    botao.textContent = modo === 'entrar' ? 'Entrar' : 'Criar conta';
    senha.autocomplete = modo === 'entrar' ? 'current-password' : 'new-password';
    root.querySelector('[data-dica-senha]').hidden = modo === 'entrar';
    erroEl.hidden = true;
  }

  root.querySelectorAll('[data-modo]').forEach((b) => b.addEventListener('click', () => mudarModo(b.dataset.modo)));

  function mostrarErro(texto) {
    erroEl.textContent = texto;
    erroEl.hidden = false;
  }

  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const email = form.elements.email.value.trim();
    const pass = senha.value;
    if (!email || !pass) return mostrarErro('Preenche o email e a senha.');

    botao.disabled = true;
    botao.textContent = modo === 'entrar' ? 'Entrando…' : 'Criando…';
    try {
      const sb = await getCliente();
      if (modo === 'entrar') {
        const { error } = await sb.auth.signInWithPassword({ email, password: pass });
        if (error) throw error;
      } else {
        const { data, error } = await sb.auth.signUp({
          email,
          password: pass,
          // Para onde o link de confirmação do email leva (esta mesma página).
          options: { emailRedirectTo: location.origin + location.pathname },
        });
        if (error) throw error;
        if (!data.session) {
          // O projeto Supabase pede confirmação por email antes de entrar.
          form.innerHTML = `<p class="aviso-local">Quase lá! Enviei um email para <strong>${esc(email)}</strong>.
            Abre o link de confirmação e depois volta aqui para entrar.</p>`;
          return;
        }
      }
      // Sucesso: o main.js recebe o evento SIGNED_IN e troca de tela.
    } catch (erro) {
      mostrarErro(traduzirErro(erro));
    } finally {
      if (botao.isConnected) {
        botao.disabled = false;
        botao.textContent = modo === 'entrar' ? 'Entrar' : 'Criar conta';
      }
    }
  });

  form.elements.email.focus();
}

export async function sair() {
  const sb = await getCliente();
  await sb?.auth.signOut();
}
