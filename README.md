# Estudinho 🐱

Um site fofo de estudo, pensado para TDAH: um bloco de cada vez, relógio
até à próxima pausa e nada de culpa. Feito em HTML, CSS e JavaScript puro
(ES modules), sem framework e sem build step.

## Rodar no computador (Windows)

Abre o terminal **dentro desta pasta** e corre:

```
python -m http.server 8000
```

Depois abre http://localhost:8000 no navegador.

> Porque não abrir o `index.html` com dois cliques? Os ES modules (`import`)
> não funcionam em `file://`; precisam de um servidor, mesmo que local.

## Contas e sincronização (Supabase)

O Estudinho usa o mesmo projeto Supabase do site de aulas particulares
(o plano grátis só permite 2 projetos). Não há conflito: usa só a tabela
`estudinho_estados` e guarda a sessão numa chave própria do navegador.

Configuração (uma vez só):

1. No projeto: **SQL Editor → New query**, cola o conteúdo de
   [`supabase/schema.sql`](supabase/schema.sql) e carrega em **Run**.
2. Em **Authentication → URL Configuration**, NÃO mudes o *Site URL* (é do
   outro site). Só adiciona em *Redirect URLs*:
   - `https://juliaramalhoB.github.io/tdah-helpsite/`
   - `http://localhost:8000/`
3. Em **Authentication → Sign In / Providers**, confirma que
   *Allow new users to sign up* está ligado.

Se [`js/config.js`](js/config.js) ficar vazio, o site funciona em **modo
local**: sem login, dados só neste navegador.

A chave *anon* é pública por natureza e pode ir para o GitHub; quem protege
os dados são as regras RLS do `schema.sql`. **Nunca** uses a `service_role`.

## Formato do cronograma (CSV)

```
dia,inicio,fim,tipo,materia,objetivo
seg,14:00,14:50,estudo,Matemática,Resolver 10 questões de funções
seg,14:50,15:00,pausa,,Beber água e alongar
```

- `dia`: `seg, ter, qua, qui, sex, sab, dom` (toda semana) ou `AAAA-MM-DD`
  (só nesse dia; substitui os blocos da semana para essa data).
- `tipo`: `estudo` ou `pausa`.
- Funciona com `,` ou `;` (o Excel em português usa `;`).

## Organização do código

| Ficheiro | O que faz |
|---|---|
| `js/main.js` | Arranque, login → perfil → site, navegação por `#` |
| `js/storage.js` | Dados de cada pessoa no `localStorage` |
| `js/sync.js` | Copia os dados para o Supabase |
| `js/supabase.js`, `js/config.js` | Ligação ao Supabase |
| `js/auth.js` | Tela de entrar / criar conta |
| `js/profile.js` | Perfil: nome, tema, mascote, matérias |
| `js/schedule.js`, `js/csv.js` | Importar, validar e exportar o cronograma |
| `js/timer.js` | Cálculo do relógio e "tique-taque" global |
| `js/today.js` | Tela Hoje |
| `js/editor.js` | Tela Cronograma |
| `js/counter.js` | Dados do contador de questões e resumos |
| `js/questions.js` | Tela Questões |
| `js/chart.js` | Gráfico de barras da semana (SVG, sem bibliotecas) |
| `js/mood.js` | Dados do humor, carinhas e cartão "como foi o dia?" |
| `js/pixels.js` | Tela Humor (mood pixels: mês e ano) |
| `js/alerts.js` | Som e vibração nas pausas |
| `js/mascot.js` | Mascotes em SVG |
| `js/ui.js`, `js/time.js` | Ajudantes |
