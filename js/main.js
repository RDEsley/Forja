'use strict';
/* ============================================================
   FORJA — roteamento por hash, render, eventos e inicialização
   ============================================================ */

const APP_VERSION = '1.6.1';

const ROUTES = {
  hoje: { tab: 'hoje', view: 'hoje' },
  treino: { tab: 'treino', view: 'treino' },
  corrida: { tab: 'corrida', view: 'corrida' },
  dieta: { tab: 'dieta', view: 'dieta' },
  semana: { tab: 'evo', view: 'semana' },
  progresso: { tab: 'evo', view: 'progresso' },
  conquistas: { tab: 'evo', view: 'conquistas' },
  config: { tab: '', view: 'config' },
};
const TABS = [
  ['hoje', 'Hoje', 'home', '#hoje'], ['treino', 'Treino', 'gym', '#treino'], ['corrida', 'Corrida', 'run', '#corrida'],
  ['dieta', 'Dieta', 'food', '#dieta'], ['evo', 'Evolução', 'chart', '#semana'],
];

const app = {
  route: null, sub: null, _lastKey: '',

  parse() {
    const h = location.hash.replace(/^#\/?/, '');
    const [r, sub] = h.split('/');
    return ROUTES[r] ? { r, sub: sub || null } : { r: 'hoje', sub: null };
  },

  // renderiza apenas a aba ativa
  render() {
    const { r, sub } = app.parse();
    const key = `${r}/${sub}`;
    const changed = key !== app._lastKey;
    const y = window.scrollY;
    const v = $('#view');
    try { v.innerHTML = views[ROUTES[r].view](sub); }
    catch (e) { console.error(e); v.innerHTML = `<div class="card"><h2>Ops, algo quebrou nesta tela</h2><p class="small muted">${esc(e.message)}</p><button class="btn fire mt" onclick="location.hash='#hoje';location.reload()">Recarregar</button></div>`; }
    if (changed) { v.classList.remove('enter'); void v.offsetWidth; v.classList.add('enter'); window.scrollTo(0, 0); }
    else window.scrollTo(0, y);
    app._lastKey = key; app.route = r; app.sub = sub;
    $$('.tab').forEach((t) => { const on = t.dataset.tab === ROUTES[r].tab; t.classList.toggle('on', on); on ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current'); });
    app.renderTop();
    app.tick();
  },

  renderTop() {
    const lv = logic.level();
    const st = sync.ready() ? sync.status : 'off';
    const cloudCls = { ok: 'ok', idle: 'ok', syncing: 'spin', error: 'bad', offline: 'off', off: 'none' }[st] || 'none';
    $('#topLvl').innerHTML = `<span class="lv-badge">${lv.idx + 1}</span><span class="lv-txt">${esc(lv.name)}</span>`;
    $('#topCloud').className = `iconbtn cloud ${cloudCls}`;
    $('#topCloud').setAttribute('aria-label', st === 'off' ? 'Nuvem desligada' : `Nuvem: ${st}`);
  },

  applyTheme() {
    const light = store.state.profile.theme === 'light';
    document.documentElement.classList.toggle('light', light);
    $('meta[name="theme-color"]').setAttribute('content', light ? '#f4efe6' : '#0e0f14');
  },

  // atualiza relógios (duração do treino, contagem até a próxima refeição)
  tick() {
    $$('[data-elapsed]').forEach((el) => { el.textContent = D.dur((Date.now() - +el.dataset.elapsed) / 1000); });
    $$('[data-countdown]').forEach((el) => {
      const now = new Date(), m = now.getHours() * 60 + now.getMinutes(), diff = D.minOfDay(el.dataset.countdown) - m;
      el.textContent = diff > 0 ? ` · em ${diff >= 60 ? `${Math.floor(diff / 60)}h${pad(diff % 60)}` : `${diff} min`}` : diff > -30 ? ' · agora!' : '';
    });
  },

  // fechamento automático: domingo à noite ou ao abrir numa semana nova
  maybeWeekClose() {
    const s = store.state, t = D.today(), ws = D.weekStart(t), prev = D.add(ws, -7);
    if ($('.sheet-wrap') || $('#onb')) return;
    const hasData = (w) => logic.weekStats(w).elapsed.some((k) => logic.sessionsOn(k).length || logic.runsOn(k).length || logic.mealsDone(k));
    if (D.diff(prev, s.profile.startDate) >= -6 && !s.weeks[prev]?.closedAt && !s.weeks[prev]?.shownAt && hasData(prev)) return views.weekClose(prev, true);
    if (D.dow(t) === 0 && new Date().getHours() >= 19 && !s.weeks[ws]?.closedAt && !s.weeks[ws]?.shownAt && hasData(ws)) return views.weekClose(ws, true);
  },

  shell() {
    $('#nav').innerHTML = TABS.map(([id, label, ic, href]) => `<a class="tab" data-tab="${id}" href="${href}">${icon(ic)}<span>${label}</span></a>`).join('');
  },

  async init() {
    store.load();
    if (!store.ok) setTimeout(() => ui.toast('⚠ Armazenamento local indisponível: seus dados não serão salvos. Saia do modo anônimo.', { type: 'err', ms: 8000 }), 500);
    sync.load();
    app.applyTheme();
    app.shell();
    logic._lastLevel = logic.level().idx;
    logic.afterChange();
    window.addEventListener('hashchange', () => { ui.closeSheet(true); app.render(); });
    app.render();

    if (!store.state.profile.onboarded) {
      const o = document.createElement('div'); o.id = 'onb'; o.className = 'onb-wrap'; o.innerHTML = views.onboarding(0); document.body.appendChild(o);
    } else setTimeout(app.maybeWeekClose, 800);

    // relógio: timers na tela + lembretes + virada do dia
    let day = D.today();
    setInterval(() => {
      app.tick();
      if (D.today() !== day) { day = D.today(); logic.afterChange(); app.render(); }
    }, 1000);
    setInterval(() => notify.check(), 30000); setTimeout(() => notify.check(), 3000);

    // sincronização
    window.addEventListener('online', () => sync.run());
    window.addEventListener('offline', () => sync.ready() && sync.setStatus('offline'));
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') { if (D.today() !== day) { day = D.today(); app.render(); } sync.run(); notify.check(); if (store.state.active?.gym) ui.wake(true); }
      else if (sync.ready()) { clearTimeout(sync._t); sync.run(); }
    });
    if (sync.ready()) setTimeout(() => sync.run(), 1200);

    app.registerSW();
  },

  registerSW() {
    if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
    navigator.serviceWorker.register('sw.js').then((reg) => {
      const offer = (w) => {
        const b = $('#updateBar'); b.hidden = false;
        b.onclick = () => { w.postMessage('SKIP_WAITING'); b.textContent = 'Atualizando…'; };
      };
      if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        nw && nw.addEventListener('statechange', () => { if (nw.state === 'installed' && navigator.serviceWorker.controller) offer(nw); });
      });
      // procura versão nova a cada 30 min e sempre que o app volta para a tela
      // (app instalado costuma ser retomado, não recarregado)
      const check = () => reg.update().catch(() => {});
      setInterval(check, 30 * 60 * 1000);
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
    }).catch((e) => console.warn('SW', e));
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded) { reloaded = true; location.reload(); } });
  },
};

