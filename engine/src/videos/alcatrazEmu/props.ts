// Alcatraz 1962 (Emu look): the film's own props, drawn in code in the Emu toon's manner (flat colour, a soft shade, a thick ink outline).
// The dummy head is an object (the reviewer's point 3): painted skin, painted shut eyes, a stiff clump of real-looking hair, a seam at the jaw,
// no neck and no body; it never blinks, moves or changes. The blanket lies over rolled clothes. The raft of raincoats: a stitched rubber
// pontoon, side on. The light of a torch and of the lighthouse: soft cones added to the picture.
export type P2 = [number, number];
const INK = "#1b1420";
type G = CanvasRenderingContext2D;
const path = (g: G, pts: P2[]) => { g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); };
const fillInk = (g: G, pts: P2[], fill: string, w: number) => { path(g, pts); g.fillStyle = fill; g.fill(); g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); };
const smooth = (pts: P2[], n = 6): P2[] => { const out: P2[] = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], c = pts[(i + 2) % pts.length];
  for (let k = 0; k < n; k++) { const u = k / n, m1: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m2: P2 = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2];
    out.push([(1 - u) * (1 - u) * m1[0] + 2 * u * (1 - u) * b[0] + u * u * m2[0], (1 - u) * (1 - u) * m1[1] + 2 * u * (1 - u) * b[1] + u * u * m2[1]]); } } return out; };

/** the pillow: a soft white cushion, its centre c, w x h px, seen from above at a slant */
export const pillow = (g: G, c: P2, w: number, h: number) => { const pts = smooth([[c[0] - w / 2, c[1] - h * 0.3], [c[0], c[1] - h / 2], [c[0] + w / 2, c[1] - h * 0.3], [c[0] + w / 2 + w * 0.02, c[1] + h * 0.3], [c[0], c[1] + h / 2], [c[0] - w / 2 - w * 0.02, c[1] + h * 0.3]]);
  fillInk(g, pts, "#e2e0d8", Math.max(1.5, w * 0.012)); g.save(); path(g, pts); g.clip(); g.fillStyle = "rgba(60,70,100,0.18)"; g.beginPath(); g.ellipse(c[0], c[1] + h * 0.35, w * 0.6, h * 0.3, 0, 0, 7); g.fill(); g.restore(); };

/** a dummy head on a pillow, face turned up to us: c the face's centre, s px per metre (the face 0.2 m tall), ang its tilt (radians; 0 =
 *  crown up), hair colour; lit (0..1) a warm light added to it. A plaster cast, not a face: white plaster under a coat of flesh paint laid on
 *  in streaks that stops short in ragged patches (the plaster showing at the brow, the cheek and the chin), the features painted on crudely
 *  (straight dark eye lines a little out of level, two flat brow strokes, a dull red stripe for lips, no rouge), the hair glued on in rows with
 *  plaster showing between them, a glossy shine; the mask's trimmed edge as a line round the face. No neck: the blanket's fold covers it. */
