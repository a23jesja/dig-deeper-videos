// The Ghost Army: props and effects in the Emu toon's flat style, each outlined like the figures. Things on the ground take their ground
// point c (picture px) and s, the picture px per metre at that point; their shapes are in metres. Effects always come after their cause:
// the film drives every wobble, swell, sag and ring from its cause's time.
import { Pen, INK } from "../emu/toon";
import type { P2 } from "./engine";

const OLIVE = "#6b6a45", OLIVE_D = "#4e4d32", OLIVE_L = "#858458", RUBBER = "#5d5c3e", WHITE = "#f2efe4";
const rad = (d: number) => (d * Math.PI) / 180;
const easeOutBack = (u: number) => { const x = Math.max(0, Math.min(1, u)), c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };

/** how a rubber thing is drawn this frame: wob = the shear of its wobble (signed, about -1..1, from a poke or a pat); infl = 0 a flat heap
 *  of rubber, 1 full (it overshoots a little as it fills); sag = 0 full, 1 collapsed (deflating); dent = a dent at x metres along its side,
 *  0-1 deep; star = 0-1 of the white star painted (left to right, the brush's edge); nets = camouflage nets over it */
export type Rubber = { wob?: number; infl?: number; sag?: number; dent?: [number, number]; star?: number; starX?: number; starY?: number; starR?: number; paint?: { path: P2[]; w: number }; nets?: boolean; col?: string; badge?: number; hatchFit?: boolean };
/** the rubber thing's map from its own metres (x along, y up) to the picture: height from inflation and sag, the sag dipping its middle,
 *  the wobble shearing it about its base (the ground line never moves) */
