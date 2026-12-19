// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is building the best tray for a stranger's money fun ten times in a row, and does the player come out able to name the six ideas?
// Date: 2026-12-16
// Closing time: one to three graph questions after each night, built from that night's own customers.
// Pure data, no drawing: each question says what to draw (graph), what to ask (prompt), the choices
// (each wrong one with the one or two sentences that answer it, pointing at the graph), which parts of
// the graph settle it (settle: ids index.html lights up after an answer) and a key the check script
// recomputes from econ.js on its own (evidence/quiz-check.js). Each night uses only what it taught.
'use strict';
(function (root) {
  const G = () => root; // CONFIG, CAST, NIGHTS, FOODS, Econ, Talk, YOU, CREAM, QUIZ live on window
  const money = v => '$' + v;
  const fmt1 = v => { const r = Math.round(v * 10) / 10; return Number.isInteger(r) ? String(r) : r.toFixed(1); };
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const num = k => root.Talk.num(k);
  const LET = ['A', 'B', 'C', 'D'];
  const tw = k => k === 0 ? 'none' : String(k); // a count of teas in a sentence
  const AN = { S: 'A skewer', B: 'A bubble tea', D: 'A basket of dumplings', M: 'A mango ice' };
  function shuffle(a, rng) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function niceStep(raw) { for (const s of [1, 2, 4, 5, 8, 10, 12, 15, 20, 25, 30, 40, 50]) if (s >= raw) return s; return 60; }
  const taste = (key, cream) => { const { CAST, Econ, CREAM } = G(); return cream ? Econ.cream(CAST[key], CREAM.creamTea, CREAM.creamFlat) : CAST[key]; };
  const name = key => G().CAST[key].name;
  const sumStr = vals => vals.join(' + ');
  /** A question: choices in a fresh order, one right. */
  function make(o, rng) { o.choices = shuffle(o.choices, rng); return o; }

  // ---- boards --------------------------------------------------------------------------------------
  /** A board for one customer: their gold line, optionally their teal curves, and lettered points. */
  function board(key, c, cash, p, extra = {}) {
    return Object.assign({ kind: 'board', who: name(key), cash, pS: p.S, pB: p.B,
      xMax: Math.ceil(cash / p.S) + 2, yMax: Math.ceil(cash / p.B) + 2,
      lines: [{ id: 'line', cash, pS: p.S, pB: p.B }], taste: null, levels: [], points: [] }, extra);
  }
  /** Curve levels as the board's lens draws them, plus the levels through the given trays. */
  function levelsFor(c, best, through) {
    const step = c.kind === 'sets' ? c.perSet : niceStep(best / 4), out = [];
    for (let v = step; v <= best * 1.6 && out.length < 7; v += step) out.push(v);
    for (const v of through) if (v > 0 && !out.includes(v)) out.push(v);
    return out.sort((a, b) => a - b);
  }
  /** Levels with any background curve dropped that runs too close to one of the key levels. */
  function spaced(levels, keys) { return levels.filter(v => keys.includes(v) || keys.every(k => Math.abs(k - v) >= Math.max(5, 0.1 * k))); }
  /** Whole trays in [0..xMax] x [0..yMax]. */
  function grid(xMax, yMax) { const o = []; for (let s = 0; s <= xMax; s++) for (let b = 0; b <= yMax; b++) o.push([s, b]); return o; }

  // ---- night 1: the budget line and the bar card -----------------------------------------------------
  /** The best tray filled in on the card, the total hidden: what do the filled bars add up to? */
  function n1Bars(cu, ctx, rng) {
    const { Econ, NIGHTS } = G(), N = NIGHTS[ctx.n], c = taste(cu.who, ctx.cream), p = N.prices;
    if (c.kind !== 'ladder') return null;
    const best = Econ.best(c, cu.cash, p, null, N.foods), t = best.trays[0], right = best.joy;
    const bars = {}; for (const f of N.foods) bars[f] = Math.min(7, Math.max((c[f] || []).length, t[f] + 2));
    const filled = N.foods.flatMap(f => Array.from({ length: t[f] }, (_, i) => Econ.rung(c, f, i + 1)));
    if (filled.length < 3) return null;
    const all = N.foods.reduce((a, f) => a + Array.from({ length: bars[f] }, (_, i) => Econ.rung(c, f, i + 1)).reduce((x, y) => x + y, 0), 0);
    const firsts = N.foods.filter(f => t[f]).reduce((a, f) => a + Econ.rung(c, f, 1), 0);
    const lasts = N.foods.filter(f => t[f]).reduce((a, f) => a + Econ.rung(c, f, t[f]), 0);
    const items = N.foods.reduce((a, f) => a + t[f], 0);
    const sum = `${sumStr(filled)} = ${right}`;
    const wrongs = [
      { v: all, why: `The pale bars are not on the tray. Only the filled ones count: ${sum}.` },
      { v: firsts, why: `Every filled bar counts, not just the first of each food: ${sum}.` },
      { v: lasts, why: `Every filled bar counts, not just the last of each food: ${sum}.` },
      { v: items, why: `That counts the food, not the utils. Each filled bar is utils: ${sum}.` },
    ].filter((w, i, a) => w.v !== right && a.findIndex(q => q.v === w.v) === i).slice(0, 3);
    if (wrongs.length < 3) return null;
    return make({ type: 'n1Bars', night: ctx.n,
      prompt: `This is ${name(cu.who)}'s best tray, filled in on the card. How many utils does it give?`,
      graph: { kind: 'card', key: cu.who, c, foods: N.foods, prices: p, cash: cu.cash, tray: t, bars, perDollar: false, hideTotal: true },
      choices: [{ text: `${right} utils`, right: true, why: `Right: ${sum}.` }].concat(wrongs.map(w => ({ text: `${w.v} utils`, why: w.why }))),
      settle: ['filled'], key: { tray: t, utils: right } }, rng);
  }
  /** A tray past the gold line: why can't they have it? */
  function nAbove(cu, ctx, rng) {
    const { Econ, NIGHTS } = G(), N = NIGHTS[ctx.n], c = taste(cu.who, ctx.cream), p = Object.assign({}, N.prices, cu.pB ? { B: cu.pB } : {});
    if (N.foods.length !== 2) return null;
    const B = board(cu.who, c, cu.cash, p), best = Econ.best(c, cu.cash, p, null, ['S', 'B']);
    const past = grid(B.xMax, B.yMax).filter(([s, b]) => s >= 1 && b >= 1 && s * p.S + b * p.B > cu.cash && s * p.S + b * p.B <= cu.cash + 6);
    if (!past.length) return null;
    const more = past.filter(([s, b]) => Econ.joy(c, s, b) > best.joy), pool = more.length ? more : past;
    const [s, b] = pool[Math.floor(rng() * pool.length) % pool.length], cost = s * p.S + b * p.B, nm = name(cu.who);
    B.points = [{ id: 'A', s, b, label: 'A', kind: 'dot' }];
    const costStr = `${money(p.S)} × ${s} + ${money(p.B)} × ${b} = ${money(cost)}`;
    const choices = [
      { text: `A costs more than ${money(cu.cash)}: it is past the gold line.`, right: true, why: `Right: ${costStr}, more than ${nm} has.` },
      { text: `The gold line shows the trays ${nm} likes most.`, why: `The gold line is money, not taste: every tray on it costs exactly ${money(cu.cash)}. A is past it: ${costStr}.` },
      { text: `A would leave money over.`, why: `Trays inside the gold line leave money over. A is past it: ${costStr}, more than ${money(cu.cash)}.` },
    ];
    if (Econ.joy(c, s, b) > best.joy) choices.push({ text: `${nm} would like A less than a tray on the line.`, why: `A has more food, so ${nm} would like it more. But it is past the gold line: ${costStr}.` });
    else choices.push({ text: `A is too close to the corner of the board.`, why: `Where a tray sits matters only against the gold line. A is past it: ${costStr}, more than ${money(cu.cash)}.` });
    return make({ type: 'nAbove', night: ctx.n, prompt: `${nm} has ${money(cu.cash)}. Why can't ${nm} have tray A?`,
      graph: B, choices, settle: ['line', 'A'], key: { cash: cu.cash, p, A: [s, b] } }, rng);
  }
  /** Four trays: which one spends exactly the cash? */
  function nOnLine(cu, ctx, rng) {
    const { NIGHTS } = G(), N = NIGHTS[ctx.n], p = Object.assign({}, N.prices, cu.pB ? { B: cu.pB } : {});
    if (N.foods.length !== 2) return null;
    const B = board(cu.who, null, cu.cash, p), cost = ([s, b]) => s * p.S + b * p.B, g = grid(B.xMax, B.yMax);
    const pickOne = l => l.length ? l[Math.floor(rng() * l.length) % l.length] : null;
    const on = pickOne(g.filter(q => cost(q) === cu.cash && q[0] >= 1 && q[1] >= 1)) || pickOne(g.filter(q => cost(q) === cu.cash));
    const inside = g.filter(q => cost(q) < cu.cash && cost(q) >= cu.cash - 3 && q[0] + q[1] >= 2);
    const past = g.filter(q => cost(q) > cu.cash && cost(q) <= cu.cash + 4);
    const i1 = pickOne(inside), p1 = pickOne(past), i2 = pickOne(inside.filter(q => q !== i1 && cost(q) !== cost(i1)));
    if (!on || !i1 || !p1 || !i2) return null;
    const trays = shuffle([['on', on], ['in', i1], ['past', p1], ['in', i2]], rng).map((q, i) => ({ k: q[0], t: q[1], L: LET[i] }));
    const nm = name(cu.who), onT = trays.find(q => q.k === 'on'), onStr = `${money(p.S)} × ${onT.t[0]} + ${money(p.B)} × ${onT.t[1]} = ${money(cu.cash)}`;
    B.points = trays.map(q => ({ id: q.L, s: q.t[0], b: q.t[1], label: q.L, kind: 'dot' }));
    const choices = trays.map(q => q.k === 'on' ? { text: `Tray ${q.L}`, right: true, why: `Right: tray ${q.L} sits on the gold line. ${onStr}.` }
      : q.k === 'in' ? { text: `Tray ${q.L}`, why: `Tray ${q.L} is inside the gold line: it costs ${money(cost(q.t))} and leaves ${money(cu.cash - cost(q.t))}. Tray ${onT.L} is on the line: ${onStr}.` }
        : { text: `Tray ${q.L}`, why: `Tray ${q.L} is past the gold line: it costs ${money(cost(q.t))}, more than ${nm} has. Tray ${onT.L} is on the line: ${onStr}.` });
    return { type: 'nOnLine', night: ctx.n, prompt: `Which tray spends exactly ${nm}'s ${money(cu.cash)}?`, graph: B, choices,
      settle: ['line', onT.L], key: { cash: cu.cash, p, trays: trays.map(q => ({ L: q.L, t: q.t })), right: onT.L } };
  }

  // ---- night 2: utils per dollar, and tea at $5 --------------------------------------------------------
  /** The card with utils per dollar, at a moment the taller bar is the worse deal: what goes on next? */
  function n2Next(cu, ctx, rng) {
    const { Econ, NIGHTS } = G(), N = NIGHTS[ctx.n], c = taste(cu.who, ctx.cream), p = N.prices;
    if (c.kind !== 'ladder') return null;
    const path = Econ.follow(c, cu.cash, p, N.foods, 'perDollar').order, t = Econ.tray(); let at = null;
    for (let i = 0; i <= path.length; i++) {
      const left = cu.cash - Econ.cost(t, p), fits = N.foods.filter(f => p[f] <= left && Econ.next(c, t, f) > 0);
      if (fits.length === 2) {
        const [x, y] = fits, mx = Econ.next(c, t, x), my = Econ.next(c, t, y);
        const pd = mx / p[x] > my / p[y] ? x : my / p[y] > mx / p[x] ? y : null, tall = mx > my ? x : my > mx ? y : null;
        if (pd && tall && pd !== tall && (!at || Econ.cost(t, p) > 0)) { at = { tray: Object.assign({}, t), pd, tall, left }; if (Econ.cost(t, p) > 0) break; }
      }
      if (i < path.length) t[path[i]]++;
    }
    if (!at) return null;
    const F = G().FOODS, nm = name(cu.who), { pd, tall } = at, mPd = Econ.next(c, at.tray, pd), mT = Econ.next(c, at.tray, tall);
    const nums = `Per dollar the next ${F[pd].short} gives ${mPd} ÷ ${money(p[pd])} = ${fmt1(mPd / p[pd])} and the next ${F[tall].short} ${mT} ÷ ${money(p[tall])} = ${fmt1(mT / p[tall])}.`;
    const bars = {}; for (const f of N.foods) bars[f] = Math.min(7, Math.max((c[f] || []).length, at.tray[f] + 3));
    return make({ type: 'n2Next', night: ctx.n, prompt: `${cap(F.B.name)} is ${money(p.B)} tonight. What should go on ${nm}'s tray next?`,
      graph: { kind: 'card', key: cu.who, c, foods: N.foods, prices: p, cash: cu.cash, tray: at.tray, bars, perDollar: true, hideTotal: true },
      // every wrong choice is a false reading or a false rule, never a true fact with a wrong conclusion
      choices: [
        { text: `${AN[pd]}: its next one gives more utils per dollar.`, right: true, why: `Right. ${nums}` },
        { text: `${AN[tall]}: its next one gives more utils per dollar.`, why: `Its bar is taller, but read the per $ row. ${nums}` },
        { text: `${AN[tall]}: per dollar doesn't matter, only the taller bar.`, why: `It costs more, so per dollar is what counts. ${nums}` },
        { text: `Nothing: neither next one adds any utils.`, why: `Both next bars are above zero, and money left on the counter buys nothing. ${nums}` },
      ], settle: ['next:' + pd, 'next:' + tall], key: { tray: at.tray, cash: cu.cash, p, right: pd } }, rng);
  }
  /** Two gold lines for the same cash, tea at $3 (night 1) and at $5 (tonight): which tray could they buy then but not now? */
  function n2Lines(cu, ctx, rng) {
    const { NIGHTS } = G(), N = NIGHTS[ctx.n], p = N.prices, old = NIGHTS[0].prices.B;
    if (old === p.B || N.foods.length !== 2) return null;
    const cash = cu.cash, nm = name(cu.who), at = ([s, b], pB) => s * p.S + b * pB;
    const B = board(cu.who, null, cash, p, { yMax: Math.ceil(cash / Math.min(old, p.B)) + 1 });
    B.lines = [{ id: 'lineNow', cash, pS: p.S, pB: p.B, tag: `tea ${money(p.B)}` }, { id: 'lineOld', cash, pS: p.S, pB: old, tag: `tea ${money(old)}` }];
    B.noEquation = true;
    const g = grid(B.xMax - 1, B.yMax - 1), pickOne = l => l.length ? l[Math.floor(rng() * l.length) % l.length] : null;
    const apart = (q, list) => list.every(o => Math.abs(o[0] - q[0]) + Math.abs(o[1] - q[1]) >= 2);
    const between = g.filter(q => q[1] >= 1 && at(q, old) <= cash && at(q, p.B) > cash);
    const both = g.filter(q => q[1] >= 1 && q[0] + q[1] >= 2 && at(q, p.B) <= cash);
    const neither = g.filter(q => q[1] >= 1 && at(q, old) > cash && at(q, old) <= cash + 6);
    const x = pickOne(between); if (!x) return null;
    const y = pickOne(both.filter(q => apart(q, [x]))); if (!y) return null;
    const z = pickOne(neither.filter(q => apart(q, [x, y]))); if (!z) return null;
    const w = pickOne(both.filter(q => apart(q, [x, y, z])).concat(neither.filter(q => apart(q, [x, y, z])))); if (!w) return null;
    const kind = q => at(q, old) > cash ? 'neither' : at(q, p.B) > cash ? 'between' : 'both';
    const trays = shuffle([x, y, z, w], rng).map((t, i) => ({ t, k: kind(t), L: LET[i] }));
    const X = trays.find(q => q.k === 'between'), costs = t => `${money(at(t, old))} with tea at ${money(old)}, ${money(at(t, p.B))} at ${money(p.B)}`;
    B.points = trays.map(q => ({ id: q.L, s: q.t[0], b: q.t[1], label: q.L, kind: 'dot' }));
    const choices = trays.map(q => q.k === 'between' ? { text: `Tray ${q.L}`, right: true, why: `Right: tray ${q.L} is inside the ${money(old)} line but past the ${money(p.B)} line. It costs ${costs(q.t)}.` }
      : q.k === 'both' ? { text: `Tray ${q.L}`, why: `Tray ${q.L} is inside both lines: even at ${money(p.B)} it costs ${money(at(q.t, p.B))}. Tray ${X.L} sits between the lines.` }
        : { text: `Tray ${q.L}`, why: `Tray ${q.L} is past both lines: even at ${money(old)} it costs ${money(at(q.t, old))}. Tray ${X.L} sits between the lines.` });
    return { type: 'n2Lines', night: ctx.n, prompt: `${nm} has ${money(cash)}. Which tray could ${nm} buy with tea at ${money(old)} but not at ${money(p.B)}?`,
      graph: B, choices, settle: ['lineNow', 'lineOld', X.L], key: { cash, pS: p.S, old, now: p.B, trays: trays.map(q => ({ L: q.L, t: q.t })), right: X.L } };
  }

  // ---- night 3: rule cards, read on the bars ------------------------------------------------------------
  /** Four foods with per-dollar numbers, partway through a tray: what does the per-dollar rule add next? */
  function n3Next(cu, ctx, rng) {
    const { Econ, NIGHTS, FOODS: F } = G(), N = NIGHTS[ctx.n], c = taste(cu.who, ctx.cream), p = N.prices;
    if (c.kind !== 'ladder') return null;
    const path = Econ.follow(c, cu.cash, p, N.foods, 'perDollar').order, t = Econ.tray(), cands = [];
    for (let i = 0; i < path.length; i++) {
      const left = cu.cash - Econ.cost(t, p), ok = N.foods.filter(f => p[f] <= left && Econ.next(c, t, f) > 0);
      const tall = N.foods.filter(f => p[f] <= left).sort((a, b) => Econ.next(c, t, b) - Econ.next(c, t, a));
      const rates = ok.map(f => Econ.next(c, t, f) / p[f]).sort((a, b) => b - a), clear = rates.length >= 2 && rates[0] - rates[1] > 1e-9; // no tie per dollar: one right answer
      if (ok.length >= 2 && clear && tall[0] !== path[i] && Econ.next(c, t, tall[0]) > Econ.next(c, t, tall[1] || tall[0]) - 1e-9) cands.push({ tray: Object.assign({}, t), pick: path[i], tall: tall[0], left });
      t[path[i]]++;
    }
    if (!cands.length) return null;
    const at = cands.find(q => Econ.cost(q.tray, p) > 0) || cands[0], nm = name(cu.who);
    const pd = f => Econ.next(c, at.tray, f) / p[f], best = at.pick, bestStr = `${F[best].short === 'basket of dumplings' ? 'dumplings' : 'a ' + F[best].short} give${F[best].short === 'basket of dumplings' ? '' : 's'} ${fmt1(pd(best))} per dollar, the most of anything that still fits`;
    const choices = N.foods.map(f => {
      if (f === best) return { text: AN[f], right: true, why: `Right: ${bestStr}.` };
      if (p[f] > at.left) return { text: AN[f], why: `It costs ${money(p[f])} and only ${money(at.left)} is left. ${cap(bestStr)}.` };
      if (f === at.tall) return { text: AN[f], why: `Its next bar is the tallest, but per dollar it gives ${fmt1(pd(f))}. ${cap(bestStr)}.` };
      return { text: AN[f], why: `Its next one gives ${fmt1(pd(f))} per dollar. ${cap(bestStr)}.` };
    });
    const bars = {}; for (const f of N.foods) bars[f] = Math.min(6, Math.max((c[f] || []).length, at.tray[f] + 2));
    return { type: 'n3Next', night: ctx.n, prompt: `Pip's rule: the item with the most utils per dollar. What does Pip add next for ${nm}?`,
      graph: { kind: 'card', key: cu.who, c, foods: N.foods, prices: p, cash: cu.cash, tray: at.tray, bars, perDollar: true, hideTotal: true },
      choices, settle: ['next:' + best], key: { tray: at.tray, cash: cu.cash, p, right: best } };
  }
  /** One rule, two customers: it gives one their best tray and fails the other. Whom does it fail? */
  function n3Fail(ctx, rng) {
    const { Econ, NIGHTS, RULES, CONFIG, FOODS } = G(), N = NIGHTS[ctx.n], p = N.prices;
    const keys = [...new Set(N.customers.map(q => q.who))].filter(k => taste(k, ctx.cream).kind === 'ladder');
    const cheapest = N.foods.slice().sort((a, b) => p[a] - p[b])[0];
    const top = c => N.foods.slice().sort((a, b) => (Econ.rung(c, b, 1) || 0) - (Econ.rung(c, a, 1) || 0))[0]; // the food with the tallest first bar
    const plural = f => ({ S: 'skewers', B: 'teas', D: 'dumplings', M: 'mango ices' })[f];
    // each rule with the taste it fails, said from the bars; only a pair where one gets 1 star and the other 3
    const RU = [
      { id: 'teaFirst', fails: c => (Econ.rung(c, 'B', 1) || 0) < (Econ.rung(c, 'S', 1) || 0), why: (B, c) => Econ.rung(c, 'B', 1) ? `${B}'s tea bars are shorter than the skewer bars, and the rule fills the tray with tea first` : `tea is worth nothing to ${B}, and the rule fills the tray with tea first` },
      { id: 'cheapest', fails: c => top(c) !== cheapest, why: (B, c) => `${B}'s tallest bars are the ${plural(top(c))}, and the rule fills the tray with the cheapest food first` },
    ];
    const res = (key, rule) => { const cu = N.customers.find(q => q.who === key), c = taste(key, ctx.cream), r = Econ.follow(c, cu.cash, p, N.foods, rule), best = Econ.best(c, cu.cash, p, null, N.foods), j = Econ.joy(c, r.tray);
      return { cu, c, j, best: best.joy, stars: Econ.stars(j, best.joy, CONFIG.twoStarShare.value) }; };
    for (const ru of shuffle(RU, rng)) {
      const R = {}; for (const k of keys) R[k] = res(k, ru.id);
      const bads = keys.filter(k => R[k].stars === 1 && ru.fails(R[k].c)), goods = keys.filter(k => R[k].stars === 3);
      if (!bads.length || !goods.length) continue;
      const bad = bads[Math.floor(rng() * bads.length) % bads.length], good = goods[Math.floor(rng() * goods.length) % goods.length];
      const rb = R[bad], rg = R[good], B = name(bad), Gd = name(good), text = RULES.find(r => r.id === ru.id).text;
      const bars = c => { const o = {}; for (const f of N.foods) o[f] = Math.min(6, Math.max(3, (c[f] || []).length)); return o; };
      const card = r => ({ kind: 'card', key: r.cu.who, c: r.c, foods: N.foods, prices: p, cash: r.cu.cash, tray: Econ.tray(), bars: bars(r.c), perDollar: false, hideTotal: true });
      const fact = `${B} gets ${rb.j} utils of a possible ${rb.best}; ${Gd} gets ${rg.j} of ${rg.best}, the most possible.`;
      return make({ type: 'n3Fail', night: ctx.n, prompt: `Pip's rule: "${text}" Read the two cards. Who does this rule serve badly?`,
        graph: { kind: 'cards2', cards: [card(rb), card(rg)] },
        choices: [
          { text: `${B}: ${ru.why(B, rb.c)}.`, right: true, why: `Right. ${fact}` },
          { text: `${Gd}: the rule gives ${Gd} a poor tray.`, why: `The rule happens to build ${Gd}'s best tray. ${fact}` },
          { text: `Both the same: each loses the same number of stars.`, why: `Same rule, different tastes. ${fact}` },
          { text: `Neither: the rule gives both their best tray.`, why: `It gives ${Gd} the best tray but not ${B}. ${fact}` },
        ], settle: [...new Set([`row:0:${top(rb.c)}`, `row:0:${ru.id === 'cheapest' ? cheapest : 'B'}`])], key: { rule: ru.id, bad, good } }, rng);
    }
    return null;
  }

  // ---- night 4: curves ---------------------------------------------------------------------------------
  function mapBoard(cu, ctx, extraLevels) {
    const { Econ, NIGHTS } = G(), N = NIGHTS[ctx.n], c = taste(cu.who, ctx.cream), p = N.prices;
    const best = Econ.best(c, cu.cash, p, null, ['S', 'B']), bt = best.trays[0];
    const B = board(cu.who, c, cu.cash, p, { taste: c });
    B.levels = levelsFor(c, best.joy, [best.joy].concat(extraLevels || []));
    return { B, c, p, best, bt };
  }
  /** The best tray starred, tray X past the gold line on a higher curve: why not X? */
  function n4NotX(cu, ctx, rng) {
    const { Econ } = G(); if (taste(cu.who, ctx.cream).kind !== 'ladder') return null;
    const { B, c, p, best, bt } = mapBoard(cu, ctx);
    const xs = grid(B.xMax, B.yMax).filter(([s, b]) => s * p.S + b * p.B > cu.cash && Econ.joy(c, s, b) > best.joy && s * p.S + b * p.B <= cu.cash + 5 && s >= 1 && b >= 1);
    if (!xs.length) return null;
    const [s, b] = xs[Math.floor(rng() * xs.length) % xs.length], jx = Econ.joy(c, s, b), nm = name(cu.who), cost = s * p.S + b * p.B;
    B.levels = levelsFor(c, best.joy, [best.joy, jx]);
    B.points = [{ id: 'star', s: bt.S, b: bt.B, kind: 'star', level: best.joy }, { id: 'X', s, b, label: 'X', kind: 'dot', level: jx }];
    const fact = `X is on a higher curve (${jx} utils against the star's ${best.joy}), but it is past the gold line: it costs ${money(cost)}.`;
    return make({ type: 'n4NotX', night: ctx.n, prompt: `The star is ${nm}'s best tray. Why doesn't ${nm} buy tray X?`, graph: B,
      choices: [
        { text: `X costs more than ${money(cu.cash)}: it is past the gold line.`, right: true, why: `Right. ${fact}` },
        { text: `X is on a lower teal curve.`, why: `Look again: ${fact}` },
        { text: `${nm} likes X less than the star.`, why: `${nm} would like X more. ${fact}` },
        { text: `X spends exactly ${money(cu.cash)}.`, why: `Trays that spend exactly ${money(cu.cash)} sit on the gold line. ${fact}` },
      ], settle: ['line', 'X', 'curve:X'], key: { cash: cu.cash, p, X: [s, b], star: [bt.S, bt.B], c } }, rng);
  }
  /** Tray Y on the gold line, on a lower curve: why the star and not Y? */
  function n4NotY(cu, ctx, rng) {
    const { Econ } = G(); if (taste(cu.who, ctx.cream).kind === 'sets') return null;
    const { B, c, p, best, bt } = mapBoard(cu, ctx);
    const ys = grid(B.xMax, B.yMax).filter(([s, b]) => s * p.S + b * p.B === cu.cash && Econ.joy(c, s, b) < best.joy);
    if (!ys.length) return null;
    const [s, b] = ys[Math.floor(rng() * ys.length) % ys.length], jy = Econ.joy(c, s, b), nm = name(cu.who);
    B.levels = levelsFor(c, best.joy, [best.joy, jy]);
    B.points = [{ id: 'star', s: bt.S, b: bt.B, kind: 'star', level: best.joy }, { id: 'Y', s, b, label: 'Y', kind: 'dot', level: jy }];
    const fact = `Y is on the gold line, so it costs exactly ${money(cu.cash)}, but its curve is lower: ${jy} utils against the star's ${best.joy}.`;
    return make({ type: 'n4NotY', night: ctx.n, prompt: `The star is ${nm}'s best tray. Why does ${nm} pick it over tray Y?`, graph: B,
      choices: [
        { text: `Y is on a lower teal curve: fewer utils.`, right: true, why: `Right. ${fact}` },
        { text: `${nm} can't afford Y.`, why: `${fact}` },
        { text: `Y leaves money unspent.`, why: `${fact}` },
        { text: `Y is on the same curve as the star.`, why: `${fact}` },
      ], settle: ['curve:Y', 'curve:star', 'Y'], key: { cash: cu.cash, p, Y: [s, b], star: [bt.S, bt.B], c } }, rng);
  }
  /** A ringed tray and three others: which one is liked exactly as much? */
  function n4Same(cu, ctx, rng) {
    const { Econ } = G(); if (taste(cu.who, ctx.cream).kind === 'sets') return null;
    const { B, c, best } = mapBoard(cu, ctx), g = grid(B.xMax - 1, B.yMax - 1), j = q => Econ.joy(c, q[0], q[1]);
    const pairs = [];
    for (const a of g) for (const b of g) if ((a[0] !== b[0] || a[1] !== b[1]) && a[0] + a[1] >= 2 && b[0] + b[1] >= 2 && j(a) === j(b) && j(a) > 0 && a[0] < b[0]) pairs.push([a, b]);
    if (!pairs.length) return null;
    const [r, same] = pairs[Math.floor(rng() * pairs.length) % pairs.length], lv = j(r);
    const gap = Math.max(8, Math.round(lv * 0.18)), hi = g.filter(q => j(q) >= lv + gap), lo = g.filter(q => j(q) <= lv - gap && j(q) > 0); // curves you can tell apart
    if (!hi.length || !lo.length) return null;
    const h = hi[Math.floor(rng() * hi.length) % hi.length], l = lo[Math.floor(rng() * lo.length) % lo.length];
    const tr = shuffle([['same', same], ['hi', h], ['lo', l]], rng).map((q, i) => ({ k: q[0], t: q[1], L: LET[i] }));
    const nm = name(cu.who), S = tr.find(q => q.k === 'same');
    B.lines = []; B.levels = spaced(levelsFor(c, best.joy, [lv, j(h), j(l)]), [lv, j(h), j(l)]);
    B.points = [{ id: 'R', s: r[0], b: r[1], kind: 'ring', level: lv }].concat(tr.map(q => ({ id: q.L, s: q.t[0], b: q.t[1], label: q.L, kind: 'dot', level: j(q.t) })));
    const fact = `Tray ${S.L} sits on the same teal curve as the ringed tray: both ${lv} utils.`;
    const choices = tr.map(q => q.k === 'same' ? { text: `Tray ${q.L}`, right: true, why: `Right. ${fact}` }
      : { text: `Tray ${q.L}`, why: `Tray ${q.L} is on a ${q.k === 'hi' ? 'higher' : 'lower'} curve: ${j(q.t)} utils. ${fact}` });
    choices.push({ text: 'None of them', why: fact });
    return { type: 'n4Same', night: ctx.n, prompt: `Which tray does ${nm} like exactly as much as the ringed one?`, graph: B, choices,
      settle: ['curve:R', S.L, 'R'], key: { c, ring: r, trays: tr.map(q => ({ L: q.L, t: q.t })), right: S.L } };
  }
  /** Two maps, same money and prices: who likes tea more, and how can you tell? */
  function n4Tea(ctx, rng) {
    const { Econ, NIGHTS, CAST } = G(), N = NIGHTS[ctx.n], p = N.prices, keys = N.customers.map(q => q.who).filter(k => taste(k, ctx.cream).kind === 'ladder');
    // tourists first: two bowed maps make the better question; a regular only when no pair of tourists differs
    const all = [...new Set(keys)], cash = 14, tour = all.filter(k => CAST[k].tourist);
    const teas = k => Econ.best(taste(k, ctx.cream), cash, p, null, ['S', 'B']).trays.map(t => t.B);
    let pair = null;
    for (const uniq of [tour, all]) { if (pair) break; for (const a of uniq) for (const b of uniq) if (a !== b) { const ta = teas(a), tb = teas(b); if (Math.min(...ta) >= Math.max(...tb) + 2 && (!pair || Math.min(...ta) - Math.max(...tb) > pair.d)) pair = { T: a, S: b, d: Math.min(...ta) - Math.max(...tb) }; } }
    if (!pair) return null;
    const mk = k => { const c = taste(k, ctx.cream), best = Econ.best(c, cash, p, null, ['S', 'B']), bt = best.trays[0];
      const B = board(k, c, cash, p, { taste: c, xMax: Math.ceil(cash / p.S) + 1, yMax: Math.ceil(cash / p.B) + 1 }); B.levels = levelsFor(c, best.joy, [best.joy]);
      B.points = [{ id: 'star', s: bt.S, b: bt.B, kind: 'star', level: best.joy }]; return { B, best, bt }; };
    const t = mk(pair.T), s = mk(pair.S), T = name(pair.T), S = name(pair.S);
    t.B.points[0].id = 'star0'; s.B.points[0].id = 'star1';
    const fact = `Same gold line, so the same choices: ${T}'s best tray has ${num(t.bt.B)} tea${t.bt.B === 1 ? '' : 's'}, ${S}'s ${s.bt.B ? num(s.bt.B) : 'none'}.`;
    const ch = [
      { text: `${T}: on the same gold line, ${T}'s best tray has more teas.`, right: true, why: `Right. ${fact}` },
      { text: `${S}: ${S}'s best tray has more teas.`, why: `Look at the stars' heights. ${fact}` },
      { text: `${S}: ${S}'s star sits higher on the tea axis.`, why: `${S}'s star is the lower one. ${fact}` },
      { text: `Both the same: their best trays have the same number of teas.`, why: `They differ. ${fact}` },
    ];
    return make({ type: 'n4Tea', night: ctx.n, prompt: `${T} and ${S} each have ${money(cash)}, at the same prices. Who likes tea more, compared with skewers? How can you tell?`,
      graph: { kind: 'boards2', boards: [t.B, s.B] }, choices: ch, settle: ['star0', 'star1'], key: { cash, p, T: pair.T, S: pair.S } }, rng);
  }

  // ---- night 5: demand charts --------------------------------------------------------------------------
  /** Every price (and cash) each charted customer met tonight, with the teas in their best tray. */
  function demandPts(ctx) {
    const { Econ, NIGHTS } = G(), N = NIGHTS[ctx.n], out = {};
    for (const key of N.charts || []) {
      const c = taste(key, ctx.cream), pts = [];
      for (const cu of N.customers.filter(q => q.who === key)) {
        let pB = cu.pB || N.prices.B, cash = cu.cash;
        const add = () => { const b = Econ.best(c, cash, { S: N.prices.S, B: pB }, null, ['S', 'B']); const q = Math.max(...b.trays.map(t => t.B)); const i = pts.findIndex(z => z.p === pB && z.cash === cash); if (i >= 0) pts.splice(i, 1); pts.push({ p: pB, b: q, best: q, cash, shifted: cash !== cu.cash }); };
        add(); for (const ev of cu.then || []) { if (ev.pB) pB = ev.pB; if (ev.cash) cash = ev.cash; add(); }
      }
      out[key] = pts;
    }
    return out;
  }
  const panelsOf = (pts, keys, base) => keys.map(k => ({ id: k, key: k, title: name(k), pts: base ? pts[k].filter(q => !q.shifted) : pts[k] }));
  /** Who cuts back on tea most between two prices they all met? */
  function n5Cuts(ctx, rng) {
    const N = G().NIGHTS[ctx.n], keys = N.charts || [], pts = demandPts(ctx);
    const at = (k, p) => (pts[k].find(q => q.p === p && !q.shifted) || {}).b;
    const prices = [...new Set(keys.flatMap(k => pts[k].filter(q => !q.shifted).map(q => q.p)))].filter(p => keys.every(k => at(k, p) != null)).sort((a, b) => a - b);
    for (let i = 0; i < prices.length; i++) for (let j = i + 1; j < prices.length; j++) {
      const lo = prices[i], hi = prices[j], drop = k => at(k, lo) - at(k, hi), sorted = keys.slice().sort((a, b) => drop(b) - drop(a));
      if (drop(sorted[0]) <= drop(sorted[1])) continue;
      const K = sorted[0], others = sorted.slice(1), steep = others.slice().sort((a, b) => drop(a) - drop(b))[0], o2 = others.find(k => k !== steep);
      const fact = `${name(K)}'s dot moves ${drop(K)} to the left, from ${tw(at(K, lo))} teas to ${tw(at(K, hi))}; ${others.map(k => `${name(k)}'s moves ${drop(k)}`).join(' and ')}.`;
      return make({ type: 'n5Cuts', night: ctx.n, prompt: `Tea goes from ${money(lo)} to ${money(hi)}. Read the three demand curves: who cuts back on tea the most?`,
        graph: { kind: 'demand', panels: panelsOf(pts, keys, true), hlPrices: [lo, hi] }, // the more-cash ring belongs to another question
        choices: [
          { text: `${name(K)}: the dot moves furthest left.`, right: true, why: `Right. ${fact}` },
          { text: `${name(steep)}: the dot moves furthest left.`, why: `Count the steps along the bottom. ${fact}` },
          { text: `${name(o2)}: the dot climbs the most from ${money(lo)} to ${money(hi)}.`, why: `Every dot climbs the same, from ${money(lo)} to ${money(hi)}; what differs is how far left. ${fact}` },
          { text: `Everyone the same: each dot moves left by the same amount.`, why: `Same price change, different tastes. ${fact}` },
        ], settle: keys.flatMap(k => [`${k}@${lo}`, `${k}@${hi}`]), key: { lo, hi, right: K } }, rng);
    }
    return null;
  }
  /** Dot's grandma money: read off how many more teas it buys at the same price. */
  function n5Cash(ctx, rng) {
    const pts = demandPts(ctx);
    for (const k of Object.keys(pts)) {
      const sh = pts[k].find(q => q.shifted); if (!sh) continue;
      const base = pts[k].find(q => !q.shifted && q.p === sh.p); if (!base || sh.b <= base.b) continue;
      const nm = name(k), cu = G().NIGHTS[ctx.n].customers.find(q => q.who === k), d = sh.b - base.b, more = v => `${v} more tea${v === 1 ? '' : 's'}`;
      const fact = `At ${money(sh.p)} the filled dot is ${num(base.b)} tea${base.b === 1 ? '' : 's'} and the hollow dot ${num(sh.b)}: ${sh.b} - ${base.b} = ${d} more.`;
      const wrong = [{ v: sh.b, why: `That is where the hollow dot sits, ${sh.b} teas in all. ${fact}` }, { v: base.b, why: `That is the filled dot, before the extra money. ${fact}` }, { v: d + 1, why: fact }, { v: d + 2, why: fact }]
        .filter((w, i, a) => w.v !== d && w.v > 0 && a.findIndex(o => o.v === w.v) === i).slice(0, 2);
      const choices = [{ text: more(d), right: true, why: `Right. ${fact}` }].concat(wrong.map(w => ({ text: more(w.v), why: w.why })), [{ text: 'None: the dot stays where it was.', why: `The hollow dot sits to the right of the filled one. ${fact}` }]);
      return make({ type: 'n5Cash', night: ctx.n, prompt: `The hollow dot is ${nm} with ${money(sh.cash)} instead of ${money(cu.cash)}, tea still ${money(sh.p)}. How many more teas does the extra money buy?`,
        graph: { kind: 'demand', panels: panelsOf(pts, [k]), hlPrices: [sh.p] }, choices,
        settle: [`${k}@${sh.p}`, `${k}@${sh.p}*`], key: { key: k, p: sh.p, cash: sh.cash, base: base.b, more: sh.b, right: d } }, rng);
    }
    return null;
  }
  /** Read one customer's demand curve at one price. */
  function n5Read(ctx, rng) {
    const pts = demandPts(ctx), keys = Object.keys(pts).filter(k => pts[k].filter(q => !q.shifted).length >= 3);
    if (!keys.length) return null;
    const k = keys[Math.floor(rng() * keys.length) % keys.length], base = pts[k].filter(q => !q.shifted), q = base[Math.floor(rng() * base.length) % base.length];
    return readQ('n5Read', ctx.n, `${name(k)}'s demand curve. When tea is ${money(q.p)}, how many teas does ${name(k)} buy?`,
      { kind: 'demand', panels: panelsOf(pts, [k]), hlPrices: [q.p] }, q.b, base.map(z => z.b), `${k}@${q.p}`, q.p, rng, { key: k, p: q.p });
  }
  function readQ(type, n, prompt, graph, right, others, settle, p, rng, key) {
    const vals = [...new Set(others.filter(v => v !== right))];
    for (const d of [1, -1, 2, -2, 3, 4]) if (vals.length < 3 && right + d >= 0 && !vals.includes(right + d)) vals.push(right + d);
    const how = right === 0 ? `Find ${money(p)} on the side and go across: the dot sits at 0. No teas at that price.`
      : `Find ${money(p)} on the side, go across to the dot, then down: ${num(right)} tea${right === 1 ? '' : 's'}.`;
    return make({ type, night: n, prompt, graph,
      choices: [{ text: `${right} tea${right === 1 ? '' : 's'}`, right: true, why: `Right. ${how}` }].concat(vals.slice(0, 3).map(v => ({ text: `${v} tea${v === 1 ? '' : 's'}`, why: how }))),
      settle: [settle], key: Object.assign({ right }, key) }, rng);
  }

  // ---- the last customer: your own demand curve ----------------------------------------------------------
  /** Your best tray at a tea price: every affordable tray checked; of ties, the cheapest, then the most teas. */
  function yourTray(c, Y, pB) {
    const { Econ } = G(), p = { S: Y.prices.S, B: pB }, r = Econ.best(c, Y.cash, p, null, ['S', 'B']);
    return { joy: r.joy, tray: r.trays.slice().sort((a, b) => Econ.cost(a, p) - Econ.cost(b, p) || b.B - a.B)[0] };
  }
  function yourPts(c, Y) { return Y.chartPrices.map(p => { const b = yourTray(c, Y, p).tray.B; return { p, b, best: b }; }); }
  function forYou(c, rng) {
    const Y = G().YOU, pts = yourPts(c, Y), xm = Math.max(6, Math.max(...pts.map(q => q.b)) + 1), ym = Math.max(...Y.chartPrices) + 1;
    const mid = pts.filter(q => q.p !== Y.prices.B), q = (mid.length ? mid : pts)[Math.floor(rng() * (mid.length || pts.length)) % (mid.length || pts.length)];
    return readQ('you', 5, `Your own demand curve, drawn from the card you set. If tea cost ${money(q.p)}, how many teas would you buy?`,
      { kind: 'demand', panels: [{ id: 'you', title: 'Your teas, by price', pts, prices: Y.chartPrices, xMax: xm, yMax: ym }], hlPrices: [q.p] },
      q.b, pts.map(z => z.b), `you@${q.p}`, q.p, rng, { p: q.p, card: { S: c.S.slice(), B: c.B.slice() } });
  }

  // ---- tonight's set ---------------------------------------------------------------------------------
  /**
   * The questions after night n. ctx: { n, served: [customer keys served tonight], cream: bool, rng }.
   * A pool per night, drawn from the customers actually served; questions that cannot be built from
   * tonight's numbers are skipped. At least one question, at most QUIZ.perNight[n].
   */
  function forNight(ctx) {
    const { NIGHTS, QUIZ } = G(), N = NIGHTS[ctx.n], rng = ctx.rng;
    const served = N.customers.filter(cu => !ctx.served || ctx.served.includes(cu.who));
    const pickCu = (l) => shuffle(l, rng);
    const tries = [];
    const each = (fn, filter) => pickCu(served.filter(filter || (() => true))).map(cu => () => fn(cu, ctx, rng));
    if (ctx.n === 0) tries.push(each(n1Bars), each(nAbove), each(nOnLine));
    else if (ctx.n === 1) tries.push(each(n2Next), each(n2Lines), each(nAbove));
    else if (ctx.n === 2) tries.push(each(n3Next), [() => n3Fail(ctx, rng)], each(n3Next));
    else if (ctx.n === 3) tries.push(each(n4NotX), each(n4NotY), each(n4Same), [() => n4Tea(ctx, rng)]);
    else if (ctx.n === 4) tries.push([() => n5Cuts(ctx, rng)], [() => n5Cash(ctx, rng)], [() => n5Read(ctx, rng)]);
    const want = Math.max(1, (QUIZ && QUIZ.perNight[ctx.n]) || 2), out = [], used = new Set();
    // the pool's kinds in a fresh order, the first that builds from each, until there are enough
    for (const kind of shuffle(tries, rng)) {
      if (out.length >= want) break;
      for (const t of kind) { const q = t(); if (q && !(q.type === 'n3Next' && used.has('n3Next'))) { out.push(q); used.add(q.type); break; } }
    }
    return out;
  }

  root.Quiz = { forNight, forYou, yourTray, yourPts, demandPts };
})(typeof window !== 'undefined' ? window : globalThis);
