// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is building the best tray for a stranger's money fun ten times in a row, and does the player come out able to name the six ideas?
// Date: 2026-12-23
// The page's self-check, for Rize's weekly health monitor (SELFCHECK.md in rize-interactive-health).
// window.__selfCheck() returns { ok, checks: [{ name, ok, detail }] }. Every check is read-only:
// it never touches the live game (state, scene, tray, events), never starts audio, uses no
// randomness of the game's own (closing-time questions are built with a private seeded rng), no
// timers and no network, and does not depend on the window size. Each check is one thing that
// would leave a student stuck if it broke; a failing check's detail says what was expected and
// what was found, because it lands on a status board that instructors read.
// Loaded last, after the game's own script, so a game script that fails to run is reported here.

/* ===================================================================
   selfcheck.js -- the health-check harness. Copied verbatim from the template.
   Pages register named checks; the automated checker calls
   window.__selfCheck() and fails the build if any check returns false.
   =================================================================== */
window.SelfCheck = (function () {
  const checks = [];
  return {
    register(name, fn) { checks.push({ name, fn }); },
    async run() {
      const out = [];
      for (const c of checks) {
        try {
          const r = await c.fn();
          if (r === true || r === undefined) out.push({ name: c.name, ok: true });
          else if (r === false) out.push({ name: c.name, ok: false, detail: 'returned false' });
          else out.push({ name: c.name, ok: !!r.ok, detail: r.detail });
        } catch (e) {
          out.push({ name: c.name, ok: false, detail: String(e) });
        }
      }
      return { ok: out.every((c) => c.ok), checks: out };
    },
  };
})();
window.__selfCheck = () => window.SelfCheck.run();

