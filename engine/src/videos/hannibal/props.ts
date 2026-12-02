// Hannibal (batch 2, Short 6): the film's own props and the cast's features the rig has no part for, drawn in code in the Emu toon's manner
// (flat colour, a soft shade, a thick ink outline). Features are drawn from the figure's head (LAST_HEAD: x, y its centre, a, b its half
// width and height, design units), so toon.ts stays unchanged.
import { Pen } from "../emu/toon";
export type P2 = [number, number];
type Head = { x: number; y: number; a: number; b: number };
const INK = "#1b1420";
const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// ---- the cast's features ----
/** Hannibal's helmet crest: red horsehair standing in a ridge over the bronze helmet, front to back (seen from the side as an arc, from the
 *  front as a narrow fan); its tips stir in the wind (w) */
export const crest = (p: Pen, h: Head, f: number, w = 0) => { const u = h.a / 50, g = p.g, top = h.y - h.b * 1.12, side = Math.abs(f), dir = f >= 0 ? 1 : -1;
  const half = (16 + 14 * side) * u, cx = h.x - dir * 6 * u * side, H = 30 * u, pts: P2[] = [];
  for (let i = 0; i <= 12; i++) { const s = i / 12, x = cx + (s - 0.5) * 2 * half, y = top - Math.sin(Math.PI * s) * H - (s > 0.5 ? (s - 0.5) * 8 * u * side : 0) + Math.sin(w * 3 + i) * 1.5 * u; pts.push([x, y]); }
  const base: P2[] = [[cx + half, top + 4 * u], [cx - half, top + 4 * u]];
  p.poly([...pts, ...base], "#b8282a", 4 * u); g.save(); g.strokeStyle = "#7e1416"; g.lineWidth = 1.6 * u;
  for (let i = 1; i < 12; i += 2) { const q = pts[i]; g.beginPath(); g.moveTo(q[0], q[1] + 3 * u); g.lineTo(q[0] - dir * 2 * u, top + 2 * u); g.stroke(); } g.restore();
  p.poly([[cx - half * 0.9, top + 5 * u], [cx + half * 0.9, top + 5 * u], [cx + half * 0.8, top - 1 * u], [cx - half * 0.8, top - 1 * u]], "#c49a44", 2.5 * u); };
/** a cloak hanging behind a figure from its shoulders (drawn before the body), the hem stirring in the wind; k: how far the wind lifts it */
export const cloak = (p: Pen, h: Head, f: number, t: number, col = "#a82a24", k = 0.4, len = 1) => { const u = h.a / 50, sy = h.y + h.b * 1.25, sw = 58 * u, hem = Math.min(790, sy + 280 * u * len), dir = f >= 0 ? 1 : -1, g = p.g;      // (to the knees: his legs and feet below its hem)
  const L: P2 = [h.x - sw, sy], R: P2 = [h.x + sw, sy], pts: P2[] = [L, [h.x - sw * 1.12 - dir * 8 * u, lerp(sy, hem, 0.5)]];
  for (let i = 0; i <= 8; i++) { const s = i / 8, x = lerp(h.x - sw * 1.22, h.x + sw * 1.22, s) - dir * k * 30 * u * (0.5 + 0.5 * Math.sin(t * 4.2 + s * 5)), y = hem + Math.sin(t * 5.3 + s * 7) * 10 * u * (0.4 + k) + (i % 2 ? 6 * u : 0); pts.push([x, y]); }
  pts.push([h.x + sw * 1.12 - dir * 8 * u, lerp(sy, hem, 0.5)], R);
  p.poly(pts, col, 4.5 * u); g.save(); g.strokeStyle = "rgba(60,10,10,0.45)"; g.lineWidth = 3 * u;
  for (const s of [0.3, 0.55, 0.78]) { g.beginPath(); g.moveTo(lerp(L[0], R[0], s), sy + 20 * u); g.lineTo(lerp(h.x - sw * 1.22, h.x + sw * 1.22, s) - dir * k * 20 * u * Math.sin(t * 4.2 + s * 5), hem - 12 * u); g.stroke(); } g.restore(); };
/** the cloak's front: its two edges over the shoulders and a gold brooch at the throat (drawn after the body) */
export const cloakFront = (p: Pen, h: Head, f: number, col = "#a82a24") => { const u = h.a / 50, sy = h.y + h.b * 1.22, dir = f >= 0 ? 1 : -1;
  void col;
  p.ell(h.x + dir * 6 * u, sy + 10 * u, 8 * u, 8 * u, "#e0b84a", 2.5 * u); };
