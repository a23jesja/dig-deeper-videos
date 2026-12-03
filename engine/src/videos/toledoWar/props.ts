// The Toledo War 1835 (Emu look): the film's own things, drawn in picture px or in a figure's design units over the plates: the two sides'
// lettered flags, the grounded muskets, the signpost, the deputy's star and hat, the map of the disputed strip and its tokens, the surveyors'
// chain, the slate, the warrant and the letters, breath in the cold, the rock's crack and its seam. No blade and no blood are drawn anywhere.
import { INK, poly, line, ell, rrect, glow, shade, typed, squiggles } from "../mincemeat/props";
export { INK, poly, line, ell, rrect, glow, shade, typed, squiggles, armHand, chain, stampTool, stampGrip } from "../mincemeat/props";
export { dutchHat, snow, puff } from "../tulipMania/props";
export type P2 = [number, number];
type G = CanvasRenderingContext2D;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lerp2 = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const rnd = (i: number, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

/** a card with words on it: its middle at c, the letters' height h; it fits its words */
export const card = (g: G, c: P2, txt: string, h: number, ang = 0, col = "#2a2420", paper = "#f2ecd8") => { g.save(); g.translate(c[0], c[1]); g.rotate(ang); g.font = `700 ${Math.round(h * 1.38)}px Georgia, 'Times New Roman', serif`; const w = g.measureText(txt).width + h * 1.1; rrect(g, -w / 2, -h * 0.95, w, h * 1.9, h * 0.14, paper, Math.max(4, h * 0.09)); typed(g, txt, [0, h * 0.06], h, col, 0, "Georgia, 'Times New Roman', serif", 700); g.restore(); };
/** a side's flag on its pole: the pole's foot at f and its top at top (picture px); the cloth w wide flies from the top toward dir, a big
 *  letter on it; up 0 at the pole's foot .. 1 at its top */
export const letterFlag = (g: G, f: P2, top: P2, w: number, letter: string, col: string, t: number, dir = 1, up = 1) => { const lw = Math.max(3, w * 0.03), h = w * 0.62, at = lerp2([f[0], f[1] - h * 1.3], top, up), n = 14;
  line(g, [f, [top[0], top[1] - h * 0.12]], lw * 2.2, INK, "butt"); line(g, [f, [top[0], top[1] - h * 0.12]], lw * 1.1, "#8a6a48", "butt"); ell(g, [top[0], top[1] - h * 0.14], lw * 1.6, lw * 1.6, "#c8a24a", lw * 0.6); if (up < 0) return;
  g.save(); g.translate(at[0], at[1]); g.scale(dir, 1); const yo = (u: number) => Math.sin(u * 6 - t * 8) * h * 0.09 * u; g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; if (i) g.lineTo(u * w, yo(u)); else g.moveTo(0, 0); } for (let i = n; i >= 0; i--) { const u = i / n; g.lineTo(u * w, yo(u) + h); } g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke();
  g.scale(dir, 1); typed(g, letter, [dir * w * 0.5, h * 0.54 + yo(0.5)], h * 0.56, "#f4f0e4", 0, "Georgia, 'Times New Roman', serif", 900); g.restore(); };
/** a musket grounded beside a figure (design units): its butt on the ground at the figure's side, its barrel up past the shoulder; the hand
 *  H holds it at the chest; never raised, never aimed */
