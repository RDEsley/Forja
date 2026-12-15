'use strict';
/* ============================================================
   FORJA — interface: ícones, mascote, toasts, modais, som,
   vibração, confete, timers, gráficos e cartão compartilhável
   ============================================================ */

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- ícones (SVG inline) ----------
const ICONS = {
  home: '<path d="M12 3c2 3 6 5 6 10a6 6 0 0 1-12 0c0-2.5 1.2-4 2.5-5 .3 1.6 1 2.5 2 3 0-3 .5-5.5 1.5-8z"/>',
  gym: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
  run: '<circle cx="14" cy="4.5" r="2"/><path d="M8 21l3-6 3 2v5M6 12l3-4 4 1 2 4 3 1M11 15l-2-3"/>',
  food: '<path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10M17 3c-2 1-3 3.5-3 7h3v11"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  up: '<path d="M12 19V5M5 12l7-7 7 7"/>',
  down: '<path d="M12 5v14M19 12l-7 7-7-7"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  pause: '<path d="M7 4h3v16H7zM14 4h3v16h-3z"/>',
  skip: '<path d="M5 4l10 8-10 8zM19 5v14"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  drop: '<path d="M12 3c3.5 4.5 6 8 6 11a6 6 0 0 1-12 0c0-3 2.5-6.5 6-11z"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/>',
  cloud: '<path d="M7 18a4.5 4.5 0 0 1-.5-9 6 6 0 0 1 11.5 1.5A4 4 0 0 1 17.5 18z"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  flag: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
};
const icon = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ''}</svg>`;

const BADGE_EMOJI = { dumbbell: '🏋️', crown: '👑', shoe: '👟', road: '🛣️', medal: '🎖️', bolt: '⚡', star: '⭐', shield: '🛡️', drop: '💧', cup: '🥤', scale: '⚖️', trophy: '🏆', up: '📈', fire: '🔥', sun: '🌅', pen: '✍️', rain: '🌧️', pill: '💊', sword: '⚔️', anvil: '🔨' };
const BADGE_COLORS = ['#ff6b2c', '#ffc83d', '#4cc2ff', '#2ee6a0', '#b18cff', '#ff5c8a'];
function badgeSvg(b, locked) {
  const c = locked ? '#3a3e4c' : BADGE_COLORS[hashStr(b.id) % BADGE_COLORS.length];
  return `<svg viewBox="0 0 64 64" class="badge-svg" aria-hidden="true">
    <path d="M32 3l25 14v30L32 61 7 47V17z" fill="${c}" stroke="#07080b" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M32 10l19 10.5v23L32 54 13 43.5v-23z" fill="rgba(255,255,255,${locked ? 0.04 : 0.22})"/>
    <text x="32" y="41" text-anchor="middle" font-size="24" ${locked ? 'opacity=".35" filter="grayscale(1)"' : ''}>${locked ? '🔒' : BADGE_EMOJI[b.icon] || '🏅'}</text>
  </svg>`;
}

// ---------- mascote: "Brasa", a chaminha da Forja ----------
// 3 camadas de fogo com degradê, rosto expressivo, brasas flutuando.
let _mid = 0;
const FLAME = {
  outer: 'M60 4C67 21 80 29 88 43C92 35 93 26 90 17C105 32 113 51 111 74C109 105 88 125 60 125C32 125 11 105 9 76C8 57 16 42 27 32C26 43 30 50 37 54C34 35 44 19 60 4Z',
  mid: 'M60 30C65 44 77 51 83 62C86 56 86 51 85 46C93 57 98 70 97 83C95 104 80 116 60 116C40 116 25 104 23 85C22 72 28 63 35 57C36 65 40 70 45 72C44 57 50 43 60 30Z',
  core: 'M60 62C67 73 78 79 78 94C78 107 69 114 60 114C51 114 42 107 42 94C42 83 52 77 60 62Z',
};
function mascot(mood = 'happy', size = 72) {
  const id = `m${++_mid}`;
  const pal = {
    happy: ['#ff3b30', '#ff6b2c', '#ff9b3d', '#ffc83d', '#fff3b0'],
    fire: ['#ff2d55', '#ff5a1f', '#ff8a2a', '#ffd23f', '#fffbe0'],
    sleep: ['#c2410c', '#ea7a3a', '#f4a259', '#f7c873', '#fbe7b8'],
    sad: ['#b9342a', '#d9622b', '#ec8f45', '#f2bb60', '#f8e2a8'],
    wow: ['#ff3b30', '#ff6b2c', '#ff9b3d', '#ffc83d', '#fff3b0'],
  }[mood] || [];
  const [c0, c1, c2, c3, c4] = pal.length ? pal : ['#ff3b30', '#ff6b2c', '#ff9b3d', '#ffc83d', '#fff3b0'];
  const K = '#07080b';
  const eye = (x, y, rx = 8, ry = 10, px = 1.5, py = 2, pr = 4.6) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" stroke="${K}" stroke-width="3"/><circle cx="${x + px}" cy="${y + py}" r="${pr}" fill="${K}"/><circle cx="${x + px + 1.6}" cy="${y + py - 2}" r="1.7" fill="#fff"/>`;
  const faces = {
    happy: `${eye(47, 79)}${eye(73, 79)}
      <path d="M50 95q10 11 20 0" fill="#7a1d12" stroke="${K}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M55 100q5 3 10 0" fill="#ff6f86"/>`,
    fire: `${eye(47, 81, 7.5, 8.5, 1, 1)}${eye(73, 81, 7.5, 8.5, -1, 1)}
      <path d="M37 69l16 6M83 69l-16 6" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M47 95q13 15 26 0z" fill="#7a1d12" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M50 96.5h20" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`,
    sleep: `<path d="M40 81q7 6 14 0M66 81q7 6 14 0" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="60" cy="99" rx="4" ry="3" fill="#7a1d12" stroke="${K}" stroke-width="3"/>
      <g class="m-z" fill="#cfd3ff" stroke="${K}" stroke-width="1.2" font-weight="800" font-family="Fredoka, sans-serif"><text x="92" y="40" font-size="15">z</text><text x="102" y="26" font-size="11">z</text></g>`,
    sad: `${eye(47, 81, 7, 9, 0, 3, 4.2)}${eye(73, 81, 7, 9, 0, 3, 4.2)}
      <path d="M38 70l13-5M82 70l-13-5" stroke="${K}" stroke-width="4" stroke-linecap="round"/>
      <path d="M51 101q9-8 18 0" fill="none" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/>
      <path class="m-tear" d="M41 90q-3 5 0 7q3-2 0-7z" fill="#4cc2ff" stroke="${K}" stroke-width="1.5"/>`,
    wow: `${eye(46, 78, 9.5, 11, 0, 0, 4.2)}${eye(74, 78, 9.5, 11, 0, 0, 4.2)}
      <path d="M38 62q8-5 15 0M67 62q8-5 15 0" fill="none" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="60" cy="99" rx="6" ry="7.5" fill="#7a1d12" stroke="${K}" stroke-width="3.5"/>`,
  };
  const embers = mood === 'sleep' ? '' : `<g class="m-embers">
      <circle class="m-ember" cx="22" cy="60" r="3" fill="${c3}" stroke="${K}" stroke-width="1.5"/>
      <circle class="m-ember e2" cx="100" cy="58" r="2.5" fill="${c2}" stroke="${K}" stroke-width="1.5"/>
      <circle class="m-ember e3" cx="86" cy="18" r="2" fill="${c3}" stroke="${K}" stroke-width="1.2"/></g>`;
  return `<svg class="mascot m-${mood}" width="${size}" height="${size * 1.08}" viewBox="0 0 120 130" aria-hidden="true">
    <defs>
      <linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c0}"/><stop offset=".55" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
      <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></linearGradient>
      <radialGradient id="${id}c" cx=".5" cy=".7" r=".6"><stop offset="0" stop-color="${c4}"/><stop offset="1" stop-color="${c3}"/></radialGradient>
    </defs>
    <ellipse cx="60" cy="126" rx="30" ry="3.5" fill="#000" opacity=".3" class="m-shadow"/>
    ${embers}
    <g class="m-body">
      <path class="m-flame" d="${FLAME.outer}" fill="url(#${id}a)" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
      <path class="m-flame2" d="${FLAME.mid}" fill="url(#${id}b)"/>
      <path d="${FLAME.core}" fill="url(#${id}c)"/>
      <path d="M24 70C22 84 28 98 38 106" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/>
      <path d="M57 14c-6 10-10 18-11 27" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".3"/>
      ${faces[mood] || faces.happy}
      <ellipse cx="36" cy="92" rx="6" ry="3.5" fill="#ff3d6e" opacity=".5"/><ellipse cx="84" cy="92" rx="6" ry="3.5" fill="#ff3d6e" opacity=".5"/>
    </g>
  </svg>`;
}

