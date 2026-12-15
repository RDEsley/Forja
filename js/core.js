'use strict';
/* ============================================================
   FORJA — núcleo: utilidades, datas locais, dados do plano e store
   ============================================================ */

// ---------- utilidades ----------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pad = (n) => String(n).padStart(2, '0');
const num = (v) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : 0; };
const fmt = (n, d = 0) => Number(n || 0).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const sum = (arr, f = (x) => x) => arr.reduce((a, x) => a + (f(x) || 0), 0);
const hashStr = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const deepClone = (o) => JSON.parse(JSON.stringify(o));

// ---------- datas (sempre fuso local; nunca toISOString para chave do dia) ----------
const DOW = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const DOW_S = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const MON = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

const D = {
  key(d = new Date()) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; },
  today() { return D.key(new Date()); },
  parse(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); },
  add(k, n) { const d = D.parse(k); d.setDate(d.getDate() + n); return D.key(d); },
  diff(a, b) { return Math.round((D.parse(a) - D.parse(b)) / 864e5); }, // a - b em dias
  dow(k) { return D.parse(k).getDay(); },
  weekStart(k = D.today()) { const w = D.dow(k); return D.add(k, w === 0 ? -6 : 1 - w); }, // semana começa na segunda
  weekDays(ws) { return Array.from({ length: 7 }, (_, i) => D.add(ws, i)); },
  long(k) { const d = D.parse(k); return `${DOW[d.getDay()]}, ${d.getDate()} de ${MON[d.getMonth()]}`; },
  short(k) { const d = D.parse(k); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`; },
  full(k) { const d = D.parse(k); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`; },
  hm(ts) { const d = new Date(ts); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; },
  minOfDay(hhmm) { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; },
  dur(sec) { sec = Math.max(0, Math.round(sec)); const m = Math.floor(sec / 60), s = sec % 60; return `${m}:${pad(s)}`; },
  durLong(sec) { const h = Math.floor(sec / 3600), m = Math.round((sec % 3600) / 60); return h ? `${h}h${pad(m)}` : `${m} min`; },
};

// ---------- dados padrão do plano ----------
const ex = (id, name, sets, min, max, rest, o = {}) => ({ id, name, sets, min, max, rest, unit: 'reps', optional: false, each: false, tip: '', ...o });