export const musket = (g: G, H: P2) => { const x = H[0], top = 352, foot = 978; line(g, [[x, top], [x, foot]], 17, INK, "butt"); line(g, [[x, top + 60], [x, foot]], 10, "#7a5232", "butt"); line(g, [[x, top], [x, top + 300]], 6, "#8a929c", "butt"); poly(g, [[x - 13, foot - 120], [x + 13, foot - 120], [x + 15, foot], [x - 15, foot]], "#6a4428", 4); rrect(g, x - 9, top + 290, 18, 26, 3, "#c8a24a", 3); };
/** a signpost: its foot at f, s px per metre: a post and a board that reads TOLEDO; under it a second board that reads OHIO, hung k 0..1 */
export const signpost = (g: G, f: P2, s: number, k = 0, wob = 0) => { const lw = Math.max(3, s * 0.04), top: P2 = [f[0], f[1] - 2.3 * s]; line(g, [f, top], lw * 3, INK, "butt"); line(g, [f, top], lw * 1.6, "#7a5a3a", "butt");
  const board = (cy: number, txt: string, ang: number, col: string) => { g.save(); g.translate(f[0], cy); g.rotate(ang); g.font = `900 ${Math.round(0.34 * s * 1.38)}px Georgia, 'Times New Roman', serif`; const w = Math.max(1.5 * s, g.measureText(txt).width + 0.3 * s); poly(g, [[-w / 2, -0.26 * s], [w / 2, -0.26 * s], [w / 2 + 0.2 * s, 0], [w / 2, 0.26 * s], [-w / 2, 0.26 * s]], col, lw); typed(g, txt, [0, 0.02 * s], 0.34 * s, "#2a2420", 0, "Georgia, 'Times New Roman', serif", 900); g.restore(); };
  board(f[1] - 1.95 * s, "TOLEDO", -0.02, "#e8dcc0"); if (k > 0) { const u = clamp(k * 1.6), drop = 1 - u * u, bounce = k > 0.62 ? Math.sin((k - 0.62) * 22) * Math.exp(-(k - 0.62) * 9) * 0.1 : 0, y1 = f[1] - 1.36 * s; board(y1 - drop * (y1 + 0.5 * s), "OHIO", 0.03 + bounce + wob, "#f0e2b0"); } };
/** a deputy's star on a coat (design units) */
export const star = (g: G, c: P2, r: number) => { const pts: P2[] = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; pts.push([c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q]); } poly(g, pts, "#d8c05a", 4); };
/** a tall hat lying on its side at c (picture px), w its brim's width, rocked by ang */
export const hatDown = (g: G, c: P2, w: number, ang: number, col = "#1e1a20") => { const lw = Math.max(4, w * 0.035); shade(g, [c[0], c[1] + w * 0.02], w * 0.7, w * 0.12, 0.5); g.save(); g.translate(c[0], c[1]); g.rotate(ang); rrect(g, -w * 0.62, -w * 0.52, w * 0.74, w * 0.5, w * 0.05, col, lw); ell(g, [w * 0.14, -w * 0.27], w * 0.1, w * 0.36, col, lw); ell(g, [w * 0.14, -w * 0.27], w * 0.055, w * 0.24, "#16141a", 0); line(g, [[-w * 0.05, -w * 0.52], [-w * 0.05, -w * 0.02]], lw * 3.4, "#503e2c", "butt"); g.restore(); };

// ---- the map of the disputed strip ----
type UV = [number, number];
/** the map on a sheet: to(u, v) a sheet point's picture place (u east, v north, metres on the sheet), s the picture px per sheet metre:
 *  Lake Erie in the east, MICHIGAN above, OHIO below, two inked border lines a little apart running to the lake: the strip between them */
