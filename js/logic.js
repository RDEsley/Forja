'use strict';
/* ============================================================
   FORJA — regras do plano, métricas, XP, medalhas, recordes
   ============================================================ */

const S = () => store.state;

// ---------- plano: o que fazer em cada dia ----------
const plan = {
  // tipo do dia pelo dia da semana (0 = domingo)
  dayType(k = D.today()) {
    const w = D.dow(k);
    return [
      { kind: 'rest', label: 'Descanso', icon: '😴' },
      { kind: 'z2', label: 'Corrida leve Z2', icon: '🏃' },
      { kind: 'gym', label: 'Academia', icon: '🏋️' },
      { kind: 'interval', label: 'Corrida intervalada', icon: '⚡' },
      { kind: 'gym', label: 'Academia', icon: '🏋️' },
      { kind: 'z2', label: 'Corrida leve Z2', icon: '🏃', optional: true },
      { kind: 'gym', label: 'Academia', icon: '🏋️' },
    ][w];
  },
  isTrainDay(k) { return plan.dayType(k).kind !== 'rest'; },

  // semana do plano (1..12, depois continua na fase 4)
  weekNo(k = D.today()) { return Math.max(1, Math.floor(D.diff(k, S().profile.startDate) / 7) + 1); },
  phase(k = D.today()) { const w = Math.min(plan.weekNo(k), 12); return RUN_PHASES.find((p) => w >= p.from && w <= p.to) || RUN_PHASES[3]; },

  // corrida prevista para o dia
  runFor(k = D.today()) {
    const t = plan.dayType(k), p = plan.phase(k), w = D.dow(k);
    if (t.kind === 'z2') {
      const min = w === 1 ? p.mon : p.fri;
      return { type: 'Z2', title: `${min} min em Z2`, sub: w === 5 ? 'Opcional — pule se a semana pesou ou o peso caiu.' : 'Ritmo de conversa. Se não consegue falar, desacelere.', min, optional: !!t.optional };
    }
    if (t.kind === 'interval') {
      const i = p.int;
      return { type: 'Intervalado', title: `${i.n} × (${i.hard / 60} min forte / ${i.easy / 60} min trote)`, sub: `Com ${S().profile.warmup || 5} min de aquecimento e desaquecimento. Forte ≈ 8/10, não é sprint.`, int: i };
    }
    if (t.kind === 'gym') return { type: 'Pós-academia', title: `Trote leve ${p.post}`, sub: 'Opcional, em Z2, depois do treino.', optional: true };
    return null;
  },

  // treino A/B da vez (alterna por sessão concluída), com troca manual no dia
  nextAB(k = D.today()) {
    const done = S().sessions.find((s) => s.date === k);
    if (done) return done.type;
    const ov = store.get(k).ab;
    if (ov) return ov;
    const last = [...S().sessions].sort((a, b) => b.endedAt - a.endedAt)[0];
    return last ? (last.type === 'A' ? 'B' : 'A') : 'A';
  },
};

