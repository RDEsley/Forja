'use strict';
/* ============================================================
   FORJA — animações dos exercícios (SVG + SMIL, sem arquivos)
   Bonequinho com articulações: cada exercício tem a pose A (início)
   e só os pontos que mudam na pose B (fim). O navegador anima A→B→A.
   Coordenadas num quadro de 200×150, chão em y=140.
   ============================================================ */

// segmentos padrão (vista lateral): [ponto1, ponto2, grupo]
const SEG_SIDE = [['s', 'h', 'neck'], ['s', 'p', 'torso'], ['s', 'e', 'arm'], ['e', 'w', 'fore'], ['p', 'k', 'thigh'], ['k', 'a', 'shin']];
const SEG_FRONT = [['s', 'h', 'neck'], ['s', 'p', 'torso'], ['sl', 'sr', 'torso'], ['sl', 'e', 'arm'], ['e', 'w', 'fore'], ['sr', 'e2', 'arm'], ['e2', 'w2', 'fore'], ['p', 'k', 'thigh'], ['k', 'a', 'shin'], ['p', 'k2', 'thigh'], ['k2', 'a2', 'shin']];

// cenários reutilizáveis
const P = {
  benchFlat: '<rect x="38" y="99" width="118" height="9" rx="4" class="mv-eq"/><path d="M50 108v31M144 108v31" class="mv-eqs"/>',
  benchIncline: '<path d="M72 116L116 70" class="mv-pad"/><rect x="60" y="112" width="40" height="8" rx="4" class="mv-eq"/><path d="M80 120v19M110 78l12 61" class="mv-eqs"/>',
  seat: (x, y, w = 34) => `<rect x="${x}" y="${y}" width="${w}" height="8" rx="4" class="mv-eq"/><path d="M${x + w / 2} ${y + 8}V139" class="mv-eqs"/>`,
  pulley: (x, y) => `<circle cx="${x}" cy="${y}" r="5" class="mv-eq"/>`,
  tower: (x) => `<path d="M${x} 4V139" class="mv-eqs"/>`,
  rack: '<path d="M150 139V40M150 58h-10" class="mv-eqs"/>',
};