const rubberMap = (c: P2, s: number, f: number, o: Rubber, half: number) => {
  const u = Math.max(0, o.infl ?? 1), hz = (0.1 + 0.9 * easeOutBack(u)) * (1 - 0.72 * (o.sag ?? 0)), hx = 1.12 - 0.12 * Math.min(1, u) + 0.08 * (o.sag ?? 0), w = o.wob ?? 0;
  return (x: number, y: number): P2 => { const dip = (o.sag ?? 0) * 0.45 * Math.max(0, 1 - (x / half) ** 2) * Math.min(1, y / 1.2) + (1 - Math.min(1, u)) * 0.25 * Math.sin(x * 3.1) * Math.min(1, y);
    const yy = Math.max(0, y * hz - dip), xx = x * hx + w * 0.36 * yy; return [c[0] + f * s * xx * (1 + 0.05 * Math.abs(w)), c[1] - s * yy * (1 - 0.14 * Math.abs(w))]; };
};
/** v12: a point on a rubber thing's own outline (its local metres), where the drawing puts it at this inflation: hoses end on it exactly */
export const rubberPoint = (c: P2, s: number, f: number, o: Rubber, half: number, x: number, y: number): P2 => rubberMap(c, s, f, o, half)(x, y);
/** an M4 Sherman made of rubber, side on, its gun to the right if f = 1 (5.8 m long, 2.7 m high) */
export const tank = (p: Pen, c: P2, s: number, f: 1 | -1, o: Rubber = {}) => {
  const M = rubberMap(c, s, f, o, 3.0), col = o.col ?? RUBBER, lw = Math.max(2, s * 0.045), u = Math.max(0, o.infl ?? 1), sag = o.sag ?? 0;
  const pts = (q: number[][]): P2[] => q.map(([x, y]) => M(x, y));
  // the gun: it droops toward the ground while the tank is flat or sagging, and straightens as it fills
  const droop = rad(-62 * (1 - Math.min(1, u)) - 48 * sag), gb = [0.9, 2.3], gl = 2.7, g1 = [gb[0] + gl * Math.cos(droop), gb[1] + gl * Math.sin(droop)];
  p.line([M(gb[0], gb[1]), M(g1[0], Math.max(0.15, g1[1]))], col, Math.max(3, s * 0.2));
  p.poly(pts([[-2.9, 0.35], [-2.7, 0.0], [2.7, 0.0], [2.95, 0.35], [2.7, 0.92], [-2.7, 0.92]]), OLIVE_D, lw);      // (the track)
  for (let k = 0; k < 5; k++) { const q = M(-2.1 + k * 1.05, 0.42); p.ell(q[0], q[1], s * 0.32 * (0.6 + 0.4 * Math.min(1, u)), s * 0.32 * (0.2 + 0.8 * Math.min(1, u)) * (1 - 0.6 * sag), "#3a3a2a", lw); }      // (road wheels)
  p.poly(pts([[-2.75, 0.9], [2.55, 0.9], [2.95, 1.35], [2.2, 1.95], [-2.45, 1.95], [-2.9, 1.42]]), col, lw);      // (the hull)
  p.poly(pts(o.hatchFit ? [[-1.3, 1.95], [1.0, 1.95], [0.95, 2.4], [0.4, 2.65], [-0.15, 2.65], [-0.75, 2.65], [-1.0, 2.65], [-1.45, 2.35]] : [[-1.3, 1.95], [1.0, 1.95], [0.95, 2.4], [0.4, 2.65], [-1.0, 2.65], [-1.45, 2.35]]), col, lw);      // (the turret; hatchFit: its roof bends through the hatch's own points while it swells (shot 18))
  p.poly(pts(o.hatchFit ? [[-0.75, 2.65], [-0.15, 2.65], [-0.25, 2.84], [-0.65, 2.84]] : [[-0.75, 2.64], [-0.15, 2.64], [-0.25, 2.84], [-0.65, 2.84]]), OLIVE_L, lw);      // (the hatch, on the turret roof through the same map: it never floats)
  if ((o.star ?? 0) > 0) {      // (the white star on the hull, painted left to right: shown only behind the brush's edge)
    const sc = M(o.starX ?? -0.9, o.starY ?? 1.42), r = s * (o.starR ?? 0.42) * Math.min(1, u) * (1 - 0.85 * sag), g = p.g, star: P2[] = Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? r * 0.42 : r; return [sc[0] + rr * Math.cos(a), sc[1] + rr * Math.sin(a)] as P2; });
    g.save(); g.beginPath(); if (o.paint) { for (const q of o.paint.path) { g.moveTo(q[0] + o.paint.w, q[1]); g.arc(q[0], q[1], o.paint.w, 0, 7); } } else { const x0 = sc[0] - r * 1.1 * f, x1 = x0 + f * 2.2 * r * (o.star ?? 0); g.rect(Math.min(x0, x1), sc[1] - r * 1.2, Math.abs(x1 - x0), r * 2.4); } g.clip(); /* (painted: only inside the bristle tip's own path) */ p.poly(star, WHITE, Math.max(1.5, lw * 0.6)); g.restore(); }
  if (o.dent) { const [dx, dd] = o.dent, q = M(dx, 1.4); p.stroke([[q[0] - s * 0.25, q[1] - s * 0.18 * dd], [q[0], q[1] + s * 0.05 * dd], [q[0] + s * 0.25, q[1] - s * 0.18 * dd]], Math.max(1.5, lw * 0.7), OLIVE_D); }      // (the dent: a crease where it was pressed)
  if (o.nets) { const g = p.g; g.save(); g.strokeStyle = "rgba(40,48,28,0.75)"; g.lineWidth = Math.max(1, s * 0.03);      // (a camouflage net draped over it)
    for (let k = -6; k <= 6; k++) { const a = M(k * 0.5 - 0.6, 2.9), b = M(k * 0.5 + 0.6, 0.6), a2 = M(k * 0.5 + 0.6, 2.9), b2 = M(k * 0.5 - 0.6, 0.6); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.moveTo(a2[0], a2[1]); g.lineTo(b2[0], b2[1]); g.stroke(); } g.restore(); }
};
/** a rubber two-and-a-half-ton truck, side on, its cab to the right if f = 1 (6.5 m long, 2.8 m high) */
export const truck = (p: Pen, c: P2, s: number, f: 1 | -1, o: Rubber & { badge?: number } = {}) => {
  const M = rubberMap(c, s, f, o, 3.3), col = o.col ?? OLIVE, lw = Math.max(2, s * 0.045), u = Math.max(0, Math.min(1, o.infl ?? 1)), pts = (q: number[][]): P2[] => q.map(([x, y]) => M(x, y));
  p.poly(pts([[-3.2, 0.7], [3.2, 0.7], [3.2, 1.1], [-3.2, 1.1]]), OLIVE_D, lw);      // (the chassis)
  p.poly(pts([[-3.2, 1.1], [0.9, 1.1], [0.9, 2.8], [-3.2, 2.8]]), "#7a7a52", lw);      // (the canvas-covered bed)
  for (let k = 1; k < 4; k++) { const a = M(-3.2 + k * 1.02, 1.1), b = M(-3.2 + k * 1.02, 2.8); p.stroke([a, b], Math.max(1, lw * 0.5), OLIVE_D); }
  p.poly(pts([[1.1, 1.1], [3.2, 1.1], [3.25, 1.7], [2.6, 1.8], [2.4, 2.5], [1.1, 2.5]]), col, lw);      // (the cab)
  p.poly(pts([[1.35, 1.85], [2.2, 1.85], [2.2, 2.35], [1.35, 2.35]]), "#2a2e30", Math.max(1, lw * 0.6));      // (its window)
  if ((o.badge ?? 0) > 0) { const q = M(1.65, 1.45), g = p.g; g.save(); g.globalAlpha = Math.min(1, o.badge ?? 0); const r = s * 0.24, st: P2[] = Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? r * 0.42 : r; return [q[0] + rr * Math.cos(a), q[1] + rr * Math.sin(a) * u] as P2; }); p.poly(st, WHITE, Math.max(1, lw * 0.5)); g.restore(); }      /* (the stencilled unit marking: a white US star) */      // (the stencilled unit badge on the door)
  for (const x of [-2.4, -1.4, 2.4]) { const q = M(x, 0.5); p.ell(q[0], q[1], s * 0.5 * (0.6 + 0.4 * u), s * 0.5 * (0.25 + 0.75 * u), "#2a2a24", lw); p.dot(q[0], q[1], s * 0.15 * u, "#6a6a5a"); }
};
/** a rubber fighter plane (an L-5 / P-47 shape), side on, its nose to the right if f = 1 (10 m long, 3 m high) */
export const plane = (p: Pen, c: P2, s: number, f: 1 | -1, o: Rubber & { markings?: boolean } = {}) => {
  const M = rubberMap(c, s, f, o, 5.0), lw = Math.max(2, s * 0.04), pts = (q: number[][]): P2[] => q.map(([x, y]) => M(x, y)), col = o.col ?? "#7c7e5a";
  p.poly(pts([[-5, 1.6], [-4.4, 2.9], [-3.9, 2.9], [-3.6, 1.8]]), col, lw);      // (the fin)
  p.poly(pts([[-5, 1.5], [3.6, 1.3], [4.6, 1.6], [4.4, 2.2], [3.2, 2.4], [-4.8, 1.95]]), col, lw);      // (the fuselage)
  p.poly(pts([[0.6, 2.35], [2.2, 2.35], [1.8, 2.75], [1.0, 2.75]]), "#2a2e30", Math.max(1, lw * 0.6));      // (the canopy)
  p.poly(pts([[-1.2, 1.5], [2.4, 1.5], [2.0, 1.25], [-0.9, 1.25]]), "#5e6042", lw);      // (the wing, edge on)
  for (const x of [1.4]) { const a = M(x, 1.3), b = M(x, 0.45); p.stroke([a, b], Math.max(2, s * 0.08), INK); const q = M(x, 0.35); p.ell(q[0], q[1], s * 0.38, s * 0.38 * Math.max(0.05, Math.min(1, o.infl ?? 1)), "#2a2a24", lw); }
  { const a = M(4.64, 2.3), b = M(4.64, 1.0), hb = M(4.6, 1.65); p.stroke([a, b], Math.max(2, s * 0.06), "#3a3a30"); p.dot(hb[0], hb[1], Math.max(2, s * 0.09), "#3a3a30"); }      // (the propeller, on the nose by its hub)
};
/** the flying plane overhead in shot 6: a dark silhouette with no markings at all, seen from below (wings spread), w px wide */
export const flyer = (p: Pen, c: P2, w: number) => { const k = w / 100;
  p.poly([[-50, 0], [50, 0], [52, 6], [-52, 6]].map(([x, y]) => [c[0] + x * k, c[1] + y * k] as P2), "#3a3e44", Math.max(1.5, 2 * k));      // (the wings)
  p.poly([[-6, -24], [6, -24], [5, 30], [-5, 30]].map(([x, y]) => [c[0] + x * k, c[1] + y * k] as P2), "#3a3e44", Math.max(1.5, 2 * k));      // (the fuselage)
  p.poly([[-18, 26], [18, 26], [16, 31], [-16, 31]].map(([x, y]) => [c[0] + x * k, c[1] + y * k] as P2), "#3a3e44", Math.max(1.5, 2 * k)); };      // (the tailplane)
