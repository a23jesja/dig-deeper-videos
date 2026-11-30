// Short 4, Castle Itter: the voice's words on the timeline, and the props and effects in toon style, each outlined like the figures.
// Props take picture px unless said otherwise. Effects always come after their cause (a flash, a hit), never before.
import { Pen, INK } from "../emu/toon";
import type { P2, Word } from "./engine";
import TL from "../../../voice/castle-itter/timeline.json";
import N1 from "../../../voice/castle-itter/n1/pick.json";
import N2 from "../../../voice/castle-itter/n2/pick.json";
import N3 from "../../../voice/castle-itter/n3/pick.json";
import N4 from "../../../voice/castle-itter/n4/pick.json";
import N5 from "../../../voice/castle-itter/n5/pick.json";
import N6 from "../../../voice/castle-itter/n6/pick.json";
import D7 from "../../../voice/castle-itter/d7/pick.json";
import N8 from "../../../voice/castle-itter/n8/pick.json";
import W9 from "../../../voice/castle-itter/w9/pick.json";
import N10 from "../../../voice/castle-itter/n10/pick.json";
import N11 from "../../../voice/castle-itter/n11/pick.json";
import N12 from "../../../voice/castle-itter/n12/pick.json";
import N13 from "../../../voice/castle-itter/n13/pick.json";
import N14 from "../../../voice/castle-itter/n14/pick.json";
import N15 from "../../../voice/castle-itter/n15/pick.json";
import N16 from "../../../voice/castle-itter/n16/pick.json";
import N17 from "../../../voice/castle-itter/n17/pick.json";

// ---- the voice ----
const PICKS: Record<string, { words: Word[] }> = { n1: N1, n2: N2, n3: N3, n4: N4, n5: N5, n6: N6, d7: D7, n8: N8, w9: W9, n10: N10, n11: N11, n12: N12, n13: N13, n14: N14, n15: N15, n16: N16, n17: N17 } as never;
export const VOICE = (TL as { voices: { id: string; start: number }[] }).voices.map((v) => ({ id: v.id, at: v.start, words: PICKS[v.id].words }));
export const WORDS: Word[] = VOICE.flatMap((v) => v.words.map((w, i, ws) => ({ w: w.w, a: w.a + v.at, b: Math.min(w.b + v.at + 0.25, (ws[i + 1]?.a ?? w.b + 0.4) + v.at) })));
export const END = (TL as { end: number }).end;
/** a speaker's mouth (0-1) at film time T: open while one of their words is spoken */
export const talkOf = (ids: string[], T: number) => { for (const v of VOICE) if (ids.includes(v.id)) for (const w of v.words) { const a = w.a + v.at, b = w.b + v.at; if (T >= a && T < b) return 0.35 + 0.65 * Math.abs(Math.sin((T - a) * 16)); } return 0; };

export const WOOD = "#8a5a32", WOOD_D = "#5a3a20", STEEL = "#3a3c40", OLIVE = "#5e6844", OLIVE_D = "#4a5234", STONE = "#b8b2a6", STONE_D = "#8a8478", FLASH = "#fff2b0", FIRE = "#ffb040", SMOKE = "#4a4a4e";
const rot = (p: Pen, h: P2, a: number, s: number, draw: () => void) => { const g = p.g; g.save(); g.translate(h[0], h[1]); g.rotate((a * Math.PI) / 180); g.scale(s, s); draw(); g.restore(); };
const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** a rifle lying along the line from its butt (b) through the rear hand's grip toward its rest on the stone (r), the muzzle past it by `over` of
 *  the butt-to-rest length; w the stock's thickness in px. Returns the muzzle point */
