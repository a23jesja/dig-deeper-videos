// The Great Moon Hoax 1835 (Emu look): the film's own props and story-world creatures, drawn in code in the Emu toon's manner (flat colour, a
// soft shade, a thick ink outline). The story-world (the Moon as the Sun's articles told it) is always framed by a printed page's torn
// edge (pageFrame), so it never reads as real. The bat-man's wings are separate limbs behind his back (never his arms): folded they hang
// down beside him, spread they reach out sideways with their tips at or below shoulder height (the reviewer's condition), never over the head.
import { Pen } from "../emu/toon";
export type P2 = [number, number];
const INK = "#1b1420";
type G = CanvasRenderingContext2D;
const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const ease = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const path = (g: G, pts: P2[]) => { g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); };
const fillInk = (g: G, pts: P2[], fill: string, w: number) => { path(g, pts); g.fillStyle = fill; g.fill(); g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); };

// ---- the printed page's torn edge ----
/** the window in the page (picture px): what shows of the story-world; everything outside it is paper */
export const PAGE = { x0: 64, x1: 1016, y0: 150, y1: 1700 };
/** the page round the story-world: cream paper with columns of print (squiggles, nothing readable) and a ragged torn edge round the window */
export const pageFrame = (g: G, seed = 3) => { const { x0, x1, y0, y1 } = PAGE, edge: P2[] = [], n = 26, m = 40, jag = (i: number) => (rnd(seed * 31 + i) - 0.5) * 34;
  for (let i = 0; i <= n; i++) edge.push([lerp(x0, x1, i / n), y0 + jag(i)]);
  for (let i = 1; i <= m; i++) edge.push([x1 + jag(100 + i), lerp(y0, y1, i / m)]);
  for (let i = 1; i <= n; i++) edge.push([lerp(x1, x0, i / n), y1 + jag(200 + i)]);
  for (let i = 1; i < m; i++) edge.push([x0 + jag(300 + i), lerp(y1, y0, i / m)]);
  g.save(); g.beginPath(); g.rect(-10, -10, 1100, 1940); edge.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fillStyle = "#efe6cc"; g.fill("evenodd");
  g.clip("evenodd"); g.strokeStyle = "#6a6258"; g.lineCap = "round";      // (the print: only on the paper)
  for (let c = 0; c < 4; c++) for (let r = 0; r < 9; r++) { const x = 40 + c * 258, y = 24 + r * 15, L = 200 * (0.72 + 0.28 * rnd(c * 17 + r)); g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); for (let k = 0; k <= L; k += 10) g.lineTo(x + k, y + Math.sin((k + c * 9 + r * 5) * 0.4) * 2.2); g.stroke(); }
  for (let c = 0; c < 4; c++) for (let r = 0; r < 13; r++) { const x = 40 + c * 258, y = 1730 + r * 15, L = 200 * (0.72 + 0.28 * rnd(c * 23 + r + 50)); g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); for (let k = 0; k <= L; k += 10) g.lineTo(x + k, y + Math.sin((k + c * 7 + r * 3) * 0.4) * 2.2); g.stroke(); }
  g.restore();
  g.save(); g.strokeStyle = "rgba(60,48,36,0.55)"; g.lineWidth = 5; g.lineJoin = "round"; path(g, edge); g.stroke(); g.strokeStyle = "rgba(255,252,240,0.9)"; g.lineWidth = 2; g.stroke(); g.restore(); };      // (the tear's own line: a darker shade and the paper's white fibre)

// ---- the bat-man's wings (in a toon figure's design units: 600 x 1000, the shoulders near y 470) ----
export const WING = { sy: 472, sx: 60, hipY: 692, hipX: 44 };
/** one wing behind the figure: side -1 (screen left) or 1, u 0 folded .. 1 spread, hinged at the shoulder joint S (design units; default the
 *  rig's standing shoulder); its inner edge runs down to the waist behind the body. Returns its tip: never above S (the lowest angle 0.16). */
