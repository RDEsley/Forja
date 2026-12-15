'use strict';
/* ============================================================
   FORJA — telas (views) e ações (actions)
   ============================================================ */

// estado efêmero da interface (não é salvo)
const U = { ab: null, editAB: 'A', calMonth: null, loadEx: null, histQ: '', gymIdx: null, runType: 'Z2', rpe: 6, feel: 4, pain: false };

const seg = (items, active, act, extra = '') => `<div class="seg" role="tablist">${items.map(([v, l]) => `<button role="tab" aria-selected="${v === active}" class="${v === active ? 'on' : ''}" data-act="${act}" data-v="${v}" ${extra}>${l}</button>`).join('')}</div>`;
const evoNav = (cur) => `<nav class="seg seg-evo" aria-label="Evolução">${[['semana', 'Semana'], ['progresso', 'Progresso'], ['conquistas', 'Conquistas']].map(([v, l]) => `<a href="#${v}" class="${v === cur ? 'on' : ''}" ${v === cur ? 'aria-current="page"' : ''}>${l}</a>`).join('')}</nav>`;
const card = (inner, cls = '') => `<section class="card ${cls}">${inner}</section>`;
const titleRow = (t, right = '') => `<div class="card-h"><h2>${t}</h2>${right}</div>`;
const backBar = (href, title) => `<div class="backbar"><a href="${href}" class="iconbtn" aria-label="Voltar">${icon('back')}</a><h1>${title}</h1></div>`;
const feelEmoji = ['😫', '😕', '😐', '🙂', '🤩'];
const paceStr = (secPerKm) => (secPerKm && Number.isFinite(secPerKm) ? `${D.dur(secPerKm)}/km` : '—');

function exTarget(e) {
  const r = e.min === e.max ? e.min : `${e.min}–${e.max}`;
  return `${e.sets}×${r}${e.unit === 'sec' ? 's' : ''}${e.each ? ' cada' : ''}`;
}
function lastStr(e) {
  const l = logic.lastFor(e.id);
  if (!l) return '';
  const sets = l.ex.sets.filter((x) => x.done);
  if (e.unit === 'sec') return `Última: ${sets.map((x) => `${num(x.reps)}s`).join(', ')}`;
  const kgs = [...new Set(sets.map((x) => num(x.kg)))];
  return `Última: ${kgs.length === 1 ? `${fmt(kgs[0], 1)} kg × ` : ''}${sets.map((x) => (kgs.length === 1 ? num(x.reps) : `${fmt(num(x.kg), 1)}×${num(x.reps)}`)).join(', ')}`;
}

