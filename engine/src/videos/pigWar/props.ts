// The Pig War: props and effects in the Emu toon style (ink outlines), picture px unless said otherwise. Ships are rigid side views
// (as Castle Itter's tanks and trucks); their parts move only as wholes (a port lid on its hinge, a gun on its carriage line).
import { Pen, INK, GOLD } from "../emu/toon";
import type { P2 } from "./engine";

const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (u: number) => { const x = clamp(u); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const WOOD = "#8a5a32", WOOD_D = "#5a3a20", IRON = "#3a3c42", PAPER = "#f2e6c8", SKINH = "#ffdcbc";

/** the Union Jack (1801) in a w x h box at (x, y) top-left, waving by t (0 = flat): blue field, white saltire, red saltire, white cross, red cross */
export const unionJack = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t = 0, amp = 0.05, unit = 1) => {
  g.save(); g.translate(x, y); const wv = (u: number) => Math.sin(t * 9 + u * 5) * h * amp * u;
  const path = () => { g.beginPath(); g.moveTo(0, 0); for (let i = 1; i <= 10; i++) g.lineTo((i / 10) * w, wv(i / 10)); for (let i = 10; i >= 0; i--) g.lineTo((i / 10) * w, h + wv(i / 10)); g.closePath(); };
  path(); g.save(); g.clip(); g.fillStyle = "#1f3a7a"; g.fillRect(-5, -h, w + 10, 3 * h);
  const line = (a: P2, b: P2, lw: number, col: string) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(a[0], a[1] + wv(a[0] / w)); g.lineTo(b[0], b[1] + wv(b[0] / w)); g.stroke(); };
  line([0, 0], [w, h], h * 0.2, "#fbfaf4"); line([w, 0], [0, h], h * 0.2, "#fbfaf4"); line([0, 0], [w, h], h * 0.07, "#c8202c"); line([w, 0], [0, h], h * 0.07, "#c8202c");
  g.strokeStyle = "#fbfaf4"; g.lineWidth = h * 0.33; g.beginPath(); g.moveTo(w / 2, -h); g.lineTo(w / 2, 2 * h); g.stroke(); line([0, h / 2], [w, h / 2], h * 0.33, "#fbfaf4");
  g.strokeStyle = "#c8202c"; g.lineWidth = h * 0.2; g.beginPath(); g.moveTo(w / 2, -h); g.lineTo(w / 2, 2 * h); g.stroke(); line([0, h / 2], [w, h / 2], h * 0.2, "#c8202c");
  g.restore(); path(); g.strokeStyle = INK; g.lineWidth = Math.max(2 * unit, h * 0.06); g.stroke(); g.restore(); };
/** the US flag (1859): red and white stripes, a blue canton with white stars, waving by t */
export const usFlag = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t = 0, amp = 0.05, unit = 1) => {
  g.save(); g.translate(x, y); const wv = (u: number) => Math.sin(t * 9 + u * 5) * h * amp * u;
  const strip = (y0: number, y1: number, u0: number, u1: number, col: string) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 8; i++) { const u = lerp(u0, u1, i / 8); g.lineTo(u * w, y0 + wv(u)); } for (let i = 8; i >= 0; i--) { const u = lerp(u0, u1, i / 8); g.lineTo(u * w, y1 + wv(u)); } g.closePath(); g.fill(); };
  for (let k = 0; k < 7; k++) strip((k * 2 * h) / 13, ((k * 2 + 1) * h) / 13, 0, 1, "#c8202c");
  for (let k = 0; k < 6; k++) strip(((k * 2 + 1) * h) / 13, ((k * 2 + 2) * h) / 13, 0, 1, "#fbfaf4");
  strip(0, (7 * h) / 13, 0, 0.42, "#1f3a7a"); g.fillStyle = "#fbfaf4"; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const u = 0.04 + c * 0.065; g.beginPath(); g.arc(u * w, (r + 0.6) * (7 * h / 13) / 4.2 + wv(u), Math.max(1.2 * unit, h * 0.022), 0, 7); g.fill(); }
  g.beginPath(); g.moveTo(0, 0); for (let i = 1; i <= 10; i++) g.lineTo((i / 10) * w, wv(i / 10)); for (let i = 10; i >= 0; i--) g.lineTo((i / 10) * w, h + wv(i / 10)); g.closePath(); g.strokeStyle = INK; g.lineWidth = Math.max(2 * unit, h * 0.06); g.stroke(); g.restore(); };
