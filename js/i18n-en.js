// =========================================================
// i18n-en.js — o dicionário Português → English (inglês britânico).
//
// EXATO:   frase inteira → tradução (o caso mais comum).
// PADROES: frases com partes que mudam (números, nomes, horas).
//          Cada um é [expressão regular, função que monta a tradução].
//
// Para acrescentar uma frase nova do site: põe-a em EXATO, exatamente
// como aparece no ecrã (sem espaços nas pontas).
// =========================================================

const DIAS = {
  Segunda: 'Monday', Terça: 'Tuesday', Quarta: 'Wednesday', Quinta: 'Thursday',
  Sexta: 'Friday', Sábado: 'Saturday', Domingo: 'Sunday',
};
const MESES = {
  Janeiro: 'January', Fevereiro: 'February', Março: 'March', Abril: 'April', Maio: 'May', Junho: 'June',
  Julho: 'July', Agosto: 'August', Setembro: 'September', Outubro: 'October', Novembro: 'November', Dezembro: 'December',
};

export const EXATO = {
  // ---------- Menu e telas ----------
  Hoje: 'Today', Objetivos: 'Goals', Questões: 'Questions', Humor: 'Mood', Cronograma: 'Schedule',
  Coleção: 'Collection', Amigos: 'Friends', Mural: 'Wall', Principal: 'Main',
  hoje: 'today', agora: 'now', ontem: 'yesterday', Ontem: 'Yesterday', Amanhã: 'Tomorrow',
  'Fechar o dia': 'Close the day', 'fechar o dia': 'close the day',
  'Relógio flutuante': 'Floating clock', 'Modo foco': 'Focus mode', 'Sair do foco': 'Exit focus',
  'Um relógio pequenino que fica por cima das outras abas': 'A tiny clock that stays on top of your other tabs',
  'Oi,': 'Hi,',
  relógio: 'clock', contador: 'counter', semana: 'week', importar: 'import', editar: 'edit', pixels: 'pixels',
  evolução: 'progress', sequência: 'streak', álbum: 'album', adicionar: 'add', pedidos: 'requests', postar: 'post',
  'boas-vindas!': 'welcome!', 'diário de humor': 'mood diary', 'estudar junto': 'study together',
  'esta semana': 'this week', 'seu horário': 'your timetable', 'suas conquistas': 'your achievements',
  'metas suas, fora do cronograma': 'your own goals, outside the schedule',

  // ---------- Hoje ----------
  'Progresso de hoje': 'Today’s progress', 'Objetivos de hoje': 'Today’s goals', 'Blocos de hoje': 'Today’s blocks',
  '+ definir': '+ set one', 'Hoje está livre': 'Today is free',
  'Nenhum bloco de estudo hoje. Descansar também faz parte!': 'No study blocks today. Resting is part of it too!',
  'Quer uma meta extra hoje? Ex.: 20 questões, rever os erros.': 'Fancy an extra goal today? E.g. 20 questions, review mistakes.',
  'Vamos montar o seu cronograma?': 'Shall we set up your schedule?',
  'Importe um arquivo CSV (tem um modelo prontinho para baixar) ou crie os blocos à mão.': 'Import a CSV file (there’s a ready-made template to download) or create the blocks by hand.',
  'Ir para o cronograma': 'Go to schedule',
  'Bloco atual': 'Current block', 'Próxima pausa': 'Next break', 'Próximo bloco': 'Next block',
  Matéria: 'Subject', 'Volta às': 'Back at', Depois: 'After', Pausa: 'Break', 'Pausa': 'Break',
  'fica para depois': 'for later', 'em foco': 'in focus',
  'até a pausa': 'until the break', 'até terminar o estudo': 'until study ends',
  'até voltar a estudar': 'until study resumes', 'de pausa': 'of break', 'até o próximo bloco': 'until the next block',
  'dia livre': 'free day', 'nada agendado agora': 'nothing scheduled now',
  'Fim!': 'Done!', 'estudos de hoje concluídos': 'today’s study is done', 'acabaram os blocos de hoje': 'today’s blocks are over',
  'Hora de descansar. Amanhã tem mais': 'Time to rest. More tomorrow',
  'Questões de': 'Questions in', '+1 acertei': '+1 right', '+1 errei': '+1 wrong', '↶ Desfazer': '↶ Undo', Desfazer: 'Undo',
  'Desfazer o último +1': 'Undo the last +1', 'Desfeito ↶': 'Undone ↶', 'certas ·': 'right ·', erradas: 'wrong',
  'Não consegui abrir o relógio flutuante': 'Couldn’t open the floating clock',
  'Blocos feitos hoje': 'Blocks done today', Geral: 'General',
  'neurOn · relógio': 'neurOn · clock',

  // ---------- Questões ----------
  Feitas: 'Done', Acertos: 'Right', Acerto: 'Score', Erros: 'Wrong',
  'Outra matéria': 'Another subject', 'Nome da outra matéria': 'Name of the other subject', 'Nome da matéria': 'Subject name',
  Usar: 'Use', 'Corrigir números': 'Fix numbers', Salvar: 'Save', Cancelar: 'Cancel',
  'Hoje no total': 'Today in total', 'Ainda nada por aqui. As questões de hoje aparecem nesta lista.': 'Nothing here yet. Today’s questions will show up in this list.',
  'Esta semana': 'This week', 'Semana passada': 'Last week', 'Semana anterior': 'Previous week', 'Próxima semana': 'Next week',
  'Nenhuma questão nesta semana ainda. O gráfico enche conforme você treina': 'No questions this week yet. The chart fills up as you practise',
  'Nenhuma questão nesta semana.': 'No questions this week.',
  'Questões por dia nesta semana': 'Questions per day this week', 'Ver como tabela': 'View as table', Dia: 'Day',
  'Primeira questão do dia? Bora, sem pressa': 'First question of the day? Let’s go, no rush',
  'Errar mostra o que revisar. Isso é ouro': 'Mistakes show what to review. That’s gold',
  'Erro anotado = assunto descoberto!': 'Mistake noted = topic discovered!',
  'Tudo bem errar: é assim que o cérebro aprende.': 'It’s fine to get it wrong: that’s how the brain learns.',
  'Cada questão é um treino a mais.': 'Every question is extra practice.',
  'Um passinho de cada vez': 'One little step at a time',
  'Você está construindo isso todo dia.': 'You’re building this every day.',
  'Números corrigidos': 'Numbers fixed', 'Use números inteiros, de 0 para cima.': 'Use whole numbers, 0 or more.',

  // ---------- Humor ----------
  'Mood pixels': 'Mood pixels', Produtividade: 'Productivity', 'Gostei do dia': 'Enjoyed the day', Mês: 'Month', Ano: 'Year',
  'Qual grade': 'Which grid', 'Mês ou ano': 'Month or year', Anterior: 'Previous', Seguinte: 'Next',
  'sem registro': 'no entry', 'Este dia ainda não tem pixel.': 'This day has no pixel yet.',
  'Blocos feitos': 'Blocks done', 'Pintar este dia': 'Colour this day', 'Editar humor': 'Edit mood',
  'Nenhum pixel ainda. O primeiro aparece quando fechar o dia': 'No pixels yet. The first one appears when you close the day',
  'Quão produtivo foi o dia?': 'How productive was the day?', 'O quanto você gostou do dia?': 'How much did you enjoy the day?',
  'Bem devagar': 'Very slow', 'Um pouquinho': 'A little', 'Na média': 'Average', 'Rendeu!': 'Productive!', 'Super produtivo': 'Super productive',
  'Dia difícil': 'Tough day', 'Mais ou menos': 'So-so', Ok: 'OK', Gostei: 'Liked it', Amei: 'Loved it',
  'Como foi o dia?': 'How was the day?', 'Como foi o seu dia?': 'How was your day?', 'Como foi esse dia?': 'How was that day?',
  'Só tocar. Não precisa escrever nada': 'Just tap. No need to write anything',
  'Pintar o pixel do dia': 'Colour the day’s pixel', 'Agora não': 'Not now',
  'Pixel atualizado': 'Pixel updated', 'Pixel de hoje pintado. Descansa bem!': 'Today’s pixel coloured. Rest well!',
  'Esse dia ainda não chegou': 'That day hasn’t come yet',
  Seg: 'Mon', Ter: 'Tue', Qua: 'Wed', Qui: 'Thu', Sex: 'Fri', Sáb: 'Sat', Dom: 'Sun',
  ...DIAS, ...MESES,

  // ---------- Cronograma ----------
  'Importe um arquivo ou ajuste os blocos aqui. Reimportar troca o horário, mas os blocos que você já marcou continuam marcados.':
    'Import a file or adjust the blocks here. Re-importing replaces the timetable, but blocks you’ve already ticked stay ticked.',
  'Carregar arquivo': 'Load file', 'Arraste o arquivo aqui': 'Drag the file here',
  'ou clique para escolher (.csv ou .json)': 'or click to choose (.csv or .json)',
  'Baixar modelo': 'Download template', 'Exportar CSV': 'Export CSV', 'Como é o formato do CSV?': 'What’s the CSV format?',
  'Colunas: dia, início, fim, tipo, matéria, objetivo. O dia pode ser': 'Columns: day, start, end, type, subject, goal. The day can be',
  'seg, ter, qua, qui, sex, sab, dom': 'mon, tue, wed, thu, fri, sat, sun (or seg…dom)',
  '(repete toda semana) ou uma data': '(repeats every week) or a date',
  '(vale só nesse dia e substitui a semana).': '(only applies that day and replaces the week).',
  Datas: 'Dates', 'Datas especiais': 'Special dates', 'Novo bloco': 'New block', 'Adicionar bloco': 'Add block',
  'Salvar alterações': 'Save changes', 'Nenhum bloco neste dia ainda.': 'No blocks on this day yet.',
  'Nenhuma data especial. Use para dias com horário diferente (provas, feriados…).': 'No special dates. Use them for days with a different timetable (exams, holidays…).',
  'Escolher o dia': 'Choose the day', 'Uma data específica…': 'A specific date…', Data: 'Date',
  Início: 'Start', Fim: 'End', Tipo: 'Type', Estudo: 'Study', Objetivo: 'Goal',
  'Ex.: Resolver 10 questões de funções': 'E.g. Solve 10 function questions',
  'Bloco salvo': 'Block saved', 'Bloco atualizado': 'Block updated',
  'Ainda não tem blocos para exportar.': 'No blocks to export yet.',
  'Escolha um arquivo terminado em .csv ou .json.': 'Choose a file ending in .csv or .json.',
  'Esse arquivo não é CSV nem JSON.': 'That file isn’t CSV or JSON.',
  'Este dia tem horário especial (só vale nesta data)': 'This day has a special timetable (only for this date)',
  'Quase! Ainda não importei nada. Ajuste este ponto e tente de novo:': 'Almost! Nothing imported yet. Fix this point and try again:',
  'Quase! Ainda não importei nada. Ajuste estes pontos e tente de novo:': 'Almost! Nothing imported yet. Fix these points and try again:',
  Arquivo: 'File',
  'não encontrei nenhum bloco. O arquivo está vazio?': 'I couldn’t find any blocks. Is the file empty?',
  'blocos de estudo precisam de uma matéria.': 'study blocks need a subject.',
  'falta o dia. Use seg, ter, qua, qui, sex, sab, dom ou uma data como 2026-12-01.': 'the day is missing. Use mon–sun (or seg–dom) or a date like 2026-12-01.',
  'falta o horário de início (ex.: 14:00).': 'the start time is missing (e.g. 14:00).',
  'falta o horário de fim (ex.: 14:50).': 'the end time is missing (e.g. 14:50).',
  'falta o tipo. Use "estudo" ou "pausa".': 'the type is missing. Use "study" or "break".',
  'o JSON precisa ser uma lista de blocos, ou um objeto com "blocos": [ ... ].': 'the JSON must be a list of blocks, or an object with "blocos": [ ... ].',
  'o JSON tem algum erro de formatação (talvez uma vírgula ou aspa a mais/a menos).': 'the JSON has a formatting error (maybe a comma or quote too many/too few).',
  'Isto troca o cronograma atual pelo do arquivo. O que você já marcou fica guardado. Continuar?':
    'This replaces the current schedule with the file’s. What you’ve already ticked is kept. Continue?',
  'Selecionar': 'Select', 'Marcar todos': 'Select all', 'Apagar selecionados': 'Delete selected',
  'Apagar o cronograma inteiro': 'Delete the whole schedule',
  'Bloco apagado': 'Block deleted', 'Cronograma apagado': 'Schedule deleted', '1 bloco apagado': '1 block deleted',
  'Desfazer': 'Undo', 'Blocos de volta': 'Blocks restored', 'O cronograma já está vazio.': 'The schedule is already empty.',

  // ---------- Objetivos ----------
  'Novo objetivo': 'New goal', 'Adicionar objetivo': 'Add goal', 'Ideias rápidas:': 'Quick ideas:',
  'Nenhum objetivo para este dia ainda.': 'No goals for this day yet.',
  'Escolha 1 a 3 coisas importantes. Menos é mais': 'Pick 1 to 3 important things. Less is more',
  'Planeje os objetivos deste dia': 'Plan this day’s goals', 'Voltar para hoje': 'Back to today',
  'Dia anterior': 'Previous day', 'Dia seguinte': 'Next day', 'Últimos 7 dias': 'Last 7 days',
  'objetivos cumpridos': 'goals achieved', 'objetivo cumprido': 'goal achieved', 'ainda não': 'not yet',
  'Repetir os de ontem': 'Repeat yesterday’s', 'Repetir os de dia anterior': 'Repeat the previous day’s',
  Tarefa: 'Task', Número: 'Number', Meta: 'Target', Todas: 'All', 'Só de uma matéria? (opcional)': 'Only one subject? (optional)',
  'Feito ou não feito (ex.: terminar o capítulo 3)': 'Done or not done (e.g. finish chapter 3)',
  'Contar até uma meta (ex.: ler 15 páginas)': 'Count up to a target (e.g. read 15 pages)',
  'Conta sozinho pelo contador de questões': 'Counts by itself from the question counter',
  'Conta sozinho com o contador de questões.': 'Counts by itself with the question counter.',
  'Abrir contador': 'Open counter', 'Menos 1': 'Minus 1',
  'Ex.: Rever os erros de ontem': 'E.g. Review yesterday’s mistakes',
  'Escreve o que quer alcançar (ex.: "Rever os erros").': 'Write what you want to achieve (e.g. "Review mistakes").',
  'Fazer 20 questões': 'Do 20 questions', 'Terminar um capítulo': 'Finish a chapter', 'Rever os erros': 'Review mistakes',
  'Ler 10 páginas': 'Read 10 pages', 'Fazer flashcards': 'Make flashcards', 'Assistir 1 videoaula': 'Watch 1 video lesson',
  'Objetivo adicionado': 'Goal added', 'Objetivo atualizado': 'Goal updated', 'Objetivo cumprido!': 'Goal achieved!',
  'Meta batida! Você é incrível': 'Target hit! You’re amazing', 'Conseguiu! Que orgulho': 'You did it! So proud',
  'Feito! Pode riscar da lista': 'Done! Cross it off the list', 'conseguiu!': 'done!',
  'Apagar este objetivo?': 'Delete this goal?',

  // ---------- Coleção ----------
  'Olha o que você já fez esta semana': 'Look what you’ve done this week',
  'A semana está só começando. Qualquer passinho já conta': 'The week is just starting. Every little step counts',
  'Pixels pintados': 'Pixels coloured', 'seguidos com algum estudo': 'in a row with some study', dias: 'days', dia: 'day',
  'Dia de descanso disponível esta semana: um dia parado não zera nada.': 'Rest day available this week: one day off doesn’t reset anything.',
  'Dia de descanso desta semana já usado. Tudo bem!': 'This week’s rest day is used. That’s fine!',
  Stickers: 'Stickers', '(1 por bloco concluído)': '(1 per completed block)', '???': '???',
  'Primeiro passo': 'First step', 'Dez blocos': 'Ten blocks', Florzinha: 'Little flower', 'Arco-íris': 'Rainbow',
  'Coroa de estudos': 'Study crown', 'Primeiro pixel': 'First pixel', 'Semana de pixels': 'Pixel week',
  'Mês colorido': 'Colourful month', '3 dias seguidos': '3 days in a row', '7 dias seguidos': '7 days in a row',
  '14 dias seguidos': '14 days in a row', '50 questões': '50 questions', '200 questões': '200 questions',
  'Na mosca!': 'Bullseye!', 'Dez metas': 'Ten goals',

  // ---------- Amigos ----------
  'Veja quem está estudando agora. Os minutos contam só os blocos de estudo já concluídos hoje.':
    'See who’s studying right now. Minutes only count study blocks already completed today.',
  'Estudando agora': 'Studying now', 'Todos os amigos': 'All friends', 'Pedidos de amizade': 'Friend requests',
  'Adicionar amigo': 'Add a friend', 'Pede o código da pessoa (está no perfil dela, em "Convidar amigos").':
    'Ask for their code (it’s in their profile, under "Invite friends").',
  Pedir: 'Send request', 'O seu código e link': 'Your code and link', 'Código do amigo': 'Friend’s code',
  online: 'online', offline: 'offline', 'pediu amizade': 'sent a request', 'aguardando resposta': 'waiting for a reply',
  Aceitar: 'Accept', Recusar: 'Decline', 'Desfazer amizade': 'Unfriend',
  'Blocos de estudo concluídos hoje': 'Study blocks completed today',
  'Ninguém está estudando neste momento. Que tal ser a primeira pessoa?': 'Nobody’s studying right now. Why not be the first?',
  'Ainda não tem amigos por aqui. Manda o seu link de convite ou adiciona alguém pelo código →':
    'No friends here yet. Send your invite link or add someone with their code →',
  'Agora são amigos!': 'You’re friends now!', 'Amizade desfeita.': 'Unfriended.',
  'Pedido enviado! Aparece aqui quando a pessoa aceitar.': 'Request sent! It’ll show here when they accept.',
  'Vocês já são amigos': 'You’re already friends', 'Já pediste. Falta a pessoa aceitar.': 'Already requested. They still need to accept.',
  'Não encontrei ninguém com esse código. Confere as letras.': 'Couldn’t find anyone with that code. Check the letters.',
  'Esse é o teu próprio código': 'That’s your own code', 'O código tem 8 letras/números.': 'The code has 8 letters/numbers.',
  'Não deu certo agora. Confere a internet e tenta de novo.': 'That didn’t work. Check your internet and try again.',
  'Não deu certo agora. Tenta de novo': 'That didn’t work. Try again', 'Não deu certo agora.': 'That didn’t work.',
  'Ex.: ABCD2345': 'E.g. ABCD2345',
  '1 amigo estudando agora': '1 friend studying now',

  // ---------- Mural ----------
  Fechado: 'Closed', 'Aberto · fecha em': 'Open · closes in', 'O que você estudou hoje?': 'What did you study today?',
  'Texto da publicação': 'Post text', 'Resumo do dia': 'Day summary', 'Mostrar o que fiz hoje': 'Show what I did today', 'Desmarque para publicar só o texto': 'Untick to post just the text', 'Junta os números de hoje ao post': 'Adds today’s numbers to the post',
  '(ainda vazio hoje)': '(still empty today)', 'Mudar a cara': 'Change face', Pronto: 'Done', Publicar: 'Post',
  'Escolher a cara do seu mascote': 'Choose your mascot’s face', Olhos: 'Eyes', Boca: 'Mouth',
  Reagir: 'React', 'Sua reação': 'Your reaction', 'Responder (opcional)': 'Reply (optional)',
  'Resposta em texto (opcional)': 'Text reply (optional)', 'Tirar reação': 'Remove reaction', Enviar: 'Send',
  Apagar: 'Delete', 'Ver publicações mais antigas': 'See older posts', 'Carregando…': 'Loading…',
  'O mural abre 2 vezes por dia': 'The wall opens twice a day',
  '10 minutos de cada vez, para o foco ficar nos estudos. Publicar está sempre liberado.':
    '10 minutes at a time, so the focus stays on studying. Posting is always allowed.',
  'Metade do dia': 'Halfway through the day', 'Fim do dia': 'End of the day', 'Liberada': 'Unlocked', 'Já usada hoje': 'Already used today',
  'Hoje não tem blocos de estudo: já está liberada': 'No study blocks today: already unlocked',
  'Abrir o mural · 10 min': 'Open the wall · 10 min',
  'As 2 aberturas de hoje já foram. Amanhã tem mais.': 'Both of today’s openings are used. More tomorrow.',
  'Assim que uma abertura for liberada, o botão aparece aqui.': 'As soon as an opening unlocks, the button appears here.',
  'Ainda não há publicações. Aparecem aqui as suas e as dos seus amigos (aba Amigos).':
    'No posts yet. Yours and your friends’ (Friends tab) will appear here.',
  'Escreve alguma coisa antes de publicar.': 'Write something before posting.', 'Publicado.': 'Posted.',
  'Publicado. Os amigos veem quando abrirem o mural.': 'Posted. Your friends will see it when they open the wall.',
  'Já publicaste 10 vezes nas últimas 24 h. Volta amanhã.': 'You’ve posted 10 times in the last 24 h. Come back tomorrow.',
  'Não consegui publicar agora. Confere a internet e tenta de novo.': 'Couldn’t post right now. Check your internet and try again.',
  'Reação enviada.': 'Reaction sent.', 'Reação tirada.': 'Reaction removed.', 'Não consegui enviar agora. Tenta de novo.': 'Couldn’t send right now. Try again.',
  'Publicação apagada.': 'Post deleted.', 'Não consegui apagar agora.': 'Couldn’t delete right now.',
  'Apagar esta publicação?': 'Delete this post?', 'Modo de teste': 'Test mode',
  // peças da cara
  Normal: 'Normal', Tédio: 'Bored', Feliz: 'Happy', Sono: 'Sleepy', Bravo: 'Angry', Susto: 'Shocked', Desconfiado: 'Suspicious',
  Brilho: 'Sparkle', Coração: 'Heart', Nenhuma: 'None', Sorriso: 'Smile', Risada: 'Laugh', Reta: 'Straight', Ó: 'Oh',
  Nervoso: 'Nervous', Língua: 'Tongue', Triste: 'Sad', Dentes: 'Teeth',

  // ---------- Perfil e preferências ----------
  'Seu perfil': 'Your profile', 'Perfil e preferências': 'Profile and preferences', Fechar: 'Close',
  'Seu nome ou apelido': 'Your name or nickname', 'Cor preferida': 'Favourite colour', Mascote: 'Mascot',
  'Matérias que você estuda': 'Subjects you study', 'Nova matéria': 'New subject', 'Ex.: Matemática': 'E.g. Maths', Adicionar: 'Add',
  'Aparecem como sugestão ao criar blocos. Pode deixar para depois.': 'They show up as suggestions when creating blocks. You can leave this for later.',
  'Salvar perfil': 'Save profile', 'Perfil salvo': 'Profile saved', 'Escreve um nome (pode ser um apelido!).': 'Write a name (a nickname works!).',
  Morango: 'Strawberry', Menta: 'Mint', Lavanda: 'Lavender', Pêssego: 'Peach', Céu: 'Sky',
  Gato: 'Cat', Coelho: 'Bunny', Lontra: 'Otter', Robô: 'Robot', Guaxinim: 'Raccoon', Fantasma: 'Ghost',
  Preferências: 'Preferences', 'Modo noturno': 'Dark mode', 'Som suave nos avisos de pausa': 'Soft sound for break alerts',
  'Vibrar (onde houver suporte)': 'Vibrate (where supported)', 'Animações e estrelinhas': 'Animations and little stars',
  'Os avisos só tocam com o site aberto (pode estar em outra aba).': 'Alerts only play while the site is open (it can be in another tab).',
  'Perguntar "como foi o dia?" a partir das': 'Ask "how was the day?" from',
  'Também pergunta quando o último bloco do dia termina.': 'It also asks when the day’s last block ends.',
  'Mostrar aos amigos quando estou estudando': 'Show friends when I’m studying',
  'Modo sem social': 'No-social mode',
  'Esconde Amigos e Mural, e os amigos deixam de ver quando você estuda.': 'Hides Friends and Wall, and friends stop seeing when you study.',
  'Modo sem social ligado': 'No-social mode on', 'Amigos e Mural de volta': 'Friends and Wall are back',
  'Convidar amigos': 'Invite friends', 'Seus dados': 'Your data',
  'Seus dados ficam guardados neste navegador e na sua conta (nuvem). Mesmo assim, vale baixar um backup de vez em quando.':
    'Your data is saved in this browser and in your account (cloud). Even so, it’s worth downloading a backup now and then.',
  'Seus dados vivem SÓ neste navegador. Se limpar o navegador ou trocar de computador, eles somem. Baixe um backup de vez em quando!':
    'Your data lives ONLY in this browser. If you clear the browser or change computer, it disappears. Download a backup now and then!',
  'Baixar backup': 'Download backup', 'Restaurar backup': 'Restore backup', 'Sair da conta': 'Log out',
  'Backup restaurado': 'Backup restored', 'data desconhecida': 'unknown date',
  'Esse arquivo não é um backup válido (o JSON está estragado).': 'That file isn’t a valid backup (the JSON is broken).',
  'Esse arquivo não parece um backup do neurOn.': 'That file doesn’t look like a neurOn backup.',
  'O backup está incompleto ou foi alterado à mão.': 'The backup is incomplete or was edited by hand.',
  'Manda este link para quem você quer chamar. A pessoa cria a conta com o seu código.': 'Send this link to whoever you want to invite. They create their account with your code.',
  'Copiar link': 'Copy link', 'Seu link de convite': 'Your invite link', 'Código:': 'Code:', 'convites esgotados': 'no invites left',
  'Buscando o seu convite…': 'Fetching your invite…', 'Link copiado! É só colar numa mensagem': 'Link copied! Just paste it into a message',
  'Os convites ainda não estão ativos (falta configurar no Supabase).': 'Invites aren’t active yet (Supabase still needs setting up).',
  'Vamos deixar tudo com a sua cara': 'Let’s make it all yours', 'Dá para mudar depois, a qualquer momento.': 'You can change it later, any time.',
  'Começar a estudar': 'Start studying',
  sincronizado: 'synced', 'sincronizando…': 'syncing…', 'sem internet (guardado aqui)': 'offline (saved here)', 'modo local': 'local mode',
  'Buscando seus dados…': 'Fetching your data…', 'Sem conexão': 'No connection', 'Tentar de novo': 'Try again',
  'Não consegui carregar o login. Confere a internet e recarrega a página.': 'Couldn’t load the login. Check your internet and reload the page.',
  'Senha nova salva': 'New password saved',

  // ---------- Entrar / criar conta ----------
  'Um bloco de cada vez, no seu ritmo.': 'One block at a time, at your own pace.',
  Entrar: 'Log in', 'Criar conta': 'Sign up', 'Entrar ou criar conta': 'Log in or sign up', Email: 'Email', Senha: 'Password',
  'Código de convite': 'Invite code', 'Quem te convidou encontra este código no perfil.': 'Whoever invited you can find this code in their profile.',
  'Pelo menos 8 caracteres.': 'At least 8 characters.', 'Esqueci a senha': 'Forgot password', '← Voltar para entrar': '← Back to log in',
  'Esqueceu a senha? Sem stress.': 'Forgot your password? No stress.', 'Mandar link': 'Send link',
  'Mandamos um link para esse email. Abre-o neste computador para escolher uma senha nova.': 'We’ll send a link to that email. Open it on this computer to choose a new password.',
  'Entrando…': 'Logging in…', 'Criando…': 'Creating…', 'Enviando…': 'Sending…', 'Salvando…': 'Saving…', Voltar: 'Back',
  'Se existir uma conta com': 'If there’s an account with',
  ', chega um email com o link em alguns minutos. Olha também a caixa de spam.': ', an email with the link will arrive in a few minutes. Check your spam folder too.',
  'Preenche o email.': 'Fill in the email.', 'Preenche a senha.': 'Fill in the password.',
  'O código de convite tem 8 letras/números.': 'The invite code has 8 letters/numbers.',
  'A senha precisa ter pelo menos 8 caracteres.': 'The password needs at least 8 characters.',
  'As duas senhas não são iguais.': 'The two passwords don’t match.',
  'Senha nova': 'New password', 'Escolhe uma senha nova para a sua conta.': 'Choose a new password for your account.',
  'Repete a senha': 'Repeat the password', 'Salvar senha': 'Save password',
  'Email ou senha não conferem. Confere e tenta de novo.': 'Email or password don’t match. Check and try again.',
  'A senha nova tem de ser diferente da antiga.': 'The new password must be different from the old one.',
  'Falta confirmar o email: abre a mensagem que recebeste.': 'You still need to confirm your email: open the message you received.',
  'Esse email não parece válido.': 'That email doesn’t look valid.',
  'Muitas tentativas seguidas. Espera um minutinho e tenta de novo.': 'Too many attempts in a row. Wait a minute and try again.',
  'Não consegui falar com o servidor. Estás com internet?': 'Couldn’t reach the server. Are you online?',
  'Não deu certo agora. Tenta de novo daqui a pouco.': 'That didn’t work. Try again in a bit.',
  'Confere o email e o código de convite (8 letras/números).': 'Check the email and invite code (8 letters/numbers).',
  'Esse código de convite não existe ou já foi usado muitas vezes. Pede um novo a quem te convidou.':
    'That invite code doesn’t exist or has been used too many times. Ask whoever invited you for a new one.',
  'Já existe uma conta com esse email. Experimenta "Entrar" ou "Esqueci a senha".': 'There’s already an account with that email. Try "Log in" or "Forgot password".',
  'O servidor teve um problema. Tenta de novo daqui a pouco.': 'The server had a problem. Try again in a bit.',
  'Não consegui criar a conta agora. Tenta de novo daqui a pouco.': 'Couldn’t create the account right now. Try again in a bit.',
  'Criar conta ainda não está ativo neste site. Avisa quem te convidou.': 'Sign-up isn’t active on this site yet. Let whoever invited you know.',
  'Não consegui falar com o servidor de contas. Confere a internet; se continuar, avisa quem te convidou.':
    'Couldn’t reach the accounts server. Check your internet; if it continues, tell whoever invited you.',

  // ---------- Mensagens de motivação e pausas ----------
  'Boa! Isso conta muito.': 'Nice! That really counts.', 'Feito! Um passinho de cada vez.': 'Done! One little step at a time.',
  'Mandou bem! Uma estrelinha para você': 'Well done! A little star for you', 'Check! Você está indo bem.': 'Ticked! You’re doing well.',
  'Mais um bloco no bolso!': 'Another block in the bag!', 'Isso! Pequenos blocos, grandes resultados.': 'Yes! Small blocks, big results.',
  'Que ritmo bonito!': 'What a lovely rhythm!', 'Arrasou! Respira e segue.': 'Smashed it! Breathe and carry on.',
  'Uhul! Seu cérebro agradece.': 'Woohoo! Your brain says thanks.', 'Feito é melhor que perfeito': 'Done is better than perfect',
  'Mais um! O mascote está orgulhoso.': 'Another one! Your mascot is proud.', 'Check fofo registrado': 'Cute tick recorded',
  'Que orgulho desse foco!': 'So proud of that focus!', 'Bloco concluído. Você é constância pura.': 'Block done. You’re consistency itself.',
  'Todos os blocos de hoje feitos! Que dia!': 'All of today’s blocks done! What a day!',
  'Você fechou tudo hoje. Comemora!': 'You finished everything today. Celebrate!',
  'Dia completinho! Hora de descansar com orgulho': 'Day complete! Time to rest with pride',
  'Você apareceu e fez. Isso é enorme.': 'You showed up and did it. That’s huge.',
  'Beber um copo de água': 'Drink a glass of water', 'Alongar os braços e o pescoço': 'Stretch your arms and neck',
  'Olhar pela janela uns minutinhos': 'Look out of the window for a few minutes', 'Levantar e dar uma voltinha pela casa': 'Get up and take a little walk around the house',
  'Respirar fundo 5 vezes, devagar': 'Take 5 slow, deep breaths', 'Comer uma fruta ou um lanchinho': 'Have some fruit or a little snack',
  'Fechar os olhos e descansar a vista': 'Close your eyes and rest them', 'Ouvir uma música que você gosta': 'Listen to a song you like',
  'Dançar uma música inteira': 'Dance to a whole song', 'Mexer os ombros em círculos': 'Roll your shoulders',
  'Lavar o rosto com água fresquinha': 'Splash your face with cool water', 'Tomar um pouco de sol': 'Get a bit of sunshine',
  'Arrumar uma coisinha na mesa': 'Tidy one little thing on your desk', 'Espreguiçar como um gatinho': 'Stretch like a kitten',
  'Fazer carinho num bichinho (ou numa almofada)': 'Pet an animal (or a cushion)',
  'Beber água e alongar': 'Drink water and stretch', 'Olhar pela janela 5 minutinhos': 'Look out of the window for 5 minutes',
  'Resolver 10 questões de funções': 'Solve 10 function questions', 'Ler 1 texto e fazer um resumo curto': 'Read 1 text and write a short summary',
  'Revisar os erros do dia': 'Review the day’s mistakes', 'Ver a videoaula e anotar 5 palavras-chave': 'Watch the video lesson and note 5 keywords',
  'Fazer 15 questões de interpretação': 'Do 15 comprehension questions', Lanchinho: 'Snack', Revisão: 'Review',
  Matemática: 'Maths', Português: 'Portuguese', História: 'History',

  // ---------- Avisos (toasts) ----------
  'Esse dia ainda não chegou': 'That day hasn’t come yet',
  'Sticker novo': 'New sticker',
  Mais: 'More', 'Mais telas': 'More screens', Perfil: 'Profile',
  // ---------- Guia "Como o neurOn funciona" ----------
  "Mostra o bloco de estudo de agora, quanto tempo falta e o que vem a seguir.":
    "Shows the study block happening now, how much time is left and what comes next.",
  "Ao terminar um bloco, marca o check: cada bloco feito vale uma estrela.":
    "When you finish a block, tick it: every block done is worth a star.",
  "O mascote estuda com você nos blocos e dorme nas pausas e nos horários livres.":
    "The mascot studies with you during blocks and sleeps during breaks and free time.",
  "Nas pausas o site avisa com um som suave ou vibração (liga isso no perfil).":
    "On breaks the site lets you know with a soft sound or a vibration (turn this on in your profile).",
  "O Modo foco esconde tudo menos o relógio, e tem botões para marcar as questões que você acerta e erra.":
    "Focus mode hides everything except the clock, and has buttons to mark the questions you get right and wrong.",
  "O Relógio flutuante abre uma janelinha que fica por cima das outras abas. Se aumentar a janela, aparecem os botões de questões.":
    "The floating clock opens a small window that stays on top of your other tabs. Make the window bigger and the question buttons appear.",
  "No fim do dia, o site pergunta \"como foi o dia?\" (é o que pinta o pixel do Humor).":
    "At the end of the day, the site asks \"how was the day?\" (that is what colours the Mood pixel).",
  "Muitas vezes o mais difícil é saber por onde começar. Por isso a tela mostra só o bloco atual e o próximo, em vez do dia inteiro.":
    "Often the hardest part is knowing where to start. That is why the screen shows only the current block and the next one, instead of the whole day.",
  "Marcar o check dá uma pequena recompensa na hora, que ajuda a manter o ritmo.":
    "Ticking a block gives you a small reward straight away, which helps you keep going.",
  "As pausas fazem parte do plano: descansar no tempo certo ajuda a voltar com foco. O mascote dormindo lembra que nessa hora não é para estudar.":
    "Breaks are part of the plan: resting at the right time helps you come back focused. The sleeping mascot is a reminder that this is not study time.",
  "O Modo foco e o relógio flutuante existem para você não precisar trocar de aba (e não se perder no caminho).":
    "Focus mode and the floating clock exist so you don't have to switch tabs (and get lost on the way).",
  "Um quadro de cortiça com as metas de cada dia. A sugestão é escolher de 1 a 3.":
    "A cork board with the goals for each day. We suggest picking 1 to 3.",
  "Há três tipos: tarefa (feito ou não), número (ex.: ler 15 páginas) e questões, que contam sozinhas pelo contador.":
    "There are three kinds: task (done or not), number (e.g. read 15 pages) and questions, which count by themselves from the counter.",
  "Quando cumpre uma meta, ela ganha o carimbo \"conseguiu!\" e aparece com estrela na tela Hoje.":
    "When you reach a goal it gets the \"done!\" stamp and shows with a star on the Today screen.",
  "Embaixo dá para ver os últimos 7 dias.":
    "Below you can see the last 7 days.",
  "Poucas metas e bem claras são mais fáceis de começar do que uma lista enorme. Por isso a sugestão é 3, no máximo.":
    "A few clear goals are easier to start than a huge list. That is why we suggest 3 at most.",
  "Ver as metas cumpridas na semana ajuda a lembrar que você está avançando, mesmo nos dias mais difíceis.":
    "Seeing the goals you reached this week reminds you that you are making progress, even on the harder days.",
  "Conta as questões que você faz, por matéria: +1 acertei ou +1 errei.":
    "Counts the questions you do, by subject: +1 right or +1 wrong.",
  "Se marcar errado, o botão Desfazer volta atrás.":
    "If you tap the wrong one, the Undo button takes it back.",
  "Mostra o total do dia e um gráfico da semana.":
    "Shows the day's total and a chart for the week.",
  "Contar com um toque é mais rápido do que anotar num caderno, então dá para fazer sem parar o estudo.":
    "Counting with one tap is quicker than writing it in a notebook, so you can do it without stopping.",
  "Os erros também contam: mostram onde vale a pena rever, e não são motivo para desanimar.":
    "Mistakes count too: they show what is worth revising, and they are no reason to lose heart.",
  "Um calendário em que cada dia vira um pixel colorido.":
    "A calendar where each day becomes a coloured pixel.",
  "Você diz o quanto o dia foi produtivo e como se sentiu. Só tocar, não precisa escrever.":
    "You say how productive the day was and how you felt. Just tap, no need to write.",
  "Dá para preencher dias que passaram, mas não dias que ainda não chegaram.":
    "You can fill in past days, but not days that haven't come yet.",
  "Com o tempo, o calendário mostra padrões (dias da semana mais difíceis, fases boas) que são difíceis de perceber de cabeça.":
    "Over time, the calendar shows patterns (harder weekdays, good stretches) that are hard to notice from memory.",
  "É só tocar porque, no fim do dia, escrever um texto seria mais uma tarefa.":
    "It is tap-only because, at the end of the day, writing would be one more task.",
  "É onde você monta a semana: os blocos de estudo de cada dia, com matéria, horário e objetivo, e as pausas.":
    "This is where you plan the week: each day's study blocks, with subject, time and goal, plus the breaks.",
  "Dá para editar aqui mesmo ou carregar um arquivo (CSV) pronto.":
    "You can edit it right here or load a ready-made file (CSV).",
  "Tudo o que aparece na tela Hoje vem daqui.":
    "Everything on the Today screen comes from here.",
  "Decidir o que estudar gasta energia. Com a semana planejada antes, na hora é só seguir.":
    "Deciding what to study takes energy. With the week planned ahead, in the moment you just follow it.",
  "Blocos curtos com pausas no meio são mais fáceis de aguentar do que horas seguidas.":
    "Short blocks with breaks in between are easier to keep up than hours in a row.",
  "Junta as estrelas dos blocos feitos, os stickers que você vai ganhando e a sequência de dias com algum estudo.":
    "Gathers the stars from finished blocks, the stickers you earn and your streak of days with some study.",
  "Qualquer coisa conta para a sequência: um bloco, uma questão ou o pixel do humor.":
    "Anything counts towards the streak: a block, a question or the mood pixel.",
  "Recompensas que se veem na hora ajudam a criar o hábito e dão vontade de voltar no dia seguinte.":
    "Rewards you can see straight away help build the habit and make you want to come back the next day.",
  "A sequência conta qualquer coisa de propósito: num dia difícil, fazer um pouco já mantém o ritmo.":
    "The streak counts anything on purpose: on a hard day, doing a little still keeps the rhythm.",
  "Mostra quais amigos estão estudando agora.":
    "Shows which friends are studying right now.",
  "Para adicionar alguém, troquem o código (está no perfil, em \"Convidar amigos\").":
    "To add someone, swap codes (it's in your profile, under \"Invite friends\").",
  "Novas contas só entram com convite de alguém.":
    "New accounts can only join with someone's invite.",
  "Saber que outra pessoa também está estudando agora ajuda a começar (é como estudar ao lado de alguém).":
    "Knowing someone else is studying right now helps you start (it's like studying next to someone).",
  "Só por convite para o site ficar um lugar pequeno e seguro, só com gente que você conhece.":
    "Invite-only so the site stays a small, safe place, with only people you know.",
  "Se não quiser aparecer, desliga \"Mostrar aos amigos quando estou estudando\" ou liga o Modo sem social no perfil.":
    "If you don't want to show up, turn off \"Show friends when I’m studying\" or turn on No-social mode in your profile.",
  "Um mural onde você e os amigos contam como foi o estudo, e reagem com carinhas de mascote ou com texto.":
    "A wall where you and your friends share how studying went, and react with mascot faces or with text.",
  "Ao publicar, dá para mostrar o que fez hoje (tempo de estudo, blocos e questões).":
    "When you post, you can show what you did today (study time, blocks and questions).",
  "Publicar está sempre liberado. Já ver o mural só abre 2 vezes por dia, por 10 minutos: uma quando você faz metade dos blocos do dia, e outra na hora do \"como foi o dia\".":
    "Posting is always open. Seeing the wall only opens twice a day, for 10 minutes: once when you finish half of the day's blocks, and again at \"how was the day?\" time.",
  "O mural não fica aberto o dia todo para não virar distração: rolar um feed é fácil de começar e difícil de parar.":
    "The wall isn't open all day so it doesn't become a distraction: scrolling a feed is easy to start and hard to stop.",
  "Abrir só depois de metade dos blocos faz do mural uma recompensa pelo esforço, e não uma fuga do estudo.":
    "Opening only after half of the blocks makes the wall a reward for your effort, not an escape from studying.",
  "Os 10 minutos dão tempo para ver e responder, sem roubar o resto do dia.":
    "10 minutes is enough to look and reply, without eating into the rest of the day.",
  "O neurOn foi pensado para ajudar a focar e a vencer a procrastinação: menos decisões na hora, recompensas pequenas e frequentes, e nada que puxe a atenção para fora do estudo.":
    "neurOn was made to help you focus and beat procrastination: fewer decisions in the moment, small and frequent rewards, and nothing that pulls your attention away from studying.",
  "As suas informações ficam guardadas neste navegador e, com conta, também na nuvem. Vale baixar um backup de vez em quando.":
    "Your information is saved in this browser and, with an account, in the cloud too. It's worth downloading a backup now and then.",
  "Como o neurOn funciona":
    "How neurOn works",
  "Toque numa aba para ver o que ela faz e por que é assim.":
    "Tap a tab to see what it does and why it works that way.",
  "Por que é assim":
    "Why it works this way",
  "A ideia geral":
    "The big idea",
};

