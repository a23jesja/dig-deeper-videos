// Operation Mincemeat 1943 (Emu look): the film's own things, drawn in picture px over the plates: the briefcase and its chain, the fishing
// boat, the map's coasts and tokens, the file, the hanging lamp, the cap on the step, the rain, the uniform on its hanger, the ID card, the
// stamp, the letters, the photo, the ticket stubs, the letter and its pencil marks, the submarine and its canister, the telegrams and the
// tape, the ships and the train, the flag, the typed card and the flowers. No body is drawn anywhere. Nothing German carries a flag or a mark.
import { Pen } from "../emu/toon";
export type P2 = [number, number];
type G = CanvasRenderingContext2D;
export const INK = "#1b1420";
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (u: number) => { const x = clamp(u); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lerp2 = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const rnd = (i: number, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export const poly = (g: G, pts: P2[], fill: string | null, w = 0, stroke = INK) => { g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (w) { g.lineWidth = w; g.strokeStyle = stroke; g.lineJoin = "round"; g.stroke(); } };
export const line = (g: G, pts: P2[], w: number, col = INK, cap: CanvasLineCap = "round") => { g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.lineWidth = w; g.strokeStyle = col; g.lineCap = cap; g.lineJoin = "round"; g.stroke(); };
export const ell = (g: G, c: P2, rx: number, ry: number, fill: string | null, w = 0, rot = 0, stroke = INK) => { g.beginPath(); g.ellipse(c[0], c[1], Math.abs(rx), Math.abs(ry), rot, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (w) { g.lineWidth = w; g.strokeStyle = stroke; g.stroke(); } };
export const rrect = (g: G, x: number, y: number, w: number, h: number, r: number, fill: string | null, lw = 0, stroke = INK) => { g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = stroke; g.lineJoin = "round"; g.stroke(); } };
export const glow = (g: G, c: P2, rx: number, ry: number, k: number, col = "255,226,170") => { if (k <= 0) return; g.save(); g.globalCompositeOperation = "lighter"; g.translate(c[0], c[1]); g.scale(1, ry / rx); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(${col},${Math.min(1, 0.5 * k)})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore(); };
export const shade = (g: G, c: P2, rx: number, ry: number, k: number) => { if (k <= 0) return; g.save(); g.translate(c[0], c[1]); g.scale(1, ry / rx); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(8,6,14,${k})`); gr.addColorStop(0.6, `rgba(8,6,14,${k * 0.55})`); gr.addColorStop(1, "rgba(8,6,14,0)"); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore(); };
/** words set in a block of type: centred at c, the cap height h px, turned by ang */
export const typed = (g: G, s: string, c: P2, h: number, col = "#2a2622", ang = 0, font = "'Courier New', Courier, monospace", weight = 700, align: CanvasTextAlign = "center") => { g.save(); g.translate(c[0], c[1]); g.rotate(ang); g.fillStyle = col; g.font = `${weight} ${Math.round(h * 1.38)}px ${font}`; g.textAlign = align; g.textBaseline = "middle"; g.fillText(s, 0, 0); g.restore(); };
/** lines of typing too small to read: grey bars of uneven length (never letters, so nothing invented can be read) */
export const squiggles = (g: G, x: number, y: number, w: number, n: number, gap: number, h: number, seed = 1, col = "rgba(60,56,66,0.55)") => { g.fillStyle = col; for (let i = 0; i < n; i++) { let cx = x; const end = x + w * (0.72 + 0.28 * rnd(i, seed)); let k = 0; while (cx < end) { const ww = h * (1.4 + 4 * rnd(i * 13 + k, seed)); g.fillRect(cx, y + i * gap, Math.min(ww, end - cx), h); cx += ww + h * 0.9; k++; } } };

// ---- the briefcase and its chain ----
/** the black attaché case standing on c (the middle of its bottom edge), s px per metre, turned by ang; lid 0 shut .. 1 open (seen from its
 *  front: the lid's inside rises behind it); a corner of paper marked SECRET shows at its top when peek > 0 */
export const briefcase = (g: G, c: P2, s: number, o: { ang?: number; peek?: number; wet?: number } = {}) => { const w = 0.46 * s, h = 0.33 * s, lw = Math.max(3, s * 0.014);
  g.save(); g.translate(c[0], c[1]); g.rotate(o.ang ?? 0);
  if ((o.peek ?? 0) > 0) { g.save(); g.translate(w * 0.3, -h * 0.98); g.rotate(0.16); poly(g, [[-w * 0.26, 0], [w * 0.26, 0], [w * 0.26, -h * 0.46 * o.peek!], [-w * 0.26, -h * 0.42 * o.peek!]], "#f0e8d2", lw * 0.8); if (o.peek! > 0.6) typed(g, "SECRET", [0, -h * 0.24 * o.peek!], h * 0.082, "#b8281e", 0, "Arial, sans-serif", 900); g.restore(); }      // (the paper's corner caught in the lid)
  line(g, [[-w * 0.13, -h], [-w * 0.13, -h * 1.13], [w * 0.13, -h * 1.13], [w * 0.13, -h]], lw * 3.2, INK); line(g, [[-w * 0.13, -h], [-w * 0.13, -h * 1.13], [w * 0.13, -h * 1.13], [w * 0.13, -h]], lw * 1.6, "#4a342a");      // (the handle)
  rrect(g, -w / 2, -h, w, h, h * 0.09, "#2c2622", lw); rrect(g, -w / 2 + lw, -h + lw, w - 2 * lw, h * 0.2, h * 0.06, "#3e3630", 0);      // (the case: black leather, a paler lid edge)
  line(g, [[-w / 2 + lw, -h * 0.74], [w / 2 - lw, -h * 0.74]], lw * 0.7, "#14100e");      // (where the lid meets the body)
  g.setLineDash([lw * 1.6, lw * 1.4]); line(g, [[-w / 2 + lw * 3, -h * 0.1], [w / 2 - lw * 3, -h * 0.1]], lw * 0.5, "#6a5a4a", "butt"); g.setLineDash([]);      // (its stitching)
  for (const sx of [-1, 1]) { poly(g, [[sx * w / 2, -h * 0.2], [sx * (w / 2 - h * 0.2), 0], [sx * w / 2, 0]], "#c8a24a", lw * 0.7); poly(g, [[sx * w / 2, -h * 0.8], [sx * (w / 2 - h * 0.2), -h], [sx * w / 2, -h]], "#c8a24a", lw * 0.7);      // (brass corners)
    rrect(g, sx * w * 0.27 - w * 0.045, -h * 0.82, w * 0.09, h * 0.16, 2, "#d8b45a", lw * 0.7); }      // (two brass locks)
  if (o.wet) { g.globalAlpha = 0.35 * o.wet; line(g, [[-w * 0.36, -h * 0.9], [-w * 0.3, -h * 0.3]], lw, "#dfe8f4"); line(g, [[w * 0.2, -h * 0.66], [w * 0.24, -h * 0.2]], lw * 0.8, "#dfe8f4"); g.globalAlpha = 1; }      // (wet: two pale runs of water down its front)
  g.restore(); };
/** where the chain is made fast: the handle's near end, for a case drawn by briefcase(g, c, s, { ang }) */
export const caseRing = (c: P2, s: number, ang = 0): P2 => { const x = -0.13 * 0.46 * s, y = -1.06 * 0.33 * s; return [c[0] + x * Math.cos(ang) - y * Math.sin(ang), c[1] + x * Math.sin(ang) + y * Math.cos(ang)]; };
/** a steel chain from a to b hanging with the given sag (px): flat links seen face on and edge on in turn */
export const chain = (g: G, a: P2, b: P2, sag: number, link: number) => { const m: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag], at = (u: number): P2 => { const v = 1 - u; return [v * v * a[0] + 2 * v * u * (2 * m[0] - (a[0] + b[0]) / 2) + u * u * b[0], v * v * a[1] + 2 * v * u * (2 * m[1] - (a[1] + b[1]) / 2) + u * u * b[1]]; };
  let L = 0, prev = a; for (let i = 1; i <= 24; i++) { const q = at(i / 24); L += Math.hypot(q[0] - prev[0], q[1] - prev[1]); prev = q; }
  const n = Math.max(3, Math.round(L / (link * 0.78)));
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, q = at(u), q2 = at(Math.min(1, u + 0.02)), ang = Math.atan2(q2[1] - q[1], q2[0] - q[0]); ell(g, q, link * 0.56, i % 2 ? link * 0.14 : link * 0.3, i % 2 ? "#8e949e" : null, Math.max(2, link * 0.17), ang, i % 2 ? INK : "#aab0ba"); if (!(i % 2)) ell(g, q, link * 0.56, link * 0.3, null, Math.max(1, link * 0.06), ang, INK); } };

// ---- the sea ----
/** small wave crests on a plate's water between y0 and y1 (picture px): short pale strokes drifting and winking, larger toward us */
export const crests = (g: G, t: number, y0: number, y1: number, n: number, seed: number, col = "235,240,250", a = 0.4) => { g.save(); g.lineCap = "round";
  for (let i = 0; i < n; i++) { const r1 = rnd(i, seed), r2 = rnd(i, seed + 7), u = r2 * r2, y = y0 + (y1 - y0) * u, sz = 14 + 70 * u, x = ((r1 * 1300 + t * (10 + 30 * u)) % 1300) - 110, k = 0.5 + 0.5 * Math.sin(t * (1.6 + 2 * r1) + i);
    g.strokeStyle = `rgba(${col},${a * k})`; g.lineWidth = 2 + 4 * u; g.beginPath(); g.moveTo(x - sz, y); g.quadraticCurveTo(x, y - 2 - 6 * u, x + sz, y); g.stroke(); } g.restore(); };
/** the water round a floating thing: a ring of foam at its waterline, c its middle, hw its half width */
export const foamRing = (g: G, c: P2, hw: number, t: number, a = 0.85) => { g.save(); g.lineCap = "round"; g.strokeStyle = `rgba(244,248,255,${a})`; g.lineWidth = Math.max(3, hw * 0.045);
  for (let i = 0; i < 7; i++) { const x = c[0] - hw * 1.15 + (i / 6) * hw * 2.3, y = c[1] + hw * 0.035 * Math.sin(t * 4 + i * 1.7); g.beginPath(); g.moveTo(x - hw * 0.14, y); g.quadraticCurveTo(x, y - hw * 0.06, x + hw * 0.14, y); g.stroke(); }
  g.globalAlpha = 0.35; ell(g, [c[0], c[1] + hw * 0.1], hw * 1.25, hw * 0.16, null, Math.max(2, hw * 0.02), 0, "#f4f8ff"); g.restore(); };
/** a splash: droplets thrown up from c and falling back, k 0..1 its life */
export const splash = (g: G, c: P2, r: number, k: number, n = 14, seed = 3) => { if (k <= 0 || k >= 1) return; g.save(); g.fillStyle = `rgba(240,246,255,${0.95 * (1 - k * k)})`;
  for (let i = 0; i < n; i++) { const a = -Math.PI * (0.12 + 0.76 * rnd(i, seed)), v = r * (0.7 + 0.8 * rnd(i, seed + 1)), x = c[0] + Math.cos(a) * v * k * 1.3, y = c[1] + Math.sin(a) * v * k * 2.2 + r * 2.4 * k * k; g.beginPath(); g.arc(x, y, Math.max(1.5, r * (0.07 + 0.08 * rnd(i, seed + 2)) * (1 - 0.5 * k)), 0, 7); g.fill(); }
  g.globalAlpha = 0.8 * (1 - k); ell(g, c, r * (0.5 + 1.3 * k), r * (0.1 + 0.2 * k), null, Math.max(2, r * 0.06), 0, "#f0f6ff"); g.restore(); };
/** the fishing boat seen from ahead, its stem toward us; c the foot of its stem at the water, s px per metre; turn -1..1 swings the bow to the
 *  side (its far flank showing); a short mast, a furled brown sail, a lantern, a net over the rail */
export const boatBow = (g: G, c: P2, s: number, turn: number, t: number) => { const w = 1.5 * s, h = 1.35 * s, lw = Math.max(3, s * 0.03), sx = -turn * w * 0.55, bob = Math.sin(t * 2.2) * s * 0.03;
  g.save(); g.translate(c[0], c[1] + bob); g.rotate(Math.sin(t * 1.7) * 0.02);
  const mx = -turn * w * 0.2; line(g, [[mx, -h * 0.9], [mx, -h * 3.0]], lw * 2.6, INK); line(g, [[mx, -h * 0.9], [mx, -h * 3.0]], lw * 1.3, "#8a6a44");      // (the mast)
  line(g, [[mx - w * 0.85, -h * 2.55], [mx + w * 0.75, -h * 2.25]], lw * 5, INK); line(g, [[mx - w * 0.85, -h * 2.55], [mx + w * 0.75, -h * 2.25]], lw * 3.4, "#a8603a");      // (the furled sail on its yard)
  for (let i = 0; i < 5; i++) { const u = (i + 0.5) / 5, x = lerp(mx - w * 0.85, mx + w * 0.75, u), y = lerp(-h * 2.55, -h * 2.25, u); line(g, [[x - lw, y - lw * 2.4], [x + lw, y + lw * 2.4]], lw * 0.7, "#e8dcc0"); }      // (its ties)
  ell(g, [mx + w * 0.16, -h * 1.9], s * 0.09, s * 0.12, "#ffd98a", lw * 0.7); glow(g, [mx + w * 0.16, -h * 1.9], s * 0.5, s * 0.5, 0.5);      // (the lantern on the mast)
  poly(g, [[sx - w * (1 - 0.35 * Math.max(0, turn)), -h * 0.92], [sx, -h * 1.18], [sx, 0.04 * h], [sx - w * 0.5 * (1 - 0.3 * Math.max(0, turn)), 0]], "#e9e4d6", lw);      // (the left flank)
  poly(g, [[sx + w * (1 - 0.35 * Math.max(0, -turn)), -h * 0.92], [sx, -h * 1.18], [sx, 0.04 * h], [sx + w * 0.5 * (1 - 0.3 * Math.max(0, -turn)), 0]], "#cfc8b8", lw);      // (the right flank, in shade)
  for (const sd of [-1, 1]) { const k = 1 - 0.35 * Math.max(0, sd * -turn) * 1, top: P2 = [sx + sd * w * k, -h * 0.92], bot: P2 = [sx + sd * w * 0.5 * (1 - 0.3 * Math.max(0, -sd * turn)), 0];
    poly(g, [lerp2(top, bot, 0.2), [sx, -h * 0.93], [sx, -h * 0.78], lerp2(top, bot, 0.36)], sd < 0 ? "#2f6f9a" : "#285e84", lw * 0.7);      // (a blue band under the rail)
    poly(g, [lerp2(top, bot, 0.8), [sx, -h * 0.16], [sx, 0.04 * h], bot], sd < 0 ? "#a8382c" : "#8e2e24", lw * 0.7); }      // (red below the waterline's edge)
  line(g, [[sx, -h * 1.22], [sx, 0.04 * h]], lw * 2.2, INK); line(g, [[sx, -h * 1.22], [sx, 0.02 * h]], lw, "#6a4a30");      // (the stem post)
  g.strokeStyle = "rgba(70,60,50,0.8)"; g.lineWidth = lw * 0.6; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(sx - w * 0.9 + i * w * 0.1, -h * 0.94); g.quadraticCurveTo(sx - w * 0.7 + i * w * 0.1, -h * 0.7, sx - w * 0.82 + i * w * 0.1, -h * 0.5); g.stroke(); }      // (a net hung over the rail)
  g.restore(); foamRing(g, [c[0] + sx, c[1] + bob], w * 0.75, t, 0.9); };
/** the fishing boat from its side, bow to the right; c the middle of its waterline, s px per metre */
export const boatSide = (g: G, c: P2, s: number, t: number) => { const L = 6.4 * s, h = 1.25 * s, lw = Math.max(3, s * 0.03), bob = Math.sin(t * 2.2) * s * 0.035;
  g.save(); g.translate(c[0], c[1] + bob); g.rotate(Math.sin(t * 1.6) * 0.015);
  line(g, [[-L * 0.05, -h * 0.9], [-L * 0.05, -h * 3.3]], lw * 2.6, INK); line(g, [[-L * 0.05, -h * 0.9], [-L * 0.05, -h * 3.3]], lw * 1.3, "#8a6a44");
  line(g, [[-L * 0.36, -h * 2.2], [L * 0.24, -h * 3.05]], lw * 5.4, INK); line(g, [[-L * 0.36, -h * 2.2], [L * 0.24, -h * 3.05]], lw * 3.6, "#a8603a");      // (the furled lateen sail on its long yard)
  for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7, x = lerp(-L * 0.36, L * 0.24, u), y = lerp(-h * 2.2, -h * 3.05, u); line(g, [[x - lw, y - lw * 2.6], [x + lw, y + lw * 2.6]], lw * 0.7, "#e8dcc0"); }
  const hull: P2[] = [[-L * 0.5, -h * 0.86], [L * 0.38, -h * 0.9], [L * 0.52, -h * 1.22], [L * 0.44, -h * 0.3], [L * 0.34, 0], [-L * 0.42, 0], [-L * 0.5, -h * 0.4]];
  poly(g, hull, "#e9e4d6", lw); g.save(); g.beginPath(); hull.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.clip(); g.fillStyle = "#2f6f9a"; g.fillRect(-L, -h * 0.74, 2 * L, h * 0.16); g.fillStyle = "#a8382c"; g.fillRect(-L, -h * 0.2, 2 * L, h * 0.3); g.restore(); poly(g, hull, null, lw);
  rrect(g, -L * 0.34, -h * 1.5, L * 0.2, h * 0.64, 4, "#d8c9a0", lw); g.fillStyle = "#2c3a48"; g.fillRect(-L * 0.31, -h * 1.4, L * 0.06, h * 0.26); g.fillRect(-L * 0.23, -h * 1.4, L * 0.06, h * 0.26);      // (a small wheelhouse aft)
  g.strokeStyle = "rgba(70,60,50,0.8)"; g.lineWidth = lw * 0.6; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(L * 0.04 + i * L * 0.035, -h * 0.9); g.quadraticCurveTo(L * 0.07 + i * L * 0.035, -h * 0.62, L * 0.05 + i * L * 0.035, -h * 0.45); g.stroke(); }      // (the net over the rail)
  ell(g, [L * 0.3, -h * 1.2], s * 0.09, s * 0.12, "#ffd98a", lw * 0.7); g.restore();
  g.save(); g.strokeStyle = "rgba(244,248,255,0.85)"; g.lineCap = "round"; g.lineWidth = Math.max(3, s * 0.05); for (let i = 0; i < 6; i++) { const x = c[0] + L * 0.36 - i * L * 0.16 + 6 * Math.sin(t * 5 + i), y = c[1] + bob + s * 0.03 + s * 0.02 * Math.sin(t * 6 + i * 2); g.beginPath(); g.moveTo(x - s * 0.22, y); g.quadraticCurveTo(x, y - s * 0.1, x + s * 0.22, y); g.stroke(); } g.restore(); };

// ---- the map ----
type UV = [number, number];
const AFRICA: UV[] = [[-0.62, -0.95], [-0.62, -0.5], [-0.46, -0.46], [-0.31, -0.5], [-0.17, -0.4], [-0.1, -0.47], [-0.13, -0.6], [-0.02, -0.72], [0.2, -0.8], [0.45, -0.74], [0.62, -0.8], [0.62, -0.95]];
const SICILY: UV[] = [[-0.08, -0.19], [0.05, -0.15], [0.2, -0.13], [0.18, -0.24], [0.14, -0.32], [0.04, -0.27], [-0.07, -0.23]];
const ITALY: UV[] = [[-0.12, 0.95], [-0.1, 0.7], [-0.02, 0.52], [0.08, 0.36], [0.16, 0.2], [0.23, 0.04], [0.23, -0.07], [0.3, -0.03], [0.29, 0.08], [0.4, 0.16], [0.5, 0.14], [0.53, 0.2], [0.4, 0.28], [0.28, 0.34], [0.22, 0.5], [0.14, 0.68], [0.12, 0.95]];
const SARDINIA: UV[] = [[-0.4, 0.36], [-0.31, 0.38], [-0.28, 0.22], [-0.3, 0.08], [-0.38, 0.06], [-0.42, 0.2]];
const CORSICA: UV[] = [[-0.37, 0.62], [-0.31, 0.6], [-0.3, 0.46], [-0.35, 0.42], [-0.39, 0.5]];
const GREECE: UV[] = [[0.62, 0.95], [0.4, 0.95], [0.44, 0.7], [0.5, 0.52], [0.46, 0.4], [0.54, 0.3], [0.5, 0.2], [0.47, 0.1], [0.5, 0.03], [0.55, -0.02], [0.6, 0.03], [0.62, 0.16]];
const CRETE: UV[] = [[0.5, -0.2], [0.62, -0.19], [0.62, -0.25], [0.52, -0.26]];
/** the places the tokens stand on (sheet metres: x east, y north) */
export const MAPAT = { africa: [-0.2, -0.56] as UV, sicily: [0.06, -0.22] as UV, sardinia: [-0.35, 0.22] as UV, greece: [0.52, 0.45] as UV };
/** the Mediterranean drawn on a sheet: to(u, v) gives the picture point of a sheet point (metres: u east, v north), s the picture px per sheet
 *  metre there (for line widths and type). The sea a pale blue wash, the lands sand with a brown coast line, four names */
export const medMap = (g: G, to: (u: number, v: number) => P2, s: number, o: { names?: boolean; rect?: [number, number, number, number]; skip?: string[] } = {}) => { const R = o.rect ?? [-0.62, -0.95, 0.62, 0.95];
  const P = (pts: UV[]) => pts.map(([u, v]) => to(Math.max(R[0], Math.min(R[2], u)), Math.max(R[1], Math.min(R[3], v))));
  g.save(); poly(g, [to(R[0], R[1]), to(R[2], R[1]), to(R[2], R[3]), to(R[0], R[3])], "rgba(122,170,196,0.42)");      // (the sea's wash over the paper)
  for (const land of [AFRICA, ITALY, SICILY, SARDINIA, CORSICA, GREECE, CRETE]) poly(g, P(land), land === SICILY ? "#ecd9a0" : "#e2d2a4", Math.max(2, s * 0.009), "#6a5236");
  g.setLineDash([s * 0.02, s * 0.02]); for (const v of [-0.6, -0.1, 0.4]) line(g, [to(R[0], v), to(R[2], v)], Math.max(1, s * 0.003), "rgba(70,90,110,0.35)", "butt"); for (const u of [-0.3, 0.2]) line(g, [to(u, R[1]), to(u, R[3])], Math.max(1, s * 0.003), "rgba(70,90,110,0.35)", "butt"); g.setLineDash([]);      // (a faint grid)
  if (o.names !== false) { const name = (txt: string, u: number, v: number, hm: number, col = "#4a3a28") => { if (o.skip?.includes(txt)) return; const c0 = to(u, v), ex = to(u + 0.1, v), ey = to(u, v - 0.1), a = Math.atan2(ex[1] - c0[1], ex[0] - c0[0]), k = Math.hypot(ey[0] - c0[0], ey[1] - c0[1]) / 0.1; typed(g, txt, c0, hm * k, col, a, "Georgia, 'Times New Roman', serif", 700); };
    name("SICILY", -0.02, -0.075, 0.044, "#7a2a1e"); name("SARDINIA", -0.36, -0.01, 0.036); name("GREECE", 0.44, 0.6, 0.042); name("AFRICA", 0.2, -0.87, 0.05); name("ITALY", 0.04, 0.78, 0.04); }
  g.restore(); };
/** the Allies' wooden arrow lying on the sheet: its tip at (u, v), pointing along dir (radians, 0 = east, counter-clockwise), len metres */
export const arrowToken = (g: G, to: (u: number, v: number) => P2, tip: UV, dir: number, len: number, s: number) => { const c = Math.cos(dir), sn = Math.sin(dir), at = (a: number, b: number): P2 => to(tip[0] - a * c + b * sn, tip[1] - a * sn - b * c), wd = len * 0.16, hd = len * 0.32;
  const pts: P2[] = [at(0, 0), at(hd, hd * 0.62), at(hd, wd / 2), at(len, wd / 2), at(len, -wd / 2), at(hd, -wd / 2), at(hd, -hd * 0.62)];
  g.save(); g.translate(s * 0.012, s * 0.016); poly(g, pts, "rgba(20,14,10,0.4)"); g.restore(); poly(g, pts, "#c8322a", Math.max(3, s * 0.012)); line(g, [at(hd * 1.02, 0), at(len * 0.94, 0)], Math.max(2, s * 0.018), "#f4ece0", "butt"); };
/** a plain grey wooden block on the sheet at (u, v): no mark on it; tip 0 standing .. 1 knocked over on its side */
export const block = (g: G, to: (u: number, v: number) => P2, at: UV, s: number, tip = 0, rot = 0) => { const c = to(at[0], at[1]), w = 0.075 * s, d = 0.05 * s, h = lerp(0.045, 0.012, tip) * s, lw = Math.max(2, s * 0.006);
  g.save(); g.translate(c[0], c[1]); g.rotate(rot + tip * 0.9); shade(g, [w * 0.12, d * 0.3], w * 0.9, d * 0.8, 0.4);
  poly(g, [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], "#6c7076", lw); poly(g, [[-w / 2, -d / 2 - h], [w / 2, -d / 2 - h], [w / 2, d / 2 - h], [-w / 2, d / 2 - h]], "#9a9ea4", lw);      // (its side and its top: plain grey wood)
  line(g, [[-w / 2, d / 2 - h], [-w / 2, d / 2]], lw); line(g, [[w / 2, d / 2 - h], [w / 2, d / 2]], lw);
  if (tip < 0.5) { const bx = w * 0.3, by = d * 0.3, cy = -h; g.lineWidth = Math.max(1.5, lw * 0.7); g.strokeStyle = "#3a3e44"; g.strokeRect(-bx, cy - by, 2 * bx, 2 * by); g.beginPath(); g.moveTo(-bx, cy - by); g.lineTo(bx, cy + by); g.moveTo(bx, cy - by); g.lineTo(-bx, cy + by); g.stroke(); }      // (the map sign for foot soldiers: a box with a cross; no nation's emblem)
  g.restore(); };

// ---- the office ----
/** a manila file held by its spine at c (the middle of the spine), w its width px; open 0 shut .. 1 its cover swung fully open to the left.
 *  The cover is marked MINCEMEAT; inside there is nothing: one blank sheet */
export const fileFolder = (g: G, c: P2, w: number, open: number, ang = 0) => { const h = w * 1.3, lw = Math.max(3, w * 0.022), k = Math.cos(open * Math.PI);      // (the cover's width as it turns about the spine: w .. 0 .. -w)
  g.save(); g.translate(c[0], c[1]); g.rotate(ang);
  poly(g, [[0, -h / 2], [w, -h / 2], [w, h / 2], [0, h / 2]], "#c9a866", lw); { poly(g, [[w * 0.08, -h * 0.44], [w * 0.92, -h * 0.44], [w * 0.92, h * 0.44], [w * 0.08, h * 0.44]], "#f2ecda", lw * 0.6); g.setLineDash([w * 0.05, w * 0.05]); rrect(g, w * 0.26, -h * 0.26, w * 0.48, h * 0.34, 6, null, lw * 0.6, "rgba(90,84,96,0.6)"); g.setLineDash([]); }      // (the back board; inside it one blank sheet with an empty clip-frame: nothing in the file)
  const cov: P2[] = [[0, -h / 2], [w * k, -h / 2 - w * 0.06 * Math.sin(open * Math.PI)], [w * k, h / 2 - w * 0.06 * Math.sin(open * Math.PI)], [0, h / 2]];
  poly(g, cov, k >= 0 ? "#d8b878" : "#c2a05e", lw);
  if (k > 0.25) { g.save(); g.transform(k, -0.06 * Math.sin(open * Math.PI), 0, 1, 0, 0); g.fillStyle = "#b8281e"; g.fillRect(w * 0.08, -h * 0.4, w * 0.84, h * 0.09); typed(g, "TOP SECRET", [w * 0.5, -h * 0.355], h * 0.045, "#f6ead2", 0, "Arial, sans-serif", 900); typed(g, "MINCEMEAT", [w * 0.5, -h * 0.06], w * 0.105, "#3a2c1e", 0, "'Courier New', Courier, monospace", 700); squiggles(g, w * 0.16, h * 0.14, w * 0.68, 3, h * 0.06, h * 0.018, 4); g.restore(); }
  g.restore(); };
/** the hanging lamp: its cord from the ceiling point top, len px to the shade, swung by ang (radians); s px per metre; returns the bulb's place */
export const hangLamp = (g: G, top: P2, len: number, ang: number, s: number, lit = 1): P2 => { const b: P2 = [top[0] + Math.sin(ang) * len, top[1] + Math.cos(ang) * len], lw = Math.max(3, s * 0.014);
  line(g, [top, b], lw * 1.1, INK); g.save(); g.translate(b[0], b[1]); g.rotate(-ang);
  const r = 0.26 * s, hh = 0.17 * s; poly(g, [[-r * 0.28, 0], [r * 0.28, 0], [r, hh], [-r, hh]], "#2f5a44", lw); ell(g, [0, hh], r, r * 0.16, "#f4ecd0", lw); ell(g, [0, hh + r * 0.04], r * 0.26, r * 0.2, "#fff4c8", lw * 0.6); rrect(g, -r * 0.14, -r * 0.2, r * 0.28, r * 0.22, 3, "#8a7a4a", lw * 0.7); g.restore();
  const bulb: P2 = [b[0] + Math.sin(ang) * hh, b[1] + Math.cos(ang) * hh]; glow(g, bulb, 0.9 * s, 0.9 * s, 0.9 * lit, "255,232,180"); return bulb; };
/** the lamp's light: a soft cone from the bulb down to a pool at foot */
export const lampCone = (g: G, bulb: P2, foot: P2, rw: number, k: number) => { if (k <= 0) return; const gr = g.createLinearGradient(bulb[0], bulb[1], foot[0], foot[1]); gr.addColorStop(0, `rgba(255,232,180,${0.22 * k})`); gr.addColorStop(1, "rgba(255,232,180,0)");
  g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = gr; g.beginPath(); g.moveTo(bulb[0] - rw * 0.12, bulb[1]); g.lineTo(bulb[0] + rw * 0.12, bulb[1]); g.lineTo(foot[0] + rw, foot[1]); g.lineTo(foot[0] - rw, foot[1]); g.closePath(); g.fill(); g.restore(); };

// ---- the street ----
/** a worn flat cap lying on the step, c the middle of its base, w its width px */
export const flatCap = (g: G, c: P2, w: number, wet = 0) => { const lw = Math.max(3, w * 0.03); shade(g, [c[0] + w * 0.04, c[1] + w * 0.02], w * 0.75, w * 0.16, 0.55);
  g.save(); g.translate(c[0], c[1]);
  g.beginPath(); g.moveTo(-w * 0.5, 0); g.quadraticCurveTo(-w * 0.52, -w * 0.3, -w * 0.12, -w * 0.36); g.quadraticCurveTo(w * 0.3, -w * 0.4, w * 0.42, -w * 0.14); g.lineTo(w * 0.42, 0); g.closePath(); g.fillStyle = "#6c665c"; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke();      // (the crown, slumped)
  g.beginPath(); g.moveTo(w * 0.3, -w * 0.12); g.quadraticCurveTo(w * 0.62, -w * 0.12, w * 0.7, -w * 0.02); g.quadraticCurveTo(w * 0.52, w * 0.04, w * 0.3, 0); g.closePath(); g.fillStyle = "#57524a"; g.fill(); g.stroke();      // (the peak)
  g.strokeStyle = "rgba(30,26,30,0.55)"; g.lineWidth = lw * 0.6; for (const [ax, ay] of [[-0.36, -0.06], [-0.08, -0.04], [0.2, -0.05]]) { g.beginPath(); g.moveTo(-w * 0.06, -w * 0.33); g.quadraticCurveTo(ax * w * 0.9, -w * 0.2, ax * w, ay * w); g.stroke(); }      // (its seams from the button)
  ell(g, [-w * 0.06, -w * 0.34], w * 0.035, w * 0.025, "#4a463e", lw * 0.6); poly(g, [[-w * 0.4, -w * 0.12], [-w * 0.28, -w * 0.14], [-w * 0.27, -w * 0.05], [-w * 0.39, -w * 0.04]], "#7c766a", lw * 0.5);      // (the button; a patch)
  if (wet > 0) { g.globalAlpha = 0.5 * wet; line(g, [[-w * 0.3, -w * 0.3], [-w * 0.1, -w * 0.35], [w * 0.14, -w * 0.33]], lw * 0.7, "#dfe6f2"); g.globalAlpha = 1; } g.restore(); };
/** rain: slanted streaks falling through the frame, and rings where drops land on the ground below groundY */
export const rain = (g: G, t: number, groundY: number, n = 90, k = 1) => { g.save(); g.lineCap = "round";
  for (let i = 0; i < n; i++) { const sp = 2100 + 900 * rnd(i, 1), x0 = rnd(i, 2) * 1300 - 60, ph = (t * sp + rnd(i, 3) * 2400) % 2400, y = ph - 300, x = x0 - (ph / 2400) * 170, L = 46 + 50 * rnd(i, 4); g.strokeStyle = `rgba(200,214,240,${(0.2 + 0.3 * rnd(i, 5)) * k})`; g.lineWidth = 2 + 2 * rnd(i, 6); g.beginPath(); g.moveTo(x, y); g.lineTo(x - L * 0.08, y + L); g.stroke(); }
  for (let i = 0; i < 16; i++) { const per = 0.5 + 0.5 * rnd(i, 7), u = ((t + rnd(i, 8) * per) % per) / per, x = 60 + rnd(i + Math.floor((t + rnd(i, 8) * per) / per) * 31, 9) * 960, y = groundY + rnd(i + Math.floor((t + rnd(i, 8) * per) / per) * 17, 10) * (1900 - groundY), r = 8 + 26 * u; g.strokeStyle = `rgba(214,226,246,${0.5 * (1 - u) * k})`; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, r, r * 0.3, 0, 0, 7); g.stroke(); }
  g.restore(); };

// ---- the uniform, the card, the stamp ----
/** a khaki uniform jacket on a wooden hanger, hung from hook (the hanger's hook top), s px per metre, swung by ang about the hook */
export const uniform = (g: G, hook: P2, s: number, ang: number) => { const lw = Math.max(3, s * 0.016), w = 0.62 * s, L = 0.78 * s, K = "#8a8452", KD = "#756f44";
  g.save(); g.translate(hook[0], hook[1]); g.rotate(ang);
  g.beginPath(); g.arc(0, 0.045 * s, 0.045 * s, Math.PI * 0.9, Math.PI * 2.35); g.lineWidth = lw * 1.3; g.strokeStyle = "#b8bcc4"; g.stroke(); line(g, [[0.03 * s, 0.08 * s], [0, 0.14 * s]], lw * 1.3, "#b8bcc4");      // (the hanger's wire hook)
  const y0 = 0.16 * s; poly(g, [[-w * 0.5, y0 + 0.07 * s], [0, y0 - 0.03 * s], [w * 0.5, y0 + 0.07 * s], [w * 0.46, y0 + 0.11 * s], [0, y0 + 0.02 * s], [-w * 0.46, y0 + 0.11 * s]], "#a87c4a", lw * 0.8);      // (the hanger)
  for (const sd of [-1, 1]) poly(g, [[sd * w * 0.44, y0 + 0.07 * s], [sd * w * 0.62, y0 + 0.16 * s], [sd * w * 0.66, y0 + L * 0.82], [sd * w * 0.5, y0 + L * 0.84], [sd * w * 0.42, y0 + 0.3 * s]], KD, lw);      // (the sleeves, hanging)
  poly(g, [[-w * 0.46, y0 + 0.06 * s], [-w * 0.16, y0 - 0.01 * s], [0, y0 + 0.07 * s], [w * 0.16, y0 - 0.01 * s], [w * 0.46, y0 + 0.06 * s], [w * 0.44, y0 + L], [-w * 0.44, y0 + L]], K, lw);      // (the body)
  poly(g, [[-w * 0.16, y0 - 0.01 * s], [0, y0 + 0.07 * s], [-w * 0.2, y0 + 0.2 * s], [-w * 0.3, y0 + 0.05 * s]], KD, lw * 0.8); poly(g, [[w * 0.16, y0 - 0.01 * s], [0, y0 + 0.07 * s], [w * 0.2, y0 + 0.2 * s], [w * 0.3, y0 + 0.05 * s]], KD, lw * 0.8);      // (the collar's two points)
  line(g, [[0, y0 + 0.07 * s], [0, y0 + L]], lw * 0.7, "#4e4a2c"); for (let i = 0; i < 4; i++) ell(g, [0, y0 + 0.2 * s + i * 0.14 * s], 0.017 * s, 0.017 * s, "#d8b85a", lw * 0.6);      // (the front and its brass buttons)
  for (const sd of [-1, 1]) { rrect(g, sd * w * 0.26 - w * 0.12, y0 + 0.22 * s, w * 0.24, 0.15 * s, 3, K, lw * 0.7); poly(g, [[sd * w * 0.26 - w * 0.12, y0 + 0.22 * s], [sd * w * 0.26 + w * 0.12, y0 + 0.22 * s], [sd * w * 0.26, y0 + 0.28 * s]], KD, lw * 0.7); ell(g, [sd * w * 0.26, y0 + 0.265 * s], 0.012 * s, 0.012 * s, "#d8b85a", lw * 0.5);      // (breast pockets with pointed flaps)
    rrect(g, sd * w * 0.36 - w * 0.07, y0 + 0.055 * s, w * 0.2 * 0.7, 0.035 * s, 2, KD, lw * 0.6); }      // (shoulder straps, plain)
  rrect(g, -w * 0.45, y0 + L * 0.78, w * 0.9, 0.07 * s, 3, "#a89a6a", lw * 0.8); rrect(g, -0.04 * s, y0 + L * 0.775, 0.08 * s, 0.08 * s, 2, "#d8b85a", lw * 0.7);      // (a cloth belt with a brass buckle)
  g.restore(); };
/** the identity card lying flat: c its middle, w its width px; the stamp's mark shows as ink 0..1 */
export const idCard = (g: G, c: P2, w: number, ang: number, ink = 0) => { const h = w * 0.66, lw = Math.max(3, w * 0.012);
  g.save(); g.translate(c[0], c[1]); g.rotate(ang); g.save(); g.translate(w * 0.02, w * 0.025); rrect(g, -w / 2, -h / 2, w, h, w * 0.02, "rgba(10,8,14,0.4)"); g.restore();
  rrect(g, -w / 2, -h / 2, w, h, w * 0.02, "#efe6cc", lw); g.fillStyle = "#3a5a8a"; g.fillRect(-w / 2 + lw, -h / 2 + lw, w - 2 * lw, h * 0.16); typed(g, "IDENTITY CARD", [0, -h * 0.415], h * 0.07, "#f2ecd8", 0, "Arial, sans-serif", 900);
  typed(g, "MAJOR W. MARTIN", [-w * 0.44, -h * 0.14], h * 0.105, "#231e1a", 0, "'Courier New', Courier, monospace", 700, "left"); typed(g, "ROYAL MARINES", [-w * 0.44, h * 0.06], h * 0.095, "#231e1a", 0, "'Courier New', Courier, monospace", 700, "left");
  squiggles(g, -w * 0.44, h * 0.2, w * 0.5, 3, h * 0.075, h * 0.022, 9);
  if (ink > 0) { g.save(); g.globalAlpha = 0.85 * ink; g.translate(w * 0.28, h * 0.22); g.rotate(-0.25); g.strokeStyle = "#9a2a3a"; g.lineWidth = Math.max(3, w * 0.014); g.beginPath(); g.arc(0, 0, h * 0.2, 0, 7); g.stroke(); g.lineWidth = Math.max(2, w * 0.008); g.beginPath(); g.arc(0, 0, h * 0.145, 0, 7); g.stroke(); g.fillStyle = "#9a2a3a"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? h * 0.045 : h * 0.105; if (i) g.lineTo(Math.cos(a) * q, Math.sin(a) * q); else g.moveTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); g.restore(); }      // (the stamp's round mark: two rings and a star)
  g.restore(); };
/** a rubber stamp seen from above and in front: its base's middle at c, w its width px, lifted by up px (its shadow stays on the paper) */
export const stampTool = (g: G, c: P2, w: number, up: number, col = "#6a2a22") => { const lw = Math.max(3, w * 0.03); shade(g, [c[0], c[1] + w * 0.04], w * 0.6, w * 0.2, 0.5 * Math.max(0.2, 1 - up / (w * 1.5)));
  g.save(); g.translate(c[0], c[1] - up); rrect(g, -w / 2, -w * 0.16, w, w * 0.2, 4, col, lw); rrect(g, -w * 0.13, -w * 0.62, w * 0.26, w * 0.48, 6, "#a87c4a", lw); ell(g, [0, -w * 0.66], w * 0.2, w * 0.15, "#b8894f", lw); g.restore(); };
/** a hand's place on the stamp's knob */
export const stampGrip = (c: P2, w: number, up: number): P2 => [c[0], c[1] - up - w * 0.62];

// ---- the pocket litter ----
/** a bundle of letters tied with a red ribbon, lying flat: c its middle, w its width px */
export const letters = (g: G, c: P2, w: number, ang = 0) => { const h = w * 0.62, lw = Math.max(3, w * 0.012); g.save(); g.translate(c[0], c[1]); g.rotate(ang); g.save(); g.translate(w * 0.025, w * 0.03); rrect(g, -w / 2, -h / 2, w, h, 6, "rgba(10,8,14,0.4)"); g.restore();
  for (let i = 3; i >= 0; i--) { g.save(); g.translate(i * w * 0.012, -i * w * 0.014); g.rotate((i - 1.5) * 0.02); rrect(g, -w / 2, -h / 2, w, h, 4, ["#f4eedc", "#efe6d0", "#f6f0e2", "#ebe2ca"][i], lw * 0.8); g.restore(); }
  line(g, [[-w * 0.5, -h * 0.5], [0, -h * 0.05], [w * 0.5, -h * 0.5]], lw * 0.6, "rgba(90,80,70,0.55)"); squiggles(g, -w * 0.3, h * 0.12, w * 0.5, 2, h * 0.13, h * 0.035, 3);      // (the top envelope's flap, its address)
  g.fillStyle = "#c8323a"; g.fillRect(-w * 0.5, -h * 0.06, w, h * 0.1); g.fillRect(-w * 0.05, -h * 0.5, w * 0.1, h); g.lineWidth = lw * 0.7; g.strokeStyle = INK; g.strokeRect(-w * 0.5, -h * 0.06, w, h * 0.1); g.strokeRect(-w * 0.05, -h * 0.5, w * 0.1, h);      // (the ribbon, crossed)
  for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(sd * w * 0.2, -h * 0.34, sd * w * 0.17, -h * 0.02); g.quadraticCurveTo(sd * w * 0.12, h * 0.1, 0, 0); g.fillStyle = "#d8444c"; g.fill(); g.stroke(); line(g, [[0, 0], [sd * w * 0.1, h * 0.3]], lw * 2.2, INK); line(g, [[0, 0], [sd * w * 0.1, h * 0.3]], lw * 1.1, "#c8323a"); }      // (its bow)
  ell(g, [0, 0], w * 0.035, w * 0.03, "#b82a32", lw * 0.7); g.restore(); };
/** a snapshot with a white border: a smiling young woman, drawn (wavy dark hair, a round collar); c its middle, w its width px */
export const snapshot = (g: G, c: P2, w: number, ang = 0, shadow = true) => { const h = w * 1.28, lw = Math.max(3, w * 0.016); g.save(); g.translate(c[0], c[1]); g.rotate(ang); if (shadow) { g.save(); g.translate(w * 0.03, w * 0.035); rrect(g, -w / 2, -h / 2, w, h, 4, "rgba(10,8,14,0.4)"); g.restore(); }
  rrect(g, -w / 2, -h / 2, w, h, 4, "#f6f2e6", lw); const x0 = -w * 0.42, y0 = -h * 0.44, pw = w * 0.84, ph = h * 0.74; g.fillStyle = "#b9a98a"; g.fillRect(x0, y0, pw, ph); g.save(); g.beginPath(); g.rect(x0, y0, pw, ph); g.clip();
  const u = pw / 100, cx = 0, cy = y0 + ph * 0.5; g.fillStyle = "#cdbf9e"; g.fillRect(x0, y0 + ph * 0.6, pw, ph * 0.4);
  ell(g, [cx, cy + 46 * u], 40 * u, 30 * u, "#6f86a8", lw * 0.8); poly(g, [[cx - 14 * u, cy + 22 * u], [cx, cy + 34 * u], [cx + 14 * u, cy + 22 * u], [cx + 20 * u, cy + 30 * u], [cx, cy + 44 * u], [cx - 20 * u, cy + 30 * u]], "#f2eee2", lw * 0.6);      // (her shoulders, a round white collar)
  ell(g, [cx, cy - 4 * u], 30 * u, 33 * u, "#4a3222", lw * 0.8); for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) ell(g, [cx + sd * (24 + 3 * (i % 2)) * u, cy + (2 + i * 11) * u], 8 * u, 8 * u, "#4a3222", lw * 0.6);      // (her hair, waved at the sides)
  ell(g, [cx, cy], 21 * u, 24 * u, "#f2caa8", lw * 0.8); g.beginPath(); g.moveTo(cx - 22 * u, cy - 6 * u); g.quadraticCurveTo(cx - 8 * u, cy - 30 * u, cx + 22 * u, cy - 8 * u); g.quadraticCurveTo(cx + 10 * u, cy - 34 * u, cx - 10 * u, cy - 30 * u); g.closePath(); g.fillStyle = "#4a3222"; g.fill();      // (her face; the hair's wave over her brow)
  g.lineCap = "round"; g.strokeStyle = INK; g.lineWidth = Math.max(2, 2.4 * u); for (const sd of [-1, 1]) { g.beginPath(); g.arc(cx + sd * 8 * u, cy + 1 * u, 4 * u, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }      // (her eyes, smiling)
  g.beginPath(); g.arc(cx, cy + 6 * u, 9 * u, Math.PI * 0.12, Math.PI * 0.88); g.stroke(); for (const sd of [-1, 1]) ell(g, [cx + sd * 13 * u, cy + 9 * u], 4 * u, 2.6 * u, "rgba(226,120,110,0.5)");      // (her smile)
  g.restore(); g.lineWidth = lw * 0.6; g.strokeStyle = INK; g.strokeRect(x0, y0, pw, ph); g.restore(); };
/** two theatre ticket stubs, torn at one end, lying flat: c their middle, w one stub's width px */
export const ticketStubs = (g: G, c: P2, w: number, ang = 0) => { const h = w * 0.46, lw = Math.max(3, w * 0.014); g.save(); g.translate(c[0], c[1]); g.rotate(ang);
  for (const [dx, dy, a, col] of [[-w * 0.08, -h * 0.34, -0.14, "#e8a8b0"], [w * 0.1, h * 0.38, 0.1, "#ecd27a"]] as [number, number, number, string][]) { g.save(); g.translate(dx, dy); g.rotate(a); g.save(); g.translate(w * 0.025, w * 0.03); g.fillStyle = "rgba(10,8,14,0.4)"; g.fillRect(-w / 2, -h / 2, w, h); g.restore();
    const pts: P2[] = [[-w / 2, -h / 2], [w / 2, -h / 2]]; for (let i = 0; i <= 8; i++) pts.push([w / 2 - (i % 2) * w * 0.03, -h / 2 + (i / 8) * h]); pts.push([-w / 2, h / 2]); poly(g, pts, col, lw);      // (the torn end, in teeth)
    typed(g, "THEATRE", [-w * 0.06, -h * 0.14], h * 0.24, "#3a2a2a", 0, "Georgia, 'Times New Roman', serif", 700); squiggles(g, -w * 0.36, h * 0.16, w * 0.6, 1, 0, h * 0.09, 5, "rgba(58,42,42,0.6)"); g.setLineDash([lw, lw]); line(g, [[-w * 0.4, -h * 0.4], [-w * 0.4, h * 0.4]], lw * 0.5, "rgba(58,42,42,0.6)", "butt"); g.setLineDash([]); g.restore(); }
  g.restore(); };

// ---- the letter ----
/** the top letter, close: the page x0..x1, y0..y1 (picture px); its typed lines are bars, with three words set large in their lines. Returns
 *  the three words' centres and half sizes: GREECE, SARDINIA, SICILY */
export const fakeLetter = (g: G, x0: number, y0: number, x1: number, y1: number) => { const w = x1 - x0, h = y1 - y0, lw = Math.max(3, w * 0.006); g.save(); g.translate(w * 0.014, w * 0.018); g.fillStyle = "rgba(10,8,14,0.45)"; g.fillRect(x0, y0, w, h); g.restore();
  poly(g, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], "#f2ecd8", lw); typed(g, "MOST SECRET", [x0 + w * 0.5, y0 + h * 0.065], h * 0.03, "#b8281e", 0, "Arial, sans-serif", 900); line(g, [[x0 + w * 0.26, y0 + h * 0.093], [x0 + w * 0.74, y0 + h * 0.093]], lw, "#b8281e", "butt");
  squiggles(g, x0 + w * 0.56, y0 + h * 0.125, w * 0.34, 2, h * 0.03, h * 0.011, 21); squiggles(g, x0 + w * 0.1, y0 + h * 0.21, w * 0.8, 3, h * 0.04, h * 0.013, 22);
  const row = (k: number) => y0 + h * (0.4 + 0.155 * k), words: { c: P2; rx: number; ry: number }[] = [];
  [["GREECE", 0.36, 0], ["SARDINIA", 0.6, 1], ["SICILY", 0.42, 2]].forEach(([s, u, k]) => { const y = row(k as number), cx = x0 + w * (u as number), hh = h * 0.036, half = (s as string).length * hh * 0.47; squiggles(g, x0 + w * 0.1, y - h * 0.008, cx - half - w * 0.14, 1, 0, h * 0.016, 30 + (k as number)); squiggles(g, cx + half + w * 0.04, y - h * 0.008, x0 + w * 0.9 - cx - half - w * 0.04, 1, 0, h * 0.016, 40 + (k as number));
    typed(g, s as string, [cx, y], hh, "#231e1a"); squiggles(g, x0 + w * 0.1, y + h * 0.05, w * 0.8, 1, 0, h * 0.013, 50 + (k as number)); words.push({ c: [cx, y], rx: half + w * 0.035, ry: hh * 1.25 }); });
  squiggles(g, x0 + w * 0.1, y0 + h * 0.86, w * 0.5, 1, 0, h * 0.013, 61); g.strokeStyle = "#2a3a6a"; g.lineWidth = lw * 1.2; g.lineCap = "round"; g.beginPath(); g.moveTo(x0 + w * 0.56, y0 + h * 0.93); g.bezierCurveTo(x0 + w * 0.62, y0 + h * 0.89, x0 + w * 0.66, y0 + h * 0.96, x0 + w * 0.72, y0 + h * 0.91); g.bezierCurveTo(x0 + w * 0.76, y0 + h * 0.88, x0 + w * 0.8, y0 + h * 0.94, x0 + w * 0.88, y0 + h * 0.915); g.stroke();      // (a signature's scrawl: no name)
  return words; };
/** a red pencil ring round a word, drawn as far as k (0..1), and where the pencil's point is */
export const ring = (g: G, c: P2, rx: number, ry: number, k: number, w: number): P2 => { const a0 = -Math.PI * 0.62, a = (u: number): P2 => [c[0] + rx * Math.cos(a0 + u * Math.PI * 2.12) * (1 + 0.04 * Math.sin(u * 9)), c[1] + ry * Math.sin(a0 + u * Math.PI * 2.12) * (1 + 0.05 * Math.cos(u * 7))];
  if (k > 0) { g.save(); g.strokeStyle = "#c8281e"; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); const n = Math.max(2, Math.ceil(40 * k)); for (let i = 0; i <= n; i++) { const q = a((i / n) * k); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); } g.stroke(); g.restore(); } return a(clamp(k)); };
/** a red pencil line struck through a word, drawn as far as k, and where the pencil's point is */
export const strike = (g: G, c: P2, rx: number, k: number, w: number): P2 => { const a: P2 = [c[0] - rx * 1.05, c[1] + w * 0.6], b: P2 = [c[0] + rx * 1.05, c[1] - w * 0.9], q = lerp2(a, b, clamp(k)); if (k > 0) line(g, [a, q], w, "#c8281e"); return q; };
/** a red pencil held in a hand: its point at tip, lying up to the right */
export const pencil = (g: G, tip: P2, L: number): P2 => { const u: P2 = [0.62, -0.78], n: P2 = [-u[1], u[0]], w = L * 0.035, end: P2 = [tip[0] + u[0] * L, tip[1] + u[1] * L], neck: P2 = [tip[0] + u[0] * L * 0.1, tip[1] + u[1] * L * 0.1];
  poly(g, [[neck[0] + n[0] * w, neck[1] + n[1] * w], [end[0] + n[0] * w, end[1] + n[1] * w], [end[0] - n[0] * w, end[1] - n[1] * w], [neck[0] - n[0] * w, neck[1] - n[1] * w]], "#c8322a", Math.max(3, L * 0.012));
  poly(g, [tip, [neck[0] + n[0] * w, neck[1] + n[1] * w], [neck[0] - n[0] * w, neck[1] - n[1] * w]], "#e8cfa0", Math.max(3, L * 0.012)); poly(g, [tip, lerp2(tip, [neck[0] + n[0] * w, neck[1] + n[1] * w], 0.35), lerp2(tip, [neck[0] - n[0] * w, neck[1] - n[1] * w], 0.35)], "#b8281e");
  return [tip[0] + u[0] * L * 0.42, tip[1] + u[1] * L * 0.42]; };      // (where the fingers hold it)

// ---- the submarine ----
/** the submarine from its side, bow to the right: c the point of its waterline under the conning tower, s px per metre, up metres its casing
 *  has risen above its trim (0 = surfaced; negative = still under: only what is above the water shows). Grey steel, no number, no flag.
 *  canister: a steel tube lashed on the fore casing */
export const submarine = (g: G, c: P2, s: number, up: number, t: number, o: { canister?: boolean; dark?: number } = {}) => { const lw = Math.max(2, s * 0.05), dy = -up * s, wl = c[1];
  g.save(); g.beginPath(); g.rect(-200, -200, 1500, wl + 200); g.clip(); g.translate(c[0], wl + dy);
  const hull: P2[] = [[-30 * s, 0.4 * s], [-29 * s, -0.5 * s], [-18 * s, -1.25 * s], [20 * s, -1.25 * s], [29 * s, -0.9 * s], [31.5 * s, -0.1 * s], [31 * s, 0.4 * s]]; poly(g, hull, "#5c646e", lw);      // (the casing above the water)
  line(g, [[-17 * s, -0.75 * s], [26 * s, -0.75 * s]], lw * 0.5, "#3e444c", "butt"); for (let i = 0; i < 22; i++) { const x = -16 * s + i * 2 * s; g.fillStyle = "#2e3238"; g.fillRect(x, -0.55 * s, 0.9 * s, 0.22 * s); }      // (the casing's free-flood slots)
  for (let i = 0; i < 9; i++) line(g, [[-16 * s + i * 4.6 * s, -1.25 * s], [-16 * s + i * 4.6 * s, -2.1 * s]], lw * 0.5, "#8a929c"); line(g, [[-16 * s, -2.1 * s], [20.8 * s, -2.1 * s]], lw * 0.5, "#8a929c", "butt");      // (the guard rail)
  poly(g, [[8 * s, -1.25 * s], [8.4 * s, -1.9 * s], [11 * s, -1.9 * s], [11.6 * s, -1.25 * s]], "#4a5058", lw); line(g, [[9.9 * s, -1.75 * s], [14.6 * s, -2.5 * s]], lw * 2.4, INK); line(g, [[9.9 * s, -1.75 * s], [14.6 * s, -2.5 * s]], lw * 1.2, "#6a727c");      // (the deck gun)
  const tw: P2[] = [[-4.6 * s, -1.25 * s], [-4.2 * s, -4.9 * s], [-2.9 * s, -5.5 * s], [2.6 * s, -5.5 * s], [3.4 * s, -4.4 * s], [4.2 * s, -1.25 * s]]; poly(g, tw, "#6a727c", lw); poly(g, [[-4.2 * s, -4.9 * s], [-2.9 * s, -5.5 * s], [2.6 * s, -5.5 * s], [3.4 * s, -4.4 * s], [3.25 * s, -4.1 * s], [-4.15 * s, -4.55 * s]], "#7c848e", lw * 0.6);      // (the conning tower, its bridge screen)
  for (const [x, h2, w2] of [[-0.9, 3.4, 0.16], [0.5, 2.4, 0.13]] as [number, number, number][]) { line(g, [[x * s, -5.5 * s], [x * s, -(5.5 + h2) * s]], lw * 0.9 + w2 * s, INK); line(g, [[x * s, -5.5 * s], [x * s, -(5.5 + h2) * s]], w2 * s, "#8a929c"); }      // (the periscope standards)
  line(g, [[-2.4 * s, -5.5 * s], [-2.4 * s, -6.6 * s]], lw * 0.6, "#3a3e44"); line(g, [[31.2 * s, -0.2 * s], [29.4 * s, -1.9 * s], [-2.4 * s, -6.6 * s], [-29 * s, -0.7 * s]], Math.max(1.5, lw * 0.3), "rgba(30,32,38,0.8)");      // (the jumping wire)
  if (o.canister) { rrect(g, 14.6 * s, -1.9 * s, 2.3 * s, 0.62 * s, 0.3 * s, "#8e969e", lw * 0.8); for (const x of [15.2, 16.3]) line(g, [[x * s, -1.9 * s], [x * s, -1.28 * s]], lw * 0.6, "#3a3e44", "butt"); line(g, [[14.5 * s, -1.26 * s], [17 * s, -1.26 * s]], lw * 0.7, "#2a2e34", "butt"); }      // (the canister on the fore casing, lashed down)
  if (o.dark) { g.globalAlpha = o.dark; g.globalCompositeOperation = "source-atop"; g.fillStyle = "#060a14"; g.fillRect(-40 * s, -10 * s, 80 * s, 12 * s); }
  g.restore();
  g.save(); g.lineCap = "round"; g.strokeStyle = "rgba(236,242,252,0.8)"; g.lineWidth = Math.max(2, s * 0.14); for (let i = 0; i < 26; i++) { const x = c[0] - 30 * s + i * 2.4 * s + s * 0.5 * Math.sin(t * 3 + i), y = wl + s * 0.1 * Math.sin(t * 4 + i * 1.3); if (x < -40 || x > 1120) continue; g.beginPath(); g.moveTo(x - s * 0.9, y); g.quadraticCurveTo(x, y - s * 0.35, x + s * 0.9, y); g.stroke(); } g.restore(); };      // (foam along its waterline)
/** white water thrown up and running off as it breaks the surface: k 0..1 */
export const surge = (g: G, c: P2, s: number, k: number, span = 30) => { if (k <= 0 || k >= 1) return; g.save(); for (let i = 0; i < 46; i++) { const x = c[0] + (rnd(i, 71) * 2 - 1) * span * s, h = s * (1.2 + 3.4 * rnd(i, 72)) * Math.sin(Math.PI * Math.min(1, k * 1.25)) * (1 - 0.6 * rnd(i, 75)), r = s * (0.18 + 0.3 * rnd(i, 73)); g.fillStyle = `rgba(236,242,252,${0.75 * (1 - k) * Math.min(1, k * 9)})`; g.beginPath(); g.arc(x + s * 1.5 * (rnd(i, 74) - 0.5) * k, c[1] - h, r, 0, 7); g.fill(); } g.restore(); };

// ---- the signals table ----
/** a telegram form lying flat: c its middle, w its width px; stamped 0..1 shows URGENT in red across it */
export const cable = (g: G, c: P2, w: number, ang: number, stamped = 0, seed = 1) => { const h = w * 0.62, lw = Math.max(3, w * 0.01); g.save(); g.translate(c[0], c[1]); g.rotate(ang); g.save(); g.translate(w * 0.018, w * 0.024); g.fillStyle = "rgba(10,8,14,0.4)"; g.fillRect(-w / 2, -h / 2, w, h); g.restore();
  poly(g, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], "#f0e6c4", lw); g.fillStyle = "#c9b98a"; g.fillRect(-w / 2 + lw, -h / 2 + lw, w - 2 * lw, h * 0.14); typed(g, "TELEGRAM", [-w * 0.44, -h * 0.425], h * 0.06, "#4a3e28", 0, "Arial, sans-serif", 900, "left");
  for (let i = 0; i < 4; i++) { g.fillStyle = "#fbf6e6"; g.fillRect(-w * 0.44, -h * 0.26 + i * h * 0.17, w * (0.8 - 0.22 * rnd(i, seed)), h * 0.1); g.lineWidth = lw * 0.4; g.strokeStyle = "rgba(60,50,40,0.5)"; g.strokeRect(-w * 0.44, -h * 0.26 + i * h * 0.17, w * (0.8 - 0.22 * rnd(i, seed)), h * 0.1); squiggles(g, -w * 0.42, -h * 0.235 + i * h * 0.17, w * (0.74 - 0.22 * rnd(i, seed)), 1, 0, h * 0.045, seed * 7 + i, "rgba(40,36,44,0.75)"); }      // (the pasted strips of tape, their typing)
  if (stamped > 0) { g.save(); g.globalAlpha = 0.9 * stamped; g.rotate(-0.16); g.lineWidth = Math.max(4, w * 0.016); g.strokeStyle = "#c8281e"; g.strokeRect(-w * 0.33, -h * 0.17, w * 0.66, h * 0.34); typed(g, "URGENT", [0, h * 0.005], h * 0.2, "#c8281e", 0, "Arial, sans-serif", 900); g.restore(); }
  g.restore(); };
/** the paper tape running out of the machine: from a (the slot) toward b, out metres of it showing (0..1 of the way), its typed marks moving */
export const tape = (g: G, a: P2, b: P2, k: number, w: number, t: number) => { const e = lerp2(a, b, clamp(k)), d = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, u: P2 = [(e[0] - a[0]) / d, (e[1] - a[1]) / d], n: P2 = [-u[1], u[0]], w0 = w * 0.6, lw = Math.max(2, w * 0.05);
  const wob = (q: number) => Math.sin(q * 5 + t * 14) * w * 0.05 * q; const E: P2 = [e[0] + n[0] * wob(1), e[1] + n[1] * wob(1)];
  poly(g, [[a[0] + n[0] * w0 / 2, a[1] + n[1] * w0 / 2], [E[0] + n[0] * w / 2, E[1] + n[1] * w / 2], [E[0] - n[0] * w / 2, E[1] - n[1] * w / 2], [a[0] - n[0] * w0 / 2, a[1] - n[1] * w0 / 2]], "#f6f0dc", lw);
  g.save(); g.fillStyle = "rgba(40,36,44,0.8)"; for (let i = 0; i < 40; i++) { const q = ((i * 0.045 + (k * 1.0)) % 1.8) / 1.8 * 1.0; if (q > clamp(k)) continue; const p0 = lerp2(a, E, q), ww = lerp(w0, w, q) * (0.06 + 0.1 * rnd(i, 81)), hh = lerp(w0, w, q) * 0.3; g.save(); g.translate(p0[0], p0[1]); g.rotate(Math.atan2(u[1], u[0])); g.fillRect(-ww / 2, -hh / 2, ww, hh); g.restore(); } g.restore(); return E; };

// ---- the ships, the train ----
/** a grey transport ship from its side, bow to the right: c the middle of its waterline, L its length px; its funnel's smoke streams aft */
export const transport = (g: G, c: P2, L: number, t: number, seed = 1) => { const h = L * 0.075, lw = Math.max(1.5, L * 0.006); g.save(); g.translate(c[0], c[1] + Math.sin(t * 1.8 + seed) * L * 0.004);
  g.save(); g.filter = `blur(${Math.max(2, L * 0.012)}px)`; for (let i = 0; i < 7; i++) { const u = ((t * 0.35 + i / 7 + seed * 0.3) % 1); g.fillStyle = `rgba(60,62,70,${0.55 * (1 - u)})`; g.beginPath(); g.arc(-L * 0.04 - u * L * 0.5, -h * 3.1 - u * h * 1.6 - Math.sin(u * 5 + i) * h * 0.2, h * (0.35 + 0.9 * u), 0, 7); g.fill(); } g.restore();      // (the smoke, behind the funnel)
  poly(g, [[-L * 0.5, -h], [L * 0.44, -h], [L * 0.5, -h * 1.25], [L * 0.46, 0], [-L * 0.47, 0]], "#7a8490", lw); g.fillStyle = "#5c2a26"; g.fillRect(-L * 0.47, -h * 0.16, L * 0.93, h * 0.16);
  rrect(g, -L * 0.16, -h * 2.0, L * 0.3, h * 1.0, 2, "#c9cdd0", lw); rrect(g, -L * 0.1, -h * 2.5, L * 0.16, h * 0.5, 2, "#b4b8bc", lw); g.fillStyle = "#2c3a48"; for (let i = 0; i < 6; i++) g.fillRect(-L * 0.14 + i * L * 0.045, -h * 1.7, L * 0.02, h * 0.3);
  poly(g, [[-L * 0.07, -h * 2.5], [-L * 0.005, -h * 2.5], [-L * 0.015, -h * 3.5], [-L * 0.06, -h * 3.5]], "#4a4e56", lw); g.fillStyle = "#2a2c32"; g.fillRect(-L * 0.062, -h * 3.5, L * 0.049, h * 0.22);
  for (const x of [-0.34, 0.3]) { line(g, [[x * L, -h], [x * L, -h * 3.0]], lw * 1.2, "#3a3e44", "butt"); line(g, [[x * L, -h * 2.8], [x * L + L * 0.1 * (x < 0 ? 1 : -1), -h * 1.3]], lw * 0.8, "#3a3e44"); }      // (masts and derricks)
  for (let i = 0; i < 3; i++) rrect(g, (i < 2 ? -0.42 + i * 0.1 : 0.2) * L, -h * 1.42, L * 0.075, h * 0.42, 2, ["#6c7a5a", "#7a6a4a", "#6c7a5a"][i], lw * 0.8);      // (deck cargo under tarpaulins)
  g.restore(); g.save(); g.lineCap = "round"; g.strokeStyle = "rgba(244,248,255,0.85)"; g.lineWidth = Math.max(1.5, L * 0.008); for (let i = 0; i < 5; i++) { const u = ((t * 0.8 + i / 5) % 1); g.globalAlpha = 0.85 * (1 - u); g.beginPath(); g.moveTo(c[0] + L * 0.46 - u * L * 0.1, c[1] + L * 0.004 + i * L * 0.003); g.lineTo(c[0] + L * 0.3 - u * L * 0.85, c[1] + L * 0.012 + i * L * 0.005); g.stroke(); } g.restore(); };
/** a goods train from its side running to the right: its engine's front at x, the rail at y, s px per metre; wheels turning, steam puffing */
export const train = (g: G, x: number, y: number, s: number, t: number, cars = 7) => { const lw = Math.max(1.5, s * 0.12);
  g.save(); g.filter = `blur(${Math.max(2, s * 0.5)}px)`; for (let i = 0; i < 9; i++) { const u = ((t * 1.1 + i / 9) % 1); g.fillStyle = `rgba(240,240,236,${0.7 * (1 - u)})`; g.beginPath(); g.arc(x - 2.2 * s - u * 22 * s, y - 4.6 * s - u * 5 * s - Math.sin(u * 6 + i) * s * 0.5, s * (0.9 + 2.6 * u), 0, 7); g.fill(); } g.restore();
  g.save(); g.translate(x, y); const wheel = (cx: number, r: number) => { ell(g, [cx, -r], r, r, "#2a2c30", lw * 0.7); const a = t * 9 + cx; line(g, [[cx - Math.cos(a) * r * 0.8, -r - Math.sin(a) * r * 0.8], [cx + Math.cos(a) * r * 0.8, -r + Math.sin(a) * r * 0.8]], lw * 0.5, "#8a8e94"); };
  rrect(g, -9.5 * s, -3.3 * s, 7.6 * s, 2.3 * s, s * 0.9, "#2e3238", lw); rrect(g, -12.4 * s, -4.2 * s, 3.0 * s, 3.3 * s, s * 0.2, "#3a3e46", lw); g.fillStyle = "#c8a24a"; g.fillRect(-11.9 * s, -3.8 * s, 1.0 * s, 1.0 * s); poly(g, [[-3.4 * s, -3.3 * s], [-2.6 * s, -3.3 * s], [-2.4 * s, -4.7 * s], [-3.6 * s, -4.7 * s]], "#2a2c30", lw); ell(g, [-6 * s, -3.4 * s], 0.6 * s, 0.45 * s, "#c8a24a", lw * 0.7);      // (the engine: boiler, cab, chimney, dome)
  poly(g, [[-1.9 * s, -1.0 * s], [-0.6 * s, -0.2 * s], [-1.9 * s, -0.2 * s]], "#8e2e24", lw * 0.8); for (const cx of [-3.4, -5.6, -7.8]) wheel(cx * s, 0.95 * s); wheel(-10.9 * s, 0.6 * s); line(g, [[-3.4 * s + Math.cos(t * 9) * 0.5 * s, -0.95 * s + Math.sin(t * 9) * 0.5 * s], [-7.8 * s + Math.cos(t * 9) * 0.5 * s, -0.95 * s + Math.sin(t * 9) * 0.5 * s]], lw * 0.9, "#b8bcc4");      // (its wheels and their rod)
  for (let k = 0; k < cars; k++) { const x0 = -13.4 * s - (k + 1) * 9.4 * s; g.fillStyle = "#3e3a34"; g.fillRect(x0, -1.5 * s, 8.6 * s, 0.5 * s); line(g, [[x0 + 8.6 * s, -1.2 * s], [x0 + 9.4 * s, -1.2 * s]], lw * 0.8, "#2a2c30", "butt");
    if (k % 3 === 1) rrect(g, x0 + 0.2 * s, -4.3 * s, 8.2 * s, 2.8 * s, s * 0.2, "#6a4a36", lw); else { g.beginPath(); g.moveTo(x0 + 0.5 * s, -1.5 * s); g.lineTo(x0 + 1.2 * s, -3.2 * s); g.quadraticCurveTo(x0 + 4.3 * s, -4.2 * s, x0 + 7.4 * s, -3.2 * s); g.lineTo(x0 + 8.1 * s, -1.5 * s); g.closePath(); g.fillStyle = k % 2 ? "#6c7458" : "#747c60"; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); line(g, [[x0 + 2.6 * s, -3.6 * s], [x0 + 2.2 * s, -1.6 * s]], lw * 0.5, "rgba(30,34,24,0.6)"); line(g, [[x0 + 6 * s, -3.6 * s], [x0 + 6.4 * s, -1.6 * s]], lw * 0.5, "rgba(30,34,24,0.6)"); }      // (a load under a tarpaulin, roped; every third a closed van)
    wheel(x0 + 1.6 * s, 0.55 * s); wheel(x0 + 7 * s, 0.55 * s); }
  g.restore(); };

// ---- the flag ----
let FLAGCV: HTMLCanvasElement | null = null;
/** the Union Flag, flat, on its own small canvas (240 x 144), made once */
const unionFlag = (): HTMLCanvasElement => { if (FLAGCV) return FLAGCV; const cv = Object.assign(document.createElement("canvas"), { width: 720, height: 432 }), g = cv.getContext("2d")!, W = 240, H = 144; g.scale(3, 3); g.fillStyle = "#1f3a7a"; g.fillRect(0, 0, W, H);
  g.strokeStyle = "#f4f2ea"; g.lineWidth = 29; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, H); g.moveTo(W, 0); g.lineTo(0, H); g.stroke(); g.strokeStyle = "#c8282e"; g.lineWidth = 10; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, H); g.moveTo(W, 0); g.lineTo(0, H); g.stroke();
  g.fillStyle = "#f4f2ea"; g.fillRect(W / 2 - 24, 0, 48, H); g.fillRect(0, H / 2 - 24, W, 48); g.fillStyle = "#c8282e"; g.fillRect(W / 2 - 14, 0, 28, H); g.fillRect(0, H / 2 - 14, W, 28); FLAGCV = cv; return cv; };
/** the flag flying from the pole: its upper hoist corner at c, w wide and h high (px), waving to the right; fly 0 hanging limp .. 1 full */
export const flag = (g: G, c: P2, w: number, h: number, t: number, fly = 1) => { const src = unionFlag(), n = 120; g.save();
  const edge: P2[] = [], low: P2[] = []; for (let i = 0; i <= n; i++) { const u = i / n, amp = h * 0.11 * u * fly, y = c[1] + Math.sin(u * 7 - t * 9) * amp + (1 - fly) * u * u * h * 0.9, x = c[0] + u * w * (0.35 + 0.65 * fly); edge.push([x, y]); low.push([x, y + h * (1 - 0.06 * Math.cos(u * 7 - t * 9) * fly)]); }
  for (let i = 0; i < n; i++) { const x = edge[i][0], x2 = edge[i + 1][0], y = edge[i][1], hh = low[i][1] - y; g.drawImage(src, (i / n) * src.width, 0, src.width / n + 0.5, src.height, x, y, x2 - x + 1, hh); g.fillStyle = `rgba(10,10,30,${0.16 * (0.5 + 0.5 * Math.cos((i / n) * 7 - t * 9)) * fly})`; g.fillRect(x, y, x2 - x + 1, hh); }
  g.beginPath(); edge.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); for (let i = n; i >= 0; i--) g.lineTo(low[i][0], low[i][1]); g.closePath(); g.lineWidth = Math.max(3, h * 0.03); g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); g.restore(); };

// ---- the card and the flowers ----
/** a plain typed card: c its middle, w its width px */
export const nameCard = (g: G, c: P2, w: number, ang = 0) => { const h = w * 0.36, lw = Math.max(3, w * 0.008); g.save(); g.translate(c[0], c[1]); g.rotate(ang); g.save(); g.translate(w * 0.014, w * 0.02); g.fillStyle = "rgba(10,8,14,0.45)"; g.fillRect(-w / 2, -h / 2, w, h); g.restore();
  poly(g, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], "#f6f2e4", lw); g.font = "700 100px 'Courier New', Courier, monospace"; const tw = g.measureText("GLYNDWR MICHAEL").width || 900; typed(g, "GLYNDWR MICHAEL", [0, 0], (100 * (w * 0.86)) / tw / 1.38, "#1e1a1a", 0, "'Courier New', Courier, monospace", 700); g.restore(); };
/** a plain grey felt hat (a fedora: a brim, a pinched crown, a darker band; no badge) on a head whose centre is (x, y) and half sizes a, b (design units) */
export const fedora = (g: G, x: number, y: number, a: number, b: number, col = "#5e6268") => { const yb = y - 0.5 * b, lw = Math.max(4, a * 0.075); g.save();
  g.beginPath(); g.moveTo(x - a * 0.86, yb); g.lineTo(x - a * 0.72, yb - b * 0.78); g.quadraticCurveTo(x - a * 0.4, yb - b * 1.02, x, yb - b * 0.84); g.quadraticCurveTo(x + a * 0.4, yb - b * 1.02, x + a * 0.72, yb - b * 0.78); g.lineTo(x + a * 0.86, yb); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke();
  g.fillStyle = "#3a3d42"; g.beginPath(); g.moveTo(x - a * 0.86, yb); g.lineTo(x - a * 0.82, yb - b * 0.2); g.lineTo(x + a * 0.82, yb - b * 0.2); g.lineTo(x + a * 0.86, yb); g.closePath(); g.fill(); g.stroke();
  ell(g, [x, yb + b * 0.02], a * 1.42, b * 0.17, col, lw); g.fillStyle = "rgba(20,18,26,0.25)"; g.beginPath(); g.ellipse(x, yb + b * 0.06, a * 1.3, b * 0.09, 0, 0, Math.PI); g.fill(); g.restore(); };
/** a sprig of small white flowers lying flat: its cut end at a, its tip at b */
export const sprig = (g: G, a: P2, b: P2, s: number) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u: P2 = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], n: P2 = [-u[1], u[0]], lw = Math.max(3, s * 0.05);
  g.save(); g.lineCap = "round"; g.strokeStyle = "rgba(10,8,14,0.35)"; g.lineWidth = lw * 2; g.beginPath(); g.moveTo(a[0] + s * 0.1, a[1] + s * 0.14); g.lineTo(b[0] + s * 0.1, b[1] + s * 0.14); g.stroke();
  line(g, [a, b], lw * 1.9, INK); line(g, [a, b], lw, "#4f7a4a");
  for (let i = 0; i < 6; i++) { const q = lerp2(a, b, 0.22 + i * 0.13), sd = i % 2 ? 1 : -1, tip: P2 = [q[0] + u[0] * s * 0.5 + n[0] * sd * s * 0.55, q[1] + u[1] * s * 0.5 + n[1] * sd * s * 0.55]; line(g, [q, tip], lw * 1.3, INK); line(g, [q, tip], lw * 0.6, "#4f7a4a"); if (i < 2) { ell(g, lerp2(q, tip, 0.6), s * 0.26, s * 0.12, "#5c8c56", lw * 0.5, Math.atan2(tip[1] - q[1], tip[0] - q[0])); continue; }
    for (let j = 0; j < 5; j++) { const a2 = (j / 5) * Math.PI * 2 + i; ell(g, [tip[0] + Math.cos(a2) * s * 0.17, tip[1] + Math.sin(a2) * s * 0.17], s * 0.15, s * 0.11, "#fbfaf4", lw * 0.45, a2); } ell(g, tip, s * 0.09, s * 0.09, "#f0d060", lw * 0.4); }
  for (let j = 0; j < 5; j++) { const a2 = (j / 5) * Math.PI * 2; ell(g, [b[0] + Math.cos(a2) * s * 0.2, b[1] + Math.sin(a2) * s * 0.2], s * 0.17, s * 0.12, "#fbfaf4", lw * 0.45, a2); } ell(g, b, s * 0.1, s * 0.1, "#f0d060", lw * 0.4); g.restore(); };
/** a sleeve and a hand coming in from a frame edge to c (the palm's middle): the Eiffel film's edge hand, with the arm's root given */
export const armHand = (g: G, root: P2, c: P2, sleeve: string, skin = "#f0c8a8", cuff: string | null = null, r = 58) => { const p = new Pen(g), d: P2 = [c[0] - root[0], c[1] - root[1]], L = Math.hypot(d[0], d[1]) || 1, u: P2 = [d[0] / L, d[1] / L], n: P2 = [-u[1] * r * 1.2, u[0] * r * 1.2], w: P2 = [c[0] - u[0] * r * 0.9, c[1] - u[1] * r * 0.9];
  p.poly([[root[0] + n[0], root[1] + n[1]], [root[0] - n[0], root[1] - n[1]], [w[0] - n[0] * 0.8, w[1] - n[1] * 0.8], [w[0] + n[0] * 0.8, w[1] + n[1] * 0.8]], sleeve, 8);
  if (cuff) p.poly([[w[0] + n[0] * 0.84 - u[0] * r * 0.5, w[1] + n[1] * 0.84 - u[1] * r * 0.5], [w[0] - n[0] * 0.84 - u[0] * r * 0.5, w[1] - n[1] * 0.84 - u[1] * r * 0.5], [w[0] - n[0] * 0.84, w[1] - n[1] * 0.84], [w[0] + n[0] * 0.84, w[1] + n[1] * 0.84]], cuff, 6);
  g.save(); g.translate(c[0], c[1]); g.rotate(Math.atan2(u[1], u[0]) + Math.PI / 2); for (let i = 0; i < 4; i++) p.ell(-r * 0.6 + i * r * 0.4, -r * 0.62, r * 0.21, r * 0.4, skin, 5); p.ell(0, 0, r, r * 0.88, skin, 8); p.ell(r * 0.92, r * 0.08, r * 0.24, r * 0.4, skin, 5); g.restore(); };