const DEFAULT_WORKOUTS = {
  A: {
    name: 'Peito + Costas (ênfase peito) + Abdômen',
    exercises: [
      ex('a1', 'Supino reto com halteres', 4, 8, 10, 90, { tip: 'Escápulas presas no banco, desça até a linha do peito, sem quicar.' }),
      ex('a2', 'Puxada frontal pegada aberta', 4, 8, 10, 90, { tip: 'Puxe com os cotovelos em direção ao quadril, peito para cima.' }),
      ex('a3', 'Supino inclinado (máquina/halteres)', 3, 10, 12, 75, { tip: 'Banco a 30°. Controle a descida em 2 segundos.' }),
      ex('a4', 'Remada baixa sentada (triângulo)', 3, 10, 12, 75, { tip: 'Coluna neutra, junte as escápulas no fim do movimento.' }),
      ex('a5', 'Crucifixo máquina (peck deck)', 3, 12, 15, 60, { tip: 'Cotovelos levemente flexionados, aperte o peito no meio.' }),
      ex('a6', 'Leg press 45°', 3, 10, 12, 90, { optional: true, tip: 'Proteção para a corrida. Não trave os joelhos no topo.' }),
      ex('a7', 'Panturrilha em pé', 3, 15, 15, 45, { optional: true, tip: 'Amplitude total, pausa de 1 s lá em cima.' }),
      ex('a8', 'Abdominal na polia', 3, 12, 15, 45, { tip: 'Enrole a coluna, quem puxa é o abdômen, não o braço.' }),
      ex('a9', 'Prancha', 3, 30, 45, 45, { unit: 'sec', tip: 'Glúteo contraído, quadril alinhado. Respire.' }),
      ex('a10', 'Rosca direta (bi-set)', 2, 12, 12, 15, { optional: true, tip: 'Cotovelos colados ao corpo. Emende com o tríceps.' }),
      ex('a11', 'Tríceps na polia (bi-set)', 2, 12, 12, 60, { optional: true, tip: 'Estenda tudo e segure 1 s embaixo.' }),
    ],
  },
  B: {
    name: 'Costas + Peito (ênfase costas) + Abdômen',
    exercises: [
      ex('b1', 'Remada curvada (barra/máquina)', 4, 8, 10, 90, { tip: 'Tronco ~45°, puxe a barra para o umbigo.' }),
      ex('b2', 'Supino reto (barra/máquina)', 4, 8, 10, 90, { tip: 'Pés firmes no chão, barra desce na linha do mamilo.' }),
      ex('b3', 'Puxada frontal pegada fechada', 3, 10, 12, 75, { tip: 'Pegada supinada, puxe até o queixo.' }),
      ex('b4', 'Remada unilateral com halter', 3, 10, 12, 60, { each: true, tip: 'Puxe o cotovelo para trás, sem girar o tronco.' }),
      ex('b5', 'Crossover polia (alta p/ baixa)', 3, 12, 15, 60, { tip: 'Junte as mãos na frente do quadril, peito aberto.' }),
      ex('b6', 'Cadeira flexora ou Stiff leve', 3, 10, 12, 75, { optional: true, tip: 'Posterior forte = menos lesão na corrida.' }),
      ex('b7', 'Agachamento goblet', 3, 10, 10, 75, { optional: true, tip: 'Halter no peito, desça entre as pernas, joelho alinhado ao pé.' }),
      ex('b8', 'Elevação de pernas', 3, 10, 15, 45, { tip: 'Sem balançar. Desça devagar.' }),
      ex('b9', 'Prancha lateral', 3, 30, 30, 45, { unit: 'sec', each: true, tip: 'Corpo em linha reta, quadril alto.' }),
      ex('b10', 'Rosca martelo (bi-set)', 2, 12, 12, 15, { optional: true, tip: 'Pegada neutra. Emende com o tríceps testa.' }),
      ex('b11', 'Tríceps testa (bi-set)', 2, 12, 12, 60, { optional: true, tip: 'Cotovelos apontados para o teto.' }),
    ],
  },
};

const DEFAULT_MEALS = [
  { id: 'cafe', time: '07:00', name: 'Café da manhã', desc: '2 pães + 3 ovos mexidos + queijo, leite integral com achocolatado, 1 banana', kcal: 750, prot: 35, optional: false },
  { id: 'lanche', time: '10:00', name: 'Lanche', desc: 'Iogurte integral + granola + mel OU castanhas + 1 fruta', kcal: 300, prot: 10, optional: false },
  { id: 'almoco', time: '12:30', name: 'Almoço', desc: 'Arroz (4–5 colheres), feijão (1 concha), 150 g de carne/frango, salada, 1 colher de azeite', kcal: 750, prot: 40, optional: false },
  { id: 'shake', time: '15:30', name: 'Lanche + Shake', desc: 'Pão com ovo + shake (receita abaixo)', kcal: 1000, prot: 60, optional: false },
  { id: 'jantar', time: '20:00', name: 'Jantar', desc: 'Igual ao almoço OU hambúrguer caseiro (pão, carne, queijo, ovo)', kcal: 700, prot: 35, optional: false },
  { id: 'ceia', time: '22:30', name: 'Ceia', desc: 'Leite integral + 2 colheres de pasta de amendoim, ou pão com requeijão', kcal: 250, prot: 10, optional: true },
];

const SHAKE = [
  ['Leite integral', '300 ml'], ['Whey', '30 g (1 scoop)'], ['Banana grande', '1 un'],
  ['Aveia', '40 g (4 col. sopa)'], ['Leite em pó', '30 g (3 col. sopa)'], ['Pasta de amendoim', '30 g (1 col. cheia)'],
];

// fases do plano de corrida (12 semanas)
const RUN_PHASES = [
  { from: 1, to: 3, mon: 25, int: { n: 8, hard: 60, easy: 120 }, fri: 20, post: '0–10 min' },
  { from: 4, to: 6, mon: 30, int: { n: 6, hard: 120, easy: 120 }, fri: 25, post: '10 min' },
  { from: 7, to: 9, mon: 35, int: { n: 5, hard: 180, easy: 120 }, fri: 30, post: '10–15 min' },
  { from: 10, to: 12, mon: 40, int: { n: 4, hard: 240, easy: 120 }, fri: 30, post: '10–15 min' },
];

