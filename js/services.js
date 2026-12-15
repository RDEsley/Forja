'use strict';
/* ============================================================
   FORJA — lembretes (notificações) e sincronização na nuvem
   ============================================================ */

// ---------- notificações locais ----------
const notify = {
  supported: () => 'Notification' in window,
  enabled: () => notify.supported() && Notification.permission === 'granted' && store.state.profile.reminders !== false,
  async ask() {
    if (!notify.supported()) { ui.toast('Este navegador não suporta notificações.', { type: 'err' }); return false; }
    const p = await Notification.requestPermission();
    store.update((s) => { s.profile.reminders = p === 'granted'; });
    ui.toast(p === 'granted' ? '🔔 Lembretes ativados' : 'Permissão negada — ative nas configurações do Chrome.');
    return p === 'granted';
  },
  async local(title, body, tag) {
    if (!notify.supported() || Notification.permission !== 'granted') return;
    const opt = { body, tag: tag || title, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', vibrate: [100, 50, 100] };
    try {
      const reg = 'serviceWorker' in navigator && (await navigator.serviceWorker.getRegistration());
      if (reg) reg.showNotification(title, opt); else new Notification(title, opt);
    } catch (e) { /* */ }
  },
  // medalhas / nível: só se o app estiver em segundo plano (no app já tem o pop-up)
  push(title, body) { if (document.hidden && notify.enabled()) notify.local(title, body); },

  // checagem periódica enquanto o app está aberto
  check() {
    if (!notify.enabled()) return;
    const s = store.state, t = D.today(), now = new Date(), m = now.getHours() * 60 + now.getMinutes();
    s.notified[t] ||= {};
    const sent = s.notified[t];
    let changed = false;
    for (const meal of s.meals) {
      const mm = D.minOfDay(meal.time);
      if (m >= mm && m < mm + 15 && !sent[meal.id] && !store.get(t).meals[meal.id]) {
        notify.local(`🍽️ ${meal.name} — ${meal.time}`, meal.desc, `meal-${meal.id}`); sent[meal.id] = 1; changed = true;
      }
    }
    // água a cada 2 h entre 08:00 e 22:00
    const h = now.getHours();
    if (h >= 8 && h <= 22 && h % 2 === 0 && now.getMinutes() < 15 && !sent[`w${h}`]) {
      const goal = logic.waterGoal(t), cur = logic.water(t), expected = goal * clamp((h - 7) / 15, 0, 1);
      if (cur < expected) notify.local('💧 Hora da água', `Você está em ${fmt(cur)} de ${fmt(goal)} ml.`, 'water');
      sent[`w${h}`] = 1; changed = true;
    }
    // limpa registros antigos
    for (const k of Object.keys(s.notified)) if (k < D.add(t, -3)) { delete s.notified[k]; changed = true; }
    if (changed) store.save(false);
  },
};

// ---------- sincronização na nuvem: Gist privado do GitHub (grátis) ----------
// O app funciona 100% offline (localStorage). Com um token do GitHub (permissão
// só de "gist"), o estado inteiro é salvo como JSON num Gist PRIVADO da sua conta.
// Conflito: vence o mais recente; o outro lado vai para um backup local.
const sync = {
  CFG_KEY: 'forja:sync', FILE: 'forja-data.json', API: 'https://api.github.com',
  cfg: {}, status: 'off', err: '', _t: null,

  load() {
    try { sync.cfg = JSON.parse(localStorage.getItem(sync.CFG_KEY) || '{}'); } catch (e) { sync.cfg = {}; }
    sync.status = sync.ready() ? 'idle' : 'off';
  },
  saveCfg() { try { localStorage.setItem(sync.CFG_KEY, JSON.stringify(sync.cfg)); } catch (e) { /* */ } },
  configured: () => !!sync.cfg.token,
  ready: () => !!(sync.cfg.token && sync.cfg.gistId),

  async api(path, { method = 'GET', body } = {}) {
    const r = await fetch(path.startsWith('http') ? path : sync.API + path, {
      method, cache: 'no-store',
      headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${sync.cfg.token}`, 'X-GitHub-Api-Version': '2022-11-28', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const txt = await r.text(); let data = null; try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
    if (!r.ok) { const e = new Error((data && data.message) || `HTTP ${r.status}`); e.status = r.status; throw e; }
    return data;
  },

  // conecta: valida o token e acha (ou cria) o Gist da Forja
  async connect(token) {
    sync.cfg = { token: token.trim() };
    const u = await sync.api('/user');
    sync.cfg.user = u.login;
    for (let page = 1; page <= 5 && !sync.cfg.gistId; page++) {
      const list = await sync.api(`/gists?per_page=100&page=${page}`);
      const g = list.find((x) => x.files && x.files[sync.FILE]);
      if (g) sync.cfg.gistId = g.id;
      if (list.length < 100) break;
    }
    if (!sync.cfg.gistId) {
      const g = await sync.api('/gists', { method: 'POST', body: { description: 'Forja — backup do app (não apague)', public: false, files: { [sync.FILE]: { content: JSON.stringify(store.state) } } } });
      sync.cfg.gistId = g.id; sync.cfg.lastSyncAt = store.state.meta.updatedAt; sync.cfg.lastOkAt = Date.now(); sync.cfg.fresh = true;
    }
    sync.saveCfg(); sync.status = 'idle';
  },
  logout() { sync.cfg = {}; sync.saveCfg(); sync.status = 'off'; app.renderTop(); },

  schedule(ms = 3000) { if (!sync.ready()) return; clearTimeout(sync._t); sync._t = setTimeout(() => sync.run(), ms); },
  setStatus(st, err = '') { sync.status = st; sync.err = err; if (typeof app !== 'undefined') app.renderTop(); },

  async pull() {
    const g = await sync.api(`/gists/${sync.cfg.gistId}`);
    const f = g.files && g.files[sync.FILE];
    if (!f) return null;
    const txt = f.truncated ? await (await fetch(f.raw_url, { cache: 'no-store' })).text() : f.content;
    return JSON.parse(txt);
  },

  async run({ manual = false } = {}) {
    if (!sync.ready()) return;
    if (!navigator.onLine) return sync.setStatus('offline');
    if (sync._busy) return; sync._busy = true;
    sync.setStatus('syncing');
    try {
      const remote = await sync.pull();
      const local = store.state, last = sync.cfg.lastSyncAt || 0;
      const remoteTs = Number(remote?.meta?.updatedAt) || 0;
      const localChanged = local.meta.updatedAt > last, remoteChanged = remote && remoteTs > last;
      if (!remote) await sync.push();
      else if (!last && !sync.cfg.fresh) {
        const useCloud = await ui.confirm('Backup encontrado na nuvem', `Existe um backup de ${new Date(remoteTs).toLocaleString('pt-BR')}. Usar os dados da nuvem neste aparelho? (Cancelar = enviar os dados deste aparelho.)`, 'Usar da nuvem', false);
        if (useCloud) sync.apply(remote, remoteTs); else await sync.push();
      } else if (remoteChanged && !localChanged) sync.apply(remote, remoteTs);
      else if (localChanged && !remoteChanged) await sync.push();
      else if (localChanged && remoteChanged) {
        if (remoteTs > local.meta.updatedAt) { sync.backup(local); sync.apply(remote, remoteTs); ui.toast('☁ Dados mais novos vieram da nuvem (cópia local guardada).'); }
        else { sync.backup(remote); await sync.push(); }
      }
      delete sync.cfg.fresh; sync.saveCfg();
      sync.setStatus('ok');
      if (manual) ui.toast('☁ Sincronizado ✓');
    } catch (e) {
      console.warn('sync', e);
      sync.setStatus('error', e.status === 401 ? 'Token inválido ou expirado — conecte de novo.' : e.status === 404 ? 'Gist não encontrado — conecte de novo.' : e.message || 'Falha');
      if (manual) ui.toast(`Falha ao sincronizar: ${esc(sync.err)}`, { type: 'err', ms: 5000 });
    } finally { sync._busy = false; }
  },
  async push() {
    const s = store.state, ts = s.meta.updatedAt || Date.now();
    await sync.api(`/gists/${sync.cfg.gistId}`, { method: 'PATCH', body: { files: { [sync.FILE]: { content: JSON.stringify(s) } } } });
    sync.cfg.lastSyncAt = ts; sync.cfg.lastOkAt = Date.now(); sync.saveCfg();
  },
  apply(remote, ts) {
    const st = store.validate(remote); st.meta.updatedAt = ts;
    store.replace(st, false);
    sync.cfg.lastSyncAt = ts; sync.cfg.lastOkAt = Date.now(); sync.saveCfg();
    logic._lastLevel = null; logic.afterChange(); app.applyTheme(); app.render();
  },
  backup(data) { try { localStorage.setItem('forja:conflict-backup', JSON.stringify({ at: Date.now(), data })); } catch (e) { /* */ } },
};