export const wing = (p: Pen, side: number, u: number, col = "#6a4a3a", S0?: P2): P2 => { const g = p.g, e = ease(u), S: P2 = S0 ?? [300 + side * WING.sx, WING.sy], th = lerp(1.2, 0.16, e), L = lerp(206, 290, e), d = lerp(0.1, 0.36, e);      /* (folded, it ends above the hanging hand) */
  const at = (a: number, r: number): P2 => [S[0] + side * Math.cos(a) * r, S[1] + Math.sin(a) * r], tip = at(th, L), f = [at(th + d, L * 0.86), at(th + 2 * d, L * 0.72), at(th + 3 * d, L * 0.6)], waist: P2 = [S[0] - side * 30, S[1] + 196];
  const mid = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2 * 0.86 + S[0] * 0.14, (a[1] + b[1]) / 2 * 0.86 + S[1] * 0.14];      // (the membrane's scallops between its fingers)
  const pts: P2[] = [S, tip, mid(tip, f[0]), f[0], mid(f[0], f[1]), f[1], mid(f[1], f[2]), f[2], mid(f[2], waist), waist];
  fillInk(g, pts, col, 5); g.save(); g.strokeStyle = "rgba(27,20,32,0.8)"; g.lineWidth = 3.5; g.lineCap = "round"; for (const q of [tip, ...f]) { g.beginPath(); g.moveTo(S[0], S[1]); g.lineTo(q[0], q[1]); g.stroke(); } g.restore(); return tip; };
/** a creature's paler belly fur over its front (and over the rig's coat buttons), from its head (hd from the rig) */
export const furBelly = (p: Pen, hd: { x: number; y: number; a: number; b: number }, col: string) => { const g = p.g, chin = hd.y + hd.b, HH = 2 * hd.b; g.save(); g.fillStyle = col; g.beginPath(); g.ellipse(300, chin + 0.43 * HH, 0.42 * hd.a, 0.38 * HH, 0, 0, 7); g.fill(); g.restore(); };
/** the bat-man's ears and the fur ruff, behind his head (hd from the rig) */
export const batEars = (p: Pen, hd: { x: number; y: number; a: number; b: number }, col = "#7a5a3c") => { for (const s of [-1, 1]) fillInk(p.g, [[hd.x + s * hd.a * 0.42, hd.y - hd.b * 0.7], [hd.x + s * hd.a * 0.98, hd.y - hd.b * 1.42], [hd.x + s * hd.a * 0.98, hd.y - hd.b * 0.3]], col, 5); };