/** a flagpole from foot to top (picture), its halyard down the pole; the flag's top-left at height u (0 the foot's flag place, 1 the top); kind "uk" | "us" */
export const flagPole = (g: CanvasRenderingContext2D, foot: P2, top: P2, u: number, kind: "uk" | "us", fw: number, t: number, haulY?: number, haulTo?: P2) => {
  const p = new Pen(g), pw = Math.max(3, fw * 0.035); p.poly([[foot[0] - pw, foot[1]], [foot[0] + pw, foot[1]], [top[0] + pw * 0.6, top[1]], [top[0] - pw * 0.6, top[1]]], "#d8d0c0", Math.max(2, pw * 0.5)); p.ell(top[0], top[1], pw * 1.4, pw * 1.4, GOLD, Math.max(2, pw * 0.4));
  const fh = fw * 0.55, yTop = lerp(foot[1] - (foot[1] - top[1]) * 0.12, top[1] + pw * 2, u), xAt = (y: number) => lerp(foot[0], top[0], (foot[1] - y) / (foot[1] - top[1]));
  g.save(); g.strokeStyle = "#2a2a30"; g.lineWidth = Math.max(1.5, pw * 0.4); g.beginPath(); g.moveTo(xAt(top[1]) + pw * 1.6, top[1]); g.lineTo(xAt(yTop) + pw * 1.6, yTop); g.moveTo(xAt(top[1]) + pw * 2.2, top[1]); if (haulTo) { g.lineTo(haulTo[0], haulTo[1]); } else g.lineTo(xAt(foot[1]) + pw * 2.2, haulY ?? foot[1] - 40); g.stroke(); g.restore();      if (!haulTo) { const cy = haulY ?? foot[1] - 40, cx = xAt(cy); p.poly([[cx - pw, cy - pw * 0.6], [cx + pw * 3.2, cy - pw * 0.6], [cx + pw * 3.2, cy + pw * 0.6], [cx - pw, cy + pw * 0.6]], "#3a3a40", Math.max(1.5, pw * 0.3)); }      // (the halyard made fast at a cleat on the pole, never ending in mid-air)      // (the halyard: up to the truck, down to the flag, and the hauling part down the pole)
  (kind === "uk" ? unionJack : usFlag)(g, xAt(yTop) + pw, yTop, fw, fh, t, 0.06); };