// [nome da máquina, músculos, pose A, pose B (só o que muda), extras]
const MOVES = {
  // ---------- TREINO A ----------
  a1: { machine: 'Banco reto + 2 halteres', muscles: 'Peito, ombro da frente, tríceps', hot: ['arm', 'fore', 'torso'],
    props: P.benchFlat, A: { h: [149, 90], s: [131, 93], p: [72, 94], k: [48, 104], a: [46, 138], e: [118, 106], w: [128, 82] },
    B: { e: [131, 70], w: [131, 46] }, tools: [['db', 'w']] },
  a2: { machine: 'Puxador (pulley alto) com barra longa', muscles: 'Costas (dorsal), bíceps', hot: ['arm', 'fore'],
    props: P.seat(70, 112) + P.tower(150) + P.pulley(104, 6) + '<rect x="110" y="96" width="16" height="7" rx="3" class="mv-pad"/>',
    A: { h: [88, 50], s: [86, 66], p: [86, 108], k: [114, 106], a: [116, 138], e: [94, 40], w: [104, 18] },
    B: { e: [80, 86], w: [100, 64] }, tools: [['bar', 'w']], cables: [[[104, 6], 'w']] },
  a3: { machine: 'Banco inclinado (30°) + halteres ou máquina', muscles: 'Peito superior, ombro, tríceps', hot: ['arm', 'fore', 'torso'],
    props: P.benchIncline, A: { h: [126, 60], s: [114, 73], p: [80, 108], k: [56, 110], a: [54, 138], e: [99, 90], w: [112, 64] },
    B: { e: [124, 52], w: [128, 30] }, tools: [['db', 'w']] },
  a4: { machine: 'Remada baixa (cabo + triângulo)', muscles: 'Costas (meio), bíceps', hot: ['arm', 'fore'],
    props: P.seat(52, 116, 44) + P.pulley(176, 96) + '<path d="M176 96V139M128 108v31" class="mv-eqs"/><rect x="124" y="100" width="9" height="22" rx="3" class="mv-pad"/>',
    A: { h: [76, 56], s: [74, 72], p: [70, 112], k: [102, 96], a: [124, 112], e: [100, 82], w: [124, 90] },
    B: { e: [56, 92], w: [86, 92] }, tools: [['handle', 'w']], cables: [[[176, 96], 'w']] },
  a5: { machine: 'Peck deck (voador)', muscles: 'Peito', hot: ['arm', 'fore'], view: 'front',
    props: '<rect x="84" y="100" width="32" height="8" rx="4" class="mv-eq"/><path d="M100 108V139M70 20v100M130 20v100" class="mv-eqs"/>',
    A: { h: [100, 30], s: [100, 46], sl: [86, 50], sr: [114, 50], p: [100, 98], e: [56, 56], w: [50, 38], e2: [144, 56], w2: [150, 38], k: [90, 104], a: [88, 138], k2: [110, 104], a2: [112, 138] },
    B: { e: [80, 64], w: [94, 70], e2: [120, 64], w2: [106, 70] }, tools: [['pad', 'w'], ['pad', 'w2']] },
  a6: { machine: 'Leg press 45°', muscles: 'Quadríceps, glúteo', hot: ['thigh', 'shin'],
    props: '<path d="M30 92L72 124" class="mv-pad"/><path d="M60 124h40M96 139l60-100" class="mv-eqs"/>',
    A: { h: [30, 78], s: [42, 90], p: [72, 114], k: [80, 72], a: [112, 82], e: [58, 108], w: [74, 116] },
    B: { k: [100, 88], a: [132, 56] }, tools: [['plate', 'a']] },
  a7: { machine: 'Panturrilha em pé (máquina ou degrau)', muscles: 'Panturrilha', hot: ['shin'],
    props: '<rect x="86" y="130" width="34" height="10" rx="3" class="mv-eq"/>',
    A: { h: [100, 26], s: [100, 42], p: [100, 84], k: [101, 106], a: [100, 128], t: [112, 130], e: [102, 64], w: [104, 84] },
    B: { h: [100, 16], s: [100, 32], p: [100, 74], k: [101, 96], a: [102, 118], e: [102, 54], w: [104, 74] }, extra: [['a', 't', 'shin']] },
  a8: { machine: 'Polia alta com corda (ajoelhado)', muscles: 'Abdômen', hot: ['torso'],
    props: P.tower(70) + P.pulley(78, 8),
    A: { h: [112, 46], s: [106, 60], p: [100, 100], k: [102, 134], a: [70, 136], e: [118, 60], w: [110, 46] },
    B: { h: [136, 96], s: [126, 86], e: [138, 82], w: [132, 74] }, tools: [['rope', 'w']], cables: [[[78, 8], 'w']] },
  a9: { machine: 'Colchonete (no chão)', muscles: 'Abdômen, lombar', hot: ['torso'], hold: true,
    props: '<rect x="30" y="137" width="160" height="4" rx="2" class="mv-eq"/>',
    A: { h: [166, 104], s: [150, 110], p: [100, 118], k: [70, 126], a: [40, 132], e: [150, 134], w: [174, 134] },
    B: { p: [100, 116] } },
  a10: { machine: 'Barra (W ou reta) em pé', muscles: 'Bíceps', hot: ['fore', 'arm'],
    A: { h: [100, 28], s: [100, 44], p: [100, 86], k: [101, 112], a: [100, 138], e: [102, 68], w: [108, 92] },
    B: { w: [122, 48] }, tools: [['disk', 'w']] },
  a11: { machine: 'Polia alta com barrinha ou corda', muscles: 'Tríceps', hot: ['fore', 'arm'],
    props: P.tower(150) + P.pulley(144, 8),
    A: { h: [104, 28], s: [100, 44], p: [96, 86], k: [98, 112], a: [96, 138], e: [104, 70], w: [124, 54] },
    B: { w: [112, 96] }, tools: [['handle', 'w']], cables: [[[144, 8], 'w']] },

  // ---------- TREINO B ----------
  b1: { machine: 'Barra livre (ou máquina de remada)', muscles: 'Costas, bíceps', hot: ['arm', 'fore'],
    A: { h: [136, 52], s: [122, 62], p: [80, 88], k: [96, 112], a: [88, 138], e: [123, 86], w: [124, 110] },
    B: { e: [100, 62], w: [110, 86] }, tools: [['disk', 'w']] },
  b2: { machine: 'Banco reto com barra (ou máquina)', muscles: 'Peito, ombro da frente, tríceps', hot: ['arm', 'fore', 'torso'],
    props: P.benchFlat + P.rack, A: { h: [149, 90], s: [131, 93], p: [72, 94], k: [48, 104], a: [46, 138], e: [118, 104], w: [130, 80] },
    B: { e: [131, 70], w: [131, 46] }, tools: [['disk', 'w']] },
  b3: { machine: 'Puxador (pulley alto) com pegada fechada', muscles: 'Costas (dorsal), bíceps', hot: ['arm', 'fore'],
    props: P.seat(70, 112) + P.tower(150) + P.pulley(104, 6) + '<rect x="110" y="96" width="16" height="7" rx="3" class="mv-pad"/>',
    A: { h: [88, 50], s: [86, 66], p: [86, 108], k: [114, 106], a: [116, 138], e: [96, 42], w: [102, 20] },
    B: { e: [82, 88], w: [96, 60] }, tools: [['handle', 'w']], cables: [[[104, 6], 'w']] },
  b4: { machine: 'Banco reto + 1 halter', muscles: 'Costas, bíceps', hot: ['arm', 'fore'],
    props: P.benchFlat,
    A: { h: [142, 74], s: [126, 80], p: [72, 86], k: [84, 98], a: [58, 98], k2: [64, 114], a2: [60, 138], e: [127, 104], w: [128, 126], e2: [140, 90], w2: [142, 98] },
    B: { e: [104, 66], w: [112, 92] }, tools: [['db', 'w']], extra: [['s', 'e2', 'back'], ['e2', 'w2', 'back'], ['p', 'k2', 'back'], ['k2', 'a2', 'back']] },
  b5: { machine: 'Crossover (duas polias altas)', muscles: 'Peito (parte de baixo)', hot: ['arm', 'fore'], view: 'front',
    props: P.tower(24) + P.tower(176) + P.pulley(30, 10) + P.pulley(170, 10),
    A: { h: [100, 30], s: [100, 46], sl: [86, 50], sr: [114, 50], p: [100, 98], e: [62, 40], w: [42, 26], e2: [138, 40], w2: [158, 26], k: [92, 118], a: [88, 138], k2: [108, 118], a2: [112, 138] },
    B: { e: [80, 76], w: [96, 96], e2: [120, 76], w2: [104, 96] }, tools: [['handle', 'w'], ['handle', 'w2']], cables: [[[30, 10], 'w'], [[170, 10], 'w2']] },
  b6: { machine: 'Cadeira flexora', muscles: 'Posterior da coxa', hot: ['shin', 'thigh'],
    props: P.seat(62, 104, 50) + '<path d="M64 104L60 58" class="mv-pad"/><rect x="104" y="88" width="16" height="7" rx="3" class="mv-pad"/>',
    A: { h: [76, 42], s: [74, 58], p: [76, 100], k: [114, 100], a: [150, 102], e: [88, 80], w: [100, 98] },
    B: { a: [104, 134] }, tools: [['pad', 'a']] },
  b7: { machine: '1 halter segurado no peito', muscles: 'Quadríceps, glúteo', hot: ['thigh', 'shin'],
    A: { h: [100, 28], s: [100, 44], p: [98, 86], k: [102, 112], a: [100, 138], e: [108, 64], w: [110, 52] },
    B: { h: [104, 58], s: [100, 74], p: [86, 112], k: [118, 116], e: [110, 92], w: [112, 80] }, tools: [['db', 'w']] },
  b8: { machine: 'Banco reto ou colchonete', muscles: 'Abdômen (parte de baixo)', hot: ['thigh', 'torso'],
    props: '<rect x="30" y="137" width="160" height="4" rx="2" class="mv-eq"/>',
    A: { h: [168, 126], s: [150, 130], p: [100, 131], k: [70, 131], a: [40, 131], e: [130, 133], w: [110, 134] },
    B: { k: [100, 96], a: [100, 62] } },
  b9: { machine: 'Colchonete (no chão)', muscles: 'Oblíquos, abdômen', hot: ['torso'], hold: true,
    props: '<rect x="30" y="137" width="160" height="4" rx="2" class="mv-eq"/>',
    A: { h: [164, 96], s: [150, 104], p: [100, 120], k: [70, 128], a: [40, 134], e: [150, 134], w: [172, 134] },
    B: { p: [100, 114] } },
  b10: { machine: 'Halteres em pé (pegada neutra)', muscles: 'Bíceps, antebraço', hot: ['fore', 'arm'],
    A: { h: [100, 28], s: [100, 44], p: [100, 86], k: [101, 112], a: [100, 138], e: [102, 68], w: [106, 92] },
    B: { w: [120, 48] }, tools: [['dbv', 'w']] },
  b11: { machine: 'Banco reto + barra W', muscles: 'Tríceps', hot: ['fore'],
    props: P.benchFlat, A: { h: [149, 90], s: [131, 93], p: [72, 94], k: [48, 104], a: [46, 138], e: [124, 52], w: [128, 26] },
    B: { w: [146, 70] }, tools: [['disk', 'w']] },
};