const QUOTES = [
  'Disciplina é lembrar o que você quer.', 'Hoje conta. Ontem já foi.', 'Pequeno e todo dia ganha de grande e às vezes.',
  'Comer também é treino.', 'O shake não se toma sozinho.', 'Carga sobe devagar. Desistência é rápida.',
  'Ninguém vê o treino. Todo mundo vê o resultado.', 'Cansado é diferente de acabado.', 'Faz o básico bem feito.',
  'A constância é o atalho.', 'Seu eu de daqui a 6 meses está contando com você.', 'Sem pressa, sem pausa.',
  'Respira, ajusta, executa.', 'Uma série de cada vez.', 'Dormir bem também é treinar.', 'Corre devagar hoje pra correr longe amanhã.',
  'Feito é melhor que perfeito.', 'O peso da barra não muda. Você muda.', 'Motivação acaba. Hábito fica.', 'Volta. Sempre volta.',
  'Músculo se constrói no prato e na cama.', 'Ego fora, técnica dentro.', 'Um dia ruim de treino ainda é um treino.',
  'Quem anota, evolui.', 'Água, comida, sono. Repete.', 'Respeita a dor, ignora a preguiça.',
  'O difícil fica normal. Aí você sobe.', 'Não precisa gostar. Precisa fazer.', 'A forja é lenta. O aço é forte.', 'Hoje você é a versão que treina.',
];

const TIPS_APETITE = [
  ['Coma de 3 em 3 horas', 'Mesmo sem fome. Coloque alarme (os lembretes do app ajudam).'],
  ['Calorias líquidas', 'Shake, vitamina, leite integral, suco de uva integral — enchem menos.'],
  ['Densifique', 'Azeite no arroz (1 colher = 120 kcal), pasta de amendoim, queijo, granola, castanhas, aveia.'],
  ['Água entre refeições', 'Beba entre as refeições, não durante — água enche o estômago.'],
  ['Hambúrguer pode', 'Pão + carne + queijo é proteína e caloria. Só não troque toda janta por isso.'],
];

const RULES = [
  ['Progressão de carga', 'Use carga em que as 2 últimas repetições sejam difíceis. Fechou o topo da faixa em todas as séries? Suba a carga (+1–2 kg halteres, +2,5–5 kg máquina).'],
  ['Zona 2', 'Ritmo em que você consegue falar frases completas. Se não conversa, está rápido demais.'],
  ['Regra dos 10%', 'Não aumente o volume semanal de corrida em mais de ~10%.'],
  ['Peso caindo', 'Se o peso cair 2 semanas seguidas, corte a corrida de sexta e coma mais. Ganhar peso é a prioridade nº 1.'],
  ['Dor', 'Dor aguda e pontual (canela, joelho, pé) = parar e descansar. Dor que piora correndo não é “superar limite”.'],
  ['Sono', 'Durma 7–9 h por noite. Sono ruim derruba ganho de massa.'],
  ['Água', 'Urina amarelo-clara = ok. Some +500–750 ml por hora de exercício. Corrida > 60 min: eletrólitos.'],
  ['Abdômen', '2–3x por semana é suficiente. Todo dia não define mais, só cansa.'],
];

const REVIEW_ITEMS = [
  'Peso subiu 1–2 kg no mês? (se não, +300 kcal/dia)',
  'Cargas subiram na maioria dos exercícios?',
  'Ritmo da corrida Z2 ficou mais rápido no mesmo esforço?',
  'Sem dor persistente? (se tiver, reduzir corrida e procurar avaliação)',
  'Foto de frente/lado/costas na mesma luz',
];

// metas sugeridas a partir do corpo (Mifflin-St Jeor x atividade + superávit para ganho de massa)
function suggestGoals({ sex = 'M', age = 25, height = 175, weight = 70 }) {
  const bmr = 10 * weight + 6.25 * height - 5 * age + (sex === 'F' ? -161 : 5);
  const water = Math.max(2000, Math.round((35 * weight) / 100) * 100);
  return { kcal: Math.round((bmr * 1.55 + 400) / 50) * 50, protein: Math.round((2 * weight) / 5) * 5, water, waterTrain: water + 500 };
}