/** a fur over the shoulders: shaggy, behind the body (back) or as a collar in front */
export const fur = (p: Pen, h: Head, col: string, front: boolean, t = 0) => { const u = h.a / 50, sy = h.y + h.b * 1.25, g = p.g;
  if (!front) { const pts: P2[] = [[h.x - 66 * u, sy]]; for (let i = 0; i <= 12; i++) { const s = i / 12; pts.push([lerp(h.x - 80 * u, h.x + 80 * u, s), Math.min(720, sy + 190 * u) + (i % 2 ? 14 * u : 0) + Math.sin(t * 3 + i) * 3 * u]); } pts.push([h.x + 66 * u, sy]); p.poly(pts, col, 4 * u); return; }
  const pts: P2[] = []; for (let i = 0; i <= 14; i++) { const s = i / 14, a = Math.PI * (1.05 - 1.1 * s), r = (i % 2 ? 78 : 66) * u; pts.push([h.x + Math.cos(a) * r, sy + 10 * u + Math.sin(a) * r * 0.45 + (i % 2 ? 10 * u : 0)]); }
  for (let i = 14; i >= 0; i--) { const s = i / 14, a = Math.PI * (1.05 - 1.1 * s); pts.push([h.x + Math.cos(a) * 46 * u, sy - 4 * u + Math.sin(a) * 18 * u]); }
  p.poly(pts, col, 3.5 * u); g.save(); g.strokeStyle = "rgba(30,20,10,0.4)"; g.lineWidth = 2 * u; for (let i = 0; i < 9; i++) { const x = h.x + (i - 4) * 15 * u; g.beginPath(); g.moveTo(x, sy + 8 * u); g.lineTo(x + 3 * u, sy + 22 * u); g.stroke(); } g.restore(); };
/** two fair braids from behind the ears down over the chest */
export const braids = (p: Pen, h: Head, f: number, col: string) => { const u = h.a / 50;
  for (const s of [-1, 1]) { const x0 = h.x + s * h.a * 0.86 + f * 6 * u, y0 = h.y + h.b * 0.2; if (f !== 0 && s === -f) continue;      // (turned: only the near braid shows)
    for (let i = 0; i < 6; i++) p.ell(x0 + s * 3 * u, y0 + i * 15 * u, 8 * u - i * 0.5 * u, 9 * u, col, 2 * u);
    p.ell(x0 + s * 3 * u, y0 + 92 * u, 5 * u, 4 * u, "#7a3a24", 1.8 * u); } };

// ---- held things ----
/** a round shield seen a little from the side: rim, boss; w its width in px, squash 0..1 */
export const shield = (p: Pen, c: P2, w: number, col: string, squash = 0.7) => { p.ell(c[0], c[1], w / 2 * squash, w / 2, col, Math.max(2, w * 0.05)); p.ell(c[0], c[1], w / 2 * squash * 0.78, w / 2 * 0.78, null, Math.max(1.5, w * 0.025)); p.ell(c[0], c[1], w * 0.11 * squash, w * 0.11, "#c49a44", Math.max(1.5, w * 0.03)); };
/** a spear from a (butt) to b (tip): an ash shaft and a bronze leaf blade */
export const spear = (p: Pen, a: P2, b: P2, w: number) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, bl = w * 6;
  p.line([a, [b[0] - ux * bl, b[1] - uy * bl]], "#8a6a44", w); p.poly([[b[0] - ux * bl, b[1] - uy * bl], [b[0] - ux * bl * 0.5 + nx * w * 1.3, b[1] - uy * bl * 0.5 + ny * w * 1.3], b, [b[0] - ux * bl * 0.5 - nx * w * 1.3, b[1] - uy * bl * 0.5 - ny * w * 1.3]], "#c49a44", Math.max(1.5, w * 0.35)); };
/** a bronze bowl of gifts held at chest height between two hands (design units) */
export const bowl = (p: Pen, hL: P2, hR: P2) => { const cx = (hL[0] + hR[0]) / 2, cy = (hL[1] + hR[1]) / 2 - 18, w = Math.max(120, Math.abs(hR[0] - hL[0]) + 24);
  for (let i = 0; i < 6; i++) p.ell(cx - w * 0.3 + i * w * 0.12, cy - 18 - (i % 2) * 8, 16, 14, ["#c8302a", "#e8c050", "#7a9a3a", "#c8302a", "#d88a3a", "#e8c050"][i], 4);      // (fruit and gold in it)
  p.poly([[cx - w / 2, cy - 12], [cx + w / 2, cy - 12], [cx + w * 0.36, cy + 30], [cx - w * 0.36, cy + 30]], "#c4903a", 7); p.ell(cx, cy - 12, w / 2, 9, "#a87a30", 6); p.line([[cx - w * 0.4, cy + 6], [cx + w * 0.4, cy + 6]], "#e0b860", 4, false); };