/** a frigate seen side-on, bow to the right if f = 1: c the waterline's middle, s px per metre; ports 0-1 each (lids swung up), guns 0-1 (run out) */
export const frigate = (g: CanvasRenderingContext2D, c: P2, s: number, f: 1 | -1, o: { ports?: number[]; guns?: number; wake?: number; t?: number } = {}) => {
  g.save(); g.translate(c[0], c[1]); g.scale(s * f, s); const p = new Pen(g), lw = 0.18, L = 46, t = o.t ?? 0;
  if ((o.wake ?? 0) > 0) { g.save(); g.globalAlpha = 0.9 * (o.wake ?? 0); for (let i = 0; i < 5; i++) { const x = L / 2 + 1 + i * 0.9, h = (2.4 - i * 0.4) * (0.7 + 0.3 * Math.sin(t * 12 + i)); p.ell(x, -0.2 - h * 0.4, 1.2, h * 0.5, "#f4f8fb", lw * 0.8); } p.ell(-L / 2 - 3, 0.2, 7, 0.5, "#dfeaf2", 0); g.restore(); }      // (the bow wave and spray, the wake astern)
  p.poly([[-L / 2, -5.5], [L / 2 - 4, -5.5], [L / 2 + 2, -6.8], [L / 2 - 1, 0.4], [-L / 2 + 2, 0.4], [-L / 2 - 1.5, -6.2]], "#1d1a20", lw * 1.2);      // (the hull, black)
  p.poly([[-L / 2 + 0.5, -4.2], [L / 2 - 2.5, -4.2], [L / 2 - 2.2, -3.0], [-L / 2 + 1.0, -3.0]], "#ece4cc", lw * 0.6);      // (the gun deck's white band)
  const n = 9, ports = o.ports ?? [], guns = o.guns ?? 0;
  for (let k = 0; k < n; k++) { const x = -L / 2 + 6 + k * ((L - 12) / (n - 1)), op = ease(ports[k] ?? 0);
    p.poly([[x - 0.7, -4.15], [x + 0.7, -4.15], [x + 0.7, -3.05], [x - 0.7, -3.05]], "#0c0a0e", 0);      // (the port, dark)
    if (op > 0.05) { const run = ease(guns); p.poly([[x - 0.18 + run * 0.0, -3.8], [x + 0.18, -3.8], [x + 0.14, -3.4 + 0], [x - 0.14, -3.4]], IRON, 0); p.ell(x, -3.6, 0.32, 0.32, IRON, lw * 0.4); p.ell(x, -3.6 + 0, 0.18 + 0.12 * run, 0.18 + 0.12 * run, "#050406", 0); }      // (the gun's muzzle in the port, growing as it runs out toward us)
    g.save(); g.translate(x, -4.15); g.rotate(-rad(100) * op); p.poly([[-0.7, 0], [0.7, 0], [0.7, 1.1], [-0.7, 1.1]], "#b8262c", lw * 0.5); g.restore(); }      // (the red port lid, hinged at its top edge, swung up)
  for (const [mx, h] of [[-12, 30], [3, 34], [16, 26]] as [number, number][]) { p.poly([[mx - 0.3, -5.5], [mx + 0.3, -5.5], [mx + 0.2, -5.5 - h], [mx - 0.2, -5.5 - h]], "#4a3426", lw * 0.6);
    for (const [yy, ww] of [[0.3, 7.5], [0.58, 6.2], [0.82, 4.6]] as [number, number][]) { const y = -5.5 - h * yy; p.poly([[mx - ww, y], [mx + ww, y], [mx + ww * 0.92, y + h * 0.22], [mx - ww * 0.92, y + h * 0.22]], "#f2ecdc", lw * 0.6); } }      // (three masts, square sails set)
  p.stroke([[L / 2 + 2, -6.8], [L / 2 + 10, -14]], lw * 1.4, "#4a3426");      // (the bowsprit)
  p.stroke([[-L / 2 + 0.6, -6.0], [-L / 2 + 0.6, -12.6]], lw * 0.8, "#4a3426"); g.save(); g.translate(-L / 2 + 0.6, -12.6); g.scale(-1, 1); unionJack(g, 0, 0, 3.6, 2.1, t, 0.08, 1 / s); g.restore();      // (the ensign on its staff at her stern, streaming aft)
  g.restore(); };
