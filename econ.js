// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is building the best tray for a stranger's money fun ten times in a row, and does the player come out able to name the six ideas?
// Date: 2026-12-16
// The economics: pure functions of a taste (an entry of CAST), a tray and prices. No drawing here.
// A tray is { S, B, D, M }: skewers, bubble teas, dumplings, mango ices (missing = 0).
// Prices are the same shape. `foods` lists the foods on tonight's menu, in menu order.
'use strict';
(function (root) {
  const ALL = ['S', 'B', 'D', 'M'];
  const tray = (s = 0, b = 0, d = 0, m = 0) => ({ S: s, B: b, D: d, M: m });
  const n = (t, f) => (t && t[f]) || 0;

  /** What the k-th item (1-based) of `food` adds on a ladder taste. Past the list, the food's tail. */
  function tailOf(c, f) { return typeof c.tail === 'object' ? (c.tail[f] != null ? c.tail[f] : 1) : (c.tail != null ? c.tail : 1); }
  function rung(c, f, k) { const l = c[f] || []; return k <= l.length ? l[k - 1] : tailOf(c, f); }

  /** Total utils of a tray for taste c. Whole trays only. joy(c, s, b) also works for two foods. */
  function joy(c, a, b, d, m) {
    const t = typeof a === 'object' ? a : tray(a, b, d, m);
    if (c.kind === 'ladder') {
      let j = 0;
      for (const f of ALL) for (let k = 1; k <= n(t, f); k++) j += rung(c, f, k);
      return j;
    }
    if (c.kind === 'sets') return c.perSet * Math.min(Math.floor(n(t, 'S') / c.setS), Math.floor(n(t, 'B') / c.setB));
    let j = 0; for (const f of ALL) j += (c[f] || 0) * n(t, f); return j; // linear
  }
  const add = (t, f, k = 1) => Object.assign(tray(), t, { [f]: n(t, f) + k });

  /** What one more `food` adds to tray t. next(c, s, b, food) also works for two foods. */
  function next(c, a, b, food) {
    if (typeof a !== 'object') { const t = tray(a, b); return joy(c, add(t, food)) - joy(c, t); }
    return joy(c, add(a, b)) - joy(c, a); // next(c, tray, food)
  }
  const cost = (t, p) => ALL.reduce((a, f) => a + n(t, f) * (p[f] || 0), 0);

  /**
   * Every affordable tray checked; returns the best utils and every tray that reaches it (ties all
   * count). best(c, cash, pS, pB) is the two-food form and returns trays as [s, b] pairs.
   */
  function best(c, cash, p, pB, foods) {
    if (typeof p === 'number') {
      const r = best(c, cash, { S: p, B: pB }, null, ['S', 'B']);
      return { joy: r.joy, trays: r.trays.map(t => [t.S, t.B]) };
    }
    foods = foods || ALL.filter(f => p[f]);
    let top = -1, trays = [];
    const walk = (i, t, left) => {
      if (i === foods.length) {
        const j = joy(c, t);
        if (j > top) { top = j; trays = [Object.assign({}, t)]; } else if (j === top) trays.push(Object.assign({}, t));
        return;
      }
      const f = foods[i];
      for (let k = 0; k * p[f] <= left; k++) { t[f] = k; walk(i + 1, t, left - k * p[f]); }
      t[f] = 0;
    };
    walk(0, tray(), cash);
    return { joy: top, trays };
  }

  /**
   * A rule card followed to the letter, as the apprentice does: add the item that scores highest on
   * `crit` among those that still fit and add utils; repeat until none does. crit is 'utils' (most
   * utils), 'perDollar' (most utils per dollar) or 'cheapest' (lowest price). Ties go to the earlier
   * food on the menu. Returns the tray and each item in the order it went on.
   */
  function follow(c, cash, p, foods, crit) {
    const t = tray(), order = [];
    let left = cash;
    const put = f => { t[f]++; left -= p[f]; order.push(f); };
    // The literal rules: Pip follows them to the letter, worth anything or not.
    if (crit === 'teaFirst') { // bubble teas until no more fit, then skewers until no more fit
      for (const f of ['B', 'S']) if (foods.includes(f)) while (p[f] <= left) put(f);
      return { tray: t, order };
    }
    if (crit === 'alternate') { // a tea, a skewer, a tea...; when one no longer fits, the other until it doesn't
      let f = 'B';
      for (let guard = 0; guard < 200; guard++) {
        const g = f === 'B' ? 'S' : 'B';
        if (p[f] <= left) { put(f); f = g; } else if (p[g] <= left) put(g); else break;
      }
      return { tray: t, order };
    }
    if (crit === 'eachRound') { // one of everything on the menu, then again, skipping what no longer fits
      for (let guard = 0; guard < 200; guard++) {
        let any = false;
        for (const f of foods) if (p[f] <= left) { put(f); any = true; }
        if (!any) break;
      }
      return { tray: t, order };
    }
    for (let guard = 0; guard < 200; guard++) {
      let pick = null, score = -Infinity;
      for (const f of foods) {
        if (p[f] > left) continue;
        const mu = next(c, t, f); if (mu <= 0) continue;
        const sc = crit === 'utils' ? mu : crit === 'perDollar' ? mu / p[f] : -p[f];
        if (sc > score + 1e-9) { score = sc; pick = f; }
      }
      if (!pick) break;
      t[pick]++; left -= p[pick]; order.push(pick);
    }
    return { tray: t, order };
  }

  /** Stars for a tray: three for the best utils, two at or above `twoShare` of it, else one. */
  function stars(j, bestJ, twoShare) { return j >= bestJ ? 3 : j >= twoShare * bestJ ? 2 : 1; }

  /**
   * A ladder taste made smooth between whole items, for drawing only.
   * The marginal utils m(x) is continuous and never rises, and over each unit (k-1, k] its area is
   * exactly the k-th rung, so the cumulative utils U(x) = integral of m equals the ladder sum at every
   * whole number, rises everywhere, and is concave with no corners. m is piecewise linear: at each
   * whole k it takes the mean of the rungs either side, and inside unit k it passes through the
   * rung's own value at the one point that makes the area come out exact. Concave U for both foods
   * makes every indifference curve bowed toward the origin; one function means they never cross.
   */
  const smoothCache = new Map();
  function smooth(list, tail) {
    const id = list.join(',') + '|' + tail;
    if (smoothCache.has(id)) return smoothCache.get(id);
    const N = list.length + 2, r = k => k <= list.length ? list[k - 1] : tail;
    // m at whole k. Where rungs go flat (the tail of 1s), m must already sit at that value as the
    // flat run starts, or the run's units would hold more than their rung. Rungs never rise; equal
    // neighbours and zeros (your own card) are allowed, and make m step down below.
    const v = k => {
      if (r(k + 1) === r(k + 2)) return r(k + 1);
      if (k === 0) return r(1) + (r(1) - r(2)) / 2;
      if (k >= 2 && r(k) === r(k - 1)) return r(k);
      return (r(k) + r(k + 1)) / 2;
    };
    // Where a flat run of equal rungs meets a lower rung (your own card allows equal bars and $0),
    // no continuous m fits both, so m steps down at the whole number: two breakpoints at one x.
    const xs = [0], ms = [v(0)];
    for (let k = 1; k <= N; k++) {
      const v0 = v(k - 1), v1 = v(k), rk = r(k);
      if (v0 - v1 > 1e-12) {
        const t = (rk - v1) / (v0 - v1);
        if (t > 1e-9 && t < 1 - 1e-9) { xs.push(k - 1 + t); ms.push(rk); }
        else if (t >= 1 - 1e-9) { xs.push(k); ms.push(rk); }           // flat at the rung, then the step down
        else if (ms[ms.length - 1] !== rk) { xs.push(k - 1); ms.push(rk); } // a step down first, then flat
      }
      xs.push(k); ms.push(v1);
    }
    const Us = [0]; // U at each breakpoint
    for (let i = 1; i < xs.length; i++) Us.push(Us[i - 1] + (xs[i] - xs[i - 1]) * (ms[i] + ms[i - 1]) / 2);
    const last = xs.length - 1;
    function U(x) {
      if (x <= 0) return 0;
      if (x >= xs[last]) return Us[last] + (x - xs[last]) * tail;
      let i = 1; while (xs[i] < x) i++;
      const w = xs[i] - xs[i - 1], d = x - xs[i - 1], a = ms[i - 1], b = ms[i];
      return Us[i - 1] + a * d + (b - a) * d * d / (2 * w);
    }
    function inv(val) { // the x with U(x) = val
      if (val <= 0) return 0;
      if (tail > 0 && val >= Us[last]) return xs[last] + (val - Us[last]) / tail;
      if (tail <= 0 && val >= Us[last] - 1e-9) { // no tail: the food stops adding; the first x that reaches its top
        if (val - Us[last] > 1e-9) return Infinity;
        let j = 0; while (Us[j] < Us[last] - 1e-9) j++; return xs[j];
      }
      let i = 1; while (Us[i] < val) i++;
      const w = xs[i] - xs[i - 1], a = ms[i - 1], b = ms[i], need = val - Us[i - 1], q = (b - a) / (2 * w);
      if (Math.abs(q) < 1e-12) return xs[i - 1] + need / a;
      const d = (2 * need) / (a + Math.sqrt(Math.max(0, a * a + 4 * q * need))); // stable root of q d^2 + a d = need
      return xs[i - 1] + d;
    }
    const m = x => { if (x >= xs[last]) return tail; let i = 1; while (xs[i] < x) i++; return ms[i - 1] + (ms[i] - ms[i - 1]) * (x - xs[i - 1]) / (xs[i] - xs[i - 1]); };
    const out = { U, inv, m };
    smoothCache.set(id, out);
    return out;
  }

  /**
   * One indifference curve: every two-food tray with utils `level`, as polylines of [skewers, teas]
   * points, clipped to the board's range. It passes exactly through each whole tray whose utils is
   * `level`. Ladder tastes are traced on the smooth utils above; sets (L shapes) and linear are exact.
   */
  const curveCache = new Map();
  function curve(c, level, xMax, yMax) {
    if (level <= 0) return [];
    if (c.kind === 'sets') {
      const k = level / c.perSet, x0 = c.setS * k, y0 = c.setB * k;
      if (x0 > xMax || y0 > yMax) return [];
      return [[[x0, yMax], [x0, y0], [xMax, y0]]];
    }
    if (c.kind === 'linear') {
      const pts = [[level / c.S, 0], [0, level / c.B]];
      return [clipLine(pts[0], pts[1], xMax, yMax)].filter(Boolean);
    }
    const id = (c.S || []).join(',') + '/' + (c.B || []).join(',') + '/' + tailOf(c, 'S') + tailOf(c, 'B') + '/' + level + '/' + xMax + '/' + yMax;
    if (curveCache.has(id)) return curveCache.get(id);
    const S = smooth(c.S || [], tailOf(c, 'S')), B = smooth(c.B || [], tailOf(c, 'B'));
    // a food that adds nothing (Hector's tea): the curves stand straight, a fixed count of the other
    const none = f => !(c[f] || []).some(v => v > 0) && tailOf(c, f) === 0;
    if (none('B') || none('S')) {
      const out = [];
      if (none('B') && !none('S')) { const x = S.inv(level); if (x <= xMax) out.push([[x, 0], [x, yMax]]); }
      if (none('S') && !none('B')) { const y = B.inv(level); if (y <= yMax) out.push([[0, y], [xMax, y]]); }
      curveCache.set(id, out); return out;
    }
    // past the last rung of a food with no tail (your own card) a level is out of reach: Infinity, never NaN
    const sInv = v => { const r = S.inv(v); return Number.isNaN(r) ? Infinity : r; };
    const xA = level > B.U(yMax) ? sInv(level - B.U(yMax)) : 0; // where the curve enters the board
    const xZ = Math.min(xMax, sInv(level));                         // where it leaves
    let pts = [];
    if (xA <= xMax) {
      const yOf = x => B.inv(Math.max(0, level - S.U(x))), xOf = y => S.inv(Math.max(0, level - B.U(y)));
      const h = 0.04, set = [];
      for (let x = xA; x < xZ; x += h) set.push([x, yOf(x)]);
      set.push([xZ, yOf(xZ)]);
      const yTop = yOf(xA), yBot = yOf(xZ); // sample along y too, so steep stretches stay smooth
      for (let y = yBot + h; y < yTop; y += h) set.push([xOf(y), y]);
      // a vertex at every whole number of each food, so whole trays sit exactly on the line drawn
      for (let k = Math.ceil(xA); k <= xZ; k++) set.push([k, yOf(k)]);
      for (let k = Math.ceil(yBot); k <= yTop; k++) set.push([xOf(k), k]);
      set.sort((p, q) => p[0] - q[0] || q[1] - p[1]);
      for (const p of set) { if (!isFinite(p[0]) || !isFinite(p[1])) continue; const l = pts[pts.length - 1]; if (!l || Math.hypot(p[0] - l[0], p[1] - l[1]) > 1e-4) pts.push(p); }
    }
    pts = pts.filter(p => isFinite(p[0]) && isFinite(p[1]));
    // tea with no tail (your own card) stops adding at its last rung: above that the curve stands straight up
    if (pts.length && tailOf(c, 'B') <= 0 && pts[0][1] < yMax - 1e-9 && B.U(pts[0][1]) >= B.U(yMax) - 1e-9) pts.unshift([pts[0][0], yMax]);
    // and skewers past theirs: it runs flat to the edge
    const z = pts[pts.length - 1];
    if (z && tailOf(c, 'S') <= 0 && z[0] < xMax - 1e-9 && S.U(z[0]) >= S.U(xMax) - 1e-9) pts.push([xMax, z[1]]);
    const out = pts.length > 1 ? [pts] : [];
    if (curveCache.size > 400) curveCache.clear();
    curveCache.set(id, out);
    return out;
  }
  function clipLine(a, b, xMax, yMax) {
    // the segment a-b clipped to [0,xMax] x [0,yMax]; a on the x axis, b on the y axis
    let [x1, y1] = a, [x2, y2] = b;
    const dx = x2 - x1, dy = y2 - y1;
    if (x1 > xMax) { const t = (xMax - x1) / dx; x1 = xMax; y1 = y1 + t * dy; }
    if (y2 > yMax) { const t = (yMax - y1) / (y2 - y1); x2 = x1 + t * (x2 - x1); y2 = yMax; }
    if (y1 > yMax || x2 > xMax) return null;
    return [[x1, y1], [x2, y2]];
  }

  /** The best tray nearest (fewest items moved) to the tray given. Two-food [s, b] or tray objects. */
  function nearest(trays, s, b) {
    const pair = Array.isArray(trays[0]);
    const t = typeof s === 'object' ? s : tray(s, b);
    let bestT = trays[0], d = Infinity;
    for (const q of trays) {
      const qq = pair ? tray(q[0], q[1]) : q;
      const e = ALL.reduce((a, f) => a + Math.abs(n(qq, f) - n(t, f)), 0);
      if (e < d) { d = e; bestT = q; }
    }
    return bestT;
  }

  /**
   * A taste with whipped cream on the tea: every listed tea rung times `k` (rounded), a flat tea value
   * plus `flat`. Pairs (the twins) and a tea nobody wants (Hector) are unchanged. Returns a new taste.
   */
  function cream(c, k, flat, exact) {
    if (c.kind === 'ladder') return Object.assign({}, c, { B: (c.B || []).map(v => exact ? v * k : Math.round(v * k)), creamed: true });
    if (c.kind === 'linear') return Object.assign({}, c, { B: (c.B || 0) + flat, creamed: true });
    return c;
  }

  root.Econ = { ALL, cream, tray, joy, next, best, follow, stars, cost, curve, smooth, nearest, rung, tailOf };
})(typeof window !== 'undefined' ? window : globalThis);