export const stripMap = (g: G, to: (u: number, v: number) => P2, s: number, o: { names?: boolean } = {}) => { const R = [-0.62, -0.95, 0.62, 0.95], P = (pts: UV[]) => pts.map(([u, v]) => to(u, v)); g.save(); poly(g, [to(R[0], R[1]), to(R[2], R[1]), to(R[2], R[3]), to(R[0], R[3])], "rgba(226,210,164,0.5)");
  poly(g, P([[0.62, 0.5], [0.3, 0.42], [0.2, 0.2], [0.26, 0.02], [0.4, -0.12], [0.62, -0.2]]), "rgba(122,170,196,0.75)", Math.max(2, s * 0.008), "#4a6a82");      // (the lake)
  const A0: UV = [-0.62, 0.3], A1: UV = [0.25, 0.14], B0: UV = [-0.62, 0.04], B1: UV = [0.3, -0.04]; poly(g, P([A0, A1, B1, B0]), "rgba(200,60,50,0.22)");      // (the strip)
  g.setLineDash([s * 0.03, s * 0.018]); line(g, P([A0, A1]), Math.max(3, s * 0.009), "#3a2a6a", "butt"); line(g, P([B0, B1]), Math.max(3, s * 0.009), "#7a2a1e", "butt"); g.setLineDash([]);
  if (o.names !== false) { const name = (txt: string, u: number, v: number, hm: number, col = "#4a3a28") => { const c0 = to(u, v), ex = to(u + 0.1, v), ey = to(u, v - 0.1), a = Math.atan2(ex[1] - c0[1], ex[0] - c0[0]), k = Math.hypot(ey[0] - c0[0], ey[1] - c0[1]) / 0.1; typed(g, txt, c0, hm * k, col, a, "Georgia, 'Times New Roman', serif", 700); };
    name("MICHIGAN", -0.18, 0.62, 0.062); name("OHIO", -0.16, -0.5, 0.075); name("LAKE ERIE", 0.44, 0.18, 0.03, "#3a5a72"); }
  g.restore(); };
/** where the town lies: in the strip, by the lake */
export const TOLEDO_AT: UV = [0.14, 0.09];
/** the town's token on the sheet: a little wooden block with its name on a flag */
export const townToken = (g: G, to: (u: number, v: number) => P2, at: UV, s: number, lift = 0) => { const c = to(at[0], at[1]), w = 0.11 * s, lw = Math.max(3, s * 0.007); shade(g, [c[0] + w * 0.1, c[1] + w * 0.16], w * 0.8, w * 0.3, 0.45 * (1 - 0.6 * clamp(lift / (0.3 * s)))); g.save(); g.translate(c[0], c[1] - lift);
  poly(g, [[-w * 0.5, 0], [w * 0.5, 0], [w * 0.5, -w * 0.5], [0, -w * 0.9], [-w * 0.5, -w * 0.5]], "#c8322a", lw); rrect(g, -w * 0.12, -w * 0.34, w * 0.24, w * 0.34, 2, "#5a2a1e", lw * 0.6); line(g, [[w * 0.3, -w * 0.6], [w * 0.3, -w * 1.7]], lw * 1.2, "#3a2a1e");
  g.font = `900 ${Math.round(w * 0.42 * 1.38)}px Georgia, 'Times New Roman', serif`; const tw = g.measureText("TOLEDO").width + w * 0.3; rrect(g, w * 0.3, -w * 1.74, tw, w * 0.7, 3, "#f2ecd8", lw * 0.8); typed(g, "TOLEDO", [w * 0.3 + tw / 2, -w * 1.37], w * 0.42, "#2a2420", 0, "Georgia, 'Times New Roman', serif", 900); g.restore(); };
/** a gold star token on the sheet (a new state), dropping in from above by lift */
export const starToken = (g: G, to: (u: number, v: number) => P2, at: UV, s: number, lift = 0) => { const c = to(at[0], at[1]), r = 0.075 * s; shade(g, [c[0] + r * 0.1, c[1] + r * 0.2], r * 1.1, r * 0.5, 0.45 * (1 - 0.6 * clamp(lift / (0.3 * s)))); const pts: P2[] = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; pts.push([c[0] + Math.cos(a) * q, c[1] - lift + Math.sin(a) * q]); } poly(g, pts, "#e8c24a", Math.max(3, s * 0.007)); };