const views = {
  // =========================================================
  // HOJE
  // =========================================================
  hoje() {
    const s = S(), t = D.today(), type = plan.dayType(t), d = store.get(t);
    const complete = logic.dayComplete(t);
    const hr = new Date().getHours();
    const greet = hr < 5 ? 'Boa madrugada' : hr < 12 ? 'Bom dia' : hr < 18 ? 'Boa tarde' : 'Boa noite';
    const ab = plan.nextAB(t);
    const sessToday = logic.sessionsOn(t);
    const runsToday = logic.runsOn(t);
    const mood = complete ? 'fire' : type.kind === 'rest' ? 'sleep' : 'happy';
    const quote = QUOTES[hashStr(t) % QUOTES.length];
    let label = type.label + (type.kind === 'gym' ? ` — Treino ${ab}` : '');
    const lv = logic.level();
    let out = '';

    out += card(`<div class="hero">
        <div class="hero-m">${mascot(mood, 78)}</div>
        <div class="hero-t"><p class="muted small">${greet}${s.profile.name ? `, ${esc(s.profile.name)}` : ''}</p><h1>${D.long(t)}</h1>
        <span class="chip chip-${type.kind}">${type.icon} ${label}</span></div>
      </div>
      <a href="#conquistas" class="lvl" aria-label="Nível ${esc(lv.name)}"><span class="lvl-n">Nv. ${lv.idx + 1} · ${esc(lv.name)}</span>${bar(lv.pct, 'var(--yellow)', 'Progresso de nível')}<span class="lvl-x">${fmt(lv.xp)} / ${fmt(lv.to)} XP</span></a>
      <p class="quote">“${esc(quote)}”</p>`, 'hero-card');

    if (complete) out += card(`<div class="row gap center-v"><div class="big-check">${icon('check')}</div><div><h2>Dia concluído ✓</h2><p class="muted small">Tudo feito hoje. Agora é comer, beber água e dormir.</p></div></div>`, 'done-card');

    // treino
    if (s.active) {
      out += card(`${titleRow('🏋️ Treino em andamento')}<p>Treino ${s.active.type} · <span data-elapsed="${s.active.startedAt}">—</span></p><a class="btn fire wide mt" href="#treino">Voltar ao treino</a>`, 'accent-card');
    } else if (sessToday.length) {
      const se = sessToday[0];
      out += card(`${titleRow('🏋️ Treino de hoje', '<span class="tag ok">Concluído ✓</span>')}<p><b>Treino ${se.type}</b> · ${fmt(se.volume)} kg de volume · ${D.durLong(se.duration)}</p>`, 'done-soft');
    } else if (type.kind === 'gym') {
      const w = s.workouts[ab];
      const nReq = w.exercises.filter((e) => !e.optional).length;
      out += card(`${titleRow(`🏋️ Treino ${ab}`, `<button class="link" data-act="swapAB">trocar p/ ${ab === 'A' ? 'B' : 'A'}</button>`)}
        <p class="muted">${esc(w.name)}</p><p class="small">${nReq} exercícios + ${w.exercises.length - nReq} opcionais · ~${Math.round(nReq * 6.5)} min</p>
        <button class="btn fire wide big mt" data-act="startWorkout" data-ab="${ab}">${icon('play')} Começar treino</button>`, 'accent-card');
    }

    // corrida
    const run = plan.runFor(t);
    if (run && type.kind !== 'gym') {
      const did = runsToday.length > 0;
      out += card(`${titleRow(`🏃 Corrida de hoje`, did ? '<span class="tag ok">Feita ✓</span>' : run.optional ? '<span class="tag">Opcional</span>' : '')}
        <p class="muted small">Semana ${Math.min(plan.weekNo(t), 12)} de 12</p><h3>${run.title}</h3><p class="small muted">${run.sub}</p>
        <div class="row gap mt">${run.int && !did ? `<button class="btn fire grow" data-act="openInterval">${icon('play')} Timer</button>` : ''}<button class="btn ${did ? 'ghost' : run.int ? 'ghost' : 'fire'} grow" data-act="runForm" data-type="${run.type}">${did ? 'Registrar outra' : 'Registrar corrida'}</button></div>`, did ? 'done-soft' : '');
    } else if (run && type.kind === 'gym') {
      out += card(`<div class="row between center-v"><div><b>🏃 Trote pós-academia</b><p class="small muted">${run.title} · opcional</p></div><button class="btn ghost sm" data-act="runForm" data-type="Pós-academia">${runsToday.length ? 'Feito ✓' : 'Registrar'}</button></div>`, 'slim');
    }

    out += views.waterCard(t);
    out += views.dietCard(t);

    // streak + desafio
    const st = logic.streak(), ch = logic.challenge();
    out += `<div class="grid2">
      ${card(`<div class="stat"><span class="stat-ico flame ${st ? 'lit' : ''}">🔥</span><b class="stat-v">${st}</b><span class="stat-l">dias seguidos</span></div>`, 'mini')}
      ${card(`<div class="stat"><span class="stat-ico">🎯</span><b class="stat-v small-v">${ch.value}/${ch.target}</b><span class="stat-l">${esc(ch.name)}</span>${bar(ch.value / ch.target, ch.done ? 'var(--green)' : 'var(--purple)')}</div>`, 'mini')}
    </div>`;

    if (type.kind === 'rest' && !sessToday.length && !runsToday.length) out += card(`<p class="small">😴 <b>Domingo é descanso de verdade.</b> Caminhada leve no máximo. Bom dia para se pesar em jejum.</p><button class="btn ghost wide mt" data-act="weightForm">Registrar peso</button>`, 'slim');

    return out;
  },

  waterCard(t) {
    const goal = logic.waterGoal(t), cur = logic.water(t), d = store.get(t);
    const pct = cur / goal;
    return card(`${titleRow('💧 Água', `<span class="small muted">${plan.isTrainDay(t) ? 'dia de treino' : 'dia de descanso'}</span>`)}
      <div class="water">
        ${ring(pct, 116, 13, pct >= 1 ? 'var(--green)' : 'var(--blue)', `<b>${fmt(cur / 1000, 2)}</b><span>de ${fmt(goal / 1000, 1)} L</span>`)}
        <div class="water-btns">
          ${[200, 300, 500].map((ml) => `<button class="btn water-b" data-act="water" data-ml="${ml}" aria-label="Adicionar ${ml} ml">${icon('drop')} +${ml}</button>`).join('')}
          <button class="btn ghost sm" data-act="waterUndo" ${d.water.length ? '' : 'disabled'} aria-label="Desfazer último copo">${icon('undo')} desfazer</button>
        </div>
      </div>`, pct >= 1 ? 'done-soft' : '');
  },

  dietCard(t) {
    const s = S(), d = store.get(t), done = logic.mealsDone(t), n = s.meals.length;
    const kc = logic.kcal(t), pr = logic.prot(t);
    const now = new Date(), nowM = now.getHours() * 60 + now.getMinutes();
    const next = s.meals.filter((m) => !d.meals[m.id]).sort((a, b) => a.time.localeCompare(b.time)).find((m) => D.minOfDay(m.time) >= nowM - 30);
    return card(`${titleRow('🍽️ Dieta', `<a href="#dieta" class="link">abrir</a>`)}
      <div class="row between small"><span>Refeições <b>${done}/${n}</b></span><span>${fmt(kc)} / ${fmt(s.profile.kcal)} kcal</span></div>
      ${bar(done / n, 'var(--fire)', 'Refeições')}
      <div class="row between small mt-s"><span>Proteína</span><span><b>${fmt(pr)}</b> / ${s.profile.protein} g</span></div>
      ${bar(pr / s.profile.protein, 'var(--pink)', 'Proteína')}
      ${next ? `<div class="next-meal"><span class="nm-time">${next.time}</span><div class="grow"><b>${esc(next.name)}</b><span class="small muted" data-countdown="${next.time}"></span></div>${chk(false, 'meal', `data-id="${next.id}"`, `Marcar ${next.name}`)}</div>` : ''}
      <div class="row between center-v mt"><span>💊 Creatina 3–5 g</span>${chk(d.creatine, 'creatine', '', 'Creatina tomada')}</div>`);
  },

  // =========================================================
  // TREINO
  // =========================================================
  treino(sub) {
    if (sub === 'historico') return views.history();
    if (sub === 'editar') return views.editWorkouts();
    const s = S();
    if (s.active) return s.active.gym ? views.gymMode() : views.session();
    const ab = U.ab || plan.nextAB();
    const w = s.workouts[ab];
    const t = D.today();
    const doneToday = logic.sessionsOn(t);
    const req = w.exercises.filter((e) => !e.optional), opt = w.exercises.filter((e) => e.optional);
    const exCard = (e, i) => {
      const sug = logic.suggestUp(e), ls = lastStr(e);
      return `<div class="ex-prev ${e.optional ? 'opt' : ''}" style="--i:${i}">${moves.has(e.id) ? `<button class="mv-thumb" data-act="howTo" data-id="${e.id}" aria-label="Como fazer ${esc(e.name)}">${moves.svg(e.id, 60)}</button>` : `<div class="ex-num">${i + 1}</div>`}<div class="grow"><b>${esc(e.name)}</b>
        <div class="small muted">${exTarget(e)} · descanso ${e.rest}s</div>
        ${ls ? `<div class="small last">${esc(ls)}</div>` : ''}${sug ? `<span class="tag up">↑ Suba a carga: tente ${fmt(sug.to, 1)} kg</span>` : ''}</div></div>`;
    };
    return `
      <div class="page-h"><h1>Treino</h1><div class="row gap-s">
        <a class="iconbtn" href="#treino/historico" aria-label="Histórico">${icon('list')}</a>
        <a class="iconbtn" href="#treino/editar" aria-label="Editar treinos">${icon('edit')}</a>
        <button class="iconbtn" data-act="plateCalc" aria-label="Calculadora de anilhas">${icon('calc')}</button></div></div>
      ${seg([['A', 'Treino A'], ['B', 'Treino B']], ab, 'pickAB')}
      ${doneToday.length ? card(`<div class="row between center-v"><div><b>Hoje: Treino ${doneToday[0].type} concluído ✓</b><p class="small muted">${fmt(doneToday[0].volume)} kg · ${D.durLong(doneToday[0].duration)}</p></div><button class="btn ghost sm" data-act="sessionDetail" data-id="${doneToday[0].id}">ver</button></div>`, 'done-soft slim') : ''}
      ${card(`<h2>${esc(w.name)}</h2><p class="small muted">${req.length} exercícios · ${opt.length} opcionais · ~${Math.round(req.length * 6.5)} min</p>
        <button class="btn fire wide big mt" data-act="startWorkout" data-ab="${ab}">${icon('play')} Começar treino ${ab}</button>
        <button class="btn ghost wide mt-s" data-act="startWorkout" data-ab="${ab}" data-gym="1">${icon('eye')} Começar no modo academia</button>`, 'accent-card')}
      ${card(`${titleRow('Exercícios')}<div class="ex-list">${req.map(exCard).join('')}</div>
        ${opt.length ? `<details class="opt-box"><summary>Opcionais (${opt.length}) — pernas, bíceps e tríceps</summary><div class="ex-list">${opt.map((e, i) => exCard(e, req.length + i)).join('')}</div></details>` : ''}`)}
      ${card(`<p class="small"><b>Progressão:</b> as 2 últimas reps devem ser difíceis. Fechou o topo da faixa em todas as séries? Suba a carga na próxima.</p>`, 'slim tip-card')}
    `;
  },

  session() {
    const s = S(), a = s.active, w = s.workouts[a.type];
    const defs = w.exercises.filter((e) => a.ex[e.id]);
    const isDone = (e) => a.ex[e.id].length && a.ex[e.id].every((x) => x.done);
    const shown = defs.filter((e) => !e.optional || a.open[e.id]);
    const order = [...shown.filter((e) => !isDone(e)), ...shown.filter(isDone)];
    const closedOpt = defs.filter((e) => e.optional && !a.open[e.id]);
    const setsDone = sum(Object.values(a.ex), (arr) => arr.filter((x) => x.done).length);
    const setsTotal = sum(shown, (e) => a.ex[e.id].length);
    const vol = sum(Object.entries(a.ex), ([id, arr]) => { const e = defs.find((x) => x.id === id); return e && e.unit !== 'sec' ? sum(arr.filter((x) => x.done), (x) => num(x.kg) * num(x.reps)) : 0; });

    const exCard = (e) => {
      const sets = a.ex[e.id], done = isDone(e), sug = logic.suggestUp(e), ls = lastStr(e);
      const timed = e.unit === 'sec';
      return `<section class="card ex ${done ? 'is-done' : ''}" id="ex-${e.id}">
        <div class="ex-h"><div class="grow"><h3>${esc(e.name)} ${e.optional ? '<span class="tag">Opcional</span>' : ''}</h3>
          <p class="small muted">${exTarget(e)} · descanso ${e.rest}s</p>${ls ? `<p class="small last">${esc(ls)}</p>` : ''}
          ${sug ? `<button class="tag up" data-act="applySug" data-ex="${e.id}" data-kg="${sug.to}">↑ Suba a carga: ${fmt(sug.to, 1)} kg (tocar p/ aplicar)</button>` : ''}</div>
          ${done ? `<span class="done-badge">${icon('check')}</span>` : ''}</div>
        ${moves.has(e.id) ? `<button class="btn ghost sm mt-s" data-act="howTo" data-id="${e.id}">${icon('play')} Como fazer</button>` : e.tip ? `<details class="tip"><summary>Dica de execução</summary><p>${esc(e.tip)}</p></details>` : ''}
        <div class="sets">
          <div class="set set-h ${timed ? 'timed' : ''}"><span>#</span>${timed ? '' : '<span>kg</span>'}<span>${timed ? 'segundos' : 'reps'}</span><span></span></div>
          ${sets.map((x, i) => `<div class="set ${timed ? 'timed' : ''} ${x.done ? 'done' : ''}">
            <span class="set-n">${i + 1}</span>
            ${timed ? '' : `<input class="inp" type="text" inputmode="decimal" aria-label="Carga série ${i + 1}" data-bind="set" data-ex="${e.id}" data-i="${i}" data-f="kg" value="${esc(x.kg)}" placeholder="kg">`}
            <input class="inp" type="text" inputmode="numeric" aria-label="${timed ? 'Segundos' : 'Repetições'} série ${i + 1}" data-bind="set" data-ex="${e.id}" data-i="${i}" data-f="reps" value="${esc(x.reps)}" placeholder="${e.min === e.max ? e.min : `${e.min}-${e.max}`}">
            ${chk(x.done, 'setDone', `data-ex="${e.id}" data-i="${i}"`, `Concluir série ${i + 1}`)}
          </div>`).join('')}
        </div>
        <div class="row gap-s mt-s"><button class="btn ghost sm" data-act="addSet" data-ex="${e.id}">${icon('plus')} série</button>${sets.length > 1 ? `<button class="btn ghost sm" data-act="rmSet" data-ex="${e.id}">${icon('minus')} série</button>` : ''}${e.optional ? `<button class="btn ghost sm" data-act="toggleOpt" data-ex="${e.id}">recolher</button>` : ''}</div>
      </section>`;
    };

    return `
      <div class="session-top card">
        <div class="row between center-v"><div><p class="small muted">Treino ${a.type} em andamento</p><h2 data-elapsed="${a.startedAt}">0:00</h2></div>
        <button class="btn ghost sm" data-act="gymMode">${icon('eye')} Modo academia</button></div>
        <div class="row between small mt-s"><span>${setsDone}/${setsTotal} séries</span><span>${fmt(vol)} kg</span></div>${bar(setsDone / Math.max(1, setsTotal), 'var(--green)', 'Séries feitas')}
      </div>
      ${order.map(exCard).join('')}
      ${closedOpt.length ? card(`${titleRow('Opcionais')}<p class="small muted">Toque para incluir no treino de hoje.</p><div class="opt-chips">${closedOpt.map((e) => `<button class="chip-btn" data-act="toggleOpt" data-ex="${e.id}">${icon('plus')} ${esc(e.name)}</button>`).join('')}</div>`, 'slim') : ''}
      ${card(`<label class="lbl" for="snote">Observação da sessão</label><textarea id="snote" class="inp" rows="2" data-bind="snote" placeholder="Como foi? Alguma dor, máquina ocupada...">${esc(a.note || '')}</textarea>
        <label class="row gap-s center-v mt-s check-line"><input type="checkbox" data-bind="srain" ${a.rain ? 'checked' : ''}> 🌧️ Choveu e treinei mesmo assim</label>
        <button class="btn fire wide big mt" data-act="finishWorkout">${icon('flag')} Finalizar treino</button>
        <button class="btn ghost wide mt-s danger-t" data-act="cancelWorkout">Cancelar treino</button>`)}
    `;
  },

  // modo academia: só o exercício atual, fontes grandes, tela acesa
  gymMode() {
    const s = S(), a = s.active, w = s.workouts[a.type];
    const defs = w.exercises.filter((e) => a.ex[e.id] && (!e.optional || a.open[e.id]));
    if (!defs.length) return views.session();
    let idx = U.gymIdx;
    if (idx == null || idx >= defs.length) { idx = defs.findIndex((e) => a.ex[e.id].some((x) => !x.done)); if (idx < 0) idx = defs.length - 1; U.gymIdx = idx; }
    const e = defs[idx], sets = a.ex[e.id];
    const si = sets.findIndex((x) => !x.done);
    const allDone = si < 0;
    const cur = allDone ? sets.length - 1 : si;
    const x = sets[cur], timed = e.unit === 'sec';
    const nextEx = defs[idx + 1];
    return `<div class="gym">
      <div class="row between center-v"><span class="small muted">Exercício ${idx + 1} de ${defs.length} · <span data-elapsed="${a.startedAt}"></span></span><button class="btn ghost sm" data-act="gymMode">Sair do modo</button></div>
      <h1 class="gym-name">${esc(e.name)}</h1>
      <p class="gym-target">${exTarget(e)} · ${e.rest}s</p>
      ${moves.has(e.id) ? `<div class="mv-box" data-act="howTo" data-id="${e.id}">${moves.svg(e.id, 220)}</div>` : ''}
      ${lastStr(e) ? `<p class="last">${esc(lastStr(e))}</p>` : ''}
      <div class="gym-dots">${sets.map((z, i) => `<i class="${z.done ? 'on' : i === cur ? 'cur' : ''}"></i>`).join('')}</div>
      ${allDone ? `<div class="card done-soft center"><h2>Exercício concluído ✓</h2></div>` : `
      <p class="gym-set">Série ${cur + 1} de ${sets.length}</p>
      <div class="gym-inputs">
        ${timed ? '' : `<label><span>kg</span><input class="inp huge" inputmode="decimal" data-bind="set" data-ex="${e.id}" data-i="${cur}" data-f="kg" value="${esc(x.kg)}" placeholder="kg"></label>`}
        <label><span>${timed ? 'seg' : 'reps'}</span><input class="inp huge" inputmode="numeric" data-bind="set" data-ex="${e.id}" data-i="${cur}" data-f="reps" value="${esc(x.reps)}" placeholder="${e.min}"></label>
      </div>
      <button class="btn fire huge-btn" data-act="setDone" data-ex="${e.id}" data-i="${cur}">${icon('check')} Série feita</button>`}
      <div class="row gap mt"><button class="btn ghost grow" data-act="gymNav" data-d="-1" ${idx ? '' : 'disabled'}>${icon('back')} Anterior</button>
      <button class="btn ${allDone ? 'fire' : 'ghost'} grow" data-act="${nextEx ? 'gymNav' : 'finishWorkout'}" data-d="1">${nextEx ? 'Próximo' : 'Finalizar'}</button></div>
      ${nextEx ? `<p class="small muted center mt">Próximo: ${esc(nextEx.name)}</p>` : ''}
    </div>`;
  },

  history() {
    const q = U.histQ.trim().toLowerCase();
    let list = [...S().sessions].sort((a, b) => b.endedAt - a.endedAt);
    if (q) list = list.filter((s) => s.date.includes(q) || D.short(s.date).includes(q) || D.full(s.date).includes(q) || s.exercises.some((e) => e.name.toLowerCase().includes(q)) || `treino ${s.type}`.toLowerCase().includes(q));
    return `${backBar('#treino', 'Histórico de treinos')}
      <div class="search">${icon('search')}<input class="inp" type="search" placeholder="Buscar exercício ou data (ex.: supino, 15/12)" data-bind="histQ" value="${esc(U.histQ)}" aria-label="Buscar no histórico"></div>
      <div id="histList">${views.historyList(list)}</div>`;
  },
  historyList(list) {
    if (!list.length) return empty(U.histQ ? 'Nada encontrado' : 'Nenhum treino ainda', U.histQ ? 'Tente outro termo.' : 'Seu primeiro treino aparece aqui.', U.histQ ? '' : '<a class="btn fire mt" href="#treino">Ir para o treino</a>');
    return list.map((s, i) => `<button class="card list-item" style="--i:${i}" data-act="sessionDetail" data-id="${s.id}">
      <span class="li-badge">${s.type}</span><div class="grow"><b>${D.long(s.date)}</b><p class="small muted">${s.exercises.length} exercícios · ${fmt(s.volume)} kg · ${D.durLong(s.duration)}${s.rain ? ' · 🌧️' : ''}</p></div>${icon('back', 'flip')}</button>`).join('');
  },

  editWorkouts() {
    const ab = U.editAB, w = S().workouts[ab];
    return `${backBar('#treino', 'Editar treinos')}
      ${seg([['A', 'Treino A'], ['B', 'Treino B']], ab, 'editAB')}
      ${card(`<label class="lbl">Nome do treino</label><input class="inp" data-bind="wname" value="${esc(w.name)}">`)}
      ${w.exercises.map((e, i) => card(`
        <div class="row between center-v"><b>#${i + 1}</b><div class="row gap-s">
          <button class="iconbtn sm" data-act="exMove" data-i="${i}" data-d="-1" aria-label="Subir" ${i ? '' : 'disabled'}>${icon('up')}</button>
          <button class="iconbtn sm" data-act="exMove" data-i="${i}" data-d="1" aria-label="Descer" ${i < w.exercises.length - 1 ? '' : 'disabled'}>${icon('down')}</button>
          <button class="iconbtn sm danger-t" data-act="exDel" data-i="${i}" aria-label="Remover">${icon('trash')}</button></div></div>
        <label class="lbl">Nome</label><input class="inp" data-bind="exf" data-i="${i}" data-f="name" value="${esc(e.name)}">
        <div class="grid4">
          <label><span class="lbl">Séries</span><input class="inp" inputmode="numeric" data-bind="exf" data-i="${i}" data-f="sets" value="${e.sets}"></label>
          <label><span class="lbl">Mín</span><input class="inp" inputmode="numeric" data-bind="exf" data-i="${i}" data-f="min" value="${e.min}"></label>
          <label><span class="lbl">Máx</span><input class="inp" inputmode="numeric" data-bind="exf" data-i="${i}" data-f="max" value="${e.max}"></label>
          <label><span class="lbl">Desc. (s)</span><input class="inp" inputmode="numeric" data-bind="exf" data-i="${i}" data-f="rest" value="${e.rest}"></label>
        </div>
        <div class="row gap wrap mt-s small">
          <label class="check-line"><input type="checkbox" data-bind="exf" data-i="${i}" data-f="optional" ${e.optional ? 'checked' : ''}> Opcional</label>
          <label class="check-line"><input type="checkbox" data-bind="exf" data-i="${i}" data-f="timed" ${e.unit === 'sec' ? 'checked' : ''}> Por tempo (s)</label>
          <label class="check-line"><input type="checkbox" data-bind="exf" data-i="${i}" data-f="each" ${e.each ? 'checked' : ''}> Cada lado</label>
        </div>
        <label class="lbl">Dica</label><input class="inp" data-bind="exf" data-i="${i}" data-f="tip" value="${esc(e.tip || '')}">`, 'slim')).join('')}
      <button class="btn fire wide" data-act="exAdd">${icon('plus')} Adicionar exercício</button>
      <button class="btn ghost wide mt-s" data-act="wReset">Restaurar treino ${ab} padrão</button>`;
  },

  // =========================================================
  // CORRIDA
  // =========================================================
  corrida() {
    const t = D.today(), wk = plan.weekNo(t), run = plan.runFor(t), ph = plan.phase(t);
    const s = S();
    // próxima corrida do plano se hoje não tiver
    let nextRun = null;
    if (!run || run.type === 'Pós-academia') for (let i = 1; i < 7; i++) { const k = D.add(t, i), r = plan.runFor(k); if (r && r.type !== 'Pós-academia') { nextRun = { k, r }; break; } }
    const ws = D.weekStart(t), pws = D.add(ws, -7);
    const tot = (w0) => { const days = D.weekDays(w0); const rs = s.runs.filter((r) => days.includes(r.date)); return { km: sum(rs, (r) => r.km), min: sum(rs, (r) => r.sec) / 60, n: rs.length }; };
    const cur = tot(ws), prev = tot(pws);
    const useKm = cur.km > 0 && prev.km > 0;
    const inc = useKm ? (cur.km - prev.km) / prev.km : prev.min > 0 ? (cur.min - prev.min) / prev.min : 0;
    const runs = [...s.runs].sort((a, b) => b.ts - a.ts);
    const runsToday = logic.runsOn(t);

    return `<div class="page-h"><h1>Corrida</h1><span class="chip">Semana ${Math.min(wk, 12)} de 12${wk > 12 ? ' ✓' : ''}</span></div>
      ${run && run.type !== 'Pós-academia' ? card(`${titleRow('Hoje', runsToday.length ? '<span class="tag ok">Feita ✓</span>' : run.optional ? '<span class="tag">Opcional</span>' : '')}
        <h2 class="run-title">${run.title}</h2><p class="small muted">${run.sub}</p>
        ${run.int ? `<div class="row gap center-v mt"><span class="small">Aquecimento:</span>${seg([['5', '5 min'], ['10', '10 min']], String(s.profile.warmup || 5), 'warmup')}</div>
          <button class="btn fire wide big mt" data-act="openInterval">${icon('play')} Iniciar timer do intervalado</button>` : ''}
        <button class="btn ${run.int ? 'ghost' : 'fire'} wide mt-s" data-act="runForm" data-type="${run.type}">Registrar corrida</button>`, runsToday.length ? 'done-soft' : 'accent-card')
      : card(`${titleRow('Hoje')}<p>${run ? `Dia de academia — trote leve <b>${run.title.replace('Trote leve ', '')}</b> depois do treino (opcional).` : 'Sem corrida hoje. Descanse as pernas.'}</p>
        ${nextRun ? `<p class="small muted mt-s">Próxima: <b>${DOW[D.dow(nextRun.k)]}</b> — ${nextRun.r.title}</p>` : ''}
        <div class="row gap mt"><button class="btn fire grow" data-act="runForm" data-type="${run ? 'Pós-academia' : 'Livre'}">Registrar corrida</button><button class="btn ghost grow" data-act="openInterval">Timer intervalado</button></div>`)}

      ${card(`${titleRow('Esta semana')}
        <div class="grid3">
          <div class="kpi"><b>${fmt(cur.km, 1)}</b><span>km</span></div>
          <div class="kpi"><b>${fmt(cur.min)}</b><span>minutos</span></div>
          <div class="kpi"><b>${cur.n}</b><span>corridas</span></div>
        </div>
        <p class="small muted mt-s">Semana passada: ${fmt(prev.km, 1)} km · ${fmt(prev.min)} min</p>
        ${inc > 0.1 && (prev.min > 0 || prev.km > 0) ? `<div class="warn">⚠ Aumento acima de 10% (+${fmt(inc * 100)}%). Segura o volume — regra dos 10%.</div>` : ''}`)}

      ${card(`<details><summary class="sum-h">Plano de 12 semanas</summary>
        <table class="tbl"><thead><tr><th>Sem.</th><th>Seg Z2</th><th>Qua intervalado</th><th>Sex</th></tr></thead><tbody>
        ${RUN_PHASES.map((p) => `<tr class="${p === ph ? 'cur' : ''}"><td>${p.from}–${p.to}</td><td>${p.mon}′</td><td>${p.int.n}×(${p.int.hard / 60}/${p.int.easy / 60})</td><td>${p.fri}′</td></tr>`).join('')}
        </tbody></table><p class="small muted mt-s">Forte ≈ 8/10 (fala só palavras soltas). Sempre 5–10 min de trote antes e depois. Peso caiu 2 semanas seguidas? Corte a sexta.</p></details>`)}

      <h2 class="sec-h">Histórico</h2>
      ${runs.length ? runs.slice(0, 40).map((r, i) => `<button class="card list-item" style="--i:${i}" data-act="runDetail" data-id="${r.id}">
          <span class="li-badge run-${r.type === 'Intervalado' ? 'int' : 'z2'}">${r.type === 'Intervalado' ? '⚡' : r.type === 'Pós-academia' ? '🏋️' : r.type === 'Livre' ? '🌀' : '🏃'}</span>
          <div class="grow"><b>${r.type} · ${D.short(r.date)}</b><p class="small muted">${r.km ? `${fmt(r.km, 2)} km · ` : ''}${D.dur(r.sec)} ${r.km ? `· ${paceStr(r.sec / r.km)}` : ''} · esforço ${r.rpe}/10 ${feelEmoji[(r.feel || 3) - 1]}${r.pain ? ' · 🩹' : ''}</p></div></button>`).join('')
        : empty('Nenhuma corrida ainda', 'Registre a primeira — mesmo que tenha sido curtinha.', '<button class="btn fire mt" data-act="runForm" data-type="Z2">Registrar corrida</button>')}`;
  },

  runForm(pre = {}) {
    U.runType = pre.type || U.runType || 'Z2'; U.rpe = 6; U.feel = 4; U.pain = false;
    const sec = pre.sec || 0;
    ui.sheet(`<h2>Registrar corrida</h2>
      <div id="runTypeSeg">${seg([['Z2', 'Z2'], ['Intervalado', 'Intervalado'], ['Pós-academia', 'Pós'], ['Livre', 'Livre']], U.runType, 'runType')}</div>
      <div class="grid2 mt-s">
        <label><span class="lbl">Data</span><input class="inp" type="date" id="rDate" value="${D.today()}" max="${D.today()}"></label>
        <label><span class="lbl">Distância (km)</span><input class="inp" id="rKm" inputmode="decimal" placeholder="opcional" data-bind="pace"></label>
      </div>
      <span class="lbl">Duração</span>
      <div class="row gap-s center-v"><input class="inp" id="rMin" inputmode="numeric" placeholder="min" value="${sec ? Math.floor(sec / 60) : ''}" data-bind="pace" aria-label="Minutos"><b>:</b><input class="inp" id="rSec" inputmode="numeric" placeholder="seg" value="${sec ? sec % 60 : ''}" data-bind="pace" aria-label="Segundos"><span class="pace" id="rPace">pace —</span></div>
      <span class="lbl">Esforço percebido</span>
      <div class="rpe" id="rpeRow">${Array.from({ length: 10 }, (_, i) => `<button class="rpe-b ${i + 1 === U.rpe ? 'on' : ''}" data-act="rpe" data-v="${i + 1}" style="--h:${120 - i * 12}">${i + 1}</button>`).join('')}</div>
      <span class="lbl">Como se sentiu</span>
      <div class="feel" id="feelRow">${feelEmoji.map((f, i) => `<button class="feel-b ${i + 1 === U.feel ? 'on' : ''}" data-act="feel" data-v="${i + 1}" aria-label="Sensação ${i + 1}">${f}</button>`).join('')}</div>
      <label class="check-line mt-s"><input type="checkbox" id="rPain" data-bind="painToggle"> 🩹 Senti dor</label>
      <input class="inp mt-s hidden" id="rPainWhere" placeholder="Onde? (canela, joelho, pé...)">
      <label class="lbl">Observação</label><textarea class="inp" id="rNote" rows="2" placeholder="Clima, percurso, tênis..."></textarea>
      <button class="btn fire wide big mt" data-act="saveRun" data-full="${pre.fullInterval ? 1 : 0}">Salvar corrida</button>`);
  },

  // =========================================================
  // DIETA
  // =========================================================
  dieta(sub) {
    if (sub === 'editar') return views.editMeals();
    const s = S(), t = D.today(), d = store.get(t);
    const kc = logic.kcal(t), pr = logic.prot(t), done = logic.mealsDone(t);
    const meals = [...s.meals].sort((a, b) => (!!d.meals[a.id] - !!d.meals[b.id]) || a.time.localeCompare(b.time));
    const nowM = new Date().getHours() * 60 + new Date().getMinutes();
    const nextId = s.meals.filter((m) => !d.meals[m.id]).sort((a, b) => a.time.localeCompare(b.time)).find((m) => D.minOfDay(m.time) >= nowM - 30)?.id;
    return `<div class="page-h"><h1>Dieta</h1><a class="iconbtn" href="#dieta/editar" aria-label="Editar refeições">${icon('edit')}</a></div>
      ${card(`<div class="grid3">
          <div class="kpi"><b>${done}/${s.meals.length}</b><span>refeições</span></div>
          <div class="kpi"><b>${fmt(kc)}</b><span>kcal</span></div>
          <div class="kpi"><b>${fmt(pr)}g</b><span>proteína</span></div></div>
        <div class="row between small mt"><span>Calorias</span><span>${fmt(kc)} / ${fmt(s.profile.kcal)}</span></div>${bar(kc / s.profile.kcal, kc >= s.profile.kcal ? 'var(--green)' : 'var(--fire)', 'Calorias')}
        <div class="row between small mt-s"><span>Proteína</span><span>${fmt(pr)} / ${s.profile.protein} g</span></div>${bar(pr / s.profile.protein, 'var(--pink)', 'Proteína')}`)}
      <div class="meals">
      ${meals.map((m, i) => { const on = d.meals[m.id]; return `<div class="card meal ${on ? 'is-done' : ''} ${m.id === nextId ? 'is-next' : ''}" style="--i:${i}">
        <div class="meal-time">${m.time}${m.id === nextId ? '<span>próxima</span>' : ''}</div>
        <div class="grow"><b>${esc(m.name)}${m.optional ? ' <span class="tag">opcional</span>' : ''}</b><p class="small muted">${esc(m.desc)}</p>
          <p class="small"><b>~${fmt(m.kcal)} kcal</b> · ${m.prot} g prot${on ? ` · <span class="ok-t">✓ às ${D.hm(on)}</span>` : ''}</p></div>
        ${chk(!!on, 'meal', `data-id="${m.id}"`, `Marcar ${m.name}`)}</div>`; }).join('')}
      </div>
      ${card(`<div class="row between center-v"><div><b>💊 Creatina 3–5 g</b><p class="small muted">Todo dia, inclusive descanso.</p></div>${chk(d.creatine, 'creatine', '', 'Creatina tomada')}</div>`, 'slim')}
      ${card(`${titleRow('Comi outra coisa')}
        ${(d.extra || []).map((x) => `<div class="row between center-v extra"><span>${esc(x.text)} <span class="small muted">· ${fmt(x.kcal)} kcal · ${fmt(x.prot)} g</span></span><button class="iconbtn sm" data-act="rmExtra" data-id="${x.id}" aria-label="Remover">${icon('trash')}</button></div>`).join('')}
        <button class="btn ghost wide mt-s" data-act="extraForm">${icon('plus')} Adicionar refeição livre</button>`, 'slim')}
      ${card(`${titleRow('🥤 O shake da tarde', '<span class="tag">~950 kcal · 50 g</span>')}
        <ul class="shake">${SHAKE.map(([n, q]) => `<li><span>${n}</span><b>${q}</b></li>`).join('')}</ul>
        <p class="small muted">Sozinho resolve ~1/3 do dia. Não pule.</p>`, 'shake-card')}
      ${card(`<details><summary class="sum-h">💡 Truques para pouco apetite</summary><ul class="tips">${TIPS_APETITE.map(([a, b]) => `<li><b>${a}.</b> ${b}</li>`).join('')}</ul></details>`)}
      ${card(`${titleRow('🔔 Lembretes')}
        <p class="small">Refeições no horário e água a cada 2 h (08h–22h).</p>
        <p class="small muted">Limitação real de apps web: os lembretes só disparam com o app aberto ou recém-usado em segundo plano. Para alarmes 100% confiáveis, use também o despertador do celular.</p>
        ${notify.enabled() ? '<p class="ok-t mt-s"><b>✓ Lembretes ativos</b></p><button class="btn ghost sm mt-s" data-act="testNotif">Testar notificação</button>' : `<button class="btn fire wide mt-s" data-act="askNotif">${icon('bell')} Ativar lembretes</button>`}`)}`;
  },

  editMeals() {
    const ms = S().meals;
    return `${backBar('#dieta', 'Editar refeições')}
      ${ms.map((m, i) => card(`<div class="row between center-v"><b>${esc(m.name)}</b><button class="iconbtn sm danger-t" data-act="mealDel" data-i="${i}" aria-label="Remover">${icon('trash')}</button></div>
        <div class="grid2"><label><span class="lbl">Nome</span><input class="inp" data-bind="mealf" data-i="${i}" data-f="name" value="${esc(m.name)}"></label>
        <label><span class="lbl">Horário</span><input class="inp" type="time" data-bind="mealf" data-i="${i}" data-f="time" value="${m.time}"></label></div>
        <label class="lbl">Descrição</label><textarea class="inp" rows="2" data-bind="mealf" data-i="${i}" data-f="desc">${esc(m.desc)}</textarea>
        <div class="grid3"><label><span class="lbl">kcal</span><input class="inp" inputmode="numeric" data-bind="mealf" data-i="${i}" data-f="kcal" value="${m.kcal}"></label>
        <label><span class="lbl">Proteína (g)</span><input class="inp" inputmode="numeric" data-bind="mealf" data-i="${i}" data-f="prot" value="${m.prot}"></label>
        <label class="check-line pt"><input type="checkbox" data-bind="mealf" data-i="${i}" data-f="optional" ${m.optional ? 'checked' : ''}> Opcional</label></div>`, 'slim')).join('')}
      <button class="btn fire wide" data-act="mealAdd">${icon('plus')} Adicionar refeição</button>
      <button class="btn ghost wide mt-s" data-act="mealReset">Restaurar cardápio padrão</button>`;
  },

  // =========================================================
  // EVOLUÇÃO → SEMANA
  // =========================================================
  semana() {
    const s = S(), ws = D.weekStart(), st = logic.weekStats(ws), prev = logic.weekStats(D.add(ws, -7));
    const delta = st.score - (s.weeks[D.add(ws, -7)]?.score ?? prev.score);
    const wk = (s.weeks[ws] ||= {});
    const days = st.days, t = D.today();
    const dot = (k, on, act = '', lbl = '') => `<button class="dd ${on ? 'on' : ''} ${k === t ? 'today' : ''} ${D.diff(k, t) > 0 ? 'future' : ''}" ${act ? `data-act="${act}" data-k="${k}"` : 'tabindex="-1"'} aria-label="${lbl} ${DOW[D.dow(k)]}">${DOW_S[D.dow(k)]}</button>`;
    const gymDays = days.filter((k) => plan.dayType(k).kind === 'gym');
    const runDays = days.filter((k) => ['z2', 'interval'].includes(plan.dayType(k).kind));
    const items = [
      { t: '3 treinos de academia', sub: 'Ter · Qui · Sáb', v: `${st.gym}/3`, done: st.gym >= 3, dots: gymDays.map((k) => dot(k, logic.sessionsOn(k).length > 0, '', 'Academia')).join('') },
      { t: 'Corridas do plano', sub: 'Seg · Qua (+ Sex opcional)', v: `${st.runCount}/2`, done: st.runCount >= 2, dots: runDays.map((k) => dot(k, logic.runsOn(k).some((r) => r.type !== 'Pós-academia'), '', 'Corrida')).join('') },
      { t: 'Água ≥ 80% da meta', sub: '7 dias', v: `${st.waterDays}/7`, done: st.waterDays >= 7, dots: days.map((k) => dot(k, logic.water(k) >= 0.8 * logic.waterGoal(k), '', 'Água')).join('') },
      { t: 'Creatina', sub: 'toque no dia para marcar', v: `${st.creatineDays}/7`, done: st.creatineDays >= 7, dots: days.map((k) => dot(k, store.get(k).creatine, D.diff(k, t) <= 0 ? 'dayCreatine' : '', 'Creatina')).join('') },
      { t: '1 pesagem', sub: 'sugerida no domingo, em jejum', v: st.weighed ? '1/1' : '0/1', done: st.weighed, extra: st.weighed ? '' : '<button class="btn ghost sm" data-act="weightForm">Pesar</button>' },
      { t: 'Dormir 7 h+', sub: 'toque no dia para marcar', v: `${st.sleepDays}/7`, done: st.sleepDays >= 7, dots: days.map((k) => dot(k, store.get(k).sleep, D.diff(k, t) <= 0 ? 'daySleep' : '', 'Sono')).join('') },
    ].sort((a, b) => a.done - b.done);
    const goals = wk.goals || [];
    const ch = logic.challenge(ws);
    const hist = Array.from({ length: 12 }, (_, i) => D.add(ws, -7 * (11 - i)));
    const color = st.score >= 75 ? 'var(--green)' : st.score >= 55 ? 'var(--yellow)' : 'var(--fire)';
    return `${evoNav('semana')}
      ${card(`<div class="score">${ring(st.score / 100, 150, 16, color, `<b class="score-n">${st.score}</b><span>${logic.scoreLabel(st.score)}</span>`)}
        <div><p class="small muted">Semana ${D.short(ws)} – ${D.short(D.add(ws, 6))}</p><h2>Nota da semana</h2>
        <p class="delta ${delta >= 0 ? 'up' : 'down'}">${delta >= 0 ? '↑' : '↓'} ${Math.abs(delta)} vs semana passada</p>
        <button class="btn ghost sm mt-s" data-act="weekClose" data-ws="${ws}">Ver fechamento</button></div></div>`, 'score-card')}
      ${card(`${titleRow('Checklist da semana')}<div class="checklist">${items.map((it) => `<div class="cl ${it.done ? 'is-done' : ''}">
          ${chk(it.done, 'noop', 'tabindex="-1" disabled', it.t)}
          <div class="grow"><b>${it.t}</b><span class="small muted">${it.sub}</span>${it.dots ? `<div class="dots">${it.dots}</div>` : ''}</div>
          <span class="cl-v">${it.v}</span>${it.extra || ''}</div>`).join('')}</div>
        <p class="small muted mt-s">Itens marcam sozinhos quando você registra treino, corrida, água etc.</p>`)}
      ${card(`${titleRow('Metas pessoais', `<span class="small muted">${goals.length}/3</span>`)}
        ${goals.length ? `<div class="goals">${[...goals].sort((a, b) => a.done - b.done).map((g) => `<div class="goal ${g.done ? 'is-done' : ''}">${chk(g.done, 'goalToggle', `data-id="${g.id}"`, g.text)}<span class="grow">${esc(g.text)}</span>
          ${g.done ? '' : `<button class="link small" data-act="goalPostpone" data-id="${g.id}">adiar ›</button>`}<button class="iconbtn sm" data-act="goalDel" data-id="${g.id}" aria-label="Remover meta">${icon('x')}</button></div>`).join('')}</div>` : '<p class="small muted">Ex.: “subir carga no supino”, “não pular o shake”.</p>'}
        ${goals.length < 3 ? `<form class="row gap-s mt-s" data-form="goalAdd"><input class="inp grow" name="g" maxlength="60" placeholder="Nova meta da semana" aria-label="Nova meta"><button class="btn fire" aria-label="Adicionar meta">${icon('plus')}</button></form>` : ''}`)}
      ${card(`${titleRow('🎯 Desafio da semana', `<span class="tag ${ch.done ? 'ok' : ''}">${ch.done ? '+100 XP ✓' : '+100 XP'}</span>`)}<p><b>${esc(ch.name)}</b></p>${bar(ch.value / ch.target, ch.done ? 'var(--green)' : 'var(--purple)')}<p class="small muted mt-s">${ch.value} de ${ch.target} ${ch.unit}</p>`, ch.done ? 'done-soft' : '')}
      ${card(`${titleRow('Histórico de semanas')}
        ${charts.bars(hist.map((w) => ({ label: D.short(w).slice(0, 5), v: s.weeks[w]?.score ?? (D.diff(w, s.profile.startDate) >= -6 ? logic.weekStats(w).score : 0), color: w === ws ? 'var(--fire)' : 'var(--purple)' })), { h: 140, dec: 0 })}
        <div class="weeks">${hist.slice().reverse().filter((w) => D.diff(w, s.profile.startDate) >= -6).map((w) => { const sc = s.weeks[w]?.score ?? logic.weekStats(w).score; return `<button class="week-row" data-act="weekClose" data-ws="${w}"><span>${D.short(w)} – ${D.short(D.add(w, 6))}${w === ws ? ' (atual)' : ''}</span><b>${sc}</b><span class="tag">${logic.scoreLabel(sc)}</span></button>`; }).join('')}</div>`)}`;
  },

  // fechamento da semana (cartão-resumo + reflexão)
  weekClose(ws, auto = false) {
    const s = S(), st = logic.weekStats(ws), prevSc = s.weeks[D.add(ws, -7)]?.score ?? logic.weekStats(D.add(ws, -7)).score;
    const w = (s.weeks[ws] ||= {}), r = w.reflection || {};
    const topPr = st.prs.filter((p) => p.kind === 'lift').sort((a, b) => (b.value - b.prev) - (a.value - a.prev))[0];
    const color = st.score >= 75 ? 'var(--green)' : st.score >= 55 ? 'var(--yellow)' : 'var(--fire)';
    const isPast = D.diff(D.today(), D.add(ws, 6)) >= 0 || (D.dow(D.today()) === 0 && new Date().getHours() >= 18);
    ui.sheet(`<div class="close-card">
      <p class="small muted center">Fechamento da semana · ${D.short(ws)} – ${D.short(D.add(ws, 6))}</p>
      <div class="center mt-s">${ring(st.score / 100, 150, 16, color, `<b class="score-n">${st.score}</b><span>${logic.scoreLabel(st.score)}</span>`)}</div>
      <p class="center delta ${st.score - prevSc >= 0 ? 'up' : 'down'}">${st.score - prevSc >= 0 ? '↑' : '↓'} ${Math.abs(st.score - prevSc)} vs semana anterior</p>
      <div class="grid3 mt">
        <div class="kpi"><b>${st.gym}/3</b><span>treinos</span></div>
        <div class="kpi"><b>${fmt(st.km, 1)}</b><span>km</span></div>
        <div class="kpi"><b>${fmt(st.volume / 1000, 1)}t</b><span>volume</span></div>
        <div class="kpi"><b>${st.weightDelta == null ? '—' : `${st.weightDelta >= 0 ? '+' : ''}${fmt(st.weightDelta, 1)}`}</b><span>kg peso</span></div>
        <div class="kpi"><b>${logic.streak()}</b><span>streak</span></div>
        <div class="kpi"><b>${st.bestDay ? DOW[D.dow(st.bestDay)].slice(0, 3) : '—'}</b><span>melhor dia</span></div>
      </div>
      ${topPr ? `<p class="pr-line">🏆 Recorde: <b>${esc(topPr.name)}</b> ${fmt(topPr.prev, 1)} → ${fmt(topPr.value, 1)} ${topPr.unit}</p>` : ''}
      <div class="feedback">${mascot(st.score >= 75 ? 'fire' : st.score >= 55 ? 'happy' : 'sad', 48)}<p>${esc(logic.weekFeedback(st))}</p></div>
      <h3 class="mt">Reflexão rápida</h3>
      <label class="lbl">O que foi bem?</label><input class="inp" data-bind="refl" data-ws="${ws}" data-f="good" value="${esc(r.good || '')}" maxlength="140">
      <label class="lbl">O que travou?</label><input class="inp" data-bind="refl" data-ws="${ws}" data-f="stuck" value="${esc(r.stuck || '')}" maxlength="140">
      <label class="lbl">O que muda na próxima?</label><input class="inp" data-bind="refl" data-ws="${ws}" data-f="change" value="${esc(r.change || '')}" maxlength="140">
      <div class="row gap mt"><button class="btn ghost grow" data-act="shareWeek" data-ws="${ws}">${icon('share')} Compartilhar</button>
      <button class="btn fire grow" data-act="weekDone" data-ws="${ws}">${isPast ? 'Fechar semana' : 'OK'}</button></div>
    </div>`, { cls: 'tall' });
    if (auto) { w.shownAt = Date.now(); store.save(); }
  },

  // =========================================================
  // EVOLUÇÃO → PROGRESSO
  // =========================================================
  progresso() {
    const s = S(), t = D.today();
    const ws = [...s.weights].sort((a, b) => a.date.localeCompare(b.date));
    const start = s.profile.startDate, sw = s.profile.startWeight;
    const last = ws[ws.length - 1];
    const k28 = D.add(t, -28);
    const base = [...ws].filter((w) => w.date <= k28).pop() || ws[0];
    const weeksSpan = last && base ? Math.max(1, D.diff(last.date, base.date) / 7) : 1;
    const avgW = last && base && last.date !== base.date ? (last.kg - base.kg) / weeksSpan : 0;
    const expected = sw + 0.375 * Math.max(0, D.diff(t, start) / 7);
    let msg = '', mcls = '';
    if (ws.length >= 2 && D.diff(t, start) >= 7) {
      if (avgW >= 0.25 && avgW <= 0.5) { msg = 'Ganhando no ritmo ✓'; mcls = 'ok'; }
      else if (avgW < 0.25) { msg = 'Abaixo da meta: +300 kcal/dia'; mcls = 'bad'; }
      else { msg = 'Acima da meta: ok, observe a cintura'; mcls = 'mid'; }
    } else msg = 'Pese-se 1x por semana, mesmo dia, em jejum. Com 2+ pesagens o app calcula seu ritmo.';
    const pts = ws.map((w) => ({ x: D.diff(w.date, start), y: w.kg, label: D.short(w.date) }));
    const xEnd = Math.max(D.diff(t, start), pts.length ? pts[pts.length - 1].x : 0, 7);
    const xStart = Math.min(0, pts.length ? pts[0].x : 0);
    const goal = [{ x: xStart, y: sw + 0.375 * (xStart / 7) }, { x: xEnd, y: sw + 0.375 * (xEnd / 7) }];

    // km por semana (12)
    const cw = D.weekStart(t);
    const kmw = Array.from({ length: 12 }, (_, i) => { const w = D.add(cw, -7 * (11 - i)); const days = D.weekDays(w); return { label: D.short(w).slice(0, 5), v: sum(s.runs.filter((r) => days.includes(r.date)), (r) => r.km) }; });

    // carga por exercício
    const exMap = {};
    for (const se of s.sessions) for (const e of se.exercises) exMap[e.exId] = e.name;
    const exIds = Object.keys(exMap);
    if (!U.loadEx || !exMap[U.loadEx]) U.loadEx = exIds[0] || null;
    let loadChart = '';
    if (U.loadEx) {
      const lp = [...s.sessions].sort((a, b) => a.endedAt - b.endedAt).map((se) => { const e = se.exercises.find((x) => x.exId === U.loadEx); if (!e) return null; const v = Math.max(0, ...e.sets.filter((x) => x.done).map((x) => (e.unit === 'sec' ? num(x.reps) : num(x.kg)))); return v ? { x: D.diff(se.date, start), y: v, label: D.short(se.date) } : null; }).filter(Boolean);
      loadChart = lp.length >= 2 ? charts.line(lp, { color: 'var(--yellow)', unit: '', dec: 1 }) : `<p class="small muted">Registre pelo menos 2 sessões deste exercício para ver a curva.${lp.length ? ` Melhor até agora: <b>${fmt(lp[0].y, 1)}</b>.` : ''}</p>`;
    }

    // reavaliação a cada 28 dias
    const cyc = Math.max(0, Math.floor(D.diff(t, start) / 28));
    const nextRev = D.add(start, 28 * (cyc + 1));
    const rev = s.reviews[cyc] || [];

    return `${evoNav('progresso')}
      ${card(`${titleRow('⚖️ Peso', `<button class="btn fire sm" data-act="weightForm">${icon('plus')} Registrar</button>`)}
        <div class="grid3">
          <div class="kpi"><b>${last ? fmt(last.kg, 1) : '—'}</b><span>atual (kg)</span></div>
          <div class="kpi"><b>${last ? `${last.kg - sw >= 0 ? '+' : ''}${fmt(last.kg - sw, 1)}` : '—'}</b><span>total</span></div>
          <div class="kpi"><b>${avgW ? `${avgW >= 0 ? '+' : ''}${fmt(avgW, 2)}` : '—'}</b><span>kg/sem (4 sem)</span></div>
        </div>
        <p class="msg ${mcls}">${msg}</p>
        ${pts.length ? charts.line(pts, { goal, unit: ' kg' }) : ''}
        <p class="small muted">Linha tracejada = meta (+0,375 kg/semana). Esperado hoje: ${fmt(expected, 1)} kg.</p>
        ${ws.length ? `<details class="mt-s"><summary class="small">Todas as pesagens (${ws.length})</summary>${ws.slice().reverse().map((w) => `<div class="row between center-v extra"><span>${D.full(w.date)}</span><b>${fmt(w.kg, 1)} kg</b><button class="iconbtn sm" data-act="weightDel" data-d="${w.date}" aria-label="Apagar pesagem">${icon('trash')}</button></div>`).join('')}</details>` : ''}`)}
      ${card(`${titleRow('🏃 Km por semana')}${charts.bars(kmw)}`)}
      ${card(`${titleRow('📈 Evolução de carga')}
        ${exIds.length ? `<select class="inp" data-bind="loadEx" aria-label="Exercício">${exIds.map((id) => `<option value="${id}" ${id === U.loadEx ? 'selected' : ''}>${esc(exMap[id])}</option>`).join('')}</select><div class="mt-s">${loadChart}</div>` : empty('Sem dados de carga', 'Finalize treinos para ver a evolução da melhor série.', '')}`)}
      ${card(`${titleRow('📏 Medidas', `<button class="btn ghost sm" data-act="measureForm">${icon('plus')} Adicionar</button>`)}
        ${s.measures.length ? `<table class="tbl"><thead><tr><th>Data</th><th>Cintura</th><th>Peito</th><th>Braço</th><th></th></tr></thead><tbody>${[...s.measures].sort((a, b) => b.date.localeCompare(a.date)).map((m) => `<tr><td>${D.short(m.date)}</td><td>${m.waist || '—'}</td><td>${m.chest || '—'}</td><td>${m.arm || '—'}</td><td><button class="iconbtn sm" data-act="measureDel" data-id="${m.id}" aria-label="Apagar">${icon('trash')}</button></td></tr>`).join('')}</tbody></table>` : '<p class="small muted">Opcional: cintura, peito e braço (cm) a cada 4 semanas.</p>'}`)}
      ${card(`${titleRow('🔁 Reavaliação mensal', `<span class="small muted">próxima: ${D.short(nextRev)}</span>`)}
        <p class="small muted">Ciclo ${cyc + 1} · desde ${D.short(D.add(start, 28 * cyc))}</p>
        <div class="checklist">${REVIEW_ITEMS.map((it, i) => `<div class="cl ${rev[i] ? 'is-done' : ''}">${chk(!!rev[i], 'review', `data-c="${cyc}" data-i="${i}"`, it)}<span class="grow">${it}</span></div>`).join('')}</div>`)}
      ${card(views.calendar())}`;
  },

  calendar() {
    const s = S(), t = D.today();
    const base = U.calMonth || t.slice(0, 7);
    const [y, m] = base.split('-').map(Number);
    const first = `${y}-${pad(m)}-01`;
    const startPad = (D.dow(first) + 6) % 7; // semana começa segunda
    const nDays = new Date(y, m, 0).getDate();
    const cells = [];
    for (let i = 0; i < startPad; i++) cells.push('<span></span>');
    for (let d = 1; d <= nDays; d++) {
      const k = `${y}-${pad(m)}-${pad(d)}`;
      let cls = '';
      if (D.diff(k, t) <= 0 && D.diff(k, s.profile.startDate) >= 0) {
        if (logic.sessionsOn(k).length) cls = 'c-gym';
        else if (logic.runsOn(k).length) cls = 'c-run';
        else if (plan.dayType(k).kind === 'rest' && logic.dayOk(k)) cls = 'c-rest';
        else if (logic.dayOk(k)) cls = 'c-ok';
        else cls = k === t ? '' : 'c-miss';
      }
      cells.push(`<span class="cd ${cls} ${k === t ? 'today' : ''}" title="${D.long(k)}">${d}</span>`);
    }
    const prevM = m === 1 ? `${y - 1}-12` : `${y}-${pad(m - 1)}`, nextM = m === 12 ? `${y + 1}-01` : `${y}-${pad(m + 1)}`;
    return `<div class="card-h"><h2>📅 ${MON[m - 1][0].toUpperCase() + MON[m - 1].slice(1)} ${y}</h2><div class="row gap-s">
      <button class="iconbtn sm" data-act="calNav" data-m="${prevM}" aria-label="Mês anterior">${icon('back')}</button>
      <button class="iconbtn sm" data-act="calNav" data-m="${nextM}" aria-label="Próximo mês">${icon('back', 'flip')}</button></div></div>
      <div class="cal">${['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((d) => `<b>${d}</b>`).join('')}${cells.join('')}</div>
      <div class="legend small"><span><i class="c-gym"></i>academia</span><span><i class="c-run"></i>corrida</span><span><i class="c-rest"></i>descanso ok</span><span><i class="c-ok"></i>dia ok</span><span><i class="c-miss"></i>não cumprido</span></div>`;
  },

  // =========================================================
  // EVOLUÇÃO → CONQUISTAS
  // =========================================================
  conquistas() {
    const s = S(), lv = logic.level(), ctx = logic.badgeCtx();
    const weeksAll = (() => { let n = 0, w = D.add(D.weekStart(), -7); while (D.diff(w, s.profile.startDate) >= -6 && logic.weekStats(w).gym >= 3) { n++; w = D.add(w, -7); } if (logic.weekStats().gym >= 3) n++; return n; })();
    const ch = logic.challenge();
    const b = logic.bests();
    const unlocked = logic.BADGES.filter((x) => s.badges[x.id]).sort((a, c) => s.badges[c.id] - s.badges[a.id]);
    const locked = logic.BADGES.filter((x) => !s.badges[x.id]);
    const recentPrs = logic.prs().slice(-6).reverse();
    return `${evoNav('conquistas')}
      ${card(`<div class="lvl-card">${mascot(lv.idx >= 3 ? 'fire' : 'happy', 84)}<div class="grow"><p class="small muted">Nível ${lv.idx + 1}</p><h2>${esc(lv.name)}</h2>
        ${bar(lv.pct, 'var(--yellow)', 'XP')}<p class="small mt-s"><b>${fmt(lv.xp)}</b> XP · faltam ${fmt(lv.to - lv.xp)} ${lv.nextName ? `para ${lv.nextName}` : ''}</p></div></div>
        <details class="mt-s"><summary class="small">Como ganhar XP</summary><ul class="tips small"><li>Série concluída: 2</li><li>Treino concluído: 50</li><li>Corrida: 40</li><li>Refeição: 10</li><li>Meta de água: 15</li><li>Semana com nota ≥ 75: 150</li><li>Desafio da semana: 100</li></ul>
        <p class="small muted">Níveis: ${logic.LEVELS.map((l) => `${l.name} (${fmt(l.xp)})`).join(' · ')}</p></details>`, 'accent-card')}
      <div class="grid3 streaks">
        ${card(`<div class="stat"><span class="stat-ico flame ${logic.streak() ? 'lit' : ''}">🔥</span><b class="stat-v">${logic.streak()}</b><span class="stat-l">dias cumpridos</span></div>`, 'mini')}
        ${card(`<div class="stat"><span class="stat-ico">🏋️</span><b class="stat-v">${weeksAll}</b><span class="stat-l">semanas c/ 3 treinos</span></div>`, 'mini')}
        ${card(`<div class="stat"><span class="stat-ico">🥤</span><b class="stat-v">${logic.shakeStreak()}</b><span class="stat-l">dias de shake</span></div>`, 'mini')}
      </div>
      ${card(`${titleRow('🎯 Desafio da semana', `<span class="tag ${ch.done ? 'ok' : ''}">+100 XP</span>`)}<p><b>${esc(ch.name)}</b></p>${bar(ch.value / ch.target, ch.done ? 'var(--green)' : 'var(--purple)')}<p class="small muted mt-s">${ch.value}/${ch.target} ${ch.unit} · novo desafio toda segunda</p>`)}
      ${card(`<div class="row between center-v"><div><b>🌧️ Sem desculpas</b><p class="small muted">Choveu hoje e você treinou/correu mesmo assim?</p></div><button class="btn ghost sm" data-act="rainDay">${store.get().rain ? 'Marcado ✓' : 'Treinei mesmo assim'}</button></div>`, 'slim')}
      ${card(`${titleRow('🏅 Medalhas', `<span class="small muted">${unlocked.length}/${logic.BADGES.length}</span>`)}
        <div class="badges">${unlocked.concat(locked).map((x, i) => `<button class="badge ${s.badges[x.id] ? '' : 'locked'}" style="--i:${i}" data-act="badgeInfo" data-id="${x.id}">${badgeSvg(x, !s.badges[x.id])}<span>${esc(x.name)}</span></button>`).join('')}</div>`)}
      ${card(`${titleRow('🏆 Meus recordes')}
        ${Object.keys(b.lifts).length || Object.keys(b.runs).length ? `<div class="prs">
          ${Object.values(b.lifts).sort((a, c) => a.name.localeCompare(c.name)).map((p) => `<div class="pr"><span>${esc(p.name)}</span><b>${fmt(p.value, 1)} ${p.unit}</b><span class="small muted">${D.short(p.date)}</span></div>`).join('')}
          ${Object.entries(b.runs).map(([k, p]) => `<div class="pr"><span>Melhor pace · ${k}</span><b>${paceStr(p.value)}</b><span class="small muted">${D.short(p.date)}</span></div>`).join('')}</div>` : '<p class="small muted">Seus recordes aparecem aqui conforme você registra treinos e corridas.</p>'}
        ${recentPrs.length ? `<h3 class="mt">Últimos PRs</h3>${recentPrs.map((p) => `<p class="small"><span class="tag pr">PR!</span> ${esc(p.name)}: ${p.unit === 'pace' ? `${paceStr(p.prev)} → ${paceStr(p.value)}` : `${fmt(p.prev, 1)} → ${fmt(p.value, 1)} ${p.unit}`} <span class="muted">· ${D.short(p.date)}</span></p>`).join('')}` : ''}`)}`;
  },

  // =========================================================
  // CONFIGURAÇÕES
  // =========================================================
  config() {
    const p = S().profile;
    const f = (id, label, val, mode = 'numeric', type = 'text') => `<label><span class="lbl">${label}</span><input class="inp" id="${id}" type="${type}" ${type === 'text' ? `inputmode="${mode}"` : ''} value="${esc(val)}"></label>`;
    const sc = sync.cfg;
    let cloud = '';
    if (!sync.ready()) {
      cloud = `<p class="small">Tudo fica salvo no celular. Para não perder nada, o app guarda uma cópia num <b>Gist privado do seu GitHub</b> (grátis) sempre que houver internet.</p>
        <ol class="tips small"><li>Abra <a href="https://github.com/settings/tokens/new?scopes=gist&description=Forja" target="_blank" rel="noopener">github.com/settings/tokens/new</a> (já vem com a permissão <b>gist</b> marcada).</li><li>Em <i>Expiration</i> escolha <b>No expiration</b> e toque em <b>Generate token</b>.</li><li>Copie o token (ghp_...) e cole abaixo.</li></ol>
        <label class="lbl" for="sTok">Token do GitHub</label><input class="inp" id="sTok" type="password" autocomplete="off" placeholder="ghp_...">
        <button class="btn fire wide mt-s" data-act="syncConnect">${icon('cloud')} Conectar</button>
        <p class="small muted mt-s">Use o mesmo token no outro aparelho para puxar os dados. O token só dá acesso aos seus gists.</p>`;
    } else {
      const st = { idle: 'Pronto', syncing: 'Sincronizando…', ok: 'Sincronizado ✓', error: `Erro: ${esc(sync.err)}`, offline: 'Sem internet — envia quando voltar', off: '' }[sync.status];
      cloud = `<p class="small">Conectado ao GitHub como <b>${esc(sc.user || '')}</b> (Gist privado)</p>
        <p class="small muted">${st}${sc.lastOkAt ? ` · última vez ${new Date(sc.lastOkAt).toLocaleString('pt-BR')}` : ''}</p>
        <div class="row gap mt-s"><button class="btn fire grow" data-act="syncNow">${icon('cloud')} Sincronizar agora</button><button class="btn ghost grow" data-act="syncLogout">Sair</button></div>`;
    }
    return `${backBar('#hoje', 'Configurações')}
      ${card(`${titleRow('Perfil e metas')}
        ${f('cName', 'Nome', p.name, 'text')}
        <div class="grid3">${f('cAge', 'Idade', p.age)}${f('cHeight', 'Altura (cm)', p.height)}${f('cStartW', 'Peso inicial', p.startWeight, 'decimal')}</div>
        <div class="grid2">${f('cKcal', 'Calorias/dia', p.kcal)}${f('cProt', 'Proteína (g)', p.protein)}${f('cWater', 'Água base (ml)', p.water)}${f('cWaterT', 'Água dia de treino', p.waterTrain)}</div>
        <div class="grid2">${f('cStart', 'Início do plano', p.startDate, '', 'date')}${f('cWarm', 'Aquecimento (min)', p.warmup || 5)}</div>
        <div class="row gap mt"><button class="btn ghost grow" data-act="recalcGoals">Recalcular metas</button><button class="btn fire grow" data-act="saveProfile">Salvar</button></div>`)}
      ${card(`<div class="row between center-v"><div><b>Tema</b><p class="small muted">${p.theme === 'light' ? 'Claro' : 'Escuro'}</p></div><button class="btn ghost sm" data-act="theme">${icon(p.theme === 'light' ? 'moon' : 'sun')} Alternar</button></div>`, 'slim')}
      ${card(`${titleRow('☁ Nuvem (backup automático)')}${cloud}`)}
      ${card(`<div class="row between center-v"><div><b>🔔 Lembretes</b><p class="small muted">${notify.enabled() ? 'Ativos' : 'Desligados'}</p></div>${notify.enabled() ? '<button class="btn ghost sm" data-act="testNotif">Testar</button>' : '<button class="btn ghost sm" data-act="askNotif">Ativar</button>'}</div>`, 'slim')}
      ${card(`${titleRow('Backup manual')}
        <div class="row gap"><button class="btn ghost grow" data-act="exportData">Exportar JSON</button><label class="btn ghost grow file-btn">Importar JSON<input type="file" accept="application/json,.json" data-bind="importFile" hidden></label></div>`)}
      ${card(`${titleRow('📘 Sobre o plano')}<ul class="tips">${RULES.map(([a, b]) => `<li><b>${a}:</b> ${b}</li>`).join('')}</ul>
        <p class="small muted mt-s">Este app é um guia geral e não substitui avaliação médica nem de nutricionista.</p>`)}
      ${card(`<button class="btn danger wide" data-act="wipe">Apagar todos os dados</button><p class="small muted center mt-s">Forja v${APP_VERSION} · dados salvos no aparelho${sync.ready() ? ' + nuvem' : ''}</p>`, 'slim')}`;
  },

  // =========================================================
  // ONBOARDING (3 passos)
  // =========================================================
  onboarding(step = 0) {
    const p = S().profile;
    const sx = (v, l) => `<button class="${p.sex === v ? 'on' : ''}" data-act="onbSex" data-v="${v}">${l}</button>`;
    const steps = [
      `<div class="center">${mascot('happy', 110)}<h1>Bem-vindo à Forja</h1><p class="muted">Treino, corrida, dieta e água num lugar só. Conta um pouco sobre você para o app calcular suas metas.</p></div>
        <label class="lbl" for="oName">Como quer ser chamado?</label><input class="inp" id="oName" value="${esc(p.name)}" placeholder="Seu nome" autocomplete="given-name">
        <span class="lbl">Sexo (para o cálculo de calorias)</span><div class="seg" id="oSex">${sx('M', 'Masculino')}${sx('F', 'Feminino')}</div>
        <div class="grid3"><label><span class="lbl">Idade</span><input class="inp" id="oAge" inputmode="numeric" value="${p.age}"></label>
        <label><span class="lbl">Altura (cm)</span><input class="inp" id="oH" inputmode="numeric" value="${p.height}"></label>
        <label><span class="lbl">Peso (kg)</span><input class="inp" id="oW" inputmode="decimal" value="${p.startWeight}"></label></div>`,
      `<div class="center">${mascot('fire', 100)}<h1>Suas metas</h1><p class="muted">Calculadas para ganho de massa (superávit leve). Ajuste se quiser; dá para mudar depois em Configurações.</p></div>
        <div class="grid2"><label><span class="lbl">Calorias/dia</span><input class="inp" id="oKcal" inputmode="numeric" value="${p.kcal}"></label>
        <label><span class="lbl">Proteína (g)</span><input class="inp" id="oProt" inputmode="numeric" value="${p.protein}"></label>
        <label><span class="lbl">Água (ml)</span><input class="inp" id="oWater" inputmode="numeric" value="${p.water}"></label>
        <label><span class="lbl">Água em dia de treino</span><input class="inp" id="oWaterT" inputmode="numeric" value="${p.waterTrain}"></label></div>
        <label class="lbl" for="oStart">Início do plano</label><input class="inp" type="date" id="oStart" value="${p.startDate}">
        <p class="small muted mt-s">Semana-tipo: Seg corrida Z2 · Ter academia · Qua intervalado · Qui academia · Sex Z2 opcional · Sáb academia · Dom descanso. Exercícios e refeições são editáveis.</p>`,
      `<div class="center">${mascot('wow', 100)}<h1>Lembretes</h1><p class="muted">Avisos de refeição e água (com o app aberto ou recente). Opcional.</p></div>
        <button class="btn ghost wide" data-act="askNotif">${icon('bell')} Ativar lembretes</button>
        <p class="small muted mt">Dica: no Chrome, toque em ⋮ → “Adicionar à tela inicial” para usar como app, offline. Backup na nuvem (GitHub, grátis): Configurações → Nuvem.</p>`,
    ];
    return `<div class="onb"><div class="onb-dots">${[0, 1, 2].map((i) => `<i class="${i === step ? 'on' : ''}"></i>`).join('')}</div>
      <div class="onb-body pop">${steps[step]}</div>
      <div class="row gap mt">${step ? `<button class="btn ghost grow" data-act="onb" data-s="${step - 1}">Voltar</button>` : ''}<button class="btn fire grow big" data-act="onb" data-s="${step + 1}">${step < 2 ? 'Continuar' : 'Começar!'}</button></div></div>`;
  },
};

