# Arquitetura

App web estático (PWA), sem build e sem dependências. JavaScript puro, carregado por `<script>` na ordem abaixo, todos compartilhando o escopo global.

```
index.html  ──► css/app.css
            ──► js/core.js      utilidades, datas, dados do plano, store
            ──► js/logic.js     regras: plano, métricas, XP, medalhas
            ──► js/ui.js        ícones, mascote, toasts, timers, gráficos
            ──► js/services.js  lembretes (notify) e nuvem (sync)
            ──► js/moves.js     animações dos exercícios
            ──► js/views.js     telas (views), ações (actions), formulários
            ──► js/main.js      rotas, render, eventos, inicialização
sw.js           service worker (cache offline)
manifest.json   instalação como app
```

## Módulos

| Objeto | Arquivo | Responsabilidade |
|---|---|---|
| `D` | core | Datas locais. Chave do dia `AAAA-MM-DD` a partir do fuso do aparelho (nunca `toISOString`, que converte para UTC e erra à noite) |
| `store` | core | Estado em memória + `localStorage`; `update(fn)` muda, salva, recalcula e re-renderiza; `export`/`validate`/`replace` |
| `plan` | logic | O que fazer em cada dia; semana do plano; treino A/B da vez |
| `logic` | logic | Água, refeições, streak, nota da semana, PRs, XP, desafio, medalhas |
| `ui` | ui | Toast, bottom-sheet, confirmação, beep, vibração, wake lock, confete, mascote reagindo |
| `timer` / `itimer` | ui | Timer de descanso e timer do intervalado |
| `charts` | ui | Gráficos de linha e barras em SVG gerado à mão |
| `notify` | services | Notificações locais |
| `sync` | services | Backup no Gist do GitHub |
| `moves` | moves | SVG animado (SMIL) dos exercícios |
| `views` | views | Funções que devolvem HTML de cada tela |
| `actions` | views | Handlers dos cliques (`data-act`) |
| `forms` / `binders` | views | Envio de formulários e ligação de inputs ao estado |
| `app` | main | Roteamento, `render()`, ciclo de vida |

## Fluxo de dados

```
clique em [data-act] ──► actions.x() ──► store.update(fn)
                                            ├─ fn(state)            muda o estado
                                            ├─ store.save()         localStorage + agenda sync
                                            ├─ logic.afterChange()  XP, medalhas, nível
                                            └─ app.render()         redesenha só a aba ativa
```

- **Renderização:** `views.<tela>()` devolve uma string HTML que vai para `#view.innerHTML`. Só a aba ativa é desenhada.
- **Eventos:** um único listener no `document` por tipo (`click`, `input`, `change`, `submit`). Os elementos declaram `data-act` (ação), `data-bind` (campo ligado ao estado sem re-render, para não perder o foco) e `data-form`.
- **Rotas:** hash (`#hoje`, `#treino`, `#treino/historico`, `#treino/editar`, `#corrida`, `#dieta`, `#dieta/editar`, `#semana`, `#progresso`, `#conquistas`, `#config`).
- **XP:** guardado como mapa `chave → valor` (`set:<sessão>:<ex>:<i>`, `meal:<dia>:<id>`...). Desfazer apaga a chave, então o total nunca fica incoerente.

## Offline e atualização
`sw.js` faz **cache-first** do app shell. Chamadas a outras origens (API do GitHub) sempre vão para a rede. O `CACHE_VERSION` identifica a versão: quando muda, o navegador instala o novo worker em segundo plano e o app mostra **"Nova versão disponível"**; ao tocar, o worker novo assume e a página recarrega.

## Estilo
Tema escuro por padrão, claro opcional (`html.light`). Visual "cartoon": contorno grosso (`--ink`), sombra dura sem desfoque, fonte Fredoka local. `prefers-reduced-motion` desliga animações e confete; as animações dos exercícios ficam paradas na pose inicial.

## Decisões
- **Sem framework e sem build:** o app tem ~170 KB, abre rápido e qualquer pessoa consegue editar com um editor de texto.
- **Globais em vez de módulos ES:** permite abrir o `index.html` direto do disco (`file://`), onde módulos ES são bloqueados.
- **Gist em vez de banco:** gratuito, sem servidor para manter e sem conta extra. O limite é um estado único por pessoa, sem mesclagem fina.
- **SVG em vez de GIF:** ~15 KB para 22 exercícios, nítido em qualquer tela e no mesmo estilo do app.