// ---------- estado vazio ----------
const empty = (title, text, btn = '') => `<div class="empty pop">
  <svg viewBox="0 0 120 80" width="120" height="80" aria-hidden="true"><ellipse cx="60" cy="72" rx="40" ry="6" fill="rgba(0,0,0,.35)"/><rect x="22" y="18" width="76" height="50" rx="10" fill="var(--card2)" stroke="#07080b" stroke-width="3.5"/><path d="M36 36h48M36 48h30" stroke="var(--muted)" stroke-width="4" stroke-linecap="round"/><circle cx="92" cy="20" r="10" fill="var(--fire)" stroke="#07080b" stroke-width="3.5"/><path d="M92 15v6M92 25v.5" stroke="#07080b" stroke-width="3.5" stroke-linecap="round"/></svg>
  <b>${title}</b><p>${text}</p>${btn}</div>`;

// ---------- checkbox animado ----------
const chk = (on, act, data = '', label = 'Concluir') => `<button class="chk ${on ? 'on' : ''}" data-act="${act}" ${data} role="checkbox" aria-checked="${on}" aria-label="${esc(label)}"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg></button>`;

// ---------- anel de progresso ----------
function ring(pct, size = 110, stroke = 12, color = 'var(--blue)', inner = '') {
  const r = (size - stroke) / 2 - 2, c = 2 * Math.PI * r, p = clamp(pct, 0, 1);
  return `<div class="ring" style="width:${size}px;height:${size}px">
    <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true">
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#07080b" stroke-width="${stroke + 5}"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--track)" stroke-width="${stroke}"/>
      <circle class="ring-fg" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"
        stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}" style="--c:${c}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
    </svg><div class="ring-in">${inner}</div></div>`;
}
const bar = (pct, color = 'var(--fire)', label = '') => `<div class="bar" role="progressbar" aria-valuenow="${Math.round(clamp(pct, 0, 1) * 100)}" aria-valuemin="0" aria-valuemax="100" ${label ? `aria-label="${esc(label)}"` : ''}><i style="width:${clamp(pct, 0, 1) * 100}%;background:${color}"></i></div>`;

