// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is building the best tray for a stranger's money fun ten times in a row, and does the player come out able to name the six ideas?
// Date: 2026-12-16
// Everything drawn: people, food, coins, lanterns, the stall. Hand-cut paper look: flat fills,
// a soft offset shadow under each piece, a faint light rim. No emoji, no font symbols.
'use strict';
(function (root) {
  const PAL = {
    night: '#16153a', night2: '#211e4f', amber: '#f5b942', amberDeep: '#c9861f', teal: '#3fd6c2',
    warm: '#fff3dc', chili: '#ea4b35', chalk: '#eef0e6', ink: '#2a1d2e', wood: '#7a4a2c', woodLight: '#a8673d',
    woodDark: '#4e2d1b', gold: '#ffd34d', slate: '#1d2b2c',
  };

  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  /** Paper piece: shadow, fill, rim. `path` builds the path in the current transform. */
  function paper(ctx, path, fill, rim = 'rgba(255,255,255,0.13)', sh = 3) {
    ctx.save(); ctx.translate(sh * 0.6, sh); path(); ctx.fillStyle = 'rgba(8,6,24,0.28)'; ctx.fill(); ctx.restore();
    path(); ctx.fillStyle = fill; ctx.fill();
    if (rim) { ctx.lineWidth = 1.5; ctx.strokeStyle = rim; ctx.stroke(); }
  }
  function ell(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); }
  function circ(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }

  // ---- Faces ------------------------------------------------------------------------------
  // expr: neutral, happy, joy, meh, sad, shock, think. A face is drawn around (0,0), radius r.
  function face(ctx, r, expr, blink, o = {}) {
    const ink = o.ink || '#2b1c22', ex = 0.36 * r, ey = (o.eyeY || 0) * r, es = (o.eyeScale || 1) * r;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // cheeks
    if (expr === 'happy' || expr === 'joy' || o.cheeks) {
      ctx.fillStyle = o.cheek || 'rgba(232,104,104,0.32)';
      ell(ctx, -0.5 * r, 0.24 * r, 0.15 * r, 0.09 * r); ctx.fill();
      ell(ctx, 0.5 * r, 0.24 * r, 0.15 * r, 0.09 * r); ctx.fill();
    }
    // eyes
    ctx.fillStyle = ink; ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.5, 0.065 * r);
    for (const s of [-1, 1]) {
      const x = s * ex, y = ey;
      if (blink && expr !== 'joy') { ctx.beginPath(); ctx.moveTo(x - 0.1 * es, y + 0.01 * r); ctx.quadraticCurveTo(x, y + 0.06 * r, x + 0.1 * es, y + 0.01 * r); ctx.stroke(); continue; }
      if (expr === 'joy') { ctx.beginPath(); ctx.moveTo(x - 0.12 * es, y + 0.04 * r); ctx.quadraticCurveTo(x, y - 0.14 * r, x + 0.12 * es, y + 0.04 * r); ctx.stroke(); continue; }
      if (expr === 'shock') {
        ctx.fillStyle = '#fffaf0'; ell(ctx, x, y, 0.13 * es, 0.15 * es); ctx.fill();
        ctx.fillStyle = ink; circ(ctx, x, y + 0.01 * r, 0.07 * es); ctx.fill(); continue;
      }
      const ry = expr === 'happy' ? 0.1 * es : 0.12 * es;
      const dx = expr === 'think' ? 0.04 * r : 0, dy = expr === 'think' ? -0.04 * r : 0;
      ell(ctx, x + dx, y + dy, 0.085 * es, ry); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; circ(ctx, x + dx + 0.03 * es, y + dy - 0.04 * es, 0.026 * es); ctx.fill(); ctx.fillStyle = ink;
      if (expr === 'meh') { // heavy lids
        ctx.fillStyle = o.skin || '#e0a57e'; ctx.fillRect(x - 0.12 * es, y - 0.16 * es, 0.24 * es, 0.15 * es);
        ctx.beginPath(); ctx.moveTo(x - 0.11 * es, y - 0.01 * es); ctx.lineTo(x + 0.11 * es, y - 0.01 * es); ctx.stroke(); ctx.fillStyle = ink;
      }
      if (o.tired) { ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(x, y + 0.1 * r, 0.09 * r, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.globalAlpha = 1; }
    }
    // brows
    if (!o.noBrows) {
      ctx.strokeStyle = o.browInk || ink; ctx.lineWidth = Math.max(1.5, (o.browW || 0.06) * r);
      const by = ey - 0.27 * r;
      for (const s of [-1, 1]) {
        let a = 0, lift = 0;
        if (expr === 'sad') a = 0.35 * s; else if (expr === 'meh') { a = -0.1 * s; lift = 0.04 * r; }
        else if (expr === 'shock' || expr === 'joy') lift = -0.07 * r; else if (expr === 'think') { a = s > 0 ? -0.25 : 0.1; }
        ctx.save(); ctx.translate(s * ex, by + lift); ctx.rotate(a);
        ctx.beginPath(); ctx.moveTo(-0.11 * r, 0); ctx.quadraticCurveTo(0, -0.04 * r, 0.11 * r, 0); ctx.stroke(); ctx.restore();
      }
    }
    // mouth
    const my = (o.mouthY || 0.4) * r;
    ctx.strokeStyle = o.mouthInk || ink; ctx.fillStyle = o.mouthInk || ink; ctx.lineWidth = Math.max(1.5, 0.06 * r);
    ctx.beginPath();
    if (expr === 'joy') {
      ctx.moveTo(-0.22 * r, my - 0.04 * r); ctx.quadraticCurveTo(0, my - 0.02 * r, 0.22 * r, my - 0.04 * r);
      ctx.quadraticCurveTo(0.18 * r, my + 0.26 * r, 0, my + 0.26 * r); ctx.quadraticCurveTo(-0.18 * r, my + 0.26 * r, -0.22 * r, my - 0.04 * r);
      ctx.fillStyle = '#5a1f2a'; ctx.fill();
      ctx.fillStyle = '#e8737a'; ell(ctx, 0, my + 0.17 * r, 0.1 * r, 0.06 * r); ctx.fill();
    } else if (expr === 'happy') { ctx.moveTo(-0.2 * r, my - 0.02 * r); ctx.quadraticCurveTo(0, my + 0.17 * r, 0.2 * r, my - 0.02 * r); ctx.stroke(); }
    else if (expr === 'meh') { ctx.moveTo(-0.15 * r, my + 0.04 * r); ctx.quadraticCurveTo(-0.05 * r, my, 0.04 * r, my + 0.05 * r); ctx.quadraticCurveTo(0.1 * r, my + 0.07 * r, 0.15 * r, my + 0.03 * r); ctx.stroke(); }
    else if (expr === 'sad') { ctx.moveTo(-0.16 * r, my + 0.1 * r); ctx.quadraticCurveTo(0, my - 0.06 * r, 0.16 * r, my + 0.1 * r); ctx.stroke(); }
    else if (expr === 'shock') { ell(ctx, 0, my + 0.06 * r, 0.08 * r, 0.1 * r); ctx.fillStyle = '#5a1f2a'; ctx.fill(); }
    else if (expr === 'think') { ctx.moveTo(-0.06 * r, my + 0.05 * r); ctx.lineTo(0.14 * r, my + 0.01 * r); ctx.stroke(); }
    else { ctx.moveTo(-0.12 * r, my + 0.01 * r); ctx.quadraticCurveTo(0, my + 0.09 * r, 0.12 * r, my + 0.01 * r); ctx.stroke(); }
  }

  function headBase(ctx, r, skin) {
    paper(ctx, () => { ell(ctx, -r * 0.98, 0.08 * r, 0.16 * r, 0.22 * r); }, shade(skin, -0.08), null, 2);
    paper(ctx, () => { ell(ctx, r * 0.98, 0.08 * r, 0.16 * r, 0.22 * r); }, shade(skin, -0.08), null, 2);
    paper(ctx, () => { ell(ctx, 0, 0, r, r * 1.04); }, skin, 'rgba(255,255,255,0.12)');
  }
  function shade(hex, k) { // lighten (k>0) or darken (k<0) a #rrggbb colour
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = c => Math.max(0, Math.min(255, Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k)));
    return `rgb(${f(r)},${f(g)},${f(b)})`;
  }
  function torso(ctx, half, top, bottom, fill, flare = 1.06) {
    paper(ctx, () => {
      ctx.beginPath();
      ctx.moveTo(-half * 0.55, top - 4);
      ctx.quadraticCurveTo(-half, top, -half, top + 26);
      ctx.lineTo(-half * flare, bottom); ctx.lineTo(half * flare, bottom);
      ctx.lineTo(half, top + 26); ctx.quadraticCurveTo(half, top, half * 0.55, top - 4); ctx.closePath();
    }, fill);
  }

  // ---- The cast ---------------------------------------------------------------------------
  // Each draws in local units: feet at (0,0), up is negative. Returns the head centre (local).
  const CHAR = {
    mina(ctx, expr, blink, t) {
      const skin = '#e3a982', hair = '#2a1d2c';
      // back hair (bob)
      paper(ctx, () => { ctx.beginPath(); ctx.ellipse(0, -194, 45, 46, 0, Math.PI * 1.0, Math.PI * 2); ctx.lineTo(45, -170); ctx.quadraticCurveTo(40, -150, 30, -152); ctx.lineTo(-30, -152); ctx.quadraticCurveTo(-40, -150, -45, -170); ctx.closePath(); }, hair);
      // hood bunched behind the neck
      paper(ctx, () => { ell(ctx, 0, -156, 46, 16); }, '#6e3560');
      torso(ctx, 66, -150, 0, '#8c4a78');
      // backpack straps
      ctx.fillStyle = '#3a2d4a';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 34, -152); ctx.lineTo(s * 50, -150); ctx.lineTo(s * 52, -40); ctx.lineTo(s * 38, -40); ctx.closePath(); ctx.fill(); }
      // pocket and drawstrings
      ctx.fillStyle = 'rgba(0,0,0,0.13)'; rr(ctx, -30, -78, 60, 26, 8); ctx.fill();
      ctx.strokeStyle = '#f2e6d0'; ctx.lineWidth = 2.5;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 9, -146); ctx.quadraticCurveTo(s * 11, -125, s * 8, -104); ctx.stroke(); }
      // neck and head
      ctx.fillStyle = shade(skin, -0.12); ctx.fillRect(-11, -170, 22, 20);
      ctx.save(); ctx.translate(0, -200); headBase(ctx, 38, skin);
      // bangs
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-41, -2); ctx.quadraticCurveTo(-44, -44, 0, -44); ctx.quadraticCurveTo(44, -44, 41, -2); ctx.quadraticCurveTo(30, -22, 14, -20); ctx.quadraticCurveTo(-4, -14, -14, -24); ctx.quadraticCurveTo(-28, -16, -41, -2); ctx.closePath(); }, hair, null, 2);
      // bun with a pencil through it
      ctx.save(); ctx.translate(10, -48); ctx.rotate(-0.5);
      ctx.fillStyle = '#f2c94c'; ctx.fillRect(-30, -3.5, 50, 7); ctx.fillStyle = '#e98aa0'; ctx.fillRect(20, -3.5, 8, 7);
      ctx.fillStyle = '#e8cfa6'; ctx.beginPath(); ctx.moveTo(-30, -3.5); ctx.lineTo(-40, 0); ctx.lineTo(-30, 3.5); ctx.fill(); ctx.restore();
      paper(ctx, () => { circ(ctx, 10, -50, 17); }, hair, 'rgba(255,255,255,0.1)', 2);
      face(ctx, 38, expr, blink, { skin, eyeY: 0.02 });
      // round glasses
      ctx.strokeStyle = '#3b2a35'; ctx.lineWidth = 2.6;
      circ(ctx, -13.5, 1, 10.5); ctx.stroke(); circ(ctx, 13.5, 1, 10.5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-3, 0); ctx.quadraticCurveTo(0, -3, 3, 0); ctx.stroke();
      ctx.restore();
    },
    bao(ctx, expr, blink, t) {
      const skin = '#d69d77';
      torso(ctx, 84, -146, 0, '#2e3b61', 1.08);
      // turned-up collar and lapels
      ctx.fillStyle = '#233052';
      ctx.beginPath(); ctx.moveTo(-34, -152); ctx.lineTo(0, -96); ctx.lineTo(-10, -60); ctx.lineTo(-44, -128); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(34, -152); ctx.lineTo(0, -96); ctx.lineTo(10, -60); ctx.lineTo(44, -128); ctx.closePath(); ctx.fill();
      // brass buttons, two rows
      ctx.fillStyle = PAL.amber;
      for (const y of [-80, -48, -16]) for (const x of [-22, 22]) { circ(ctx, x, y, 4.5); ctx.fill(); }
      // head
      ctx.save(); ctx.translate(0, -198); headBase(ctx, 40, skin);
      // white side hair
      ctx.fillStyle = '#e9e4dc'; ell(ctx, -36, -6, 9, 15); ctx.fill(); ell(ctx, 36, -6, 9, 15); ctx.fill();
      // beard
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-38, 2); ctx.quadraticCurveTo(-42, 52, -10, 66); ctx.quadraticCurveTo(0, 72, 10, 66); ctx.quadraticCurveTo(42, 52, 38, 2); ctx.quadraticCurveTo(24, 22, 0, 22); ctx.quadraticCurveTo(-24, 22, -38, 2); ctx.closePath(); }, '#ece7dd', 'rgba(255,255,255,0.3)', 2);
      face(ctx, 40, expr, blink, { skin, eyeY: -0.08, mouthY: 0.52, browInk: '#f1ede6', browW: 0.11 });
      // moustache
      ctx.fillStyle = '#f4f0e9';
      ctx.beginPath(); ctx.moveTo(0, 13); ctx.quadraticCurveTo(-14, 6, -24, 18); ctx.quadraticCurveTo(-12, 22, 0, 18); ctx.quadraticCurveTo(12, 22, 24, 18); ctx.quadraticCurveTo(14, 6, 0, 13); ctx.fill();
      // captain's cap
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-40, -26); ctx.quadraticCurveTo(-50, -54, -30, -62); ctx.quadraticCurveTo(0, -70, 30, -62); ctx.quadraticCurveTo(50, -54, 40, -26); ctx.closePath(); }, '#f1ede4');
      ctx.fillStyle = '#1e1e2b'; ctx.fillRect(-40, -32, 80, 9);
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-36, -24); ctx.quadraticCurveTo(0, -12, 36, -24); ctx.quadraticCurveTo(0, -18, -36, -24); ctx.closePath(); }, '#1a1a26', null, 2);
      // anchor badge
      ctx.strokeStyle = PAL.amber; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(0, -37); ctx.moveTo(-5, -47); ctx.lineTo(5, -47); ctx.moveTo(-7, -42); ctx.quadraticCurveTo(0, -33, 7, -42); ctx.stroke();
      circ(ctx, 0, -54, 2.5); ctx.stroke();
      ctx.restore();
    },
    dot(ctx, expr, blink, t) {
      const skin = '#eab890', hair = '#3b2418';
      // hood down, bunched behind
      paper(ctx, () => { ell(ctx, 0, -118, 54, 18); }, '#d8a92b');
      torso(ctx, 50, -116, 0, '#f0c442', 1.12);
      ctx.strokeStyle = 'rgba(120,80,10,0.35)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -110); ctx.lineTo(0, 0); ctx.stroke();
      ctx.fillStyle = '#7a4a2c'; for (const y of [-88, -58, -28]) { rr(ctx, 4, y, 12, 5, 2); ctx.fill(); }
      ctx.fillStyle = shade(skin, -0.12); ctx.fillRect(-9, -128, 18, 14);
      ctx.save(); ctx.translate(0, -158);
      // pigtail puffs
      for (const s of [-1, 1]) {
        paper(ctx, () => { circ(ctx, s * 40, -18, 15); }, hair, 'rgba(255,255,255,0.1)', 2);
        ctx.fillStyle = '#e77fa0'; rr(ctx, s * 30 - 4, -24, 8, 12, 3); ctx.fill();
      }
      headBase(ctx, 36, skin);
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-38, -4); ctx.quadraticCurveTo(-40, -42, 0, -42); ctx.quadraticCurveTo(40, -42, 38, -4); ctx.lineTo(30, -16); ctx.lineTo(-30, -16); ctx.closePath(); }, hair, null, 2);
      face(ctx, 36, expr, blink, { skin, eyeScale: 1.3, eyeY: 0.05, mouthY: 0.45, cheeks: true });
      ctx.fillStyle = 'rgba(150,80,40,0.5)';
      for (const [x, y] of [[-20, 12], [-15, 16], [-24, 17], [20, 12], [15, 16], [24, 17]]) { circ(ctx, x, y, 1.4); ctx.fill(); }
      ctx.restore();
    },
    twins(ctx, expr, blink, t) {
      const skin = '#c98d66', hair = '#241a1a';
      const one = (x, jacket, hat, delay) => {
        ctx.save(); ctx.translate(x, 0);
        torso(ctx, 46, -148, 0, jacket);
        ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(-2, -140, 4, 140);
        ctx.fillStyle = shade(skin, -0.12); ctx.fillRect(-9, -166, 18, 18);
        ctx.translate(0, -194); headBase(ctx, 31, skin);
        ctx.fillStyle = hair; ell(ctx, -26, -2, 8, 12); ctx.fill(); ell(ctx, 26, -2, 8, 12); ctx.fill();
        face(ctx, 31, expr, blink, { skin, eyeY: 0.06 });
        // beanie with pompom
        paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-34, -10); ctx.quadraticCurveTo(-36, -50, 0, -52); ctx.quadraticCurveTo(36, -50, 34, -10); ctx.closePath(); }, hat);
        ctx.fillStyle = shade(hat, -0.2); rr(ctx, -35, -18, 70, 11, 5); ctx.fill();
        paper(ctx, () => { circ(ctx, 0, -56, 11); }, '#f2e9d8', null, 2);
        ctx.restore();
      };
      one(-44, '#b85c38', '#5f7d45');
      one(44, '#5f7d45', '#b85c38');
      // one long shared scarf
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#efe3cf'; ctx.lineWidth = 15;
      ctx.beginPath(); ctx.moveTo(-60, -154); ctx.quadraticCurveTo(-44, -142, -28, -154); ctx.quadraticCurveTo(0, -112, 28, -154); ctx.quadraticCurveTo(44, -142, 60, -154); ctx.stroke();
      ctx.strokeStyle = '#8c4a78'; ctx.lineWidth = 5; ctx.setLineDash([7, 9]);
      ctx.beginPath(); ctx.moveTo(-60, -154); ctx.quadraticCurveTo(-44, -142, -28, -154); ctx.quadraticCurveTo(0, -112, 28, -154); ctx.quadraticCurveTo(44, -142, 60, -154); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#efe3cf'; ctx.lineWidth = 13;
      ctx.beginPath(); ctx.moveTo(-62, -150); ctx.lineTo(-70, -96); ctx.moveTo(62, -150); ctx.lineTo(70, -96); ctx.stroke();
    },
    jun(ctx, expr, blink, t) {
      const skin = '#e6b48f', hair = '#18141d';
      // ponytail behind, swaying
      const sw = Math.sin(t * 1.7) * 0.06;
      ctx.save(); ctx.translate(18, -252); ctx.rotate(0.5 + sw);
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(30, -6, 34, 30); ctx.quadraticCurveTo(36, 52, 22, 64); ctx.quadraticCurveTo(24, 30, 0, 12); ctx.closePath(); }, hair, 'rgba(255,255,255,0.1)', 2);
      ctx.restore();
      torso(ctx, 56, -164, 0, '#8e8fd8');
      // V neck
      ctx.fillStyle = shade(skin, -0.05); ctx.beginPath(); ctx.moveTo(-14, -168); ctx.lineTo(0, -134); ctx.lineTo(14, -168); ctx.fill();
      // cardigan panels
      for (const s of [-1, 1]) {
        paper(ctx, () => { ctx.beginPath(); ctx.moveTo(s * 26, -170); ctx.quadraticCurveTo(s * 58, -166, s * 60, -136); ctx.lineTo(s * 62, 0); ctx.lineTo(s * 30, 0); ctx.lineTo(s * 22, -120); ctx.closePath(); }, '#575d6d', null, 2);
      }
      // lanyard and badge
      ctx.strokeStyle = '#3fa0c8'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-12, -164); ctx.lineTo(4, -112); ctx.lineTo(14, -164); ctx.stroke();
      ctx.fillStyle = '#f5f1e8'; rr(ctx, -6, -114, 20, 26, 3); ctx.fill(); ctx.fillStyle = '#3fa0c8'; ctx.fillRect(-6, -114, 20, 6);
      // thermos in hand
      paper(ctx, () => { rr(ctx, 64, -156, 26, 70, 7); }, '#93a0b4');
      ctx.fillStyle = '#2d3240'; rr(ctx, 62, -166, 30, 14, 4); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(69, -148, 4, 54);
      paper(ctx, () => { ell(ctx, 74, -112, 15, 11); }, skin, null, 2);
      ctx.fillStyle = shade(skin, -0.12); ctx.fillRect(-10, -184, 20, 20);
      ctx.save(); ctx.translate(0, -212); headBase(ctx, 37, skin);
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-39, 0); ctx.quadraticCurveTo(-42, -42, -2, -42); ctx.quadraticCurveTo(40, -42, 39, -2); ctx.quadraticCurveTo(20, -30, -10, -28); ctx.quadraticCurveTo(-30, -24, -39, 0); ctx.closePath(); }, hair, null, 2);
      ctx.fillStyle = hair; ell(ctx, 18, -40, 9, 7); ctx.fill();
      face(ctx, 37, expr, blink, { skin, tired: true, eyeY: 0.04 });
      ctx.restore();
    },
    // Hector: night-bus driver. Broad, flat cap, hi-vis vest, a moustache like a broom. Hates tea.
    hector(ctx, expr, blink, t) {
      const skin = '#b9805a', hair = '#1f1716';
      torso(ctx, 90, -150, 0, '#3b5f8f', 1.04);
      // hi-vis vest over the shirt, with two silver bands
      for (const s of [-1, 1]) paper(ctx, () => { ctx.beginPath(); ctx.moveTo(s * 20, -154); ctx.quadraticCurveTo(s * 84, -150, s * 88, -112); ctx.lineTo(s * 92, 0); ctx.lineTo(s * 24, 0); ctx.lineTo(s * 14, -110); ctx.closePath(); }, '#f08a24', null, 2);
      ctx.fillStyle = '#e8eef2'; for (const y of [-74, -38]) { ctx.fillRect(-90, y, 68, 8); ctx.fillRect(22, y, 68, 8); }
      ctx.fillStyle = '#2b3d5c'; ctx.beginPath(); ctx.moveTo(-14, -156); ctx.lineTo(0, -128); ctx.lineTo(14, -156); ctx.fill();
      ctx.fillStyle = shade(skin, -0.12); ctx.fillRect(-13, -176, 26, 22);
      ctx.save(); ctx.translate(0, -204); headBase(ctx, 39, skin);
      ctx.fillStyle = hair; ell(ctx, -34, 0, 7, 13); ctx.fill(); ell(ctx, 34, 0, 7, 13); ctx.fill();
      face(ctx, 39, expr, blink, { skin, eyeY: -0.04, mouthY: 0.56, browW: 0.12 });
      // the moustache
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(0, 10); ctx.quadraticCurveTo(-18, 2, -32, 16); ctx.quadraticCurveTo(-22, 26, 0, 20); ctx.quadraticCurveTo(22, 26, 32, 16); ctx.quadraticCurveTo(18, 2, 0, 10); ctx.closePath(); }, hair, null, 2);
      // flat cap with a short brim, pulled to one side
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-42, -14); ctx.quadraticCurveTo(-46, -48, -4, -50); ctx.quadraticCurveTo(44, -50, 46, -20); ctx.quadraticCurveTo(10, -26, -42, -14); ctx.closePath(); }, '#5b4b3f');
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(10, -24); ctx.quadraticCurveTo(44, -30, 62, -16); ctx.quadraticCurveTo(40, -12, 8, -16); ctx.closePath(); }, '#47392f', null, 2);
      ctx.restore();
    },
    // Priya: a runner mid-training. Slim, sweatband, a high ponytail, a race bib. One tea, for the sugar.
    priya(ctx, expr, blink, t) {
      const skin = '#a86a48', hair = '#1d1418', sw = Math.sin(t * 2.3) * 0.08;
      ctx.save(); ctx.translate(4, -262); ctx.rotate(-0.2 + sw);
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-6, 6); ctx.quadraticCurveTo(-8, -34, 18, -44); ctx.quadraticCurveTo(10, -24, 12, 4); ctx.closePath(); }, hair, 'rgba(255,255,255,0.1)', 2);
      ctx.restore();
      torso(ctx, 52, -160, 0, '#1f9c8f', 1.02);
      // zip and white side stripes
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(-52, -130, 6, 130); ctx.fillRect(46, -130, 6, 130);
      ctx.strokeStyle = '#0f5c55'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, -158); ctx.lineTo(0, 0); ctx.stroke();
      // race bib
      paper(ctx, () => rr(ctx, -30, -112, 46, 34, 3), '#f6f1e6', null, 2);
      ctx.fillStyle = '#c9402c'; ctx.fillRect(-30, -112, 46, 6);
      ctx.fillStyle = '#2a1d2e'; ctx.font = '800 16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('42', -7, -90);
      ctx.fillStyle = shade(skin, -0.12); ctx.fillRect(-10, -178, 20, 20);
      ctx.save(); ctx.translate(0, -206); headBase(ctx, 35, skin);
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-37, 2); ctx.quadraticCurveTo(-40, -40, 0, -40); ctx.quadraticCurveTo(40, -40, 37, 2); ctx.quadraticCurveTo(28, -20, 0, -22); ctx.quadraticCurveTo(-28, -20, -37, 2); ctx.closePath(); }, hair, null, 2);
      // sweatband
      ctx.fillStyle = '#ea4b35'; rr(ctx, -37, -24, 74, 10, 4); ctx.fill();
      face(ctx, 35, expr, blink, { skin, eyeY: 0.06 });
      ctx.restore();
    },
    // Celeste: a food critic. Beret, cat-eye glasses, a long scarf, a little notebook. One bite of each.
    celeste(ctx, expr, blink, t) {
      const skin = '#f0c9a8', hair = '#b5452e';
      paper(ctx, () => { ctx.beginPath(); ctx.ellipse(0, -204, 44, 42, 0, Math.PI, Math.PI * 2); ctx.lineTo(44, -176); ctx.quadraticCurveTo(46, -150, 34, -146); ctx.lineTo(-34, -146); ctx.quadraticCurveTo(-46, -150, -44, -176); ctx.closePath(); }, hair);
      torso(ctx, 54, -152, 0, '#2c2a3a', 1.2);
      // belted coat
      ctx.fillStyle = '#1f1d2b'; ctx.fillRect(-56, -70, 112, 9);
      // the long striped scarf down one side
      ctx.fillStyle = '#e9dcc2'; ctx.beginPath(); ctx.moveTo(-34, -158); ctx.quadraticCurveTo(0, -136, 34, -158); ctx.lineTo(30, -146); ctx.quadraticCurveTo(0, -126, -30, -146); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.translate(22, -150); ctx.rotate(-0.06);
      for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#c9402c' : '#e9dcc2'; ctx.fillRect(0, i * 16, 18, 16); }
      ctx.restore();
      // notebook and pen held up
      paper(ctx, () => rr(ctx, -66, -112, 30, 38, 3), '#f6f1e6', null, 2);
      ctx.strokeStyle = 'rgba(42,29,46,0.5)'; ctx.lineWidth = 1.5; for (const y of [-102, -94, -86]) { ctx.beginPath(); ctx.moveTo(-60, y); ctx.lineTo(-42, y); ctx.stroke(); }
      ctx.fillStyle = '#2a1d2e'; ctx.save(); ctx.translate(-34, -116); ctx.rotate(0.6); ctx.fillRect(-2, -14, 4, 28); ctx.restore();
      ctx.fillStyle = shade(skin, -0.12); ctx.fillRect(-9, -170, 18, 22);
      ctx.save(); ctx.translate(0, -200); headBase(ctx, 34, skin);
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-36, 0); ctx.quadraticCurveTo(-38, -38, 0, -38); ctx.quadraticCurveTo(38, -38, 36, 0); ctx.quadraticCurveTo(14, -26, -36, 0); ctx.closePath(); }, hair, null, 2);
      face(ctx, 34, expr, blink, { skin, eyeY: 0.04 });
      // cat-eye glasses
      ctx.strokeStyle = '#2a1d2e'; ctx.lineWidth = 2.6;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 3, -3); ctx.quadraticCurveTo(s * 10, 10, s * 22, 6); ctx.quadraticCurveTo(s * 28, -4, s * 26, -10); ctx.quadraticCurveTo(s * 14, -4, s * 3, -3); ctx.stroke(); }
      // beret, tilted
      ctx.save(); ctx.translate(-6, -34); ctx.rotate(-0.22);
      paper(ctx, () => { ell(ctx, 0, 0, 44, 13); }, '#8c2f3f', 'rgba(255,255,255,0.12)', 3);
      ctx.fillStyle = '#8c2f3f'; ctx.fillRect(-2, -18, 4, 8);
      ctx.restore();
      ctx.restore();
    },
    // Tomo: here for the tea. Big headphones, spiky hair, an oversized hoodie, a cup already in hand.
    tomo(ctx, expr, blink, t) {
      const skin = '#e2ad86', hair = '#2c2340';
      torso(ctx, 60, -140, 0, '#e07a9b', 1.18);
      // hoodie pocket and strings
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; rr(ctx, -34, -70, 68, 30, 10); ctx.fill();
      ctx.strokeStyle = '#fff1e6'; ctx.lineWidth = 2.5; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 10, -136); ctx.lineTo(s * 12, -104); ctx.stroke(); }
      boba(ctx, 64, -96, 0.95);
      paper(ctx, () => { ell(ctx, 62, -88, 14, 10); }, skin, null, 2);
      ctx.fillStyle = shade(skin, -0.12); ctx.fillRect(-10, -160, 20, 22);
      ctx.save(); ctx.translate(0, -190); headBase(ctx, 36, skin);
      // spikes
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-38, -4); for (let i = 0; i <= 6; i++) { const a = Math.PI + i * Math.PI / 6, r = i % 2 ? 40 : 56; ctx.lineTo(Math.cos(a) * r * 0.95, Math.sin(a) * r - 6); } ctx.lineTo(38, -4); ctx.quadraticCurveTo(0, -24, -38, -4); ctx.closePath(); }, hair, null, 2);
      face(ctx, 36, expr, blink, { skin, eyeY: 0.06, cheeks: true });
      // headphones: band over the top, big cups on the ears
      ctx.strokeStyle = '#3a3a48'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, -6, 44, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      for (const s of [-1, 1]) { paper(ctx, () => rr(ctx, s * 42 - 10, -14, 20, 30, 8), '#3a3a48', null, 2); ctx.fillStyle = '#3fd6c2'; rr(ctx, s * 42 - 5, -8, 10, 18, 4); ctx.fill(); }
      ctx.restore();
    },
    // Pip: the apprentice. Small, an apron, a chef's hat taller than common sense.
    pip(ctx, expr, blink, t) {
      const skin = '#d9a07a', hair = '#4a2c1c';
      torso(ctx, 42, -112, 0, '#6b8f4e', 1.05);
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-30, -104); ctx.lineTo(30, -104); ctx.lineTo(36, 0); ctx.lineTo(-36, 0); ctx.closePath(); }, '#f4ede0', null, 2);
      ctx.fillStyle = 'rgba(42,29,46,0.15)'; rr(ctx, -18, -60, 36, 20, 4); ctx.fill();
      ctx.fillStyle = shade(skin, -0.12); ctx.fillRect(-8, -124, 16, 16);
      ctx.save(); ctx.translate(0, -150); headBase(ctx, 31, skin);
      ctx.fillStyle = hair; ell(ctx, -26, -6, 8, 12); ctx.fill(); ell(ctx, 26, -6, 8, 12); ctx.fill();
      face(ctx, 31, expr, blink, { skin, eyeY: 0.1, cheeks: true });
      // the toque
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-28, -16); ctx.lineTo(-30, -56); ctx.quadraticCurveTo(-46, -84, -22, -92); ctx.quadraticCurveTo(-16, -112, 4, -104); ctx.quadraticCurveTo(24, -116, 30, -94); ctx.quadraticCurveTo(50, -84, 30, -56); ctx.lineTo(28, -16); ctx.closePath(); }, '#fbf7ef', 'rgba(0,0,0,0.08)', 3);
      ctx.fillStyle = 'rgba(42,29,46,0.12)'; ctx.fillRect(-28, -30, 56, 4);
      ctx.restore();
    },
    // Ines: a backpacker on her first night in town. Pack taller than her head, a straw sun hat, a map.
    ines(ctx, expr, blink, t) {
      const skin = '#c78b62', hair = '#3a2216';
      // the pack behind her, rolled mat on top
      paper(ctx, () => rr(ctx, -62, -232, 124, 170, 22), '#c2703a');
      ctx.fillStyle = '#9c5629'; rr(ctx, -50, -150, 100, 46, 10); ctx.fill();
      paper(ctx, () => rr(ctx, -56, -256, 112, 30, 15), '#4f7f8f', null, 2);
      ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 2; for (const x of [-30, 30]) { ctx.beginPath(); ctx.moveTo(x, -256); ctx.lineTo(x, -226); ctx.stroke(); }
      torso(ctx, 54, -150, 0, '#e9dcc2', 1.06);
      ctx.fillStyle = '#5b7a3a'; for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sgn * 28, -154); ctx.lineTo(sgn * 44, -150); ctx.lineTo(sgn * 42, -40); ctx.lineTo(sgn * 30, -40); ctx.closePath(); ctx.fill(); }
      // the folded map, held up
      ctx.save(); ctx.translate(-58, -96); ctx.rotate(-0.2);
      paper(ctx, () => rr(ctx, -22, -18, 44, 34, 2), '#f6efd9', null, 2);
      ctx.strokeStyle = 'rgba(42,29,46,0.25)'; ctx.lineWidth = 1.2; for (const x of [-7, 7]) { ctx.beginPath(); ctx.moveTo(x, -18); ctx.lineTo(x, 16); ctx.stroke(); }
      ctx.strokeStyle = '#3fa0c8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-18, 8); ctx.quadraticCurveTo(0, -12, 16, 4); ctx.stroke();
      ctx.fillStyle = '#ea4b35'; circ(ctx, 10, -6, 3); ctx.fill();
      ctx.restore();
      paper(ctx, () => { ell(ctx, -54, -84, 12, 9); }, skin, null, 2);
      ctx.fillStyle = shade(skin, -0.12); ctx.fillRect(-10, -170, 20, 22);
      ctx.save(); ctx.translate(0, -198); headBase(ctx, 35, skin);
      // a long braid over one shoulder
      ctx.fillStyle = hair; for (let i = 0; i < 4; i++) { ell(ctx, 30 + i * 2, 18 + i * 14, 7, 8); ctx.fill(); }
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-37, 0); ctx.quadraticCurveTo(-38, -36, 0, -38); ctx.quadraticCurveTo(38, -36, 37, 0); ctx.quadraticCurveTo(10, -22, -37, 0); ctx.closePath(); }, hair, null, 2);
      face(ctx, 35, expr, blink, { skin, eyeY: 0.06, cheeks: true });
      // wide straw hat with a red band
      paper(ctx, () => { ell(ctx, 0, -30, 66, 13); }, '#e6c27a', 'rgba(255,255,255,0.25)', 3);
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-32, -32); ctx.quadraticCurveTo(-32, -66, 0, -66); ctx.quadraticCurveTo(32, -66, 32, -32); ctx.closePath(); }, '#efcf8a');
      ctx.fillStyle = '#c9402c'; ctx.fillRect(-32, -42, 64, 8);
      ctx.restore();
    },
    // Kofi: a photographer who flew in for the tea. Bucket hat, round glasses, a camera on his chest.
    kofi(ctx, expr, blink, t) {
      const skin = '#7a4b32';
      torso(ctx, 64, -152, 0, '#4d6b8a', 1.08);
      // utility vest with pockets
      for (const sgn of [-1, 1]) paper(ctx, () => { ctx.beginPath(); ctx.moveTo(sgn * 18, -156); ctx.quadraticCurveTo(sgn * 62, -150, sgn * 64, -120); ctx.lineTo(sgn * 68, 0); ctx.lineTo(sgn * 22, 0); ctx.lineTo(sgn * 14, -120); ctx.closePath(); }, '#b49a6a', null, 2);
      ctx.fillStyle = 'rgba(0,0,0,0.15)'; for (const sgn of [-1, 1]) for (const y of [-96, -52]) { rr(ctx, sgn > 0 ? 26 : -56, y, 30, 22, 4); ctx.fill(); }
      // camera strap and camera
      ctx.strokeStyle = '#2b2233'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-26, -156); ctx.lineTo(-6, -104); ctx.moveTo(26, -156); ctx.lineTo(6, -104); ctx.stroke();
      paper(ctx, () => rr(ctx, -30, -118, 60, 38, 7), '#2f2f3a', null, 2);
      ctx.fillStyle = '#4a4a58'; circ(ctx, 0, -99, 14); ctx.fill(); ctx.fillStyle = '#7fb0d6'; circ(ctx, 0, -99, 8); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; circ(ctx, -3, -102, 2.5); ctx.fill();
      ctx.fillStyle = '#ea4b35'; rr(ctx, 16, -124, 10, 6, 2); ctx.fill();
      ctx.fillStyle = shade(skin, -0.12); ctx.fillRect(-10, -172, 20, 22);
      ctx.save(); ctx.translate(0, -202); headBase(ctx, 37, skin);
      face(ctx, 37, expr, blink, { skin, eyeY: 0.08, ink: '#1b1012', cheek: 'rgba(200,80,70,0.35)' });
      ctx.strokeStyle = '#d9b35a'; ctx.lineWidth = 2.6; circ(ctx, -13, 3, 10); ctx.stroke(); circ(ctx, 13, 3, 10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-3, 2); ctx.lineTo(3, 2); ctx.stroke();
      // bucket hat
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-52, -16); ctx.quadraticCurveTo(0, -30, 52, -16); ctx.lineTo(36, -26); ctx.quadraticCurveTo(34, -60, 0, -60); ctx.quadraticCurveTo(-34, -60, -36, -26); ctx.closePath(); }, '#e2a43a');
      ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-36, -28); ctx.quadraticCurveTo(0, -36, 36, -28); ctx.stroke();
      ctx.restore();
    },
    // Greta: a hiker, twenty kilometres into her day. Visor, a bun, a puffer vest, a walking pole.
    greta(ctx, expr, blink, t) {
      const skin = '#f0c4a4', hair = '#d9b25e';
      // walking pole
      ctx.strokeStyle = '#8a8f9c'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(78, -150); ctx.lineTo(90, 0); ctx.stroke();
      ctx.fillStyle = '#2b2233'; rr(ctx, 72, -172, 12, 26, 4); ctx.fill();
      torso(ctx, 62, -150, 0, '#c9402c', 1.04);
      // puffer vest bands
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-50, -150); ctx.lineTo(50, -150); ctx.lineTo(60, 0); ctx.lineTo(-60, 0); ctx.closePath(); }, '#3f8f5a', null, 2);
      ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2; for (const y of [-118, -86, -54, -22]) { ctx.beginPath(); ctx.moveTo(-56, y); ctx.quadraticCurveTo(0, y + 6, 56, y); ctx.stroke(); }
      ctx.strokeStyle = '#e8eef2'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(0, 0); ctx.stroke();
      paper(ctx, () => { ell(ctx, 74, -130, 13, 10); }, skin, null, 2);
      ctx.fillStyle = shade(skin, -0.12); ctx.fillRect(-10, -170, 20, 22);
      ctx.save(); ctx.translate(0, -198); headBase(ctx, 36, skin);
      paper(ctx, () => { circ(ctx, 0, -40, 15); }, hair, 'rgba(255,255,255,0.15)', 2);
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-38, 2); ctx.quadraticCurveTo(-40, -38, 0, -38); ctx.quadraticCurveTo(40, -38, 38, 2); ctx.quadraticCurveTo(20, -24, -38, 2); ctx.closePath(); }, hair, null, 2);
      face(ctx, 36, expr, blink, { skin, eyeY: 0.08, cheeks: true, cheek: 'rgba(232,90,90,0.45)' });
      // the visor
      ctx.fillStyle = '#2b2233'; rr(ctx, -38, -24, 76, 9, 4); ctx.fill();
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-34, -18); ctx.quadraticCurveTo(0, -2, 40, -16); ctx.quadraticCurveTo(14, -12, -34, -18); ctx.closePath(); }, '#2b9ac8', null, 2);
      ctx.restore();
    },
    // You: the stall keeper, out front for once. Red bandana, the stall's apron, sleeves rolled up.
    you(ctx, expr, blink, t) {
      const skin = '#d39a74', hair = '#2b1d1a';
      torso(ctx, 58, -152, 0, '#5a2f63', 1.06);
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-36, -136); ctx.lineTo(36, -136); ctx.lineTo(44, 0); ctx.lineTo(-44, 0); ctx.closePath(); }, '#f1e2c4', null, 2);
      ctx.strokeStyle = '#f1e2c4'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-30, -136); ctx.lineTo(-14, -166); ctx.moveTo(30, -136); ctx.lineTo(14, -166); ctx.stroke();
      // a lantern stitched on the apron
      ctx.fillStyle = '#e8902e'; ell(ctx, 0, -78, 12, 11); ctx.fill(); ctx.fillStyle = '#2b2233'; ctx.fillRect(-6, -92, 12, 4); ctx.fillRect(-6, -68, 12, 4);
      ctx.fillStyle = shade(skin, -0.12); ctx.fillRect(-10, -172, 20, 22);
      ctx.save(); ctx.translate(0, -200); headBase(ctx, 36, skin);
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-38, 0); ctx.quadraticCurveTo(-40, -38, 0, -40); ctx.quadraticCurveTo(40, -38, 38, 0); ctx.quadraticCurveTo(24, -26, 0, -26); ctx.quadraticCurveTo(-24, -26, -38, 0); ctx.closePath(); }, hair, null, 2);
      face(ctx, 36, expr, blink, { skin, eyeY: 0.06 });
      // bandana, knot at the side
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-38, -16); ctx.quadraticCurveTo(0, -40, 38, -16); ctx.lineTo(36, -26); ctx.quadraticCurveTo(0, -50, -36, -26); ctx.closePath(); }, '#ea4b35', null, 2);
      ctx.fillStyle = '#ea4b35'; ctx.beginPath(); ctx.moveTo(36, -22); ctx.lineTo(54, -30); ctx.lineTo(50, -14); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff3dc'; for (const [x, y] of [[-20, -30], [0, -36], [20, -30]]) { circ(ctx, x, y, 2); ctx.fill(); }
      ctx.restore();
    },
  };
  /** Head centre of each character in local units (feet at 0), for bubbles and portraits. */
  const HEAD = { mina: [0, -200, 38], bao: [0, -198, 40], dot: [0, -158, 36], twins: [0, -196, 31], jun: [0, -212, 37],
    hector: [0, -204, 39], priya: [0, -206, 35], celeste: [0, -200, 34], tomo: [0, -190, 36], pip: [0, -150, 31],
    ines: [0, -198, 35], kofi: [0, -202, 37], greta: [0, -198, 36], you: [0, -200, 36] };

  function char(ctx, key, x, feetY, sc, expr, t, opt = {}) {
    const blink = opt.blink != null ? opt.blink : ((t + (opt.phase || 0)) % 3.7) < 0.12;
    const bob = opt.still ? 0 : Math.sin((t + (opt.phase || 0)) * 2.2) * 1.6;
    ctx.save(); ctx.translate(x, feetY + bob); ctx.scale(sc, sc);
    if (opt.tilt) ctx.rotate(opt.tilt);
    CHAR[key](ctx, expr, blink, t);
    ctx.restore();
  }

  // ---- Food -------------------------------------------------------------------------------
  /**
   * What the shop has changed about the food and the stall. Looks only: nothing here touches utils.
   * tea: classic | taro | matcha | mango · skewer: classic | glazed | chili · popping, cream: toppings.
   */
  const style = { tea: 'classic', skewer: 'classic', popping: false, cream: false, lantern: 'warm', awning: 'plum', cat: false };
  const TEA = { classic: '#d4a274', taro: '#b78fd4', matcha: '#9cc46a', mango: '#f2a540' };
  function skewer(ctx, x, y, sc = 1, ang = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(sc, sc);
    ctx.strokeStyle = '#d2ad74'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 34); ctx.lineTo(0, -38); ctx.stroke();
    const chunk = (cy, fill, w, h) => {
      paper(ctx, () => { rr(ctx, -w / 2, cy - h / 2, w, h, 5); }, fill, 'rgba(255,255,255,0.12)', 2);
    };
    const meat = style.skewer === 'glazed' ? '#b8642a' : style.skewer === 'chili' ? '#9e3422' : '#8c4a2b';
    const veg = style.skewer === 'chili' ? '#d8402a' : '#5d9a3b';
    chunk(-22, meat, 18, 15); chunk(-7, veg, 16, 11); chunk(8, meat, 18, 15);
    ctx.strokeStyle = 'rgba(30,14,8,0.7)'; ctx.lineWidth = 2;
    for (const cy of [-22, 8]) { ctx.beginPath(); ctx.moveTo(-7, cy - 4); ctx.lineTo(5, cy + 5); ctx.moveTo(-2, cy - 6); ctx.lineTo(8, cy + 2); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,220,170,0.35)'; ctx.fillRect(-7, -28, 4, 4); ctx.fillRect(-7, 2, 4, 4);
    if (style.skewer === 'glazed') { // a shine and sesame seeds
      ctx.fillStyle = 'rgba(255,230,150,0.55)'; for (const cy of [-26, 4]) { rr(ctx, -8, cy, 14, 3, 1.5); ctx.fill(); }
      ctx.fillStyle = '#fbf3dc'; for (const [sx, sy] of [[-4, -19], [4, -24], [-3, 11], [5, 6]]) { ell(ctx, sx, sy, 1.6, 1); ctx.fill(); }
    }
    if (style.skewer === 'chili') { ctx.fillStyle = '#ff7b3d'; for (const [sx, sy] of [[-5, -18], [3, -25], [5, -20], [-4, 10], [4, 5], [0, 12]]) { ctx.fillRect(sx, sy, 2.4, 2.4); } }
    ctx.restore();
  }
  function boba(ctx, x, y, sc = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    // straw
    ctx.fillStyle = '#8c4a78'; ctx.save(); ctx.rotate(0.18); ctx.fillRect(1, -52, 7, 30); ctx.restore();
    // cup
    paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-17, -22); ctx.lineTo(17, -22); ctx.lineTo(13, 26); ctx.quadraticCurveTo(0, 30, -13, 26); ctx.closePath(); }, TEA[style.tea] || TEA.classic, 'rgba(255,255,255,0.35)', 2);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(-17, -22); ctx.lineTo(17, -22); ctx.lineTo(16, -12); ctx.lineTo(-16, -12); ctx.fill();
    // pearls
    const pop = ['#ea4b35', '#f5b942', '#3fd6c2', '#8c4a78', '#5d9a3b', '#ea4b35', '#f5b942'];
    [[-8, 20], [0, 22], [8, 20], [-4, 14], [5, 14], [-10, 12], [10, 12]].forEach(([px, py], i) => { ctx.fillStyle = style.popping ? pop[i] : '#2b1a16'; circ(ctx, px, py, 3.4); ctx.fill(); });
    // sleeve
    ctx.fillStyle = '#7a4a2c'; ctx.beginPath(); ctx.moveTo(-16, -6); ctx.lineTo(16, -6); ctx.lineTo(15, 4); ctx.lineTo(-15, 4); ctx.fill();
    // lid
    ctx.fillStyle = 'rgba(255,248,235,0.75)'; ell(ctx, 0, -23, 19, 5); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -24, 16, 9, 0, Math.PI, Math.PI * 2); ctx.fill();
    if (style.cream) { // a swirl of whipped cream on the lid
      ctx.fillStyle = '#fffaf0'; ell(ctx, 0, -30, 15, 8); ctx.fill(); ell(ctx, -2, -37, 10, 6); ctx.fill(); ell(ctx, 1, -43, 6, 4); ctx.fill();
      ctx.strokeStyle = 'rgba(180,150,120,0.45)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-12, -30); ctx.quadraticCurveTo(0, -26, 12, -31); ctx.stroke();
    }
    ctx.restore();
  }
  /** Dumplings: three pleated dumplings in a little bamboo steamer. */
  function dumplings(ctx, x, y, sc = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-26, -2); ctx.lineTo(26, -2); ctx.lineTo(22, 20); ctx.quadraticCurveTo(0, 26, -22, 20); ctx.closePath(); }, '#c99a5b', 'rgba(255,240,200,0.35)', 2);
    ctx.strokeStyle = 'rgba(90,55,20,0.45)'; ctx.lineWidth = 1.5; for (const yy of [6, 13]) { ctx.beginPath(); ctx.moveTo(-24, yy); ctx.lineTo(24, yy); ctx.stroke(); }
    for (const [dx, dy] of [[-13, -6], [13, -6], [0, -12]]) {
      paper(ctx, () => { ctx.beginPath(); ctx.moveTo(dx - 13, dy + 6); ctx.quadraticCurveTo(dx - 12, dy - 12, dx, dy - 14); ctx.quadraticCurveTo(dx + 12, dy - 12, dx + 13, dy + 6); ctx.quadraticCurveTo(dx, dy + 10, dx - 13, dy + 6); ctx.closePath(); }, '#f6ecd8', 'rgba(255,255,255,0.5)', 1.5);
      ctx.strokeStyle = 'rgba(150,120,80,0.6)'; ctx.lineWidth = 1.2;
      for (const k of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(dx + k * 0.6, dy - 13); ctx.lineTo(dx + k, dy - 6); ctx.stroke(); }
    }
    ctx.restore();
  }
  /** Mango ice: a glass bowl of shaved ice with mango cubes and a drizzle. */
  function mangoIce(ctx, x, y, sc = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-22, -6); ctx.quadraticCurveTo(-20, -40, 0, -40); ctx.quadraticCurveTo(20, -40, 22, -6); ctx.closePath(); }, '#f4f6fb', 'rgba(255,255,255,0.6)', 2);
    ctx.fillStyle = 'rgba(233,120,60,0.55)'; ctx.beginPath(); ctx.moveTo(-14, -30); ctx.quadraticCurveTo(0, -20, 12, -34); ctx.quadraticCurveTo(4, -16, -14, -30); ctx.fill();
    for (const [cx, cy] of [[-9, -38], [5, -42], [12, -30], [-2, -28]]) { paper(ctx, () => rr(ctx, cx - 5, cy - 5, 10, 10, 2), '#f6a823', null, 1.5); }
    paper(ctx, () => { ctx.beginPath(); ctx.moveTo(-24, -6); ctx.lineTo(24, -6); ctx.quadraticCurveTo(20, 16, 0, 18); ctx.quadraticCurveTo(-20, 16, -24, -6); ctx.closePath(); }, 'rgba(170,210,235,0.85)', 'rgba(255,255,255,0.6)', 2);
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-16, -2, 4, 12);
    ctx.fillStyle = '#7fa8c6'; rr(ctx, -8, 17, 16, 6, 2); ctx.fill();
    ctx.restore();
  }
  /** Any food by its key: S skewer, B bubble tea, D dumplings, M mango ice. */
  function food(ctx, f, x, y, sc = 1, ang = 0) {
    if (f === 'S') skewer(ctx, x, y, sc, ang); else if (f === 'B') boba(ctx, x, y, sc);
    else if (f === 'D') dumplings(ctx, x, y + 4 * sc, sc); else mangoIce(ctx, x, y + 10 * sc, sc);
  }
  /** A pointing hand (index finger up-left), tip at (x, y). press 0..1 squashes it as it taps. */
  function hand(ctx, x, y, sc = 1, press = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc * (1 - 0.12 * press)); ctx.rotate(-0.45);
    const skin = '#fbe1c6', line = '#2a1d2e';
    ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = line;
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(-6, 0); ctx.quadraticCurveTo(-6, -6, 0, -6); ctx.quadraticCurveTo(6, -6, 6, 0); // fingertip
      ctx.lineTo(6, 26); ctx.quadraticCurveTo(12, 20, 18, 26); ctx.quadraticCurveTo(24, 22, 29, 29);
      ctx.quadraticCurveTo(36, 28, 38, 36); ctx.lineTo(38, 52); ctx.quadraticCurveTo(36, 68, 20, 70);
      ctx.lineTo(0, 70); ctx.quadraticCurveTo(-14, 66, -18, 50); ctx.lineTo(-22, 36); ctx.quadraticCurveTo(-24, 28, -16, 30);
      ctx.lineTo(-6, 38); ctx.closePath();
    };
    ctx.save(); ctx.translate(3, 4); path(); ctx.fillStyle = 'rgba(8,6,24,0.35)'; ctx.fill(); ctx.restore();
    path(); ctx.fillStyle = skin; ctx.fill(); ctx.stroke();
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(18, 27); ctx.lineTo(18, 40); ctx.moveTo(29, 30); ctx.lineTo(29, 42); ctx.stroke();
    ctx.fillStyle = '#ea4b35'; rr(ctx, -16, 60, 52, 14, 5); ctx.fill(); // a red cuff
    ctx.restore();
  }
  /** A small clock face, for the night-3 rush setting. */
  function clockIcon(ctx, x, y, s, off) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = PAL.warm; ctx.lineWidth = 2.2; circ(ctx, 0, 0, 11); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -7); ctx.moveTo(0, 0); ctx.lineTo(5, 3); ctx.stroke();
    if (off) { ctx.strokeStyle = PAL.chili; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-12, 12); ctx.lineTo(12, -12); ctx.stroke(); }
    ctx.restore();
  }
  function coin(ctx, x, y, r = 9) {
    ctx.fillStyle = PAL.amberDeep; ell(ctx, x, y + r * 0.22, r, r * 0.55); ctx.fill();
    ctx.fillStyle = PAL.amber; ell(ctx, x, y, r, r * 0.55); ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,200,0.7)'; ctx.lineWidth = 1.2; ell(ctx, x, y, r * 0.62, r * 0.32); ctx.stroke();
  }
  function starPath(ctx, x, y, r, rot = 0) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = rot - Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.46 : r;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath();
  }
  function star(ctx, x, y, r, fill = PAL.chili, rot = 0, empty = false) {
    ctx.lineJoin = 'round';
    if (empty) { starPath(ctx, x, y, r, rot); ctx.strokeStyle = 'rgba(255,243,220,0.35)'; ctx.lineWidth = 2; ctx.stroke(); return; }
    starPath(ctx, x + 1, y + 2, r, rot); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fill();
    starPath(ctx, x, y, r, rot); ctx.fillStyle = fill; ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,220,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();
  }

  // ---- Lanterns and the stall ------------------------------------------------------------
  function lantern(ctx, x, y, sc, glow, sway, hue = '#e8842e') {
    if (style.lantern === 'teal') hue = hue === '#d9662f' ? '#2a8f9e' : '#2fb8a6';
    ctx.save(); ctx.translate(x, y); ctx.rotate(sway); ctx.scale(sc, sc);
    const g = ctx.createRadialGradient(0, 22, 4, 0, 22, 80 + 50 * glow);
    g.addColorStop(0, `rgba(255,190,90,${0.35 + 0.35 * glow})`); g.addColorStop(1, 'rgba(255,160,60,0)');
    ctx.fillStyle = g; circ(ctx, 0, 22, 80 + 50 * glow); ctx.fill();
    ctx.strokeStyle = '#2b2233'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, 2); ctx.stroke();
    ctx.fillStyle = '#2b2233'; rr(ctx, -9, 0, 18, 6, 2); ctx.fill(); rr(ctx, -9, 40, 18, 6, 2); ctx.fill();
    const body = ctx.createRadialGradient(-4, 18, 2, 0, 22, 26);
    body.addColorStop(0, shade('#ffd38a', Math.min(0.6, glow * 0.4))); body.addColorStop(0.6, hue); body.addColorStop(1, shade(hue, -0.35));
    ctx.fillStyle = body; ell(ctx, 0, 23, 21, 19); ctx.fill();
    ctx.strokeStyle = 'rgba(80,30,10,0.35)'; ctx.lineWidth = 1.4;
    for (const k of [-0.55, 0, 0.55]) { ctx.beginPath(); ctx.ellipse(0, 23, 21 * Math.abs(k) + 0.1, 19, 0, -Math.PI / 2, Math.PI / 2, k < 0); ctx.stroke(); }
    ctx.strokeStyle = '#c9402c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 46); ctx.lineTo(0, 60); ctx.stroke();
    ctx.restore();
  }

  function grill(ctx, x, y, w, h, t, heat) {
    // steam
    for (let i = 0; i < 5; i++) {
      const p = ((t * 0.3 + i / 5) % 1), sx = x + w * (0.2 + 0.15 * i) + Math.sin(t * 1.3 + i) * 10, sy = y + h * 0.3 - p * h * 0.6, r = 12 + 22 * p;
      const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
      sg.addColorStop(0, `rgba(235,235,250,${0.13 * Math.sin(Math.PI * p)})`); sg.addColorStop(1, 'rgba(235,235,250,0)');
      ctx.fillStyle = sg; circ(ctx, sx, sy, r); ctx.fill();
    }
    // body
    paper(ctx, () => rr(ctx, x, y + h * 0.3, w, h * 0.7, 12), '#2c2833');
    ctx.fillStyle = '#1f1c26'; rr(ctx, x + 10, y + h * 0.3 + 12, w - 20, h * 0.18, 6); ctx.fill();
    const coal = ctx.createLinearGradient(0, y + h * 0.3, 0, y + h * 0.5);
    coal.addColorStop(0, `rgba(255,${120 + 40 * heat},40,0.95)`); coal.addColorStop(1, 'rgba(160,40,20,0.9)');
    ctx.fillStyle = coal; rr(ctx, x + 14, y + h * 0.3 + 15, w - 28, h * 0.12, 4); ctx.fill();
    ctx.strokeStyle = '#4a4553'; ctx.lineWidth = 2;
    for (let gx = x + 20; gx < x + w - 16; gx += 14) { ctx.beginPath(); ctx.moveTo(gx, y + h * 0.3 + 13); ctx.lineTo(gx, y + h * 0.3 + 13 + h * 0.15); ctx.stroke(); }
    // skewers resting on the grate
    const n = Math.max(3, Math.floor((w - 40) / 34));
    for (let i = 0; i < n; i++) skewer(ctx, x + 30 + i * ((w - 60) / (n - 1)), y + h * 0.3 + 4 + h * 0.08, 0.62, 0.35 + (i % 2) * 0.1);
    // front plate
    ctx.fillStyle = '#3a3542'; rr(ctx, x + 6, y + h * 0.58, w - 12, h * 0.36, 8); ctx.fill();
  }
  function bobaBar(ctx, x, y, w, h, t) {
    paper(ctx, () => rr(ctx, x, y + h * 0.3, w, h * 0.7, 12), '#3b2a44');
    // jars of tea
    const jars = [['#c99a6b', 0.18], ['#a98bd0', 0.42]];
    for (const [c, fx] of jars) {
      const jx = x + w * fx, jw = w * 0.17, jy = y + h * 0.02, jh = h * 0.34;
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; rr(ctx, jx - jw / 2, jy, jw, jh + 6, 8); ctx.fill();
      ctx.fillStyle = c; rr(ctx, jx - jw / 2 + 4, jy + jh * 0.28, jw - 8, jh * 0.72, 6); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(jx - jw / 2 + 7, jy + 6, 4, jh - 10);
      ctx.fillStyle = '#2b2233'; rr(ctx, jx - jw / 2 - 2, jy - 6, jw + 4, 9, 3); ctx.fill();
    }
    // cups stacked
    for (let i = 0; i < 4; i++) boba(ctx, x + w * 0.68 + (i % 2) * 22, y + h * 0.18 + Math.floor(i / 2) * -0 + (i > 1 ? 0 : 0), 0.62);
    boba(ctx, x + w * 0.86, y + h * 0.2, 0.62);
    ctx.fillStyle = '#4a3656'; rr(ctx, x + 6, y + h * 0.58, w - 12, h * 0.36, 8); ctx.fill();
  }

  /** The stall cat: sits on the counter, tail sways, blinks slowly. Feet at (x, y). */
  function cat(ctx, x, y, sc, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    const fur = '#e9a84f', dark = '#b8742a';
    ctx.strokeStyle = fur; ctx.lineWidth = 9; ctx.lineCap = 'round';
    const sw = Math.sin(t * 1.6) * 10;
    ctx.beginPath(); ctx.moveTo(22, -6); ctx.quadraticCurveTo(48, -4, 44 + sw * 0.3, -34 + sw * 0.2); ctx.stroke();
    paper(ctx, () => { ell(ctx, 0, -22, 30, 24); }, fur, 'rgba(255,255,255,0.15)', 2);
    ctx.fillStyle = dark; for (const xx of [-14, -2, 10]) { ctx.fillRect(xx, -40, 5, 12); }
    paper(ctx, () => { ell(ctx, -4, -56, 22, 19); }, fur, 'rgba(255,255,255,0.15)', 2);
    ctx.fillStyle = fur; for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-4 + sgn * 18, -64); ctx.lineTo(-4 + sgn * 16, -84); ctx.lineTo(-4 + sgn * 4, -72); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = '#e88a8a'; for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-4 + sgn * 14, -68); ctx.lineTo(-4 + sgn * 14, -78); ctx.lineTo(-4 + sgn * 7, -71); ctx.closePath(); ctx.fill(); }
    const shut = (t % 4.3) < 0.25;
    ctx.strokeStyle = '#2b1c22'; ctx.fillStyle = '#2b1c22'; ctx.lineWidth = 2;
    for (const sgn of [-1, 1]) { if (shut) { ctx.beginPath(); ctx.moveTo(-4 + sgn * 8 - 4, -57); ctx.lineTo(-4 + sgn * 8 + 4, -57); ctx.stroke(); } else { ell(ctx, -4 + sgn * 8, -57, 2.6, 4); ctx.fill(); } }
    ctx.fillStyle = '#e88a8a'; ctx.beginPath(); ctx.moveTo(-7, -50); ctx.lineTo(-1, -50); ctx.lineTo(-4, -47); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // ---- Icons ------------------------------------------------------------------------------
  function notebookIcon(ctx, x, y, s, glow) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (glow) { ctx.fillStyle = `rgba(63,214,194,${0.25 * glow})`; circ(ctx, 0, 0, 22); ctx.fill(); }
    paper(ctx, () => rr(ctx, -12, -15, 24, 30, 3), '#e9dcc2', null, 2);
    ctx.fillStyle = '#8c4a78'; ctx.fillRect(-12, -15, 5, 30);
    ctx.strokeStyle = 'rgba(42,29,46,0.45)'; ctx.lineWidth = 1.5;
    for (const ly of [-7, -1, 5]) { ctx.beginPath(); ctx.moveTo(-3, ly); ctx.lineTo(8, ly); ctx.stroke(); }
    ctx.restore();
  }
  function speakerIcon(ctx, x, y, s, muted) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = PAL.warm; ctx.beginPath(); ctx.moveTo(-12, -5); ctx.lineTo(-6, -5); ctx.lineTo(2, -12); ctx.lineTo(2, 12); ctx.lineTo(-6, 5); ctx.lineTo(-12, 5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = PAL.warm; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    if (muted) { ctx.beginPath(); ctx.moveTo(7, -6); ctx.lineTo(15, 6); ctx.moveTo(15, -6); ctx.lineTo(7, 6); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(4, 0, 7, -0.8, 0.8); ctx.stroke(); ctx.beginPath(); ctx.arc(4, 0, 12, -0.8, 0.8); ctx.stroke(); }
    ctx.restore();
  }
  function jarIcon(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; rr(ctx, -11, -12, 22, 26, 6); ctx.fill();
    coin(ctx, -3, 8, 6); coin(ctx, 4, 4, 6); coin(ctx, -1, -1, 6);
    ctx.fillStyle = '#2b2233'; rr(ctx, -12, -16, 24, 6, 2); ctx.fill();
    ctx.restore();
  }

  /** A small food station for the four-food night: a counter box with the food stacked on it. */
  function station(ctx, f, x, y, w, h, t) {
    const body = { S: '#2c2833', B: '#3b2a44', D: '#3a2c22', M: '#24384a' }[f];
    paper(ctx, () => rr(ctx, x, y + h * 0.28, w, h * 0.72, 10), body);
    if (f === 'S') { ctx.fillStyle = `rgba(255,${130 + 30 * Math.sin(t * 3)},40,0.9)`; rr(ctx, x + 8, y + h * 0.28 + 6, w - 16, 7, 3); ctx.fill(); }
    if (f === 'D') for (let i = 0; i < 3; i++) { const p = (t * 0.35 + i / 3) % 1; ctx.fillStyle = `rgba(235,235,250,${0.18 * Math.sin(Math.PI * p)})`; circ(ctx, x + w * (0.3 + 0.2 * i), y + h * 0.2 - p * 24, 8 + 10 * p); ctx.fill(); }
    const k = Math.min(3, Math.max(2, Math.floor(w / 46)));
    for (let i = 0; i < k; i++) food(ctx, f, x + w * (i + 0.5) / k, y + h * 0.3, f === 'S' ? 0.5 : 0.56, f === 'S' ? 0.3 : 0);
  }

  root.Art = { PAL, style, TEA, cat, rr, paper, ell, circ, shade, face, char, HEAD, skewer, boba, dumplings, mangoIce, food, hand, clockIcon, station, coin, star, starPath, lantern, grill, bobaBar, notebookIcon, speakerIcon, jarIcon };
})(window);