/** a side-paddle steamer side-on (US Army transport): c the waterline's middle, s px per metre, f its heading; paddle turning by t */
export const steamer = (g: CanvasRenderingContext2D, c: P2, s: number, f: 1 | -1, t: number, smoke = 1) => {
  g.save(); g.translate(c[0], c[1]); g.scale(s * f, s); const p = new Pen(g), lw = 0.16, L = 30;
  p.poly([[-L / 2, -2.6], [L / 2 - 2, -2.6], [L / 2 + 1.2, -3.4], [L / 2 - 1, 0.3], [-L / 2 + 1, 0.3]], "#26262c", lw * 1.2);      // (the hull)
  p.poly([[-L / 2 + 3, -2.6], [L / 2 - 6, -2.6], [L / 2 - 6, -5.0], [-L / 2 + 3, -5.0]], "#ece4d4", lw);      // (the deckhouse)
  for (let k = 0; k < 6; k++) p.ell(-L / 2 + 5 + k * 3.2, -3.8, 0.45, 0.45, "#2a3040", lw * 0.4);
  p.ell(-1, -2.4, 3.6, 3.6, "#b8262c", lw);      // (the paddle box)
  g.save(); g.translate(-1, -2.4); g.rotate(t * 3); for (let k = 0; k < 8; k++) { g.rotate(Math.PI / 4); p.stroke([[0, 0], [0, 3.0]], lw * 0.8, "#5a2a1e"); } g.restore();
  p.poly([[2.2, -5.0], [3.6, -5.0], [3.4, -11.5], [2.4, -11.5]], "#1d1a20", lw);      // (the funnel)
  if (smoke > 0) for (let k = 0; k < 6; k++) { const u = ((t * 0.6 + k / 6) % 1); g.save(); g.globalAlpha = 0.5 * (1 - u) * smoke; p.ell(2.9 - u * 9, -12.5 - u * 5, 1.2 + u * 2.5, 1.0 + u * 2, "#9a9aa0", 0); g.restore(); }      // (smoke drifting astern)
  p.stroke([[-L / 2 + 0.5, -2.6], [-L / 2 + 0.5, -9]], lw, "#4a3426"); g.save(); g.translate(-L / 2 + 0.5, -9); g.scale(-1, 1); usFlag(g, 0, 0, 3.6, 2.1, t, 0.08, 1 / s); g.restore();      // (the stars and stripes on her stern staff, streaming aft)
  g.restore(); };
/** a paper bill held at h: "$100" in big figures, a seal */
export const bill = (p: Pen, h: P2, s: number, a = 0) => { const g = p.g; g.save(); g.translate(h[0], h[1]); g.rotate(rad(a)); g.scale(s, s);
  p.poly([[-60, -150], [60, -150], [60, -10], [-60, -10]], PAPER, 5); g.fillStyle = "#2a1a10"; g.textAlign = "center"; g.font = "900 46px Georgia, serif"; g.fillText("$100", 0, -72); g.font = "900 16px Georgia, serif"; g.fillText("H.B.C.", 0, -112); p.ell(34, -32, 12, 12, "#b8262c", 3); g.restore(); };
/** a pair of iron handcuffs dangling from the hand at h: two rings and a chain */
export const cuffs = (p: Pen, h: P2, s: number, t: number) => { const g = p.g, sw = Math.sin(t * 7) * 0.25; g.save(); g.translate(h[0], h[1]); g.rotate(sw); g.scale(s, s);
  p.stroke([[0, 0], [0, 40]], 7, IRON); for (let k = 0; k < 3; k++) p.ell(0, 14 + k * 11, 5, 7, null, 3); p.ell(-4, 78, 26, 30, null, 9); p.ell(-4, 78, 26, 30, null, 0); g.strokeStyle = "#7a7a86"; g.lineWidth = 4; g.beginPath(); g.ellipse(-4, 78, 26, 30, 0, 0, 7); g.stroke();
  p.ell(10, 0, 22, 26, null, 9); g.strokeStyle = "#7a7a86"; g.lineWidth = 4; g.beginPath(); g.ellipse(10, 0, 22, 26, 0, 0, 7); g.stroke(); g.restore(); };
/** a spade's blade (iron) on its handle, its tip at q, angle a (deg, 0 = blade pointing down), s px per metre; with a clump of earth on it if load */
export const spade = (p: Pen, q: P2, a: number, s: number, load = 0) => { const g = p.g; g.save(); g.translate(q[0], q[1]); g.rotate(rad(a)); g.scale(s, s);
  p.poly([[-0.03, -0.3], [0.03, -0.3], [0.03, -1.1], [-0.03, -1.1]], WOOD, 0.012);      // (the shaft)
  p.poly([[-0.11, -0.3], [0.11, -0.3], [0.1, -0.04], [0, 0], [-0.1, -0.04]], "#8a8c94", 0.014); p.stroke([[-0.09, -0.27], [0.09, -0.27]], 0.012, "#c8cad0");      // (the blade, its shine)
  if (load > 0) p.ell(0, -0.2, 0.14 * load, 0.09 * load, "#7a5a3a", 0.012);
  g.restore(); };