/** a clay jar (design units) at c, tilted by ang (radians, + pours to the right), size s (its height) */
export const jar = (p: Pen, c: P2, ang: number, s: number) => { const g = p.g; g.save(); g.translate(c[0], c[1]); g.rotate(ang);
  p.poly([[-s * 0.16, -s * 0.5], [s * 0.16, -s * 0.5], [s * 0.12, -s * 0.38], [s * 0.34, -s * 0.12], [s * 0.3, s * 0.3], [s * 0.1, s * 0.5], [-s * 0.1, s * 0.5], [-s * 0.3, s * 0.3], [-s * 0.34, -s * 0.12], [-s * 0.12, -s * 0.38]], "#b8643a", Math.max(2, s * 0.05));
  p.line([[-s * 0.28, -s * 0.05], [s * 0.28, -s * 0.05]], "#e8b080", Math.max(1.5, s * 0.03), false); g.restore(); };
/** where a jar's mouth is, from its centre, tilt and size */
export const jarMouth = (c: P2, ang: number, s: number): P2 => [c[0] + Math.sin(ang) * s * 0.5, c[1] - Math.cos(ang) * s * 0.5];
/** a staff with nine notches cut in it (the days), from a (foot) to b (top) */
export const staff9 = (p: Pen, a: P2, b: P2, w: number) => { p.line([a, b], "#8a6a44", w); const g = p.g; g.save(); g.strokeStyle = INK; g.lineWidth = Math.max(1.5, w * 0.22);
  for (let i = 0; i < 9; i++) { const s = 0.1 + i * 0.075, x = lerp(b[0], a[0], s), y = lerp(b[1], a[1], s); g.beginPath(); g.moveTo(x - w * 0.6, y); g.lineTo(x + w * 0.6, y + w * 0.25); g.stroke(); } g.restore(); };

// ---- the mule ----
/** our own pack mule, side view facing right, in its own design space (ground y = 0, its back at about y = -130, ears to -195); packs on
 *  its back (packs 0..1 how far they have slid off, burst 0..1 split open); legs: "stand" or "brace" (sliding on its haunches) */
export const mule = (g: CanvasRenderingContext2D, o: { packs?: number; legs?: "stand" | "brace" | "none"; head?: number; ear?: number } = {}) => { const p = new Pen(g), B = "#7a6450", D = "#5e4c3c";
  const leg = (x: number, top: number, ang: number, col: string) => { g.save(); g.translate(x, top); g.rotate(ang); p.poly([[-9, 0], [-7, -top - 12], [-10, -top], [10, -top], [7, -top - 12], [9, 0]], col, 5); p.poly([[-10, -top - 12], [10, -top - 12], [11, -top], [-11, -top]], "#2e2620", 4); g.restore(); };
  const lg = o.legs ?? "stand", br = lg === "brace" ? 1 : 0;
  if (lg !== "none") { leg(52, -80, -0.35 * br, D); leg(-48, -78, 0.5 * br, D); leg(66, -80, -0.45 * br, B); leg(-36, -78, 0.6 * br, B); }
  p.poly([[-70, -78], [-76, -118], [-50, -136], [30, -138], [72, -126], [84, -96], [70, -72], [-50, -70]], B, 6);      // (the body)
  p.line([[-74, -112], [-92, -78]], D, 7);      // (the tail)
  g.save(); g.translate(72, -120); g.rotate(-((o.head ?? 0) * Math.PI) / 180);
  p.poly([[-6, 8], [18, -28], [40, -40], [70, -30], [78, -14], [66, -4], [40, 0], [22, 18]], B, 6);      // (the neck and long head)
  const e = (o.ear ?? 0) * 0.3; for (const dx of [26, 36]) p.poly([[dx, -36], [dx - 8 - e * 10, -78], [dx + 4, -40]], D, 4);      // (the long ears)
  p.ell(58, -26, 3.5, 3.5, INK, 0); p.ell(76, -12, 2.2, 2.2, INK, 0); g.restore();
  const k = o.packs ?? 0; g.save(); g.translate(-6 - k * 30, -132 + k * 26); g.rotate(-k * 0.6);
  p.poly([[-44, -6], [40, -6], [46, 30], [-50, 30]], "#b8a070", 5); p.poly([[-40, -30], [34, -30], [38, -4], [-44, -4]], "#9a7a4a", 5); p.line([[-4, -30], [-4, 30]], "#5a4028", 4, false); g.restore(); };

