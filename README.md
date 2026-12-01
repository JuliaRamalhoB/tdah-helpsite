# neurOn 🐱

Um site fofo de estudo pensado para TDAH: um bloco de cada vez, relógio até
à próxima pausa, contador de questões, diário de humor em pixels e
recompensas sem culpa.

Feito em **HTML, CSS e JavaScript puro** (ES modules), sem framework e sem
build step. Funciona no GitHub Pages, pode ser instalado como app (PWA) e
abre sem internet.

🔗 **Site publicado:** https://neuronic.pages.dev/ (Cloudflare Pages; publica sozinho a cada push na `main`)

---

## O que o site faz

| Tela | O que tem |
|---|---|
| **Hoje** | Blocos do dia com checkbox grande, progresso, relógio até a pausa, modo foco (com contador de questões), relógio flutuante, sugestões de pausa, resumo dos objetivos |
| **Objetivos** | Metas pessoais por dia, fora do cronograma: tarefa (feito/não feito), número (+1 até a meta) ou questões (conta sozinho pelo contador); evolução dos últimos 7 dias |
| **Questões** | "+1 acertei" / "+1 errei", desfazer, correção manual, gráfico da semana |
| **Humor** | "Como foi o dia?" (2 perguntas, 5 carinhas) → mood pixels por mês e por ano |
| **Cronograma** | Importar CSV/JSON, baixar modelo, editor de blocos, exportar CSV |
| **Coleção** | Resumo da semana, sequência gentil de dias, estrelas e álbum de stickers |
| **Mural** | Publicar o que estudou (com a cara do seu mascote e resumo do dia) e reagir aos posts dos amigos com o seu mascote + resposta em texto — ver o mural só 2× por dia, 10 min cada |
| **Amigos** | Quem está estudando agora (matéria, até que horas), minutos estudados hoje, pedidos e "adicionar amigo" pelo código |

No botão com o nome (canto inferior esquerdo): perfil, cores, mascote
(gato, coelho, lontra, robô, guaxinim ou fantasma), **modo noturno**,
som/animações, hora do "fechar o dia", **backup** e sair da conta.

Lá também está o botão **Como o neurOn funciona**: um guia com o que cada
aba faz e, mais discreto, o porquê de ser assim (ex.: por que o Mural só
abre 2 vezes por dia). Os textos estão em `js/guide.js`.

### Relógio flutuante
Na tela Hoje, **Relógio flutuante** abre uma janelinha que fica por cima de
todas as abas e programas (como um widget), com o tempo até a pausa.
Se esticares a janelinha para baixo, aparecem também os botões
**+1 acertei / +1 errei** (pequenina, só mostra o relógio).
- Funciona no **Chrome e Edge** (versão 116+). Noutros navegadores o botão não aparece.
- Fecha se fechares a aba do neurOn (podes deixá-la noutra aba, só não a fechas).

---

## Rodar no computador (Windows)

Abre o terminal **dentro desta pasta** e corre:

```
python -m http.server 8000
```

Depois abre http://localhost:8000 no navegador.

> Porque não abrir o `index.html` com dois cliques? Os ES modules (`import`)
> não funcionam em `file://`; precisam de um servidor, mesmo que local.

---

## Publicar no GitHub Pages

1. Faz commit e push para a branch `main` (já está tudo pronto).
2. No GitHub, abre o repositório → **Settings → Pages**.
3. Em **Build and deployment → Source** escolhe **Deploy from a branch**.
4. Em **Branch** escolhe `main` e a pasta `/ (root)` → **Save**.
5. Espera 1–2 minutos. O site fica em
   https://juliaramalhoB.github.io/tdah-helpsite/

Porque é que funciona numa subpasta (`/tdah-helpsite/`)?
- Todos os caminhos são **relativos** (`css/...`, `js/...`, sem `/` no início).
- O `manifest.webmanifest` usa `"start_url": "./#hoje"` e `"scope": "./"`,
  que o navegador resolve a partir da pasta do manifest.
- O service worker é registado como `sw.js` (relativo), por isso só controla
  `/tdah-helpsite/` e não mexe nos teus outros sites em `juliaramalhoB.github.io`.
- O ficheiro vazio `.nojekyll` diz ao GitHub para servir os ficheiros tal como estão.