export const dummyHead = (g: G, c: P2, s: number, o: { ang?: number; hair: string; skin?: string; lit?: number }) => { const m = s, w = Math.max(1.4, 0.006 * m), paint = o.skin ?? "#dc9c7a", plaster = "#ece6d8";
  const X = (x: number) => x * m, Y = (y: number) => y * m;
  g.save(); g.translate(c[0], c[1]); g.rotate(o.ang ?? -0.35);
  const face = smooth([[X(0), Y(-0.105)], [X(0.07), Y(-0.085)], [X(0.082), Y(0.0)], [X(0.06), Y(0.075)], [X(0.0), Y(0.1)], [X(-0.06), Y(0.075)], [X(-0.082), Y(0.0)], [X(-0.07), Y(-0.085)]], 6);
  fillInk(g, smooth([[X(-0.095), Y(0.02)], [X(-0.1), Y(-0.08)], [X(-0.04), Y(-0.13)], [X(0.05), Y(-0.13)], [X(0.1), Y(-0.08)], [X(0.095), Y(0.02)]], 5), o.hair, w);      // (the hair behind the crown)
  fillInk(g, face, plaster, w);      // (the white plaster cast)
  g.save(); path(g, face); g.clip();
  // (the coat of flesh paint, stopping short in ragged patches: the plaster shows at the brow's left, the right cheek and the chin)
  const pt = smooth([[X(0.0), Y(-0.07)], [X(0.06), Y(-0.075)], [X(0.075), Y(-0.02)], [X(0.06), Y(0.02)], [X(0.035), Y(0.045)], [X(0.02), Y(0.04)], [X(0.005), Y(0.075)], [X(-0.03), Y(0.05)], [X(-0.04), Y(0.02)], [X(-0.025), Y(-0.005)], [X(-0.045), Y(-0.03)], [X(-0.02), Y(-0.05)]], 3);      // (the paint covers only the middle of the face: the temple, a cheek and the chin are bare white plaster)
  path(g, pt); g.fillStyle = paint; g.fill();
  g.strokeStyle = "#5a4a3a"; g.lineWidth = Math.max(2, 0.006 * m); g.beginPath(); g.moveTo(X(-0.074), Y(-0.05)); g.lineTo(X(-0.058), Y(-0.036)); g.lineTo(X(-0.067), Y(-0.02)); g.lineTo(X(-0.052), Y(-0.006)); g.stroke();      // (a short crack in the bare plaster at the temple only)
  g.fillStyle = o.hair; path(g, [[X(-0.1), Y(-0.12)], [X(0.1), Y(-0.12)], [X(0.1), Y(-0.07)], [X(-0.1), Y(-0.07)]]); g.fill();      // (the hair glued on over the brow)
  g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = Math.max(1.5, 0.004 * m); for (let i = 0; i < 3; i++) { const yy = Y(-0.105 + i * 0.013); g.beginPath(); g.moveTo(X(-0.1), yy); g.lineTo(X(0.1), yy + Y(0.003)); g.stroke(); }      // (the hair glued on in rows: dark seams between them)
  g.fillStyle = "rgba(255,252,240,0.4)"; g.beginPath(); g.ellipse(X(0.03), Y(-0.05), X(0.022), Y(0.007), -0.15, 0, 7); g.fill();      // (one small shine on the paint)
  g.restore();
  g.lineCap = "round"; g.strokeStyle = "#1e1612"; g.lineWidth = Math.max(2.5, 0.009 * m);
  g.beginPath(); g.moveTo(X(-0.05), Y(-0.016)); g.lineTo(X(-0.016), Y(-0.013)); g.stroke(); g.beginPath(); g.moveTo(X(0.016), Y(-0.009)); g.lineTo(X(0.05), Y(-0.004)); g.stroke();      // (the eyes: two straight painted lines, not level)
  g.strokeStyle = "#5a3e2a"; g.lineWidth = Math.max(2, 0.005 * m); g.beginPath(); g.moveTo(X(-0.048), Y(-0.036)); g.lineTo(X(-0.02), Y(-0.038)); g.stroke(); g.beginPath(); g.moveTo(X(0.02), Y(-0.032)); g.lineTo(X(0.048), Y(-0.027)); g.stroke();      // (two thin brow strokes)
  g.strokeStyle = "rgba(90,50,40,0.8)"; g.lineWidth = w; g.beginPath(); g.moveTo(X(0.0), Y(-0.002)); g.lineTo(X(0.008), Y(0.03)); g.lineTo(X(-0.006), Y(0.032)); g.stroke();      // (the nose)
  g.fillStyle = "#9a5048"; path(g, [[X(-0.018), Y(0.046)], [X(0.02), Y(0.049)], [X(0.02), Y(0.056)], [X(-0.018), Y(0.053)]]); g.fill();      // (a dull stripe for lips, well inside the face)
  g.fillStyle = plaster; path(g, [[X(-0.002), Y(0.024)], [X(0.014), Y(0.02)], [X(0.018), Y(0.033)], [X(0.006), Y(0.04)], [X(-0.006), Y(0.034)]]); g.fill();      // (the nose's tip chipped to white plaster, no outline)
  g.strokeStyle = "rgba(60,40,30,0.8)"; g.lineWidth = Math.max(1.5, 0.004 * m); path(g, face.map(([x, y]) => [x * 0.9, y * 0.9 + Y(0.004)] as P2)); g.stroke();      // (the cast mask's trimmed edge, round the face)
  const lit = o.lit ?? 0; if (lit > 0) { g.save(); path(g, face); g.clip(); g.globalCompositeOperation = "lighter"; g.fillStyle = `rgba(255,226,170,${0.2 * lit})`; g.fillRect(X(-0.2), Y(-0.2), X(0.4), Y(0.4)); g.restore(); }
  g.restore(); };