/** the gasoline air compressor on two wheels (1.6 m long, 1.2 m high), shaking by jx metres while it runs; its exhaust at the top right */
export const compressor = (p: Pen, c: P2, s: number, jx = 0, jy = 0): P2 => { const lw = Math.max(2, s * 0.045), cc: P2 = [c[0] + jx * s, c[1] - jy * s];
  p.poly([[-0.8, 0.35], [0.8, 0.35], [0.8, 1.05], [-0.8, 1.05]].map(([x, y]) => [cc[0] + x * s, cc[1] - y * s] as P2), "#7a3a2a", lw);
  p.poly([[-0.6, 1.05], [0.3, 1.05], [0.3, 1.25], [-0.6, 1.25]].map(([x, y]) => [cc[0] + x * s, cc[1] - y * s] as P2), "#5a2a1e", lw);
  p.ell(cc[0] - 0.3 * s, cc[1] - 0.7 * s, 0.22 * s, 0.22 * s, "#9aa0a4", lw); p.stroke([[cc[0] + 0.55 * s, cc[1] - 1.05 * s], [cc[0] + 0.55 * s, cc[1] - 1.45 * s]], Math.max(2, 0.08 * s), "#3a3a3a");
  for (const x of [-0.5, 0.5]) { p.ell(c[0] + x * s, c[1] - 0.25 * s, 0.25 * s, 0.25 * s, "#2a2a24", lw); }
  return [cc[0] + 0.55 * s, cc[1] - 1.45 * s]; };