// ---- the map (shot 2) and its tokens ----
/** the parchment map seen from above in a picture quad (TL, TR, BR, BL): the coasts of Spain, Gaul and Italy round the sea, the Alps as
 *  peaks; f maps map units (0..100 x, 0..160 y) into the quad */
export const mapPaper = (g: CanvasRenderingContext2D, f: (q: P2) => P2) => { const p = new Pen(g);
  p.poly([[0, 0], [100, 0], [100, 160], [0, 160]].map((q) => f(q as P2)), "#e8d6aa", 8);
  const land = (pts: P2[], col = "#c8b07a") => { const q = pts.map(f); g.save(); g.beginPath(); q.forEach((v, i) => (i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]))); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 5; g.strokeStyle = "#5a3e26"; g.stroke(); g.restore(); };
  g.save(); const sea = [[0, 0], [100, 0], [100, 160], [0, 160]].map((q) => f(q as P2)); g.beginPath(); sea.forEach((v, i) => (i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]))); g.closePath(); g.fillStyle = "#a8c4c8"; g.fill(); g.restore();
  land([[14, 160], [24, 146], [34, 136], [40, 122], [36, 108], [28, 94], [30, 88], [40, 82], [48, 72], [58, 60], [70, 50], [86, 44], [100, 30], [100, 0], [0, 0], [0, 160]]);      // (Spain and Gaul: one coast round the sea, joined by land)
  land([[70, 50], [80, 52], [86, 66], [92, 84], [100, 98], [100, 114], [92, 108], [84, 96], [76, 82], [70, 66], [64, 56]]);      // (Italy, a boot down the right)
  for (let i = 0; i < 6; i++) { const x = 52 + i * 4.6, y = 52 - Math.sin(i) * 3; const a = f([x - 3, y + 3]), b = f([x, y - 4]), c = f([x + 3, y + 3]); p.poly([a, b, c], i % 2 ? "#f2f2f2" : "#d8d8d8", 4); }      // (the Alps)
  const sp = f([18, 130]), it = f([90, 96]), fs = Math.abs(f([10, 0])[0] - f([0, 0])[0]); g.save(); g.fillStyle = "#5a3e26"; g.font = `900 ${Math.round(fs * 0.9)}px Georgia`; g.textAlign = "center"; g.fillText("SPAIN", sp[0], sp[1]); g.font = `900 ${Math.round(fs * 0.55)}px Georgia`; g.translate(it[0], it[1]); g.rotate(1.0); g.fillText("ITALY", 0, 0); g.restore(); };      // (along the boot)
/** the route the tokens go: Spain, along the coast, over the Alps into Italy (map units), and where along it at u 0..1 */
export const ROUTE: P2[] = [[24, 114], [16, 100], [18, 86], [30, 76], [44, 64], [56, 52], [64, 46], [74, 56], [80, 70]];
export const routeAt = (u: number): P2 => { const n = ROUTE.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i; return [lerp(ROUTE[i][0], ROUTE[i + 1][0], f), lerp(ROUTE[i][1], ROUTE[i + 1][1], f)]; };
/** a carved wooden token: a disc with an elephant or a spear on it */
export const token = (p: Pen, c: P2, r: number, kind: "ele" | "men") => { p.ell(c[0], c[1] + r * 0.18, r, r * 0.92, "#5a3a22", Math.max(2, r * 0.1)); p.ell(c[0], c[1], r, r * 0.92, kind === "ele" ? "#8a2c22" : "#c49a44", Math.max(2, r * 0.1));
  const g = p.g; g.save(); g.fillStyle = "#f2e6c8"; if (kind === "ele") { g.beginPath(); g.ellipse(c[0] - r * 0.1, c[1], r * 0.5, r * 0.32, 0, 0, 7); g.fill(); g.fillRect(c[0] + r * 0.3, c[1] - r * 0.15, r * 0.14, r * 0.55); }
  else { g.fillRect(c[0] - r * 0.06, c[1] - r * 0.6, r * 0.12, r * 1.2); g.beginPath(); g.moveTo(c[0], c[1] - r * 0.8); g.lineTo(c[0] - r * 0.18, c[1] - r * 0.5); g.lineTo(c[0] + r * 0.18, c[1] - r * 0.5); g.fill(); } g.restore(); };