export const rifle = (p: Pen, b: P2, r: P2, w: number, over = 0.45): P2 => { const dx = r[0] - b[0], dy = r[1] - b[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const at = (s: number, o: number): P2 => [b[0] + ux * s * L + nx * o, b[1] + uy * s * L + ny * o], m = at(1 + over, 0);
  p.poly([at(0, -w * 0.9), at(0.42, -w * 0.45), at(0.42, w * 0.55), at(0, w * 0.9)], WOOD, Math.max(2, w * 0.28));      // (the stock, wide at the butt)
  p.poly([at(0.4, -w * 0.42), at(1.02, -w * 0.32), at(1.02, w * 0.32), at(0.4, w * 0.42)], WOOD_D, Math.max(2, w * 0.25));      // (the forend)
  p.stroke([at(0.5, -w * 0.05), m], Math.max(2.5, w * 0.34), STEEL); return m; };
/** a pistol in a hand at h, its barrel pointing at angle a (deg, 0 = right, -90 = up), size s */
export const pistol = (p: Pen, h: P2, a: number, s = 1) => rot(p, h, a, s, () => { p.poly([[-6, -8], [34, -8], [34, 2], [-6, 2]], STEEL, 3); p.poly([[-8, -2], [4, -2], [0, 16], [-12, 16]], "#3a2a20", 3); });
/** a muzzle flash at m, size s, k 0-1 its life (bright, then gone); a puff of smoke after it is drawn by puff() */
export const flash = (p: Pen, m: P2, s: number, k: number, a = 0) => { if (k < 0 || k > 1) return; const r = s * (1 - k) * (1 + 0.3 * Math.sin(k * 20)), g = p.g;
  g.save(); g.translate(m[0], m[1]); g.rotate((a * Math.PI) / 180); const pts: P2[] = []; for (let i = 0; i < 14; i++) { const t = (i / 14) * Math.PI * 2, rr = i % 2 ? r * 0.42 : r; pts.push([Math.cos(t) * rr * 1.25, Math.sin(t) * rr * 0.8]); }
  p.poly(pts, FLASH, Math.max(2, s * 0.06)); p.ell(0, 0, r * 0.35, r * 0.25, "#ffffff", 0); g.restore(); };
/** a grey puff of smoke growing and fading from c, k 0-1 */
export const puff = (p: Pen, c: P2, s: number, k: number, col = "#cfcfcf") => { if (k < 0 || k > 1) return; const g = p.g; g.save(); g.globalAlpha = 0.85 * (1 - k);
  for (let i = 0; i < 4; i++) { const a = i * 1.7, rr = s * (0.35 + 0.65 * k) * (0.7 + 0.3 * rnd(i)); p.ell(c[0] + Math.cos(a) * s * 0.5 * k, c[1] + Math.sin(a) * s * 0.3 * k - s * 0.6 * k, rr, rr * 0.85, col, Math.max(1.5, s * 0.05)); } g.restore(); };
/** stone chips and dust thrown out from a hit at c: k 0-1 since the hit; dir the side they fly to (+1 right, -1 left) */
export const chips = (p: Pen, c: P2, s: number, k: number, seed: number, dir = 1) => { if (k < 0 || k > 1) return; const g = p.g;
  g.save(); g.globalAlpha = 0.85 * (1 - k * k); p.ell(c[0] + dir * s * 0.3 * k, c[1] - s * 0.2 * k, s * (0.35 + 0.8 * k), s * (0.25 + 0.55 * k), "#e4dccc", 0); g.restore();
  for (let i = 0; i < 14; i++) { const vx = dir * s * (0.8 + 1.8 * rnd(seed + i)), vy = -s * (0.9 + 1.8 * rnd(seed + 9 + i)), x = c[0] + vx * k, y = c[1] + vy * k + s * 3.0 * k * k, r = s * (0.04 + 0.05 * rnd(seed + 19 + i)), a = rnd(seed + 29 + i) * 6.3;
    p.poly([[x + r * Math.cos(a), y + r * Math.sin(a)], [x + r * 0.7 * Math.cos(a + 2.1), y + r * 0.7 * Math.sin(a + 2.1)], [x + r * 0.9 * Math.cos(a + 4.0), y + r * 0.9 * Math.sin(a + 4.0)]], i % 2 ? STONE : STONE_D, 0); } };      /* (solid irregular stone chips, flying out and away, no outlines) */
/** a spark where a bullet strikes stone (the cause shown before the chips): k 0-1 over a few frames */
export const spark = (p: Pen, c: P2, s: number, k: number) => { if (k < 0 || k > 1) return; const r = s * (0.55 + 0.45 * (1 - k)) * 0.8; p.ell(c[0], c[1], r * 0.35, r * 0.3, "#fff6c8", 0); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.4, rr = r * (i % 2 ? 0.6 : 1); p.stroke([[c[0], c[1]], [c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr]], Math.max(4, s * 0.07), "#ffe070"); } };      /* (a bright burst with a white core and thick rays) */
/** a block of stone breaking loose at c (picture px) and falling to y1, with dust: k 0-1 */
export const stoneFall = (p: Pen, c: P2, y1: number, s: number, k: number) => { if (k < 0) return; const kk = Math.min(1, k), y = c[1] + (y1 - c[1]) * kk * kk, g = p.g;
  rot(p, [c[0] + s * 0.4 * kk, y], 140 * kk, 1, () => p.poly([[-s * 0.5, -s * 0.3], [s * 0.5, -s * 0.35], [s * 0.45, s * 0.3], [-s * 0.5, s * 0.3]], STONE, Math.max(2, s * 0.08)));
  if (k > 1.3) return; g.save(); g.globalAlpha = Math.max(0, 0.5 * (1 - Math.max(0, k - 0.3)));      /* (gone once it has settled: no alpha below zero) */ for (let i = 0; i < 4; i++) p.ell(c[0] + (rnd(i) - 0.5) * s, c[1] + (y - c[1]) * (i / 4), s * 0.5 * (0.5 + kk), s * 0.35 * (0.5 + kk), "#d8d0c0", 0); g.restore(); };