const ui = {
  // ---------- toast com desfazer ----------
  toast(msg, { undo = null, ms = 3000, type = '' } = {}) {
    const host = $('#toasts');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.setAttribute('role', 'status');
    el.innerHTML = `<span>${msg}</span>${undo ? '<button class="toast-undo">Desfazer</button>' : ''}`;
    host.appendChild(el);
    const kill = () => { el.classList.add('out'); setTimeout(() => el.remove(), 220); };
    let t = setTimeout(kill, undo ? 5000 : ms);
    if (undo) el.querySelector('.toast-undo').onclick = () => { clearTimeout(t); undo(); kill(); };
    while (host.children.length > 3) host.firstChild.remove();
  },

  // ---------- modal / bottom-sheet ----------
  sheet(html, { onClose, cls = '' } = {}) {
    ui.closeSheet(true);
    const wrap = document.createElement('div');
    wrap.className = 'sheet-wrap';
    wrap.innerHTML = `<div class="sheet ${cls}" role="dialog" aria-modal="true"><button class="sheet-x" data-act="closeSheet" aria-label="Fechar">${icon('x')}</button>${html}</div>`;
    wrap.addEventListener('click', (e) => { if (e.target === wrap) ui.closeSheet(); });
    document.body.appendChild(wrap);
    ui._onClose = onClose;
    requestAnimationFrame(() => wrap.classList.add('in'));
    const f = wrap.querySelector('[autofocus]'); if (f) setTimeout(() => f.focus(), 250);
    return wrap.querySelector('.sheet');
  },
  closeSheet(silent) {
    const w = $('.sheet-wrap');
    if (!w) return;
    w.classList.remove('in'); w.classList.add('out');
    setTimeout(() => w.remove(), 200);
    const cb = ui._onClose; ui._onClose = null;
    if (!silent && cb) cb();
  },
  confirm(title, text, okLabel = 'Confirmar', danger = true) {
    return new Promise((res) => {
      ui.sheet(`<h3>${title}</h3><p class="muted">${text}</p>
        <div class="row gap mt"><button class="btn ghost grow" data-x="0">Cancelar</button><button class="btn ${danger ? 'danger' : 'fire'} grow" data-x="1">${okLabel}</button></div>`, { onClose: () => res(false) });
      $$('.sheet [data-x]').forEach((b) => b.addEventListener('click', () => { const v = b.dataset.x === '1'; ui._onClose = null; ui.closeSheet(true); res(v); }));
    });
  },

  // ---------- feedback físico ----------
  vibe(p = 15) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* */ } },
  _ac: null,
  beep(times = 2, freq = 880) {
    try {
      ui._ac ||= new (window.AudioContext || window.webkitAudioContext)();
      const ac = ui._ac; if (ac.state === 'suspended') ac.resume();
      for (let i = 0; i < times; i++) {
        const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + i * 0.22;
        o.type = 'square'; o.frequency.value = freq + (i === times - 1 ? 220 : 0);
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.25, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
        o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + 0.2);
      }
    } catch (e) { /* sem áudio */ }
  },

  // ---------- wake lock (tela acesa) ----------
  _wl: null, _wlWant: 0,
  async wake(on) {
    ui._wlWant = Math.max(0, ui._wlWant + (on ? 1 : -1));
    try {
      if (ui._wlWant > 0 && !ui._wl && 'wakeLock' in navigator) { ui._wl = await navigator.wakeLock.request('screen'); ui._wl.addEventListener('release', () => { ui._wl = null; }); }
      if (ui._wlWant === 0 && ui._wl) { await ui._wl.release(); ui._wl = null; }
    } catch (e) { /* fallback silencioso */ }
  },

  // ---------- confete ----------
  confetti(ms = 1500) {
    if (reduceMotion()) return;
    const cv = document.createElement('canvas');
    cv.className = 'confetti';
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    document.body.appendChild(cv);
    const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
    const cols = ['#ff6b2c', '#ffc83d', '#2ee6a0', '#4cc2ff', '#b18cff', '#ff5c8a'];
    const P = Array.from({ length: 120 }, () => ({ x: innerWidth / 2 + (Math.random() - 0.5) * 80, y: innerHeight * 0.35, vx: (Math.random() - 0.5) * 12, vy: -Math.random() * 12 - 4, s: 6 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: cols[(Math.random() * cols.length) | 0] }));
    const t0 = performance.now();
    (function f(t) {
      const el = t - t0; ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (const p of P) { p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = Math.max(0, 1 - el / ms); ctx.fillStyle = p.c; ctx.strokeStyle = '#07080b'; ctx.lineWidth = 1.5; ctx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s / 1.5); ctx.strokeRect(-p.s / 2, -p.s / 3, p.s, p.s / 1.5); ctx.restore(); }
      if (el < ms) requestAnimationFrame(f); else cv.remove();
    })(t0);
  },

  // XP flutuante perto do toque
  xpFloat(amt, el) {
    if (!amt || reduceMotion()) return;
    const r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0 };
    const f = document.createElement('div');
    f.className = 'xpfloat'; f.textContent = `+${amt} XP`;
    f.style.left = `${r.left + r.width / 2}px`; f.style.top = `${r.top}px`;
    document.body.appendChild(f); setTimeout(() => f.remove(), 1000);
  },

  // mascote reage (balão no canto) — séries, exercício completo, recorde
  _cheerT: null,
  cheer(kind = 'set', extra = '') {
    const L = {
      set: ['Boa! 💪', 'Mais uma!', 'Isso aí!', 'Tá voando!', 'Foco!', 'Bonito!', 'Segue firme!', 'Respira e vai!'],
      last: ['Última! Capricha!', 'Só falta uma!'],
      ex: ['Exercício fechado! 🔥', 'Riscado da lista!', 'Próximo!'],
      pr: ['RECORDE!! 🏆', 'Novo PR! Que monstro!'],
      done: ['Treino completo! 🎉'],
    }[kind] || ['Boa!'];
    const mood = kind === 'pr' || kind === 'ex' || kind === 'done' ? 'fire' : kind === 'last' ? 'wow' : 'happy';
    let el = $('#cheer');
    if (!el) { el = document.createElement('div'); el.id = 'cheer'; el.className = 'cheer'; el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); }
    el.innerHTML = `<div class="cheer-bubble">${esc(L[(Math.random() * L.length) | 0])}${extra ? `<small>${esc(extra)}</small>` : ''}</div>${mascot(mood, 64)}`;
    el.className = `cheer in k-${kind}`;
    void el.offsetWidth; el.classList.add('go');
    clearTimeout(ui._cheerT);
    ui._cheerT = setTimeout(() => { el.classList.remove('in', 'go'); el.classList.add('out'); }, kind === 'pr' ? 2600 : 1700);
  },

  badgePop(b) {
    ui.vibe([30, 40, 30]); ui.beep(3, 660); ui.confetti(1200);
    ui.sheet(`<div class="center pop-big">${badgeSvg(b)}<h2>Medalha desbloqueada!</h2><p class="big-name">${esc(b.name)}</p><p class="muted">${esc(b.hint)}</p><button class="btn fire wide mt" data-act="closeSheet">Bora!</button></div>`, { cls: 'celebrate' });
  },
  levelUp(lv) {
    ui.vibe([40, 60, 40]); ui.beep(3, 520); ui.confetti(1600);
    ui.sheet(`<div class="center pop-big">${mascot('fire', 110)}<h2>Subiu de nível!</h2><p class="big-name">${esc(lv.name)}</p><p class="muted">${fmt(lv.xp)} XP acumulados.</p><button class="btn fire wide mt" data-act="closeSheet">Continuar forjando</button></div>`, { cls: 'celebrate' });
  },
};

