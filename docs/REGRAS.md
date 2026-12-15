# Regras do plano

Como o app calcula cada número. O código está em [js/logic.js](../js/logic.js).

## Metas iniciais
Calculadas no primeiro acesso (`suggestGoals` em `core.js`):

- **Calorias:** taxa metabólica basal (Mifflin-St Jeor) × 1,55 (atividade moderada) + 400 kcal de superávit, arredondado para 50.
  - Homens: `10·peso + 6,25·altura − 5·idade + 5`. Mulheres: `... − 161`.
- **Proteína:** 2 g por kg.
- **Água:** ~35 ml por kg (mínimo 2 L); no dia de treino, +500 ml.

É uma estimativa para **ganho de massa**. Para outro objetivo, ajuste os valores à mão.

## Dia cumprido (streak)
Um dia conta quando as três condições valem:
1. A atividade do dia foi feita (descanso e a corrida opcional de sexta contam como feitas).
2. Água ≥ 80% da meta.
3. Pelo menos 4 refeições marcadas.

O streak é a sequência de dias cumpridos até hoje (se hoje ainda não fechou, conta a partir de ontem).

## Dia concluído (confete)
Atividade feita, água na meta, todas as refeições não opcionais marcadas e creatina tomada.

## Progressão de carga
Se na última sessão do exercício **todas as séries** chegaram ao **topo da faixa** de repetições, o app mostra "↑ Suba a carga" e sugere **+2 kg**. Exercícios por tempo não têm sugestão.

## Nota da semana (0 a 100)

| Item | Peso | Como mede |
|---|---|---|
| Academia | 35% | treinos feitos ÷ 3 |
| Corrida | 20% | corridas do plano ÷ 2 |
| Dieta | 25% | média de refeições por dia ÷ nº de refeições |
| Água | 10% | dias com água ≥ 80% ÷ dias passados |
| Sono e creatina | 10% | dias marcados ÷ (2 × dias passados) |

Rótulos: **Lendária** ≥ 90 · **Forte** ≥ 75 · **Ok** ≥ 55 · **Fraca** < 55.

## XP e níveis

| Ação | XP |
|---|---|
| Série concluída | 2 |
| Treino concluído | 50 |
| Corrida registrada | 40 |
| Refeição marcada | 10 |
| Meta de água do dia | 15 |
| Semana fechada com nota ≥ 75 | 150 |
| Desafio da semana | 100 |

Níveis: Recruta (0) · Aprendiz (300) · Guerreiro (900) · Veterano (2.000) · Elite (4.000) · Lenda (7.500). Depois de Lenda, um novo nível a cada 4.000 XP.

O XP é guardado por evento: desfazer ou excluir a ação remove o XP dela.

## Recordes (PR)
- **Carga:** maior carga (ou maior tempo, nos exercícios por tempo) já feita no exercício. Só conta como PR a partir da segunda marca.
- **Corrida:** melhor pace por tipo (Z2, Intervalado...), apenas com distância informada.

## Regra dos 10%
Compara o volume de corrida da semana com o da anterior (km, ou minutos se não houver km). Acima de +10%, mostra o aviso.

## Desafio da semana
Sorteado de uma lista de 10, de forma estável: o mesmo desafio durante toda a semana, para todos. Vale +100 XP ao concluir.

## Fechamento da semana
Aparece uma vez, no domingo a partir das 19h ou ao abrir numa semana nova. Fechar grava a nota no histórico. A frase de feedback aponta o item mais fraco da semana.

## Medalhas
24 medalhas, definidas em `logic.BADGES`. Cada uma tem uma condição simples (ex.: 10 treinos, 50 km, 14 dias seguidos de shake, +3 kg).