// ---- the one-horned goat (side view, facing +x; mirror for the other way) ----
/** c the ground point under its middle, s px per metre, toss 0..1 (its head thrown up and back), t for the tail's flick */
export const goat = (g: G, c: P2, s: number, toss: number, t: number, col = "#7fa6d6") => { const w = Math.max(2.5, s * 0.03), K = (x: number, y: number): P2 => [c[0] + x * s, c[1] - y * s], dark = "#5f86b8";
  { g.save(); g.translate(c[0], c[1]); g.scale(1, 0.16); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 0.62 * s); gr.addColorStop(0, "rgba(5,4,10,0.5)"); gr.addColorStop(0.65, "rgba(5,4,10,0.28)"); gr.addColorStop(1, "rgba(5,4,10,0)"); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 0.62 * s, 0, 7); g.fill(); g.restore(); }      // (its shadow on the ground)
  for (const [x, back] of [[-0.34, true], [0.3, true], [-0.26, false], [0.38, false]] as [number, boolean][]) fillInk(g, [K(x - 0.05, 0.5), K(x + 0.05, 0.5), K(x + 0.04, 0.03), K(x - 0.04, 0.03)], back ? dark : col, w);      // (four legs, the far pair darker)
  for (const x of [-0.34, 0.3, -0.26, 0.38]) fillInk(g, [K(x - 0.055, 0.06), K(x + 0.055, 0.06), K(x + 0.055, 0), K(x - 0.055, 0)], "#2a2c34", w * 0.8);      // (hooves)
  g.beginPath(); const b = K(0, 0.66); g.ellipse(b[0], b[1], 0.5 * s, 0.24 * s, 0, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = w; g.strokeStyle = INK; g.stroke();      // (the body)
  { const a = K(-0.48, 0.74), fl = 0.25 * Math.sin(t * 7); g.save(); g.translate(a[0], a[1]); g.rotate(-0.6 + fl); fillInk(g, [[0, -0.03 * s], [-0.16 * s, -0.01 * s], [0, 0.04 * s]], col, w * 0.8); g.restore(); }      // (a short tail, flicking)
  const n = K(0.4, 0.74); g.save(); g.translate(n[0], n[1]); g.rotate(-0.55 * ease(toss));      // (the neck and head turn about the shoulder: the toss)
  fillInk(g, [[-0.08 * s, 0.06 * s], [0.12 * s, 0.1 * s], [0.28 * s, -0.2 * s], [0.1 * s, -0.27 * s]], col, w);      // (the neck: short and thick)
  g.translate(0.2 * s, -0.27 * s);
  fillInk(g, [[0.02 * s, -0.16 * s], [0.06 * s, -0.5 * s], [0.1 * s, -0.16 * s]], "#f2e6b8", w * 0.9);      // (its one horn, straight up from the brow)
  fillInk(g, [[-0.1 * s, -0.12 * s], [-0.2 * s, -0.2 * s], [-0.08 * s, -0.02 * s]], dark, w * 0.8);      // (an ear)
  g.beginPath(); g.ellipse(0.08 * s, 0, 0.2 * s, 0.13 * s, 0.25, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = w; g.strokeStyle = INK; g.stroke();      // (the head)
  fillInk(g, [[0.0 * s, 0.09 * s], [0.1 * s, 0.11 * s], [0.03 * s, 0.25 * s]], dark, w * 0.7);      // (the tuft under its chin, in its own darker blue)
  g.fillStyle = INK; g.beginPath(); g.arc(0.1 * s, -0.03 * s, 0.022 * s, 0, 7); g.fill(); g.beginPath(); g.arc(0.25 * s, 0.03 * s, 0.012 * s, 0, 7); g.fill(); g.restore(); };      // (eye and nostril)

// ---- the upright beavers' own parts (on a toon figure: design units) ----
/** a beaver's round ears behind its head (no tail: the Sun's beavers had none) */
export const beaverBack = (p: Pen, hd: { x: number; y: number; a: number; b: number }) => { const g = p.g; for (const s of [-1, 1]) { g.beginPath(); g.arc(hd.x + s * hd.a * 0.72, hd.y - hd.b * 0.78, hd.a * 0.24, 0, 7); g.fillStyle = "#6a4c34"; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); } };
/** its two front teeth, under the mouth */
export const beaverTeeth = (p: Pen, hd: { x: number; y: number; a: number; b: number }, fc = 0) => { const g = p.g, x = hd.x + 7 * (hd.a / 50) * fc, y = hd.y + 0.56 * hd.b;      /* (the reviewer's sheet decision: big white teeth and a broad flat nose, so it reads as a beaver and not a small bear) */
  fillInk(g, [[x - 19, y], [x + 19, y], [x + 17, y + 36], [x - 17, y + 36]], "#ffffff", 4); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 36); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.ellipse(x, hd.y + 0.2 * hd.b, 30, 15, 0, 0, 7); g.fillStyle = "#33241c"; g.fill(); g.lineWidth = 3.5; g.strokeStyle = INK; g.stroke(); g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.ellipse(x - 9, hd.y + 0.2 * hd.b - 5, 9, 4, 0, 0, 7); g.fill(); };

// ---- crystals rising out of the ground (rigid shapes scaling up from their feet) ----
/** a cluster at ground point c, s px per metre, grown 0..1 (height up to hgt metres) */
export const crystals = (g: G, c: P2, s: number, grown: number, hgt = 3.2, seed = 1) => { const k = ease(grown); if (k <= 0) return; const w = Math.max(2.5, s * 0.03);
  for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.34 * s + (rnd(seed + i) - 0.5) * 0.2 * s, h = hgt * s * k * (0.55 + 0.45 * rnd(seed * 7 + i)), ww = (0.16 + 0.1 * rnd(seed * 3 + i)) * s, lean = (i - 2) * 0.09;
    g.save(); g.translate(c[0] + x, c[1]); g.rotate(lean); fillInk(g, [[-ww, 0], [-ww, -h * 0.82], [0, -h], [ww, -h * 0.82], [ww, 0]], ["#9a6ad8", "#b48af0", "#8458c8"][i % 3], w);
    g.fillStyle = "rgba(255,255,255,0.28)"; path(g, [[-ww * 0.7, -h * 0.1], [-ww * 0.7, -h * 0.78], [-ww * 0.2, -h * 0.9], [-ww * 0.2, -h * 0.1]]); g.fill(); g.restore(); } };