// ---- small things ----
/** a sheet of paper in a hand (design units): its middle at c; a red seal or a word */
export const sheet = (g: G, c: P2, w: number, ang = 0, mark: string | null = null) => { const h = w * 1.3; g.save(); g.translate(c[0], c[1]); g.rotate(ang); poly(g, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], "#f4ecd4", 5); squiggles(g, -w * 0.36, -h * 0.32, w * 0.72, 5, h * 0.12, h * 0.03, 8); ell(g, [w * 0.24, h * 0.34], w * 0.09, w * 0.09, "#a8281e", 3); if (mark) { g.rotate(-0.2); typed(g, mark, [0, h * 0.02], w * 0.112, "#b8281e", 0, "Arial, sans-serif", 900); } g.restore(); };
/** a breath in the cold from a mouth at m (design units): k 0..1 */
export const breath = (g: G, m: P2, k: number, dir = 1, off = 30) => { if (k <= 0 || k >= 1) return; g.save(); g.filter = "blur(5px)"; for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(244,248,255,${0.7 * (1 - k)})`; g.beginPath(); g.arc(m[0] + dir * (off + 90 * k + i * 16), m[1] + 6 - 26 * k - i * 5 * rnd(i, 3), 12 + 16 * k + i * 3, 0, 7); g.fill(); } g.restore(); };
/** a crack running down a rock face from a to b, grown k 0..1, opening on a seam of ore: bright copper beside a dark band, glinting */
export const seam = (g: G, a: P2, b: P2, k: number, t: number) => { if (k <= 0) return; const n = 9, pts: P2[] = []; for (let i = 0; i <= n; i++) { const u = (i / n) * clamp(k * 1.25), q = lerp2(a, b, u); pts.push([q[0] + (i % 2 ? 1 : -1) * 26 * (0.4 + rnd(i, 5)), q[1]]); }
  const open = clamp((k - 0.45) / 0.55), L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (open > 0) { const wd = L * 0.09 * open, left = pts.map((q) => [q[0] - wd, q[1]] as P2), right = pts.map((q) => [q[0] + wd, q[1]] as P2).reverse(); poly(g, [...left, ...right], "#c8742a", 0); poly(g, [...pts.map((q) => [q[0] + wd * 0.2, q[1]] as P2), ...right], "#3a3238", 0); line(g, left, Math.max(4, L * 0.012), INK); line(g, right.slice().reverse(), Math.max(4, L * 0.012), INK);
    for (let i = 0; i < 5; i++) { const q = lerp2(a, b, 0.15 + 0.17 * i), tw = 0.5 + 0.5 * Math.sin(t * 7 + i * 2.1); glow(g, [q[0] - wd * 0.5, q[1]], 60 * open, 60 * open, 1.2 * tw * open, "255,206,130"); } }
  else line(g, pts, Math.max(5, L * 0.014), INK); };
/** bits of rock and dust jumping from a crack at c: k 0..1 */
export const chips = (g: G, c: P2, r: number, k: number) => { if (k <= 0 || k >= 1) return; for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.1 + 0.8 * rnd(i, 7)), v = r * (0.5 + rnd(i, 8)); poly(g, [[-8, -6], [8, -5], [6, 7], [-7, 6]].map(([x, y]) => [c[0] + Math.cos(a) * v * k + x, c[1] + Math.sin(a) * v * k + r * 1.2 * k * k + y] as P2), "#8a8c8a", 3); } };
/** leaves and twigs clipped off above, drifting down past c: k 0..1 */
export const leaves = (g: G, c: P2, r: number, k: number) => { if (k <= 0 || k >= 1) return; for (let i = 0; i < 8; i++) { const x = c[0] + (rnd(i, 11) - 0.5) * r * 2 + Math.sin(k * 9 + i) * 18, y = c[1] + r * 1.6 * k * (0.6 + 0.6 * rnd(i, 12)); g.save(); g.translate(x, y); g.rotate(k * 6 + i); ell(g, [0, 0], 14, 6, i % 3 ? "#5a8a3e" : "#7a6a3a", 2.5); g.restore(); } };
