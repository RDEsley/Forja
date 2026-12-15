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

// ---------- sincronização com Supabase (REST, sem SDK) ----------
// Estratégia: o app funciona 100% offline (localStorage). Quando há internet e
// login, o estado inteiro é enviado como um JSON para a tabela forja_data
// (uma linha por usuário, protegida por RLS). Conflito: vence o mais recente,
// e o outro lado é guardado em backup local.
const sync = {
  CFG_KEY: 'forja:sync',
  cfg: {},
  status: 'off', // off | idle | syncing | ok | error | offline
  err: '',
  _t: null,

  load() {
    try { sync.cfg = JSON.parse(localStorage.getItem(sync.CFG_KEY) || '{}'); } catch (e) { sync.cfg = {}; }
    const C = window.FORJA_CONFIG || {};
    if (!sync.cfg.url && C.supabaseUrl) sync.cfg.url = C.supabaseUrl;
    if (!sync.cfg.key && C.supabaseAnonKey) sync.cfg.key = C.supabaseAnonKey;
    sync.status = sync.ready() ? 'idle' : 'off';
  },
  saveCfg() { try { localStorage.setItem(sync.CFG_KEY, JSON.stringify(sync.cfg)); } catch (e) { /* */ } },
  configured: () => !!(sync.cfg.url && sync.cfg.key),
  ready: () => sync.configured() && !!sync.cfg.session,
  base: () => sync.cfg.url.replace(/\/+$/, ''),
  redirect: () => location.origin + location.pathname,

  async api(path, { method = 'GET', body, auth = true, headers = {} } = {}) {
    const h = { apikey: sync.cfg.key, 'Content-Type': 'application/json', ...headers };
    if (auth && sync.cfg.session) h.Authorization = `Bearer ${sync.cfg.session.access_token}`;
    const r = await fetch(sync.base() + path, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
    const txt = await r.text();
    let data = null; try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
    if (!r.ok) { const e = new Error((data && (data.msg || data.message || data.error_description || data.error)) || `HTTP ${r.status}`); e.status = r.status; throw e; }
    return data;
  },

  // login por e-mail: envia link mágico/código de 6 dígitos
  async sendCode(email) {
    sync.cfg.email = email; sync.saveCfg();
    await sync.api(`/auth/v1/otp?redirect_to=${encodeURIComponent(sync.redirect())}`, { method: 'POST', auth: false, body: { email, create_user: true } });
  },
  async verify(email, token) {
    const d = await sync.api('/auth/v1/verify', { method: 'POST', auth: false, body: { type: 'email', email, token: token.trim() } });
    sync.setSession(d);
  },
  setSession(d) {
    sync.cfg.session = { access_token: d.access_token, refresh_token: d.refresh_token, expires_at: d.expires_at || Math.floor(Date.now() / 1000) + Number(d.expires_in || 3600), user: d.user ? { id: d.user.id, email: d.user.email } : sync.cfg.session?.user };
    sync.saveCfg(); sync.status = 'idle';
  },
  // retorno do link mágico: #access_token=...&refresh_token=...
  async fromHash() {
    if (!location.hash.includes('access_token=')) return false;
    const p = new URLSearchParams(location.hash.slice(1));
    history.replaceState(null, '', location.pathname + '#hoje');
    if (!sync.configured()) return false;
    sync.setSession({ access_token: p.get('access_token'), refresh_token: p.get('refresh_token'), expires_in: p.get('expires_in') });
    try { const u = await sync.api('/auth/v1/user'); sync.cfg.session.user = { id: u.id, email: u.email }; sync.saveCfg(); } catch (e) { /* */ }
    ui.toast('☁ Conectado à nuvem');
    return true;
  },
  async ensureToken() {
    const s = sync.cfg.session; if (!s) throw new Error('Sem login');
    if (s.expires_at - 60 > Date.now() / 1000) return;
    const d = await sync.api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', auth: false, body: { refresh_token: s.refresh_token } });
    sync.setSession(d);
  },
  logout() { sync.cfg.session = null; sync.cfg.lastSyncAt = 0; sync.saveCfg(); sync.status = 'off'; app.renderTop(); },

  schedule(ms = 2500) {
    if (!sync.ready()) return;
    clearTimeout(sync._t); sync._t = setTimeout(() => sync.run(), ms);
  },

  setStatus(st, err = '') { sync.status = st; sync.err = err; if (typeof app !== 'undefined') app.renderTop(); },

  async run({ manual = false } = {}) {
    if (!sync.ready()) return;
    if (!navigator.onLine) return sync.setStatus('offline');
    if (sync._busy) return; sync._busy = true;
    sync.setStatus('syncing');
    try {
      await sync.ensureToken();
      const uidv = sync.cfg.session.user?.id;
      if (!uidv) { const u = await sync.api('/auth/v1/user'); sync.cfg.session.user = { id: u.id, email: u.email }; sync.saveCfg(); }
      const me = sync.cfg.session.user.id;
      const rows = await sync.api(`/rest/v1/forja_data?select=data,updated_at&user_id=eq.${me}`);
      const remote = rows && rows[0];
      const local = store.state;
      const last = sync.cfg.lastSyncAt || 0;
      const localChanged = local.meta.updatedAt > last;
      const remoteTs = remote ? Number(remote.data?.meta?.updatedAt) || Date.parse(remote.updated_at) : 0;
      const remoteChanged = remote && remoteTs > last;

      if (!remote) await sync.push();
      else if (!last) {
        // primeira sincronização neste aparelho: pergunta qual lado manter
        const useCloud = await ui.confirm('Dados encontrados na nuvem', `Existe um backup na nuvem de ${new Date(remoteTs).toLocaleString('pt-BR')}. Usar os dados da nuvem neste aparelho? (Cancelar = enviar os dados deste aparelho para a nuvem.)`, 'Usar da nuvem', false);
        if (useCloud) sync.apply(remote, remoteTs); else await sync.push();
      } else if (remoteChanged && !localChanged) sync.apply(remote, remoteTs);
      else if (localChanged && !remoteChanged) await sync.push();
      else if (localChanged && remoteChanged) {
        if (remoteTs > local.meta.updatedAt) { sync.backup(local); sync.apply(remote, remoteTs); ui.toast('☁ Dados mais novos vieram da nuvem (cópia local salva em backup).'); }
        else { sync.backup(remote.data); await sync.push(); }
      }
      sync.setStatus('ok');
      if (manual) ui.toast('☁ Sincronizado ✓');
    } catch (e) {
      console.warn('sync', e);
      if (e.status === 401 || e.status === 403) { sync.setStatus('error', 'Sessão expirou — entre de novo.'); if (e.status === 401) { sync.cfg.session = null; sync.saveCfg(); } }
      else sync.setStatus('error', e.message || 'Falha na sincronização');
      if (manual) ui.toast(`Falha ao sincronizar: ${esc(e.message)}`, { type: 'err', ms: 5000 });
    } finally { sync._busy = false; }
  },
  async push() {
    const s = store.state, ts = s.meta.updatedAt || Date.now();
    await sync.api('/rest/v1/forja_data?on_conflict=user_id', {
      method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: { user_id: sync.cfg.session.user.id, data: s, updated_at: new Date(ts).toISOString() },
    });
    sync.cfg.lastSyncAt = ts; sync.cfg.lastOkAt = Date.now(); sync.saveCfg();
  },
  apply(remote, ts) {
    try {
      const st = store.validate(remote.data);
      st.meta.updatedAt = ts;
      store.replace(st, false);
      sync.cfg.lastSyncAt = ts; sync.cfg.lastOkAt = Date.now(); sync.saveCfg();
      logic._lastLevel = null; logic.afterChange(); app.render();
    } catch (e) { throw new Error('Dados da nuvem inválidos: ' + e.message); }
  },
  backup(data) { try { localStorage.setItem('forja:conflict-backup', JSON.stringify({ at: Date.now(), data })); } catch (e) { /* */ } },
};
