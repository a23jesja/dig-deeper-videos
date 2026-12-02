// Eiffel 1925 (Emu look): the film's own props, drawn in code in the Emu toon's manner (flat colour, a thick ink outline). Sizes in px at
// the call. No print but squiggles on the bid, the cheque, the letter and the deed; SOLD and MAI 1925 drawn as marks (the script STOPP).
import { Pen } from "../emu/toon";
export type P2 = [number, number];
const INK = "#1b1420";
const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const squig = (g: CanvasRenderingContext2D, x0: number, y0: number, w: number, lines: number, gap: number, seed: number, lw = 3) => { g.save(); g.strokeStyle = "#5a5560"; g.lineWidth = lw; g.lineCap = "round";
  for (let i = 0; i < lines; i++) { g.beginPath(); const y = y0 + i * gap, L = w * (0.7 + 0.3 * rnd(seed + i)); g.moveTo(x0, y); for (let x = 0; x < L; x += 9) g.lineTo(x0 + x, y + Math.sin((x + seed * 7) * 0.35) * gap * 0.14); g.stroke(); } g.restore(); };
const word = (g: CanvasRenderingContext2D, s: string, c: P2, size: number, col: string, rot = 0, font = "Georgia") => { g.save(); g.translate(c[0], c[1]); g.rotate(rot); g.fillStyle = col; g.font = `900 ${Math.round(size)}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 0, 0); g.restore(); };

/** a sheet of paper (the deed, the bid, the cheque, the letter) at centre c, w x h, turned ang; squiggles; extras drawn by kind */
export const paper = (p: Pen, c: P2, w: number, h: number, ang: number, kind: "deed" | "bid" | "cheque" | "letter", o: { sold?: number; seal?: boolean; seed?: number } = {}) => { const g = p.g; g.save(); g.translate(c[0], c[1]); g.rotate(ang);
  p.poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], kind === "cheque" ? "#e8f0e0" : "#f4eedc", Math.max(2.5, w * 0.012));
  const sd = o.seed ?? 3; squig(g, -w * 0.4, -h * 0.32, w * 0.8, kind === "cheque" ? 3 : 7, h * (kind === "cheque" ? 0.2 : 0.09), sd, Math.max(2, w * 0.008));
  if (kind === "deed") { g.save(); g.strokeStyle = "#8a6a3a"; g.lineWidth = Math.max(2, w * 0.01); g.strokeRect(-w * 0.45, -h * 0.45, w * 0.9, h * 0.9); g.restore(); }
  if ((o.sold ?? 0) > 0) { g.save(); g.globalAlpha = Math.min(1, o.sold!); g.strokeStyle = "#c22a2a"; g.lineWidth = Math.max(3, w * 0.02); g.strokeRect(-w * 0.3, h * 0.05, w * 0.6, h * 0.24); word(g, "SOLD", [0, h * 0.17], h * 0.17, "#c22a2a", -0.08, "Arial"); g.restore(); }      // (the red SOLD stamp mark)
  if (o.seal) { p.ell(w * 0.28, h * 0.3, w * 0.1, w * 0.1, "#b0282a", Math.max(2, w * 0.012)); p.ell(w * 0.28, h * 0.3, w * 0.05, w * 0.05, null, Math.max(1.5, w * 0.008)); }      // (a red wax seal)
  g.restore(); };
/** a deed torn in two: each half at its own centre and turn (the tear line ragged) */
export const deedHalf = (p: Pen, c: P2, w: number, h: number, ang: number, left: boolean, seed = 5) => { const g = p.g; g.save(); g.translate(c[0], c[1]); g.rotate(ang);
  const edge: P2[] = []; for (let i = 0; i <= 10; i++) edge.push([(rnd(seed + i) - 0.5) * w * 0.06, -h / 2 + (h * i) / 10]);
  const pts: P2[] = left ? [[-w / 2, -h / 2], ...edge, [-w / 2, h / 2]] : [[w / 2, -h / 2], ...edge, [w / 2, h / 2]];
  p.poly(pts, "#f4eedc", Math.max(2.5, w * 0.012)); g.save(); g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.clip(); squig(g, -w * 0.4, -h * 0.32, w * 0.8, 7, h * 0.09, 3, Math.max(2, w * 0.008));
  g.strokeStyle = "#c22a2a"; g.lineWidth = Math.max(3, w * 0.02); g.strokeRect(-w * 0.3, h * 0.05, w * 0.6, h * 0.24); g.restore(); g.restore(); };
/** a rubber stamp: a wooden knob and handle over a base, its foot at c (the stamp's face), tipped ang */
export const stamp = (p: Pen, c: P2, s: number, ang = 0) => { const g = p.g; g.save(); g.translate(c[0], c[1]); g.rotate(ang);
  p.poly([[-s * 0.45, 0], [s * 0.45, 0], [s * 0.45, -s * 0.22], [-s * 0.45, -s * 0.22]], "#3a2a22", Math.max(2, s * 0.05)); p.poly([[-s * 0.5, -s * 0.22], [s * 0.5, -s * 0.22], [s * 0.5, -s * 0.34], [-s * 0.5, -s * 0.34]], "#8a5a32", Math.max(2, s * 0.05));
  p.poly([[-s * 0.1, -s * 0.34], [s * 0.1, -s * 0.34], [s * 0.1, -s * 0.8], [-s * 0.1, -s * 0.8]], "#8a5a32", Math.max(2, s * 0.05)); p.ell(0, -s * 0.9, s * 0.2, s * 0.15, "#6a4024", Math.max(2, s * 0.05)); g.restore(); };
/** a coffee cup on its saucer, standing on the table at its foot c (never lifted) */
export const coffee = (p: Pen, c: P2, s: number) => { p.ell(c[0], c[1], s * 0.6, s * 0.12, "#f4f0e6", Math.max(2, s * 0.05)); p.poly([[c[0] - s * 0.32, c[1] - s * 0.05], [c[0] + s * 0.32, c[1] - s * 0.05], [c[0] + s * 0.28, c[1] - s * 0.5], [c[0] - s * 0.28, c[1] - s * 0.5]], "#f4f0e6", Math.max(2, s * 0.05));
  p.ell(c[0] + s * 0.42, c[1] - s * 0.3, s * 0.12, s * 0.14, null, Math.max(2, s * 0.05)); p.ell(c[0], c[1] - s * 0.5, s * 0.28, s * 0.06, "#5a3420", Math.max(1.5, s * 0.03)); };
/** the newspaper held open between two hands: the front (squiggles) or its back with the drawing of the rusty tower and MAI 1925 */
export const news = (p: Pen, hL: P2, hR: P2, back: boolean, rust = 0, h = 260) => { const g = p.g, cx = (hL[0] + hR[0]) / 2, w = Math.max(300, Math.abs(hR[0] - hL[0]) + 30), top = Math.min(hL[1], hR[1]) - 14;      // (held by its top corners at the chest: it hangs below the hands, never up at the face)
  p.poly([[cx - w / 2, top], [cx + w / 2, top], [cx + w / 2, top + h], [cx - w / 2, top + h]], "#f0ead8", 6);
  if (back) { rustyTower(p, [cx, top + h * 0.86], h * 0.7, rust); word(g, "MAI 1925", [cx + w * 0.3, top + 24], 22, INK); }
  else { word(g, "LE PETIT JOURNAL", [cx, top + 26], 24, INK); squig(g, cx - w * 0.4, top + 60, w * 0.8, 6, 30, 9); } };
/** a pen drawing of the tower, rusty and in scaffolding, its foot at c, height h; rust 0..1 brown blotches */
export const rustyTower = (p: Pen, c: P2, h: number, rust = 1, flake = -1) => { const g = p.g; g.save(); g.strokeStyle = INK; g.lineWidth = Math.max(2, h * 0.012); g.lineCap = "round";
  const W = (u: number) => h * (0.36 * Math.pow(1 - u, 1.8) + 0.02); g.beginPath();
  for (const s of [-1, 1]) { g.moveTo(c[0] + s * W(0), c[1]); for (let i = 1; i <= 20; i++) { const u = i / 20; g.lineTo(c[0] + s * W(u), c[1] - u * h); } } g.stroke();
  g.beginPath(); g.arc(c[0], c[1], W(0) * 0.62, Math.PI, 0); g.stroke();      // (the arch)
  for (const u of [0.2, 0.39, 0.9]) { g.beginPath(); g.moveTo(c[0] - W(u) - h * 0.02, c[1] - u * h); g.lineTo(c[0] + W(u) + h * 0.02, c[1] - u * h); g.stroke(); }      // (the platforms)
  g.lineWidth = Math.max(1, h * 0.006); for (let i = 0; i < 9; i++) { const u0 = 0.05 + i * 0.1, u1 = u0 + 0.1; g.beginPath(); g.moveTo(c[0] - W(u0), c[1] - u0 * h); g.lineTo(c[0] + W(u1), c[1] - u1 * h); g.moveTo(c[0] + W(u0), c[1] - u0 * h); g.lineTo(c[0] - W(u1), c[1] - u1 * h); g.stroke(); }      // (its crossed lattice)
  g.strokeStyle = "#8a6a44"; g.lineWidth = Math.max(1.5, h * 0.008); for (let i = 0; i < 7; i++) { const y = c[1] - h * (0.08 + i * 0.07); g.beginPath(); g.moveTo(c[0] - W(0.1) * 1.3, y); g.lineTo(c[0] + W(0.1) * 1.3, y); g.stroke(); }      // (scaffolding planks round its legs)
  g.fillStyle = `rgba(150,70,30,${0.7 * rust})`; for (let i = 0; i < 8; i++) { const u = 0.05 + rnd(i) * 0.6, s = rnd(i + 9) > 0.5 ? 1 : -1; g.beginPath(); g.arc(c[0] + s * W(u) * 0.9, c[1] - u * h, h * 0.025, 0, 7); g.fill(); }      // (rust blotches)
  if (flake >= 0) { g.fillStyle = "#9a4a20"; g.beginPath(); g.ellipse(c[0] + W(0.3) * 0.9 + flake * 10, c[1] - 0.3 * h + flake * h * 0.5, h * 0.02, h * 0.012, flake * 4, 0, 7); g.fill(); }      // (a flake of rust dropping off)
  g.restore(); };
/** a red rosette of office, its centre at c */
export const rosette = (p: Pen, c: P2, s: number) => { for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; p.ell(c[0] + Math.cos(a) * s * 0.35, c[1] + Math.sin(a) * s * 0.35, s * 0.3, s * 0.3, "#c8282c", Math.max(1.5, s * 0.06)); } p.ell(c[0], c[1], s * 0.3, s * 0.3, "#e8c040", Math.max(1.5, s * 0.06));
  p.poly([[c[0] - s * 0.2, c[1] + s * 0.4], [c[0] - s * 0.05, c[1] + s * 1.2], [c[0] - s * 0.35, c[1] + s * 1.05]], "#c8282c", Math.max(1.5, s * 0.05)); p.poly([[c[0] + s * 0.2, c[1] + s * 0.4], [c[0] + s * 0.05, c[1] + s * 1.2], [c[0] + s * 0.35, c[1] + s * 1.05]], "#c8282c", Math.max(1.5, s * 0.05)); };
/** a rolled plan (a tube of paper) from its held point c along ang, length L */
export const plan = (p: Pen, c: P2, L: number, ang: number) => { const a = Math.cos(ang), b = Math.sin(ang); p.line([[c[0] - a * L * 0.15, c[1] - b * L * 0.15], [c[0] + a * L, c[1] + b * L]], "#e8dcc0", 22); p.ell(c[0] + a * L, c[1] + b * L, 11, 11, "#d8ccb0", 3); };      // (a fixed thickness: the roll never swells)
/** a hat held in a hand at the chest (brim toward us) */
export const heldHat = (p: Pen, c: P2, s: number, kind: "beret" | "slouch" | "bowler", col: string) => { if (kind === "beret") p.ell(c[0], c[1], s * 0.55, s * 0.4, col, Math.max(2, s * 0.06));
  else { p.ell(c[0], c[1] + s * 0.15, s * 0.7, s * 0.22, col, Math.max(2, s * 0.06)); p.poly([[c[0] - s * 0.4, c[1] + s * 0.1], [c[0] - s * 0.36, c[1] - s * 0.4], [c[0] + s * 0.36, c[1] - s * 0.4], [c[0] + s * 0.4, c[1] + s * 0.1]], col, Math.max(2, s * 0.06)); } };
/** an envelope (flat, flap closed), centre c */
export const envelope = (p: Pen, c: P2, w: number, ang = 0) => { const g = p.g, h = w * 0.55; g.save(); g.translate(c[0], c[1]); g.rotate(ang); p.poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], "#efe4c4", Math.max(2, w * 0.03)); p.stroke([[-w / 2, -h / 2], [0, h * 0.1], [w / 2, -h / 2]], Math.max(2, w * 0.025)); g.restore(); };      // (the flap: a thin ink line)
/** a wax seal stamp (a brass seal on a turned handle), its face at c */
export const sealTool = (p: Pen, c: P2, s: number) => { p.ell(c[0], c[1], s * 0.22, s * 0.08, "#c8a040", Math.max(2, s * 0.05)); p.poly([[c[0] - s * 0.08, c[1] - s * 0.05], [c[0] + s * 0.08, c[1] - s * 0.05], [c[0] + s * 0.06, c[1] - s * 0.6], [c[0] - s * 0.06, c[1] - s * 0.6]], "#4a2a1a", Math.max(2, s * 0.05)); p.ell(c[0], c[1] - s * 0.68, s * 0.12, s * 0.1, "#4a2a1a", Math.max(2, s * 0.05)); };
/** a gull in flight (two curved wings), centre c, size s, flap phase */
export const gull = (g: CanvasRenderingContext2D, c: P2, s: number, ph: number) => { const f = Math.sin(ph) * 0.5; g.save(); g.strokeStyle = "#f4f4f0"; g.lineWidth = Math.max(3, s * 0.12); g.lineCap = "round"; g.beginPath(); g.moveTo(c[0] - s, c[1] - s * f); g.quadraticCurveTo(c[0] - s * 0.5, c[1] - s * (0.5 + f * 0.5), c[0], c[1]); g.quadraticCurveTo(c[0] + s * 0.5, c[1] - s * (0.5 + f * 0.5), c[0] + s, c[1] - s * f); g.stroke(); g.restore(); };
/** smoke puffs rising from a funnel top at c */
export const funnelSmoke = (g: CanvasRenderingContext2D, c: P2, r: number, t: number) => { g.save(); g.filter = `blur(${Math.max(3, r * 0.2)}px)`; for (let i = 0; i < 6; i++) { const u = ((t * 0.5 + i / 6) % 1), rr = r * (0.5 + u); g.fillStyle = `rgba(70,66,64,${0.7 * (1 - u)})`; g.beginPath(); g.arc(c[0] - u * r * 3, c[1] - u * r * 4, rr, 0, 7); g.fill(); } g.restore(); };
/** a hand from the frame's edge (a sleeve from below, a round hand at c), for the hands-only inserts (Hannibal s19's way) */
export const edgeHand = (p: Pen, c: P2, side: number, sleeve: string, sk = "#f0c8a8", from: "bottom" | "left" | "right" = "bottom") => { const b: P2 = from === "bottom" ? [c[0] - side * 160, 2100] : from === "left" ? [-120, c[1] + 120] : [1200, c[1] + 120];
  const d = [c[0] - b[0], c[1] - b[1]], L = Math.hypot(d[0], d[1]), n = [-d[1] / L * 70, d[0] / L * 70];
  p.poly([[b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [c[0] - n[0] * 0.75, c[1] - n[1] * 0.75], [c[0] + n[0] * 0.75, c[1] + n[1] * 0.75]], sleeve, 8);
  p.ell(c[0], c[1], 62, 54, sk, 8); for (let i = 0; i < 4; i++) p.ell(c[0] - 36 + i * 24, c[1] - 34, 13, 24, sk, 5); };