// ---------- métricas ----------
const logic = {
  sessionsOn(k) { return S().sessions.filter((s) => s.date === k); },
  runsOn(k) { return S().runs.filter((r) => r.date === k); },

  waterGoal(k = D.today()) { const p = S().profile; return plan.isTrainDay(k) ? p.waterTrain : p.water; },
  water(k = D.today()) { return sum(store.get(k).water); },
  mealsDone(k = D.today()) { const d = store.get(k); return S().meals.filter((m) => d.meals[m.id]).length; },
  requiredMeals() { return S().meals.filter((m) => !m.optional); },
  kcal(k = D.today()) { const d = store.get(k); return sum(S().meals.filter((m) => d.meals[m.id]), (m) => m.kcal) + sum(d.extra || [], (e) => e.kcal); },
  prot(k = D.today()) { const d = store.get(k); return sum(S().meals.filter((m) => d.meals[m.id]), (m) => m.prot) + sum(d.extra || [], (e) => e.prot); },

  // atividade prevista do dia foi feita?
  activityDone(k) {
    const t = plan.dayType(k);
    if (t.kind === 'gym') return logic.sessionsOn(k).length > 0;
    if (t.kind === 'z2' || t.kind === 'interval') return logic.runsOn(k).length > 0;
    return true;
  },
  // dia "cumprido" (streak): atividade ok (descanso e sexta opcional contam) + água ≥ 80% + ≥ 4 refeições
  dayOk(k) {
    const t = plan.dayType(k);
    const act = t.kind === 'rest' || t.optional || logic.activityDone(k);
    return act && logic.water(k) >= 0.8 * logic.waterGoal(k) && logic.mealsDone(k) >= 4;
  },
  // dia 100% concluído (confete)
  dayComplete(k = D.today()) {
    const t = plan.dayType(k), d = store.get(k);
    const act = t.kind === 'rest' || t.optional || logic.activityDone(k);
    return act && logic.water(k) >= logic.waterGoal(k) && logic.requiredMeals().every((m) => d.meals[m.id]) && d.creatine;
  },

  streak() {
    let k = D.today(), n = 0;
    if (!logic.dayOk(k)) k = D.add(k, -1);
    const start = S().profile.startDate;
    while (D.diff(k, start) >= 0 && logic.dayOk(k)) { n++; k = D.add(k, -1); }
    return n;
  },
  shakeStreak() {
    let k = D.today(), n = 0;
    if (!store.get(k).meals.shake) k = D.add(k, -1);
    while (store.get(k).meals.shake) { n++; k = D.add(k, -1); }
    return n;
  },
  runStreakSeq(fn, maxBack = 400) { // maior sequência de dias seguidos satisfazendo fn
    let best = 0, cur = 0, k = S().profile.startDate; const t = D.today();
    for (let i = 0; i <= maxBack && D.diff(t, k) >= 0; i++, k = D.add(k, 1)) { if (fn(k)) { cur++; best = Math.max(best, cur); } else cur = 0; }
    return best;
  },

  // ---------- semana ----------
  weekStats(ws = D.weekStart()) {
    const days = D.weekDays(ws), t = D.today();
    const elapsed = days.filter((k) => D.diff(t, k) >= 0);
    const n = Math.max(1, elapsed.length);
    const sessions = S().sessions.filter((s) => days.includes(s.date));
    const runs = S().runs.filter((r) => days.includes(r.date));
    const planRuns = runs.filter((r) => r.type !== 'Pós-academia');
    const runDays = new Set(planRuns.map((r) => r.date));
    const gym = Math.min(3, new Set(sessions.map((s) => s.date)).size || sessions.length);
    const runCount = runDays.size;
    const meals = sum(elapsed, (k) => logic.mealsDone(k));
    const mealsAvg = meals / n;
    const waterDays = elapsed.filter((k) => logic.water(k) >= 0.8 * logic.waterGoal(k)).length;
    const creatineDays = elapsed.filter((k) => store.get(k).creatine).length;
    const sleepDays = elapsed.filter((k) => store.get(k).sleep).length;
    const km = sum(runs, (r) => r.km);
    const runMin = sum(runs, (r) => r.sec) / 60;
    const volume = sum(sessions, (s) => s.volume);
    const prs = logic.prs().filter((p) => days.includes(p.date));

    const score = Math.round(
      35 * Math.min(1, gym / 3) +
      20 * Math.min(1, runCount / 2) +
      25 * Math.min(1, mealsAvg / S().meals.length) +
      10 * (waterDays / n) +
      10 * ((creatineDays + sleepDays) / (2 * n))
    );

    const ws_ = S().weights.filter((w) => days.includes(w.date)).sort((a, b) => a.date.localeCompare(b.date));
    const before = S().weights.filter((w) => w.date < ws).sort((a, b) => b.date.localeCompare(a.date))[0];
    const lastW = ws_[ws_.length - 1];
    const weightDelta = lastW && before ? lastW.kg - before.kg : null;

    let bestDay = null, bestPts = -1;
    for (const k of elapsed) {
      const pts = logic.mealsDone(k) + (logic.water(k) >= logic.waterGoal(k) ? 2 : 0) + (logic.activityDone(k) && plan.isTrainDay(k) ? 3 : 0) + (store.get(k).creatine ? 1 : 0);
      if (pts > bestPts) { bestPts = pts; bestDay = k; }
    }
    return { ws, days, elapsed, sessions, runs, gym, runCount, mealsAvg, waterDays, creatineDays, sleepDays, km, runMin, volume, prs, score, weightDelta, bestDay, weighed: ws_.length > 0 };
  },
  scoreLabel(s) { return s >= 90 ? 'Lendária' : s >= 75 ? 'Forte' : s >= 55 ? 'Ok' : 'Fraca'; },
  weekFeedback(st) {
    const parts = [
      { k: 'gym', v: st.gym / 3, msg: `Academia foi o ponto fraco: ${st.gym} de 3 treinos. Prioridade da próxima semana: não faltar nenhum.` },
      { k: 'run', v: st.runCount / 2, msg: `Corrida ficou devendo: ${st.runCount} de 2 obrigatórias. Prioridade: segunda e quarta garantidas.` },
      { k: 'diet', v: st.mealsAvg / S().meals.length, msg: `Dieta foi o ponto fraco: ${fmt(st.mealsAvg, 1)} de ${S().meals.length} refeições por dia. Prioridade da próxima semana: shake todo dia.` },
      { k: 'water', v: st.waterDays / Math.max(1, st.elapsed.length), msg: `Água ficou baixa: só ${st.waterDays} dias na meta. Deixe uma garrafa sempre à vista.` },
      { k: 'rec', v: (st.creatineDays + st.sleepDays) / (2 * Math.max(1, st.elapsed.length)), msg: `Recuperação fraca: creatina em ${st.creatineDays} dias, sono 7h+ em ${st.sleepDays}. Deixe a creatina do lado da escova de dentes.` },
    ].sort((a, b) => a.v - b.v);
    if (parts[0].v >= 0.95) return 'Semana redonda. Mantém exatamente isso e sobe uma carga.';
    return parts[0].msg;
  },

  // ---------- recordes pessoais ----------
  _prCache: null,
  prs() {
    if (this._prCache) return this._prCache;
    const out = [], best = {};
    const sess = [...S().sessions].sort((a, b) => a.endedAt - b.endedAt);
    for (const s of sess) {
      for (const e of s.exercises) {
        const top = Math.max(0, ...e.sets.filter((x) => x.done).map((x) => (e.unit === 'sec' ? num(x.reps) : num(x.kg))));
        if (!top) continue;
        if (best[e.exId] !== undefined && top > best[e.exId]) out.push({ kind: 'lift', exId: e.exId, name: e.name, value: top, unit: e.unit === 'sec' ? 's' : 'kg', date: s.date, sessionId: s.id, prev: best[e.exId] });
        best[e.exId] = Math.max(best[e.exId] ?? 0, top);
      }
    }
    const pbest = {};
    for (const r of [...S().runs].sort((a, b) => a.ts - b.ts)) {
      if (!r.km || !r.sec) continue;
      const pace = r.sec / r.km;
      if (pbest[r.type] !== undefined && pace < pbest[r.type]) out.push({ kind: 'run', name: `Pace ${r.type}`, value: pace, unit: 'pace', date: r.date, runId: r.id, prev: pbest[r.type] });
      pbest[r.type] = Math.min(pbest[r.type] ?? Infinity, pace);
    }
    this._prCache = out;
    return out;
  },
  // melhores marcas atuais
  bests() {
    const lifts = {}, runs = {};
    for (const s of S().sessions) for (const e of s.exercises) {
      const top = Math.max(0, ...e.sets.filter((x) => x.done).map((x) => (e.unit === 'sec' ? num(x.reps) : num(x.kg))));
      if (top && (!lifts[e.exId] || top > lifts[e.exId].value)) lifts[e.exId] = { name: e.name, value: top, unit: e.unit === 'sec' ? 's' : 'kg', date: s.date };
    }
    for (const r of S().runs) if (r.km && r.sec) { const p = r.sec / r.km; if (!runs[r.type] || p < runs[r.type].value) runs[r.type] = { value: p, date: r.date, km: r.km }; }
    return { lifts, runs };
  },

  // última sessão que tem o exercício
  lastFor(exId, beforeTs = Infinity) {
    const s = [...S().sessions].filter((x) => x.endedAt < beforeTs).sort((a, b) => b.endedAt - a.endedAt).find((x) => x.exercises.some((e) => e.exId === exId && e.sets.some((z) => z.done)));
    if (!s) return null;
    return { session: s, ex: s.exercises.find((e) => e.exId === exId) };
  },
  // sugestão de progressão: todas as séries no topo da faixa
  suggestUp(exDef) {
    const l = logic.lastFor(exDef.id);
    if (!l || exDef.unit === 'sec') return null;
    const sets = l.ex.sets.filter((x) => x.done);
    if (sets.length < exDef.sets) return null;
    if (sets.every((x) => num(x.reps) >= exDef.max)) {
      const kg = Math.max(...sets.map((x) => num(x.kg)));
      return { from: kg, to: kg + 2 };
    }
    return null;
  },

  // ---------- XP e nível ----------
  LEVELS: [
    { name: 'Recruta', xp: 0 }, { name: 'Aprendiz', xp: 300 }, { name: 'Guerreiro', xp: 900 },
    { name: 'Veterano', xp: 2000 }, { name: 'Elite', xp: 4000 }, { name: 'Lenda', xp: 7500 },
  ],
  xpTotal() { return sum(Object.values(S().xp)); },
  level(xp = logic.xpTotal()) {
    const L = logic.LEVELS;
    let i = 0; while (i + 1 < L.length && xp >= L[i + 1].xp) i++;
    const cur = L[i], next = L[i + 1];
    // depois de Lenda, níveis "Lenda II, III..." a cada 4000 XP
    if (!next) { const extra = Math.floor((xp - cur.xp) / 4000); const base = cur.xp + extra * 4000; return { idx: i + extra, name: extra ? `Lenda ${['', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][extra] || extra + 1}` : cur.name, xp, from: base, to: base + 4000, pct: (xp - base) / 4000 }; }
    return { idx: i, name: cur.name, xp, from: cur.xp, to: next.xp, nextName: next.name, pct: (xp - cur.xp) / (next.xp - cur.xp) };
  },
  award(key, amt) { S().xp[key] = amt; },
  revoke(key) { delete S().xp[key]; },
  revokePrefix(p) { for (const k of Object.keys(S().xp)) if (k.startsWith(p)) delete S().xp[k]; },

  // ---------- desafio da semana ----------
  CHALLENGES: [
    { id: 'water3', name: 'Beba 3 L em 3 dias', target: 3, unit: 'dias', calc: (st) => st.elapsed.filter((k) => logic.water(k) >= 3000).length },
    { id: 'meals6x2', name: 'Coma todas as refeições 2 dias seguidos', target: 2, unit: 'dias seguidos', calc: (st) => { let b = 0, c = 0; for (const k of st.elapsed) { if (logic.mealsDone(k) >= S().meals.length) { c++; b = Math.max(b, c); } else c = 0; } return b; } },
    { id: 'interval', name: 'Complete o intervalado sem pular série', target: 1, unit: 'treino', calc: (st) => st.runs.filter((r) => r.type === 'Intervalado' && r.fullInterval).length },
    { id: 'plank', name: 'Faça a prancha 10 s a mais que seu recorde', target: 1, unit: 'vez', calc: (st) => {
      const prev = Math.max(0, ...S().sessions.filter((s) => s.date < st.ws).flatMap((s) => s.exercises.filter((e) => e.exId === 'a9').flatMap((e) => e.sets.filter((x) => x.done).map((x) => num(x.reps)))));
      const now = Math.max(0, ...st.sessions.flatMap((s) => s.exercises.filter((e) => e.exId === 'a9').flatMap((e) => e.sets.filter((x) => x.done).map((x) => num(x.reps)))));
      return prev && now >= prev + 10 ? 1 : 0; } },
    { id: 'shake5', name: 'Shake em 5 dias', target: 5, unit: 'dias', calc: (st) => st.elapsed.filter((k) => store.get(k).meals.shake).length },
    { id: 'creat7', name: 'Creatina 7 de 7', target: 7, unit: 'dias', calc: (st) => st.creatineDays },
    { id: 'km10', name: 'Some 10 km na semana', target: 10, unit: 'km', calc: (st) => Math.floor(st.km * 10) / 10 },
    { id: 'gym3', name: 'Os 3 treinos de academia', target: 3, unit: 'treinos', calc: (st) => st.gym },
    { id: 'sleep5', name: 'Durma 7h+ em 5 noites', target: 5, unit: 'noites', calc: (st) => st.sleepDays },
    { id: 'kcal4', name: 'Bata a meta de calorias em 4 dias', target: 4, unit: 'dias', calc: (st) => st.elapsed.filter((k) => logic.kcal(k) >= S().profile.kcal).length },
  ],
  challenge(ws = D.weekStart()) {
    const c = logic.CHALLENGES[hashStr('forja' + ws) % logic.CHALLENGES.length];
    const st = logic.weekStats(ws);
    const v = c.calc(st);
    return { ...c, value: Math.min(v, c.target), done: v >= c.target };
  },

  // ---------- medalhas ----------
  BADGES: [
    { id: 'first_gym', name: 'Primeiro Treino', icon: 'dumbbell', hint: 'Finalize seu primeiro treino.', check: (c) => c.nGym >= 1 },
    { id: 'gym10', name: '10 Treinos', icon: 'dumbbell', hint: 'Finalize 10 treinos.', check: (c) => c.nGym >= 10 },
    { id: 'gym50', name: '50 Treinos', icon: 'crown', hint: 'Finalize 50 treinos.', check: (c) => c.nGym >= 50 },
    { id: 'first_run', name: 'Primeira Corrida', icon: 'shoe', hint: 'Registre uma corrida.', check: (c) => c.nRun >= 1 },
    { id: 'km5', name: '5 km acumulados', icon: 'road', hint: 'Some 5 km de corrida.', check: (c) => c.km >= 5 },
    { id: 'km50', name: '50 km', icon: 'road', hint: 'Some 50 km de corrida.', check: (c) => c.km >= 50 },
    { id: 'km100', name: '100 km', icon: 'medal', hint: 'Some 100 km de corrida.', check: (c) => c.km >= 100 },
    { id: 'interval', name: 'Intervalado Completo', icon: 'bolt', hint: 'Termine um intervalado inteiro pelo timer.', check: (c) => c.fullInterval },
    { id: 'perfect', name: 'Semana Perfeita', icon: 'star', hint: 'Feche uma semana com nota 100.', check: (c) => c.perfect },
    { id: 'four75', name: 'Mês de Ferro', icon: 'shield', hint: '4 semanas seguidas com nota ≥ 75.', check: (c) => c.consec75 >= 4 },
    { id: 'hydrated', name: 'Hidratado', icon: 'drop', hint: '7 dias seguidos batendo a meta de água.', check: (c) => c.waterSeq >= 7 },
    { id: 'shake14', name: 'Shake Sagrado', icon: 'cup', hint: '14 dias seguidos tomando o shake.', check: (c) => c.shakeSeq >= 14 },
    { id: 'kg1', name: '+1 kg', icon: 'scale', hint: 'Ganhe 1 kg desde o início.', check: (c) => c.gain >= 1 },
    { id: 'kg3', name: '+3 kg', icon: 'scale', hint: 'Ganhe 3 kg desde o início.', check: (c) => c.gain >= 3 },
    { id: 'kg5', name: '+5 kg', icon: 'trophy', hint: 'Ganhe 5 kg desde o início.', check: (c) => c.gain >= 5 },
    { id: 'pr1', name: 'Recorde Pessoal', icon: 'up', hint: 'Suba a carga de um exercício pela 1ª vez.', check: (c) => c.liftPRs >= 1 },
    { id: 'pr10', name: '10 Recordes', icon: 'fire', hint: 'Bata 10 recordes de carga.', check: (c) => c.liftPRs >= 10 },
    { id: 'early', name: 'Madrugador', icon: 'sun', hint: 'Comece um treino antes das 08:00.', check: (c) => c.early },
    { id: 'honest', name: 'Fechamento Honesto', icon: 'pen', hint: 'Preencha 4 reflexões semanais.', check: (c) => c.reflections >= 4 },
    { id: 'rain', name: 'Sem Desculpas', icon: 'rain', hint: 'Treine num dia de chuva e marque “treinei mesmo assim”.', check: (c) => c.rain },
    { id: 'streak7', name: 'Semana em Chamas', icon: 'fire', hint: '7 dias cumpridos seguidos.', check: (c) => c.streakBest >= 7 },
    { id: 'creat30', name: 'Creatina em Dia', icon: 'pill', hint: '30 dias de creatina (no total).', check: (c) => c.creatine >= 30 },
    { id: 'warrior', name: 'Guerreiro', icon: 'sword', hint: 'Chegue ao nível Guerreiro.', check: (c) => c.levelIdx >= 2 },
    { id: 'ton', name: 'Forjador', icon: 'anvil', hint: 'Levante 50 toneladas de volume total.', check: (c) => c.volume >= 50000 },
  ],

  badgeCtx() {
    const s = S();
    const weekKeys = Object.keys(s.weeks).sort();
    let consec = 0, best75 = 0, prevWs = null;
    for (const w of weekKeys) {
      const sc = s.weeks[w].score;
      if (sc == null) continue;
      if (sc >= 75) consec = prevWs && consec > 0 && D.diff(w, prevWs) === 7 ? consec + 1 : 1; else consec = 0;
      prevWs = w; best75 = Math.max(best75, consec);
    }
    const startW = s.profile.startWeight;
    const lastW = [...s.weights].sort((a, b) => b.date.localeCompare(a.date))[0];
    return {
      nGym: s.sessions.length,
      nRun: s.runs.length,
      km: sum(s.runs, (r) => r.km),
      fullInterval: s.runs.some((r) => r.fullInterval),
      perfect: Object.values(s.weeks).some((w) => w.score >= 100),
      consec75: best75,
      waterSeq: logic.runStreakSeq((k) => logic.water(k) >= logic.waterGoal(k)),
      shakeSeq: logic.runStreakSeq((k) => !!store.get(k).meals.shake),
      gain: lastW ? lastW.kg - startW : 0,
      liftPRs: logic.prs().filter((p) => p.kind === 'lift').length,
      early: s.sessions.some((x) => new Date(x.startedAt).getHours() < 8),
      reflections: Object.values(s.weeks).filter((w) => w.reflection && (w.reflection.good || w.reflection.stuck || w.reflection.change)).length,
      rain: s.sessions.some((x) => x.rain) || Object.values(s.days).some((d) => d.rain),
      streakBest: logic.runStreakSeq((k) => logic.dayOk(k)),
      creatine: Object.values(s.days).filter((d) => d.creatine).length,
      levelIdx: logic.level().idx,
      volume: sum(s.sessions, (x) => x.volume),
    };
  },

  // roda depois de toda alteração: XP automático, medalhas e nível
  _lastLevel: null,
  afterChange() {
    logic._prCache = null;
    const s = S(), t = D.today();
    // XP de água do dia (meta batida)
    if (logic.water(t) >= logic.waterGoal(t)) logic.award(`water:${t}`, 15); else logic.revoke(`water:${t}`);
    // desafio da semana
    const ch = logic.challenge();
    if (ch.done) logic.award(`chal:${D.weekStart()}`, 100); else logic.revoke(`chal:${D.weekStart()}`);

    const ctx = logic.badgeCtx();
    const fresh = [];
    for (const b of logic.BADGES) if (!s.badges[b.id] && b.check(ctx)) { s.badges[b.id] = Date.now(); fresh.push(b); }
    const lv = logic.level();
    const up = logic._lastLevel !== null && lv.idx > logic._lastLevel;
    logic._lastLevel = lv.idx;
    if (fresh.length || up) {
      store.save();
      setTimeout(() => {
        fresh.forEach((b, i) => setTimeout(() => { ui.badgePop(b); notify.push(`🏅 Medalha: ${b.name}`, b.hint); }, i * 1800));
        if (up) setTimeout(() => { ui.levelUp(lv); notify.push(`⬆ Nível ${lv.name}!`, 'Você subiu de nível na Forja.'); }, fresh.length * 1800);
      }, 300);
    }
  },
};
