# Formato dos dados

Tudo fica numa única chave do `localStorage`: **`forja:state`** (JSON). A configuração da nuvem fica em **`forja:sync`** (token e id do Gist) e **não** entra no backup exportado.

## Versionamento
O campo `schemaVersion` (hoje **1**) identifica o formato. Ao carregar, `migrate()` em `core.js` aplica as migrações de `MIGRATIONS`, de versão em versão, e preenche campos novos com os valores padrão sem apagar nada. Backups de versão **maior** que a do app são recusados.

Para mudar o formato: aumente `SCHEMA_VERSION`, adicione `MIGRATIONS[N]` que converte N → N+1 e documente aqui.

## Estrutura

```jsonc
{
  "schemaVersion": 1,
  "profile": {
    "name": "", "sex": "M", "age": 25, "height": 175, "startWeight": 70,
    "kcal": 3000, "protein": 100, "water": 2500, "waterTrain": 3000,
    "startDate": "2026-12-15", "theme": "dark", "onboarded": true,
    "warmup": 5, "reminders": true
  },
  "workouts": { "A": { "name": "...", "exercises": [ /* Exercicio */ ] }, "B": { } },
  "meals":    [ { "id": "cafe", "time": "07:00", "name": "...", "desc": "...", "kcal": 750, "prot": 35, "optional": false } ],
  "sessions": [ /* Sessao */ ],
  "active":   null,            // treino em andamento (mesmo formato, com séries editáveis)
  "runs":     [ /* Corrida */ ],
  "days":     { "2026-12-15": { /* Dia */ } },
  "weights":  [ { "date": "2026-12-15", "kg": 70.2 } ],
  "measures": [ { "id": "...", "date": "...", "waist": 80, "chest": 95, "arm": 32 } ],
  "weeks":    { "2026-12-14": { /* Semana */ } },   // chave = segunda-feira
  "reviews":  { "0": [true, false, false, true, false] },
  "xp":       { "set:<sessao>:<exId>:<i>": 2, "meal:<dia>:<id>": 10 },
  "badges":   { "first_gym": 1765800000000 },       // id → timestamp
  "notified": { },             // lembretes já enviados (limpo após 3 dias)
  "meta":     { "createdAt": 0, "updatedAt": 0 }    // updatedAt controla a nuvem
}
```

### Exercicio
```jsonc
{ "id": "a1", "name": "Supino reto com halteres", "sets": 4, "min": 8, "max": 10,
  "rest": 90, "unit": "reps",   // "reps" ou "sec"
  "optional": false, "each": false, "tip": "..." }
```
O `id` liga o exercício ao histórico e à animação em `moves.js`. Exercícios novos recebem um id gerado.

### Sessao (treino concluído)
```jsonc
{ "id": "...", "date": "2026-12-15", "type": "A",
  "startedAt": 0, "endedAt": 0, "duration": 2700,   // segundos
  "volume": 5400,                                   // Σ kg × reps (kg)
  "exercises": [ { "exId": "a1", "name": "...", "unit": "reps",
                   "sets": [ { "kg": 14, "reps": 10, "done": true } ] } ],
  "note": "", "rain": false }
```

### Corrida
```jsonc
{ "id": "...", "ts": 0, "date": "2026-12-15", "type": "Z2",  // Z2 | Intervalado | Pós-academia | Livre
  "km": 4.2, "sec": 1710, "rpe": 6, "feel": 4,               // esforço 1–10, sensação 1–5
  "pain": false, "painWhere": "", "note": "", "fullInterval": false }
```

### Dia (`days["AAAA-MM-DD"]`)
```jsonc
{ "water": [500, 300],          // cada copo, em ml
  "meals": { "cafe": 1765800000000 },   // id → hora em que foi marcada
  "extra": [ { "id": "...", "text": "açaí", "kcal": 400, "prot": 10 } ],
  "creatine": true, "sleep": false,
  "ab": "B",                    // troca manual do treino do dia
  "rain": false, "celebrated": true }
```

### Semana (`weeks["AAAA-MM-DD da segunda"]`)
```jsonc
{ "goals": [ { "id": "...", "text": "subir carga no supino", "done": false } ],
  "score": 82, "closedAt": 0, "shownAt": 0,
  "reflection": { "good": "", "stuck": "", "change": "" } }
```

## Backup exportado
`forja-backup-AAAA-MM-DD.json`:
```json
{ "app": "forja", "exportedAt": "2026-12-15T12:00:00.000Z", "state": { } }
```
Aceita também o estado puro (sem o envelope). Na importação, `store.validate()` confere os campos obrigatórios e a versão antes de substituir.

## Limites
O `localStorage` costuma permitir ~5 MB. Um ano de uso fica bem abaixo de 1 MB. Se o navegador recusar gravar, o app avisa e sugere exportar um backup.
