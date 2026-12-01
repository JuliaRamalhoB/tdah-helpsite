// =========================================================
// guide.js — "Como o neurOn funciona": o guia que abre no perfil.
//
// Para cada aba: o que dá para fazer (em destaque) e, mais abaixo e
// mais discreto, o PORQUÊ de ser assim. Cada aba é um <details>, para
// a pessoa abrir só o que quer ler (e não levar com um texto gigante).
//
// Os textos estão em frases soltas (sem <strong> no meio) para a
// tradução automática (i18n.js) conseguir apanhar cada frase inteira.
// =========================================================

import { icone } from './ui.js';

// social: true → só aparece quando há contas na nuvem (Amigos e Mural).
const SECOES = [
  {
    icone: 'hoje', titulo: 'Hoje',
    faz: [
      'Mostra o bloco de estudo de agora, quanto tempo falta e o que vem a seguir.',
      'Ao terminar um bloco, marca o check: cada bloco feito vale uma estrela.',
      'O mascote estuda com você nos blocos e dorme nas pausas e nos horários livres.',
      'Nas pausas o site avisa com um som suave ou vibração (liga isso no perfil).',
      'O Modo foco esconde tudo menos o relógio, e tem botões para marcar as questões que você acerta e erra.',
      'O Relógio flutuante abre uma janelinha que fica por cima das outras abas. Se aumentar a janela, aparecem os botões de questões.',
      'No fim do dia, o site pergunta "como foi o dia?" (é o que pinta o pixel do Humor).',
    ],
    porque: [
      'Muitas vezes o mais difícil é saber por onde começar. Por isso a tela mostra só o bloco atual e o próximo, em vez do dia inteiro.',
      'Marcar o check dá uma pequena recompensa na hora, que ajuda a manter o ritmo.',
      'As pausas fazem parte do plano: descansar no tempo certo ajuda a voltar com foco. O mascote dormindo lembra que nessa hora não é para estudar.',
      'O Modo foco e o relógio flutuante existem para você não precisar trocar de aba (e não se perder no caminho).',
    ],
  },
  {
    icone: 'foco', titulo: 'Objetivos',
    faz: [
      'Um quadro de cortiça com as metas de cada dia. A sugestão é escolher de 1 a 3.',
      'Há três tipos: tarefa (feito ou não), número (ex.: ler 15 páginas) e questões, que contam sozinhas pelo contador.',
      'Quando cumpre uma meta, ela ganha o carimbo "conseguiu!" e aparece com estrela na tela Hoje.',
      'Embaixo dá para ver os últimos 7 dias.',
    ],
    porque: [
      'Poucas metas e bem claras são mais fáceis de começar do que uma lista enorme. Por isso a sugestão é 3, no máximo.',
      'Ver as metas cumpridas na semana ajuda a lembrar que você está avançando, mesmo nos dias mais difíceis.',
    ],
  },
  {
    icone: 'questoes', titulo: 'Questões',
    faz: [
      'Conta as questões que você faz, por matéria: +1 acertei ou +1 errei.',
      'Se marcar errado, o botão Desfazer volta atrás.',
      'Mostra o total do dia e um gráfico da semana.',
    ],
    porque: [
      'Contar com um toque é mais rápido do que anotar num caderno, então dá para fazer sem parar o estudo.',
      'Os erros também contam: mostram onde vale a pena rever, e não são motivo para desanimar.',
    ],
  },
  {
    icone: 'humor', titulo: 'Humor',
    faz: [
      'Um calendário em que cada dia vira um pixel colorido.',
      'Você diz o quanto o dia foi produtivo e como se sentiu. Só tocar, não precisa escrever.',
      'Dá para preencher dias que passaram, mas não dias que ainda não chegaram.',
    ],
    porque: [
      'Com o tempo, o calendário mostra padrões (dias da semana mais difíceis, fases boas) que são difíceis de perceber de cabeça.',
      'É só tocar porque, no fim do dia, escrever um texto seria mais uma tarefa.',
    ],
  },
  {
    icone: 'cronograma', titulo: 'Cronograma',
    faz: [
      'É onde você monta a semana: os blocos de estudo de cada dia, com matéria, horário e objetivo, e as pausas.',
      'Dá para editar aqui mesmo ou carregar um arquivo (CSV) pronto.',
      'Tudo o que aparece na tela Hoje vem daqui.',
    ],
    porque: [
      'Decidir o que estudar gasta energia. Com a semana planejada antes, na hora é só seguir.',
      'Blocos curtos com pausas no meio são mais fáceis de aguentar do que horas seguidas.',
    ],
  },
  {
    icone: 'estrela', titulo: 'Coleção',
    faz: [
      'Junta as estrelas dos blocos feitos, os stickers que você vai ganhando e a sequência de dias com algum estudo.',
      'Qualquer coisa conta para a sequência: um bloco, uma questão ou o pixel do humor.',
    ],
    porque: [
      'Recompensas que se veem na hora ajudam a criar o hábito e dão vontade de voltar no dia seguinte.',
      'A sequência conta qualquer coisa de propósito: num dia difícil, fazer um pouco já mantém o ritmo.',
    ],
  },
  {
    icone: 'amigos', titulo: 'Amigos', social: true,
    faz: [
      'Mostra quais amigos estão estudando agora.',
      'Para adicionar alguém, troquem o código (está no perfil, em "Convidar amigos").',
      'Novas contas só entram com convite de alguém.',
    ],
    porque: [
      'Saber que outra pessoa também está estudando agora ajuda a começar (é como estudar ao lado de alguém).',
      'Só por convite para o site ficar um lugar pequeno e seguro, só com gente que você conhece.',
      'Se não quiser aparecer, desliga "Mostrar aos amigos quando estou estudando" ou liga o Modo sem social no perfil.',
    ],
  },
  {
    icone: 'mural', titulo: 'Mural', social: true,
    faz: [
      'Um mural onde você e os amigos contam como foi o estudo, e reagem com carinhas de mascote ou com texto.',
      'Ao publicar, dá para mostrar o que fez hoje (tempo de estudo, blocos e questões).',
      'Publicar está sempre liberado. Já ver o mural só abre 2 vezes por dia, por 10 minutos: uma quando você faz metade dos blocos do dia, e outra na hora do "como foi o dia".',
    ],
    porque: [
      'O mural não fica aberto o dia todo para não virar distração: rolar um feed é fácil de começar e difícil de parar.',
      'Abrir só depois de metade dos blocos faz do mural uma recompensa pelo esforço, e não uma fuga do estudo.',
      'Os 10 minutos dão tempo para ver e responder, sem roubar o resto do dia.',
    ],
  },
];