/** a hose from a to b (picture px), sagging to the ground between them */
export const hose = (p: Pen, a: P2, b: P2, ground: number, w: number) => { const m: P2 = [(a[0] + b[0]) / 2, Math.max(a[1], b[1], ground - 4)]; const pts: P2[] = []; for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push([(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * m[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * m[1] + u * u * b[1]]); } p.line(pts, "#2a2a26", w); };
/** the loudspeaker half-track, side on, facing f (6 m long): its horn on a frame over the back, opening toward -f; returns the cone's centre */
export const halftrack = (p: Pen, c: P2, s: number, f: 1 | -1, shake = 0): P2 => { const lw = Math.max(2, s * 0.045), X = (x: number) => c[0] + f * x * s, Y = (y: number) => c[1] - y * s;
  p.poly([[X(-3), Y(0.05)], [X(-0.4), Y(0.05)], [X(-0.2), Y(0.75)], [X(-3.1), Y(0.75)]], OLIVE_D, lw); for (let k = 0; k < 4; k++) p.ell(X(-2.7 + k * 0.7), Y(0.38), s * 0.27, s * 0.27, "#3a3a2a", lw);      // (the tracks)
  p.ell(X(2.2), Y(0.5), s * 0.5, s * 0.5, "#2a2a24", lw);      // (the front wheel)
  p.poly([[X(-3.1), Y(0.75)], [X(1.4), Y(0.75)], [X(1.6), Y(1.7)], [X(-3.1), Y(1.7)]], OLIVE, lw); p.poly([[X(1.4), Y(0.75)], [X(3.0), Y(0.8)], [X(3.0), Y(1.4)], [X(1.6), Y(1.7)]], OLIVE, lw);      // (the body, the bonnet)
  p.stroke([[X(-1.6), Y(1.7)], [X(-1.6), Y(2.6)]], Math.max(2, s * 0.1), INK);      // (the horn's frame)
  const hc: P2 = [X(-1.6), Y(2.9)], mouth: P2 = [X(-3.0) - f * shake * s * 0.03, Y(2.9)];
  p.poly([[hc[0], hc[1] - s * 0.25], [mouth[0], mouth[1] - s * 0.8], [mouth[0], mouth[1] + s * 0.8], [hc[0], hc[1] + s * 0.25]], "#8a8a6a", lw);      // (the horn)
  p.ell(mouth[0], mouth[1], s * 0.16, s * 0.8, "#2a2a26", lw); p.ell(mouth[0] + f * shake * s * 0.04, mouth[1], s * 0.08, s * 0.32 * (1 + 0.15 * shake), "#5a5a48", Math.max(1, lw * 0.6));      // (the cone shaking in the mouth)
  return mouth; };
/** sound rings spreading from a cone's mouth m toward direction dir (radians), one born every `period` s from t0 while it plays, out to rmax px */
export const rings = (g: CanvasRenderingContext2D, m: P2, dir: number, t: number, t0: number, t1: number, period: number, rmax: number, life = 1.2) => {
  for (let born = t0; born < Math.min(t, t1); born += period) { const k = (t - born) / life; if (k <= 0 || k >= 1) continue; const r = 20 + k * rmax;
    g.save(); g.strokeStyle = `rgba(255,248,220,${(0.85 * (1 - k)).toFixed(3)})`; g.lineWidth = Math.max(2, 9 * (1 - k)); g.beginPath(); g.arc(m[0], m[1], r, dir - 0.7, dir + 0.7); g.stroke(); g.restore(); } };
/** the radio set (picture px, w wide): a box of dials with flickering needles, a big tuning knob turned by `turn` (radians), the microphone
 *  on its own stand on the set; returns the knob's centre (the hand's place) */
export const radio = (p: Pen, c: P2, w: number, t: number, turn: number, mic = true): P2 => { const k = w / 100, X = (x: number) => c[0] + x * k, Y = (y: number) => c[1] + y * k;
  p.poly([[X(-50), Y(-60)], [X(50), Y(-60)], [X(50), Y(10)], [X(-50), Y(10)]], "#5a6044", Math.max(2, 2 * k));
  for (const [dx, ph] of [[-28, 0], [0, 1.7], [28, 3.1]]) { p.ell(X(dx), Y(-40), 11 * k, 11 * k, "#ece6d0", Math.max(1, 1.2 * k)); const a = -Math.PI / 2 + 0.7 * Math.sin(t * 9 + ph) + 0.25 * Math.sin(t * 23 + ph); p.stroke([[X(dx), Y(-40)], [X(dx) + Math.cos(a) * 9 * k, Y(-40) + Math.sin(a) * 9 * k]], Math.max(1, 1.2 * k), "#b8262c"); }
  const kc: P2 = [X(-25), Y(-12)]; p.ell(kc[0], kc[1], 12 * k, 12 * k, "#2a2a26", Math.max(1, 1.5 * k)); p.stroke([kc, [kc[0] + Math.cos(turn - Math.PI / 2) * 10 * k, kc[1] + Math.sin(turn - Math.PI / 2) * 10 * k]], Math.max(1, 1.5 * k), "#d8d0b8");
  if (mic) { p.stroke([[X(-40), Y(-60)], [X(-40), Y(-150)], [X(-58), Y(-176)]], Math.max(2, 1.6 * k), "#2a2a26"); p.ell(X(-62), Y(-184), 7 * k, 11 * k, "#3a3a36", Math.max(1, 1.4 * k)); }      // (the microphone on its stand at the set's near end, bent up to his mouth)
  return kc; };
/** a board on a post (its top centre at c, w wide): TOP SECRET and a calendar page reading 1944 */
export const secretBoard = (p: Pen, c: P2, w: number) => { const g = p.g, k = w / 100; p.stroke([[c[0], c[1]], [c[0], c[1] + 160 * k]], 9 * k, "#5a3e28");
  p.poly([[c[0] - 50 * k, c[1]], [c[0] + 50 * k, c[1]], [c[0] + 50 * k, c[1] + 62 * k], [c[0] - 50 * k, c[1] + 62 * k]], "#a07a4e", 3 * k);
  p.poly([[c[0] - 45 * k, c[1] + 6 * k], [c[0] + 6 * k, c[1] + 6 * k], [c[0] + 6 * k, c[1] + 30 * k], [c[0] - 45 * k, c[1] + 30 * k]], "#f2efe4", 2 * k);
  g.fillStyle = "#b8262c"; g.textAlign = "center"; g.font = `900 ${7.0 * k}px Georgia, serif`; g.fillText("TOP SECRET", c[0] - 19.5 * k, c[1] + 21 * k);
  p.poly([[c[0] + 12 * k, c[1] + 6 * k], [c[0] + 45 * k, c[1] + 6 * k], [c[0] + 45 * k, c[1] + 56 * k], [c[0] + 12 * k, c[1] + 56 * k]], "#f8f6ee", 2 * k);
  p.poly([[c[0] + 12 * k, c[1] + 6 * k], [c[0] + 45 * k, c[1] + 6 * k], [c[0] + 45 * k, c[1] + 18 * k], [c[0] + 12 * k, c[1] + 18 * k]], "#b8262c", 2 * k);
  g.fillStyle = "#2a1a10"; g.font = `900 ${13 * k}px Georgia, serif`; g.fillText("1944", c[0] + 28.5 * k, c[1] + 43 * k); g.font = `700 ${6 * k}px Georgia, serif`; g.fillStyle = "#f8f6ee"; g.fillText("JAN", c[0] + 28.5 * k, c[1] + 15 * k); };
/** a manila folder lying flat (picture px, w wide), its ink stamps shown with their opacity: [text, colour, opacity][] */
export const folder = (p: Pen, c: P2, w: number, inks: [string, string, number][] = []) => { const g = p.g, k = w / 100;
  p.poly([[c[0] - 50 * k, c[1] - 34 * k], [c[0] - 10 * k, c[1] - 34 * k], [c[0] - 4 * k, c[1] - 40 * k], [c[0] + 20 * k, c[1] - 40 * k], [c[0] + 26 * k, c[1] - 34 * k], [c[0] + 50 * k, c[1] - 34 * k], [c[0] + 50 * k, c[1] + 34 * k], [c[0] - 50 * k, c[1] + 34 * k]], "#e2c48a", 2 * k);
  for (const [i, [txt, col, a]] of inks.entries()) { if (a <= 0) continue; g.save(); g.globalAlpha = a; g.translate(c[0], c[1] + (i === 0 ? -6 : 14) * k);      /* (level, as the stamp's face) */ g.strokeStyle = col; g.lineWidth = 2.5 * k; g.strokeRect(-36 * k, -9 * k, 72 * k, 18 * k); g.fillStyle = col; g.textAlign = "center"; g.font = `900 ${11 * k}px Arial, sans-serif`; g.fillText(txt, 0, 4 * k); g.restore(); } };
/** a filing drawer's front in its cabinet (picture px, w wide): pulled out by `out` (0-1); its label card shows `label`; light spills from it */
export const drawer = (p: Pen, c: P2, w: number, out: number, label: string, glow = 0) => { const g = p.g, k = w / 100, dy = out * 36 * k;
  if (out > 0.02) { p.poly([[c[0] - 46 * k, c[1] - 22 * k], [c[0] + 46 * k, c[1] - 22 * k], [c[0] + 46 * k, c[1] - 22 * k + dy], [c[0] - 46 * k, c[1] - 22 * k + dy]], "#3a4438", 2 * k);      // (the drawer's sides as it comes out toward us)
    if (glow > 0) { const gr = g.createRadialGradient(c[0], c[1] - 22 * k, 4 * k, c[0], c[1] - 60 * k, 120 * k); gr.addColorStop(0, `rgba(255,236,170,${(0.9 * glow).toFixed(3)})`); gr.addColorStop(1, "rgba(255,236,170,0)"); g.fillStyle = gr; g.fillRect(c[0] - 140 * k, c[1] - 182 * k, 280 * k, 264 * k); /* (the light's own falloff on every side: no hard edge) */ } }
  const fy = c[1] + dy; p.poly([[c[0] - 50 * k, fy - 24 * k], [c[0] + 50 * k, fy - 24 * k], [c[0] + 50 * k, fy + 24 * k], [c[0] - 50 * k, fy + 24 * k]], "#6a7a6a", 2.5 * k);
  const lw2 = label.length > 5 ? 38 : 14, lh = label.length > 5 ? 19 : 12; p.poly([[c[0] - lw2 * k, fy - (4 + lh) * k], [c[0] + lw2 * k, fy - (4 + lh) * k], [c[0] + lw2 * k, fy - 4 * k], [c[0] - lw2 * k, fy - 4 * k]], "#f2efe4", 1.5 * k);      // (v12: a long label gets a plate wide enough for big letters, readable at 360 px)
  g.fillStyle = "#2a1a10"; g.textAlign = "center"; g.font = `900 ${(label.length > 5 ? 9.5 : 9) * k}px Georgia, serif`; g.fillText(label, c[0], fy - (label.length > 5 ? 7.5 : 7) * k);
  p.poly([[c[0] - 12 * k, fy + 6 * k], [c[0] + 12 * k, fy + 6 * k], [c[0] + 12 * k, fy + 12 * k], [c[0] - 12 * k, fy + 12 * k]], "#c8c0a8", 1.5 * k); };
/** a newspaper held open (picture px, w wide), headline lines of grey */
export const newspaper = (p: Pen, c: P2, w: number) => { const k = w / 100; p.poly([[c[0] - 50 * k, c[1] - 36 * k], [c[0] + 50 * k, c[1] - 36 * k], [c[0] + 50 * k, c[1] + 36 * k], [c[0] - 50 * k, c[1] + 36 * k]], "#efeadc", 2 * k);
  p.stroke([[c[0], c[1] - 36 * k], [c[0], c[1] + 36 * k]], 1.2 * k, "#b8b2a2"); for (let r = 0; r < 6; r++) for (const sx of [-1, 1]) p.stroke([[c[0] + sx * 8 * k, c[1] - 24 * k + r * 9 * k], [c[0] + sx * 44 * k, c[1] - 24 * k + r * 9 * k]], (r === 0 ? 4 : 1.6) * k, "#8a8478"); };
/** a stencil plate held flat against a door (picture px, w wide) with a round badge cut out of it */
export const stencil = (p: Pen, c: P2, w: number) => { const k = w / 100, g = p.g, r = 38 * k; g.save(); g.beginPath(); g.rect(c[0] - 50 * k, c[1] - 50 * k, 100 * k, 100 * k);
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.42 : r; const x = c[0] + rr * Math.cos(a), y = c[1] + rr * Math.sin(a); if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); } g.closePath();
  g.fillStyle = "#c8b88a"; g.fill("evenodd"); g.strokeStyle = INK; g.lineWidth = Math.max(1.5, 2 * k); g.stroke(); g.restore(); };      // (a plate with a star cut out of it: the door shows through the cut)