// ---------- timer de descanso (rodapé fixo) ----------
const timer = {
  end: 0, total: 0, label: '', iv: null,
  start(sec, label = 'Descanso') {
    if (!sec) return;
    timer.total = sec; timer.end = Date.now() + sec * 1000; timer.label = label;
    $('#restbar').classList.add('on');
    clearInterval(timer.iv); timer.iv = setInterval(timer.tick, 250); timer.tick();
  },
  add(s) { timer.end += s * 1000; timer.total += s; timer.tick(); },
  stop(done) {
    clearInterval(timer.iv); timer.iv = null; timer.end = 0;
    $('#restbar').classList.remove('on');
    if (done) { ui.vibe([200, 100, 200]); ui.beep(3); notify.local('⏱ Descanso acabou', 'Próxima série!'); }
  },
  tick() {
    const left = (timer.end - Date.now()) / 1000;
    if (left <= 0) return timer.stop(true);
    const el = $('#restbar');
    el.querySelector('.rb-time').textContent = D.dur(Math.ceil(left));
    el.querySelector('.rb-label').textContent = timer.label;
    el.querySelector('.rb-fill').style.width = `${(1 - left / timer.total) * 100}%`;
  },
};

// ---------- timer de intervalado (tela cheia) ----------
const itimer = {
  phases: [], i: 0, end: 0, paused: 0, iv: null, startedAt: 0, skipped: false,
  build(int, warm) {
    const P = [{ name: 'Aquecimento', cls: 'warm', sec: warm * 60, sub: 'Trote leve' }];
    for (let r = 1; r <= int.n; r++) {
      P.push({ name: 'FORTE', cls: 'hard', sec: int.hard, sub: `Tiro ${r} de ${int.n} · ~8/10` });
      P.push({ name: 'Trote', cls: 'easy', sec: int.easy, sub: r < int.n ? `Recupera · próximo: tiro ${r + 1}` : 'Último trote' });
    }
    P.push({ name: 'Desaquecimento', cls: 'warm', sec: warm * 60, sub: 'Bem leve, respira' });
    return P;
  },
  open(int, warm) {
    itimer.phases = itimer.build(int, warm); itimer.i = 0; itimer.skipped = false; itimer.startedAt = Date.now(); itimer.paused = 0;
    const o = document.createElement('div');
    o.className = 'itimer'; o.id = 'itimer';
    o.innerHTML = `<button class="it-x" data-act="itimerClose" aria-label="Fechar timer">${icon('x')}</button>
      <div class="it-count"></div><div class="it-phase"></div><div class="it-time"></div><div class="it-sub"></div>
      <div class="it-prog"><i></i></div>
      <div class="it-btns"><button class="btn big ghost" data-act="itimerPause" aria-label="Pausar">${icon('pause')}</button><button class="btn big ghost" data-act="itimerSkip" aria-label="Pular fase">${icon('skip')}</button></div>
      <div class="it-total muted"></div>`;
    document.body.appendChild(o);
    ui.wake(true);
    itimer.go(0);
  },
  go(i) {
    if (i >= itimer.phases.length) return itimer.finish();
    itimer.i = i; const p = itimer.phases[i];
    itimer.end = Date.now() + p.sec * 1000; itimer.paused = 0;
    const o = $('#itimer'); o.className = `itimer ${p.cls}`;
    o.querySelector('.it-phase').textContent = p.name;
    o.querySelector('.it-sub').textContent = p.sub;
    o.querySelector('.it-count').textContent = `Fase ${i + 1} de ${itimer.phases.length}`;
    if (i > 0) { ui.vibe(p.cls === 'hard' ? [300, 100, 300] : [200]); ui.beep(p.cls === 'hard' ? 3 : 2, p.cls === 'hard' ? 990 : 660); }
    clearInterval(itimer.iv); itimer.iv = setInterval(itimer.tick, 200); itimer.tick();
  },
  tick() {
    const o = $('#itimer'); if (!o) return clearInterval(itimer.iv);
    if (itimer.paused) return;
    const p = itimer.phases[itimer.i], left = (itimer.end - Date.now()) / 1000;
    if (left <= 0) return itimer.go(itimer.i + 1);
    if (left <= 3.2 && left > 3) ui.beep(1, 440);
    o.querySelector('.it-time').textContent = D.dur(Math.ceil(left));
    o.querySelector('.it-prog i').style.width = `${(1 - left / p.sec) * 100}%`;
    const rem = left + sum(itimer.phases.slice(itimer.i + 1), (x) => x.sec);
    o.querySelector('.it-total').textContent = `Restante total: ${D.dur(rem)}`;
  },
  pause() {
    const b = $('#itimer [data-act="itimerPause"]');
    if (itimer.paused) { itimer.end = Date.now() + itimer.paused; itimer.paused = 0; b.innerHTML = icon('pause'); }
    else { itimer.paused = Math.max(1, itimer.end - Date.now()); b.innerHTML = icon('play'); }
  },
  skip() { const p = itimer.phases[itimer.i]; if (p.cls === 'hard') itimer.skipped = true; itimer.go(itimer.i + 1); },
  close() { clearInterval(itimer.iv); const o = $('#itimer'); if (o) o.remove(); ui.wake(false); },
  finish() {
    const sec = Math.round((Date.now() - itimer.startedAt) / 1000), full = !itimer.skipped;
    itimer.close(); ui.beep(4, 880); ui.vibe([300, 100, 300, 100, 300]); ui.confetti();
    views.runForm({ type: 'Intervalado', sec, fullInterval: full });
  },
};