// Traduz se souber; senão devolve igual.
const tr = (s) => EXATO[s] ?? s;
const plural = (n, um, varios) => `${n} ${Number(n) === 1 ? um : varios}`;

export const PADROES = [
  // Hoje
  [/^(\d+) de (\d+) feitos$/, (a, b) => `${a} of ${b} done`],
  [/^(\d+) de (\d+) cumpridos →$/, (a, b) => `${a} of ${b} achieved →`],
  [/^(\d+) dias seguidos$/, (n) => `${n} days in a row`],
  [/^(\d+) amigos estudando agora$/, (n) => `${n} friends studying now`],
  [/^(\d+) certas · (\d+) erradas$/, (a, b) => `${a} right · ${b} wrong`],
  [/^Próximo: (.+) às (\d\d:\d\d)$/, (m, h) => `Next: ${tr(m)} at ${h}`],
  [/^Próximo: (.+)$/, (m) => `Next: ${tr(m)}`],
  [/^Começa às (\d\d:\d\d)$/, (h) => `Starts at ${h}`],
  [/^às (\d\d:\d\d)$/, (h) => `at ${h}`],
  [/^· Ideia: (.+)$/, (x) => `· Idea: ${tr(x)}`],
  [/^Ideia: (.+)$/, (x) => `Idea: ${tr(x)}`],
  [/^(.+) (\d\d:\d\d): marcar como feito$/, (m, h) => `${m} ${h}: mark as done`],
  [/^(.+): marcar como feito$/, (m) => `${m}: mark as done`],
  [/^Hora da pausa! (.+)$/, (x) => `Break time! ${tr(x)}`],
  [/^Bora voltar\? Agora: (.+)$/, (m) => `Back to it? Now: ${m}`],
  [/^Sticker novo: (.+)! Veja na Coleção$/, (l) => `New sticker: ${l.split(', ').map(tr).join(', ')}! See it in Collection`],
  [/^(\d[\d:]*) (.+) · neurOn$/, (h, r) => `${h} ${tr(r)} · neurOn`],

  // Questões
  [/^(\d+) feitas$/, (n) => `${n} done`],
  [/^(\d+) feitas · (\d+)% de acerto$/, (n, p) => `${n} done · ${p}% right`],
  [/^(\d+) feitas · (\d+) certas$/, (n, c) => `${n} done · ${c} right`],
  [/^(\d+) feitas · (\d+)%$/, (n, p) => `${n} done · ${p}%`],
  [/^Há (\d+) semanas$/, (n) => `${n} weeks ago`],
  [/^Desfeito: −1 (acerto|erro) em (.+)$/, (c, m) => `Undone: −1 ${c === 'acerto' ? 'right' : 'wrong'} in ${m}`],
  [/^(\d+) questões! Que constância$/, (n) => `${n} questions! So consistent`],
  [/^(.+): (\d+) questões, (\d+) acertos, (\d+) erros$/, (d, n, a, e) => `${d}: ${n} questions, ${a} right, ${e} wrong`],

  // Humor
  [/^(Janeiro|Fevereiro|Março|Abril|Maio|Junho|Julho|Agosto|Setembro|Outubro|Novembro|Dezembro) (\d{4})$/, (m, a) => `${MESES[m]} ${a}`],
  [/^(\d) de 5 · (.+)$/, (n, r) => `${n} of 5 · ${tr(r)}`],
  [/^(.+): (\d) de 5, (.+)$/, (d, n, r) => `${d}: ${n} of 5, ${tr(r)}`],
  [/^(.+): ainda não chegou$/, (d) => `${d}: not here yet`],
  [/^(.+): sem registro$/, (d) => `${d}: no entry`],
  [/^(\d+) (pixel pintado|pixels pintados) (neste mês|neste ano)$/,
    (n, _p, q) => `${plural(n, 'pixel', 'pixels')} coloured ${q === 'neste mês' ? 'this month' : 'this year'}`],

  // Cronograma
  [/^Blocos de (.+)$/, (d) => `${tr(d)} blocks`],
  [/^(Segunda|Terça|Quarta|Quinta|Sexta|Sábado|Domingo) \(toda semana\)$/, (d) => `${DIAS[d]} (every week)`],
  [/^Editar bloco das (\d\d:\d\d)$/, (h) => `Edit the ${h} block`],
  [/^Apagar selecionados \((\d+)\)$/, (n) => `Delete selected (${n})`],
  [/^(\d+) blocos apagados$/, (n) => `${n} blocks deleted`],
  [/^Selecionar bloco das (\d\d:\d\d)$/, (h) => `Select the ${h} block`],
  [/^Apagar bloco das (\d\d:\d\d)$/, (h) => `Delete the ${h} block`],
  [/^Pronto! (\d+) blocos importados\.$/, (n) => `Done! ${n} blocks imported.`],
  [/^…e mais (\d+)\.$/, (n) => `…and ${n} more.`],
  [/^Linha (\d+)(?:, coluna "(.+)")?:$/, (l, c) => `Line ${l}${c ? `, column "${c}"` : ''}:`],
  [/^Item (\d+)(?:, coluna "(.+)")?:$/, (l, c) => `Item ${l}${c ? `, column "${c}"` : ''}:`],
  [/^"(.+)" não é um dia que eu conheça\..*$/, (d) => `"${d}" isn’t a day I know. Use mon–sun (or seg–dom) or a date like 2026-12-01.`],
  [/^"(.+)" não é um tipo válido\..*$/, (d) => `"${d}" isn’t a valid type. Use "study" or "break".`],
  [/^"(.+)" não parece um horário\. Escreva assim: (\d\d:\d\d)\.$/, (d, h) => `"${d}" doesn’t look like a time. Write it like this: ${h}.`],
  [/^o fim \((.+)\) precisa vir depois do início \((.+)\)\.$/, (f, i) => `the end (${f}) must come after the start (${i}).`],
  [/^o bloco das (.+) começa antes de terminar o bloco das (.+) \((.+)\)\. Ajuste um dos dois\.$/,
    (a, b, c) => `the ${a} block starts before the ${b} block (${c}) ends. Adjust one of them.`],
  [/^Esse horário encosta no bloco das (.+) \((.+)\)\. Ajuste o início ou o fim\.$/,
    (a, b) => `That time overlaps the ${a} block (${b}). Adjust the start or end.`],

  // Objetivos
  [/^(\d+) de (\d+) (objetivo cumprido|objetivos cumpridos)$/, (a, b) => `${a} of ${b} goals achieved`],
  [/^(\d+) de (\d+) questões de (.+)$/, (a, b, m) => `${a} of ${b} questions in ${m}`],
  [/^(\d+) de (\d+) questões$/, (a, b) => `${a} of ${b} questions`],
  [/^(\d+) (objetivo copiado|objetivos copiados)$/, (n) => `${plural(n, 'goal', 'goals')} copied`],
  [/^Mais 1 em (.+)$/, (x) => `Plus 1 on ${x}`],
  [/^Editar (.+)$/, (x) => `Edit ${x}`],
  [/^Apagar (.+)$/, (x) => `Delete ${x}`],
  [/^Remover (.+)$/, (x) => `Remove ${x}`],

  // Coleção / recompensas
  [/^Você esteve presente em (\d+) (dia|dias) esta semana\. Isso é constância!$/,
    (n) => `You showed up on ${plural(n, 'day', 'days')} this week. That’s consistency!`],
  [/^(\d+) estrelas$/, (n) => `${n} stars`],
  [/^Concluir (\d+) (bloco|blocos)$/, (n) => `Complete ${plural(n, 'block', 'blocks')}`],
  [/^Fechar (\d+) (dia|dias) com pixel$/, (n) => `Close ${plural(n, 'day', 'days')} with a pixel`],
  [/^(\d+) dias seguidos$/, (n) => `${n} days in a row`],
  [/^Fazer (\d+) questões$/, (n) => `Do ${n} questions`],
  [/^Cumprir (\d+) (objetivo|objetivos)$/, (n) => `Achieve ${plural(n, 'goal', 'goals')}`],

  // Amigos / convites
  [/^estudando (.*?)(?: até (\d\d:\d\d))?$/, (m, h) => `studying ${m}${h ? ` until ${h}` : ''}`.replace('studying  ', 'studying ')],
  [/^em pausa(?: até (\d\d:\d\d))?$/, (h) => `on a break${h ? ` until ${h}` : ''}`],
  [/^Desfazer amizade com (.+)$/, (n) => `Unfriend ${n}`],
  [/^Desfazer a amizade com (.+)\? Vocês deixam de se ver por aqui\.$/, (n) => `Unfriend ${n}? You’ll stop seeing each other here.`],
  [/^Todos os amigos$/, () => 'All friends'],
  [/^ainda dá para convidar (\d+) (pessoa|pessoas)$/, (n) => `you can still invite ${plural(n, 'person', 'people')}`],

  // Mural
  [/^há (\d+) min$/, (n) => `${n} min ago`],
  [/^há (\d+) h$/, (n) => `${n} h ago`],
  [/^(\d+) (bloco|blocos)$/, (n) => plural(n, 'block', 'blocks')],
  [/^(\d+) questões \((\d+)%\)$/, (n, p) => `${n} questions (${p}%)`],
  [/^(\d+) questões$/, (n) => `${n} questions`],
  [/^Concluir metade dos blocos de hoje \((\d+) de (\d+)\)$/, (a, b) => `Complete half of today’s blocks (${a} of ${b})`],
  [/^A partir das (\d\d:\d\d)$/, (h) => `From ${h}`],
  [/^Não consegui carregar o mural agora\. Confere a internet(.*)\.$/, (x) => `Couldn’t load the wall right now. Check your internet${x ? ' (or reacoes.sql still needs running in Supabase)' : ''}.`],
  [/^Não consegui carregar os amigos agora\. Confere a internet(.*)\.$/, (x) => `Couldn’t load your friends right now. Check your internet${x ? ' (or amigos.sql still needs running in Supabase)' : ''}.`],

  // Perfil / backup
  [/^Backup de (.+)\. Restaurar substitui TODOS os dados atuais por estes\. Continuar\?$/,
    (d) => `Backup from ${d === 'data desconhecida' ? 'unknown date' : d}. Restoring replaces ALL current data with this. Continue?`],
  [/^Backup de (.+)$/, (d) => `Backup from ${d === 'data desconhecida' ? 'unknown date' : d}`],

  // Gráfico: "Sáb 05/12"
  [/^(Seg|Ter|Qua|Qui|Sex|Sáb|Dom) (\d\d\/\d\d)$/, (d, data) => `${EXATO[d]} ${data}`],
  // Exemplo de CSV (no Cronograma): mostra a versão em inglês, que também funciona.
  [/^dia,inicio,fim,tipo,materia,objetivo\s/, () => `day,start,end,type,subject,goal
mon,14:00,14:50,study,Maths,Solve 10 questions
mon,14:50,15:00,break,,Drink water and stretch`],

  // Genéricos (no fim, para não apanharem frases mais específicas)
  [/^(\d+) de (\d+)$/, (a, b) => `${a} of ${b}`],
  [/^de (\d+)$/, (n) => `of ${n}`],
  [/^até (\d\d:\d\d)$/, (h) => `until ${h}`],
];