// ---------- delegação de eventos ----------
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.act];
  if (fn) { e.preventDefault(); fn(el, e); }
});
document.addEventListener('input', (e) => {
  const el = e.target.closest('[data-bind]');
  if (el && binders[el.dataset.bind] && el.type !== 'checkbox' && el.type !== 'file' && el.tagName !== 'SELECT') binders[el.dataset.bind](el, e);
});
document.addEventListener('change', (e) => {
  const el = e.target.closest('[data-bind]');
  if (el && binders[el.dataset.bind] && (el.type === 'checkbox' || el.type === 'file' || el.tagName === 'SELECT')) binders[el.dataset.bind](el, e);
});
document.addEventListener('submit', (e) => {
  const f = e.target.closest('[data-form]');
  if (f && forms[f.dataset.form]) { e.preventDefault(); forms[f.dataset.form](f); }
});
// selecionar tudo ao focar input numérico (digitar carga mais rápido)
document.addEventListener('focusin', (e) => { const el = e.target; if (el.matches && el.matches('input[inputmode]')) setTimeout(() => el.select && el.select(), 0); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') ui.closeSheet(); });

// botões fixos do topo e do timer de descanso
document.addEventListener('DOMContentLoaded', () => {
  $('#rbAdd').onclick = () => timer.add(15);
  $('#rbSkip').onclick = () => timer.stop(false);
  app.init();
});