// =========================================================
// AÇÕES (cliques em [data-act])
// =========================================================
const actions = {
  noop() {},
  closeSheet() { ui.closeSheet(); },

  // ----- água -----
  water(el) {
    const ml = +el.dataset.ml, t = D.today(), before = logic.water(t) >= logic.waterGoal(t);
    store.update((s) => { store.day(t).water.push(ml); });
    ui.vibe(15);
    const after = logic.water(t) >= logic.waterGoal(t);
    if (!before && after) { ui.toast('💧 Meta de água batida! +15 XP'); ui.xpFloat(15, el); }
    else ui.toast(`+${ml} ml`, { undo: () => store.update(() => { store.day(t).water.pop(); }) });
    views.checkDayComplete();
  },
  waterUndo() { const t = D.today(); const v = store.get(t).water.slice(-1)[0]; if (v == null) return; store.update(() => { store.day(t).water.pop(); }); ui.toast(`−${v} ml`); },

  // ----- dieta -----
  meal(el) {
    const id = el.dataset.id, t = D.today(), was = store.get(t).meals[id];
    store.update(() => { const d = store.day(t); if (was) { delete d.meals[id]; logic.revoke(`meal:${t}:${id}`); } else { d.meals[id] = Date.now(); logic.award(`meal:${t}:${id}`, 10); } });
    ui.vibe(15);
    if (!was) {
      ui.xpFloat(10, el);
      ui.toast('Refeição marcada ✓', { undo: () => store.update(() => { delete store.day(t).meals[id]; logic.revoke(`meal:${t}:${id}`); }) });
      views.checkDayComplete();
    }
  },
  creatine(el) {
    const t = D.today(), was = store.get(t).creatine;
    store.update(() => { store.day(t).creatine = !was; });
    ui.vibe(15);
    if (!was) { ui.toast('💊 Creatina ✓', { undo: () => store.update(() => { store.day(t).creatine = false; }) }); views.checkDayComplete(); }
  },
  dayCreatine(el) { const k = el.dataset.k; store.update(() => { const d = store.day(k); d.creatine = !d.creatine; }); ui.vibe(10); },
  daySleep(el) { const k = el.dataset.k; store.update(() => { const d = store.day(k); d.sleep = !d.sleep; }); ui.vibe(10); },
  extraForm() {
    ui.sheet(`<h2>Comi outra coisa</h2><form data-form="extraAdd">
      <label class="lbl">O quê?</label><input class="inp" name="text" required maxlength="80" placeholder="Ex.: açaí com granola" autofocus>
      <div class="grid2"><label><span class="lbl">kcal (estimado)</span><input class="inp" name="kcal" inputmode="numeric" placeholder="400"></label>
      <label><span class="lbl">Proteína (g)</span><input class="inp" name="prot" inputmode="numeric" placeholder="10"></label></div>
      <button class="btn fire wide mt">Adicionar</button></form>`);
  },
  rmExtra(el) { const id = el.dataset.id, t = D.today(); const d = store.day(t); const i = d.extra.findIndex((x) => x.id === id); if (i < 0) return; const [x] = d.extra.splice(i, 1); store.update(() => {}); ui.toast('Removido', { undo: () => store.update(() => { store.day(t).extra.splice(i, 0, x); }) }); },
  async askNotif() { await notify.ask(); app.render(); },
  testNotif() { notify.local('🔥 Forja', 'Lembretes funcionando!'); },
  mealDel(el) { const i = +el.dataset.i; ui.confirm('Remover refeição?', esc(S().meals[i].name), 'Remover').then((ok) => ok && store.update((s) => s.meals.splice(i, 1))); },
  mealAdd() { store.update((s) => s.meals.push({ id: uid(), time: '18:00', name: 'Nova refeição', desc: '', kcal: 300, prot: 15, optional: true })); },
  mealReset() { ui.confirm('Restaurar cardápio?', 'As refeições voltam ao padrão do plano.', 'Restaurar').then((ok) => ok && store.update((s) => { s.meals = deepClone(DEFAULT_MEALS); })); },

  // ----- treino -----
  pickAB(el) { U.ab = el.dataset.v; app.render(); },
  swapAB() { const t = D.today(), cur = plan.nextAB(t); store.update(() => { store.day(t).ab = cur === 'A' ? 'B' : 'A'; }); },
  startWorkout(el) {
    const ab = el.dataset.ab, s = S();
    if (s.active) { location.hash = '#treino'; return; }
    const w = s.workouts[ab], exs = {};
    for (const e of w.exercises) {
      const l = logic.lastFor(e.id);
      exs[e.id] = Array.from({ length: e.sets }, (_, i) => {
        const ls = l && (l.ex.sets[i] || l.ex.sets[l.ex.sets.length - 1]);
        return { kg: ls && e.unit !== 'sec' ? ls.kg : '', reps: ls ? ls.reps : '', done: false };
      });
    }
    store.update((st) => { st.active = { id: uid(), type: ab, startedAt: Date.now(), ex: exs, open: {}, note: '', rain: false, gym: !!el.dataset.gym }; if (ab !== plan.nextAB()) store.day().ab = ab; }, { render: false });
    U.gymIdx = null;
    if (el.dataset.gym) ui.wake(true);
    if (location.hash !== '#treino') location.hash = '#treino'; else app.render();
    window.scrollTo(0, 0);
    ui.vibe(30);
  },
  setDone(el) {
    const a = S().active; if (!a) return;
    const id = el.dataset.ex, i = +el.dataset.i, set = a.ex[id][i];
    const def = S().workouts[a.type].exercises.find((e) => e.id === id) || {};
    const key = `set:${a.id}:${id}:${i}`;
    if (!set.done) {
      // preenche vazio com o alvo mínimo
      $$(`[data-bind="set"][data-ex="${id}"][data-i="${i}"]`).forEach((inp) => { set[inp.dataset.f] = inp.value; });
      if (set.reps === '' || set.reps == null) set.reps = def.min || 0;
      if (def.unit !== 'sec' && (set.kg === '' || set.kg == null)) set.kg = 0;
      set.done = true; logic.award(key, 2);
      ui.vibe(15); ui.xpFloat(2, el);
      const allDone = a.ex[id].every((x) => x.done);
      // PR na hora
      const best = Math.max(0, ...S().sessions.flatMap((s) => s.exercises.filter((e) => e.exId === id).flatMap((e) => e.sets.filter((z) => z.done).map((z) => (def.unit === 'sec' ? num(z.reps) : num(z.kg))))));
      const v = def.unit === 'sec' ? num(set.reps) : num(set.kg);
      if (best && v > best && !a.prShown?.[id]) { (a.prShown ||= {})[id] = 1; ui.toast(`🏆 PR! ${esc(def.name)}: ${fmt(v, 1)} ${def.unit === 'sec' ? 's' : 'kg'}`, { ms: 4000 }); ui.beep(2, 1040); ui.cheer('pr', `${def.name}: ${fmt(v, 1)} ${def.unit === 'sec' ? 's' : 'kg'}`); }
      else if (allDone) ui.cheer('ex', def.name);
      else if (a.ex[id].filter((z) => !z.done).length === 1) ui.cheer('last');
      else ui.cheer('set', `Série ${i + 1} · ${def.unit === 'sec' ? `${num(set.reps)}s` : `${fmt(num(set.kg), 1)} kg × ${num(set.reps)}`}`);
      timer.start(def.rest || 60, allDone ? 'Descanso · próximo exercício' : `Descanso · ${def.name || ''}`);
      if (allDone && a.gym) { const defs = S().workouts[a.type].exercises.filter((e) => a.ex[e.id] && (!e.optional || a.open[e.id])); if (U.gymIdx < defs.length - 1) U.gymIdx++; }
    } else { set.done = false; logic.revoke(key); timer.stop(false); }
    store.update(() => {});
  },
  addSet(el) { const a = S().active, id = el.dataset.ex, arr = a.ex[id]; const l = arr[arr.length - 1] || {}; store.update(() => { arr.push({ kg: l.kg || '', reps: l.reps || '', done: false }); }); },
  rmSet(el) { const a = S().active, id = el.dataset.ex, arr = a.ex[id]; if (arr.length < 2) return; store.update(() => { const x = arr.pop(); if (x.done) logic.revoke(`set:${a.id}:${id}:${arr.length}`); }); },
  toggleOpt(el) { const a = S().active, id = el.dataset.ex; store.update(() => { a.open[id] = !a.open[id]; }); },
  applySug(el) { const a = S().active, id = el.dataset.ex, kg = el.dataset.kg; store.update(() => { a.ex[id].forEach((x) => { if (!x.done) x.kg = kg; }); }); ui.toast(`Carga ajustada para ${kg} kg`); },
  gymMode() { const a = S().active; store.update(() => { a.gym = !a.gym; }); U.gymIdx = null; ui.wake(a.gym); window.scrollTo(0, 0); },
  gymNav(el) { U.gymIdx = (U.gymIdx || 0) + Number(el.dataset.d); app.render(); window.scrollTo(0, 0); },
  async cancelWorkout() {
    if (!(await ui.confirm('Cancelar treino?', 'As séries marcadas desta sessão serão descartadas.', 'Descartar'))) return;
    const a = S().active;
    store.update((s) => { logic.revokePrefix(`set:${a.id}`); if (a.gym) ui.wake(false); s.active = null; });
    timer.stop(false);
  },
  async finishWorkout() {
    const s = S(), a = s.active; if (!a) return;
    const w = s.workouts[a.type];
    const exs = w.exercises.filter((e) => a.ex[e.id] && a.ex[e.id].some((x) => x.done)).map((e) => ({ exId: e.id, name: e.name, unit: e.unit, sets: a.ex[e.id].map((x) => ({ kg: num(x.kg), reps: num(x.reps), done: !!x.done })) }));
    if (!exs.length) { if (await ui.confirm('Nenhuma série marcada', 'Quer descartar este treino?', 'Descartar')) { store.update((st) => { st.active = null; }); } return; }
    const pending = w.exercises.filter((e) => !e.optional && a.ex[e.id] && a.ex[e.id].some((x) => !x.done)).length;
    if (pending && !(await ui.confirm('Finalizar mesmo assim?', `Ainda há ${pending} exercício(s) com séries em aberto.`, 'Finalizar', false))) return;
    const end = Date.now();
    const sess = { id: a.id, date: D.key(new Date(a.startedAt)), type: a.type, startedAt: a.startedAt, endedAt: end, duration: Math.round((end - a.startedAt) / 1000), exercises: exs, volume: Math.round(sum(exs.filter((e) => e.unit !== 'sec'), (e) => sum(e.sets.filter((x) => x.done), (x) => x.kg * x.reps))), note: a.note || '', rain: !!a.rain };
    const prevSame = [...s.sessions].filter((x) => x.type === a.type).sort((x, y) => y.endedAt - x.endedAt)[0];
    const backup = deepClone(a);
    if (a.gym) ui.wake(false);
    timer.stop(false);
    store.update((st) => { st.sessions.push(sess); st.active = null; logic.award(`ws:${sess.id}`, 50); });
    const prs = logic.prs().filter((p) => p.sessionId === sess.id);
    const setsDone = sum(exs, (e) => e.sets.filter((x) => x.done).length);
    const diff = prevSame && prevSame.volume ? (sess.volume - prevSame.volume) / prevSame.volume : null;
    ui.confetti(); ui.beep(3, 784); ui.vibe([50, 50, 50]);
    ui.sheet(`<div class="center">${mascot('fire', 96)}<h2>Treino ${sess.type} concluído!</h2><p class="muted">+${50 + setsDone * 2} XP</p></div>
      <div class="grid3 mt"><div class="kpi"><b>${D.durLong(sess.duration)}</b><span>duração</span></div><div class="kpi"><b>${fmt(sess.volume)}</b><span>kg volume</span></div><div class="kpi"><b>${setsDone}</b><span>séries</span></div></div>
      ${diff != null ? `<p class="center delta ${diff >= 0 ? 'up' : 'down'} mt-s">${diff >= 0 ? '↑' : '↓'} ${fmt(Math.abs(diff) * 100)}% de volume vs último Treino ${sess.type}</p>` : '<p class="center small muted mt-s">Primeiro Treino ' + sess.type + ' registrado — é a sua base.</p>'}
      ${prs.length ? `<h3 class="mt">Recordes da sessão</h3>${prs.map((p) => `<p><span class="tag pr">PR!</span> ${esc(p.name)}: ${fmt(p.prev, 1)} → <b>${fmt(p.value, 1)} ${p.unit}</b></p>`).join('')}` : ''}
      <p class="small muted mt">Agora: refeição com proteína. ${plan.runFor()?.type === 'Pós-academia' ? 'Trote leve de 10 min é opcional.' : ''}</p>
      <button class="btn fire wide big mt" data-act="closeSheet">Fechar</button>`, { cls: 'celebrate' });
    ui.toast('Treino salvo ✓', { undo: () => { ui.closeSheet(true); store.update((st) => { st.sessions = st.sessions.filter((x) => x.id !== sess.id); logic.revoke(`ws:${sess.id}`); st.active = backup; }); } });
    views.checkDayComplete();
  },
  sessionDetail(el) {
    const se = S().sessions.find((x) => x.id === el.dataset.id); if (!se) return;
    ui.sheet(`<h2>Treino ${se.type}</h2><p class="muted">${D.long(se.date)} · ${D.hm(se.startedAt)} · ${D.durLong(se.duration)} · ${fmt(se.volume)} kg</p>
      ${se.exercises.map((e) => `<div class="det-ex"><b>${esc(e.name)}</b><p class="small">${e.sets.filter((x) => x.done).map((x) => (e.unit === 'sec' ? `${x.reps}s` : `${fmt(x.kg, 1)}×${x.reps}`)).join(' · ')}</p></div>`).join('')}
      ${se.note ? `<p class="note">📝 ${esc(se.note)}</p>` : ''}${se.rain ? '<p>🌧️ Treinou na chuva</p>' : ''}
      <button class="btn danger wide mt" data-act="sessionDel" data-id="${se.id}">${icon('trash')} Excluir treino</button>`, { cls: 'tall' });
  },
  async sessionDel(el) {
    const id = el.dataset.id;
    if (!(await ui.confirm('Excluir treino?', 'Isso remove a sessão e o XP dela. Não dá para desfazer.', 'Excluir'))) return;
    store.update((s) => { s.sessions = s.sessions.filter((x) => x.id !== id); logic.revoke(`ws:${id}`); logic.revokePrefix(`set:${id}`); });
    ui.toast('Treino excluído');
  },
  editAB(el) { U.editAB = el.dataset.v; app.render(); },
  exMove(el) { const i = +el.dataset.i, d = +el.dataset.d, arr = S().workouts[U.editAB].exercises; store.update(() => { [arr[i], arr[i + d]] = [arr[i + d], arr[i]]; }); },
  async exDel(el) { const i = +el.dataset.i, arr = S().workouts[U.editAB].exercises; if (await ui.confirm('Remover exercício?', esc(arr[i].name), 'Remover')) store.update(() => arr.splice(i, 1)); },
  exAdd() { store.update((s) => s.workouts[U.editAB].exercises.push(ex(`${U.editAB.toLowerCase()}${uid()}`, 'Novo exercício', 3, 10, 12, 60))); setTimeout(() => window.scrollTo(0, document.body.scrollHeight), 50); },
  async wReset() { if (await ui.confirm(`Restaurar Treino ${U.editAB}?`, 'A lista volta ao padrão do plano (o histórico é mantido).', 'Restaurar')) store.update((s) => { s.workouts[U.editAB] = deepClone(DEFAULT_WORKOUTS[U.editAB]); }); },
  howTo(el) {
    const id = el.dataset.id, m = moves.get(id);
    const e = Object.values(S().workouts).flatMap((w) => w.exercises).find((x) => x.id === id);
    if (!m || !e) return;
    const q = encodeURIComponent(`${e.name.replace(/\(.*?\)/g, '')} execução correta`);
    ui.sheet(`<h2>${esc(e.name)}</h2>
      <div class="mv-box mt-s">${moves.svg(id, 300)}</div>
      <div class="mv-meta small"><div><b>Aparelho</b><span>${esc(m.machine)}</span></div><div><b>Trabalha</b><span>${esc(m.muscles)} <span class="muted">(em laranja)</span></span></div><div><b>Séries</b><span>${exTarget(e)} · descanso ${e.rest}s</span></div></div>
      ${e.tip ? `<p class="note">💡 ${esc(e.tip)}</p>` : ''}
      <p class="small muted mt-s">${m.hold ? 'Segure a posição pelo tempo indicado, respirando.' : 'Suba em ~1 s, segure um instante e desça devagar (~2 s).'} Dúvida na máquina? Pergunte ao instrutor.</p>
      <a class="btn ghost wide mt" href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener">▶ Ver vídeo no YouTube</a>`);
  },
  plateCalc() {
    ui.sheet(`<h2>Calculadora de anilhas</h2>
      <div class="grid2"><label><span class="lbl">Carga alvo (kg)</span><input class="inp" id="pcT" inputmode="decimal" placeholder="60" data-bind="plate" autofocus></label>
      <label><span class="lbl">Barra</span><select class="inp" id="pcB" data-bind="plate"><option value="20">Olímpica 20 kg</option><option value="15">15 kg</option><option value="10">W / curta 10 kg</option><option value="0">Sem barra</option></select></label></div>
      <div id="pcOut" class="pc-out muted small">Digite a carga total para ver as anilhas de cada lado.</div>
      <h3 class="mt">Ou some as anilhas (por lado)</h3>
      <div class="plates">${[25, 20, 15, 10, 5, 2.5, 1.25].map((p) => `<label class="plate-in"><span>${fmt(p, p % 1 ? 2 : 0)}</span><input class="inp" inputmode="numeric" data-bind="plate" data-p="${p}" value="0" aria-label="Anilhas de ${p} kg por lado"></label>`).join('')}</div>
      <p class="pc-sum">Total: <b id="pcSum">20 kg</b></p>`);
  },

  // ----- corrida -----
  runForm(el) { views.runForm({ type: el.dataset.type }); },
  runType(el) { U.runType = el.dataset.v; $('#runTypeSeg').innerHTML = seg([['Z2', 'Z2'], ['Intervalado', 'Intervalado'], ['Pós-academia', 'Pós'], ['Livre', 'Livre']], U.runType, 'runType'); },
  rpe(el) { U.rpe = +el.dataset.v; $$('#rpeRow .rpe-b').forEach((b) => b.classList.toggle('on', +b.dataset.v === U.rpe)); ui.vibe(8); },
  feel(el) { U.feel = +el.dataset.v; $$('#feelRow .feel-b').forEach((b) => b.classList.toggle('on', +b.dataset.v === U.feel)); ui.vibe(8); },
  saveRun(el) {
    const km = num($('#rKm').value), sec = Math.round(num($('#rMin').value) * 60 + num($('#rSec').value));
    if (!sec) { ui.toast('Informe a duração da corrida.', { type: 'err' }); $('#rMin').focus(); return; }
    const r = { id: uid(), ts: Date.now(), date: $('#rDate').value || D.today(), type: U.runType, km, sec, rpe: U.rpe, feel: U.feel, pain: $('#rPain').checked, painWhere: $('#rPainWhere').value.trim(), note: $('#rNote').value.trim(), fullInterval: el.dataset.full === '1' && U.runType === 'Intervalado' };
    const before = logic.bests().runs[r.type];
    ui.closeSheet(true);
    store.update((s) => { s.runs.push(r); logic.award(`run:${r.id}`, 40); });
    ui.vibe(30); ui.xpFloat(40, el);
    if (before && km && sec / km < before.value) { ui.toast(`🏆 PR de pace ${r.type}: ${paceStr(sec / km)}!`, { ms: 4500 }); ui.confetti(); }
    else ui.toast('Corrida salva ✓ +40 XP', { undo: () => store.update((s) => { s.runs = s.runs.filter((x) => x.id !== r.id); logic.revoke(`run:${r.id}`); }) });
    if (r.pain) setTimeout(() => ui.toast('🩹 Dor aguda e pontual = descanso. Se persistir, reduza a corrida e procure avaliação.', { ms: 6000 }), 600);
    views.checkDayComplete();
  },
  runDetail(el) {
    const r = S().runs.find((x) => x.id === el.dataset.id); if (!r) return;
    ui.sheet(`<h2>${r.type} · ${D.short(r.date)}</h2>
      <div class="grid3 mt"><div class="kpi"><b>${r.km ? fmt(r.km, 2) : '—'}</b><span>km</span></div><div class="kpi"><b>${D.dur(r.sec)}</b><span>tempo</span></div><div class="kpi"><b>${r.km ? paceStr(r.sec / r.km) : '—'}</b><span>pace</span></div></div>
      <p class="mt">Esforço <b>${r.rpe}/10</b> · Sensação ${feelEmoji[(r.feel || 3) - 1]}${r.fullInterval ? ' · ⚡ intervalado completo' : ''}</p>
      ${r.pain ? `<p class="warn">🩹 Dor${r.painWhere ? `: ${esc(r.painWhere)}` : ''}</p>` : ''}${r.note ? `<p class="note">📝 ${esc(r.note)}</p>` : ''}
      <button class="btn danger wide mt" data-act="runDel" data-id="${r.id}">${icon('trash')} Excluir corrida</button>`);
  },
  async runDel(el) { const id = el.dataset.id; if (!(await ui.confirm('Excluir corrida?', 'Remove o registro e o XP.', 'Excluir'))) return; store.update((s) => { s.runs = s.runs.filter((x) => x.id !== id); logic.revoke(`run:${id}`); }); },
  warmup(el) { store.update((s) => { s.profile.warmup = +el.dataset.v; }); },
  openInterval() { const p = plan.phase(); itimer.open(p.int, S().profile.warmup || 5); },
  itimerClose() { ui.confirm('Parar o timer?', 'O intervalado em andamento será encerrado.', 'Parar').then((ok) => ok && itimer.close()); },
  itimerPause() { itimer.pause(); },
  itimerSkip() { itimer.skip(); },

  // ----- peso / medidas -----
  weightForm() {
    const last = [...S().weights].sort((a, b) => b.date.localeCompare(a.date))[0];
    ui.sheet(`<h2>Registrar peso</h2><form data-form="weightAdd">
      <div class="grid2"><label><span class="lbl">Data</span><input class="inp" type="date" name="date" value="${D.today()}" max="${D.today()}"></label>
      <label><span class="lbl">Peso (kg)</span><input class="inp" name="kg" inputmode="decimal" placeholder="${last ? fmt(last.kg, 1) : '50'}" required autofocus></label></div>
      <p class="small muted mt-s">Mesmo dia da semana, em jejum, depois do banheiro.</p>
      <button class="btn fire wide mt">Salvar</button></form>`);
  },
  async weightDel(el) { const d = el.dataset.d; if (await ui.confirm('Apagar pesagem?', D.full(d), 'Apagar')) store.update((s) => { s.weights = s.weights.filter((w) => w.date !== d); }); },
  measureForm() {
    ui.sheet(`<h2>Medidas (cm)</h2><form data-form="measureAdd">
      <label class="lbl">Data</label><input class="inp" type="date" name="date" value="${D.today()}">
      <div class="grid3"><label><span class="lbl">Cintura</span><input class="inp" name="waist" inputmode="decimal"></label><label><span class="lbl">Peito</span><input class="inp" name="chest" inputmode="decimal"></label><label><span class="lbl">Braço</span><input class="inp" name="arm" inputmode="decimal"></label></div>
      <button class="btn fire wide mt">Salvar</button></form>`);
  },
  measureDel(el) { const id = el.dataset.id; store.update((s) => { s.measures = s.measures.filter((m) => m.id !== id); }); },
  review(el) { const c = el.dataset.c, i = +el.dataset.i; store.update((s) => { const r = (s.reviews[c] ||= []); r[i] = !r[i]; }); ui.vibe(12); },
  calNav(el) { U.calMonth = el.dataset.m; app.render(); },

  // ----- semana -----
  goalToggle(el) { const ws = D.weekStart(), g = S().weeks[ws].goals.find((x) => x.id === el.dataset.id); store.update(() => { g.done = !g.done; }); ui.vibe(15); if (g.done) ui.toast('Meta concluída ✓', { undo: () => store.update(() => { g.done = false; }) }); },
  goalDel(el) { const ws = D.weekStart(), w = S().weeks[ws]; store.update(() => { w.goals = w.goals.filter((x) => x.id !== el.dataset.id); }); },
  goalPostpone(el) {
    const ws = D.weekStart(), nws = D.add(ws, 7), w = S().weeks[ws];
    const g = w.goals.find((x) => x.id === el.dataset.id);
    store.update((s) => { w.goals = w.goals.filter((x) => x !== g); const n = (s.weeks[nws] ||= {}); (n.goals ||= []).push({ ...g, id: uid() }); });
    ui.toast('Meta adiada para a próxima semana');
  },
  weekClose(el) { views.weekClose(el.dataset.ws); },
  weekDone(el) {
    const ws = el.dataset.ws, st = logic.weekStats(ws);
    const past = D.diff(D.today(), D.add(ws, 6)) >= 0 || (D.dow(D.today()) === 0 && new Date().getHours() >= 18);
    ui.closeSheet(true);
    if (!past) return;
    store.update((s) => {
      const w = (s.weeks[ws] ||= {});
      w.score = st.score; w.closedAt = Date.now();
      if (st.score >= 75) logic.award(`week:${ws}`, 150);
    });
    ui.toast(st.score >= 75 ? `Semana fechada com ${st.score} — +150 XP 🔥` : `Semana fechada: ${st.score}. Próxima é nova chance.`);
    if (st.score >= 75) ui.confetti();
  },
  shareWeek(el) { const ws = el.dataset.ws; shareWeekCard(logic.weekStats(ws), ws); },

  // ----- conquistas -----
  badgeInfo(el) {
    const b = logic.BADGES.find((x) => x.id === el.dataset.id), at = S().badges[b.id];
    ui.sheet(`<div class="center">${badgeSvg(b, !at)}<h2>${esc(b.name)}</h2><p class="muted">${esc(b.hint)}</p><p class="small mt-s">${at ? `Desbloqueada em ${new Date(at).toLocaleDateString('pt-BR')}` : '🔒 Ainda bloqueada'}</p></div>`);
  },
  rainDay() {
    const t = D.today();
    if (!logic.sessionsOn(t).length && !logic.runsOn(t).length && !S().active) { ui.toast('Registre o treino ou a corrida de hoje primeiro 😉'); return; }
    store.update(() => { const d = store.day(t); d.rain = !d.rain; });
  },

  // ----- config -----
  recalcGoals() {
    const v = (id) => num($(`#${id}`).value), p = S().profile;
    const last = [...S().weights].sort((a, b) => b.date.localeCompare(a.date))[0];
    const g = suggestGoals({ sex: p.sex, age: v('cAge') || p.age, height: v('cHeight') || p.height, weight: last ? last.kg : v('cStartW') || p.startWeight });
    $('#cKcal').value = g.kcal; $('#cProt').value = g.protein; $('#cWater').value = g.water; $('#cWaterT').value = g.waterTrain;
    ui.toast('Metas recalculadas pelo peso atual. Toque em Salvar.');
  },
  saveProfile() {
    const v = (id) => $(`#${id}`).value;
    const startDate = v('cStart') || D.today();
    store.update((s) => {
      const p = s.profile;
      p.name = v('cName').trim() || p.name; p.age = num(v('cAge')) || p.age; p.height = num(v('cHeight')) || p.height;
      p.startWeight = num(v('cStartW')) || p.startWeight; p.kcal = num(v('cKcal')) || p.kcal; p.protein = num(v('cProt')) || p.protein;
      p.water = num(v('cWater')) || p.water; p.waterTrain = num(v('cWaterT')) || p.waterTrain; p.startDate = startDate; p.warmup = clamp(num(v('cWarm')) || 5, 1, 20);
    });
    ui.toast('Salvo ✓');
  },
  theme() { store.update((s) => { s.profile.theme = s.profile.theme === 'light' ? 'dark' : 'light'; }); app.applyTheme(); },
  exportData() { store.export(); ui.toast('Backup exportado ✓'); },
  async wipe() {
    if (!(await ui.confirm('Apagar TODOS os dados?', 'Treinos, corridas, dieta, peso, XP e medalhas deste aparelho.', 'Apagar'))) return;
    if (!(await ui.confirm('Tem certeza absoluta?', 'Não dá para desfazer. Exporte um backup antes, se quiser.', 'Sim, apagar tudo'))) return;
    store.reset(); sync.cfg.lastSyncAt = 0; sync.saveCfg(); location.hash = '#hoje'; location.reload();
  },
  async syncConnect(el) {
    const tok = $('#sTok').value.trim();
    if (tok.length < 20) { ui.toast('Cole o token do GitHub.', { type: 'err' }); return; }
    el.disabled = true; el.textContent = 'Conectando…';
    try { await sync.connect(tok); ui.toast(`☁ Conectado como ${esc(sync.cfg.user)}`); app.render(); sync.run({ manual: true }); }
    catch (e) { sync.cfg = {}; sync.saveCfg(); ui.toast(`Não conectou: ${esc(e.message)}`, { type: 'err', ms: 5000 }); el.disabled = false; el.textContent = 'Conectar'; }
  },
  syncNow() { sync.run({ manual: true }); },
  async syncLogout() { if (await ui.confirm('Sair da nuvem?', 'Os dados continuam neste aparelho; só para de sincronizar.', 'Sair', false)) { sync.logout(); app.render(); } },

  // ----- onboarding -----
  onbSex(el) { S().profile.sex = el.dataset.v; $$('#oSex button').forEach((b) => b.classList.toggle('on', b === el)); },
  onb(el) {
    const s = +el.dataset.s, p = S().profile;
    if ($('#oName')) {
      p.name = $('#oName').value.trim(); p.age = num($('#oAge').value) || p.age; p.height = num($('#oH').value) || p.height; p.startWeight = num($('#oW').value) || p.startWeight;
      Object.assign(p, suggestGoals({ sex: p.sex, age: p.age, height: p.height, weight: p.startWeight }));
    }
    if ($('#oKcal')) { p.kcal = num($('#oKcal').value) || p.kcal; p.protein = num($('#oProt').value) || p.protein; p.water = num($('#oWater').value) || p.water; p.waterTrain = num($('#oWaterT').value) || p.waterTrain; p.startDate = $('#oStart').value || p.startDate; }
    if (s > 2) S().weights = S().weights.filter((w) => w.date !== p.startDate).concat({ date: p.startDate, kg: p.startWeight });
    store.save();
    if (s > 2) { p.onboarded = true; store.save(); $('#onb').remove(); app.render(); ui.confetti(1200); return; }
    $('#onb').innerHTML = views.onboarding(s);
  },
};