// formas dos equipamentos que acompanham a mão/pé (desenhadas em torno de 0,0)
const TOOL = {
  db: '<rect x="-12" y="-2.5" width="24" height="5" rx="2" class="mv-tool"/><rect x="-15" y="-8" width="7" height="16" rx="2" class="mv-tool"/><rect x="8" y="-8" width="7" height="16" rx="2" class="mv-tool"/>',
  dbv: '<rect x="-2.5" y="-12" width="5" height="24" rx="2" class="mv-tool"/><rect x="-8" y="-15" width="16" height="7" rx="2" class="mv-tool"/><rect x="-8" y="8" width="16" height="7" rx="2" class="mv-tool"/>',
  disk: '<circle r="12" class="mv-tool"/><circle r="3" fill="#07080b"/>',
  bar: '<rect x="-18" y="-3" width="36" height="6" rx="3" class="mv-tool"/>',
  handle: '<rect x="-6" y="-4" width="12" height="8" rx="3" class="mv-tool"/>',
  rope: '<path d="M0 0l-6 8M0 0l6 8" class="mv-rope"/><circle r="3.5" class="mv-tool"/>',
  plate: '<rect x="-15" y="-4" width="30" height="8" rx="3" class="mv-tool" transform="rotate(-58)"/>',
  pad: '<circle r="6" class="mv-tool"/>',
};