/** flames and black smoke rolling up from c: t seconds since they started, s size */
export const fire = (p: Pen, c: P2, s: number, t: number, flames = true) => { if (t < 0) return; const g = p.g, grow = Math.min(1, t / 0.4);
  for (let i = 0; i < 6; i++) { const k = ((t * 0.9 + i / 6) % 1), x = c[0] + (rnd(i) - 0.5) * s * 0.8 + Math.sin(t * 3 + i) * s * 0.1, y = c[1] - k * s * 3.2, r = s * (0.35 + 0.7 * k) * grow;
    g.save(); g.globalAlpha = 0.85 * (1 - k); p.ell(x, y, r, r * 0.9, SMOKE, Math.max(1.5, s * 0.04)); g.restore(); }
  if (flames) for (let i = 0; i < 5; i++) { const ph = t * 9 + i * 1.3, h = s * (0.8 + 0.4 * Math.sin(ph)) * grow, x = c[0] + (i - 2) * s * 0.18;
    p.poly([[x - s * 0.16, c[1]], [x, c[1] - h], [x + s * 0.16, c[1]]], i % 2 ? FIRE : "#ffd060", Math.max(1.5, s * 0.04)); } };
/** the M4 Sherman side-on (picture px): c its hull's bottom middle, s px per metre, f +1 facing right / -1 left; hatch 0-1 open; jolt px; burnt
 *  0-1 (darkened); recoil 0-1 of the gun; the white star on the hull side */
export const sherman = (p: Pen, c: P2, s: number, f = 1, o: { hatch?: number; jolt?: number; burnt?: number; recoil?: number; wheels?: number; gunBack?: boolean } = {}) => {
  const g = p.g, B = (o.burnt ?? 0), col = B > 0 ? mixc(OLIVE, "#2a2826", B) : OLIVE, cold = B > 0 ? mixc(OLIVE_D, "#1e1c1a", B) : OLIVE_D;
  g.save(); g.translate(c[0] + (o.jolt ?? 0) * -f, c[1]); g.scale(f * s, s); const lw = 0.05;
  p.poly([[-2.9, 0], [2.9, 0], [3.1, -0.5], [2.9, -1.0], [-2.9, -1.0], [-3.1, -0.5]], "#3a3a36", lw);      // (the tracks)
  for (let i = 0; i < 6; i++) p.ell(-2.4 + i * 0.96, -0.45, 0.36, 0.36, "#5a5a54", lw);
  for (let i = 0; i < 6; i++) p.stroke([[-2.4 + i * 0.96 - 0.25 * Math.cos((o.wheels ?? 0) + i), -0.45 - 0.25 * Math.sin((o.wheels ?? 0) + i)], [-2.4 + i * 0.96 + 0.25 * Math.cos((o.wheels ?? 0) + i), -0.45 + 0.25 * Math.sin((o.wheels ?? 0) + i)]], 0.04, INK);
  p.poly([[-2.8, -1.0], [2.6, -1.0], [3.0, -1.5], [2.3, -2.1], [-2.6, -2.1], [-2.9, -1.6]], col, lw);      // (the hull, its sloped front)
  { const pts: P2[] = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.2 : 0.5; pts.push([0.2 + Math.cos(a) * r, -1.55 + Math.sin(a) * r]); } p.poly(pts, "#f4f2ea", 0.035); }
  if (o.gunBack) { g.save(); g.translate(-0.15, 0); g.scale(-1, 1); g.translate(0.15, 0); }      // (v8, opt-in: the turret traversed to fire back over the tank's tail)
  p.poly([[-1.5, -2.1], [1.3, -2.1], [1.1, -2.9], [-1.2, -2.95], [-1.6, -2.5]], cold, lw);      // (the turret)
  const rc = (o.recoil ?? 0) * 0.4; p.poly([[1.2 - rc, -2.62], [4.0 - rc, -2.6], [4.0 - rc, -2.42], [1.2 - rc, -2.44]], cold, lw);      // (the gun)
  if (o.gunBack) g.restore();
  const hk = o.hatch ?? 0; g.save(); g.translate(-0.6, -2.95); g.rotate(-hk * 1.6); p.poly([[0, 0], [0.75, 0], [0.75, -0.1], [0, -0.1]], cold, lw); g.restore();      // (the hatch lid, swinging up open)
  g.restore(); };