// ==== the film's props (picture px unless said; drawn through g so they also work in a figure's design space with p.g) ====
/** lines of print: squiggles, nothing readable, in a box */
const print = (g: G, x: number, y: number, w: number, h: number, lh: number, seed: number, col = "#6a6258") => { g.save(); g.strokeStyle = col; g.lineCap = "round"; g.lineWidth = Math.max(1.2, lh * 0.2);
  for (let r = 0, yy = y + lh * 0.5; yy < y + h; r++, yy += lh) { const L = w * (0.8 + 0.2 * rnd(seed * 13 + r)); g.beginPath(); g.moveTo(x, yy); for (let k = 0; k <= L; k += lh * 0.6) g.lineTo(x + k, yy + Math.sin((k / lh) * 2.6 + r * 1.7 + seed) * lh * 0.16); g.stroke(); } g.restore(); };
/** the engraving of the Moon: a pale disc with craters and hatching inside a ruled frame, centre c, frame w x h */
export const moonEngraving = (g: G, c: P2, w: number, h: number) => { g.save(); g.fillStyle = "#e6dcc0"; g.fillRect(c[0] - w / 2, c[1] - h / 2, w, h); g.lineWidth = Math.max(1.5, w * 0.012); g.strokeStyle = "#3a342c"; g.strokeRect(c[0] - w / 2, c[1] - h / 2, w, h);
  const r = Math.min(w, h) * 0.4; g.beginPath(); g.rect(c[0] - w / 2, c[1] - h / 2, w, h); g.clip(); g.strokeStyle = "rgba(58,52,44,0.5)"; g.lineWidth = Math.max(1, w * 0.006); for (let i = -12; i < 12; i++) { g.beginPath(); g.moveTo(c[0] - w / 2, c[1] + i * h * 0.09); g.lineTo(c[0] + w / 2, c[1] + i * h * 0.09 + h * 0.2); g.stroke(); }      // (a hatched sky)
  g.beginPath(); g.arc(c[0], c[1], r, 0, 7); g.fillStyle = "#f6f0dc"; g.fill(); g.lineWidth = Math.max(2, w * 0.016); g.strokeStyle = "#3a342c"; g.stroke();
  for (const [dx, dy, rr] of [[-0.38, -0.3, 0.2], [0.3, -0.42, 0.13], [0.42, 0.18, 0.24], [-0.2, 0.42, 0.16], [-0.55, 0.12, 0.1], [0.02, 0.0, 0.11]]) { g.beginPath(); g.arc(c[0] + dx * r, c[1] + dy * r, rr * r, 0, 7); g.fillStyle = "rgba(58,52,44,0.18)"; g.fill(); g.lineWidth = Math.max(1, w * 0.007); g.stroke(); }
  g.restore(); };
/** the Sun's front page: its top-left corner at (0, 0) in the current transform, w wide and 1.36 w tall; a masthead of heavy strokes (no letters),
 *  columns of small print round an engraving of the Moon */
export const sunPage = (g: G, w: number, seed = 1) => { const h = w * 1.36, m = w * 0.05; g.save(); g.fillStyle = "#efe6cc"; g.strokeStyle = INK; g.lineWidth = Math.max(2.5, w * 0.012); g.lineJoin = "round"; g.beginPath(); g.rect(0, 0, w, h); g.fill(); g.stroke();
  g.fillStyle = "#3a342c"; g.fillRect(m, m * 2.3, w - 2 * m, w * 0.012); g.fillRect(m, m * 2.3 + w * 0.02, w - 2 * m, w * 0.004);      // (the rule under the masthead)
  g.strokeStyle = "#3a342c"; g.lineCap = "round"; g.lineWidth = w * 0.022; for (let i = 0; i < 7; i++) { const x = w * 0.26 + i * w * 0.07; g.beginPath(); g.moveTo(x, m * 0.75); g.lineTo(x + w * 0.035 * (i % 2 ? 1 : 0.4), m * 1.85); g.stroke(); }      // (the masthead: heavy strokes, not letters)
  const cw = (w - 2 * m - 3 * m * 0.5) / 4, y0 = m * 3.2, eh = w * 0.52;
  for (let c = 0; c < 4; c++) { const x = m + c * (cw + m * 0.5), mid = c === 1 || c === 2; if (mid) { print(g, x, y0, cw, w * 0.1, w * 0.02, seed + c); print(g, x, y0 + w * 0.12 + eh, cw, h - m - (y0 + w * 0.12 + eh), w * 0.02, seed + c + 9); } else print(g, x, y0, cw, h - m - y0, w * 0.02, seed + c); }
  moonEngraving(g, [w / 2, y0 + w * 0.11 + eh / 2], 2 * cw + m * 0.5, eh); g.restore(); };