/** the grey wool blanket over rolled clothes: its body from the fold under the jaw (c the face's centre, s px per metre, ang the head's tilt)
 *  running along the bed in the picture (dir, a unit vector) for len px, a soft hump of rolled clothes along it; drawn before the head when
 *  the bed runs away behind it (the gallery: the sleeper faces the bars), after it when the bed runs toward us (the close shot) */
export const blanketBody = (g: G, c: P2, s: number, ang: number, dir: P2, len: number, lit = 0) => { const w = Math.max(1.5, 0.006 * s), n: P2 = [-dir[1], dir[0]];
  const ca = Math.cos(ang), sa = Math.sin(ang), at = (x: number, y: number): P2 => [c[0] + x * ca - y * sa, c[1] + x * sa + y * ca];
  const f0 = at(-0.2 * s, 0.1 * s), f1 = at(0.22 * s, 0.085 * s), mid: P2 = [(f0[0] + f1[0]) / 2, (f0[1] + f1[1]) / 2], half = Math.hypot(f1[0] - f0[0], f1[1] - f0[1]) / 2;
  const side = (k: number, u: number): P2 => { const wd = half * (1.02 + 0.1 * Math.sin(Math.PI * Math.min(1, u * 1.2))); return [mid[0] + dir[0] * len * u + n[0] * wd * k, mid[1] + dir[1] * len * u + n[1] * wd * k]; };
  const outline: P2[] = [f0]; for (let i = 1; i <= 8; i++) outline.push(side(Math.sign((f0[0] - mid[0]) * n[0] + (f0[1] - mid[1]) * n[1]) || -1, i / 8));
  for (let i = 8; i >= 1; i--) outline.push(side(-(Math.sign((f0[0] - mid[0]) * n[0] + (f0[1] - mid[1]) * n[1]) || -1), i / 8)); outline.push(f1);
  const sm = smooth(outline, 4); fillInk(g, sm, "#4e535c", w);
  g.save(); path(g, sm); g.clip(); const sh = g.createLinearGradient(mid[0] - n[0] * half, mid[1] - n[1] * half, mid[0] + n[0] * half, mid[1] + n[1] * half); sh.addColorStop(0, "rgba(255,255,255,0.06)"); sh.addColorStop(1, "rgba(10,14,30,0.3)"); g.fillStyle = sh; g.fillRect(-1e4, -1e4, 2e4, 2e4);      // (soft shade across the hump)
  g.strokeStyle = "rgba(25,28,40,0.5)"; g.lineWidth = Math.max(1.5, 0.006 * s); g.lineCap = "round"; for (const [a0, a1, k] of [[0.15, 0.55, 0.3], [0.3, 0.8, -0.2], [0.5, 0.9, 0.55]] as [number, number, number][]) { const p0: P2 = [mid[0] + dir[0] * len * a0 + n[0] * half * k, mid[1] + dir[1] * len * a0 + n[1] * half * k], p1: P2 = [mid[0] + dir[0] * len * a1 + n[0] * half * (k + 0.15), mid[1] + dir[1] * len * a1 + n[1] * half * (k + 0.15)];
    g.beginPath(); g.moveTo(p0[0], p0[1]); g.quadraticCurveTo((p0[0] + p1[0]) / 2 + n[0] * half * 0.12, (p0[1] + p1[1]) / 2 + n[1] * half * 0.12, p1[0], p1[1]); g.stroke(); }      // (a few soft folds in the wool)
  if (lit > 0) { g.fillStyle = `rgba(255,226,170,${0.06 * lit})`; g.fillRect(-1e4, -1e4, 2e4, 2e4); } g.restore(); };