### Depois de publicar
- No Supabase (**Authentication → URL Configuration → Redirect URLs**)
  confirma que está `https://juliaramalhoB.github.io/tdah-helpsite/`.

---

## No celular (iPhone/Safari e Android)

O site adapta-se a ecrãs pequenos: menu em baixo com Hoje, Objetivos,
Questões, Humor e **Mais** (Cronograma, Coleção, Amigos, Mural e o
perfil). Para ficar como app:
- **iPhone (Safari):** botão Partilhar → *Adicionar ao ecrã principal*.
- **Android (Chrome):** menu ⋮ → *Instalar app* / *Adicionar ao ecrã inicial*.

O relógio flutuante só existe no computador (Chrome/Edge). No iPhone
não há vibração (o Safari não deixa); o som funciona.

## Instalar como app e usar offline

- No Chrome/Edge, com o site aberto, aparece um ícone de **instalar** na barra
  de endereço (ou menu ⋮ → *Instalar neurOn*). Fica com ícone próprio e
  abre numa janela só dele.
- Depois de abrir o site **uma vez com internet**, ele passa a abrir mesmo
  sem internet. As alterações feitas offline ficam guardadas no navegador e
  vão para a nuvem quando a internet voltar.
- O login precisa de internet na **primeira** vez em cada computador.

### Quando mudares o código
O `sw.js` guarda uma cópia dos ficheiros. Para os visitantes receberem a
versão nova sem problemas:
1. Aumenta o número em `const VERSAO = 'estudinho-v1';` (ex.: `v2`).
2. Se criares um ficheiro `.js`/`.css` novo, acrescenta-o à lista `ARQUIVOS`.

> Dica para testar: no Chrome, **F12 → Application → Service workers** mostra
> se está ativo; **Network → Offline** simula estar sem internet.

---

## Contas e sincronização (Supabase)

O neurOn usa o mesmo projeto Supabase do site de aulas particulares
(o plano grátis só permite 2 projetos). Não há conflito: usa só a tabela
`estudinho_estados` e guarda a sessão numa chave própria do navegador.

Configuração (uma vez só):

1. **SQL Editor → New query**, cola o conteúdo de
   [`supabase/schema.sql`](supabase/schema.sql) e carrega em **Run**.
2. **Authentication → URL Configuration**: NÃO mudes o *Site URL* (é do
   outro site). Só adiciona em *Redirect URLs*:
   - `https://juliaramalhoB.github.io/tdah-helpsite/`
   - `http://localhost:8000/`
3. Contas novas: por **convite** (ver abaixo). Também dá para criar à mão
   em **Authentication → Users → Add user** (com *Auto Confirm User*).
   A criação pública de contas do Supabase continua **desligada** de
   propósito, para ninguém de fora criar contas no projeto das aulas.

### Contas por convite
Cada pessoa tem um link de convite em **Perfil → Convidar amigos**
(`.../tdah-helpsite/?convite=ABCD2345`). Quem abre o link cria a conta com
esse código. Cada código serve para 20 contas.

Quem cria a conta é uma função que corre no servidor do Supabase
(`supabase/functions/estudinho-cadastro`), porque precisa da chave secreta,
que nunca pode ir para o site. Configurar uma vez:

1. **SQL Editor → New query**: cola [`supabase/convites.sql`](supabase/convites.sql) → **Run**.
2. Publicar a função, de UMA destas formas:
   - **Pelo painel:** *Edge Functions → Deploy a new function → Via Editor*,
     nome `estudinho-cadastro`, cola o conteúdo de
     `supabase/functions/estudinho-cadastro/index.ts` → **Deploy**.
   - **Pelo terminal** (nesta pasta): `supabase login` e depois
     `supabase functions deploy estudinho-cadastro --project-ref thnpicjrzqiivnifmhjp`
3. Testar: Perfil → Convidar amigos → *Copiar link* → abre o link numa
   janela anónima e cria uma conta de teste.

Mudar o limite de um convite (SQL Editor):
`update estudinho_convites set max_usos = 50 where codigo = 'ABCD2345';`
Desligar um convite: `... set ativo = false ...`.

### Amigos ("estudando agora")
Quem entra pelo teu convite fica teu amigo automaticamente. Quem já tem
conta pede amizade com o teu código (aba **Amigos → Adicionar amigo**) e
tu aceitas. Os amigos veem: nome, mascote, se estás estudando agora (e a
matéria) e os minutos dos blocos de estudo **concluídos** hoje. Dá para
esconder isso em Perfil → *Mostrar aos amigos quando estou estudando*.