/** a penny: a copper disc with a rim and a glint */
export const penny = (g: G, c: P2, r: number, glint = 0) => { g.save(); g.beginPath(); g.arc(c[0], c[1], r, 0, 7); g.fillStyle = "#b8703a"; g.fill(); g.lineWidth = Math.max(2, r * 0.22); g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(c[0], c[1], r * 0.62, 0, 7); g.lineWidth = Math.max(1, r * 0.1); g.strokeStyle = "#7a4622"; g.stroke();
  g.fillStyle = `rgba(255,236,200,${0.55 + 0.45 * glint})`; g.beginPath(); g.ellipse(c[0] - r * 0.3, c[1] - r * 0.32, r * 0.26, r * 0.12, -0.7, 0, 7); g.fill();
  if (glint > 0.02) { g.strokeStyle = `rgba(255,244,214,${glint})`; g.lineWidth = Math.max(2, r * 0.14); g.lineCap = "round"; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; g.beginPath(); g.moveTo(c[0] - r * 0.3 + Math.cos(a) * r * 0.5, c[1] - r * 0.32 + Math.sin(a) * r * 0.5); g.lineTo(c[0] - r * 0.3 + Math.cos(a) * r * (1.1 + 0.9 * glint), c[1] - r * 0.32 + Math.sin(a) * r * (1.1 + 0.9 * glint)); g.stroke(); } } g.restore(); };
/** a star chart: its top-left corner at (0, 0) in the current transform, w x h: ruled lines, stars as dots of three sizes, two joined groups; only stars */
export const starChart = (g: G, w: number, h: number, seed = 5) => { g.save(); g.fillStyle = "#f1ead4"; g.strokeStyle = INK; g.lineWidth = Math.max(2.5, w * 0.014); g.lineJoin = "round"; g.beginPath(); g.rect(0, 0, w, h); g.fill(); g.stroke();
  g.strokeStyle = "rgba(90,110,150,0.45)"; g.lineWidth = Math.max(1, w * 0.004); for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo((w * i) / 6, h * 0.04); g.lineTo((w * i) / 6, h * 0.96); g.stroke(); } for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(w * 0.04, (h * i) / 4); g.lineTo(w * 0.96, (h * i) / 4); g.stroke(); }
  const S: P2[] = []; for (let i = 0; i < 26; i++) S.push([w * (0.08 + 0.84 * rnd(seed * 3 + i)), h * (0.1 + 0.8 * rnd(seed * 7 + i * 1.7))]);
  g.strokeStyle = "rgba(42,36,48,0.7)"; g.lineWidth = Math.max(1.2, w * 0.006); for (const grp of [[0, 3, 7, 11], [14, 17, 20]]) { g.beginPath(); grp.forEach((k, i) => (i ? g.lineTo(S[k][0], S[k][1]) : g.moveTo(S[k][0], S[k][1]))); g.stroke(); }
  g.fillStyle = "#2a2430"; S.forEach((q, i) => { g.beginPath(); g.arc(q[0], q[1], w * [0.007, 0.011, 0.016][i % 3], 0, 7); g.fill(); }); g.restore(); };
/** a quill pen: its nib at tip, its shaft up and away at angle a (radians from +x, canvas), L long */
export const quill = (g: G, tip: P2, a: number, L: number, col = "#f4f0e6") => { g.save(); g.translate(tip[0], tip[1]); g.rotate(a); const w = Math.max(2, L * 0.022);
  fillInk(g, [[L * 0.3, 0], [L * 0.5, -L * 0.11], [L * 0.98, -L * 0.07], [L, 0], [L * 0.97, L * 0.06], [L * 0.5, L * 0.09]], col, w);      // (the feather's vane)
  g.strokeStyle = INK; g.lineCap = "round"; g.lineWidth = w * 1.15; g.beginPath(); g.moveTo(0, 0); g.lineTo(L, 0); g.stroke(); g.lineWidth = w * 0.6; for (let i = 0; i < 4; i++) { const x = L * (0.5 + i * 0.11); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + L * 0.06, -L * 0.075); g.moveTo(x, 0); g.lineTo(x + L * 0.06, L * 0.06); g.stroke(); } g.restore(); };