const mixc = (a: string, b: string, k: number) => { const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
/** the turret's top in picture px for a sherman() at c, s, f (where a figure stands in its hatch) */
export const hatchAt = (c: P2, s: number, f = 1): P2 => [c[0] + f * s * -0.25, c[1] - s * 2.95];
/** a small open car side-on (picture px): c the middle of its body's bottom, s px per metre, f facing */
export const car = (p: Pen, c: P2, s: number, f = 1) => { const g = p.g; g.save(); g.translate(c[0], c[1]); g.scale(f * s, s); const lw = 0.05;
  p.poly([[-2.0, -0.35], [2.0, -0.35], [2.1, -0.95], [1.2, -1.05], [0.9, -1.3], [-1.9, -1.3], [-2.1, -0.95]], "#4e5848", lw); p.poly([[0.95, -1.3], [0.7, -1.75], [0.8, -1.75], [1.05, -1.3]], "#a8c0c8", 0.04);
  for (const x of [-1.3, 1.3]) { p.ell(x, -0.35, 0.36, 0.36, "#2a2a2a", lw); p.ell(x, -0.35, 0.14, 0.14, "#8a8a84", 0.03); } g.restore(); };
/** a canvas truck side-on */
export const truck = (p: Pen, c: P2, s: number, f = 1) => { const g = p.g; g.save(); g.translate(c[0], c[1]); g.scale(f * s, s); const lw = 0.05;
  p.poly([[-3.0, -0.45], [2.4, -0.45], [2.4, -1.9], [1.2, -1.9], [1.2, -1.3], [-3.0, -1.3]], "#5a5e50", lw); p.poly([[-3.0, -1.3], [0.9, -1.3], [0.9, -2.6], [-3.0, -2.6]], "#7a7a62", lw);
  for (const x of [-2.2, 1.6]) p.ell(x, -0.45, 0.45, 0.45, "#2a2a2a", lw); g.restore(); };
/** a white flag on a pole held at h (the hand), the pole up at angle a (deg from vertical), length L px; wave 0-1 the cloth's ripple */
export const whiteFlag = (p: Pen, h: P2, a: number, L: number, wave: number) => { const r = (a * Math.PI) / 180, top: P2 = [h[0] + Math.sin(r) * L, h[1] - Math.cos(r) * L], bot: P2 = [h[0] - Math.sin(r) * L * 0.15, h[1] + Math.cos(r) * L * 0.15];
  p.stroke([bot, top], Math.max(3, L * 0.025), WOOD); const w = L * 0.55, hh = L * 0.36, pts: P2[] = [];
  for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([top[0] + u * w, top[1] + Math.sin(u * 5 + wave * 6) * hh * 0.08 * (0.3 + wave)]); }
  for (let i = 8; i >= 0; i--) { const u = i / 8; pts.push([top[0] + u * w * 0.96, top[1] + hh + Math.sin(u * 5 + wave * 6 + 1) * hh * 0.08 * (0.3 + wave)]); }
  p.poly(pts, "#f6f4ee", Math.max(2, L * 0.012)); };
/** a painted board (picture px): c its middle, w its width; lines of text in dark paint; for SCHLOSS ITTER, MAI 1945, 7 MAI */
export const board = (g: CanvasRenderingContext2D, c: P2, w: number, lines: string[], tilt = 0) => { const p = new Pen(g), h = w * (0.22 + 0.2 * lines.length);
  g.save(); g.translate(c[0], c[1]); g.rotate((tilt * Math.PI) / 180); p.poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], "#efe6cc", Math.max(3, w * 0.012));
  g.fillStyle = "#3a2a1e"; g.textAlign = "center"; g.textBaseline = "middle";
  lines.forEach((t, i) => { g.font = `bold ${Math.round(Math.min(w * (i ? 0.13 : 0.15), (w * 1.55) / Math.max(1, t.length)))}px Georgia, serif`; g.fillText(t, 0, -h / 2 + w * 0.17 + i * w * 0.2, w * 0.9); }); g.restore(); };      /* (the lettering always fits inside its board) */