const moves = {
  has: (id) => !!MOVES[id],
  get: (id) => MOVES[id],

  // gera o SVG animado de um exercício
  svg(id, size = 200) {
    const m = MOVES[id];
    if (!m) return '';
    const A = m.A, B = { ...m.A, ...m.B };
    const still = reduceMotion();
    const dur = m.hold ? '2.6s' : '2.8s';
    // A → B (subida/esforço) → pausa → volta controlada para A
    const anim = (attr, a, b) => (still || a === b ? '' : `<animate attributeName="${attr}" values="${a};${b};${b};${a}" keyTimes="0;.38;.52;1" calcMode="spline" keySplines=".45 0 .25 1;0 0 1 1;.45 0 .25 1" dur="${dur}" repeatCount="indefinite"/>`);
    const segs = [...(m.extra || []).filter((x) => x[2] === 'back'), ...(m.view === 'front' ? SEG_FRONT : SEG_SIDE), ...(m.extra || []).filter((x) => x[2] !== 'back')];
    const line = ([p1, p2, g], cls) => {
      const [x1, y1] = A[p1], [x2, y2] = A[p2], [bx1, by1] = B[p1], [bx2, by2] = B[p2];
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}">${anim('x1', x1, bx1)}${anim('y1', y1, by1)}${anim('x2', x2, bx2)}${anim('y2', y2, by2)}</line>`;
    };
    const hot = new Set(m.hot || []);
    const body = segs.map((sg) => line(sg, 'mv-out')).join('') +
      segs.map((sg) => line(sg, sg[2] === 'back' ? 'mv-back' : hot.has(sg[2]) ? 'mv-hot' : 'mv-limb')).join('');
    const head = `<circle cx="${A.h[0]}" cy="${A.h[1]}" r="10" class="mv-head">${anim('cx', A.h[0], B.h[0])}${anim('cy', A.h[1], B.h[1])}</circle>`;
    const cables = (m.cables || []).map(([[fx, fy], pt]) => `<line x1="${fx}" y1="${fy}" x2="${A[pt][0]}" y2="${A[pt][1]}" class="mv-cable">${anim('x2', A[pt][0], B[pt][0])}${anim('y2', A[pt][1], B[pt][1])}</line>`).join('');
    const tools = (m.tools || []).map(([t, pt]) => {
      const a = `${A[pt][0]} ${A[pt][1]}`, b = `${B[pt][0]} ${B[pt][1]}`;
      return `<g transform="translate(${a})">${TOOL[t]}${still || a === b ? '' : `<animateTransform attributeName="transform" type="translate" values="${a};${b};${b};${a}" keyTimes="0;.38;.52;1" calcMode="spline" keySplines=".45 0 .25 1;0 0 1 1;.45 0 .25 1" dur="${dur}" repeatCount="indefinite"/>`}</g>`;
    }).join('');
    return `<svg class="mv" viewBox="0 0 200 150" width="${size}" height="${size * 0.75}" role="img" aria-label="Animação do movimento">
      <line x1="6" y1="140" x2="194" y2="140" class="mv-floor"/>${m.props || ''}${cables}${body}${head}${tools}</svg>`;
  },
};