/** an ink bottle standing at its foot c (s its height); tipped 0..1 lays it on its side toward dir */
export const inkBottle = (g: G, c: P2, s: number, tipped = 0, dir = 1) => { g.save(); g.translate(c[0], c[1]); g.rotate(dir * ease(tipped) * 1.5); const w = Math.max(2.5, s * 0.07);
  fillInk(g, [[-s * 0.3, 0], [-s * 0.3, -s * 0.62], [-s * 0.14, -s * 0.76], [-s * 0.14, -s], [s * 0.14, -s], [s * 0.14, -s * 0.76], [s * 0.3, -s * 0.62], [s * 0.3, 0]], "#2c3a52", w); g.fillStyle = "rgba(255,255,255,0.3)"; g.fillRect(-s * 0.2, -s * 0.56, s * 0.09, s * 0.42); g.restore(); };
/** a sealed letter: centre c, w wide, turned rot */
export const letter = (g: G, c: P2, w: number, rot = 0, seal = true) => { g.save(); g.translate(c[0], c[1]); g.rotate(rot); const h = w * 0.62, lw = Math.max(2, w * 0.03); fillInk(g, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], "#f3ecd8", lw);
  g.strokeStyle = "rgba(27,20,32,0.55)"; g.lineWidth = lw * 0.6; g.beginPath(); g.moveTo(-w / 2, -h / 2); g.lineTo(0, h * 0.08); g.lineTo(w / 2, -h / 2); g.stroke(); if (seal) { g.beginPath(); g.arc(0, h * 0.08, w * 0.075, 0, 7); g.fillStyle = "#b02a26"; g.fill(); g.lineWidth = lw * 0.6; g.strokeStyle = INK; g.stroke(); } g.restore(); };
/** a door's lever handle on its round plate at c (s the lever's length); turn 0..1 presses it down */
export const lever = (g: G, c: P2, s: number, turn: number) => { g.save(); g.translate(c[0], c[1]); const w = Math.max(2, s * 0.09); g.beginPath(); g.arc(0, 0, s * 0.3, 0, 7); g.fillStyle = "#c8a250"; g.fill(); g.lineWidth = w; g.strokeStyle = INK; g.stroke();
  g.rotate(0.62 * turn); g.lineCap = "round"; g.strokeStyle = INK; g.lineWidth = s * 0.3; g.beginPath(); g.moveTo(0, 0); g.lineTo(s, 0); g.stroke(); g.strokeStyle = "#d8b460"; g.lineWidth = s * 0.3 - 2 * w; g.beginPath(); g.moveTo(0, 0); g.lineTo(s, 0); g.stroke(); g.restore(); };
/** the pale Moon of a day sky */
export const paleMoon = (g: G, c: P2, r: number, k = 0.75) => { g.save(); g.globalAlpha = k; g.beginPath(); g.arc(c[0], c[1], r, 0, 7); g.fillStyle = "#f4f6f8"; g.fill(); g.fillStyle = "rgba(150,176,208,0.5)"; for (const [dx, dy, rr] of [[-0.3, -0.28, 0.24], [0.28, -0.1, 0.3], [-0.08, 0.36, 0.2], [0.42, 0.42, 0.12]]) { g.beginPath(); g.arc(c[0] + dx * r, c[1] + dy * r, rr * r, 0, 7); g.fill(); }
  g.restore(); };