Configurar uma vez: **SQL Editor → New query**, cola
[`supabase/amigos.sql`](supabase/amigos.sql) → **Run** (depois do `convites.sql`).

Como funciona por dentro: com o site aberto, cada pessoa atualiza a sua
linha em `estudinho_status` ~1x por minuto; sem notícias há 3 minutos =
offline. As tabelas não podem ser lidas pelo site: a lista vem da função
`estudinho_meus_amigos()`, que só devolve amigos aceites.

### Português / English
O site tem duas línguas. Escolhe-se na tela de entrar (em baixo) ou em
Perfil → Preferências → *Idioma · Language*. A escolha fica guardada
neste navegador; quem tem o navegador em inglês já abre em inglês.

Como funciona: o site é escrito em português e o `js/i18n.js` traduz o
que aparece no ecrã usando o dicionário `js/i18n-en.js`. **Ao criar um
texto novo no site, acrescenta a tradução em `js/i18n-en.js`** (frase
exata em `EXATO`, ou um padrão em `PADROES` se tiver números). Posts e
respostas nunca são traduzidos (`translate="no"`).

O cronograma em CSV aceita também inglês: cabeçalho
`day,start,end,type,subject,goal`, dias `mon…sun` e tipos `study`/`break`.

### Modo sem social
Perfil → Preferências → **Modo sem social**: some com as abas Amigos e
Mural e com o "amigos estudando agora", e os amigos deixam de ver quando
você estuda. Dá para desligar a qualquer momento.

### Mural
Publicar é sempre livre (até 10 posts por 24 h). **Ver** o mural só abre
2 vezes por dia, 10 minutos de cada vez:
1. depois de concluir **metade** dos blocos de estudo do dia (num dia sem
   blocos, fica livre desde cedo);
2. a partir da hora do **"como foi o dia?"** (Perfil → Preferências).

As aberturas usadas ficam guardadas na conta (valem em todos os
computadores). O limite é um "empurrão" para o foco, feito no site; não
é uma regra de segurança do servidor.

Cada post leva a **cara** do mascote de quem escreve (olhos + boca à
escolha) e, se ligado, o resumo do dia — incluindo a produtividade que a
pessoa marcou em "como foi o dia?" (quadro de Humor). Os amigos **reagem**
com o próprio mascote (olhos + boca) e podem responder em texto; 1 reação
por pessoa em cada post (dá para trocar ou tirar).

Para **testar** o mural sem gastar as aberturas do dia: no computador,
abre `http://localhost:8000/?mural-livre` (só funciona em localhost; fica
ligado até fechares a aba).

Configurar uma vez (SQL Editor → New query → Run, por esta ordem, depois
do `amigos.sql`): [`supabase/publicacoes.sql`](supabase/publicacoes.sql) e
[`supabase/reacoes.sql`](supabase/reacoes.sql).

### Esqueci a senha
A tela de entrar tem **Esqueci a senha**: manda um email com um link para
escolher uma senha nova. **Atenção:** o email grátis do Supabase só envia
para os emails da equipa do projeto (e pouquíssimos por hora). Para chegar
a qualquer pessoa, liga um serviço de email (ex.: Resend, plano grátis) em
**Authentication → Emails → SMTP Settings**. Enquanto isso não estiver
feito, troca senhas à mão: Authentication → Users → menu ⋮ do utilizador.

A chave *anon* em `js/config.js` é pública por natureza; quem protege os
dados são as regras RLS do `schema.sql`. **Nunca** uses a `service_role`.

Se `js/config.js` ficar vazio, o site funciona em **modo local**: sem
login, dados só neste navegador.

### Backup
Perfil → **Seus dados** → *Baixar backup* gera um `.json` com tudo.
*Restaurar backup* substitui todos os dados por esse ficheiro (pede
confirmação) e envia-os para a nuvem.

---

## Formato do cronograma (CSV)

```
dia,inicio,fim,tipo,materia,objetivo
seg,14:00,14:50,estudo,Matemática,Resolver 10 questões de funções
seg,14:50,15:00,pausa,,Beber água e alongar
```