/** an assault boat on the water, side on (6 m), with `n` soldiers standing in it as small helmeted figures */
export const boat = (p: Pen, c: P2, s: number, f: 1 | -1, n: number) => { const lw = Math.max(1.5, s * 0.05), X = (x: number) => c[0] + f * x * s, Y = (y: number) => c[1] - y * s;
  for (let i = 0; i < n; i++) { const x = -2.0 + i * (4.0 / Math.max(1, n - 1)); p.poly([[X(x - 0.22), Y(0.6)], [X(x + 0.22), Y(0.6)], [X(x + 0.2), Y(1.45)], [X(x - 0.2), Y(1.45)]], OLIVE, lw); p.ell(X(x), Y(1.62), s * 0.17, s * 0.17, "#e8b898", lw); p.ell(X(x), Y(1.72), s * 0.24, s * 0.12, OLIVE_D, lw); }
  p.poly([[X(-3), Y(0.75)], [X(2.6), Y(0.75)], [X(3.1), Y(0.95)], [X(2.7), Y(0.1)], [X(-2.8), Y(0.1)]], "#4a4a3a", lw); };
/** a little bird flapping (picture px, size r), wing phase from t */
export const bird = (p: Pen, c: P2, r: number, t: number) => { const a = Math.sin(t * 22) * 0.9; p.stroke([[c[0] - r, c[1] - r * a * 0.6], [c[0], c[1]], [c[0] + r, c[1] - r * a * 0.6]], Math.max(1.5, r * 0.22), "#2a2a2e"); };
/** a map token, top-down (picture px, s scale): a unit (blue), a balloon tank (green, a little tank), an enemy (grey); a = facing angle */
export const unitToken = (p: Pen, q: P2, s: number, kind: "unit" | "balloon" | "enemy", a = 0) => { const g = p.g; g.save(); g.translate(q[0], q[1]); g.rotate(a); g.scale(s, s);
  if (kind === "balloon") { p.poly([[-16, -10], [16, -10], [16, 10], [-16, 10]], "#5e7a3e", 2.5); p.ell(0, 0, 7, 7, "#4a6230", 2); p.stroke([[0, 0], [20, 0]], 3.5, INK); }
  else { p.poly([[-16, -11], [16, -11], [16, 11], [-16, 11]], kind === "unit" ? "#3a5aa0" : "#7a7a7a", 2.5); p.stroke([[-16, -11], [16, 11]], 2, "#f2efe4"); p.stroke([[16, -11], [-16, 11]], 2, "#f2efe4"); p.stroke([[16, 0], [24, 0]], 3, INK); }
  g.restore(); };