// ---------- store (localStorage + versionamento) ----------
const SCHEMA_VERSION = 1;

function defaultState() {
  const today = D.today();
  return {
    schemaVersion: SCHEMA_VERSION,
    profile: {
      name: '', sex: 'M', age: 25, height: 175, startWeight: 70,
      kcal: 3000, protein: 100, water: 2500, waterTrain: 3000,
      startDate: today, theme: 'dark', onboarded: false, warmup: 5,
    },
    workouts: deepClone(DEFAULT_WORKOUTS),
    meals: deepClone(DEFAULT_MEALS),
    sessions: [],
    active: null,
    runs: [],
    days: {},
    weights: [],
    measures: [],
    weeks: {},
    reviews: {},
    xp: {},
    badges: {},
    notified: {},
    meta: { createdAt: Date.now(), updatedAt: 0 },
  };
}

// migrações: cada função leva o estado da versão N para N+1
const MIGRATIONS = {
  // 1: (s) => { ...; s.schemaVersion = 2; return s; },
};

function migrate(s) {
  if (!s || typeof s !== 'object') return defaultState();
  let v = s.schemaVersion || 1;
  while (MIGRATIONS[v]) { s = MIGRATIONS[v](s); v = s.schemaVersion; }
  // garante campos novos sem quebrar dados antigos
  const def = defaultState();
  for (const k of Object.keys(def)) if (s[k] === undefined) s[k] = def[k];
  s.profile = { ...def.profile, ...s.profile };
  s.meta = { ...def.meta, ...s.meta };
  return s;
}

const store = {
  KEY: 'forja:state',
  state: null,
  ok: true,

  load() {
    let raw = null;
    try { raw = localStorage.getItem(this.KEY); } catch (e) { this.ok = false; }
    try { this.state = raw ? migrate(JSON.parse(raw)) : defaultState(); }
    catch (e) { console.warn('Estado corrompido, iniciando do zero', e); this.state = defaultState(); }
    return this.state;
  },

  // grava; touch=false quando o estado veio da nuvem (não marca alteração local)
  save(touch = true) {
    if (touch) this.state.meta.updatedAt = Date.now();
    try { localStorage.setItem(this.KEY, JSON.stringify(this.state)); this.ok = true; }
    catch (e) {
      this.ok = false;
      if (typeof ui !== 'undefined') ui.toast('⚠ Não consegui salvar no aparelho (armazenamento cheio ou bloqueado). Exporte um backup!', { type: 'err', ms: 6000 });
    }
    if (touch && typeof sync !== 'undefined') sync.schedule();
  },

  // aplica mutação, salva, recalcula conquistas e re-renderiza
  update(fn, { render = true } = {}) {
    fn(this.state);
    this.save();
    if (typeof logic !== 'undefined') logic.afterChange();
    if (render && typeof app !== 'undefined') app.render();
  },

  get(k = D.today()) { return this.state.days[k] || { water: [], meals: {}, extra: [], creatine: false, sleep: false }; },
  day(k = D.today()) { return (this.state.days[k] ||= { water: [], meals: {}, extra: [], creatine: false, sleep: false }); },

  export() {
    const blob = new Blob([JSON.stringify({ app: 'forja', exportedAt: new Date().toISOString(), state: this.state }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `forja-backup-${D.today()}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  },

  validate(obj) {
    const s = obj && obj.state ? obj.state : obj;
    if (!s || typeof s !== 'object') throw new Error('Arquivo inválido.');
    if (typeof s.schemaVersion !== 'number' || s.schemaVersion > SCHEMA_VERSION) throw new Error('Versão de dados incompatível.');
    for (const k of ['profile', 'workouts', 'meals', 'sessions', 'runs', 'days']) if (!(k in s)) throw new Error(`Backup sem o campo "${k}".`);
    if (!Array.isArray(s.sessions) || !Array.isArray(s.runs) || !Array.isArray(s.meals)) throw new Error('Estrutura do backup inválida.');
    return migrate(s);
  },

  replace(s, touch = true) { this.state = s; this.save(touch); },
  reset() { try { localStorage.removeItem(this.KEY); } catch (e) { /* */ } this.state = defaultState(); this.save(); },
};