/** a clump of earth in flight at c (px), r its size, breaking up as u goes 0 -> 1 */
export const dirt = (p: Pen, c: P2, r: number, u: number, seed: number) => { const g = p.g; g.save(); g.globalAlpha = 1 - clamp((u - 0.8) / 0.2);
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + seed, d = r * u * (0.6 + 0.5 * Math.sin(i * 3 + seed)); p.ell(c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d * 0.6, r * (0.5 - 0.04 * i), r * (0.4 - 0.03 * i), i % 2 ? "#7a5a3a" : "#5e4430", Math.max(2, r * 0.08)); } g.restore(); };
/** a slate board on a post (its top's centre at c, w wide) with chalked lines written up to the given letters; wipe 0-1 smears line 1 away */
export const slateBoard = (g: CanvasRenderingContext2D, c: P2, w: number, lines: string[], letters: number, wipe = 0, reveal?: [number, number], erase?: [number, number]) => {      /* (reveal [line, x]: lines before it whole, that line drawn only left of x (picture), later lines not yet; erase [line, x]: that line rubbed out left of x) */ const h = w * 0.7, p = new Pen(g); g.save(); g.translate(c[0], c[1]);
  p.poly([[-w * 0.04, 0], [w * 0.04, 0], [w * 0.04, w * 2.2], [-w * 0.04, w * 2.2]], WOOD, Math.max(3, w * 0.02));      // (the post, into the ground below the frame)
  p.poly([[-w / 2, -h * 0.1], [w / 2, -h * 0.1], [w / 2, h], [-w / 2, h]], "#7a5a32", Math.max(4, w * 0.025)); p.poly([[-w / 2 + w * 0.05, -h * 0.03], [w / 2 - w * 0.05, -h * 0.03], [w / 2 - w * 0.05, h - w * 0.05], [-w / 2 + w * 0.05, h - w * 0.05]], "#2a2e2c", 0);
  g.fillStyle = "#f2f2ea"; g.textAlign = "left"; g.font = `900 ${Math.round(w * 0.14)}px 'Comic Sans MS', 'Segoe Print', sans-serif`; let left = letters;
  if (reveal || erase) { lines.forEach((l, i) => { const x0 = -g.measureText(l).width / 2, y = h * (0.3 + i * 0.32);
      if (reveal && i > reveal[0]) return; g.save();
      if (reveal && i === reveal[0]) { g.beginPath(); g.rect(-w, -h, reveal[1] - c[0] + w, 3 * h); g.clip(); }
      if (erase && i === erase[0]) { g.beginPath(); g.rect(erase[1] - c[0], -h, 2 * w, 3 * h); g.clip(); }
      g.fillText(l, x0, y); g.restore(); }); g.restore(); return; }
  lines.forEach((l, i) => { const show = l.slice(0, Math.max(0, Math.min(l.length, left))); left -= l.length; const x0 = -g.measureText(l).width / 2, y = h * (0.3 + i * 0.32); if (i === 1 && wipe > 0) { g.save(); g.globalAlpha = 1 - wipe; g.fillText(show, x0, y); g.restore(); } else g.fillText(show, x0, y); });
  g.restore(); };
/** the chalk's point after the first n letters of line i on a slateBoard at c, w wide */
export const slateNib = (g: CanvasRenderingContext2D, c: P2, w: number, lines: string[], i: number, n: number): P2 => { const h = w * 0.7; g.save(); g.font = `900 ${Math.round(w * 0.14)}px 'Comic Sans MS', 'Segoe Print', sans-serif`;
  const l = lines[i], x0 = -g.measureText(l).width / 2, x = x0 + g.measureText(l.slice(0, n)).width; g.restore(); return [c[0] + x, c[1] + h * (0.3 + i * 0.32) - w * 0.05]; };
