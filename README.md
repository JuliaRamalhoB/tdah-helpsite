# Estudinho 🐱

Um site fofo de estudo pensado para TDAH: um bloco de cada vez, relógio até
à próxima pausa, contador de questões, diário de humor em pixels e
recompensas sem culpa.

Feito em **HTML, CSS e JavaScript puro** (ES modules), sem framework e sem
build step. Funciona no GitHub Pages, pode ser instalado como app (PWA) e
abre sem internet.

🔗 **Site publicado:** https://juliaramalhoB.github.io/tdah-helpsite/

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

No botão com o nome (canto inferior esquerdo): perfil, cores, mascote
(gatinho, panda, cogumelo, nuvem, robô ou dino), **modo noturno**,
som/animações, hora do "fechar o dia", **backup** e sair da conta.

### Relógio flutuante
Na tela Hoje, **Relógio flutuante** abre uma janelinha que fica por cima de
todas as abas e programas (como um widget), com o tempo até a pausa.
Se esticares a janelinha para baixo, aparecem também os botões
**+1 acertei / +1 errei** (pequenina, só mostra o relógio).
- Funciona no **Chrome e Edge** (versão 116+). Noutros navegadores o botão não aparece.
- Fecha se fechares a aba do Estudinho (podes deixá-la noutra aba, só não a fechas).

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

## Instalar como app e usar offline

- No Chrome/Edge, com o site aberto, aparece um ícone de **instalar** na barra
  de endereço (ou menu ⋮ → *Instalar Estudinho*). Fica com ícone próprio e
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

O Estudinho usa o mesmo projeto Supabase do site de aulas particulares
(o plano grátis só permite 2 projetos). Não há conflito: usa só a tabela
`estudinho_estados` e guarda a sessão numa chave própria do navegador.

Configuração (uma vez só):

1. **SQL Editor → New query**, cola o conteúdo de
   [`supabase/schema.sql`](supabase/schema.sql) e carrega em **Run**.
2. **Authentication → URL Configuration**: NÃO mudes o *Site URL* (é do
   outro site). Só adiciona em *Redirect URLs*:
   - `https://juliaramalhoB.github.io/tdah-helpsite/`
   - `http://localhost:8000/`
3. As contas são criadas à mão em **Authentication → Users → Add user**
   (com *Auto Confirm User*). A criação de contas pelo site está desligada
   de propósito, para ninguém de fora criar contas no projeto das aulas.
   Para trocar uma senha esquecida: no mesmo ecrã, menu ⋮ do utilizador.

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
| `js/auth.js` | Tela de entrar |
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
| `js/rewards.js` | Estrelas, sequência, stickers |
| `js/collection.js` | Tela Coleção |
| `js/messages.js` | Frases motivacionais e sugestões de pausa |
| `js/backup.js` | Baixar e restaurar backup |
| `js/alerts.js` | Som e vibração nas pausas |
| `js/mascot.js` | Mascotes em SVG |
| `js/ui.js`, `js/time.js` | Ajudantes (toast, ícones, confete, datas) |
| `css/*.css` | `tokens` (cores/temas), `layout`, `components`, `dark` (modo noturno) e um por tela |
| `supabase/schema.sql` | Tabela e regras de segurança |