/** a rubber thing's wobble after a poke or a pat at t0 (signed shear): a damped bounce, about 2.4 a second, gone within about 1.3 s */
export const wobAt = (t: number, t0: number, A = 0.8, easeIn = false) => (t < t0 ? 0 : A * Math.exp(-2.8 * (t - t0)) * Math.sin(2 * Math.PI * 2.4 * (t - t0)) * (easeIn ? Math.min(1, ((t - t0) / 0.3) ** 2) : 1));      // (easeIn: no jolt from rest; used by the poke in shots 1 and 24 only, so the other shots stay as approved)
/** v12: the hook's balloon wobble (shots 1 and 24 only): it starts at once, eased in over 0.12 s, slower and softer than wobAt (1.7 Hz), dying out by the shot's end */
export const wobBalloon = (t: number, t0: number, A = 0.45) => (t < t0 ? 0 : A * Math.exp(-2.2 * (t - t0)) * Math.sin(2 * Math.PI * 1.3 * (t - t0)) * Math.min(1, ((t - t0) / 0.04) ** 2));      // (slow and soft: at most about 25 px a frame on the hatch; moving from the frame after the touch)
/** hiss lines from a hole at h (picture px) while k (0-1) runs: short white strokes streaming out along `dir` */
export const hiss = (g: CanvasRenderingContext2D, h: P2, dir: number, k: number, s: number) => { if (k <= 0 || k >= 1) return; g.save(); g.strokeStyle = `rgba(255,255,255,${(0.8 * (1 - k)).toFixed(3)})`; g.lineWidth = Math.max(1.5, s * 0.03);
  for (let i = 0; i < 4; i++) { const a = dir + (i - 1.5) * 0.25, r0 = s * (0.15 + ((k * 3 + i * 0.27) % 1) * 0.6); g.beginPath(); g.moveTo(h[0] + Math.cos(a) * r0, h[1] + Math.sin(a) * r0); g.lineTo(h[0] + Math.cos(a) * (r0 + s * 0.25), h[1] + Math.sin(a) * (r0 + s * 0.25)); g.stroke(); } g.restore(); };