/** an ammunition box (picture px) at c, w wide; lid 0-1 open */
export const ammoBox = (p: Pen, c: P2, w: number, lid: number) => { const h = w * 0.45; p.poly([[c[0] - w / 2, c[1]], [c[0] + w / 2, c[1]], [c[0] + w / 2, c[1] - h], [c[0] - w / 2, c[1] - h]], OLIVE_D, Math.max(2, w * 0.03));
  for (let i = 0; i < 3; i++) p.poly([[c[0] - w * 0.3 + i * w * 0.22, c[1] - h * 0.95], [c[0] - w * 0.2 + i * w * 0.22, c[1] - h * 0.95], [c[0] - w * 0.2 + i * w * 0.22, c[1] - h * 1.1], [c[0] - w * 0.3 + i * w * 0.22, c[1] - h * 1.1]], "#b89a4a", Math.max(1.5, w * 0.02));
  const g = p.g; g.save(); g.translate(c[0] - w / 2, c[1] - h); g.rotate(-lid * 1.9); p.poly([[0, 0], [w, 0], [w, -h * 0.18], [0, -h * 0.18]], OLIVE, Math.max(2, w * 0.03)); g.restore(); };
/** an ammunition clip held at h (design units when drawn in a holder's space), its brass rounds */
export const clip = (p: Pen, h: P2, s = 1) => rot(p, h, -10, s, () => { p.poly([[-14, -6], [14, -6], [14, 6], [-14, 6]], "#7a7a70", 3); for (const x of [-8, 0]) p.poly([[x - 2.5, -6], [x + 2.5, -6], [x + 2, -20], [x - 2, -20]], "#d0aa50", 2); });
/** a tennis racket held at h (design units), its head up at angle a */
export const racket = (p: Pen, h: P2, a: number, s = 1) => rot(p, h, a, s, () => { p.stroke([[0, 0], [0, -46]], 5, "#c8a070"); p.ell(0, -72, 20, 28, null, 5); for (let i = -2; i <= 2; i++) { p.stroke([[i * 7, -98], [i * 7, -46]], 1.2, "#9a9a90"); p.stroke([[-18, -72 + i * 9], [18, -72 + i * 9]], 1.2, "#9a9a90"); } });
/** the guard's field cap lying on the ground (picture px), w wide */
export const lyingCap = (p: Pen, c: P2, w: number, col = "#5e6256") => { const lw = Math.max(2, w * 0.03); p.g.save(); p.g.globalAlpha = 0.35; p.ell(c[0] + w * 0.06, c[1] + w * 0.08, w * 0.56, w * 0.16, "#000", 0); p.g.restore();      /* (a cap lying on its side: its shadow, the band, the soft crown above it, the peak) */
  p.ell(c[0], c[1], w * 0.5, w * 0.17, mixc(col, "#000000", 0.25), lw); p.poly([[c[0] - w * 0.46, c[1] - w * 0.02], [c[0] - w * 0.4, c[1] - w * 0.3], [c[0] + w * 0.38, c[1] - w * 0.34], [c[0] + w * 0.48, c[1] - w * 0.04]], col, lw);
  p.poly([[c[0] + w * 0.3, c[1] + w * 0.02], [c[0] + w * 0.66, c[1] + w * 0.1], [c[0] + w * 0.6, c[1] + w * 0.18], [c[0] + w * 0.24, c[1] + w * 0.12]], "#2a2c28", lw); };
/** keys hanging from a lock at c (picture px), swinging by a (deg) */
export const keys = (p: Pen, c: P2, s: number, a: number) => { p.poly([[c[0] - s * 0.4, c[1] - s * 0.5], [c[0] + s * 0.4, c[1] - s * 0.5], [c[0] + s * 0.4, c[1] + s * 0.3], [c[0] - s * 0.4, c[1] + s * 0.3]], "#4a4a4e", Math.max(2, s * 0.06));
  rot(p, [c[0], c[1] + s * 0.1], a, 1, () => { p.ell(0, s * 0.55, s * 0.3, s * 0.3, null, Math.max(2, s * 0.06), 0, 360, 0); for (const k of [-0.25, 0.2]) p.poly([[s * k - s * 0.05, s * 0.8], [s * k + s * 0.05, s * 0.8], [s * k + s * 0.05, s * 1.5], [s * k - s * 0.05, s * 1.5]], "#b8a060", Math.max(1.5, s * 0.04)); }); };