/** the turned-down fold of the blanket over the jaw: always drawn after the head */
export const blanketFold = (g: G, c: P2, s: number, ang: number) => { const w = Math.max(1.5, 0.006 * s), ca = Math.cos(ang), sa = Math.sin(ang), at = (x: number, y: number): P2 => [c[0] + x * ca - y * sa, c[1] + x * sa + y * ca];
  fillInk(g, smooth([at(-0.21 * s, 0.075 * s), at(0, 0.068 * s), at(0.23 * s, 0.062 * s), at(0.23 * s, 0.1 * s), at(0, 0.108 * s), at(-0.21 * s, 0.115 * s)], 3), "#666c76", w); };
/** the blanket over rolled clothes as a long mound over a cot seen from its head end: its outline (picture points), its ridge (from the
 *  shoulder to the foot), and its turned-down fold across the chin (two rows of points: the fold's near edge and its far edge) */
export const blanketMound = (g: G, outline: P2[], ridge: [P2, P2], fold: [P2[], P2[]], s: number, lit = 0) => { const w = Math.max(1.5, 0.006 * s), sm = smooth(outline, 3);
  fillInk(g, sm, "#4e535c", w); g.save(); path(g, sm); g.clip();
  const n: P2 = [-(ridge[1][1] - ridge[0][1]), ridge[1][0] - ridge[0][0]], nl = Math.hypot(n[0], n[1]) || 1, sh = g.createLinearGradient(ridge[0][0] - n[0] / nl * 0.4 * s, ridge[0][1] - n[1] / nl * 0.4 * s, ridge[0][0] + n[0] / nl * 0.4 * s, ridge[0][1] + n[1] / nl * 0.4 * s);
  sh.addColorStop(0, "rgba(10,14,30,0.3)"); sh.addColorStop(0.5, "rgba(255,255,255,0.07)"); sh.addColorStop(1, "rgba(10,14,30,0.3)"); g.fillStyle = sh; g.fillRect(-1e4, -1e4, 2e4, 2e4);      // (shade down both sides of the ridge)
  if (lit > 0) { g.fillStyle = `rgba(255,226,170,${0.07 * lit})`; g.fillRect(-1e4, -1e4, 2e4, 2e4); } g.restore();
  fillInk(g, [...fold[0], ...fold[1].slice().reverse()], "#666c76", w); };      // (the turned-down fold across the chin)
/** the near face of a blanket mound seen from the bed's head end: from the mattress up to the mound's arch (picture points along the arch,
 *  left to right), behind the head */
export const blanketFace = (g: G, arch: P2[], lit = 0) => { g.save(); g.beginPath(); arch.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fillStyle = "#565b64"; g.fill();
  if (lit > 0) { g.fillStyle = `rgba(255,226,170,${0.14 * lit})`; g.fill(); } g.restore(); };
/** the blanket seen from the bed's side: from the jaw (picture px) to the right along the mattress for len px, s px per metre, its lower edge
 *  hanging over the bed's near side down to baseY; a hump of rolled clothes for the shoulder, a turned-down fold at the jaw */