// formulários simples
const forms = {
  goalAdd(f) {
    const text = f.g.value.trim(); if (!text) return;
    const ws = D.weekStart();
    store.update((s) => { const w = (s.weeks[ws] ||= {}); (w.goals ||= []).push({ id: uid(), text, done: false }); });
  },
  extraAdd(f) {
    const x = { id: uid(), text: f.text.value.trim(), kcal: num(f.kcal.value), prot: num(f.prot.value) };
    if (!x.text) return;
    ui.closeSheet(true);
    store.update(() => { (store.day().extra ||= []).push(x); });
    ui.toast('Adicionado ✓');
  },
  weightAdd(f) {
    const kg = num(f.kg.value), date = f.date.value || D.today();
    if (kg < 25 || kg > 250) { ui.toast('Peso inválido', { type: 'err' }); return; }
    ui.closeSheet(true);
    store.update((s) => { s.weights = s.weights.filter((w) => w.date !== date); s.weights.push({ date, kg }); });
    const sorted = [...S().weights].sort((a, b) => a.date.localeCompare(b.date));
    const n = sorted.length;
    if (n >= 3 && sorted[n - 1].kg < sorted[n - 2].kg && sorted[n - 2].kg < sorted[n - 3].kg) ui.toast('⚠ Peso caiu 2 pesagens seguidas: corte a corrida de sexta e coma mais.', { ms: 7000 });
    else ui.toast(`Peso salvo: ${fmt(kg, 1)} kg ✓`);
  },
  measureAdd(f) {
    const m = { id: uid(), date: f.date.value || D.today(), waist: num(f.waist.value) || null, chest: num(f.chest.value) || null, arm: num(f.arm.value) || null };
    ui.closeSheet(true);
    store.update((s) => s.measures.push(m));
  },
};