/** a rubber stamp seen from the side (picture px): its face fw wide, the wooden block and knob above, the face's bottom edge centred at c */
export const rubberStamp = (p: Pen, c: P2, fw: number) => { const k = fw / 100; p.poly([[c[0] - 50 * k, c[1] - 6 * k], [c[0] + 50 * k, c[1] - 6 * k], [c[0] + 50 * k, c[1]], [c[0] - 50 * k, c[1]]], "#6a2a22", 2 * k);
  p.poly([[c[0] - 46 * k, c[1] - 22 * k], [c[0] + 46 * k, c[1] - 22 * k], [c[0] + 46 * k, c[1] - 6 * k], [c[0] - 46 * k, c[1] - 6 * k]], "#a07040", 2 * k); p.poly([[c[0] - 6 * k, c[1] - 46 * k], [c[0] + 6 * k, c[1] - 46 * k], [c[0] + 6 * k, c[1] - 22 * k], [c[0] - 6 * k, c[1] - 22 * k]], "#8a5a34", 2 * k); p.ell(c[0], c[1] - 50 * k, 12 * k, 9 * k, "#8a5a34", 2 * k); };
/** an open army truck seen from behind (picture px, s per metre at its tailgate): the tailgate, wheels, and n GIs standing in the open bed */
export const truckRear = (p: Pen, c: P2, s: number, n: number, waveK = -1, t = 0) => { const lw = Math.max(1.5, s * 0.04), X = (x: number) => c[0] + x * s, Y = (y: number) => c[1] - y * s;
  for (let i = 0; i < n; i++) { const x = -0.7 + i * (1.4 / Math.max(1, n - 1)); p.poly([[X(x - 0.22), Y(1.2)], [X(x + 0.22), Y(1.2)], [X(x + 0.2), Y(2.0)], [X(x - 0.2), Y(2.0)]], OLIVE, lw); p.ell(X(x), Y(2.16), s * 0.17, s * 0.17, "#e8b898", lw); p.ell(X(x), Y(2.27), s * 0.24, s * 0.12, OLIVE_D, lw);
    if (i === waveK) { const w = Math.sin(t * 10) * 0.12; p.stroke([[X(x + 0.2), Y(1.85)], [X(x + 0.55 + w), Y(2.1)]], Math.max(2, s * 0.08), OLIVE); p.dot(X(x + 0.55 + w), Y(2.1), s * 0.09, "#e8b898"); } }      // (the wave at shoulder height)
  p.poly([[X(-1.1), Y(0.55)], [X(1.1), Y(0.55)], [X(1.1), Y(1.35)], [X(-1.1), Y(1.35)]], OLIVE, lw); p.stroke([[X(-1.0), Y(0.95)], [X(1.0), Y(0.95)]], Math.max(1, lw * 0.5), OLIVE_D);
  for (const x of [-0.85, 0.85]) p.poly([[X(x - 0.22), Y(0.0)], [X(x + 0.22), Y(0.0)], [X(x + 0.22), Y(0.62)], [X(x - 0.22), Y(0.62)]], "#2a2a24", lw); };
