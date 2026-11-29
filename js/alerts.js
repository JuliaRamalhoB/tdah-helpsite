// =========================================================
// alerts.js — avisos suaves quando a pausa começa e quando acaba.
//
// - Som: um "plim" curtinho gerado pelo próprio navegador (Web Audio),
//   sem ficheiros de áudio. DESLIGADO por padrão.
// - Vibração: só existe em alguns telemóveis; no computador é ignorada.
//
// Atenção: os avisos só acontecem com o site ABERTO (pode estar noutra aba).
// Sem servidor não há notificações com o navegador fechado.
// =========================================================

let audio = null;

// Os navegadores só deixam tocar som depois de a pessoa interagir com a
// página. Por isso "acordo" o áudio no primeiro clique.
export function prepararAudio() {
  const acordar = () => {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
  };
  document.addEventListener('pointerdown', acordar, { once: true });
  document.addEventListener('keydown', acordar, { once: true });
}

// Duas notinhas suaves (como um sininho). "subir" = pausa a começar.
export function tocarSino(subir = true) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const notas = subir ? [659.25, 880] : [880, 659.25]; // Mi → Lá
    notas.forEach((freq, i) => {
      const t = audio.currentTime + i * 0.22;
      const osc = audio.createOscillator();
      const volume = audio.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      volume.gain.setValueAtTime(0.0001, t);
      volume.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
      volume.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      osc.connect(volume).connect(audio.destination);
      osc.start(t);
      osc.stop(t + 1);
    });
  } catch (erro) {
    console.warn('Som indisponível:', erro);
  }
}

export function vibrar() {
  if ('vibrate' in navigator) navigator.vibrate([120, 80, 120]);
}

// Chamado quando a fase muda de 'estudo' para 'pausa' ou vice-versa.
export function avisarTransicao(paraPausa, config) {
  if (config.som) tocarSino(paraPausa);
  if (config.vibrar) vibrar();
}