// ---------- gráficos (SVG à mão) ----------
const charts = {
  line(points, { goal = null, w = 340, h = 170, unit = '', color = 'var(--fire)', dec = 1 } = {}) {
    if (points.length < 1) return '';
    const pl = 34, pr = 10, pt = 14, pb = 24;
    const xs = points.map((p) => p.x), all = points.map((p) => p.y).concat(goal ? goal.map((g) => g.y) : []);
    let min = Math.min(...all), max = Math.max(...all); if (max - min < 1) { min -= 0.5; max += 0.5; }
    const pad_ = (max - min) * 0.1; min -= pad_; max += pad_;
    const x0 = Math.min(...xs), x1 = Math.max(...xs, x0 + 1);
    const X = (x) => pl + ((x - x0) / (x1 - x0)) * (w - pl - pr), Y = (y) => pt + (1 - (y - min) / (max - min)) * (h - pt - pb);
    const path = (ps) => ps.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join('');
    const ticks = [min + pad_, (min + max) / 2, max - pad_];
    const area = `${path(points)}L${X(points[points.length - 1].x)},${h - pb}L${X(points[0].x)},${h - pb}Z`;
    return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Gráfico de linha">
      ${ticks.map((t) => `<line x1="${pl}" x2="${w - pr}" y1="${Y(t)}" y2="${Y(t)}" class="grid"/><text x="${pl - 6}" y="${Y(t) + 4}" text-anchor="end" class="tick">${fmt(t, dec)}</text>`).join('')}
      ${goal ? `<path d="${path(goal)}" class="goal"/>` : ''}
      <path d="${area}" fill="${color}" opacity=".14"/>
      <path d="${path(points)}" fill="none" stroke="${color}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" class="draw"/>
      ${points.map((p) => `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="4.5" fill="${color}" stroke="#07080b" stroke-width="2"><title>${p.label || ''}: ${fmt(p.y, dec)}${unit}</title></circle>`).join('')}
      <text x="${pl}" y="${h - 6}" class="tick">${points[0].label || ''}</text><text x="${w - pr}" y="${h - 6}" text-anchor="end" class="tick">${points[points.length - 1].label || ''}</text>
    </svg>`;
  },
  bars(items, { w = 340, h = 150, color = 'var(--blue)', dec = 1, highlightLast = true } = {}) {
    const pl = 8, pb = 22, pt = 18, n = items.length, max = Math.max(1, ...items.map((i) => i.v));
    const bw = (w - pl * 2) / n;
    return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Gráfico de barras">
      <line x1="${pl}" x2="${w - pl}" y1="${h - pb}" y2="${h - pb}" class="grid"/>
      ${items.map((it, i) => { const bh = (it.v / max) * (h - pb - pt), x = pl + i * bw + bw * 0.15, y = h - pb - bh; const c = it.color || (highlightLast && i === n - 1 ? 'var(--fire)' : color);
        return `<rect class="grow-bar" style="--d:${i * 30}ms" x="${x}" y="${y}" width="${bw * 0.7}" height="${Math.max(0, bh)}" rx="4" fill="${c}" stroke="#07080b" stroke-width="2"><title>${it.label}: ${fmt(it.v, dec)}</title></rect>
        ${it.v ? `<text x="${x + bw * 0.35}" y="${y - 4}" text-anchor="middle" class="tick">${fmt(it.v, it.v >= 10 ? 0 : dec)}</text>` : ''}
        ${n <= 8 || (n - 1 - i) % 3 === 0 ? `<text x="${x + bw * 0.35}" y="${h - 7}" text-anchor="middle" class="tick">${it.label}</text>` : ''}`; }).join('')}
    </svg>`;
  },
};