/** a sleeve and a hand coming in from below (picture), the hand at h, len the sleeve's length, ang its tilt; col the sleeve, cuff the turned-back cuff */
export const armIn = (g: CanvasRenderingContext2D, h: P2, len: number, ang: number, col: string, cuff: string, sc = 1) => { const p = new Pen(g); g.save(); g.translate(h[0], h[1]); g.rotate(rad(ang)); g.scale(sc, sc); len = Math.max(len, 3400 / sc);      // (the sleeve always runs on out of the frame: never a forearm ending in mid-picture)
  p.poly([[-95, len], [-70, 70], [70, 70], [105, len]], col, 9); p.poly([[-78, 120], [-70, 52], [72, 52], [82, 120]], cuff, 8); p.ell(0, 0, 58, 52, SKINH, 9); g.restore(); };
/** a little flag token on a wooden base (top-down chart): its base's centre at q, s px per unit; tipped 0-1 (lying on its side) */
export const token = (g: CanvasRenderingContext2D, q: P2, s: number, kind: "uk" | "us", tip = 0, dir = 1) => { g.save(); g.translate(q[0], q[1]); g.rotate(dir * rad(80) * ease(tip)); g.scale(s, s); const p = new Pen(g);
  p.ell(0, 0, 30, 18, "#6a4426", 5); p.stroke([[0, 0], [0, -80]], 6, "#3a2a1a"); (kind === "uk" ? unionJack : usFlag)(g, 0, -80, 60, 36, 0, 0); g.restore(); };
/** the island map (top-down): the sea, Vancouver Island to the west, the mainland to the east, San Juan Island between; 1859 in a corner; a line
 *  through the strait west of the island drawn up to u (Haro Strait, the 1872 ruling) */
export const islandMap = (g: CanvasRenderingContext2D, cx: number, cy: number, w: number, year: string, lineU = 0) => { const h = w * 1.25; g.save(); g.translate(cx, cy);
  g.fillStyle = PAPER; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.fill(); g.stroke();
  g.fillStyle = "#9cc6d8"; g.fillRect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28);
  const land = (pts: P2[]) => { g.fillStyle = "#d9c48a"; g.lineWidth = 6; g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0] * w, q[1] * h) : g.moveTo(q[0] * w, q[1] * h))); g.closePath(); g.fill(); g.stroke(); };
  land([[-0.47, -0.49], [-0.22, -0.49], [-0.25, -0.3], [-0.3, -0.1], [-0.27, 0.1], [-0.34, 0.3], [-0.3, 0.49], [-0.47, 0.49]]);      // (Vancouver Island)
  land([[0.47, -0.49], [0.3, -0.49], [0.32, -0.25], [0.26, -0.05], [0.33, 0.15], [0.28, 0.35], [0.34, 0.49], [0.47, 0.49]]);      // (the mainland)
  land([[-0.08, -0.16], [0.05, -0.2], [0.13, -0.08], [0.1, 0.06], [0.14, 0.16], [0.02, 0.2], [-0.1, 0.1], [-0.12, -0.04]]);      // (San Juan Island)
  g.fillStyle = "#3a2414"; g.textAlign = "center"; g.font = `900 ${Math.round(w * 0.05)}px Georgia, serif`; g.fillText("SAN JUAN", 0.01 * w, 0.0 * h); g.font = `900 ${Math.round(w * 0.075)}px Georgia, serif`; g.fillText(year, 0.3 * w, -0.43 * h + w * 0.05);
  if (lineU > 0) { g.strokeStyle = "#b8262c"; g.lineWidth = 9; g.setLineDash([22, 14]); g.beginPath(); const A: P2 = [-0.17, -0.47], B: P2 = [-0.2, 0.47]; g.moveTo(A[0] * w, A[1] * h); g.lineTo(lerp(A[0], B[0], lineU) * w, lerp(A[1], B[1], lineU) * h); g.stroke(); g.setLineDash([]); }
  g.restore(); };