export const blanketSide = (g: G, jaw: P2, s: number, len: number, baseY: number, lit = 0) => { const w = Math.max(1.5, 0.006 * s), x0 = jaw[0] - 0.05 * s, topY = (u: number) => baseY - s * (0.36 + 0.1 * Math.sin(Math.PI * Math.min(1, u * 2.2)) - 0.08 * u);
  const top: P2[] = []; for (let i = 0; i <= 10; i++) { const u = i / 10; top.push([x0 + u * len, topY(u)]); }
  const outline: P2[] = [[x0 - 0.03 * s, baseY], [x0 - 0.02 * s, topY(0) + 0.06 * s], ...top, [x0 + len, baseY]];
  const sm = smooth(outline, 3); fillInk(g, sm, "#4e535c", w);
  g.save(); path(g, sm); g.clip(); const sh = g.createLinearGradient(0, topY(0.3), 0, baseY); sh.addColorStop(0, "rgba(255,255,255,0.07)"); sh.addColorStop(1, "rgba(10,14,30,0.32)"); g.fillStyle = sh; g.fillRect(-1e4, -1e4, 2e4, 2e4);
  g.strokeStyle = "rgba(25,28,40,0.5)"; g.lineWidth = Math.max(1.5, 0.006 * s); g.lineCap = "round"; for (const [u0, u1, k] of [[0.2, 0.32, 0.35], [0.45, 0.6, 0.5], [0.7, 0.8, 0.3]] as [number, number, number][]) { g.beginPath(); g.moveTo(x0 + u0 * len, lerpN(topY(u0), baseY, k)); g.quadraticCurveTo(x0 + (u0 + u1) / 2 * len + 0.03 * s, lerpN(topY(u0), baseY, k + 0.2), x0 + u1 * len, lerpN(topY(u1), baseY, k + 0.45)); g.stroke(); }      // (soft folds in the wool)
  if (lit > 0) { g.fillStyle = `rgba(255,226,170,${0.07 * lit})`; g.fillRect(-1e4, -1e4, 2e4, 2e4); } g.restore();
  fillInk(g, smooth([[x0 - 0.04 * s, baseY - 0.02 * s], [x0 - 0.035 * s, topY(0) + 0.03 * s], [x0 + 0.02 * s, topY(0) - 0.005 * s], [x0 + 0.09 * s, topY(0.04)], [x0 + 0.075 * s, baseY - 0.02 * s]], 3), "#666c76", w); };      // (the turned-down fold over the jaw)
const lerpN = (a: number, b: number, u: number) => a + (b - a) * u;

/** a torch (flashlight): its back end at the hand, pointing along dir (unit), length len px; returns its lit tip */
export const torch = (g: G, hand: P2, dir: P2, len: number): P2 => { const n: P2 = [-dir[1], dir[0]], r = len * 0.13, tip: P2 = [hand[0] + dir[0] * len * 0.75, hand[1] + dir[1] * len * 0.75], back: P2 = [hand[0] - dir[0] * len * 0.25, hand[1] - dir[1] * len * 0.25];
  fillInk(g, [[back[0] + n[0] * r, back[1] + n[1] * r], [tip[0] + n[0] * r, tip[1] + n[1] * r], [tip[0] - n[0] * r, tip[1] - n[1] * r], [back[0] - n[0] * r, back[1] - n[1] * r]], "#2e3036", Math.max(1.5, len * 0.04));
  const hd: P2 = [tip[0] + dir[0] * len * 0.12, tip[1] + dir[1] * len * 0.12]; fillInk(g, [[tip[0] + n[0] * r * 1.4, tip[1] + n[1] * r * 1.4], [hd[0] + n[0] * r * 1.4, hd[1] + n[1] * r * 1.4], [hd[0] - n[0] * r * 1.4, hd[1] - n[1] * r * 1.4], [tip[0] - n[0] * r * 1.4, tip[1] - n[1] * r * 1.4]], "#9a9ca4", Math.max(1.5, len * 0.04));
  g.fillStyle = "#fff4cc"; g.beginPath(); g.ellipse(hd[0], hd[1], r * 0.5, r * 1.3, Math.atan2(dir[1], dir[0]), 0, 7); g.fill(); return hd; };

