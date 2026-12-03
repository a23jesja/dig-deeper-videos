// The Defenestration of Prague 1618 (Emu look): the film's own props, drawn in code in the Emu toon's manner. So far, for the sheet of the
// fall: the falling figure (small, dark, seen from far below: no face, his cloak and his hat's plume streaming up with the fall, the pose
// held, no turning), the window's shutters (they swing and bang), loose papers, a hat.
export type P2 = [number, number];
const INK = "#1b1420";
type G = CanvasRenderingContext2D;
const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const fillInk = (g: G, pts: P2[], fill: string, w: number) => { g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fillStyle = fill; g.fill(); if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); } };
export type Faller = { coat: string; cloak: string; hat: "tall" | "none" | "flat"; wide: number; ruff?: boolean; /** his held pose: how far the arms are raised (0 level, 1 straight up), how far the legs are apart */ arms: number; legs: number; /** the cloak's width against the body's, its length against the tall man's */ cape: number; capeLen: number };
export const TALL_MAN: Faller = { coat: "#2b2936", cloak: "#575272", hat: "tall", wide: 0.9, ruff: true, arms: 0.55, legs: 0.0, cape: 1.0, capeLen: 1.0 };
export const ROUND_MAN: Faller = { coat: "#8a2f2a", cloak: "#5c2222", hat: "none", wide: 1.35, ruff: true, arms: 0.05, legs: 0.55, cape: 1.1, capeLen: 0.8 };
export const SECRETARY: Faller = { coat: "#5c4a30", cloak: "#8a744e", hat: "flat", wide: 0.8, arms: 0.95, legs: 0.2, cape: 0.85, capeLen: 0.75 };
/** a falling figure: his middle at c, s px per metre, t the time since he left the sill (his cloak flutters with it), v his speed 0..1 (the
 *  cloak streams up further and the speed lines grow). Seen from far below and behind: a dark shape, no face. His own pose is held all the way
 *  (no flailing): each man's is different. The cloak hangs from his shoulders and is blown up behind him on both sides of his head. */
export const faller = (g: G, c: P2, s: number, t: number, v: number, F: Faller) => { const w = Math.max(2.5, s * 0.035), bw = 0.26 * s * F.wide, cw = bw * 1.55 * F.cape, fl = (k: number) => Math.sin(t * 46 + k * 1.9) * 0.045 * s;
  g.save(); g.translate(c[0], c[1]);
  g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineCap = "round"; g.lineWidth = Math.max(2, s * 0.02); for (const dx of [-0.5, 0.1, 0.55]) { g.beginPath(); g.moveTo(dx * s, -(1.3 + 0.4 * rnd(dx * 9 + 3)) * s); g.lineTo(dx * s, -(1.3 + 0.4 * rnd(dx * 9 + 3) + 0.9 * v) * s); g.stroke(); }      // (short speed lines above him)
  const top = -(0.62 + 0.5 * v) * s * F.capeLen - 0.3 * s; fillInk(g, [[-bw * 0.95, -0.28 * s], [-cw + fl(1), -0.42 * s], [-cw * 1.08 + fl(2), top * 0.72], [-cw * 0.62 + fl(3), top], [-cw * 0.22 + fl(4), top * 0.9], [cw * 0.2 + fl(5), top * 0.98], [cw * 0.64 + fl(6), top * 0.88], [cw * 1.06 + fl(7), top * 0.68], [cw + fl(8), -0.42 * s], [bw * 0.95, -0.28 * s]], F.cloak, w);      // (the cloak: from both shoulders, blown up in a broad sheet behind his head)
  for (const sx of [-1, 1]) { const a: P2 = [sx * 0.09 * s, 0.3 * s], b: P2 = [sx * (0.12 + 0.3 * F.legs) * s, 0.82 * s]; g.strokeStyle = INK; g.lineWidth = 0.11 * s + 2 * w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.strokeStyle = "#2a2430"; g.lineWidth = 0.11 * s; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }      // (legs, boots down)
  for (const sx of [-1, 1]) { const a: P2 = [sx * bw * 0.8, -0.18 * s], ang = -1.45 * F.arms, b: P2 = [a[0] + sx * Math.cos(ang) * 0.42 * s, a[1] + Math.sin(ang) * 0.42 * s]; g.strokeStyle = INK; g.lineWidth = 0.09 * s + 2 * w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.strokeStyle = F.coat; g.lineWidth = 0.09 * s; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }      // (arms, held)
  g.beginPath(); g.ellipse(0, 0, bw, 0.4 * s, 0, 0, 7); g.fillStyle = F.coat; g.fill(); g.lineWidth = w; g.strokeStyle = INK; g.stroke();      // (the body)
  if (F.ruff) { g.beginPath(); g.ellipse(0, -0.34 * s, 0.17 * s, 0.045 * s, 0, 0, 7); g.fillStyle = "#efeadc"; g.fill(); g.lineWidth = w * 0.8; g.stroke(); }      // (the white ruff at his neck: it shows him against the dark window)
  g.beginPath(); g.arc(0, -0.52 * s, 0.2 * s, 0, 7); g.fillStyle = F.hat === "none" ? "#c8a488" : "#2a2228"; g.fill(); g.lineWidth = w; g.stroke();      // (the back of his head: no face)
  if (F.hat === "tall") fillInk(g, [[-0.17 * s, -0.64 * s], [-0.14 * s, -1.02 * s], [0.14 * s, -1.02 * s], [0.17 * s, -0.64 * s]], "#16131a", w);
  if (F.hat === "flat") fillInk(g, [[-0.26 * s, -0.62 * s], [-0.2 * s, -0.76 * s], [0.2 * s, -0.76 * s], [0.26 * s, -0.62 * s]], "#3a2c20", w);
  g.restore(); };