// ---------- cartão do fechamento da semana em PNG (canvas) ----------
async function shareWeekCard(st, ws) {
  const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  try { await document.fonts.load('700 40px Fredoka'); } catch (e) { /* */ }
  const F = (s, wgt = 700) => `${wgt} ${s}px Fredoka, system-ui, sans-serif`;
  c.fillStyle = '#0e0f14'; c.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 40) for (let x = (y / 40) % 2 ? 20 : 0; x < W; x += 40) { c.fillStyle = 'rgba(255,255,255,.035)'; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); }
  const box = (x, y, w, h, fill) => { c.fillStyle = '#07080b'; roundRect(c, x + 12, y + 12, w, h, 36); c.fill(); c.fillStyle = fill; roundRect(c, x, y, w, h, 36); c.fill(); c.lineWidth = 8; c.strokeStyle = '#07080b'; c.stroke(); };
  box(60, 60, W - 120, H - 120, '#1a1c25');
  c.fillStyle = '#ff6b2c'; c.font = F(60); c.fillText('FORJA', 120, 170);
  c.fillStyle = '#a3a8b8'; c.font = F(38, 500); c.fillText(`Semana ${D.short(ws)} – ${D.short(D.add(ws, 6))}`, 120, 225);
  // anel da nota
  const cx = W / 2, cy = 470, r = 170;
  c.lineWidth = 46; c.strokeStyle = '#07080b'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke();
  c.lineWidth = 34; c.strokeStyle = '#2a2d3a'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke();
  c.strokeStyle = st.score >= 75 ? '#2ee6a0' : st.score >= 55 ? '#ffc83d' : '#ff6b2c'; c.lineCap = 'round';
  c.beginPath(); c.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * st.score) / 100); c.stroke();
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = F(140); c.fillText(st.score, cx, cy + 40);
  c.font = F(48); c.fillStyle = '#ffc83d'; c.fillText(logic.scoreLabel(st.score), cx, cy + 260);
  const rows = [
    ['🏋️ Treinos', `${st.gym}/3`], ['🏃 Corrida', `${fmt(st.km, 1)} km`], ['📦 Volume', `${fmt(st.volume)} kg`],
    ['🍽️ Refeições/dia', fmt(st.mealsAvg, 1)], ['⚖️ Peso', st.weightDelta == null ? '—' : `${st.weightDelta >= 0 ? '+' : ''}${fmt(st.weightDelta, 1)} kg`], ['🔥 Streak', `${logic.streak()} dias`],
  ];
  c.textAlign = 'left';
  rows.forEach(([k, v], i) => {
    const x = i % 2 ? 560 : 120, y = 860 + Math.floor(i / 2) * 120;
    c.font = F(34, 500); c.fillStyle = '#a3a8b8'; c.fillText(k, x, y);
    c.font = F(54); c.fillStyle = '#fff'; c.fillText(v, x, y + 60);
  });
  c.font = F(30, 500); c.fillStyle = '#a3a8b8'; c.textAlign = 'center'; c.fillText(S().profile.name ? `${S().profile.name} · Forja` : 'Forja', W / 2, H - 110);
  const blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
  const file = new File([blob], `forja-semana-${ws}.png`, { type: 'image/png' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Minha semana na Forja' }); return; }
  } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
  ui.toast('Imagem baixada ✓');
}
function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