/** a soft light cone from a to the spot at b (radius rb px), its strength k 0..1: added to the picture */
export const beam = (g: G, a: P2, b: P2, ra: number, rb: number, k: number, col = "255,236,190", spot = true) => { if (k <= 0) return; const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n: P2 = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d];
  g.save(); g.globalCompositeOperation = "lighter"; g.filter = `blur(${Math.max(2, rb * 0.12)}px)`;
  const gr = g.createLinearGradient(a[0], a[1], b[0], b[1]); gr.addColorStop(0, `rgba(${col},${0.42 * k})`); gr.addColorStop(1, `rgba(${col},${0.1 * k})`); g.fillStyle = gr;
  path(g, [[a[0] + n[0] * ra, a[1] + n[1] * ra], [b[0] + n[0] * rb, b[1] + n[1] * rb], [b[0] - n[0] * rb, b[1] - n[1] * rb], [a[0] - n[0] * ra, a[1] - n[1] * ra]]); g.fill();
  if (spot) { const sp = g.createRadialGradient(b[0], b[1], 0, b[0], b[1], rb * 1.1); sp.addColorStop(0, `rgba(${col},${0.5 * k})`); sp.addColorStop(1, `rgba(${col},0)`); g.fillStyle = sp; g.beginPath(); g.ellipse(b[0], b[1], rb * 1.1, rb * 0.7, 0, 0, 7); g.fill(); } g.restore(); };

/** the raft of raincoats, side on: a long rubber pontoon (4.3 m: the FBI's 6 x 14 ft), its stitched seams; drawn in front of the sitters (it
 *  hides their hips and legs). c the waterline's middle, s px per metre, the raft's own tilt rock (radians). The back half (the far tube) is
 *  drawn first by raftBack. */
export const RAFT = { len: 4.3, tube: 0.3, floorTop: 0.2 };      // (low tubes: the sitters show from the waist up)
export const raftBack = (g: G, s: number) => { const L = RAFT.len * s / 2, T = RAFT.tube * s; fillInk(g, smooth([[-L, -T * 0.9], [0, -T * 1.05], [L, -T * 0.9], [L, -T * 0.6], [-L, -T * 0.6]], 5), "#565e4c", Math.max(2, s * 0.012)); };
export const raftFront = (g: G, s: number) => { const L = RAFT.len * s / 2, T = RAFT.tube * s, w = Math.max(2, s * 0.014), m = s;
  // (its top line dips a little between the seats: soft rubber, not a hull)
  const tube = smooth([[-L - T * 0.3, -T * 0.55], [-L + T * 0.2, -T * 1.0], [-1.35 * m, -T * 1.06], [-0.675 * m, -T * 0.86], [0, -T * 1.06], [0.675 * m, -T * 0.86], [1.35 * m, -T * 1.06], [L - T * 0.2, -T * 1.0], [L + T * 0.3, -T * 0.55], [L - T * 0.1, T * 0.0], [0, T * 0.05], [-L + T * 0.1, T * 0.0]], 5);
  fillInk(g, tube, "#7c866e", w); g.save(); path(g, tube); g.clip();
  for (let i = -6; i < 6; i += 2) { g.fillStyle = "rgba(30,40,20,0.14)"; g.fillRect((i / 5.6) * L, -T * 1.2, L / 5.6, T * 1.4); }      // (the raincoats' panels: every other one a shade darker)
  g.fillStyle = "rgba(255,255,240,0.12)"; g.fillRect(-L * 1.2, -T * 1.1, L * 2.4, T * 0.3); g.fillStyle = "rgba(0,0,10,0.22)"; g.fillRect(-L * 1.2, -T * 0.25, L * 2.4, T * 0.4);
  g.strokeStyle = "rgba(236,228,190,0.85)"; g.lineWidth = Math.max(1.5, s * 0.01); g.setLineDash([s * 0.03, s * 0.022]);      // (the stitched seams across the tube, pale thread)
  for (let i = -6; i <= 6; i++) { const x = (i / 5.6) * L; g.beginPath(); g.moveTo(x, -T * 1.1); g.lineTo(x + T * 0.06, T * 0.05); g.stroke(); }
  g.beginPath(); g.moveTo(-L, -T * 0.48); g.lineTo(L, -T * 0.48); g.stroke(); g.setLineDash([]); g.restore(); };