/* ---------------- Surprise Me's checks ---------------- */
(function () {
  const reg = (name, fn) => window.SelfCheck.register(name, fn);
  const fail = detail => ({ ok: false, detail });
  const j = v => JSON.stringify(v);
  const same = (a, b) => j(a) === j(b);
  const near = (a, b) => Math.abs(a - b) < 1e-6;
  const isArr = Array.isArray;
  const FOOD_WORD = { S: ['skewer', 'skewers'], B: ['tea', 'teas'], D: ['dumpling basket', 'dumpling baskets'], M: ['mango ice', 'mango ices'] };
  const words = t => {
    const out = Object.keys(FOOD_WORD).filter(f => t[f]).map(f => `${t[f]} ${FOOD_WORD[f][t[f] === 1 ? 0 : 1]}`);
    return out.length ? out.join(' + ') : 'nothing';
  };
  const pair = p => words({ S: p[0], B: p[1] });
  // a private seeded generator: the closing-time questions are built with this, never the game's rng
  function rngOf(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const need = (...names) => names.filter(n => typeof window[n] === 'undefined');

  // ---- every game script ran, and holds what it should ----------------------------------------
  reg('game scripts loaded', () => {
    const missing = need('CONFIG', 'FOODS', 'CAST', 'NIGHTS', 'RULES', 'DEMAND', 'YOU', 'QUIZ', 'CREAM', 'SHOP', 'RANKS', 'Econ', 'Art', 'LINES', 'GREETS', 'PIP', 'PUZZLE', 'Talk', 'CLAIMS', 'Quiz');
    if (missing.length) return fail(`these game globals are missing, so a script did not load or did not run: ${missing.join(', ')}`);
    const counts = [['NIGHTS', NIGHTS.length, 5], ['CAST', Object.keys(CAST).length, 12], ['FOODS', Object.keys(FOODS).length, 4], ['RULES', RULES.length, 6], ['SHOP', SHOP.length, 10], ['RANKS', RANKS.length, 5], ['QUIZ.perNight', QUIZ.perNight && QUIZ.perNight.length, 5], ['CONFIG entries', Object.keys(CONFIG).length, 39]];
    const bad = counts.filter(c => c[1] !== c[2]).map(c => `${c[0]} has ${c[1]}, expected ${c[2]}`);
    if (bad.length) return fail(bad.join('; '));
    const fns = [['Econ', Econ, ['joy', 'next', 'best', 'follow', 'stars', 'cost', 'curve', 'nearest', 'cream', 'smooth']], ['Quiz', Quiz, ['forNight', 'forYou', 'yourTray', 'yourPts', 'demandPts']], ['Talk', Talk, ['miss', 'num', 'trayWords']], ['Art', Art, ['face', 'char', 'skewer', 'boba', 'dumplings', 'mangoIce', 'star', 'lantern', 'grill', 'bobaBar']]];
    const lacking = [];
    for (const [n, o, l] of fns) for (const f of l) if (typeof o[f] !== 'function') lacking.push(`${n}.${f}`);
    if (lacking.length) return fail(`these functions are missing: ${lacking.join(', ')}`);
  });

  // ---- the data every night is built from -------------------------------------------------------
  reg('the five nights are complete', () => {
    const expect = [4, 4, 8, 5, 5];
    const got = NIGHTS.map(n => n.customers.length);
    if (!same(got, expect)) return fail(`expected customers per night ${j(expect)}, got ${j(got)}`);
    const problems = [];
    NIGHTS.forEach((N, i) => {
      if (!N.title || !isArr(N.foods) || !N.foods.length || !N.prices) problems.push(`night ${i + 1} has no title, menu or prices`);
      for (const f of N.foods || []) if (!FOODS[f] || !(N.prices && N.prices[f] > 0)) problems.push(`night ${i + 1} sells ${f} without a food entry or a price`);
      N.customers.forEach((c, k) => {
        if (!CAST[c.who]) problems.push(`night ${i + 1} customer ${k + 1} (${c.who}) is not in CAST`);
        else if (!LINES[c.who] || !isArr(LINES[c.who].greet) || !LINES[c.who].greet.length) problems.push(`${c.who} has no greeting lines`);
        if (!(c.cash > 0)) problems.push(`night ${i + 1} customer ${k + 1} has cash ${c.cash}`);
      });
    });
    if (problems.length) return fail(problems.slice(0, 5).join('; '));
  });

  reg('tuning values are all in range', () => {
    const bad = [];
    for (const k of Object.keys(CONFIG)) {
      const e = CONFIG[k];
      if (k === 'seed') { if (!Number.isFinite(e)) bad.push('seed is not a number'); continue; }
      if (!e || !Number.isFinite(e.value) || e.value < e.min || e.value > e.max) bad.push(`${k} = ${e && e.value} (allowed ${e && e.min} to ${e && e.max})`);
    }
    if (bad.length) return fail(bad.slice(0, 5).join('; '));
  });

  // ---- the economics: fixed inputs, answers worked out once and written down ---------------------
  reg('best tray for a customer and a budget', () => {
    const cases = [
      ['Dot with $6 at skewer $2, tea $3', CAST.dot, 6, 2, 3, 33, [[0, 2]]],
      ['Mina with $12 at skewer $2, tea $3', CAST.mina, 12, 2, 3, 57, [[3, 2]]],
      ['Mina with $20 at skewer $2, tea $5', CAST.mina, 20, 2, 5, 67, [[5, 2]]],
      ['the twins with $14 at skewer $2, tea $3', CAST.twins, 14, 2, 3, 28, [[2, 2], [2, 3], [3, 2], [4, 2]]],
      ['Jun with $12 at skewer $2, tea $3', CAST.jun, 12, 2, 3, 24, [[6, 0]]],
      ['Hector with $10 at skewer $2, tea $3', CAST.hector, 10, 2, 3, 40, [[5, 0]]],
    ];
    for (const [label, c, cash, pS, pB, joy, trays] of cases) {
      const r = Econ.best(c, cash, pS, pB);
      const got = r && isArr(r.trays) ? r.trays.map(t => t.slice()).sort((a, b) => a[0] - b[0] || a[1] - b[1]) : null;
      if (!r || r.joy !== joy || !same(got, trays)) return fail(`${label}: expected best tray ${trays.map(pair).join(' or ')} (${joy} utils), got ${got ? got.map(pair).join(' or ') : 'nothing'} (${r && r.joy} utils)`);
    }
  });

  reg('utils, next item, stars and cost', () => {
    const t = [
      ['Mina utils of 2 skewers + 2 teas', Econ.joy(CAST.mina, 2, 2), 49],
      ['the twins utils of 3 skewers + 2 teas', Econ.joy(CAST.twins, 3, 2), 28],
      ['Jun utils of 1 skewer + 1 tea', Econ.joy(CAST.jun, 1, 1), 9],
      ['Mina next skewer after 2 + 2', Econ.next(CAST.mina, 2, 2, 'S'), 8],
      ['Mina next tea after 2 + 2', Econ.next(CAST.mina, 2, 2, 'B'), 9],
      ['stars for 10 of 10', Econ.stars(10, 10, 0.9), 3],
      ['stars for 9 of 10', Econ.stars(9, 10, 0.9), 2],
      ['stars for 8 of 10', Econ.stars(8, 10, 0.9), 1],
      ['cost of 2 skewers + 1 tea at $2 and $3', Econ.cost({ S: 2, B: 1 }, { S: 2, B: 3 }), 7],
    ].filter(r => r[1] !== r[2]);
    if (t.length) return fail(t.slice(0, 4).map(r => `${r[0]}: expected ${r[2]}, got ${r[1]}`).join('; '));
  });

  reg("Pip's six rule cards", () => {
    const foods = ['S', 'B', 'D', 'M'], p = { S: 2, B: 5, D: 3, M: 4 };
    const want = { utils: { S: 4, B: 0, D: 2, M: 0 }, perDollar: { S: 5, B: 0, D: 1, M: 0 }, cheapest: { S: 7, B: 0, D: 0, M: 0 }, teaFirst: { S: 2, B: 2, D: 0, M: 0 }, alternate: { S: 2, B: 2, D: 0, M: 0 }, eachRound: { S: 1, B: 1, D: 1, M: 1 } };
    const ids = RULES.map(r => r.id);
    if (!same(ids.slice().sort(), Object.keys(want).sort())) return fail(`expected rule cards ${Object.keys(want).join(', ')}, got ${ids.join(', ')}`);
    for (const id of ids) {
      const got = Econ.follow(CAST.bao, 14, p, foods, id).tray;
      if (!same(got, want[id])) return fail(`rule "${id}" for Old Bao with $14: expected tray ${words(want[id])}, got ${words(got || {})}`);
    }
  });

  reg('whipped cream and nearest best tray', () => {
    const m = Econ.cream(CAST.mina, 1.2, 2), jn = Econ.cream(CAST.jun, 1.2, 2);
    if (!same(m.B, [18, 14, 11, 7, 4, 2])) return fail(`expected Mina's creamed tea rungs [18,14,11,7,4,2], got ${j(m.B)}`);
    if (jn.B !== 7) return fail(`expected Jun's creamed tea worth 7, got ${jn.B}`);
    if (!same(CAST.mina.B, [15, 12, 9, 6, 3, 2])) return fail(`cream changed Mina's own card: ${j(CAST.mina.B)}`);
    const n = Econ.nearest([[1, 4], [3, 3]], 2, 3);
    if (!same(n, [3, 3])) return fail(`expected the nearest best tray to 2 skewers + 3 teas among 1+4 and 3+3 to be 3+3, got ${j(n)}`);
  });

  reg('indifference curves', () => {
    const c = Econ.curve(CAST.mina, 49, 10, 10);
    if (!isArr(c) || c.length !== 1 || c[0].length < 50) return fail(`expected one curve of many points for Mina at 49 utils, got ${isArr(c) ? c.length + ' curve(s), ' + (c[0] ? c[0].length : 0) + ' points' : 'nothing'}`);
    if (!c[0].every(p => Number.isFinite(p[0]) && Number.isFinite(p[1]))) return fail('Mina\'s 49-util curve has a point that is not a number');
    if (!c[0].some(p => near(p[0], 2) && near(p[1], 2))) return fail('Mina\'s 49-util curve does not pass through her tray of 2 skewers + 2 teas');
    const L = Econ.curve(CAST.twins, 28, 10, 10);
    if (!same(L, [[[2, 10], [2, 2], [10, 2]]])) return fail(`expected the twins' 28-util curve to be an L through 2+2, got ${j(L)}`);
    const S = Econ.curve(CAST.jun, 40, 10, 10);
    if (!same(S, [[[10, 0], [0, 8]]])) return fail(`expected Jun's 40-util curve to be the straight line 10 skewers to 8 teas, got ${j(S)}`);
  });

  reg('customer reply to a weak tray', () => {
    const o = { key: 'mina', c: CAST.mina, tray: { S: 1, B: 1, D: 0, M: 0 }, best: { S: 3, B: 2, D: 0, M: 0 }, bestJ: 57, j: 27, prices: { S: 2, B: 3 }, cash: 12, foods: ['S', 'B'], FOODS };
    const s = Talk.miss(o);
    if (typeof s !== 'string' || s.length < 20 || /undefined|NaN|null/.test(s)) return fail(`Mina's reply to a weak tray was ${j(s)}`);
    if (Talk.num(3) !== 'three') return fail(`Talk.num(3) gave ${j(Talk.num(3))}, expected "three"`);
  });

  // ---- closing-time graph questions: each grades its own right answer right and the rest wrong ----
  // The game grades a pick as `choice.right` (quizPick in index.html); this is the same test, by index.
  const graded = (q, i) => !!(q.choices[i] && q.choices[i].right);
  const rightIndexByText = (q, text) => q.choices.findIndex(c => c.text === text);
  function gradeOne(q, text) {
    const i = rightIndexByText(q, text);
    if (i < 0) return `${q.type}: the correct answer "${text}" is not among the choices (${q.choices.map(c => c.text).join(' / ')})`;
    if (!graded(q, i)) return `${q.type}: the correct answer "${text}" grades as wrong`;
    const wrong = q.choices.map((c, k) => k).filter(k => k !== i && graded(q, k));
    if (wrong.length) return `${q.type}: a wrong answer ("${q.choices[wrong[0]].text}") grades as right`;
    return null;
  }

  reg('closing-time questions: every night asks its set', () => {
    for (const cream of [false, true]) {
      for (let n = 0; n < NIGHTS.length; n++) {
        for (const seed of [11, 12, 13]) {
          const list = Quiz.forNight({ n, cream, rng: rngOf(seed * 100 + n) });
          if (!isArr(list) || list.length !== QUIZ.perNight[n]) return fail(`night ${n + 1} (cream ${cream ? 'on' : 'off'}, seed ${seed}) built ${isArr(list) ? list.length : 'no'} questions, expected ${QUIZ.perNight[n]}`);
          for (const q of list) {
            if (!q.prompt || !q.graph || !q.graph.kind) return fail(`night ${n + 1} question ${q.type} has no prompt or no graph`);
            if (q.choices.length < 3 || q.choices.length > 4) return fail(`night ${n + 1} question ${q.type} has ${q.choices.length} choices, expected 3 or 4`);
            if (new Set(q.choices.map(c => c.text)).size !== q.choices.length) return fail(`night ${n + 1} question ${q.type} has two choices that read the same`);
            const right = q.choices.filter(c => c.right).length;
            if (right !== 1) return fail(`night ${n + 1} question ${q.type} has ${right} right answers, expected exactly 1`);
            const noWhy = q.choices.find(c => !c.why || c.why.length < 8);
            if (noWhy) return fail(`night ${n + 1} question ${q.type}: choice "${noWhy.text}" has no explanation`);
            const text = [q.prompt].concat(q.choices.flatMap(c => [c.text, c.why])).join(' ');
            if (/undefined|NaN|null/.test(text)) return fail(`night ${n + 1} question ${q.type} shows undefined, NaN or null in its text`);
          }
        }
      }
    }
  });

  reg('closing-time questions: right answers grade right', () => {
    let seenBars = 0, seenRead = 0;
    for (const cream of [false, true]) {
      for (let seed = 1; seed <= 12; seed++) {
        for (const n of [0, 4]) {
          for (const q of Quiz.forNight({ n, cream, rng: rngOf(seed * 7 + n) })) {
            if (q.type === 'n1Bars') { // the tray's utils, worked out again from econ.js
              const g = q.graph, b = Econ.best(g.c, g.cash, g.prices, null, g.foods);
              const bad = gradeOne(q, `${b.joy} utils`);
              if (bad) return fail(`${bad}; the best tray for ${g.who} with $${g.cash} is worth ${b.joy} utils`);
              seenBars++;
            }
            if (q.type === 'n5Read') { // a point on a demand curve: the teas bought at that price
              const bad = gradeOne(q, `${q.key.right} tea${q.key.right === 1 ? '' : 's'}`);
              if (bad) return fail(bad);
              seenRead++;
            }
          }
        }
      }
    }
    if (!seenBars || !seenRead) return fail(`the sweep built ${seenBars} "tray utils" and ${seenRead} "read the demand curve" questions; it needs at least one of each to mean anything`);
  });

  reg('closing-time question on your own demand curve', () => {
    const card = { kind: 'ladder', S: YOU.S.slice(), B: YOU.B.slice(), tail: 0 };
    const pts = Quiz.yourPts(card, YOU);
    const want = { 2: 4, 3: 3, 4: 3, 6: 2 };
    for (const p of pts) if (want[p.p] !== p.b) return fail(`at tea $${p.p} the default card should buy ${want[p.p]} teas, got ${p.b}`);
    if (pts.length !== 4) return fail(`expected 4 price points on the demand curve, got ${pts.length}`);
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const q = Quiz.forYou(card, rngOf(seed));
      const tea = Econ.best(card, YOU.cash, { S: YOU.prices.S, B: q.key.p }, null, ['S', 'B']).trays.map(t => t.B);
      if (!tea.includes(q.key.right)) return fail(`seed ${seed}: at tea $${q.key.p} the key says ${q.key.right} teas, but the best trays hold ${tea.join(' or ')} teas`);
      const bad = gradeOne(q, `${q.key.right} tea${q.key.right === 1 ? '' : 's'}`);
      if (bad) return fail(bad);
    }
  });

  // ---- the picture ------------------------------------------------------------------------------
  const sizeOf = c => { const r = c.getBoundingClientRect(); return { w: r.width, h: r.height }; };
  function colours(c) {
    const off = document.createElement('canvas'); off.width = 64; off.height = 36;
    const g = off.getContext('2d'); g.drawImage(c, 0, 0, 64, 36);
    const d = g.getImageData(0, 0, 64, 36).data, seen = new Set();
    for (let i = 0; i < d.length; i += 4) seen.add(`${d[i] >> 4},${d[i + 1] >> 4},${d[i + 2] >> 4}`);
    return seen.size;
  }
  // The game paints from its own animation frame. If the check lands before the first frame, give
  // that one frame a chance (bounded, so a page that never paints still ends in a clear failure).
  const nextFrame = () => new Promise(res => { let done = false; const go = () => { if (!done) { done = true; res(); } }; requestAnimationFrame(go); setTimeout(go, 400); });
  reg('the stall canvas is on screen and painted', async () => {
    const c = document.getElementById('game');
    if (!c || c.tagName !== 'CANVAS') return fail('the game canvas (#game) is not on the page');
    const s = sizeOf(c);
    if (!(c.width > 0 && c.height > 0) || !(s.w > 0 && s.h > 0)) return fail(`the game canvas has no size (pixel ${c.width}x${c.height}, on screen ${Math.round(s.w)}x${Math.round(s.h)})`);
    let n = colours(c);
    if (n < 8) { await nextFrame(); n = colours(c); }
    if (n < 8) return fail(`the game canvas is blank: only ${n} distinct colours painted, expected at least 8`);
  });

  // ---- the game object is reachable, on a scene the game knows ----------------------------------
  reg('the game is running on a known scene', () => {
    const g = window.game;
    if (!g) return fail('window.game is missing, so the main game script did not finish starting');
    const known = typeof scenes !== 'undefined' ? Object.keys(scenes) : ['title', 'play', 'results'];
    const lacking = ['title', 'play', 'results'].filter(s => !known.includes(s));
    if (lacking.length) return fail(`the game has no ${lacking.join(' or ')} scene (found ${known.join(', ')})`);
    if (!known.includes(g.scene)) return fail(`the game is on scene "${g.scene}", expected one of ${known.join(', ')}`);
    const st = g.state;
    if (!st || typeof st !== 'object') return fail('the game has no state object');
    if (!(st.night >= 0 && st.night < NIGHTS.length)) return fail(`the game state is on night index ${st.night}, expected 0 to ${NIGHTS.length - 1}`);
    if (!isArr(g.events)) return fail('the game event log is missing');
  });
})();