/** the dispatch (a sheet, c its centre, w wide) with a sketch of a pig on it and a line of writing */
export const dispatch = (g: CanvasRenderingContext2D, c: P2, w: number, a = 0) => { const h = w * 0.72, p = new Pen(g); g.save(); g.translate(c[0], c[1]); g.rotate(rad(a));
  p.poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], PAPER, Math.max(3, w * 0.012));
  g.save(); g.scale(w / 900, w / 900); const lw = 7; g.strokeStyle = "#2a1a10"; g.lineWidth = lw; g.lineCap = "round";      // (the sketch: a pig in ink lines, a potato by its snout)
  g.beginPath(); g.ellipse(-40, 10, 190, 110, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(170, -10, 80, 66, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(248, 0, 22, 34, 0, 0, 7); g.stroke();
  for (const x of [-150, -90, 40, 100]) { g.beginPath(); g.moveTo(x, 100); g.lineTo(x, 170); g.stroke(); } g.beginPath(); g.moveTo(-228, -10); g.bezierCurveTo(-290, -40, -270, -90, -240, -60); g.stroke();
  g.beginPath(); g.moveTo(150, -70); g.lineTo(175, -120); g.lineTo(205, -66); g.stroke(); g.beginPath(); g.arc(188, -22, 7, 0, 7); g.fillStyle = "#2a1a10"; g.fill(); g.beginPath(); g.ellipse(272, 70, 30, 22, 0.3, 0, 7); g.stroke();
  g.font = "900 46px Georgia, serif"; g.textAlign = "center"; g.fillText("THE PIG.", 0, -190); g.restore(); g.restore(); };
/** a document dated 1872 (top-down), the red wax blob at its foot; sealed 0-1 shows the seal's imprint */
export const document1872 = (g: CanvasRenderingContext2D, cx: number, cy: number, w: number, sealed: number) => { const h = w * 1.3, p = new Pen(g); g.save(); g.translate(cx, cy);
  p.poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], PAPER, 8); g.fillStyle = "#2a1a10"; g.textAlign = "center"; g.font = `900 ${Math.round(w * 0.11)}px Georgia, serif`; g.fillText("1872", 0, -h * 0.32);
  g.strokeStyle = "rgba(42,26,16,0.55)"; g.lineWidth = 6; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-w * 0.36, -h * 0.16 + i * h * 0.075); g.lineTo(w * (0.36 - (i === 5 ? 0.25 : 0)), -h * 0.16 + i * h * 0.075); g.stroke(); }
  const sx = w * 0.18, sy = h * 0.32; p.ell(sx, sy, w * 0.11, w * 0.1, "#b8262c", 6); if (sealed > 0) { g.save(); g.globalAlpha = sealed; p.ell(sx, sy, w * 0.07, w * 0.065, "#8a1a20", 4); g.fillStyle = "#f2d0b0"; g.font = `900 ${Math.round(w * 0.06)}px Georgia, serif`; g.fillText("W", sx, sy + w * 0.02); g.restore(); }
  g.restore(); };
/** the Kaiser's spiked helmet (Pickelhaube) standing on a desk: its base's middle at c, w wide */
export const pickelhaube = (p: Pen, c: P2, w: number) => { const g = p.g; g.save(); g.translate(c[0], c[1]); g.scale(w / 100, w / 100);
  p.poly([[-50, 0], [50, 0], [44, -40], [24, -62], [-24, -62], [-44, -40]], "#1a1a1e", 4); p.poly([[-8, -62], [8, -62], [0, -100]], GOLD, 3); p.ell(0, -30, 14, 16, GOLD, 3); p.stroke([[-50, 0], [-62, 6]], 6, "#1a1a1e"); g.restore(); };
/** a longboat on the water side-on (c the waterline's middle, s px per metre, f its heading) */
export const longboat = (p: Pen, c: P2, s: number, f: 1 | -1) => { const g = p.g; g.save(); g.translate(c[0], c[1]); g.scale(s * f, s);
  p.poly([[-2.6, -0.7], [2.4, -0.7], [3.0, -1.0], [2.2, 0.2], [-2.2, 0.2], [-2.8, -0.95]], "#6a4628", 0.08); p.stroke([[-2.6, -0.62], [2.6, -0.62]], 0.06, "#4a3018"); g.restore(); };
