// =========================================================
// messages.js — todos os textos motivacionais num só sítio.
// Regra de ouro: nada de culpa, nada de pressão, nada de "você devia".
// Para acrescentar frases, basta pôr mais linhas nas listas.
// =========================================================

export const PARABENS = [
  'Feito! Um passinho de cada vez.',
  'Boa! Isso conta muito.',
  'Mais um bloco no bolso!',
  'Arrasou! Respira e segue.',
  'Que orgulho desse foco!',
  'Check! Você está indo bem.',
  'Uhul! Seu cérebro agradece.',
  'Bloco concluído. Você é constância pura.',
  'Isso! Pequenos blocos, grandes resultados.',
  'Mandou bem! Uma estrelinha para você ⭐',
  'Feito é melhor que perfeito ✨',
  'Mais um! O mascote está orgulhoso.',
  'Você apareceu e fez. Isso é enorme.',
  'Que ritmo bonito!',
  'Check fofo registrado 💛',
];

export const DIA_COMPLETO = [
  'Todos os blocos de hoje feitos! Que dia! 🎉',
  'Dia completinho! Hora de descansar com orgulho 🌙',
  'Você fechou tudo hoje. Comemora! 🎊',
];

// Ideias leves para as pausas (aparecem quando a pausa não tem objetivo).
export const SUGESTOES_PAUSA = [
  'Beber um copo de água 💧',
  'Alongar os braços e o pescoço',
  'Olhar pela janela uns minutinhos',
  'Levantar e dar uma voltinha pela casa',
  'Respirar fundo 5 vezes, devagar',
  'Comer uma fruta ou um lanchinho',
  'Fechar os olhos e descansar a vista',
  'Ouvir uma música que você gosta',
  'Mexer os ombros em círculos',
  'Lavar o rosto com água fresquinha',
  'Fazer carinho num bichinho (ou numa almofada)',
  'Arrumar uma coisinha na mesa',
  'Tomar um pouco de sol',
  'Dançar uma música inteira',
  'Espreguiçar como um gatinho 🐱',
];

export function sortear(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}

// Escolhe sempre a MESMA frase para o mesmo texto-semente (ex.: o id de uma
// pausa). Assim a sugestão não muda a cada segundo enquanto o relógio anda.
export function escolherFixo(lista, semente) {
  let h = 0;
  for (const c of String(semente)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return lista[h % lista.length];
}