/** a leaf blowing (picture px) */
export const leaf = (p: Pen, c: P2, s: number, a: number) => rot(p, c, a, s, () => p.poly([[-10, 0], [0, -5], [10, 0], [0, 5]], "#8a7a3a", 2));
/** a line of tracer from a to b, k 0-1 along it */
export const tracer = (p: Pen, a: P2, b: P2, k: number, len = 0.12, w = 4) => { if (k < 0 || k > 1) return; const u0 = Math.max(0, k - len), q0: P2 = [a[0] + (b[0] - a[0]) * u0, a[1] + (b[1] - a[1]) * u0], q1: P2 = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; p.stroke([q0, q1], w * 2.2, "rgba(255,170,60,0.45)"); p.stroke([q0, q1], w, "#fff2b0"); };

// ---- v8 props ----
/** the truck with its canvas off (s5: the SS guards stand in its open bed): the cab and chassis as truck(), a low plank side to the bed (its top
 *  1.75 m up), no hoops; c the ground point under its middle, f facing */
export const truckOpen = (p: Pen, c: P2, s: number, f = 1) => { const g = p.g; g.save(); g.translate(c[0], c[1]); g.scale(f * s, s); const lw = 0.05;
  p.poly([[-3.0, -0.45], [2.4, -0.45], [2.4, -1.9], [1.2, -1.9], [1.2, -1.3], [-3.0, -1.3]], "#5a5e50", lw); p.poly([[1.4, -1.85], [2.25, -1.85], [2.25, -1.45], [1.4, -1.45]], "#a8c0c8", 0.04);
  p.poly([[-3.0, -1.3], [0.95, -1.3], [0.95, -1.75], [-3.0, -1.75]], "#6e705a", lw); for (const x of [-2.0, -1.0, 0.0]) p.stroke([[x, -1.32], [x, -1.73]], 0.035, "#3a3a30");
  for (const x of [-2.2, 1.6]) p.ell(x, -0.45, 0.45, 0.45, "#2a2a2a", lw); g.restore(); };
/** the German 88 side-on (s13): its cross platform on the ground, the pedestal, the long barrel raised a little, a wide shield the crew duck
 *  behind (its top 2.3 m up); recoil 0-1; returns the muzzle in picture px */
export const flak88 = (p: Pen, c: P2, s: number, f = 1, o: { recoil?: number } = {}): P2 => { const g = p.g, lw = 0.05, G = "#636759", GD = "#4c5046", a = -0.12, rc = (o.recoil ?? 0) * 0.5;
  g.save(); g.translate(c[0], c[1]); g.scale(f * s, s);
  p.poly([[-2.7, 0], [2.7, 0], [2.5, -0.32], [-2.5, -0.32]], GD, lw); for (const x of [-2.3, 2.3]) p.poly([[x - 0.25, 0], [x + 0.25, 0], [x + 0.2, -0.12], [x - 0.2, -0.12]], "#2e302a", lw);
  p.poly([[-0.45, -0.32], [0.45, -0.32], [0.3, -1.25], [-0.3, -1.25]], G, lw);
  g.save(); g.translate(0, -1.5); g.rotate(a); p.poly([[-1.7, -0.27], [1.3, -0.27], [1.3, 0.27], [-1.7, 0.27]], G, lw); p.poly([[1.1 - rc, -0.11], [5.4 - rc, -0.08], [5.4 - rc, 0.08], [1.1 - rc, 0.11]], GD, lw); p.poly([[5.4 - rc, -0.14], [5.75 - rc, -0.14], [5.75 - rc, 0.14], [5.4 - rc, 0.14]], GD, lw); g.restore();
  p.poly([[-0.55, -0.55], [1.05, -0.55], [1.05, -2.3], [0.85, -2.45], [-0.35, -2.45], [-0.55, -2.3]], G, lw); p.stroke([[-0.45, -2.2], [0.95, -2.2]], 0.04, GD);
  g.restore(); const mx = Math.cos(a) * (5.75 - rc), my = -1.5 + Math.sin(a) * (5.75 - rc); return [c[0] + f * s * mx, c[1] + s * my]; };
/** a tennis ball (s4) */
export const ball = (p: Pen, c: P2, r: number) => { p.ell(c[0], c[1], r, r, "#d8e04a", Math.max(1.5, r * 0.18)); p.arc(c[0] - r * 0.2, c[1], r * 0.8, r * 0.9, -60, 60, Math.max(1, r * 0.12), "#f4f4e8"); };