/** a loose sheet of paper fluttering: centre c, w wide, its turn and tumble from t and a seed */
export const sheet = (g: G, c: P2, w: number, t: number, seed: number) => { g.save(); g.translate(c[0], c[1]); g.rotate(Math.sin(t * 3.1 + seed) * 0.9 + seed); g.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(t * 4.3 + seed * 2))); fillInk(g, [[-w / 2, -w * 0.65], [w / 2, -w * 0.65], [w / 2, w * 0.65], [-w / 2, w * 0.65]], "#f3ecd8", Math.max(2, w * 0.06));
  g.strokeStyle = "rgba(60,52,68,0.6)"; g.lineWidth = Math.max(1, w * 0.04); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-w * 0.34, -w * 0.4 + i * w * 0.26); g.lineTo(w * 0.34, -w * 0.4 + i * w * 0.26); g.stroke(); } g.restore(); };
/** a noble's plumed hat tumbling: centre c, s px per metre, turned a (radians): a wide brim, a low crown, a long feather */
export const hat = (g: G, c: P2, s: number, a: number) => { g.save(); g.translate(c[0], c[1]); g.rotate(a); const w = Math.max(2.5, s * 0.035);
  fillInk(g, [[0.05 * s, -0.12 * s], [0.5 * s, -0.42 * s], [0.62 * s, -0.3 * s], [0.56 * s, -0.12 * s], [0.2 * s, 0.0]], "#e8e0c8", w);      // (the plume)
  g.beginPath(); g.ellipse(0, 0.08 * s, 0.34 * s, 0.09 * s, 0, 0, 7); g.fillStyle = "#3a2c44"; g.fill(); g.lineWidth = w; g.strokeStyle = INK; g.stroke(); fillInk(g, [[-0.15 * s, 0.07 * s], [-0.13 * s, -0.13 * s], [0.13 * s, -0.13 * s], [0.15 * s, 0.07 * s]], "#3a2c44", w); g.restore(); };
/** one shutter leaf: its hinge edge from a (bottom) to b (top), its free edge at c (bottom) and d (top), all in picture px */
export const shutter = (g: G, a: P2, b: P2, c: P2, d: P2) => { fillInk(g, [a, c, d, b], "#5a3a26", 4); g.strokeStyle = "rgba(27,20,32,0.55)"; g.lineWidth = 2.5; for (const u of [0.25, 0.5, 0.75]) { g.beginPath(); g.moveTo(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u); g.lineTo(c[0] + (d[0] - c[0]) * u, c[1] + (d[1] - c[1]) * u); g.stroke(); } };
