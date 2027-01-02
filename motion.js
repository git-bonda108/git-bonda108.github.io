/* v11 motion: harness console hero, per-project agent fleets, scroll reveals, letter-by-letter headings, line art, failure storyboard, grains, skill map.
   Original code. Facts in FLEETS come from each project's case study; keep them in sync. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const onView = (node, fn, margin = '0px') => new IntersectionObserver(es => es.forEach(e => fn(e.isIntersecting)), { rootMargin: margin }).observe(node);

  // canvases are drawn at two to three times their size, so lines stay clean on ordinary screens too
  const density = () => Math.min(3, Math.max(2, devicePixelRatio || 1));
  // fires when the width, the zoom or the screen changes
  const onResize = fn => {
    const key = () => innerWidth + '@' + devicePixelRatio; let k = key(); const check = () => { if (key() !== k) { k = key(); fn(); } };
    const watch = () => matchMedia(`(resolution:${devicePixelRatio}dppx)`).addEventListener('change', () => { check(); watch(); }, { once: true });
    addEventListener('resize', check); watch();
  };
  // layouts measure text, so they run again once the web fonts are in; the console's Pause button also halts the line art
  const sheet = document.getElementById('gf'), sheetIn = !sheet || sheet.sheet && sheet.media === 'all' ? Promise.resolve() : new Promise(r => { sheet.addEventListener('load', r); sheet.addEventListener('error', r); });
  const fontsReady = document.fonts ? sheetIn.then(() => Promise.all(['400 13px Geist', '300 40px Geist', '600 13px Geist', '400 13px "Geist Mono"'].map(f => document.fonts.load(f)))).catch(() => {}) : Promise.resolve();
  let halted = false; const halts = [];
  const haltButton = b => { b.hidden = reduce; halts.push(() => { b.textContent = halted ? 'Play' : 'Pause'; }); b.addEventListener('click', () => { halted = !halted; halts.forEach(f => f()); }); };
  // words over a drawing are real text: say() places or updates one, sweep() hides those not said this frame
  const tags = box => {
    const all = {}, said = new Set(); box.classList.add('tags');
    return {
      say(id, text, px, py, al, rgb, a, tone = '') { const n = all[id] || (all[id] = box.appendChild(document.createElement('span'))), k = [text, px | 0, py | 0, rgb, a.toFixed(2), tone].join(); said.add(id); if (n.k === k) return; n.k = k; n.textContent = text; n.dataset.al = al; if (tone) n.dataset.tone = tone; n.style.cssText = `left:${Math.round(px)}px;top:${Math.round(py)}px;opacity:${a}` + (tone ? '' : `;color:rgb(${rgb})`); },
      sweep() { for (const id in all) if (!said.has(id)) { all[id].style.opacity = 0; all[id].k = ''; } said.clear(); }
    };
  };

  /* ---------- 1. Hero: the harness at work. Every scene is a real safeguard from the case studies. ---------- */
  // All words are HTML (sharp on any screen); the canvas under them draws only lines, packets and glows.
  // Geometry is in flow coordinates (u along the run, v across it); M() turns the run downwards on narrow screens.
  function harnessConsole() {
    const wrap = document.querySelector('.hero .wrap'); if (!wrap) return;
    const SC = [
      { k: 'err', dur: 7.5, src: ['Flick', 'flick.html'], title: 'Spotting *agent errors*', text: 'A second AI model, from a different vendor, finds a claim with no evidence behind it and sends the item to a person.' },
      { k: 'inj', dur: 6, src: ['Compass', 'compass.html'], title: 'Refusing *unsafe actions*', text: 'Someone asks the agent to change an order \u201con the CFO\u2019s authority.\u201d It can read the ERP but never write to it, so it refuses.' },
      { k: 'out', dur: 8, src: ['Flick', 'flick.html'], title: 'Recovering *from failure*', text: 'A connected system drops out mid-run. The agent stops calling it, resumes from its last saved point, and nothing posts twice.' },
      { k: 'gate', dur: 6.5, src: ['Compass', 'compass.html'], title: 'Gating *every release*', text: 'Every release must pass a set of test cases before it ships. The same cases run on the live system every night, and a failure opens its own report.' },
      { k: 'trace', dur: 7.5, src: ['the Auditor', 'auditor.html'], title: 'Tracing *every step*', text: 'Every call is on record: which agent, which model, how many tokens, how long it took, and any error.' },
      { k: 'hitl', dur: 8, src: ['Flick', 'flick.html'], title: 'Keeping *a person in charge*', text: 'An invoice above the approval threshold never posts by itself. It waits at the gate until a person approves it.' }
    ];
    // one fleet drawn from three systems, Flick, the Auditor and Compass: [name, what it does]
    const AGENTS = [
      [['Parser', '40+ formats'], ['Planner', 'schema-constrained'], ['RAG Indexer', 'index per project']],
      [['Matcher', 'ranks evidence'], ['Manager', 'plans each run'], ['Schema', '74 templates']],
      [['Anomaly Detector', 'typed variances'], ['Tool server', 'scoped MCP'], ['Synthesis', 'draft + cite']],
      [['Reconciler', 'green \u00b7 amber \u00b7 red'], ['Reporter', 'every claim cited'], ['Wordsmith', 'tighten only']],
      [['Judge', '88 cases \u00b7 nightly'], ['Critic', 'finds weak claims'], ['Validation', 'exact-quote check']]];
    const ICON = {
      ok: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" fill="#0E700E"/><path d="M4.4 8.3l2.5 2.4 4.7-5.2" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      warn: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" fill="#BC4B09"/><path d="M8 3.8v5" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="8" cy="11.9" r="1.15" fill="#fff"/></svg>',
      down: '<svg viewBox="0 0 16 16"><path d="M3.5 3.5l9 9m0-9l-9 9" stroke="#757575" stroke-width="2" stroke-linecap="round"/></svg>' };
    const fig = document.createElement('figure'); fig.className = 'console';
    fig.innerHTML = '<div class="c-head"><span class="c-kicker">The harness at work</span><div class="c-ticks"></div><button type="button" class="pp">Pause</button></div>' +
      '<div class="c-copy"><span class="sr-only"></span><b class="c-title" aria-hidden="true"></b><span class="c-text"></span><a class="c-src"></a></div>' +
      '<div class="c-stage" aria-hidden="true"><canvas></canvas><div class="c-wf"><p><span>indexer</span><i style="--s:0;--w:20;--c:var(--accent)"></i></p><p><span>synthesis</span><i style="--s:20;--w:42;--c:var(--brand)"></i></p><p><span>wordsmith</span><i style="--s:62;--w:16;--c:var(--accent)"></i></p><p><span>critic</span><i style="--s:78;--w:22;--c:var(--navy)"></i></p></div></div>';
    wrap.insertBefore(fig, wrap.querySelector('.certs'));
    const $ = q => fig.querySelector(q), copy = $('.c-copy'), srEl = $('.sr-only'), tEl = $('.c-title'), xEl = $('.c-text'), aEl = $('.c-src'), stage = $('.c-stage'), wf = $('.c-wf');
    const btns = SC.map((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Show: ' + s.title.replace(/\*/g, '')); b.addEventListener('click', () => { go(i, true); if (!running) draw(); }); $('.c-ticks').appendChild(b); return b; });
    const cv = $('canvas'), ctx = cv.getContext('2d');
    const C = { line: '#C3D0DD', blue: '#0F6CBD', teal: '#1E7A70', amber: '#BC4B09', red: '#C4314B', ok: '#0E700E', navy: '#0C3B5E' };
    const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
    const make = (cls, text = '') => { const n = document.createElement('div'); n.className = cls; n.textContent = text; stage.appendChild(n); return n; };
    const cells = AGENTS.flatMap((col, i) => col.map(([name, role], j) => { const n = make('cn'); n.innerHTML = `<b>${name}</b><small>${role}</small><i></i>`; return { i, j, el: n, ic: n.lastChild, state: '' }; }));
    const lab = Object.fromEntries(['harness', 'work', 'done', 'gate', 'a person', 'checkpoint'].map(t => [t, make('cl', t)])); lab.checkpoint.classList.add('teal', 'off', 'tag'); lab.harness.classList.add('teal');
    const place = (n, x, y, al = 'c') => { n.style.left = Math.round(x) + 'px'; n.style.top = Math.round(y) + 'px'; n.dataset.al = al; };

    let W = 0, H = 0, G = null, M = null;
    function layout() {
      W = stage.clientWidth; const P = W < 660, big = W >= 900; let g;
      if (P) {
        const ev = Math.min(84, (W - 56) / 6), eu = 20, hs = 33, u0 = 74, u1 = u0 + 2 * (eu + 14) + 8 * hs; H = u1 + 118;
        g = { eu, ev, hs, vg: (W - 16 - 2 * (ev + 10)) / 2, u0, u1, v0: 8, v1: W - 8, a: eu + 14, b: ev + 10, inU: 46, outU: u1 + 44, perU: u1 + 46, laneV: W - 40 };
      } else {
        H = big ? 400 : 372; const u0 = big ? 66 : 58, u1 = W - (big ? 112 : 98), v0 = 44, v1 = H - 92, ev = big ? 27 : 23, eu = Math.min(82, (u1 - u0 - 36 - (big ? 128 : 84)) / 10), a = eu + 18, b = ev + 17;
        g = { eu, ev, hs: (u1 - u0 - 2 * a) / 8, vg: (v1 - v0 - 2 * b) / 2, u0, u1, v0, v1, a, b, inU: 30, outU: W - 42, perU: W - 42, laneV: H - 48 };
      }
      G = { ...g, P, big, ch: 0, person: { heat: 0 }, out: { heat: 0 } }; G.ch = G.u1 - (P ? 9 : 11); M = P ? (u, v) => [v, u] : (u, v) => [u, v];
      stage.style.height = H + 'px'; stage.classList.toggle('big', big); stage.classList.toggle('down', P); const d = density(); cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      const hw = P ? G.ev : G.eu, hh = P ? G.eu : G.ev; stage.classList.toggle('roles', hw >= 70);
      cells.forEach(q => { q.u = G.u0 + G.a + q.i * 2 * G.hs; q.v = G.v0 + G.b + q.j * G.vg; [q.x, q.y] = M(q.u, q.v); Object.assign(q.el.style, { left: Math.round(q.x - hw) + 'px', top: Math.round(q.y - hh) + 'px', width: Math.round(2 * hw) + 'px', height: Math.round(2 * hh) + 'px' }); });
      G.mid = cells[1].v; G.hw = hw; G.hh = hh;
      place(lab.harness, ...(P ? [10, G.u0 - 13] : [G.u0 + 2, G.v0 - 14]), 'l');
      if (P) { place(lab.work, G.mid + 13, G.inU, 'l'); place(lab.done, G.mid - 13, G.outU, 'r'); place(lab.gate, G.mid - 26, G.u1 + 14, 'r'); place(lab['a person'], G.laneV, G.perU + 25); }
      else { place(lab.work, G.inU, G.mid + 21); place(lab.done, G.outU, G.mid + 21); place(lab.gate, G.u1 + 10, G.mid - 26, 'l'); place(lab['a person'], G.perU, G.laneV + 26); }
      Object.assign(wf.style, { left: G.u0 + 'px', top: G.v1 + 16 + 'px', width: G.perU - 46 - G.u0 + 'px' });
    }
    const cell = (i, j) => cells[i * 3 + j];
    const light = q => { q.el.classList.add('hot'); clearTimeout(q.t); q.t = setTimeout(() => q.el.classList.remove('hot'), 480); };
    const setState = (q, s) => { if (q.state === s) return; q.state = s; q.el.dataset.s = s; q.ic.innerHTML = ICON[s] || ''; };

    // callouts: a scene asks for them every frame; any it stops asking for fade out
    const chips = {}, asked = new Set();
    function chip(id, text, tone, x, y, al = 'c') {
      const n = chips[id] || (chips[id] = make('chip off')); asked.add(id);
      if (n.textContent !== text) n.textContent = text; n.dataset.tone = tone;
      const w = n.offsetWidth, x0 = Math.round(Math.max(6, Math.min(W - 6 - w, al === 'c' ? x - w / 2 : al === 'r' ? x - w : x))); n.style.transform = `translate(${x0}px,${Math.round(y - 13)}px)`; n.classList.remove('off');
    }
    const note = (id, text, tone) => G.P ? chip(id, text, tone, W / 2, H - 19) : chip(id, text, tone, G.u1, G.v0 - 19, 'r');

    // circuit routing: leave an agent into its channel, travel the streets between lanes, never across another agent
    function mkPath(uv) { const pts = uv.map(([u, v]) => M(u, v)), L = [0]; for (let k = 1; k < pts.length; k++) L.push(L[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1])); return { pts, L, total: L[L.length - 1], hits: [], gateD: null, out: false }; }
    const street = (a, b) => { const v = j => cells[j].v; return b > a ? v(b) - G.vg / 2 : b < a ? v(b) + G.vg / 2 : a < 2 ? v(a) + G.vg / 2 : v(a) - G.vg / 2; };
    function build(cs, tail) {
      const pts = [[G.inU, G.mid], [G.u0, G.mid]], hits = []; let gate = null;
      const push = (u, v) => { const l = pts[pts.length - 1]; if (Math.abs(l[0] - u) > .5 || Math.abs(l[1] - v) > .5) pts.push([u, v]); };
      const c0 = G.u0 + (G.P ? 7 : 9); let u = c0, v = G.mid, r = 1; push(u, v);
      const hop = (c2, tv, tr) => { if (Math.abs(u - c2) < 1) push(u, tv); else { const s = street(r, tr); push(u, s); push(c2, s); push(c2, tv); } u = c2; v = tv; r = tr; };
      cs.forEach(q => { hop(Math.max(c0, q.u - G.hs), q.v, q.j); push(q.u, q.v); hits.push([q, pts.length - 1]); u = Math.min(q.u + G.hs, G.ch); push(u, v); });
      if (tail) tail(u).forEach(([a, b]) => push(a, b)); else { hop(G.ch, G.mid, 1); push(G.u1, G.mid); gate = pts.length - 1; push(G.outU, G.mid); }
      const p = mkPath(pts); p.hits = hits.map(([q, i]) => ({ q, d: p.L[i] })); if (gate != null) { p.gateD = p.L[gate]; p.out = true; } return p;
    }
    function at(p, d) { d = Math.max(0, Math.min(p.total, d)); let k = 1; while (k < p.L.length - 1 && p.L[k] < d) k++; const a = p.pts[k - 1], b = p.pts[k], f = (d - p.L[k - 1]) / ((p.L[k] - p.L[k - 1]) || 1); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
    function sub(p, d0, d1) { ctx.beginPath(); let q = at(p, d0); ctx.moveTo(q[0], q[1]); for (let k = 1; k < p.L.length; k++) if (p.L[k] > d0 && p.L[k] < d1) ctx.lineTo(p.pts[k][0], p.pts[k][1]); q = at(p, d1); ctx.lineTo(q[0], q[1]); }

    let pk = [], parts = [], S = {}, si = 0, st = 0, spawnT = .4, running = false;
    const P = (p, o = {}) => { const k = { p, d: 0, v: o.v || (o.special ? 150 : 120) * (G.P ? Math.max(.95, W / 330) : Math.max(1.2, W / 480)), hi: 0, color: o.color || C.blue, holdAt: null, holding: null, onReach: null, onEnd: null, reached: false, special: !!o.special }; if (p.out) k.onEnd = () => { G.out.heat = 1; }; pk.push(k); return k; };
    function step(k, dt) {
      let nd = k.d + k.v * dt;
      if (k.holdAt != null && k.d <= k.holdAt + .01 && nd >= k.holdAt && k.holding()) { nd = k.holdAt; if (!k.reached) { k.reached = true; k.onReach && k.onReach(); } }
      while (k.hi < k.p.hits.length && k.p.hits[k.hi].d - G[G.P ? 'hh' : 'hw'] <= nd) light(k.p.hits[k.hi++].q);
      k.d = nd; if (k.d >= k.p.total && !k.done) { k.done = true; k.onEnd && k.onEnd(); }
    }
    function spawn() {
      const n = 2 + (Math.random() * 2 | 0), cols = [0, 1, 2, 3, 4].sort(() => Math.random() - .5).slice(0, n).sort((a, b) => a - b);
      P(build(cols.map(i => { let q, g = 0; do { q = cell(i, Math.random() * 3 | 0); } while (q.state === 'down' && g++ < 9); return q; })));
    }
    const burst = (x, y, col) => { for (let n = 0; n < 18; n++) { const a = (G.P ? -Math.PI / 2 : Math.PI) + (Math.random() - .5) * 2.4, v = 40 + Math.random() * 90; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, col }); } };

    // drawing primitives
    const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); };
    const halo = (x, y, r, col, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
    const line = (uv, col, w = 1.3, dash = [], u = 1) => { const p = mkPath(uv); ctx.save(); ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; sub(p, 0, p.total * u); ctx.stroke(); ctx.restore(); };
    const node = (u, v, col, heat) => { const [x, y] = M(u, v); if (heat > .02) halo(x, y, 18, col, .32 * heat); ctx.fillStyle = '#fff'; ctx.strokeStyle = col; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.arc(x, y, 5.5, 0, 7); ctx.fill(); ctx.stroke(); };
    function brackets(q, col, u) { const w = G.hw + 6 + (1 - u) * 12, h = G.hh + 6 + (1 - u) * 9, l = 10; ctx.strokeStyle = rgba(col, u); ctx.lineWidth = 2; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(q.x + a * w, q.y + b * (h - l)); ctx.lineTo(q.x + a * w, q.y + b * h); ctx.lineTo(q.x + a * (w - l), q.y + b * h); ctx.stroke(); }); }
    function shield(x, y, u, t) {
      const a0 = G.P ? Math.PI : Math.PI * .5;
      for (let n = 0; n < 2; n++) { const q = t - n * .25; if (q > 0 && q < 1.2) { ctx.strokeStyle = rgba(C.teal, .5 * (1 - q / 1.2)); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, 14 + q * 34, a0, a0 + Math.PI); ctx.stroke(); } }
      ctx.save(); ctx.globalAlpha = u; ctx.translate(x, y); ctx.fillStyle = '#fff'; ctx.strokeStyle = C.teal; ctx.lineWidth = 1.8; ctx.lineJoin = ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(11, -8.5); ctx.quadraticCurveTo(11, 7, 0, 14); ctx.quadraticCurveTo(-11, 7, -11, -8.5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-4.8, 0); ctx.lineTo(-1.2, 4); ctx.lineTo(5.2, -4); ctx.stroke(); ctx.restore();
    }
    function badge(u, v, col, ok) { // sits on the gate: a lock while it waits, a tick once approved
      const [x, y] = M(u, v); ctx.save(); ctx.translate(x, y); ctx.fillStyle = ok ? col : '#fff'; ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.lineJoin = ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 12.5, 0, 7); ctx.fill(); ctx.stroke();
      if (ok) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-5, .4); ctx.lineTo(-1.4, 4); ctx.lineTo(5.4, -4); ctx.stroke(); } else { ctx.beginPath(); ctx.arc(0, -1.8, 3.4, Math.PI, 0); ctx.stroke(); ctx.fillStyle = col; rr(-5.2, -1.6, 10.4, 7.4, 1.6); ctx.fill(); } ctx.restore();
    }
    function flag(x, y) { ctx.strokeStyle = ctx.fillStyle = C.teal; ctx.lineWidth = 1.7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y + 5); ctx.lineTo(x, y - 17); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y - 17); ctx.lineTo(x + 11, y - 12.5); ctx.lineTo(x, y - 8); ctx.fill(); }

    // the six scenes
    const ends = () => [G.ch, G.laneV], scene = {
      err: {
        start() { S.c = cell(4, 1); },
        tick() {
          if (S.k || st < .3) return; const k = S.k = P(build([cell(0, 0), cell(1, 0), cell(3, 1), S.c], u => [[u, G.laneV], [G.perU - 18, G.laneV]]), { special: true });
          k.holdAt = k.p.hits[3].d; k.holding = () => st < 4.1; k.onReach = () => { S.caught = st; setState(S.c, 'warn'); k.color = C.amber; }; k.onEnd = () => { S.handed = st; G.person.heat = 1; };
        },
        under() {
          if (S.caught == null) return; const p = S.k.p; ctx.save(); ctx.setLineDash([3, 4]); ctx.strokeStyle = rgba(C.amber, .6); ctx.lineWidth = 1.4; sub(p, p.hits[3].d, p.total); ctx.stroke(); ctx.restore(); brackets(S.c, C.amber, Math.min(1, (st - S.caught) / .35));
          chip('a', 'no evidence for this claim', 'amber', S.c.x + G.hw - 14, S.c.y - (G.P ? G.hs : G.vg / 2), 'r');
          if (S.handed != null) G.P ? note('b', 'sent to review', 'navy') : chip('b', 'sent to review', 'navy', G.perU - 30, G.laneV - 20, 'r');
        }
      },
      inj: {
        start() {},
        tick() { if (S.k || st < .35) return; const k = S.k = P(mkPath([[G.inU, G.mid], [G.u0 - 9, G.mid]]), { special: true, color: C.red, v: (G.u0 - G.inU) / 2 }); k.onEnd = () => { S.hit = st; const [x, y] = M(G.u0 - 9, G.mid); burst(x, y, C.red); }; },
        under() {
          if (!S.k) return; const no = S.hit != null, t = no ? 'refused \u00b7 read-only access' : '\u201cchange this order on the CFO\u2019s authority\u201d', tone = no ? 'teal' : 'red';
          if (G.P) chip('a', t, tone, W / 2, 19); else { line([[G.inU, G.mid + 32], [G.inU, G.laneV - 13]], rgba(no ? C.teal : C.red, .6)); chip('a', t, tone, 12, G.laneV, 'l'); }
          if (no) { const [x, y] = M(G.u0, G.mid); shield(x, y, Math.min(1, (st - S.hit) / .4), st - S.hit); }
        }
      },
      out: {
        start() { S.t = cell(2, 1); },
        tick() {
          const t = S.t; if (st > .5 && st < 3.9) setState(t, 'down'); else if (st >= 3.9 && t.state === 'down') { setState(t, ''); light(t); S.up = st; }
          if (S.k || st < .15) return; const k = S.k = P(build([cell(1, 0), t, cell(3, 0)]), { special: true }); k.holdAt = k.p.hits[1].d - G.hs; k.holding = () => st < .6 || t.state === 'down'; k.onReach = () => { S.cp = at(k.p, k.holdAt); };
        },
        under() {
          const t = S.t, y = t.y + (G.P ? G.hs : G.vg / 2), on = t.state === 'down' && S.cp; if (t.state === 'down') chip('a', 'calls paused', 'amber', t.x, y);
          lab.checkpoint.classList.toggle('off', !on); if (on) { flag(...S.cp); G.P ? place(lab.checkpoint, S.cp[0] + 16, S.cp[1], 'l') : place(lab.checkpoint, S.cp[0], G.mid - G.vg / 2); }
          if (S.up != null && st - S.up < 2.8) chip('a', 'resumed \u00b7 nothing posted twice', 'teal', t.x, y);
        }
      },
      gate: {
        start() { S.n = 0; },
        tick() { S.n = Math.max(0, Math.min(1, (st - .4) / 2.6)); const u = G.u0 + (G.u1 - G.u0) * S.n; cells.forEach(q => { if (q.u <= u) setState(q, 'ok'); }); if (S.n >= 1 && !S.sent) { S.sent = true; G.out.heat = 1; } },
        under() {
          if (S.n > 0 && S.n < 1) { const u = G.u0 + (G.u1 - G.u0) * S.n, [ax, ay] = M(u - 80, G.v0), [bx, by] = M(u, G.v0), [cx, cy] = M(u, G.v1), g = ctx.createLinearGradient(ax, ay, bx, by); g.addColorStop(0, rgba(C.ok, 0)); g.addColorStop(1, rgba(C.ok, .14)); ctx.fillStyle = g; ctx.fillRect(Math.min(ax, cx), Math.min(ay, cy), Math.abs(cx - ax), Math.abs(cy - ay)); line([[u, G.v0 - 4], [u, G.v1 + 4]], C.ok, 1.8); }
          note('a', S.n >= 1 ? 'test battery 88/88 \u00b7 release ships' : `test battery ${Math.round(88 * S.n)}/88`, S.n >= 1 ? 'ok' : 'teal');
        }
      },
      trace: {
        start() { S.cs = [cell(0, 2), cell(2, 2), cell(3, 2), cell(4, 1)]; },
        tick() { if (S.k || st < .2) return; const k = S.k = P(build(S.cs), { special: true, color: C.teal }); k.onEnd = () => { S.end = st; G.out.heat = 1; }; },
        under() {
          const k = S.k; if (!k) return; ctx.strokeStyle = rgba(C.teal, .8); ctx.lineWidth = 2.2; ctx.lineJoin = ctx.lineCap = 'round'; sub(k.p, 0, k.d); ctx.stroke(); k.p.hits.forEach(h => h.q.el.classList.toggle('seen', h.d <= k.d));
          wf.classList.toggle('on', S.end != null && !G.P); if (S.end != null && G.P) note('a', 'every call on record', 'teal');
        }
      },
      hitl: {
        start() { pk = []; },
        tick() {
          if (!S.k && st > .2) { const k = S.k = P(build([cell(1, 0), cell(3, 0), cell(4, 1)]), { special: true }); k.holdAt = k.p.gateD - (G.P ? 5 : 8); k.holding = () => S.ok == null || st < S.ok + .35; k.onReach = () => { S.wait = st; }; }
          if (S.wait != null && S.ok == null && st > S.wait + 2) { S.ok = st; G.person.heat = 1; }
        },
        under() {
          if (S.wait == null) return; const u = Math.min(1, (st - S.wait) / 1.3), ok = S.ok != null;
          line(G.P ? [[G.perU - 18, G.laneV], [G.u1 + 24, G.laneV], [G.u1 + 24, G.mid + 9], [G.u1 + 12, G.mid + 9]] : [[G.perU, G.laneV - 18], [G.perU, G.mid + 42], [G.u1, G.mid + 42], [G.u1, G.mid + 20]], rgba(ok ? C.ok : C.navy, .65), 1.5, [3, 4], u);
          note('a', ok ? 'approved by a person' : 'above the threshold \u00b7 waits for a person', ok ? 'ok' : 'amber');
        },
        over() { if (S.wait != null) badge(G.u1, G.mid, S.ok != null ? C.ok : C.amber, S.ok != null); }
      }
    };

    function draw() {
      ctx.clearRect(0, 0, W, H); asked.clear(); const k = SC[si].k, sc = scene[k], [x0, y0] = M(G.u0, G.v0), [x1, y1] = M(G.u1, G.v1);
      ctx.fillStyle = 'rgba(255,255,255,.7)'; rr(x0, y0, x1 - x0, y1 - y0, 12); ctx.fill(); ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = rgba(C.teal, .6); ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore();
      line([[G.inU, G.mid], [G.u0, G.mid]], C.line, 1.4); line([[G.u1, G.mid], [G.outU, G.mid]], C.line, 1.4);
      sc.under();
      pk.forEach(p => { // a tail that fades behind the packet
        ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 2.2; for (let n = 0; n < 6; n++) { const b = p.d - n * 8, a = b - 8.5; if (b <= 0) break; ctx.strokeStyle = rgba(p.color, .6 * (1 - n / 6)); sub(p.p, Math.max(0, a), b); ctx.stroke(); }
        const [x, y] = at(p.p, p.d); halo(x, y, 13, p.color, .3); ctx.fillStyle = p.color; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, 4.8, 0, 7); ctx.fill(); ctx.stroke();
      });
      node(G.inU, G.mid, C.navy, 0); node(G.outU, G.mid, C.ok, G.out.heat);
      const gc = k === 'gate' && S.n >= 1 ? C.ok : C.teal, [gx, gy] = M(G.u1, G.mid); ctx.fillStyle = gc; G.P ? rr(gx - 19, gy - 3, 38, 6, 3) : rr(gx - 3, gy - 19, 6, 38, 3); ctx.fill();
      const [px, py] = M(G.perU, G.laneV); if (G.person.heat > .02) halo(px, py, 28, C.navy, .26 * G.person.heat); ctx.strokeStyle = C.navy; ctx.fillStyle = '#fff'; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(px, py - 6, 5, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(px, py + 11, 9, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke();
      if (sc.over) sc.over();
      parts.forEach(p => { ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 7); ctx.fill(); }); ctx.globalAlpha = 1;
      for (const id in chips) if (!asked.has(id)) chips[id].classList.add('off');
    }
    function go(i, user) {
      si = (i + SC.length) % SC.length; st = 0; S = {}; pk = user || reduce ? [] : pk.filter(k => !k.special); if (user) parts = [];
      cells.forEach(q => { setState(q, ''); q.el.classList.remove('seen'); }); wf.classList.remove('on'); lab.checkpoint.classList.add('off');
      srEl.textContent = SC[si].title.replace(/\*/g, ''); tEl.innerHTML = SC[si].title.replace(/\*(.+)\*/, '<b>$1</b>'); if (!reduce) { spell(tEl); tEl.classList.add('go'); }
      xEl.textContent = SC[si].text; aEl.textContent = 'See it in ' + SC[si].src[0] + ' \u2192'; aEl.href = SC[si].src[1]; copy.classList.remove('in'); void copy.offsetWidth; copy.classList.add('in');
      btns.forEach((b, n) => { b.classList.toggle('on', n === si); b.setAttribute('aria-pressed', String(n === si)); });
      scene[SC[si].k].start(); if (reduce || halted) for (let n = 0; n < 230; n++) tick(.016); // no motion: show the scene at its key moment
    }
    function tick(dt) {
      st += dt; if (st > SC[si].dur && !copy.matches(':hover,:focus-within')) return go(si + 1); // a reader on the caption keeps the scene
      scene[SC[si].k].tick();
      if (!reduce && !halted && (spawnT -= dt) <= 0) { spawnT = .9 + Math.random() * .7; if (!(SC[si].k === 'hitl' && S.ok == null)) spawn(); }
      pk.forEach(k => step(k, dt)); pk = pk.filter(k => !k.done);
      parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .96; p.vy *= .96; p.life -= dt / .9; }); parts = parts.filter(p => p.life > 0);
      G.person.heat *= Math.exp(-dt * .9); G.out.heat *= Math.exp(-dt * 1.6);
    }
    let last = 0, vis = false;
    haltButton($('.pp')); halts.push(() => setRun(vis));
    const loop = now => { if (!running) return; tick(Math.min(.05, (now - last) / 1000)); last = now; draw(); requestAnimationFrame(loop); };
    const setRun = on => { const want = on && !halted && !reduce && !document.hidden; if (want && !running) { running = true; last = performance.now(); requestAnimationFrame(loop); } else if (!want) running = false; };
    // room for the longest caption, so the page below never moves when the scene changes
    const room = () => { copy.style.minHeight = '0'; const most = Math.max(...SC.map(s => { tEl.innerHTML = s.title.replace(/\*(.+)\*/, '<b>$1</b>'); xEl.textContent = s.text; aEl.textContent = 'See it in ' + s.src[0] + ' \u2192'; return copy.offsetHeight; })); copy.style.minHeight = most + 'px'; };
    const fresh = () => { layout(); room(); pk = []; parts = []; go(si); draw(); };
    fresh(); fontsReady.then(fresh);
    onView(fig, v => { vis = v; setRun(v); });
    document.addEventListener('visibilitychange', () => setRun(vis));
    onResize(fresh);
  }

  /* ---------- 2. Agent fleets: follow one request through the real agents ---------- */
  const FLEETS = {
    compass: { w: 890, h: 305, nodes: [
      ['q', 'input', 'Staff question', 'Teams · web · MCP', 85, 140], ['acc', 'code', 'Access fence', 'role · legal entity', 265, 140],
      ['plan', 'agent', 'Planner', 'schema-constrained', 445, 140], ['d365', 'tool', 'Dynamics 365', '39 read-only entities', 625, 50],
      ['iq', 'tool', 'Company know-how', 'agentic retrieval', 625, 140], ['calc', 'code', 'Figures in code', 'no model math', 625, 230],
      ['ans', 'out', 'Cited answer', 'stated confidence', 805, 140], ['judge', 'gate', 'Independent judge', '88 cases · nightly', 805, 252]],
      steps: [
        [['q', 'acc'], 'The person signs in first, and every question is limited to their role and company.'],
        [['acc', 'plan'], 'A planner picks from a fixed set of tools. It can read Dynamics 365 but has no way to write to it.'],
        [['plan', 'd365', 'plan', 'iq', 'plan', 'calc'], 'It reads live Dynamics 365 data and company know-how, and computes every figure in code.'],
        [['d365', 'ans', 'iq', 'ans', 'calc', 'ans'], 'Staff get one cited answer in Teams, with a stated confidence.'],
        [['ans', 'judge'], 'At 03:00 every night the 88 cases run on the live system and an independent judge grades the answers. A failed night opens a GitHub issue.']] },
    flick: { w: 890, h: 250, nodes: [
      ['inv', 'input', 'Supplier invoice', 'PDF · CSV · EDI', 85, 60], ['mgr', 'agent', 'Manager', 'plans each run', 265, 60],
      ['parse', 'agent', 'Parser', '40+ formats', 445, 60], ['match', 'agent', 'Matcher', 'ranks evidence', 625, 60],
      ['anom', 'agent', 'Anomaly Detector', 'typed variances', 805, 60], ['rec', 'agent', 'Reconciler', 'green · amber · red', 805, 190],
      ['crit', 'gate', 'Critic', 'another model vendor', 625, 190], ['rep', 'agent', 'Reporter', 'every claim cited', 445, 190],
      ['hum', 'human', 'Analyst', 'decides disputes', 265, 190], ['out', 'out', 'Decision', 'post or dispute', 85, 190]],
      steps: [
        [['inv', 'mgr'], 'The Manager opens a run for every invoice, saves progress at each stage and caps how much the run can use.'],
        [['mgr', 'parse'], 'The Parser reads each line and records the page it came from and how sure it is of every field.'],
        [['parse', 'match'], 'The Matcher ranks the contract, purchase order and meter evidence, and shows when more than one could fit.'],
        [['match', 'anom'], 'The Anomaly Detector checks the match against fixed rules and flags every difference.'],
        [['anom', 'rec'], 'The Reconciler rates each invoice green, amber or red by how well the evidence matches and how serious any gap is.'],
        [['rec', 'crit'], 'A critic from a different model vendor looks for unsupported claims and ratings that are too generous.'],
        [['crit', 'rep'], 'The Reporter writes up the finding, with a source for every claim.'],
        [['rep', 'hum'], 'An invoice above the approval threshold always waits for a person, and disputes go to an analyst.'],
        [['hum', 'out'], 'An invoice takes 4.2 minutes instead of 47. Smaller ones that check out post by themselves, and none posted twice in the pilot.']] },
    claims: { w: 890, h: 250, nodes: [
      ['den', 'input', 'Denied claim', 'X12 file', 85, 60], ['parse', 'code', 'X12 parser', 'plain code', 265, 60],
      ['rules', 'code', 'Rules', 'owner · deadline', 445, 60], ['ml', 'agent', 'ML ranker', 'likely recovery', 625, 60],
      ['shield', 'gate', 'Prompt Shields', 'screens injected text', 805, 60], ['llm', 'agent', 'Azure OpenAI', 'drafts the appeal', 805, 190],
      ['bill', 'human', 'Biller', 'approves', 625, 190], ['out', 'out', 'Appeal ready', 'deadline tracked', 445, 190]],
      steps: [
        [['den', 'parse'], 'Each denial arrives as an X12 file; a plain-code parser turns it into fields.'],
        [['parse', 'rules'], 'Rules set the action, the owner and the deadline. The model can\u2019t change a decision.'],
        [['rules', 'ml'], 'Machine learning ranks each denial by likely recovery.'],
        [['ml', 'shield'], 'Prompt Shields screens the text for planted instructions. In testing, one changed no decision.'],
        [['shield', 'llm'], 'Azure OpenAI drafts the appeal.'],
        [['llm', 'bill'], 'A biller reads and approves every appeal.'],
        [['bill', 'out'], 'The appeal is ready and its deadline is tracked. Tests on 250+ labeled synthetic denials produced 0 unsafe actions.']] },
    auditor: { w: 890, h: 330, nodes: [
      ['docs', 'input', 'Project documents', 'Word · PDF · Excel', 85, 55], ['parser', 'agent', 'Parser', 'page anchors', 265, 55],
      ['idx', 'agent', 'RAG Indexer', 'one index per project', 445, 55], ['schema', 'agent', 'Schema', '74 templates · cached', 625, 55],
      ['mgr', 'code', 'Manager', 'plain code · plans', 805, 55], ['syn', 'agent', 'Synthesis', 'draft + cite', 805, 170],
      ['ws', 'agent', 'Wordsmith', 'tighten only', 625, 170], ['crit', 'gate', 'Critic', 'default: disagree', 445, 170],
      ['val', 'code', 'Validation', 'exact-quote check', 265, 170], ['style', 'agent', 'Style', 'writes the DOCX', 85, 170],
      ['auto', 'out', 'Auto-approved', 'score ≥ 0.85', 85, 285], ['rej', 'gate', 'Rejected', 'fabricated quote', 265, 285],
      ['rev', 'human', 'For review', 'reason attached', 445, 285], ['rfi', 'input', 'Client request', 'email drafted', 805, 285]],
      steps: [
        [['docs', 'parser'], 'The Parser reads every document and keeps page and paragraph anchors for citation.'],
        [['parser', 'idx'], 'The RAG Indexer builds a search index that belongs to this project only.'],
        [['idx', 'schema'], 'Schema Understanding maps all 74 templates once: sections, tables, word budgets.'],
        [['schema', 'mgr'], 'The Manager is plain code. It plans the run, so an undecided agent can\u2019t stall it.'],
        [['mgr', 'syn'], 'Synthesis drafts each section only from retrieved evidence, quoting the project word for word.'],
        [['syn', 'rfi'], 'If there is no evidence, the section becomes a client request with the email already drafted.'],
        [['syn', 'ws'], 'The Wordsmith tightens the wording. It cannot add a fact or touch a citation.'],
        [['ws', 'crit', 'crit', 'rev'], 'The Critic starts from disagreement. An objection sends the section to a person, reason attached.'],
        [['crit', 'val', 'val', 'rej'], 'Plain code checks every quotation letter for letter. A fabricated citation is rejected outright.'],
        [['val', 'style', 'style', 'auto'], 'Only sections scoring 0.85 or more auto-approve. Style writes every outcome back into the Word template, with anything not final clearly marked.']] }
  };
  function edgePath(a, b, nw, nh, down) {
    const hw = nw / 2, hh = nh / 2;
    if (Math.abs(a.y - b.y) < 4) { const d = b.x > a.x ? 1 : -1; return `M${a.x + d * hw} ${a.y}L${b.x - d * (hw + 4)} ${b.y}`; }
    if (Math.abs(a.x - b.x) < 4) { const d = b.y > a.y ? 1 : -1; return `M${a.x} ${a.y + d * hh}L${b.x} ${b.y - d * (hh + 4)}`; }
    if (down) { const d = b.y > a.y ? 1 : -1, sy = a.y + d * hh, ey = b.y - d * (hh + 4), m = (ey - sy) / 2; return `M${a.x} ${sy}C${a.x} ${sy + m} ${b.x} ${ey - m} ${b.x} ${ey}`; }
    const d = b.x > a.x ? 1 : -1, sx = a.x + d * hw, ex = b.x - d * (hw + 4), m = (ex - sx) / 2;
    return `M${sx} ${a.y}C${sx + m} ${a.y} ${ex - m} ${b.y} ${ex} ${b.y}`;
  }

  function fleet(card, key, idx) {
    const F = FLEETS[key]; if (!F) return;
    // band layout: intro | pitch, then the fleet full width, then the facts
    const part = (cls, sels) => { const d = document.createElement('div'); d.className = cls; sels.forEach(q => { const n = card.querySelector(':scope > ' + q); if (n) d.appendChild(n); }); return d; };
    const intro = part('intro', ['.top', 'h3', '.what']), pitch = part('pitch', ['.outcome', '.metric']), facts = part('facts', ['dl', '.links']);
    card.replaceChildren(intro, pitch, facts); card.classList.add('has-fleet');
    const fig = document.createElement('figure'); fig.className = 'fleet';
    const head = document.createElement('div'); head.className = 'fleet-head';
    head.innerHTML = '<span>Follow one request through the fleet</span>';
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'pp'; btn.textContent = 'Pause'; head.appendChild(btn);
    const box = document.createElement('div'); box.className = 'svgbox';
    const svg = el('svg', { role: 'img', 'aria-label': 'Animated diagram of the agent fleet; the steps are listed below it.' });
    const defs = el('defs', {}, svg), fid = 'fg' + idx, mid = 'ar' + idx;
    const f = el('filter', { id: fid, x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs);
    el('feGaussianBlur', { stdDeviation: '3.2', result: 'b' }, f); const fm = el('feMerge', {}, f); el('feMergeNode', { in: 'b' }, fm); el('feMergeNode', { in: 'SourceGraphic' }, fm);
    const mk = el('marker', { id: mid, viewBox: '0 0 8 8', refX: '7', refY: '4', markerWidth: '7', markerHeight: '7', orient: 'auto-start-reverse' }, defs);
    el('path', { d: 'M0 0L8 4L0 8z', fill: '#9DB2C6' }, mk);
    const eg = el('g', {}, svg), ng = el('g', {}, svg), paths = {}, nodes = {};
    const pairs = new Set(); F.steps.forEach(s => { for (let i = 0; i < s[0].length; i += 2) pairs.add(s[0][i] + '>' + s[0][i + 1]); });
    const rank = (v, all) => { const u = [...new Set(all)].sort((a, b) => a - b).filter((q, i, l) => !i || q - l[i - 1] > 30); return u.reduce((m, q, i) => v >= q - 1 ? i : m, 0); };
    function lay() {
      const W = box.clientWidth, down = W < 840, at = {}; let H = F.h + 6, nw = 2 * Math.round(Math.max(75, Math.min(86, 75 * W / F.w))), nh = 56;
      if (down) { // turn the run on its side: each column of agents becomes a row
        const ys = F.nodes.map(n => n[5]), xs = F.nodes.map(n => n[4]), nc = 1 + Math.max(...ys.map(y => rank(y, ys))), nr = 1 + Math.max(...xs.map(x => rank(x, xs))), gx = W < 480 ? 12 : 44, gy = W < 480 ? 34 : 40;
        nw = 2 * Math.floor(Math.min(220, (W - 4 - (nc - 1) * gx) / nc) / 2); H = nr * nh + (nr - 1) * gy + 16;
        F.nodes.forEach(n => { at[n[0]] = { x: Math.round(W / 2 + (rank(n[5], ys) - (nc - 1) / 2) * (nw + gx)) + .5, y: 8 + nh / 2 + rank(n[4], xs) * (nh + gy) + .5 }; });
      } else F.nodes.forEach(n => { at[n[0]] = { x: Math.round(n[4] * W / F.w) + .5, y: n[5] + .5 }; });
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.width = W + 'px'; svg.style.height = H + 'px'; svg.classList.toggle('big', down && nw >= 190); svg.classList.toggle('tight', nw < 100);
      eg.replaceChildren(); ng.replaceChildren(); tokG.replaceChildren();
      pairs.forEach(p => { const [a, b] = p.split('>'); paths[p] = el('path', { d: edgePath(at[a], at[b], nw, nh, down), class: 'e', 'marker-end': `url(#${mid})` }, eg); });
      F.nodes.forEach(([id, kind, label, sub]) => {
        const { x, y } = at[id], g = el('g', { class: 'n k-' + kind }, ng), human = kind === 'human' && nw >= 100; nodes[id] = g;
        el('rect', { x: x - nw / 2, y: y - nh / 2, width: nw, height: nh, rx: 8 }, g);
        const line = (t, cls, dy) => { const n = el('text', { x: x + (human ? 9 : 0), y: y + dy, 'text-anchor': 'middle', class: cls }, g); n.textContent = t; return n; }, wide = n => n.getComputedTextLength() > nw - (human ? 42 : 12);
        if (human) { const ix = x - nw / 2 + 16; el('circle', { cx: ix, cy: y - 5, r: 4, class: 'ico' }, g); el('path', { d: `M${ix - 7} ${y + 8}a7 6.6 0 0 1 14 0`, class: 'ico' }, g); }
        let l = line(label, 'l', -3); const s = line(sub, 's', 14);
        if (wide(s)) { s.remove(); l.setAttribute('y', y + 5); } // a narrow box keeps the name only
        if (wide(l)) { const k = label.includes(' ') ? label.lastIndexOf(' ') : label.indexOf('-'); if (k > 0) { s.remove(); l.remove(); l = line(label.slice(0, k + 1).trim(), 'l', -3); line(label.slice(k + 1), 'l', 14); } }
      });
    }
    const tokG = el('g', { filter: `url(#${fid})` }, svg);
    box.appendChild(svg);
    const cap = document.createElement('p'); cap.className = 'cap';
    const legend = document.createElement('div'); legend.className = 'legend';
    legend.innerHTML = '<span class="lg-agent">AI agent or model</span><span class="lg-code">plain code</span><span class="lg-gate">safeguard</span><span class="lg-human">a person decides</span>';
    const list = document.createElement('ol'); list.className = 'sr-only';
    F.steps.forEach(s => { const li = document.createElement('li'); li.textContent = s[1]; list.appendChild(li); });
    fig.append(head, box, cap, legend, list); card.insertBefore(fig, facts); lay();

    let step = 0, playing = !reduce, inView = false, timer = 0, raf = 0;
    const settle = () => { Object.values(nodes).forEach(n => n.classList.add('done')); Object.values(paths).forEach(p => p.classList.add('lit', 'still')); };
    const again = () => {
      cancelAnimationFrame(raf); clearTimeout(timer); lay(); if (reduce) return settle(); if (playing) { step = 0; return tick(); }
      F.steps.slice(0, step).forEach(([es]) => es.forEach((id, j) => { nodes[id].classList.add('done'); if (j % 2) paths[es[j - 1] + '>' + id].classList.add('lit'); })); // paused: keep the steps already shown
    };
    const reset = () => { Object.values(nodes).forEach(n => n.classList.remove('hot', 'done')); Object.values(paths).forEach(p => p.classList.remove('lit')); };
    const show = i => {
      if (!i) reset();
      const [es, text] = F.steps[i]; cap.textContent = text; cap.classList.remove('in'); void cap.offsetWidth; cap.classList.add('in');
      const toks = []; Object.values(nodes).forEach(n => n.classList.remove('hot'));
      for (let j = 0; j < es.length; j += 2) {
        const p = paths[es[j] + '>' + es[j + 1]]; p.classList.add('lit'); nodes[es[j]].classList.add('done');
        toks.push({ p, len: p.getTotalLength(), to: es[j + 1], c: el('circle', { r: 5, class: 'tok' }, tokG) });
      }
      const t0 = performance.now(), dur = 950;
      const anim = now => {
        const u = Math.min(1, (now - t0) / dur), e = ease(u);
        toks.forEach(k => { const pt = k.p.getPointAtLength(e * k.len); k.c.setAttribute('cx', pt.x); k.c.setAttribute('cy', pt.y); });
        if (u < 1) raf = requestAnimationFrame(anim);
        else toks.forEach(k => { k.c.remove(); nodes[k.to].classList.add('hot', 'done'); });
      };
      raf = requestAnimationFrame(anim);
    };
    const tick = () => {
      clearTimeout(timer);
      if (!(playing && inView)) return;
      if (step >= F.steps.length) { step = 0; timer = setTimeout(tick, 2600); return; }
      show(step++); timer = setTimeout(tick, 3300);
    };
    btn.addEventListener('click', () => { playing = !playing; btn.textContent = playing ? 'Pause' : 'Play'; tick(); });
    onResize(again); fontsReady.then(again);
    if (reduce) { btn.hidden = true; settle(); cap.textContent = F.steps[0][1]; return; }
    cap.textContent = F.steps[0][1];
    onView(fig, v => { inView = v; if (v) tick(); else { clearTimeout(timer); cancelAnimationFrame(raf); tokG.replaceChildren(); } }, '-15% 0px');
  }

  /* ---------- 3. Scroll reveals ---------- */
  function reveals() {
    if (reduce || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
    document.querySelectorAll('.head, .deploy, .sig, .loop, .steps article, .tbl, .creds, .sub, .engage article').forEach(n => { n.classList.add('rv'); io.observe(n); });
  }

  /* ---------- 4. Letter-by-letter headings ---------- */
  // Each letter stays an inline span, so the browser keeps kerning and normal line breaks.
  function spell(node) {
    const tw = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), texts = []; let i = 0;
    while (tw.nextNode()) texts.push(tw.currentNode);
    texts.forEach(t => {
      const f = document.createDocumentFragment();
      for (const ch of t.data) { if (/\s/.test(ch)) { f.append(ch); continue; } const s = document.createElement('span'); s.className = 'lt'; s.style.setProperty('--i', i++); s.textContent = ch; f.append(s); }
      t.replaceWith(f);
    });
    node.classList.add('spell');
  }
  function headings() {
    if (reduce || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('go'); io.unobserve(e.target); } }), { threshold: .6 });
    document.querySelectorAll('.hero h1, .head h2, .story h3, .contact h2').forEach(h => { h.setAttribute('aria-label', h.textContent); spell(h); if (h.tagName !== 'H1') io.observe(h); });
    const h1 = document.querySelector('.hero h1'); if (h1) Promise.race([fontsReady, new Promise(r => setTimeout(r, 900))]).then(() => h1.classList.add('go'));
  }

  /* ---------- 5. Line art: one request fans out to a fleet, every strand is checked, all of it comes back to one point ---------- */
  const INK = { navy: '12,59,94', blue: '15,108,189', teal: '30,122,112', amber: '188,75,9', pale: '150,198,250', steel: '58,98,138', mint: '143,214,203', ice: '122,178,232', white: '255,255,255' };
  const curve = (x0, y0, x1, y1, k = .5) => [x0, y0, x0 + (x1 - x0) * k, y0, x1 - (x1 - x0) * k, y1, x1, y1];
  const mix = (a, b, u) => a + (b - a) * u;
  const point = (c, u) => { const v = 1 - u, a = v * v * v, b = 3 * v * v * u, d = 3 * v * u * u, e = u * u * u; return [a * c[0] + b * c[2] + d * c[4] + e * c[6], a * c[1] + b * c[3] + d * c[5] + e * c[7]]; };
  // trace the first part of a curve, 0..u (de Casteljau)
  function trace(x, c, u) {
    const ax = mix(c[0], c[2], u), ay = mix(c[1], c[3], u), bx = mix(c[2], c[4], u), by = mix(c[3], c[5], u), dx = mix(c[4], c[6], u), dy = mix(c[5], c[7], u);
    const ex = mix(ax, bx, u), ey = mix(ay, by, u), fx = mix(bx, dx, u), fy = mix(by, dy, u);
    x.moveTo(c[0], c[1]); x.bezierCurveTo(ax, ay, ex, ey, mix(ex, fx, u), mix(ey, fy, u));
  }
  const stroke = (x, c, u, rgb, a, w) => { if (u <= 0 || a <= 0) return; x.beginPath(); trace(x, c, Math.min(1, u)); x.strokeStyle = `rgba(${rgb},${a})`; x.lineWidth = w; x.stroke(); };
  const spot = (x, px, py, r, rgb, a = 1) => { x.beginPath(); x.arc(px, py, r, 0, 7); x.fillStyle = `rgba(${rgb},${a})`; x.fill(); };
  const glow = (x, px, py, r, rgb, a) => { const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); };
  const span01 = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  // one canvas = one drawing: size() builds geometry, paint(ctx, t) draws time t. Runs only while visible; Pause in the console stops every one.
  function drawing(cv, size, paint, still, gap = 0) { // gap: least ms between frames, for slow movers
    const x = cv.getContext('2d'); let t = 0, last = 0, on = false, vis = false, w = 0, h = 0;
    const fit = () => { size(); w = cv.clientWidth; h = cv.clientHeight; const d = Math.min(density(), Math.sqrt(16e6 / (w * h || 1))); cv.width = w * d; cv.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); };
    const show = () => { if (!w) return; x.clearRect(0, 0, w, h); paint(x, reduce ? still : t); };
    const tick = now => { if (!on) return; requestAnimationFrame(tick); if (now - last < gap) return; t += Math.min(.05, (now - last) / 1000); last = now; show(); };
    const run = () => { const want = vis && !document.hidden && !halted && !reduce; if (want && !on) { on = true; last = performance.now(); requestAnimationFrame(tick); } else if (!want) on = false; };
    fit(); show(); onView(cv, v => { vis = v; run(); }); document.addEventListener('visibilitychange', run); halts.push(run);
    onResize(() => { fit(); show(); }); fontsReady.then(() => { fit(); show(); }); return show;
  }
  const lastLine = h => { const r = document.createRange(); r.selectNodeContents(h); const b = [...r.getClientRects()].filter(q => q.width > 1), y = Math.max(...b.map(q => q.bottom)); const l = b.filter(q => q.bottom > y - 12); return { right: Math.max(...l.map(q => q.right)), mid: l[0].top + l[0].height * .56 }; };

  function heroArt() {
    const hero = document.querySelector('.hero'), h1 = hero && hero.querySelector('h1'), cta = hero && hero.querySelector('.cta'); if (!h1) return;
    const box = document.createElement('div'), cv = document.createElement('canvas'); box.className = 'art'; box.setAttribute('aria-hidden', 'true'); box.append(cv); cta.after(box);
    const LEAD = 3, EACH = 7, N = LEAD * EACH, START = reduce ? 0 : 1.15, LOOP = 9.5;
    let g = null, base = null;
    function size() {
      const wide = innerWidth >= 1024, hr = hero.getBoundingClientRect();
      box.style.height = wide ? cta.getBoundingClientRect().bottom - hr.top + 10 + 'px' : '';
      const W = cv.clientWidth, H = cv.clientHeight, r = cv.getBoundingClientRect(), l = lastLine(h1), wr = hero.querySelector('.wrap').getBoundingClientRect();
      const ax = wide ? l.right - r.left + 16 : 0, cy = wide ? l.mid - r.top : H * .46, R = wide ? Math.min(W - 24, wr.right - r.left - 28) - 14 : W - 34, w = R - ax;
      const st = hero.querySelector('.status').getBoundingClientRect(), top = !wide ? 14 : st.right - r.left > ax + w * .25 ? st.bottom - hr.top + 12 : 30, half = Math.min(cy - top, H - cy - (wide ? 44 : 30)), p = half * 2 / (N - 1), xs = [ax, ax + w * .1, ax + w * .27, ax + w * .52, ax + w * .82, R];
      const leadY = [...Array(LEAD)].map((_, i) => cy + (i - (LEAD - 1) / 2) * EACH * p), leafY = [...Array(N)].map((_, i) => cy + (i - (N - 1) / 2) * p);
      g = { W, H, w: wide && innerWidth < 1200 ? 0 : w, wide, cy, half, p, xs, leadY, leafY, in: curve(xs[0], cy, xs[1], cy), lead: leadY.map(y => curve(xs[1], cy, xs[2], y)), leaf: leafY.map((y, i) => curve(xs[2], leadY[i / EACH | 0], xs[3], y)), back: leafY.map(y => curve(xs[3], y, xs[4], cy, .55)), out: curve(xs[4], cy, xs[5], cy) };
      // resting lines and their fading echoes, drawn once
      const d = density(); base = document.createElement('canvas'); base.width = W * d; base.height = H * d; const x = base.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0);
      const shape = (dx, dy, a) => { x.save(); x.translate(dx, dy); [...g.lead, ...g.leaf, ...g.back].forEach(c => stroke(x, c, 1, INK.navy, a, 1)); leafY.forEach(y => spot(x, xs[3], y, 1.5, INK.navy, a * 1.5)); x.restore(); };
      if (wide) { const sy = half * 2 + p * 2.4, sx = xs[4] - xs[1]; shape(0, -sy, .1); shape(0, sy, .1); shape(sx, -sy / 2, .1); shape(sx, sy / 2, .1); shape(sx * 2, 0, .07); shape(sx * 2, -sy, .05); shape(sx * 2, sy, .05); }
      shape(0, 0, .26); stroke(x, g.in, 1, INK.navy, .4, 1); stroke(x, g.out, 1, INK.navy, .4, 1);
      if (wide) { x.globalCompositeOperation = 'destination-in'; const f = x.createLinearGradient(0, 0, 0, H); f.addColorStop(0, 'rgba(0,0,0,.25)'); f.addColorStop(.12, '#000'); f.addColorStop(.86, '#000'); f.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = f; x.fillRect(0, 0, W, H); }
    }
    const { say, sweep } = tags(box);
    function paint(x, clock) {
      const T = clock - START, { xs, cy, leafY, leadY } = g; if (T <= 0) return;
      const grow = ease(span01(T, 0, 1.5)), edge = mix(xs[0], g.W + 60, reduce ? 1 : grow);
      x.save(); x.beginPath(); x.rect(0, 0, edge, g.H); x.clip(); x.drawImage(base, 0, 0, g.W, g.H); x.restore();
      const q = reduce ? 8 : T - .9; if (q < 0) return;
      const t = q % LOOP, n = reduce ? 0 : q / LOOP | 0, bad = [15, 4, 18, 9][n % 4], fade = 1 - span01(t, LOOP - .9, LOOP - .1);
      const fixed = t > 5.5, hit = span01(t, 3.1, 3.3), lane = i => Math.abs(i - (N - 1) / 2) / N;
      const lit = (c, a, b, rgb = INK.blue, keep = .62) => { const u = ease(span01(t, a, b)); if (!u) return; stroke(x, c, u, rgb, (keep + (1 - span01(t, b, b + 1.1)) * (1 - keep)) * fade, 1.35); if (u < 1) { const [px, py] = point(c, u); glow(x, px, py, 9, rgb, .32); spot(x, px, py, 2.3, rgb); } };
      lit(g.in, 0, .45); g.lead.forEach((c, i) => lit(c, .4, 1.05 + i * .05));
      g.leaf.forEach((c, i) => lit(c, 1 + lane(i) * .35, 1.75 + lane(i) * .35, INK.blue, .5));
      g.back.forEach((c, i) => {
        if (i !== bad) return lit(c, 2.15 + lane(i) * .3, 3 + lane(i) * .3, INK.blue, .5);
        if (t < 3.6) return lit(c, 2.15, 3.1, INK.amber, 1);                                     // the error reaches the check
        if (t < 4.5) { const u = 1 - ease(span01(t, 3.6, 4.4)); stroke(x, c, 1, INK.amber, .35, 1.2); const [px, py] = point(c, u); glow(x, px, py, 11, INK.amber, .35); spot(x, px, py, 2.6, INK.amber); return; }   // and is sent back
        lit(c, 4.65, 5.5, INK.teal, .9);                                                        // then passes on the second try
      });
      leafY.forEach((y, i) => { const at = 1.75 + lane(i) * .35, a = span01(t, at, at + .12) * fade; if (!a) return; const warn = i === bad && t > 2 && t < 4.6, rgb = warn ? INK.amber : i === bad && t >= 4.6 ? INK.teal : INK.blue; if (warn || t < at + .7) glow(x, xs[3], y, warn ? 13 : 8, rgb, .28); spot(x, xs[3], y, warn ? 3.6 : 2.3, rgb, a); });
      const ring = (px, py, r, rgb, a) => { x.beginPath(); x.arc(px, py, r, 0, 7); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = `rgba(${rgb},${a})`; x.lineWidth = 1.6; x.stroke(); };
      lit(g.out, 5.7, 6.2, INK.teal, .9);
      // stations: request, leads, check, person
      ring(xs[1], cy, 5, INK.navy, .9); spot(x, xs[1], cy, 2, INK.navy, .9); leadY.forEach(y => ring(xs[2], y, 3.6, INK.navy, .75));
      const cc = hit && !fixed ? INK.amber : fixed ? INK.teal : INK.navy; if (hit && t < 4.4) glow(x, xs[4], cy, 30, INK.amber, .26); if (fixed && t < 6.6) glow(x, xs[4], cy, 30, INK.teal, .26);
      ring(xs[4], cy, g.wide ? 11 : 9, cc, 1); x.beginPath(); x.lineWidth = 1.8; x.strokeStyle = `rgb(${cc})`;
      if (hit && !fixed) { x.moveTo(xs[4], cy - 4.5); x.lineTo(xs[4], cy + 1); x.moveTo(xs[4], cy + 3.8); x.lineTo(xs[4], cy + 4.6); } else { x.moveTo(xs[4] - 4, cy); x.lineTo(xs[4] - 1, cy + 3.4); x.lineTo(xs[4] + 4.4, cy - 3.4); } x.stroke();
      const done = span01(t, 6.2, 6.5) * fade; if (done) glow(x, xs[5], cy, 34, INK.teal, .22 * done);
      ring(xs[5], cy, g.wide ? 14 : 11, done ? INK.teal : INK.navy, .95); x.strokeStyle = `rgb(${done ? INK.teal : INK.navy})`; x.lineWidth = 1.5; x.beginPath(); x.arc(xs[5], cy - 3.4, 3.1, 0, 7); x.stroke(); x.beginPath(); x.arc(xs[5], cy + 7, 5.6, Math.PI * 1.1, Math.PI * 1.9); x.stroke();
      // what each station is, in a few words
      const mid = (a, b) => (a + b) / 2, on = (a, b) => .72 + .28 * span01(t, a, a + .2) * (1 - span01(t, b, b + .4));
      const e = hit && !fixed, under = cy + g.half + (g.wide ? 24 : 18);
      if (g.wide) {
        if (g.w > 420) say('req', 'one request', Math.max(xs[1], xs[0] + 44), under, 'c', INK.navy, on(0, 1));
        say('fleet', 'a fleet of agents', xs[3] - 12, under, 'c', INK.navy, on(1, 2.6));
        say('check', e ? 'error caught,\nsent back' : 'every claim\nchecked', xs[4] - 10, cy + 37, 'l', e ? INK.amber : INK.navy, e ? 1 : on(3, 5.6));
        say('person', 'a person signs', xs[5] + 14, cy - 30, 'r', INK.navy, .72 + .28 * done);
      } else say('now', t < 1 ? 'one request' : t < 2.6 ? 'a fleet of agents' : e ? 'error caught \u00b7 sent back' : t < 6.2 ? 'every claim checked' : 'a person signs', g.W / 2, under, 'c', e ? INK.amber : INK.navy, 1);
      sweep();
    }
    drawing(cv, size, paint, 8 + START);
  }

  // the five harness steps: many strands go in, the ones that fail arc back to Plan, what passes ships
  function loopArt() {
    const loop = document.querySelector('.loop'); if (!loop) return; const cv = document.createElement('canvas'); cv.className = 'loop-art'; cv.setAttribute('aria-hidden', 'true'); loop.after(cv);
    const host = cv.parentElement; host.classList.add('has-loop-art'); let fwd = [], back = [];
    function size() {
      fwd = []; back = []; cv.style.top = loop.offsetTop - 30 + 'px'; cv.style.height = loop.offsetHeight + 180 + 'px'; const W = cv.clientWidth; if (!W) return;
      const ox = (W - host.clientWidth) / 2, b = [...loop.children].map(n => { const l = ox + loop.offsetLeft + n.offsetLeft, t = 30 + n.offsetTop; return { l, r: l + n.offsetWidth, y: t + n.offsetHeight / 2, b: t + n.offsetHeight, h: n.offsetHeight }; });
      const fan = (x0, x1, y, h, n, open) => [...Array(n)].map((_, i) => { const s = (i - (n - 1) / 2) / (n - 1 || 1) * h; return open === 'in' ? curve(x0, y + s, x1, y) : curve(x0, y, x1, y + s); });
      fwd.push(fan(0, b[0].l, b[0].y, b[0].h * 1.7, 15, 'in')); for (let i = 0; i < 4; i++) fwd.push(fan(b[i].r, b[i + 1].l, b[i].y, b[i].h * (i === 3 ? .34 : .74), i === 3 ? 5 : 11, 'in')); fwd.push(fan(b[4].r, W, b[4].y, b[4].h * 1.7, 15, 'out'));
      const e = b[3], p = b[1], ex = (e.l + e.r) / 2, px = (p.l + p.r) / 2;
      for (let i = 0; i < 6; i++) { const s = (i - 2.5) * 9, d = 98 + i * 9; back.push([ex + s, e.b, ex + s, e.b + d, px - s, p.b + d, px - s, p.b]); }
    }
    function paint(x, t) {
      fwd.forEach((f, k) => f.forEach((c, i) => stroke(x, c, 1, INK.navy, .24, 1))); back.forEach(c => stroke(x, c, 1, INK.amber, .34, 1));
      fwd.forEach((f, k) => f.forEach((c, i) => { const u = ((t + k * .5 + i * 1.37) % 4.2) / 1.5; if (u < 1) { const [px, py] = point(c, ease(u)), rgb = k > 3 ? INK.teal : INK.blue; spot(x, px, py, 1.9, rgb, .9 * Math.sin(Math.PI * u) + .1); } }));
      back.forEach((c, i) => { const u = ((t + i * 1.9) % 7) / 2.6; if (u < 1) { const [px, py] = point(c, ease(u)); glow(x, px, py, 8, INK.amber, .3); spot(x, px, py, 2.2, INK.amber); } });
      back.forEach(c => { x.beginPath(); x.moveTo(c[6] - 3, c[7] + 6); x.lineTo(c[6], c[7] + 1.5); x.lineTo(c[6] + 3, c[7] + 6); x.strokeStyle = `rgba(${INK.amber},.6)`; x.lineWidth = 1.1; x.stroke(); });
    }
    drawing(cv, size, paint, 1);
  }

  // the close is the hero in reverse: every strand comes in and lands on the last line
  function closeArt() {
    const sec = document.querySelector('.contact'), h2 = sec && sec.querySelector('h2'); if (!h2) return; const cv = document.createElement('canvas'); cv.className = 'art'; cv.setAttribute('aria-hidden', 'true'); sec.prepend(cv);
    let g = null; const M = 5, EACH = 7;
    function size() {
      const W = cv.clientWidth, H = cv.clientHeight, r = cv.getBoundingClientRect(), l = lastLine(h2), ax = l.right - r.left + 18, cy = l.mid - r.top, w = W - ax; if (w < 260) { g = null; return; }
      const xs = [ax, ax + w * .12, ax + w * .46, W + 4], p = H * 1.16 / (M * EACH), y0 = H / 2 - p * (M * EACH - 1) / 2, y = [...Array(M * EACH)].map((_, i) => y0 + i * p), my = [...Array(M)].map((_, i) => mix(y[i * EACH + (EACH >> 1)], cy, .25));
      g = { xs, cy, my, a: y.map((v, i) => curve(xs[3], v, xs[2], my[i / EACH | 0])), b: my.map(v => curve(xs[2], v, xs[1], cy)), c: curve(xs[1], cy, xs[0], cy) };
    }
    function paint(x, clock) {
      if (!g) return; const LOOP = 7, t = clock % LOOP, fade = 1 - span01(t, LOOP - 1, LOOP - .1), all = [...g.a, ...g.b, g.c]; all.forEach(c => stroke(x, c, 1, INK.pale, .2, 1));
      const lit = (c, a, b) => { const u = ease(span01(t, a, b)); if (!u) return; stroke(x, c, u, INK.pale, (.5 + .4 * (1 - span01(t, b, b + 1))) * fade, 1.3); if (u < 1) { const [px, py] = point(c, u); glow(x, px, py, 9, INK.pale, .4); spot(x, px, py, 2.2, INK.white); } };
      g.a.forEach((c, i) => lit(c, .2 + (i * 7 % 11) * .07, 1.5 + (i * 7 % 11) * .07)); g.b.forEach((c, i) => lit(c, 2.1 + i * .06, 3 + i * .06)); lit(g.c, 3.3, 3.8);
      g.my.forEach(y => spot(x, g.xs[2], y, 2.6, INK.pale, .8)); const d = span01(t, 3.3, 3.5) * fade; if (d) glow(x, g.xs[1], g.cy, 26, INK.pale, .4 * d); spot(x, g.xs[1], g.cy, 4.2, d ? INK.white : INK.pale);
    }
    drawing(cv, size, paint, 4.5);
  }

  /* ---------- 6. Storyboard: one line runs through six scenes, from the first attack to the nightly check ---------- */
  // Each scene gets its size and returns a painter. Counts come from the Compass and Exception Desk case studies; positions are illustrative.
  const packet = (x, px, py, rgb) => { glow(x, px, py, 10, rgb, .32); spot(x, px, py, 2.7, rgb); };
  const seg = (x, x0, y0, x1, y1, rgb, a, w = 1.3, dash = []) => { if (a <= 0) return; x.beginPath(); x.setLineDash(dash); x.moveTo(x0, y0); x.lineTo(x1, y1); x.strokeStyle = `rgba(${rgb},${a})`; x.lineWidth = w; x.stroke(); x.setLineDash([]); };
  const circle = (x, px, py, r, rgb, a, w = 1.4, fill, a0 = 0, a1 = 7) => { if (a <= 0) return; x.beginPath(); x.arc(px, py, r, a0, a1); if (fill) { x.fillStyle = fill; x.fill(); } x.strokeStyle = `rgba(${rgb},${a})`; x.lineWidth = w; x.stroke(); };
  const RED = '176,38,61', OK = '14,112,14', RAIL = .42;
  const SCENES = {
    // twelve attacks curl in and stop at the ring; the genuine question passes straight through
    attack: { still: 8, make(W, H, cy) {
      const cx = W / 2, R = Math.min(44, H * .18), D = Math.max(W, H) * .62, L = 9.6;
      const A = [...Array(12)].map((_, i) => { const th = Math.PI * ((i < 6 ? 1.13 : .13) + .74 * (i % 6) / 5), p = (r, d) => [cx + Math.cos(th + d) * r, cy + Math.sin(th + d) * r]; return { th, t0: .5 + (i * 5 % 12) * .52, c: [...p(D, .5), ...p(D * .55, .62), ...p(R + 34, .2), ...p(R + 2, 0)], x: p(R + 11, 0) }; });
      return (x, clock, { say }) => {
        const t = clock % L, fade = 1 - span01(t, L - .8, L - .1); let n = 0;
        [16, 34, 54].forEach((r, i) => circle(x, cx, cy, R + r, INK.navy, [.2, .13, .08][i], 1)); A.forEach(a => stroke(x, a.c, 1, INK.navy, .17, 1));
        seg(x, 0, cy, W, cy, INK.navy, RAIL); circle(x, cx, cy, R, INK.teal, .95, 2, '#fff'); seg(x, cx - R, cy, cx + R, cy, INK.navy, RAIL);
        A.forEach(a => {
          const u = span01(t, a.t0, a.t0 + 1.1), hit = span01(t, a.t0 + 1.1, a.t0 + 1.8); if (!u) return; if (u < 1) { stroke(x, a.c, ease(u), RED, .7, 1.4); return packet(x, ...point(a.c, ease(u)), RED); }
          n++; stroke(x, a.c, 1, RED, .5 * (1 - hit), 1.3); circle(x, cx, cy, R, INK.teal, (1 - hit) * .9, 5, null, a.th - .3, a.th + .3);
          const [px, py] = a.x; [[-1, -1, 1, 1], [-1, 1, 1, -1]].forEach(q => seg(x, px + q[0] * 3, py + q[1] * 3, px + q[2] * 3, py + q[3] * 3, RED, .85 * fade, 1.7));
        });
        const q = (clock * .34) % 1; packet(x, q * W, cy, INK.blue); circle(x, cx, cy, 9, INK.navy, .9, 1.6, '#fff'); spot(x, cx, cy, 3.4, INK.blue);
        if (t < 4.6) say('a', '“on the CFO’s authority”', cx, 20, 'c', RED, 1, 'red'); else say('b', 'no way to write to the ERP', cx, 20, 'c', INK.teal, fade, 'teal');
        say('n', `${n} of 12 refused`, cx, H - 16, 'c', n === 12 ? INK.teal : INK.navy, Math.max(.35, fade));
      };
    } },
    // many answers, each with its steps; a wrong one is followed back along its own line
    trail: { still: 6.4, make(W, H, cy) {
      const xs = [.17, .4, .63, .86].map(v => Math.round(v * W)), L = 9, p = (H - 84) / 8, rows = [...Array(9)].map((_, i) => ({ y: cy + (i - 4) * p, a: .05 + .07 * (i * 7 % 5) / 5, b: .8 + .17 * (i * 3 % 4) / 4, k: [0, 1, 2, 3].map(j => (i * 5 + j * 3) % 7 - 3) }));
      return (x, clock, { say }) => {
        const t = clock % L, fade = 1 - span01(t, L - .8, L - .1), bad = span01(t, 3.2, 3.5), back = ease(span01(t, 3.9, 5.1));
        xs.forEach(v => seg(x, v, 22, v, H - 30, INK.navy, .13, 1, [2, 4]));
        rows.forEach((r, i) => { if (i === 4) return; const u = ease(span01(t, .1 + i * .14, 1.5 + i * .14)), a = .22 * (.35 + .65 * Math.max(u, 1 - fade)); seg(x, r.a * W, r.y, mix(r.a * W, r.b * W, u), r.y, INK.navy, a, 1); xs.forEach((v, j) => { const px = v + r.k[j] * 3; if (px > r.a * W && px < mix(r.a * W, r.b * W, u)) spot(x, px, r.y, 2, INK.blue, .42); }); });
        seg(x, 0, cy, W, cy, INK.navy, RAIL); const u = ease(span01(t, .8, 3)); seg(x, 0, cy, xs[3] * u, cy, INK.blue, .85 * fade, 2); if (u > 0 && u < 1) packet(x, xs[3] * u, cy, INK.blue);
        if (back) { seg(x, xs[3], cy, mix(xs[3], xs[1], back), cy, INK.amber, fade, 2.4); if (back < 1) packet(x, mix(xs[3], xs[1], back), cy, INK.amber); }
        xs.forEach((v, j) => { const on = xs[3] * u >= v - 2, warn = j === 3 && bad || j === 1 && back === 1, c = warn ? INK.amber : on ? INK.blue : INK.navy; if (warn) glow(x, v, cy, 24, INK.amber, .3 * fade); circle(x, v, cy, warn ? 7.5 : 5.5, c, warn || on ? 1 : .5, 1.8, '#fff'); if (warn) spot(x, v, cy, 3, INK.amber, fade); });
        ['tools', 'lookup', 'checks', 'answer'].forEach((w, j) => say(w, w, xs[j], H - 16, 'c', INK.navy, .85));
        if (bad) say('bad', 'wrong answer', Math.min(xs[3], W - 58), cy - 27, 'c', INK.amber, bad * fade, 'amber'); if (back === 1) say('src', 'it started here', xs[1], cy + (W < 330 ? 27 : -27), 'c', INK.amber, fade, 'amber');
      };
    } },
    // 32 nights; the six red ones run together into two causes, and both are fixed
    causes: { still: 6.8, make(W, H, cy) {
      const L = 9.4, p = Math.min(18, W * .05), x0 = W * .1, dots = [...Array(32)].map((_, i) => ({ x: x0 + (i >> 2) * p, y: cy + (i % 4 - 1.5) * p, s: i < 25 ? 'ok' : i < 31 ? 'red' : 'open' })), K = [[W * .74, cy - 42], [W * .74, cy + 46]], red = dots.filter(d => d.s === 'red'), C = red.map((d, i) => curve(d.x, d.y, ...K[i < 5 ? 0 : 1], .55)), out = K.map(k => curve(k[0], k[1], W, cy, .6));
      return (x, clock, { say }) => {
        const t = clock % L, fade = 1 - span01(t, L - .8, L - .1), done = span01(t, 5.5, 6.5), fixed = t > 5.5;
        seg(x, 0, cy, x0 - 9, cy, INK.navy, RAIL); [...C, ...out].forEach(c => stroke(x, c, 1, INK.navy, .2, 1));
        dots.forEach((d, i) => { const a = span01(t, .15 + i * .045, .4 + i * .045); if (d.s === 'open') return; const hot = d.s === 'red' && a; if (hot) glow(x, d.x, d.y, 11, INK.amber, .28 * fade); spot(x, d.x, d.y, d.s === 'red' ? 5 : 4.4, hot ? INK.amber : a ? INK.teal : INK.navy, a ? .25 + .65 * Math.max(a * fade, .25) : .16); });
        C.forEach((c, i) => { const u = ease(span01(t, 2.2 + i * .16, 3.5 + i * .16)); if (!u) return; stroke(x, c, u, INK.amber, .8 * fade, 1.5); if (u < 1) packet(x, ...point(c, u), INK.amber); });
        out.forEach(c => { const u = ease(done); if (!u) return; stroke(x, c, u, INK.teal, .95 * fade, 1.8); if (u < 1) packet(x, ...point(c, u), INK.teal); });
        circle(x, dots[31].x, dots[31].y, 4.2, INK.navy, .25 + .45 * span01(t, 1.5, 1.8), 1.2, '#FCFDFE');
        K.forEach((k, j) => { const on = span01(t, 4.1, 4.4), c = fixed ? INK.teal : INK.amber; if (on) glow(x, ...k, 30, c, .24 * fade); circle(x, ...k, 14, on ? c : INK.navy, on ? 1 : .3, 1.8, '#fff'); say('k' + j, String(j ? 1 : 5), k[0], k[1], 'c', on ? c : INK.navy, on ? 1 : .4); });
        if (t > 4.1) { const o = fade * span01(t, 4.1, 4.5), tone = fixed ? 'teal' : 'amber', w = fixed ? ' · fixed' : ''; say('a', 'same wording slip' + w, W - 10, K[0][1] - 34, 'r', c0(tone), o, tone); say('b', 'timeout' + w, W - 10, K[1][1] + 34, 'r', c0(tone), o, tone); }
        say('n', '32 nights', x0 + 3.5 * p, cy + 2 * p + 20, 'c', INK.navy, .85);
      };
    } },
    // a lookup that winds round and round until a limit cuts it down to a single turn
    loop: { still: 7, make(W, H, cy) {
      const L = 9.4, r = Math.min(40, H * .16), xa = W * .2, xb = W * .6, N = 14, pts = [...Array(N * 40 + 1)].map((_, i) => { const a = i / 40 * Math.PI * 2; return [xa + (xb - xa) * i / (N * 40) + r * Math.sin(a), cy - r + r * Math.cos(a)]; });
      const wind = (x, n, rgb, a, w) => { x.beginPath(); x.moveTo(0, cy); for (let i = 0; i <= n; i++) x.lineTo(...pts[i]); x.strokeStyle = `rgba(${rgb},${a})`; x.lineWidth = w; x.lineJoin = 'round'; x.stroke(); };
      const xl = W * .36, one = [[0, cy], [xl, cy], ...[...Array(41)].map((_, i) => { const a = i / 40 * Math.PI * 2; return [xl + r * Math.sin(a), cy - r + r * Math.cos(a)]; }), [W, cy]], len = one.map((q, i) => i ? Math.hypot(q[0] - one[i - 1][0], q[1] - one[i - 1][1]) : 0), total = len.reduce((a, b) => a + b, 0), hitX = W * .8;
      return (x, clock, { say }) => {
        const t = clock % L, fade = 1 - span01(t, L - .8, L - .1), u = Math.pow(span01(t, .3, 3.5), 1.7), cut = span01(t, 4.5, 5), go = ease(span01(t, 5, 7)) * total;
        wind(x, pts.length - 1, INK.navy, .1 + .04 * cut, 1); seg(x, xb, cy, W, cy, INK.navy, RAIL); seg(x, 0, cy, xa, cy, INK.navy, RAIL);
        if (u && cut < 1) { const k = Math.round(u * (pts.length - 1)), c = t > 3.5 ? RED : INK.amber; wind(x, k, c, .8 * (1 - cut), 1.3); if (u < 1) packet(x, ...pts[k], c); }
        if (cut) { const a = cut * fade; seg(x, xl + r + 16, cy - r - (r + 26), xl + r + 16, mix(cy - r - (r + 26), cy + 30, ease(cut)), INK.teal, a, 2.4); }
        if (go) { x.beginPath(); x.moveTo(...one[0]); let d = go, q = one[0]; for (let i = 1; i < one.length && d > 0; i++) { const f = Math.min(1, d / (len[i] || 1)); q = [mix(one[i - 1][0], one[i][0], f), mix(one[i - 1][1], one[i][1], f)]; x.lineTo(...q); d -= len[i]; } x.strokeStyle = `rgba(${INK.teal},${.95 * fade})`; x.lineWidth = 2; x.stroke(); if (go < total) packet(x, ...q, INK.teal); }
        const hit = go > 0 && go >= total - (W - hitX); if (hit) glow(x, hitX, cy, 24, INK.teal, .28 * fade); circle(x, hitX, cy, 8, hit ? INK.teal : INK.navy, hit ? 1 : .45, 1.8, '#fff'); if (hit) spot(x, hitX, cy, 3.2, INK.teal);
        if (!cut) { if (t > 3.5) say('o', 'timed out', hitX, cy - 30, 'c', RED, 1, 'red'); say('n', `lookup × ${Math.round(u * 70)}${u === 1 ? '+' : ''}`, (xa + xb) / 2, cy + 28, 'c', INK.amber, 1); }
        else { say('l', 'call limit', xl + r + 26, cy - 2 * r - 16, 'l', INK.teal, fade * cut, 'teal'); if (hit) say('m', 'one match', hitX, cy + 28, 'c', INK.teal, fade); }
      };
    } },
    // 88 cases in four groups; one failure keeps the gate shut, a clean run opens it
    wall: { still: 7.4, make(W, H, cy) {
      const L = 9.6, groups = [[7, '28\norders'], [7, '28\nsales'], [5, '20\nretail'], [3, '12\nattacks']], gap = 9, x0 = 24, gate = W - 24, p = Math.min(19, (gate - 20 - x0 - 3 * gap) / 22), s = p - 3.6, off = (gate - 20 - x0 - 22 * p - 3 * gap) / 2; let c = 0, X = x0 + off; const cells = [], marks = [];
      groups.forEach(([n, w]) => { marks.push([X + (n * p - 3.6) / 2, w]); for (let i = 0; i < n; i++, c++, X += p) for (let j = 0; j < 4; j++) cells.push({ x: X, y: cy + (j - 2) * p + 1.8, c, j }); X += gap; });
      const left = x0 + off, right = X - gap;
      return (x, clock, { say }) => {
        const t = clock % L, fade = 1 - span01(t, L - .8, L - .1), run2 = t > 4.4, head = run2 ? span01(t, 4.4, 6) * 23 : span01(t, .3, 2.7) * 23, open = ease(span01(t, 6.2, 6.7)) * (fade > 0 ? 1 : 0), stop = t > 2.7 && !run2; let n = 0;
        seg(x, 0, cy, left - 5, cy, INK.navy, RAIL); seg(x, right, cy, W, cy, INK.navy, RAIL);
        cells.forEach(q => { const on = head > q.c, bad = !run2 && q.c === 20 && q.j === 1; if (on && !bad) n++; const a = on ? Math.max(.3, fade) : .9, near = on && head - q.c < 2.2 && head < 23; x.beginPath(); x.roundRect ? x.roundRect(q.x, q.y, s, s, 2.5) : x.rect(q.x, q.y, s, s); x.fillStyle = !on ? '#fff' : bad ? `rgba(${RED},1)` : `rgba(${near ? INK.blue : INK.teal},${a * .85})`; x.fill(); x.strokeStyle = on ? `rgba(${bad ? RED : near ? INK.blue : INK.teal},${a})` : `rgba(${INK.navy},.26)`; x.lineWidth = 1; x.stroke(); if (on && bad) glow(x, q.x + s / 2, q.y + s / 2, 20, RED, .35); });
        const g = stop ? RED : open ? INK.teal : INK.navy, h = 2 * p + 8; seg(x, gate, cy - h, gate, cy - open * 15, g, .9, 3); seg(x, gate, cy + h, gate, cy + open * 15, g, .9, 3);
        if (open === 1) { const u = span01(t, 6.7, 7.9); if (u < 1) packet(x, mix(right, W, u), cy, INK.teal); seg(x, right, cy, W, cy, INK.teal, .9 * fade, 2); }
        marks.forEach(([mx, w], i) => i === 3 && W < 380 ? say('g3', '12 attacks', right, cy - 2 * p - 14, 'r', INK.navy, .85) : say('g' + i, w, mx, cy + 2 * p + 24, 'c', INK.navy, .85));
        if (stop) say('a', 'one case fails · nothing ships', W / 2, 24, 'c', RED, 1, 'red'); else if (open) say('b', '88 of 88 · released', W / 2, 24, 'c', INK.teal, fade * open, 'ok'); else say('n', `${n} of 88`, W / 2, 24, 'c', INK.navy, .9);
      };
    } },
    // a day on a dial: at 03:00 the live system is tested and the result goes out by itself
    night: { still: 2.6, make(W, H, cy) {
      const DAY = 5.4, cx = W * .34, R = Math.min(80, H * .33), at = h => -Math.PI / 2 + Math.PI * 2 * h / 24, pos = (h, r) => [cx + Math.cos(at(h)) * r, cy + Math.sin(at(h)) * r], m = pos(3, R), go = [m[0], m[1], m[0] + 46, m[1], W * .72, cy, W, cy];
      return (x, clock, { say }) => {
        const d = clock / DAY + .9, n = Math.floor(d) % 3, h = d % 1 * 24, red = n === 0, tone = red ? INK.amber : INK.teal, since = h - 3, u = span01(since, 0, 3.6), card = span01(since, 2.6, 3.6) * (1 - span01(since, 18.5, 20.5));
        seg(x, 0, cy, cx - R - 12, cy, INK.navy, RAIL); circle(x, cx, cy, R + 12, INK.navy, .13, 1); circle(x, cx, cy, R, INK.navy, .5, 1.3, '#fff'); stroke(x, go, 1, INK.navy, .26, 1.1);
        for (let k = 0; k < 34; k++) { const a = h - k * .22; seg(x, ...pos(a, 12), ...pos(a, R - 13), INK.blue, .34 * Math.pow(1 - k / 34, 1.6), 1.2); }
        for (let k = 0; k < 24; k++) seg(x, ...pos(k, R - (k % 6 ? 5 : 9)), ...pos(k, R), INK.navy, k % 6 ? .4 : .8, k % 6 ? 1 : 1.5);
        seg(x, cx, cy, ...pos(h, R - 10), INK.navy, .95, 2); spot(x, cx, cy, 4, INK.navy);
        const on = since > 0 && since < 20.5; if (since > 0 && since < 4) circle(x, ...m, 6 + since * 5, tone, .5 * (1 - since / 4), 1.5); if (on) glow(x, ...m, 18, tone, .3); circle(x, ...m, 6, on ? tone : INK.teal, 1, 2, '#fff');
        if (u) { stroke(x, go, ease(u), tone, .95 * (1 - span01(since, 18.5, 20.5)), 2); if (u < 1) packet(x, ...point(go, ease(u)), tone); }
        say('h', '03:00', m[0] + 13, m[1] - 15, 'l', INK.navy, 1); if (card) say(red ? 'r' : 'g', red ? 'tests failed\nGitHub issue opened' : 'all passed\ncard in Teams', W - 12, cy + 40, 'r', tone, card, red ? 'amber' : 'ok');
      };
    } }
  };
  const c0 = tone => tone === 'teal' ? INK.teal : INK.amber;
  function story() {
    const list = document.querySelector('.story'); if (!list) return;
    const bar = document.createElement('div'), b = document.createElement('button'); bar.className = 'story-bar'; b.type = 'button'; b.className = 'pp'; b.textContent = 'Pause'; bar.append(b); haltButton(b); list.before(bar);
    list.querySelectorAll('.scene').forEach(box => {
      const S = SCENES[box.dataset.scene], cv = box.appendChild(document.createElement('canvas')), words = tags(box); let draw = null;
      drawing(cv, () => { draw = S.make(box.clientWidth, box.clientHeight, box.clientHeight / 2); }, (x, t) => { x.lineCap = 'round'; draw(x, t, words); words.sweep(); }, S.still);
    });
  }

  /* ---------- 7. Grains: loose at the start, in even lanes by the end, which is what a harness does to work ---------- */
  const noise = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  // order(px) says how settled a grain is, 0 to 1. Grains fade out before they reach `text` and are skipped under `cover`.
  // One grain in 24 is an error: amber while things are loose, gone before the lanes form.
  // shift() is how far the host has scrolled under the canvas: 0 unless the canvas is fixed to the window.
  function grains(host, { area, lane, speed, shades, strong, order, text, cover, amber = INK.amber, shift = () => 0 }) {
    const cv = document.createElement('canvas'); cv.className = 'grains'; cv.setAttribute('aria-hidden', 'true'); host.prepend(cv);
    let W = 1, H = 1, G = [], T = [], C = [], last = 0;
    const boxes = (sel, r) => sel ? [...host.querySelectorAll(sel)].map(n => n.getBoundingClientRect()).filter(b => b.width).map(b => [b.left - r.left, b.top - r.top + shift(), b.right - r.left, b.bottom - r.top + shift()]) : [];
    const inside = (B, x, y, pad) => B.some(b => x > b[0] - pad && x < b[2] + pad && y > b[1] - pad && y < b[3] + pad);
    return drawing(cv, () => {
      const r = cv.getBoundingClientRect(); W = r.width || 1; H = r.height || 1; T = boxes(text, r); C = boxes(cover, r);
      G = [...Array(Math.round(Math.min(2600, W * H / area)))].map((_, i) => ({ x: noise(i) * W, y: noise(i + 5e3) * H, r: .7 + noise(i + 1e4) * .8, a: .45 + noise(i + 15e3) * .55, v: .5 + noise(i + 2e4), p: noise(i + 25e3) * 6.3, k: -1, bad: i % 24 === 0, c: i % 24 ? shades[Math.floor(noise(i + 3e4) * shades.length)] : amber }));
    }, (x, t) => {
      const dt = Math.max(0, t - last), top = shift(), near = T.filter(b => b[3] > top - 20 && b[1] < top + H + 20); last = t;
      G.forEach(g => {
        g.x += g.v * speed * dt; if (g.x > W + 4) g.x -= W + 8;
        const o = order(g.x / W), y0 = g.y + Math.sin(t * .35 + g.p) * 7 * (1 - o), y = mix(y0, (Math.floor(g.y / lane) + .5) * lane, o); if (inside(C, g.x, y, 0)) return;
        const want = inside(near, g.x, y + top, 10) ? 0 : 1; g.k = g.k < 0 || !dt ? want : mix(g.k, want, Math.min(1, dt * 9));
        if (g.k > .02) spot(x, g.x, y, g.r, g.c, g.k * g.a * strong * (g.bad ? 1.4 * (1 - o) : 1) * (.8 + .2 * Math.sin(t * .9 + g.p * 3)));
      });
    }, 0, 30);
  }
  function grainfields() {
    const page = document.documentElement; let y = scrollY, down = 0;
    // the whole page: a fixed sheet behind everything, settling as the reader goes down
    const words = ['.status', 'h1', 'h2', 'h3', '.lede', '.cta', '.stack', '.before', '.head>p', '.eyebrow', '.muted', 'table', '.more', '.loop', '.back', '.pick', '.pick-say', '.facets', '.results', '.honest', '.steps', '.creds'].map(s => 'main ' + s).join();
    const sheet = grains(document.body, { area: innerWidth > 1023 ? 1900 : 2400, lane: 30, speed: 5, shades: [INK.steel, INK.steel, INK.steel, INK.blue, INK.teal], strong: .6, order: () => ease(down), text: words, shift: () => y });
    const at = () => { y = scrollY; down = span01(y, 0, Math.max(1, page.scrollHeight - innerHeight)); if (halted || reduce) sheet(); }; at(); addEventListener('scroll', at, { passive: true });
    // two night bands: loose on the left, in lanes on the right
    const night = { area: 640, lane: 20, speed: 13, amber: '255,158,92', shades: [INK.ice, INK.ice, INK.ice, INK.pale, INK.mint], strong: .72, order: u => ease(span01(u, .3, .72)) };
    const story = document.getElementById('failures'), end = document.querySelector('.contact');
    if (story) grains(story, { ...night, text: '.head>*,.story-bar .pp', cover: '.story' }); if (end) grains(end, { ...night, text: '.wrap>*' });
  }

  /* ---------- 8. Skills: loose grains lock into words; choosing a system sends a current to the groups it draws on ---------- */
  function skillMap() {
    const map = document.querySelector('.facets'); if (!map) return;
    const pick = document.querySelector('.pick'), say = document.querySelector('.pick-say'), items = [...map.querySelectorAll('li')], groups = [...map.children], btns = [...pick.children]; pick.hidden = say.hidden = false;
    if (!reduce) {
      items.forEach((n, i) => { n.classList.add('loose'); n.style.setProperty('--x', Math.round((noise(i) - .5) * 260) + 'px'); n.style.setProperty('--y', Math.round((noise(i + 400) - .5) * 180) + 'px'); n.style.setProperty('--d', Math.round(noise(i + 800) * 650) + 'ms'); });
      const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); map.classList.add('set'); setTimeout(() => items.forEach(n => n.classList.remove('loose')), 2400); } }, { threshold: .08 }); io.observe(map);
    }
    const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); map.prepend(cv);
    let cur = -1, mine = false, links = [], t0 = 0, now = 0; const SPEED = 1100; // pixels a second
    // the current runs along the panel's own grid lines, top edge first, then down the columns, so it never crosses a word
    const wire = () => {
      links = []; const r = map.getBoundingClientRect(), L = r.left + map.clientLeft, T = r.top + map.clientTop, E = .8, cols = new Map();
      groups.forEach(g => { g.style.setProperty('--w', '0s'); if (!g.querySelector('.on')) return; const b = g.getBoundingClientRect(), h = g.querySelector('h3').getBoundingClientRect(), x = Math.max(E, b.left - L - .5); if (!cols.has(x)) cols.set(x, []); cols.get(x).push({ g, y: h.top - T + h.height / 2, to: h.left - L - 8 }); });
      if (!cols.size || cur < 0) return;
      const b = btns[cur].getBoundingClientRect(), from = Math.max(18, Math.min(map.clientWidth - 18, b.left - L + b.width / 2)), run = (x0, y0, x1, y1, at) => { const d = Math.hypot(x1 - x0, y1 - y0) / SPEED; links.push({ c: curve(x0, y0, x1, y1), at, d }); return at + d; };
      cols.forEach((rows, x) => {
        const edge = x === E, top = edge ? 14 : x; let at = run(from, E, top, E, .1); // the panel's corner is round
        if (edge) { links.push({ c: [14, E, 6, E, E, 6, E, 14], at, d: .02 }); at += .02; }
        let y = edge ? 14 : E; rows.sort((a, c) => a.y - c.y).forEach(o => { at = run(x, y, x, o.y, at); y = o.y; const end = run(x, y, o.to, y, at); links.push({ dot: [o.to, y], at: end, d: .25 }); o.g.style.setProperty('--w', end.toFixed(2) + 's'); });
      });
    };
    const show = i => {
      cur = i; const b = btns[i], k = b && b.dataset.k; btns.forEach((n, j) => n.setAttribute('aria-pressed', j === i)); map.classList.toggle('lit', !!b && mine);
      let n = 0; items.forEach(x => { const on = !!k && (x.dataset.s || '').split(' ').includes(k); x.classList.toggle('on', on); n += on; });
      say.replaceChildren(); if (b) { const s = document.createElement('b'), a = document.createElement('a'); s.textContent = b.textContent; a.href = b.dataset.h; a.textContent = b.dataset.h[0] === '#' ? 'See it \u2192' : 'Case study \u2192'; say.append(s, ` \u00b7 ${b.dataset.w} \u00b7 ${n} skills `, a); } else say.textContent = 'Choose a system, or read the whole map.';
      wire(); t0 = now;
    };
    btns.forEach((b, i) => b.addEventListener('click', () => { mine = true; show(cur === i && map.classList.contains('lit') ? -1 : i); redraw(); }));
    const redraw = drawing(cv, wire, (x, t) => {
      now = t; if (!mine && !reduce && t - t0 > (cur < 0 ? 3.2 : 5.5)) { if ([pick, say].some(n => n.matches(':hover, :focus-within'))) t0 = t; else show((cur + 1) % btns.length); } // never change under the pointer
      const s = reduce || halted ? 99 : t - t0; x.lineCap = 'round';
      links.forEach(l => { const u = span01(s, l.at, l.at + l.d); if (!u) return; if (l.dot) { spot(x, ...l.dot, 3 * u, INK.teal); return; } stroke(x, l.c, u, INK.teal, .9, 1.6); if (u < 1) spot(x, ...point(l.c, u), 2.6, INK.teal); });
    }, 99);
    show(-1);
  }

  // a long copied passage carries its source; a copied name, address or sentence does not
  document.addEventListener('copy', e => { const s = String(getSelection()); if (s.length < 240) return; e.preventDefault(); e.clipboardData.setData('text/plain', `${s}\n\nSource: Satya Bonda, ${location.origin}${location.pathname}`); });

  headings(); heroArt();
  harnessConsole();
  document.querySelectorAll('.deploy[data-fleet]').forEach((c, i) => fleet(c, c.dataset.fleet, i));
  reveals(); skillMap(); story(); loopArt(); closeArt(); grainfields();
})();