// liga inputs ao estado sem re-renderizar (não perde o foco)
let _saveT = null;
const lazySave = () => { clearTimeout(_saveT); _saveT = setTimeout(() => store.save(), 400); };
const binders = {
  set(el) { const a = S().active; if (!a) return; const x = a.ex[el.dataset.ex]?.[+el.dataset.i]; if (x) { x[el.dataset.f] = el.value.replace(',', '.'); lazySave(); } },
  snote(el) { S().active.note = el.value; lazySave(); },
  srain(el) { S().active.rain = el.checked; lazySave(); },
  histQ(el) { U.histQ = el.value; const q = U.histQ.trim().toLowerCase(); let list = [...S().sessions].sort((a, b) => b.endedAt - a.endedAt); if (q) list = list.filter((s) => s.date.includes(q) || D.short(s.date).includes(q) || D.full(s.date).includes(q) || s.exercises.some((e) => e.name.toLowerCase().includes(q)) || `treino ${s.type}`.toLowerCase().includes(q)); $('#histList').innerHTML = views.historyList(list); },
  wname(el) { S().workouts[U.editAB].name = el.value; lazySave(); },
  exf(el) {
    const e = S().workouts[U.editAB].exercises[+el.dataset.i], f = el.dataset.f;
    if (f === 'optional' || f === 'each') e[f] = el.checked;
    else if (f === 'timed') e.unit = el.checked ? 'sec' : 'reps';
    else if (['sets', 'min', 'max', 'rest'].includes(f)) e[f] = Math.max(f === 'rest' ? 0 : 1, Math.round(num(el.value)));
    else e[f] = el.value;
    lazySave();
  },
  mealf(el) {
    const m = S().meals[+el.dataset.i], f = el.dataset.f;
    if (f === 'optional') m.optional = el.checked; else if (f === 'kcal' || f === 'prot') m[f] = num(el.value); else m[f] = el.value;
    lazySave();
  },
  refl(el) { const w = (S().weeks[el.dataset.ws] ||= {}); (w.reflection ||= {})[el.dataset.f] = el.value; lazySave(); },
  loadEx(el) { U.loadEx = el.value; app.render(); },
  pace() { const km = num($('#rKm').value), sec = num($('#rMin').value) * 60 + num($('#rSec').value); $('#rPace').textContent = km && sec ? `pace ${paceStr(sec / km)}` : 'pace —'; },
  painToggle(el) { $('#rPainWhere').classList.toggle('hidden', !el.checked); },
  plate() {
    const bar_ = num($('#pcB').value), target = num($('#pcT').value), out = $('#pcOut');
    if (target) {
      let side = (target - bar_) / 2; const res = [];
      if (side < 0) out.innerHTML = 'Carga menor que a barra.';
      else { for (const p of [25, 20, 15, 10, 5, 2.5, 1.25]) { const n = Math.floor((side + 1e-9) / p); if (n) { res.push(`${n}× ${fmt(p, p % 1 ? 2 : 0)}`); side -= n * p; } }
        out.innerHTML = `<b>Cada lado:</b> ${res.join(' + ') || 'nada'}${side > 0.01 ? ` <span class="muted">(sobra ${fmt(side * 2, 2)} kg)</span>` : ''}`; }
    }
    let tot = bar_;
    $$('[data-p]').forEach((i) => { tot += 2 * num(i.value) * num(i.dataset.p); });
    $('#pcSum').textContent = `${fmt(tot, 2)} kg`;
  },
  importFile(el) {
    const file = el.files[0]; if (!file) return;
    const rd = new FileReader();
    rd.onload = async () => {
      try {
        const st = store.validate(JSON.parse(rd.result));
        if (!(await ui.confirm('Importar backup?', `Isso substitui TODOS os dados atuais por ${esc(file.name)}.`, 'Importar'))) return;
        store.replace(st); logic._lastLevel = null; logic.afterChange(); app.applyTheme(); app.render(); ui.toast('Backup importado ✓');
      } catch (e) { ui.toast(`Backup inválido: ${esc(e.message)}`, { type: 'err', ms: 5000 }); }
      el.value = '';
    };
    rd.readAsText(file);
  },
};

// dia inteiro concluído → confete (uma vez por dia)
views.checkDayComplete = () => {
  const t = D.today(), d = store.get(t);
  if (logic.dayComplete(t) && !d.celebrated) {
    store.day(t).celebrated = true; store.save();
    setTimeout(() => { ui.confetti(1500); ui.toast('🔥 Dia concluído! Tudo feito hoje.', { ms: 4000 }); ui.vibe([40, 40, 80]); }, 350);
  }
};