/** a carved stone with the year cut in it */
export const yearStone = (p: Pen, c: P2, w: number, text: string) => { const g = p.g; p.poly([[c[0] - w / 2, c[1] - w * 0.3], [c[0] + w * 0.46, c[1] - w * 0.34], [c[0] + w / 2, c[1] + w * 0.3], [c[0] - w * 0.48, c[1] + w * 0.33]], "#a8a094", Math.max(3, w * 0.03));
  g.save(); g.fillStyle = "#4a443e"; g.font = `900 ${Math.round(w * 0.26)}px Georgia`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, c[0], c[1] + w * 0.02); g.restore(); };

// ---- stones, dust, snow, steam ----
export const stone = (p: Pen, c: P2, r: number, rot: number, seed: number, col = "#8a8278") => { const pts: P2[] = []; for (let i = 0; i < 7; i++) { const a = rot + (i / 7) * Math.PI * 2, rr = r * (0.75 + 0.35 * rnd(seed * 7 + i)); pts.push([c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr * 0.85]); } p.poly(pts, col, Math.max(1.5, r * 0.14)); };
export const dust = (g: CanvasRenderingContext2D, c: P2, r: number, k: number, col = "190,170,140") => { if (k <= 0 || k >= 1) return; g.save(); g.filter = `blur(${Math.max(3, r * 0.18)}px)`;
  for (let i = 0; i < 6; i++) { const a = i * 1.9, rr = r * (0.4 + 0.6 * k) * (0.7 + 0.3 * rnd(i + 5)); g.fillStyle = `rgba(${col},${0.7 * (1 - k)})`; g.beginPath(); g.arc(c[0] + Math.cos(a) * r * 0.6 * k, c[1] + Math.sin(a) * r * 0.3 * k - r * 0.4 * k, rr, 0, 7); g.fill(); } g.restore(); };
/** snow falling across the whole picture, blown sideways by wind (px/s), density n flakes; k 0..1 how far it has begun */
export const snowfall = (g: CanvasRenderingContext2D, T: number, n: number, wind: number, k = 1, near = false) => { g.save();
  for (let i = 0; i < n * k; i++) { const r = rnd(i), s = rnd(i + 99), sz = (near ? 5 : 2.2) + (near ? 6 : 3) * rnd(i + 7), sp = (near ? 260 : 120) + 120 * s;
    const y = ((s * 2200 + T * sp) % 2200) - 140, x = ((r * 1400 + T * wind * (0.7 + 0.6 * s) + 30 * Math.sin(T * 1.3 + i)) % 1400 + 1400) % 1400 - 160;
    g.fillStyle = `rgba(255,255,255,${0.75 + 0.25 * s})`; g.beginPath(); g.arc(x, y, sz, 0, 7); g.fill(); } g.restore(); };
export const steam = (g: CanvasRenderingContext2D, c: P2, r: number, k: number) => { if (k <= 0) return; g.save(); g.filter = `blur(${Math.max(4, r * 0.2)}px)`;
  for (let i = 0; i < 7; i++) { const u = ((k * 1.4 + i / 7) % 1), rr = r * (0.35 + 0.7 * u); g.fillStyle = `rgba(245,245,245,${0.75 * (1 - u) * Math.min(1, k * 3)})`; g.beginPath(); g.arc(c[0] + Math.sin(i * 2.1) * r * 0.5 * u, c[1] - r * 1.6 * u, rr, 0, 7); g.fill(); } g.restore(); };
/** a trumpet blast from the trunk's tip: three short bow lines spreading out along dir (radians), k 0..1 */
export const blast = (g: CanvasRenderingContext2D, tip: P2, dir: number, s: number, k: number) => { if (k <= 0 || k >= 1) return; g.save(); g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineCap = "round";
  for (let i = 0; i < 3; i++) { const d = s * (0.3 + 0.35 * i + 0.5 * k), a0 = dir - 0.45, a1 = dir + 0.45; g.lineWidth = Math.max(3, s * 0.06) * (1 - k * 0.6); g.beginPath(); g.arc(tip[0], tip[1], d, a0, a1); g.stroke(); } g.restore(); };