/** a soft puff (a snort, a sigh): centre c, radius r, strength a */
export const puff = (g: G, c: P2, r: number, a: number, col = "255,255,255") => { if (a <= 0.01) return; g.save(); const gr = g.createRadialGradient(c[0], c[1], 0, c[0], c[1], r); gr.addColorStop(0, `rgba(${col},${0.8 * a})`); gr.addColorStop(0.6, `rgba(${col},${0.45 * a})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.beginPath(); g.arc(c[0], c[1], r, 0, 7); g.fill(); g.restore(); };
/** the round view of a telescope inside the page's window: everything outside the circle dark, a brass ring round it */
export const scopeView = (g: G, c: P2, r: number) => { g.save(); g.beginPath(); g.rect(PAGE.x0 - 40, PAGE.y0 - 40, PAGE.x1 - PAGE.x0 + 80, PAGE.y1 - PAGE.y0 + 80); g.arc(c[0], c[1], r, 0, 7); g.fillStyle = "#0e0a18"; g.fill("evenodd");
  g.beginPath(); g.arc(c[0], c[1], r, 0, 7); g.lineWidth = 18; g.strokeStyle = "#1b1420"; g.stroke(); g.lineWidth = 9; g.strokeStyle = "#b08a48"; g.stroke(); g.restore(); };
/** the Earth in the Moon's dark sky: a blue disc with land and cloud, its night side in shadow, a thin glow */
export const earth = (g: G, c: P2, r: number) => { g.save(); puff(g, c, r * 1.5, 0.35, "120,170,255"); g.beginPath(); g.arc(c[0], c[1], r, 0, 7); g.fillStyle = "#3f78c8"; g.fill(); g.save(); g.clip();
  g.fillStyle = "#6f9a52"; for (const [dx, dy, rx, ry, a] of [[-0.35, -0.2, 0.34, 0.2, 0.5], [0.2, 0.3, 0.3, 0.16, -0.4], [0.45, -0.4, 0.2, 0.12, 0.2], [-0.5, 0.5, 0.2, 0.1, 0.1]]) { g.beginPath(); g.ellipse(c[0] + dx * r, c[1] + dy * r, rx * r, ry * r, a, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineCap = "round"; g.lineWidth = r * 0.09; for (const [dx, dy, L, a] of [[-0.5, -0.5, 0.7, 0.25], [-0.2, 0.05, 0.9, -0.15], [-0.6, 0.62, 0.8, 0.1]]) { g.beginPath(); g.moveTo(c[0] + dx * r, c[1] + dy * r); g.quadraticCurveTo(c[0] + (dx + L / 2) * r, c[1] + (dy - 0.12) * r, c[0] + (dx + L * Math.cos(a)) * r, c[1] + (dy + L * Math.sin(a)) * r); g.stroke(); }
  g.beginPath(); g.arc(c[0] - r * 0.5, c[1] - r * 0.35, r * 1.15, 0, 7); g.rect(c[0] + 2 * r, c[1] - 2 * r, -4 * r, 4 * r); g.fillStyle = "rgba(6,8,26,0.62)"; g.fill("evenodd"); g.restore();      // (its night side: everything outside a lit circle set off toward the sun)
  g.beginPath(); g.arc(c[0], c[1], r, 0, 7); g.lineWidth = Math.max(3, r * 0.035); g.strokeStyle = INK; g.stroke(); g.restore(); };
/** the story-world as print: fine slanted hatching over the page's window (under the page's own edge) */
export const printHatch = (g: G) => { const { x0, x1, y0, y1 } = PAGE; g.save(); g.beginPath(); g.rect(x0 - 30, y0 - 30, x1 - x0 + 60, y1 - y0 + 60); g.clip(); g.strokeStyle = "rgba(24,18,44,0.17)"; g.lineWidth = 2.5; for (let k = -1700; k < 1100; k += 9) { g.beginPath(); g.moveTo(x0 - 30 + k, y1 + 30); g.lineTo(x0 - 30 + k + (y1 - y0 + 60), y0 - 30); g.stroke(); } g.restore(); };
/** a folded copy of the paper: its top-left corner at (0, 0), w wide and 1.5 w tall: a fold line, a masthead of strokes, lines of print */
export const foldedPage = (g: G, w: number, seed = 3) => { const h = w * 1.5; g.save(); g.fillStyle = "#efe6cc"; g.strokeStyle = INK; g.lineWidth = Math.max(2.5, w * 0.03); g.lineJoin = "round"; g.beginPath(); g.rect(0, 0, w, h); g.fill(); g.stroke();
  g.strokeStyle = "#3a342c"; g.lineCap = "round"; g.lineWidth = w * 0.05; for (let i = 0; i < 4; i++) { const x = w * 0.22 + i * w * 0.16; g.beginPath(); g.moveTo(x, h * 0.06); g.lineTo(x + w * 0.06, h * 0.13); g.stroke(); }
  g.fillStyle = "#3a342c"; g.fillRect(w * 0.1, h * 0.17, w * 0.8, w * 0.02); print(g, w * 0.1, h * 0.21, w * 0.8, h * 0.72, w * 0.07, seed); g.restore(); };
/** a star chart lying on a table: its four corners in picture px (far left, far right, near right, near left); stars and ruled lines placed through the quad */
export const chartOnQuad = (g: G, q: [P2, P2, P2, P2], seed = 5) => { const at = (u: number, v: number): P2 => { const a = [lerp(q[0][0], q[1][0], u), lerp(q[0][1], q[1][1], u)], b = [lerp(q[3][0], q[2][0], u), lerp(q[3][1], q[2][1], u)]; return [lerp(a[0], b[0], v), lerp(a[1], b[1], v)]; }, w = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]);
  fillInk(g, q, "#f1ead4", Math.max(2.5, w * 0.012)); g.save(); g.strokeStyle = "rgba(90,110,150,0.45)"; g.lineWidth = Math.max(1, w * 0.004);
  for (let i = 1; i < 6; i++) { const a = at(i / 6, 0.05), b = at(i / 6, 0.95); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } for (let i = 1; i < 4; i++) { const a = at(0.04, i / 4), b = at(0.96, i / 4); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  const S: P2[] = []; for (let i = 0; i < 26; i++) S.push(at(0.08 + 0.84 * rnd(seed * 3 + i), 0.1 + 0.8 * rnd(seed * 7 + i * 1.7)));
  g.strokeStyle = "rgba(42,36,48,0.7)"; g.lineWidth = Math.max(1.2, w * 0.006); for (const grp of [[0, 3, 7, 11], [14, 17, 20]]) { g.beginPath(); grp.forEach((k, i) => (i ? g.lineTo(S[k][0], S[k][1]) : g.moveTo(S[k][0], S[k][1]))); g.stroke(); }
  g.fillStyle = "#2a2430"; S.forEach((p, i) => { g.beginPath(); g.arc(p[0], p[1], w * [0.007, 0.011, 0.016][i % 3], 0, 7); g.fill(); }); g.restore(); };
/** a sheet of writing lying on a table: its four corners in picture px; `lines` rows of scrawl, the first `done` of them (a fraction) written */
export const sheetOnQuad = (g: G, q: [P2, P2, P2, P2], lines: number, done: number, seed = 2) => { const at = (u: number, v: number): P2 => { const a = [lerp(q[0][0], q[1][0], u), lerp(q[0][1], q[1][1], u)], b = [lerp(q[3][0], q[2][0], u), lerp(q[3][1], q[2][1], u)]; return [lerp(a[0], b[0], v), lerp(a[1], b[1], v)]; }, w = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]);
  fillInk(g, q, "#f3ecd8", Math.max(2.5, w * 0.014)); g.save(); g.strokeStyle = "#3a3444"; g.lineCap = "round"; g.lineWidth = Math.max(1.5, w * 0.012);
  for (let r = 0; r < lines; r++) { const k = clamp01(done * lines - r); if (k <= 0) break; const v = 0.12 + (0.76 * r) / Math.max(1, lines - 1), L = (0.7 + 0.25 * rnd(seed + r)) * k; g.beginPath(); for (let i = 0; i <= 24; i++) { const u = 0.08 + (L * 0.84 * i) / 24, c = at(u, v + 0.018 * Math.sin(i * 1.9 + r)); if (i) g.lineTo(c[0], c[1]); else g.moveTo(c[0], c[1]); } g.stroke(); } g.restore(); };
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
/** ink spilled on a table: a dark pool spreading from c by k (0..1), rx by ry at full size, in picture px */
export const inkPool = (g: G, c: P2, rx: number, ry: number, k: number, dir = 1) => { const e = ease(k); if (e <= 0) return; g.save(); g.fillStyle = "#14121e"; g.beginPath();
  for (let i = 0; i <= 28; i++) { const a = (i / 28) * Math.PI * 2, wob = 1 + 0.16 * Math.sin(a * 3 + 1) + 0.1 * Math.sin(a * 5), x = c[0] + (Math.cos(a) * wob + 0.75 * dir) * rx * e, y = c[1] + Math.sin(a) * wob * ry * e; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.closePath(); g.fill();
  g.fillStyle = "rgba(255,255,255,0.22)"; g.beginPath(); g.ellipse(c[0] + 0.5 * dir * rx * e, c[1] - 0.3 * ry * e, 0.3 * rx * e, 0.12 * ry * e, 0, 0, 7); g.fill(); g.restore(); };
/** a caption for a place or a name: white capitals with an ink edge, centred at (540, y) */
export const placeTag = (g: G, text: string, y: number, size = 56, x = 540) => { g.save(); g.font = `900 ${size}px 'Arial Black', Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = size * 0.22; g.strokeStyle = INK; g.strokeText(text, x, y); g.fillStyle = "#ffffff"; g.fillText(text, x, y); g.restore(); };
