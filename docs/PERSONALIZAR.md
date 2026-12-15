# Personalizar

O plano padrão vem do autor, mas quase tudo é editável sem mexer no código.

## Pelo app

| O quê | Onde |
|---|---|
| Nome, idade, altura, peso inicial | Configurações → Perfil e metas |
| Calorias, proteína, água (dia comum e dia de treino) | Configurações → Perfil e metas. **Recalcular metas** usa o peso atual |
| Data de início do plano, minutos de aquecimento | Configurações → Perfil e metas |
| Exercícios dos treinos A e B | Treino → ícone de lápis (adicionar, remover, reordenar com ↑↓, mudar séries, repetições, descanso, "opcional", "por tempo", "cada lado") |
| Refeições do dia (nome, horário, descrição, kcal, proteína) | Dieta → ícone de lápis |
| Tema claro ou escuro | Configurações |

Os botões **Restaurar padrão** desfazem as edições de treino e cardápio sem apagar o histórico.

Exercícios criados por você não têm animação de "Como fazer"; neles aparece a dica de texto.

## Pelo código

### Trocar o plano padrão
Os dados iniciais ficam em [js/core.js](../js/core.js):

- `DEFAULT_WORKOUTS`: treinos A e B. Cada exercício é `ex(id, nome, séries, repsMin, repsMax, descansoSeg, opções)`. As opções são `unit: 'sec'` (por tempo), `optional`, `each` e `tip`.
- `DEFAULT_MEALS`: refeições padrão.
- `RUN_PHASES`: as fases do plano de corrida (semanas, minutos, intervalado).
- `QUOTES`, `TIPS_APETITE`, `RULES`, `REVIEW_ITEMS`: textos exibidos.

Mudar o plano padrão só afeta quem abrir o app pela primeira vez; quem já tem dados salvos mantém os seus.

### Mudar a semana-tipo
Em [js/logic.js](../js/logic.js), `plan.dayType()` lista os 7 dias (0 = domingo) com o tipo: `gym`, `z2`, `interval` ou `rest`.

### Adicionar animação a um exercício
Em [js/moves.js](../js/moves.js), crie uma entrada em `MOVES` com o **mesmo `id`** do exercício:

```js
a1: {
  machine: 'Banco reto + 2 halteres',     // aparelho
  muscles: 'Peito, ombro, tríceps',       // músculos
  hot: ['arm', 'fore', 'torso'],          // segmentos em laranja
  props: P.benchFlat,                     // cenário (banco, polia...)
  A: { h: [149, 90], s: [131, 93], ... }, // pose inicial: pontos [x, y]
  B: { e: [131, 70], w: [131, 46] },      // só o que muda na pose final
  tools: [['db', 'w']],                   // equipamento que segue o ponto
}
```

Pontos: `h` cabeça, `s` ombro, `p` quadril, `k` joelho, `a` tornozelo, `e` cotovelo, `w` punho (`sl`/`sr`, `e2`, `w2`, `k2`, `a2` na vista frontal). O quadro tem 200×150 e o chão fica em y=140.

### Cores e visual
As cores são variáveis CSS no começo de [css/app.css](../css/app.css) (`--fire`, `--green`, `--blue`...). O tema claro redefine as mesmas variáveis em `html.light`.

### Depois de mudar
Aumente `CACHE_VERSION` em `sw.js` (e `APP_VERSION` em `js/main.js`).