- `dia`: `seg, ter, qua, qui, sex, sab, dom` (toda semana) ou `AAAA-MM-DD`
  (só nesse dia; substitui os blocos da semana para essa data).
- `tipo`: `estudo` ou `pausa`. Pausa sem objetivo recebe uma sugestão leve.
- Funciona com `,` ou `;` (o Excel em português usa `;`).
- Reimportar troca o horário mas mantém os blocos já marcados (só "solta"
  a marca dos blocos que mudaram).

---

## Recompensas (sem culpa)

- **Estrelas:** 1 por bloco concluído.
- **Sequência gentil:** dias seguidos com qualquer atividade. Cada semana
  tem 1 dia de descanso grátis; hoje ainda vazio não quebra nada.
- **Stickers:** 15 para desbloquear (blocos, dias com pixel, sequência,
  questões, objetivos cumpridos). São calculados a partir dos dados, não guardados à parte.

---

## Organização do código

| Ficheiro | O que faz |
|---|---|
| `index.html` | Página única; carrega CSS e `js/main.js` |
| `sw.js`, `manifest.webmanifest` | PWA: offline e instalação |
| `js/main.js` | Arranque, login → perfil → site, navegação por `#`, preferências |
| `js/storage.js` | Dados de cada pessoa no `localStorage` |
| `js/sync.js` | Copia os dados para o Supabase |
| `js/supabase.js`, `js/config.js` | Ligação ao Supabase |
| `js/auth.js` | Tela de entrar, criar conta e senha nova |
| `js/invites.js` | Convites: criar conta com código, "Convidar amigos" |
| `js/social.js` | Amigos: publicar o meu estado, ler amigos, pedidos |
| `js/friends-screen.js` | Tela Amigos |
| `js/feed.js` | Mural: regras das 2 aberturas, publicar, ler, apagar |
| `js/mural-screen.js` | Tela Mural |
| `js/profile.js` | Perfil: nome, tema, mascote, matérias |
| `js/schedule.js`, `js/csv.js` | Importar, validar e exportar o cronograma |
| `js/timer.js` | Cálculo do relógio e "tique-taque" global |
| `js/today.js` | Tela Hoje |
| `js/floating.js` | Relógio flutuante (Picture-in-Picture) |
| `js/editor.js` | Tela Cronograma |
| `js/counter.js` | Dados do contador de questões e resumos |
| `js/questions.js` | Tela Questões |
| `js/chart.js` | Gráfico de barras da semana (SVG, sem bibliotecas) |
| `js/mood.js` | Dados do humor, carinhas e cartão "como foi o dia?" |
| `js/pixels.js` | Tela Humor (mood pixels: mês e ano) |
| `js/goals.js` | Dados dos objetivos do dia |
| `js/goals-screen.js` | Tela Objetivos |
| `js/guide.js` | Guia "Como o neurOn funciona" (o que cada aba faz e porquê) |
| `js/rewards.js` | Estrelas, sequência, stickers |
| `js/collection.js` | Tela Coleção |
| `js/messages.js` | Frases motivacionais e sugestões de pausa |
| `js/backup.js` | Baixar e restaurar backup |
| `js/alerts.js` | Som e vibração nas pausas |
| `js/corner-stickers.js` | Stickers decorativos no topo de cada tela (livro, lápis, caneca, despertador, lâmpada) e onde fica cada um |
| `js/i18n.js`, `js/i18n-en.js` | Idiomas: tradutor automático e dicionário de inglês |
| `js/app-icon.js` | Ícone do site (neurónio) na cor do tema escolhido |
| `js/mascot.js` | Mascotes em SVG (silhueta + olhos + boca) |
| `js/face-picker.js` | Escolher olhos + boca (post e reações) |
| `js/ui.js`, `js/time.js` | Ajudantes (toast, ícones, confete, datas) |
| `css/*.css` | `tokens` (cores/temas), `layout`, `components`, `dark` (modo noturno), `mobile` (celular) e um por tela |
| `supabase/schema.sql` | Tabela e regras de segurança |
| `supabase/convites.sql` | Tabelas e funções dos convites |
| `supabase/amigos.sql` | Amizades, perfil público e "estudando agora" |
| `supabase/publicacoes.sql` | Publicações do Mural |
| `supabase/reacoes.sql` | Cara do post, produtividade e reações |
| `supabase/functions/estudinho-cadastro/` | Função do servidor que cria contas com convite |