/** a wooden paddle along the line from grip to blade end (picture px): a shaft and a broad blade at the far end */
export const paddle = (g: G, grip: P2, end: P2, s: number, long = false) => { const d = Math.hypot(end[0] - grip[0], end[1] - grip[1]) || 1, u: P2 = [(end[0] - grip[0]) / d, (end[1] - grip[1]) / d], n: P2 = [-u[1], u[0]], r = s * 0.022, bl = d * (long ? 0.44 : 0.32), bw = s * (long ? 0.062 : 0.08), w = Math.max(1.5, s * 0.01);      // (long: a board-like blade, as a paddle cut from a plank)
  const b0: P2 = [end[0] - u[0] * bl, end[1] - u[1] * bl];
  fillInk(g, [[grip[0] + n[0] * r, grip[1] + n[1] * r], [b0[0] + n[0] * r, b0[1] + n[1] * r], [b0[0] - n[0] * r, b0[1] - n[1] * r], [grip[0] - n[0] * r, grip[1] - n[1] * r]], "#9a7046", w);
  fillInk(g, smooth([[b0[0] + n[0] * r, b0[1] + n[1] * r], [b0[0] + u[0] * bl * 0.3 + n[0] * bw, b0[1] + u[1] * bl * 0.3 + n[1] * bw], [end[0] + n[0] * bw * 0.8, end[1] + n[1] * bw * 0.8], [end[0] - n[0] * bw * 0.8, end[1] - n[1] * bw * 0.8], [b0[0] + u[0] * bl * 0.3 - n[0] * bw, b0[1] + u[1] * bl * 0.3 - n[1] * bw], [b0[0] - n[0] * r, b0[1] - n[1] * r]], 4), "#a87c50", w); };

/** the waterline along a floating thing from x0 to x1 at y (picture px): a soft dark reflection under it and small crests moving, feathered
 *  at both ends (no hard band) */
export const waterline = (g: G, x0: number, x1: number, y: number, t: number, s: number) => { const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
  g.save(); const sh = g.createRadialGradient(cx, y + s * 0.05, 0, cx, y + s * 0.05, hw * 1.1); sh.addColorStop(0, "rgba(4,8,16,0.55)"); sh.addColorStop(1, "rgba(4,8,16,0)"); g.fillStyle = sh; g.save(); g.translate(cx, y + s * 0.05); g.scale(1, 0.12); g.beginPath(); g.arc(0, 0, hw * 1.1, 0, 7); g.restore(); g.fill();
  g.strokeStyle = "rgba(170,195,235,0.5)"; g.lineCap = "round"; g.lineWidth = Math.max(1.5, s * 0.012);
  for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, x = x0 - hw * 0.15 + u * (x1 - x0 + hw * 0.3), ph = t * 2.2 + i * 1.7, yy = y + Math.sin(ph) * s * 0.02 + s * 0.01, len = s * (0.18 + 0.08 * Math.sin(i * 3.1)), al = 0.5 * Math.min(1, 4 * Math.min(u, 1 - u));
    g.globalAlpha = al; g.beginPath(); g.moveTo(x - len / 2, yy); g.quadraticCurveTo(x, yy - s * 0.025, x + len / 2, yy); g.stroke(); }
  g.restore(); };