// ---- the boulder that splits (shots 17, 18) ----
/** a rock's skin inside its outline: a shaded lower side, a lit upper side, pits and a few cracks */
const rockSkin = (g: CanvasRenderingContext2D, pts: P2[], c: P2, r: number) => { g.save(); g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.clip();
  const gr = g.createLinearGradient(c[0] - r, c[1] - 2 * r, c[0] + r * 0.6, c[1]); gr.addColorStop(0, "rgba(255,250,235,0.28)"); gr.addColorStop(0.55, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(20,14,10,0.42)"); g.fillStyle = gr; g.fillRect(c[0] - 2 * r, c[1] - 3 * r, 4 * r, 4 * r);
  for (let i = 0; i < 14; i++) { const x = c[0] + (rnd(i + 70) - 0.5) * 1.7 * r, y = c[1] - r + (rnd(i + 90) - 0.5) * 1.7 * r; g.fillStyle = "rgba(40,30,24,0.28)"; g.beginPath(); g.ellipse(x, y, r * (0.04 + 0.05 * rnd(i + 3)), r * (0.03 + 0.03 * rnd(i + 5)), rnd(i) * 3, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(30,22,18,0.55)"; g.lineWidth = Math.max(2, r * 0.018); for (let i = 0; i < 4; i++) { const x = c[0] + (rnd(i + 30) - 0.5) * 1.2 * r, y = c[1] - r * (0.6 + 1.0 * rnd(i + 33)); g.beginPath(); g.moveTo(x, y); g.lineTo(x + r * 0.18 * (rnd(i + 2) - 0.5), y + r * 0.2); g.lineTo(x + r * 0.08, y + r * 0.36); g.stroke(); } g.restore(); };
/** a huge rounded boulder at its foot's centre c, radius r (px); crack 0..1 the crack running down it, split 0..1 the halves falling apart */
export const boulder = (p: Pen, c: P2, r: number, crack: number, split: number, heat = 0) => { const g = p.g, col = heat > 0 ? `rgb(${Math.round(130 + 60 * heat)},${Math.round(122 - 30 * heat)},${Math.round(112 - 40 * heat)})` : "#827a70";
  const crackPts: P2[] = []; for (let i = 0; i <= 6; i++) crackPts.push([(rnd(i + 40) - 0.5) * r * 0.16, -2 * r + i * r / 3]);
  const arc = (a0: number, a1: number): P2[] => { const o: P2[] = []; for (let i = 0; i <= 12; i++) { const a = a0 + (a1 - a0) * i / 12, rr = r * (0.94 + 0.08 * rnd(Math.round(a * 7) + 300)); o.push([Math.cos(a) * rr * 1.05, -r + Math.sin(a) * rr]); } return o; };
  const half = (s: number): P2[] => s < 0 ? [...crackPts, ...arc(Math.PI / 2, 1.5 * Math.PI)] : [...crackPts, ...arc(Math.PI / 2, -Math.PI / 2)];      // (left: down the crack, round the left side back to the top; right: the same on the right)
  if (split <= 0) { const ring: P2[] = []; for (const s of [-1, 1]) for (let i = 0; i <= 10; i++) { const an = Math.PI / 2 + s * (Math.PI * i / 10), rr = r * (0.94 + 0.08 * rnd(i * 3 + (s > 0 ? 1 : 2))); ring.push([c[0] + Math.cos(an) * rr * 1.05, c[1] - r + Math.sin(an) * -rr]); }
    const ord = [...ring.slice(0, 11), ...ring.slice(11).reverse()]; p.poly(ord, col, Math.max(3, r * 0.045)); rockSkin(g, ord, c, r); }      // (whole: no seam before it cracks)
  else for (const s of [-1, 1]) { g.save(); const pv = s * r * 1.02; g.translate(c[0] + s * r * 0.03 + pv, c[1]); g.rotate(s * split * 0.22); g.translate(-pv, 0); const hp = half(s); p.poly(hp, col, Math.max(3, r * 0.045)); rockSkin(g, hp, [0, 0], r); p.poly(hp, null, Math.max(3, r * 0.045)); g.restore(); }      // (each half tips outward on its own outer foot)
  if (crack > 0 && split <= 0) { g.save(); g.strokeStyle = INK; g.lineWidth = Math.max(3, r * 0.04); g.beginPath(); for (let i = 0; i <= 6 * crack; i++) { const x = c[0] + (rnd(i + 40) - 0.5) * r * 0.16, y = c[1] - 2 * r + i * r / 3; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); g.restore(); } };

// ---- the scroll (shot 19) ----
/** a parchment scroll seen from above between its two rollers at L and R (px), the sheet's height hgt; its words show as it opens */
export const scroll = (g: CanvasRenderingContext2D, L: P2, R: P2, hgt: number) => { const p = new Pen(g), w = R[0] - L[0], cy = (L[1] + R[1]) / 2;
  if (w > 10) { p.poly([[L[0], cy - hgt / 2], [R[0], cy - hgt / 2], [R[0], cy + hgt / 2], [L[0], cy + hgt / 2]], "#ecdcae", 6);
    g.save(); g.beginPath(); g.rect(L[0], cy - hgt / 2, w, hgt); g.clip(); g.fillStyle = "#4a3020"; g.font = `900 ${Math.round(hgt * 0.16)}px Georgia`; g.textAlign = "center"; g.fillText("LIVY", (L[0] + R[0]) / 2, cy - hgt * 0.22);
    g.strokeStyle = "#7a6048"; g.lineWidth = 4; for (let i = 0; i < 5; i++) { const y = cy - hgt * 0.02 + i * hgt * 0.1; g.beginPath(); g.moveTo(L[0] + w * 0.12, y); g.lineTo(R[0] - w * (0.12 + 0.1 * rnd(i)), y); g.stroke(); } g.restore(); }
  for (const q of [L, R]) { p.poly([[q[0] - 14, cy - hgt / 2 - 8], [q[0] + 14, cy - hgt / 2 - 8], [q[0] + 14, cy + hgt / 2 + 8], [q[0] - 14, cy + hgt / 2 + 8]], "#d8c490", 5); p.ell(q[0], cy - hgt / 2 - 14, 9, 9, "#6a4a2a", 4); p.ell(q[0], cy + hgt / 2 + 14, 9, 9, "#6a4a2a", 4); } };

// ---- objects left in the snow (shot 20), the sun (21), the standards (22), the banner (13), the sled (16) ----
export const helmetDown = (p: Pen, c: P2, s: number, tilt: number, snow: number) => { const g = p.g; g.save(); g.translate(c[0], c[1]); g.rotate(tilt);
  p.poly([[-s, 0], [-s * 0.95, -s * 0.5], [-s * 0.6, -s * 0.9], [0, -s], [s * 0.6, -s * 0.9], [s * 0.95, -s * 0.5], [s, 0]], "#b08a3a", Math.max(2, s * 0.08)); p.line([[-s * 1.1, 0], [s * 1.1, 0]], "#8a6a2a", Math.max(2, s * 0.12));
  if (snow > 0) { g.fillStyle = "#f6f8fb"; g.beginPath(); g.ellipse(0, -s * 0.85, s * 0.7 * snow, s * 0.22 * snow, 0, Math.PI, 0); g.fill(); } g.restore(); };
export const sun = (g: CanvasRenderingContext2D, c: P2, r: number) => { g.save(); const gr = g.createRadialGradient(c[0], c[1], 0, c[0], c[1], r * 3); gr.addColorStop(0, "rgba(255,240,190,0.9)"); gr.addColorStop(0.3, "rgba(255,230,160,0.45)"); gr.addColorStop(1, "rgba(255,220,150,0)"); g.fillStyle = gr; g.beginPath(); g.arc(c[0], c[1], r * 3, 0, 7); g.fill(); g.fillStyle = "#fff6d8"; g.beginPath(); g.arc(c[0], c[1], r, 0, 7); g.fill(); g.restore(); };
/** a Roman standard: a pole from foot a, a crossbar with a red hanging banner and a gilt wreath on top; lean (radians) as it topples about its foot */
export const standard = (p: Pen, a: P2, L: number, lean: number) => { const g = p.g; g.save(); g.translate(a[0], a[1]); g.rotate(lean); const w = Math.max(2, L * 0.025);
  p.line([[0, 0], [0, -L]], "#6a4a2a", w); p.line([[-L * 0.16, -L * 0.8], [L * 0.16, -L * 0.8]], "#c49a44", w * 0.9); p.poly([[-L * 0.14, -L * 0.8], [L * 0.14, -L * 0.8], [L * 0.14, -L * 0.56], [0, -L * 0.6], [-L * 0.14, -L * 0.56]], "#a8241e", Math.max(1.5, w * 0.6));
  p.ell(0, -L * 0.94, L * 0.06, L * 0.06, null, Math.max(2, w * 0.8)); g.strokeStyle = "#e0b84a"; g.lineWidth = Math.max(1.5, w * 0.5); g.beginPath(); g.arc(0, -L * 0.94, L * 0.06, 0, 7); g.stroke(); g.restore(); };
/** a banner on a pole: the pole from foot a to top b; the cloth hoisted up the pole to height up (0..1 of its length), waving */
export const banner = (p: Pen, a: P2, b: P2, up: number, t: number, w: number, rope = true) => { const g = p.g, L = Math.hypot(b[0] - a[0], b[1] - a[1]); p.line([a, b], "#6a4a2a", Math.max(3, L * 0.02));
  const y0 = lerp(a[1] - L * 0.12, b[1] + L * 0.04, up), x0 = lerp(a[0], b[0], (a[1] - y0) / (a[1] - b[1])), H = w * 0.62, pts: P2[] = [[x0, y0]];
  for (let i = 1; i <= 6; i++) pts.push([x0 + (w * i) / 6, y0 + Math.sin(t * 6 - i * 0.9) * w * 0.05 * i / 6]); for (let i = 6; i >= 1; i--) pts.push([x0 + (w * i) / 6, y0 + H + Math.sin(t * 6 - i * 0.9) * w * 0.05 * i / 6]); pts.push([x0, y0 + H]);
  p.poly(pts, "#9a2a22", Math.max(2, w * 0.03)); const cx = x0 + w * 0.5, cy = y0 + H * 0.5 + Math.sin(t * 6 - 3) * w * 0.03; p.ell(cx, cy, w * 0.13, w * 0.13, "#e0b84a", Math.max(1.5, w * 0.02));
  if (rope) { g.strokeStyle = "#d8c8a0"; g.lineWidth = Math.max(1.5, L * 0.006); g.beginPath(); g.moveTo(b[0] + 3, b[1]); g.lineTo(a[0] + L * 0.03, a[1] - L * 0.35); g.stroke(); } };
export const sled = (p: Pen, c: P2, s: number, rot: number) => { const g = p.g; g.save(); g.translate(c[0], c[1]); g.rotate(rot);
  p.line([[-s, 0], [s * 0.9, 0], [s * 1.05, -s * 0.15]], "#5a4028", Math.max(3, s * 0.07)); for (const x of [-0.7, 0, 0.7]) p.line([[x * s, 0], [x * s, -s * 0.18]], "#5a4028", Math.max(2, s * 0.05));
  p.poly([[-s * 0.95, -s * 0.18], [s * 0.9, -s * 0.18], [s * 0.8, -s * 0.5], [-s * 0.85, -s * 0.52]], "#b8a070", Math.max(2, s * 0.05)); p.line([[-s * 0.6, -s * 0.52], [s * 0.4, -s * 0.18]], "#5a4028", Math.max(2, s * 0.03), false); g.restore(); };
/** a sword in a hand (design units): its grip at h, the blade pointing along ang (radians, canvas), len its blade's length */
export const sword = (p: Pen, h: P2, ang: number, len: number, col = "#c8ccd2") => { const c = Math.cos(ang), s = Math.sin(ang), n: P2 = [-s, c], w = len * 0.045;
  const b0: P2 = [h[0] + c * len * 0.12, h[1] + s * len * 0.12], tip: P2 = [h[0] + c * len * 1.12, h[1] + s * len * 1.12];
  p.line([[h[0] - c * len * 0.12, h[1] - s * len * 0.12], b0], "#5a3e26", w * 1.6);      // (the grip)
  p.poly([[b0[0] + n[0] * w, b0[1] + n[1] * w], [tip[0] - c * w * 3 + n[0] * w * 0.6, tip[1] - s * w * 3 + n[1] * w * 0.6], tip, [tip[0] - c * w * 3 - n[0] * w * 0.6, tip[1] - s * w * 3 - n[1] * w * 0.6], [b0[0] - n[0] * w, b0[1] - n[1] * w]], col, Math.max(3, w * 0.45));      // (the blade)
  p.line([[b0[0] + n[0] * w * 2.6, b0[1] + n[1] * w * 2.6], [b0[0] - n[0] * w * 2.6, b0[1] - n[1] * w * 2.6]], "#c49a44", w * 1.1);      // (the guard)
  p.dot(h[0], h[1], 15); };
/** an iron crowbar in a hand, pointing along ang */
export const crowbar = (p: Pen, h: P2, ang: number, len: number) => { const c = Math.cos(ang), s = Math.sin(ang); p.line([[h[0] - c * len * 0.25, h[1] - s * len * 0.25], [h[0] + c * len, h[1] + s * len]], "#4a4c50", 12); p.dot(h[0], h[1], 15); };