/** snow falling over the whole picture (amount a 0-1) */
export const snow = (g: CanvasRenderingContext2D, t: number, a: number, front = 1e9) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.fillStyle = "#fbfcff"; for (let i = 0; i < 70; i++) { const x = ((i * 157) % 1080) + 30 * Math.sin(t * 2 + i), y = ((i * 263 + t * 260) % 1920); if (y > front) continue; g.beginPath(); g.arc(x, y, 5 + (i % 3) * 2, 0, 7); g.fill(); } g.restore(); };      /* (front: flakes only above it, so the snow falls in from the top) */
/** green leaves drifting down (amount a 0-1) */
export const leaves = (g: CanvasRenderingContext2D, t: number, a: number, front = 1e9) => { if (a <= 0) return; const p = new Pen(g); g.save(); g.globalAlpha = a; for (let i = 0; i < 26; i++) { const x = ((i * 211) % 1080) + 50 * Math.sin(t * 2.5 + i), y = ((i * 331 + t * 200) % 1920); if (y > front) continue; g.save(); g.translate(x, y); g.rotate(t * 3 + i); p.ell(0, 0, 16, 8, i % 2 ? "#5f9a46" : "#7ab454", 3); g.restore(); } g.restore(); };
/** the sun crossing the sky and the day dimming to night and back (Blackbeard s6): phase ph (each whole number a full day) */
export const daysPass = (g: CanvasRenderingContext2D, ph: number) => { const u = ph % 1, x = lerp(-120, 1200, u), y = 560 - 420 * Math.sin(Math.PI * u), day = Math.sin(Math.PI * u);
  g.save(); g.fillStyle = `rgba(10,16,48,${(0.42 * (1 - day)).toFixed(3)})`;      /* (the Pig War: a lighter night than Blackbeard's, so the days pass without strobing) */ g.fillRect(0, 0, 1080, 1920);
  if (day < 0.5) { g.globalAlpha = 1 - day * 2; g.fillStyle = "#f4f2e6"; for (let i = 0; i < 30; i++) g.fillRect((i * 337) % 1080, (i * 191) % 700, 5, 5); g.globalAlpha = 1; }
  g.globalAlpha = clamp((day - 0.35) / 0.2); const p = new Pen(g); p.ell(x, y, 70, 70, "#ffd24a", 8); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.28; p.stroke([[x + Math.cos(a) * 90, y + Math.sin(a) * 90], [x + Math.cos(a) * 120, y + Math.sin(a) * 120]], 8, "#ffd24a"); } g.restore(); };
/** a potato lying or rolling (picture): c its centre, r its radius, spin (radians) */
export const potato = (p: Pen, c: P2, r: number, spin = 0) => { const g = p.g; g.save(); g.translate(c[0], c[1]); g.rotate(spin); p.ell(0, 0, r * 1.25, r, "#c9995a", Math.max(2, r * 0.18)); for (const [x, y] of [[-0.35, -0.25], [0.4, 0.15], [0.05, 0.4]] as P2[]) p.dot(x * r, y * r, Math.max(1.2, r * 0.11), "#9c7240"); g.restore(); };
/** a wooden sign on two posts with lines of painted text: its board's centre at c, w wide (board only from the posts' tops up) */
export const signBoard = (g: CanvasRenderingContext2D, c: P2, w: number, lines: string[], postLen: number) => { const p = new Pen(g), h = w * (0.16 + 0.16 * lines.length); g.save(); g.translate(c[0], c[1]);
  for (const sx of [-0.36, 0.36]) p.poly([[sx * w - w * 0.03, 0], [sx * w + w * 0.03, 0], [sx * w + w * 0.03, postLen], [sx * w - w * 0.03, postLen]], WOOD_D, Math.max(3, w * 0.012));
  p.poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], "#efe6d2", Math.max(4, w * 0.014)); g.fillStyle = "#7a1a1a"; g.textAlign = "center"; g.font = `900 ${Math.round(w * 0.105)}px Georgia, serif`;
  lines.forEach((l, i) => g.fillText(l, 0, -h / 2 + w * 0.15 + i * w * 0.15)); g.restore(); };