const PORQUE_GERAL = [
  'O neurOn foi pensado para ajudar a focar e a vencer a procrastinação: menos decisões na hora, recompensas pequenas e frequentes, e nada que puxe a atenção para fora do estudo.',
  'As suas informações ficam guardadas neste navegador e, com conta, também na nuvem. Vale baixar um backup de vez em quando.',
];

export function guiaHTML({ comSocial = true } = {}) {
  const secoes = SECOES.filter((s) => comSocial || !s.social);
  return `
    <div class="dialogo-corpo guia">
      <button type="button" class="botao botao--fantasma botao--icone dialogo-fechar" data-fechar aria-label="Fechar">${icone('fechar')}</button>
      <h2 style="margin-bottom:4px">Como o neurOn funciona</h2>
      <p class="suave" style="margin:0 0 18px">Toque numa aba para ver o que ela faz e por que é assim.</p>
      <div class="guia-lista">
        ${secoes.map((s, i) => `
          <details class="guia-item" ${i === 0 ? 'open' : ''}>
            <summary>${icone(s.icone)}<span>${s.titulo}</span></summary>
            <ul class="guia-faz">${s.faz.map((f) => `<li>${f}</li>`).join('')}</ul>
            <div class="guia-porque">
              <p class="guia-porque-titulo">Por que é assim</p>
              ${s.porque.map((p) => `<p>${p}</p>`).join('')}
            </div>
          </details>`).join('')}
      </div>
      <div class="guia-porque guia-geral">
        <p class="guia-porque-titulo">A ideia geral</p>
        ${PORQUE_GERAL.map((p) => `<p>${p}</p>`).join('')}
      </div>
    </div>`;
}

// Abre o guia num <dialog> próprio (criado uma vez e reaproveitado).
export function abrirGuia({ comSocial = true } = {}) {
  let dialogo = document.querySelector('[data-dialogo-guia]');
  if (!dialogo) {
    dialogo = document.createElement('dialog');
    dialogo.className = 'dialogo dialogo-guia';
    dialogo.dataset.dialogoGuia = '';
    dialogo.setAttribute('aria-label', 'Como o neurOn funciona');
    document.body.append(dialogo);
    dialogo.addEventListener('click', (e) => {
      if (e.target === dialogo || e.target.closest('[data-fechar]')) dialogo.close();
    });
  }
  dialogo.innerHTML = guiaHTML({ comSocial });
  dialogo.showModal();
  dialogo.scrollTop = 0;
}
