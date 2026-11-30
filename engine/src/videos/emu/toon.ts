// Our own flat 2D cartoon cast (riflemen, officer, townsfolk, kid, parent) + 2D effects, drawn on a canvas.
// Construction v2 (characters.md, our own cast): superellipse heads (pointed crown 1.75 / full jaw 2.3, chin taper,
// seeded side bulge + tilt), bean torsos, single-stroke limbs with ink-dot hands, a thick-thin plum outline weighted
// away from the light, soft painted crescents, deadpan lidded eyes, no blush, no catchlights.
// Design space 600 x 1000 units (soles at y = 975); the canvas transform scales it.
export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
type C3 = [number, number, number];
const SH_SKIN: C3 = [0.96, 0.86, 0.84]; // measured shadow/lit ratio on skin heads
const SH_CLOTH: C3 = [0.64, 0.66, 0.74]; // torsos: lit side -> far side ~0.65
const SH_FELT: C3 = [0.62, 0.62, 0.7];

export type Build = "adult" | "stout" | "kid";
export type Outfit = {
  jacket: string; pants: string; boots: string; hat?: string | null; belt?: string | null; buttons?: string; rifle?: boolean;
  sash?: string; sword?: boolean; moustache?: string; skin?: string; head?: number; cap?: string; hair?: string; dress?: string;
  build?: Build;
  /** Sam Browne belt colour (Australian army, 1932) */
  sam?: string;
  /** Sir Digsworth extras: monocle, pipe, bow tie, waistcoat, cane */
  sir?: boolean;
  /** a full beard over the chin and the jaw (Roberts' bedtime: the rum pirate's ginger beard); the mouth drawn over it */
  beard?: string;
  /** Short 2 (Blackbeard, Charleston 1718), all opt-in: the beard plaited in two tails tied with ribbons (this colour); slow matches tucked
   *  in the hat band, their tips glowing and smoking upward over the hat (setMatchT drives the smoke); two pistol butts in the sash;
   *  the tricorn without Roberts' red feather */
  braids?: string; matches?: boolean; pistols?: boolean; feather?: boolean;
  /** Short 3 (the bakers, 1327), opt-in: a floury apron over the front (this colour), no buttons; a square patch sewn on the tunic (this colour) */
  apron?: string; patch?: string;
  /** The Pig War (batch 2, Short 1), opt-in: side-whiskers (mutton chops) down each cheek to the jaw, this colour, with no moustache */
  whiskers?: string;
};
type P2 = [number, number];

const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c: string, k: number) => mul(c, [k, k, k]);
export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
/** deterministic per-character random in [0, 1) */
export const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q: P2, a: number, c: P2): P2 => rotPts([q], a, c[0], c[1])[0];
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** smooth curve from a through (near) k to b, as a polyline */
export const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export const RIFLEMAN: Outfit = { jacket: "#357650", pants: "#3d4440", boots: INK, hat: "shako", belt: "#f1efe6", buttons: "#d9dde0", rifle: true };
export const OFFICER: Outfit = { ...RIFLEMAN, hat: "shako_tall", buttons: "#e8c45a", sash: "#c0353a", sword: true, moustache: "#4a3020", rifle: false, belt: null, build: "stout" };
export const KID: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" };
export const PARENT: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a" };
export const SKINS = [SKIN, "#f5c9a0", "#ecd0b6", "#c99067"];

export const soldier = (v = 0, extra: Partial<Outfit> = {}): Outfit => {
  const o: Outfit = { ...RIFLEMAN, skin: SKINS[v % 4] };
  if (v % 4 === 1) o.moustache = "#4a3426";
  if (v % 4 === 3) o.moustache = "#2a201a";
  return { ...o, ...extra };
};

export const townsfolk = (v = 0): Outfit => {
  const coats = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9"];
  const o: Outfit = { jacket: coats[v % 6], pants: "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4] };
  return v % 2 ? { ...o, hat: "bonnet", dress: ["#d9a441", "#c25a7a", "#5a8fc2"][v % 3] } : { ...o, hat: "tophat" };
};

/** per-draw extras, set by bodyFront / bodySide before the face is drawn */
let SIR = false, TALK = 0, BACK = false;
/** 0..1 mouth opening for lip-sync (overrides the expression's mouth while > 0.12) */
export const setTalk = (t: number) => { TALK = t; };
/** Short 4, opt-in: round wire glasses over the eyes (this frame colour) for the next figures drawn; null for none (the default) */
let GLASSES: string | null = null;
export const setGlasses = (c: string | null) => { GLASSES = c; };
let MATCH_T = 0;
/** the time the slow matches' smoke is drawn at (seconds; Short 2) */
export const setMatchT = (t: number) => { MATCH_T = t; };
export const TWEED = "#9a7748", TWEED_DARK = "#6f5236", GOLD = "#e9b93a";
export const SIR_DIGSWORTH: Outfit = { jacket: TWEED, pants: "#4d4756", boots: INK, hat: "cap", cap: "#8b6b47", moustache: "#5a3a20", buttons: GOLD, sir: true };

export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  /** [angle, cx, cy] rotation about (cx, cy), optional post-translation [.., dx, dy] */
  rot: number[] | null = null;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  /** filled shape with an ink outline; fill=null draws the outline only */
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  /** thick round-capped limb with an ink rim (effects, rope) */
  line(pts: P2[], fill: string, w: number, ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.9; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  /** draw with a closed shape as clip */
  clip(pts: P2[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  /** flat fill + soft crescent on the side away from the light (light = canvas angle the light comes FROM).
   *  Radial ramp centred `shift` R toward the light: flat out to ~0.6 R on the far side, full shadow by ~0.8 R. */
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** broad gradient across a shape along the light: lit edge = base, far edge = shadow (torsos, coats) */
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** thick-thin ink ring: w(θ) = w0 (1 + k cos(θ − thick)), θ from the contour centroid (canvas angles) */
  inkRing(pts: P2[], w0: number, thick: number, k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0]; // outward normal for clockwise-on-screen contours
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  /** flat strap with a thin ink rim (cross belts, sash, rifle, handles) */
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 48): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 8): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

/** tapered stroke, thick end at a: brows, moustache halves */
const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

// ---------------- contours ----------------
export type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };

/** superellipse "bean": separate crown / jaw exponents, egg taper (neg = narrower chin), one-side bulge, soft noise.
 *  Points run right -> down -> left -> up (clockwise on screen). */
export const blobPts = (cx: number, cy: number, B: Blob, n = 72): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

/** measured head: H/W 0.94, slightly pointed crown (1.75), fuller jaw (2.3), chin taper -0.12, 8 % bulge to the facing side */
export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});

/** thickest outline direction: away from the light, pulled toward the ground (64 deg measured for upper-left light) */
export const thickAngle = (light: number) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

// ---------------- faces ----------------
export type Expr = "neutral" | "stern" | "grin" | "laugh" | "whistle" | "nervous" | "shock" | "relief" | "relief_open" | "dazed"
  | "pained" | "smile" | "smile_closed" | "lick" | "yawn" | "sniff" | "doubt" | "shout" | "startled";
type EyeK = "dot" | "small" | "lid" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf" | "spiral";
type MouthK = "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave" | "teeth" | "lick";
/** eyes [back, front], brows [inner, outer] offsets in u (+ = down), mouth kind */
const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK }> = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  shout: { eye: ["small", "small"], brow: [7, -3], mouth: "O" },
  startled: { eye: ["small", "small"], brow: [-2, -2], mouth: "O" },      // (Short 4, opt-in: shock under a brim: eyes wide, the brows lifted only a little so they stay under a helmet or cap)      // (Short 4, opt-in: shouting in a fight: eyes wide open, brows drawn down at the middle, the mouth wide open)
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
  // (Short 2: a yawn, a sniff with closed eyes, a doubting look with the brows up)
  yawn: { eye: ["squeeze", "squeeze"], brow: [-2, 2], mouth: "O" },
  sniff: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "smirk" },
  doubt: { eye: ["dot", "lid"], brow: [-7, 1], mouth: "dash" },
};
const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
const eyeKind = (k: EyeK, lid: number): EyeK =>
  lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b: boolean | number | undefined) => (b === true ? 1 : Number(b) || 0);

const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string) => {
  const lx = x + look * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
    default: {
      const s: P2[] = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
};

/** open "D" mouth with a white teeth band (+ tongue) */
const dmouth = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number, tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (p: Pen, kind: MouthK, mx: number, my: number, u: number, k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
    case "lick": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u); break;
  }
};

/** face v2 (front / 3-4). u = 1 % of the head path width W. Eyes 26u apart on the centre line, brows 20u up, mouth 20u
 *  down, everything slid toward the facing side. No blush, no catchlights. */
const faceFront = (p: Pen, cx: number, cy: number, W: number, expr: Expr, facing: number, look: number, lid: number, brim: boolean,
  skin: string, moustache?: string, stout = false) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    eye(p, kind, x, ey, u, side, look, skin);
    const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u;
    if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
  }
  if (GLASSES) { for (const side of [-1, 1]) p.ell(fx + side * ex, ey, 9.5 * u, 8.5 * u, null, 2.4 * u); p.stroke([[fx - ex + 9.5 * u, ey - 1 * u], [fx + ex - 9.5 * u, ey - 1 * u]], 2.2 * u); }
  const mx = cx + 8 * u * facing, my = cy + (SIR ? 29 : 20) * u;
  if (TALK > 0.12 && F.mouth !== "O" && F.mouth !== "laugh" && F.mouth !== "teeth") {
    const k = Math.min(1, TALK);
    p.ell(mx, my + 1 * u, (4.5 + 3.5 * k) * u, (1.5 + 6.5 * k) * u, MOUTH, 3 * u);
  } else mouth(p, F.mouth, mx, my, u);
  if (moustache) for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 19 : 15) * u, cy + (stout ? 10.5 : 15) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (SIR) {
    // handlebar moustache: two fat curls
    for (const s of [-1, 1]) {
      const c = curve([mx + s * 1 * u, cy + 12 * u], [mx + s * 12 * u, cy + 18.5 * u], [mx + s * 22 * u, cy + 7.5 * u], 12);
      p.stroke(c, 8.5 * u, INK); p.stroke(c, 5.2 * u, "#6b4424");
    }
    // monocle on his left eye (screen right) with a little chain
    let ox = fx + ex, oy = ey - 1 * u;
    if (MONO.d > 0.001) {      // (Short 3: dropped out of the eye: it hangs on its chain from the waistcoat's buttonhole, swinging)
      const ax = ox + 20 * u, ay = oy + 62 * u, k = MONO.d * MONO.d * (3 - 2 * MONO.d), hx = ax + MONO.sw * u, hy = ay + 26 * u; ox = ox + (hx - ox) * k; oy = oy + (hy - oy) * k;
      p.stroke([[ax, ay], [ox + 4 * u, oy - 10 * u]], 1.4 * u, GOLD); }
    else if (MONO.down) p.stroke(curve([ox + 9 * u, oy + 8 * u], [ox + 22 * u, oy + 40 * u], [ox + 20 * u, oy + 62 * u]), 1.4 * u, GOLD);      /* (to the same buttonhole the dropped monocle hangs from) */
    else p.arc(ox + 10 * u, oy + 4 * u, 9 * u, 30 * u, -70, 60, 1.4 * u, GOLD);
    p.ell(ox, oy, 11.5 * u, 11.5 * u, null, 6.2 * u);
    p.arc(ox, oy, 11.5 * u, 11.5 * u, 0, 360, 3.4 * u, GOLD);
    p.arc(ox - 2 * u, oy - 2 * u, 7 * u, 7 * u, 200, 260, 1.6 * u, "#ffffff");
    // pipe held in the corner of the mouth
    const a0: P2 = [mx + 2.5 * u, my + 0.8 * u], a1: P2 = [mx + 25 * u, my + 8.5 * u];
    p.band([a0, a1], "#3a261a", 3.6 * u, 1.5 * u, "round");
    p.poly([[a1[0] - 5 * u, a1[1] - 13 * u], [a1[0] + 9 * u, a1[1] - 13 * u], [a1[0] + 7.5 * u, a1[1] + 4 * u], [a1[0] - 3.5 * u, a1[1] + 4 * u]], "#8a5226", 2.6 * u);
    p.ell(a1[0] + 2 * u, a1[1] - 13 * u, 7 * u, 2.2 * u, "#ff8a2a", 2 * u);
  }
  if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

/** profile face (facing screen-right): one eye, brow, nose tick, mouth near the front edge; no skin bump nose, no ear */
const faceSide = (p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, brim: boolean, skin: string, moustache?: string, stout = false) => {
  const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);
  const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
  else taper(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - u + dO * u], 5 * u, 2.5 * u);
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  if (TALK > 0.12) p.ell(hx + 34 * u, hy + (SIR ? 28.5 : 22) * u, (3.5 + 2 * TALK) * u, (1.5 + 5.5 * Math.min(1, TALK)) * u, MOUTH, 3 * u);
  else mouth(p, F.mouth, hx + 33 * u, hy + (SIR ? 28.5 : 21) * u, u, 0.62);
  if (moustache) taper(p, [hx + 41 * u, hy + 13.5 * u], [hx + 25 * u, hy + (stout ? 11.5 : 16) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (SIR) {
    const c = curve([hx + 46 * u, hy + 11.5 * u], [hx + 33 * u, hy + 18.5 * u], [hx + 21 * u, hy + 8 * u], 12);
    p.stroke(c, 8.5 * u, INK); p.stroke(c, 5.2 * u, "#6b4424");
    p.ell(ex, ey - u, 11 * u, 11.5 * u, null, 6.2 * u);
    p.arc(ex, ey - u, 11 * u, 11.5 * u, 0, 360, 3.4 * u, GOLD);
    const a0: P2 = [hx + 37 * u, hy + 29 * u], a1: P2 = [hx + 61 * u, hy + 36 * u];
    p.band([a0, a1], "#3a261a", 3.6 * u, 1.5 * u, "round");
    p.poly([[a1[0] - 5 * u, a1[1] - 13 * u], [a1[0] + 9 * u, a1[1] - 13 * u], [a1[0] + 7.5 * u, a1[1] + 4 * u], [a1[0] - 3.5 * u, a1[1] + 4 * u]], "#8a5226", 2.6 * u);
    p.ell(a1[0] + 2 * u, a1[1] - 13 * u, 7 * u, 2.2 * u, "#ff8a2a", 2 * u);
  }
  if (expr === "nervous") p.ell(hx - 30 * u, hy - 24 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

// ---------------- hats ----------------
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
/** parts of a hat that sit behind the head (bonnet) */
const hatBehind = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, thick: number, ow: number, side: boolean) => {
  if (o.hat === "tiewig" || o.hat === "fullwig") {      // (Short 2: the governor's white tie-wig, two rolls over each ear; the passenger's brown full-bottomed wig, curls to the shoulders)
    const full = o.hat === "fullwig", col = o.hair ?? (full ? "#6a4226" : "#eeeae2"), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
    for (const sd of side ? [-1] : [-1, 1]) for (let i = 0; i < (full ? 5 : 2); i++) {
      const x = cx + sd * H.a * (full ? 0.98 + 0.05 * (i % 2) : 0.96), y = hc - (full ? 0.18 : 0.06) * HH + i * (full ? 0.2 : 0.15) * HH, r = (full ? 0.2 : 0.15) * W;
      p.ell(x, y, r, r * 0.9, col, ow * 0.8); p.arc(x - sd * 2 * u, y, r * 0.5, r * 0.4, 200, 340, 1.4 * u, mix(col, "#000000", 0.35)); }
    return; }
  if (o.hat === "hood") {      // (Short 3: the serjeant's hood: its back round the head, its long tail (liripipe) hanging behind to the shoulder)
    const col = o.cap ?? "#b0302a", W = 2 * H.a, HH = 2 * H.b, u = W / 100, sd = side ? -1 : 1;
    p.stroke(curve([cx + sd * 0.75 * H.a, hc - 0.7 * H.b], [cx + sd * 1.35 * H.a, hc + 0.1 * H.b], [cx + sd * 1.3 * H.a, hc + 1.25 * H.b]), 6 * u, shade(col, 0.85));
    const bb = blobPts(cx, hc + 0.14 * HH, { ...H, a: H.a * 1.24, b: H.b * 1.2, asym: 0, egg: 0.02, seed: H.seed + 5 });
    p.shadedFill(bb, col, mul(col, SH_CLOTH), light, H.a * 1.24); p.inkRing(bb, ow * 0.85, thick); return; }
  if (o.hat !== "bonnet") return;
  const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, { ...H, a: H.a * 1.17, b: H.b * 1.13, asym: 0, egg: 0.04, seed: H.seed + 3 });
  p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
  p.inkRing(bb, ow * 0.85, thick);
};

const hatOn = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, seed: number, facing: number, side: boolean) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5)); // tilt with the head, +-2 deg extra
  const R = (pts: P2[]) => rotPts(pts, a, cx, hc);
  const sag = (yb: number, wb: number): P2[] => {
    const base: P2[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    return base;
  };
  if (o.hat === "shako" || o.hat === "shako_tall") {
    const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
    if (tall) p.clip(body, () => p.band(R([[cx - wt - 5 * u, yb - ht + 0.07 * HH], [cx + wt + 5 * u, yb - ht + 0.07 * HH]]), "#e8c45a", 0.06 * HH, 1.5 * u));
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) {
      p.poly(R([[cx + 36 * u, yb - 1 * u], [cx + 60 * u, yb + 8 * u], [cx + 34 * u, yb + 6 * u]]), "#16171b", 2.5 * u);
      const [tx, ty] = R([[cx + 24 * u, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
    } else {
      const [px, py] = R([[cx + 3 * u * facing, yb + 3 * u]])[0];
      p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg); // peak
      const [bx, by] = R([[cx, yb - 0.45 * ht]])[0];
      p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg); // badge plate
      p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
      const [tx, ty] = R([[cx, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u); // green tuft
    }
  } else if (o.hat === "cap" || o.hat === "hair") {
    const cut = crown + (o.hat === "cap" ? 0.3 : 0.42) * HH;
    const keep = (x: number, y: number) => y < cut || (side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b);
    // start the arc at the first kept point after a dropped one, so the kept run is contiguous and the cut closes it
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03] as P2);
    if (arc.length < 3) return;
    if (o.hat === "hair") { // scalloped lower edge
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      for (let i = 1; i < 6; i++) arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 4 * u : 0)]);
    }
    const col = o.hat === "cap" ? o.cap! : o.hair!;
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    p.poly(arc, null, ow);
    if (o.hat === "hair") {
      const s = side ? -1 : facing || 1;
      p.stroke([[cx + s * 10 * u, cut - 30 * u], [cx + s * 2 * u, cut - 12 * u]], 1.2 * u);
    }
    if (o.hat === "cap") {
      const deg = (a * 180) / Math.PI;
      if (side) p.poly(R([[cx + 40 * u, cut - 2 * u], [cx + 74 * u, cut + 4 * u], [cx + 40 * u, cut + 6 * u]]), shade(col, 0.8), ow);
      else {
        const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([[cx + s * 4 * u, cut + 1.5 * u]])[0];
        p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
      }
    }
  } else if (o.hat === "slouch" || o.hat === "peaked") {
    // Australian slouch hat (wide brim, creased crown, one side pinned up) / officer's peaked cap
    const col = o.cap ?? "#8c7a4f", sl = o.hat === "slouch", deg = (a * 180) / Math.PI;
    const yb = crown + (sl ? 0.26 : 0.24) * HH, ht = (sl ? 0.4 : 0.3) * HH, wb = (sl ? 0.4 : 0.44) * W, wt = (sl ? 0.3 : 0.53) * W;
    if (sl) {
      const [bx, by] = R([[cx + (side ? 5 * u : 0), yb + 2 * u]])[0];
      p.ell(bx, by, (side ? 0.68 : 0.72) * W, 0.07 * HH, shade(col, 0.8), ow, 0, 360, deg);
    }
    const top: P2[] = sl
      ? [[cx - wt, yb - ht + 7 * u], [cx - wt * 0.55, yb - ht - 3 * u], [cx, yb - ht + 6 * u], [cx + wt * 0.55, yb - ht - 3 * u], [cx + wt, yb - ht + 7 * u]]
      : [[cx - wt, yb - ht + 5 * u], [cx - wt * 0.6, yb - ht - 2 * u], [cx + wt * 0.6, yb - ht - 2 * u], [cx + wt, yb - ht + 5 * u]];
    const body = R([...sag(yb, wb).reverse(), ...top]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wb - 6 * u, yb - 0.075 * HH], [cx + wb + 6 * u, yb - 0.075 * HH]]), sl ? shade(col, 0.66) : shade(col, 0.78), 0.1 * HH, 1.2 * u));
    p.poly(body, null, ow);
    if (sl) {
      const s = side ? -1 : 1; // pinned-up brim + rising-sun badge
      p.poly(R([[cx + s * 0.52 * W, yb + 2 * u], [cx + s * 0.74 * W, yb - 2 * u], [cx + s * 0.6 * W, yb - 0.3 * HH], [cx + s * 0.4 * W, yb - 0.06 * HH]]), shade(col, 0.9), 2.6 * u);
      const [gx, gy] = R([[cx + s * 0.56 * W, yb - 0.13 * HH]])[0];
      p.dot(gx, gy, 4.2 * u, INK); p.dot(gx, gy, 3 * u, "#d8b24a");
    } else if (!BACK) {
      if (side) p.poly(R([[cx + 38 * u, yb - 1 * u], [cx + 66 * u, yb + 9 * u], [cx + 36 * u, yb + 7 * u]]), "#3b2a1e", 2.5 * u);
      else { const [px, py] = R([[cx + 3 * u * facing, yb + 3 * u]])[0]; p.ell(px, py, 37 * u, 0.05 * HH, "#3b2a1e", 2.5 * u, 0, 180, deg); }
      const [gx, gy] = R([[cx + (side ? 30 * u : 0), yb - 0.19 * HH]])[0];
      p.dot(gx, gy, 5.4 * u, INK); p.dot(gx, gy, 4 * u, "#e2bb4c");
    }
  } else if (o.hat === "tophat") {
    const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.13 * HH], [cx + wt + 4 * u, yb - 0.13 * HH]]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "tricorn") {
    // (Roberts' bedtime: Bartholomew Roberts' black tricorn, broad and low with its brim turned up on three sides, gold trim, his red feather
    //  (Johnson 1724); the reviewer: the first one read as a paper crown)
    const yb = crown + 0.3 * HH, col = "#26222c", f = facing || 0;
    const [kx, ky] = R([[cx + f * 0.04 * W, yb - 0.3 * HH]])[0];
    p.ell(kx, ky, 0.36 * W, 0.17 * HH, col, ow, 0, 360, (a * 180) / Math.PI);      // (the crown behind the turned-up brim)
    const brimPts = R([[cx - 0.74 * W, yb - 0.2 * HH], [cx - 0.42 * W, yb - 0.3 * HH], [cx + f * 0.04 * W, yb - 0.24 * HH], [cx + 0.42 * W, yb - 0.3 * HH], [cx + 0.74 * W, yb - 0.2 * HH],
      [cx + 0.42 * W, yb - 0.02 * HH], [cx + f * 0.06 * W, yb + 0.1 * HH], [cx - 0.42 * W, yb - 0.02 * HH]]);
    p.shadedFill(brimPts, col, mul(col, SH_FELT), light, 0.7 * W, 0.4);
    p.poly(brimPts, null, ow);
    p.stroke(R([[cx - 0.72 * W, yb - 0.2 * HH], [cx - 0.42 * W, yb - 0.29 * HH], [cx + f * 0.04 * W, yb - 0.23 * HH], [cx + 0.42 * W, yb - 0.29 * HH], [cx + 0.72 * W, yb - 0.2 * HH]]), 3 * u, GOLD);
    const fb = R([[cx + 0.4 * W, yb - 0.28 * HH], [cx + 0.55 * W, yb - 0.6 * HH], [cx + 0.75 * W, yb - 0.85 * HH], [cx + 0.66 * W, yb - 0.52 * HH], [cx + 0.48 * W, yb - 0.25 * HH]]);
    if (o.feather !== false) p.poly(fb, "#d0262f", ow * 0.8);
    if (o.matches) for (const sd of [-1, 1]) {      // (Short 2: a slow match tucked in each side of the band, its glowing tip above the brim, the smoke rising straight up over the hat, never down over the face)
      const b0 = R([[cx + sd * 0.5 * W, yb - 0.22 * HH]])[0], b1 = R([[cx + sd * 0.6 * W, yb - 0.4 * HH]])[0];
      LAST_TIPS.push([b1[0], b1[1]]); p.stroke([b0, b1], 5 * u, INK); p.stroke([b0, b1], 3 * u, "#8a7a5a"); if (UNLIT.includes(sd < 0 ? 0 : 1)) { p.dot(b1[0], b1[1], 3.2 * u, "#3a3430"); continue; } p.dot(b1[0], b1[1], 4.2 * u, "#ff7a1a"); p.dot(b1[0], b1[1], 2.2 * u, "#ffe08a");
      for (let i = 0; i < 4; i++) { const age = (((MATCH_T * 0.7 + i / 4 + (sd > 0 ? 0.13 : 0)) % 1) + 1) % 1, r = (3 + 9 * age) * u;
        p.ell(b1[0] + sd * 4 * u * age + 5 * u * Math.sin(6 * age + i), b1[1] - 6 * u - 0.75 * HH * age, r, r, `rgba(205,205,212,${(0.85 * (1 - age) * Math.min(1, age * 6)).toFixed(3)})`, 0); }
    }
  } else if (o.hat === "bandana") {
    // (the rum pirate's red bandana with white dots, knotted at the back)
    const cut = crown + 0.36 * HH, col = o.cap ?? "#c42a2e";
    const pts = hp.filter(([, y]) => y < cut); if (pts.length > 2) { const dome = R([...pts.map((q) => q as P2)]); void dome; }
    const top = R(Array.from({ length: 17 }, (_, i): P2 => { const t = Math.PI * (1 + i / 16); return [cx + H.a * 1.02 * Math.cos(t), crown + 0.36 * HH + (H.b * 1.02 + 0.36 * HH - 0.36 * HH) * 0 + H.b * 1.0 * Math.sin(t) * 0.78]; }));
    p.shadedFill(top, col, mul(col, SH_FELT), light, H.a, 0.4); p.poly(top, null, ow);
    for (let i = 0; i < 9; i++) { const [dx, dy] = R([[cx + (rnd(seed, 40 + i) - 0.5) * 1.5 * H.a, crown + 0.08 * HH + rnd(seed, 60 + i) * 0.22 * HH]])[0]; p.ell(dx, dy, 3 * u, 3 * u, "#f4efe4", 0); }
    const [kx, ky] = R([[cx - (facing || 1) * 0.98 * H.a, cut - 0.02 * HH]])[0];
    p.poly([[kx, ky], [kx - (facing || 1) * 16 * u, ky + 10 * u], [kx - (facing || 1) * 12 * u, ky + 22 * u]], col, ow * 0.8);
  } else if (o.hat === "tiewig" || o.hat === "fullwig" || o.hat === "beanie") {
    // (Short 2: a wig's top, curled at its edge, a parting for the full wig; the young pirate's red knitted cap with a ribbed turn-up)
    const wig = o.hat !== "beanie", col = o.hat === "beanie" ? (o.cap ?? "#c42a2e") : (o.hair ?? (o.hat === "fullwig" ? "#6a4226" : "#eeeae2"));
    const cut = crown + (wig ? 0.21 : 0.24) * HH;      // (above the brows)
    const top = R(Array.from({ length: 17 }, (_, i): P2 => { const t = Math.PI * (1 + i / 16); return [cx + H.a * 1.04 * Math.cos(t), cut + (cut - crown + 3 * u) * Math.sin(t)]; }));
    p.shadedFill(top, col, mul(col, SH_FELT), light, H.a, 0.35); p.poly(top, null, ow);
    if (wig) {      // (the curled edge over the brow: a row of small rolls)
      for (let i = 0; i < 7; i++) { const [x, y] = R([[cx - 0.86 * H.a + (1.72 * H.a * i) / 6, cut - 1 * u]])[0]; p.ell(x, y, 0.08 * W, 0.05 * HH, col, 2 * u); }
      if (o.hat === "fullwig") p.stroke(R([[cx, crown + 2 * u], [cx + 2 * u, cut - 6 * u]]), 1.6 * u, mix(col, "#000000", 0.4));
      if (o.hat === "tiewig" && !side) for (const sd of [-1, 1]) { const [x, y] = R([[cx + sd * 0.98 * H.a, cut + 0.08 * HH]])[0]; p.ell(x, y, 0.11 * W, 0.07 * HH, col, 2 * u); }
    } else {
      const band = R([[cx - 1.06 * H.a, cut - 0.07 * HH], [cx + 1.06 * H.a, cut - 0.07 * HH], [cx + 1.08 * H.a, cut + 0.05 * HH], [cx - 1.08 * H.a, cut + 0.05 * HH]]);
      p.shadedFill(band, shade(col, 0.88), mul(col, SH_FELT), light, H.a, 0.35); p.poly(band, null, ow * 0.9);
      for (let i = 1; i < 9; i++) { const x = cx - 1.06 * H.a + (2.12 * H.a * i) / 9; p.stroke(R([[x, cut - 0.06 * HH], [x, cut + 0.04 * HH]]), 1.3 * u, shade(col, 0.6)); }
      const [kx, ky] = R([[cx, crown - 2 * u]])[0]; p.ell(kx, ky, 0.07 * W, 0.04 * HH, shade(col, 0.9), 2 * u);
    }
  } else if (o.hat === "helmet") {      // (Short 4, opt-in: the US M1 steel helmet: a dome a little wider than the skull, low over the brows, a flat rim; olive drab)
    const col = o.cap ?? "#5a6440", cut = crown + 0.235 * HH;      // (the rim above the brows, so no brow is ever drawn on the dome; a deep round dome down over the ears, a narrow rolled rim: the M1, not the flat-brimmed British helmet)
    const dome = R(Array.from({ length: 21 }, (_, i): P2 => { const t = Math.PI * (1 + i / 20); return [cx + H.a * 1.1 * Math.cos(t), cut + (cut - crown + 12 * u) * Math.sin(t)]; }));
    p.shadedFill(dome, col, mul(col, SH_FELT), light, H.a, 0.35); p.poly(dome, null, ow);
    const rim = R(Array.from({ length: 13 }, (_, i): P2 => { const t = Math.PI * (i / 12); return [cx - H.a * 1.13 * Math.cos(t), cut - 0.01 * HH + 0.02 * HH * Math.sin(t)]; }));
    p.stroke(rim, 4.2 * u, shade(col, 0.8)); p.stroke(rim, 1.4 * u, INK);
  } else if (o.hat === "stahlhelm") {      // (Short 4, opt-in: the German steel helmet's plain silhouette, no decals: a dome and a flared skirt over the ears and neck; field grey)
    const col = o.cap ?? "#5e6258", cut = crown + 0.3 * HH;
    const dome = R(Array.from({ length: 19 }, (_, i): P2 => { const t = Math.PI * (1 + i / 18); return [cx + H.a * 1.06 * Math.cos(t), cut + (cut - crown + 10 * u) * Math.sin(t)]; }));
    p.shadedFill(dome, col, mul(col, SH_FELT), light, H.a, 0.35); p.poly(dome, null, ow);
    for (const sd of [-1, 1]) { const sk = R([[cx + sd * 1.0 * H.a, cut - 0.03 * HH], [cx + sd * 1.24 * H.a, cut + 0.1 * HH], [cx + sd * 1.06 * H.a, cut + 0.11 * HH], [cx + sd * 0.86 * H.a, cut + 0.01 * HH]]); p.shadedFill(sk, shade(col, 0.88), mul(col, SH_FELT), light, H.a, 0.3); p.poly(sk, null, ow * 0.9); }
    p.stroke(R([[cx - 0.98 * H.a, cut - 0.02 * HH], [cx + 0.98 * H.a, cut - 0.02 * HH]]), 2.4 * u, INK);
  } else if (o.hat === "fieldcap") {      // (Short 4, opt-in: the German M43 field cap: a soft crown with a short visor; field grey)
    const col = o.cap ?? "#6a6e62", cut = crown + 0.24 * HH;
    const top = R(Array.from({ length: 17 }, (_, i): P2 => { const t = Math.PI * (1 + i / 16); return [cx + H.a * 1.0 * Math.cos(t), cut + (cut - crown + 4 * u) * Math.sin(t)]; }));
    p.shadedFill(top, col, mul(col, SH_CLOTH), light, H.a, 0.3); p.poly(top, null, ow);
    const vx = cx + (facing || 0) * 0.25 * H.a, vis = R([[vx - 0.62 * H.a, cut - 0.01 * HH], [vx + 0.62 * H.a, cut - 0.01 * HH], [vx + 0.5 * H.a, cut + 0.035 * HH], [vx - 0.5 * H.a, cut + 0.035 * HH]]);
    p.shadedFill(vis, shade(col, 0.7), mul(col, SH_CLOTH), light, H.a, 0.3); p.poly(vis, null, ow * 0.9);
  } else if (o.hat === "beret") {      // (Short 4, opt-in: a black Basque beret, flat, tilted to one side, a little stalk on top)
    const col = o.cap ?? "#1e1e24", cut = crown + 0.12 * HH;
    const b = R(Array.from({ length: 21 }, (_, i): P2 => { const t = (2 * Math.PI * i) / 20; return [cx + 0.22 * H.a + H.a * 1.08 * Math.cos(t), cut + 0.07 * HH * Math.sin(t) - 0.03 * HH * Math.cos(t)]; }));
    p.shadedFill(b, col, mul(col, SH_FELT), light, H.a, 0.3); p.poly(b, null, ow);
    p.stroke(R([[cx + 0.22 * H.a, cut - 0.07 * HH], [cx + 0.24 * H.a, cut - 0.1 * HH]]), 2.5 * u);
  } else if (o.hat === "basque") {      // (Short 4 v8, opt-in: a Basque beret drawn to read as one: a wide soft disc a third wider than the skull, worn tilted with its overhang out over one side, a slight droop there, a pale crease, the little stalk on top)
    const col = o.cap ?? "#1e1e24", cut = crown + 0.16 * HH, bx = cx + 0.3 * H.a;
    const top = Array.from({ length: 25 }, (_, i): P2 => { const t = Math.PI * (1 + i / 24); return [bx + H.a * 1.3 * Math.cos(t), cut + 0.14 * HH * Math.sin(t) + 0.05 * HH * Math.cos(t)]; });
    const bot = Array.from({ length: 13 }, (_, i): P2 => { const t = Math.PI * (i / 12); return [bx + H.a * 1.3 * Math.cos(t), cut + 0.04 * HH * Math.sin(t) + 0.05 * HH * Math.cos(t)]; });
    const b = R([...top, ...bot]); p.shadedFill(b, col, mul(col, SH_FELT), light, H.a, 0.3); p.poly(b, null, ow);
    p.stroke(R([[bx - 0.75 * H.a, cut - 0.07 * HH], [bx + 0.1 * H.a, cut - 0.12 * HH], [bx + 0.8 * H.a, cut - 0.06 * HH]]), 2.2 * u, shade(col, 2.6));
    p.stroke(R([[bx - 0.05 * H.a, cut - 0.135 * HH], [bx + 0.02 * H.a, cut - 0.19 * HH]]), 3.2 * u);
  } else if (o.hat === "coif") {      // (Short 3: the baker's white linen coif: a soft close cap over the crown, its edge rolled; no side flaps (they read as a helmet, the sweeps 30 Nov))
    const col = o.cap ?? "#f4f1e8", cut = crown + 0.27 * HH;
    const top = R(Array.from({ length: 17 }, (_, i): P2 => { const t = Math.PI * (1 + i / 16); return [cx + H.a * 1.02 * Math.cos(t), cut + (cut - crown + 2 * u) * Math.sin(t)]; }));
    p.shadedFill(top, col, mul(col, SH_CLOTH), light, H.a, 0.3); p.poly(top, null, ow);
    const band = R([[cx - 1.02 * H.a, cut - 0.05 * HH], [cx + 1.02 * H.a, cut - 0.05 * HH], [cx + 1.03 * H.a, cut + 0.02 * HH], [cx - 1.03 * H.a, cut + 0.02 * HH]]);
    p.shadedFill(band, shade(col, 0.92), mul(col, SH_CLOTH), light, H.a, 0.3); p.poly(band, null, ow * 0.85);
  } else if (o.hat === "hood") {      // (Short 3: the serjeant's hood, its rim round the face)
    const col = o.cap ?? "#b0302a", cut = crown + 0.2 * HH;
    const top = R(Array.from({ length: 17 }, (_, i): P2 => { const t = Math.PI * (1 + i / 16); return [cx + H.a * 1.12 * Math.cos(t), cut + (cut - crown + 5 * u) * Math.sin(t)]; }));
    p.shadedFill(top, col, mul(col, SH_CLOTH), light, H.a, 0.3); p.poly(top, null, ow);
    p.arc(cx, hc + 0.02 * HH, H.a * 1.02, H.b * 0.98, 190, 350, 2.2 * u, shade(col, 0.6));
  } else if (o.hat === "fringe") {      // (Short 3: the second baker: a bald crown with a grey fringe round the sides)
    const col = o.hair ?? "#b8b4ac";
    for (const sd of [-1, 1]) { if (side && sd > 0) continue; for (const [dx, dy, r] of [[0.97, 0.02, 0.085], [0.94, 0.11, 0.08], [0.88, 0.19, 0.06]] as [number, number, number][]) { const [x, y] = R([[cx + sd * dx * H.a, hc + dy * HH]])[0]; p.ell(x, y, r * 0.75 * W, r * 0.55 * HH, col, 1.6 * u); } }
    const [sx2, sy2] = R([[cx - 0.25 * H.a, crown + 0.08 * HH]])[0]; p.arc(sx2, sy2, 0.16 * W, 0.06 * HH, 200, 300, 2.2 * u, "#fff6e8");
  } else if (o.hat === "bonnet") {
    const [bx, by] = R([[cx + (side ? 6 * u : 0), crown + 0.16 * HH]])[0];
    p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
    p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
    const cy = hc + H.b * 0.98;
    p.stroke([[cx - 14 * u, cy - 4 * u], [cx, cy + 2 * u], [cx + 14 * u, cy - 4 * u]], 2 * u, BONNET_BRIM);
  }
};

// ---------------- bodies ----------------
export type Arms = [P2[], P2[]];
/** held prop; for the hammer the number is the strike 0 (raised) .. 1 (struck) */
export type Prop = null | "icecream" | "shako" | ["hammer", number];

const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
};

export type FrontOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stroll" | "stand" | "sit" | "fall"; look?: number; blink?: boolean | number; lift?: number;
  prop?: Prop; tilt?: number; headTilt?: number; wave?: number;
  /** The Pig War: the side-whiskers' tips flicked out (0..1) */
  twitch?: number;
  /** right arm points out to screen-right (0..1); both arms up (0..1); palms-up shrug (0..1) */
  point?: number; cheer?: number; shrug?: number;
  /** canvas angle the key light comes FROM (painted crescent + thick outline side) */
  light?: number; facing?: -1 | 0 | 1; seed?: number;
  /** seen from behind: no face */
  back?: boolean;
  /** mode sit: how far down (0 standing, 1 seated; default 1) */
  sitK?: number;
  /** aim a hand at a point in the 600 x 1000 design space (a held prop); reachFront draws the arm over the body */
  reachL?: [number, number]; reachR?: [number, number]; reachFront?: boolean;
  /** Short 2: the hat or wig pushed off its place by (dx, dy) design units and turned by deg about the head's centre (a wig slipping) */
  hatOff?: [number, number, number];
  /** Short 2: which slow matches are not lit yet (0 the left one, 1 the right): no glow, no smoke */
  unlit?: number[];
  /** Short 2 v13: a reaching arm keeps the length of this figure's hanging arm: the elbow bends for a near point, the hand stops short of a far one (off by default) */
  armKeep?: boolean;
  /** Short 3: Sir's monocle dropping out of his eye onto its chain: 0 in the eye, 1 hanging at the waistcoat; monocleSwing: its sideways swing (design units) */
  monocleDrop?: number; monocleSwing?: number;
  /** Short 3: the monocle's chain hangs down from the ring to a waistcoat buttonhole (not up over the head) */
  chainDown?: boolean;
  /** Short 3: false = Sir carries no cane (the bakers' film has none anywhere) */
  cane?: boolean;
  /** Short 3 v4: with armKeep, a reaching arm bends at a real elbow (two equal halves, a soft bend), not as one bowed curve */
  elbow?: boolean;
};

const footStroke = (p: Pen, a: P2, b: P2, w: number, col: string) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, col);
};

/** where the last bodyFront drew each hand (design space: [screen-left arm, screen-right arm]), for a prop held in it */
export let LAST_HANDS: P2[] = [];
/** Short 2: where the last bodyFront drew the head (centre, half width, half height) and the slow matches' glowing tips (design space, before any head tilt) */
export let LAST_HEAD = { x: 300, y: 0, a: 0, b: 0 };
export let LAST_TIPS: P2[] = [];
let UNLIT: number[] = [];
/** Short 2: each arm's shoulder, elbow and hand as the last bodyFront drew them (design space) */
export let LAST_ARMS: P2[][] = [];
/** Short 2 v13: the length along each hanging arm (design units), the figure's arm length at rest */
export let LAST_REST: number[] = [];
/** Short 3 v4: which of the last figure's arms were drawn with a real elbow (opts.elbow) */
export let LAST_ELBOWS: boolean[] = [];
/** Short 3 v4: the last figure's hip line (design y: the torso's bottom, where the legs begin), for a waist bend drawn in two parts */
export let LAST_HIP = 0;
/** an arm's drawn line: the toon's curve, or with a real elbow two straight parts (shoulder-elbow, elbow-hand) joined by a soft round bend */
export const armPath = (pts: [P2, P2, P2] | P2[], elbow: boolean): P2[] => { const [S, E, H] = pts as [P2, P2, P2]; if (!elbow) return curve(S, E, H);
  const a = Math.hypot(S[0] - E[0], S[1] - E[1]) || 1, b = Math.hypot(H[0] - E[0], H[1] - E[1]) || 1, r = 0.42 * Math.min(a, b), A: P2 = [E[0] + ((S[0] - E[0]) * r) / a, E[1] + ((S[1] - E[1]) * r) / a], B: P2 = [E[0] + ((H[0] - E[0]) * r) / b, E[1] + ((H[1] - E[1]) * r) / b];
  const out: P2[] = [S]; for (let i = 0; i <= 8; i++) { const t = i / 8, s = 1 - t; out.push([s * s * A[0] + 2 * s * t * E[0] + t * t * B[0], s * s * A[1] + 2 * s * t * E[1] + t * t * B[1]]); } out.push(H); return out; };
let MONO = { d: 0, sw: 0, down: false };
const arcLen = (q: P2[]) => q.reduce((s, v, i) => (i ? s + Math.hypot(v[0] - q[i - 1][0], v[1] - q[i - 1][1]) : 0), 0);
export const bodyFront = (p: Pen, o: Outfit, opts: FrontOpts) => {
  MONO = { d: opts.monocleDrop ?? 0, sw: opts.monocleSwing ?? 0, down: !!opts.chainDown };
  const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave,
    light = DEF_LIGHT, facing = 0, seed = 1, point, cheer, shrug } = opts;
  SIR = !!o.sir; BACK = !!opts.back; LAST_TIPS = []; UNLIT = opts.unlit ?? [];
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  // body bob 5 % (march) / 3 % (stroll) of the height, lowest at contact (phase 0 and 0.5)
  const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0;
  const sitK = mode === "sit" ? Math.min(1, Math.max(0, opts.sitK ?? 1)) : 0;      // (a sit reached gradually: Roberts' bedtime's sleepers sink down)
  const torsoBot = mode === "sit" ? sole - Bd.legs * HH + (Bd.legs * HH - 0.2 * HH) * sitK : sole - Bd.legs * HH + bob;
  LAST_HIP = torsoBot;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5), footCol = o.boots;
  const legW = 5.8 * u, footW = 7.5 * u;
  // ---- legs + feet (not rotated) ----
  p.rot = null;
  if (mode === "sit") {
    for (const side of [-1, 1]) {
      const fy0 = sole - 4 * u, h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * (20 + 16 * sitK) * u, (hipY + fy0) / 2 + ((hipY + 0.2 * HH) - (hipY + fy0) / 2) * sitK], f: P2 = [300 + side * (22 + 22 * sitK) * u, sole - (4 + 4 * sitK) * u];
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u], footW, footCol);
    }
  } else if (mode === "fall") {
    const legs: [P2, P2, P2][] = [
      [[300 - 15 * u, hipY], [300 - 46 * u, hipY + 0.5 * HH], [300 - 70 * u, hipY + 0.72 * HH]],
      [[300 + 15 * u, hipY], [300 + 50 * u, hipY + 0.45 * HH], [300 + 76 * u, hipY + 0.22 * HH]],
    ];
    legs.forEach(([h, k, f], i) => {
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u], footW, footCol);
    });
  } else if (o.dress) {
    for (const side of [-1, 1]) {
      const fx = 300 + side * 12 * u, fy = sole - 4 * u;
      p.stroke([[fx, sole - 0.4 * HH], [fx + side * u, fy]], legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 12 * u, fy + u], footW, footCol);
    }
  } else {
    const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
      const k: P2 = [(hx + fx) / 2 + side * (1.5 * u + up * 0.16), (hipY + fy) / 2 - up * 0.08];
      p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, footCol);
    }
  }
  // ---- upper body: rotates about the hips (tilt + a small weight-shift sway on every step) ----
  const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const dress = !!o.dress && mode !== "sit" && mode !== "fall";
  const T: Blob = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12,
    asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const hang = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
    return [S, [ex, S[1] + 0.48 * HH], [hx, chin + 1.04 * HH - Math.abs(fwd) * 9 * u]];
  };
  const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
  // rifle at the order: butt by the right hip, held by the hanging right hand, muzzle past the crown
  const R0: P2 = [300 + 47 * u, torsoBot + 0.12 * HH], R1: P2 = [300 + 64 * u, crown - 0.32 * HH];
  const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");
  type Arm = { pts: [P2, P2, P2]; front: boolean; elbow?: boolean };
  const arms: Arm[] = [];
  if (mode === "sit") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
  else if (mode === "fall") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.15 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.3 * T.a + 24 * u), sh(side)[1] - 0.68 * HH]], front: false });
  else {
    if (cheer) { const S = sh(-1); arms.push({ pts: [S, [tcx - 1.1 * T.a - 10 * u, S[1] - 0.2 * HH * cheer], [tcx - 1.18 * T.a - 18 * u, S[1] - 0.62 * HH * cheer]], front: false }); }
    else if (shrug) { const S = sh(-1); arms.push({ pts: [S, [tcx - 1.15 * T.a - 8 * u, S[1] + 0.34 * HH], [tcx - 1.35 * T.a - 20 * u, S[1] + 0.12 * HH]], front: false }); }
    else arms.push({ pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw), front: false });
    if (cheer) { const S = sh(1); arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u, S[1] - 0.2 * HH * cheer], [tcx + 1.18 * T.a + 18 * u, S[1] - 0.62 * HH * cheer]], front: false }); }
    else if (shrug) { const S = sh(1); arms.push({ pts: [S, [tcx + 1.15 * T.a + 8 * u, S[1] + 0.34 * HH], [tcx + 1.35 * T.a + 20 * u, S[1] + 0.12 * HH]], front: false }); }
    else if (point) { const S = sh(1); arms.push({ pts: [S, [tcx + 1.1 * T.a + 14 * u, S[1] + 0.1 * HH], [tcx + 1.2 * T.a + 40 * u * point, S[1] - 0.04 * HH]], front: false }); }
    else if (rifle) {
      const G = lerp2(R0, R1, 0.1);
      arms.push({ pts: [sh(1), [tcx + 1.12 * T.a + 5 * u, sh(1)[1] + 0.45 * HH], G], front: false });
    } else if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else if (prop === "icecream") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.45 * HH], [tcx + 0.5 * T.a, S[1] + 0.4 * HH]], front: true });
    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);
      const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] - 0.15 * HH], [tcx + 1.2 * T.a + 10 * u, S[1] + 0.3 * HH], k);
      const Hd = lerp2([tcx + 1.15 * T.a + 14 * u, S[1] - 0.55 * HH], [tcx + 1.45 * T.a + 22 * u, S[1] + 0.35 * HH], k);
      arms.push({ pts: [S, E, Hd], front: true });
    } else arms.push({ pts: hang(1, sw), front: false });
  }
  // (a hand aimed at a point (design space), opts.reachL / reachR: the elbow bowed out and down from the line, Roberts' bedtime's props)
  const rest = [-1, 1].map((side) => { const q = hang(side, 0); return arcLen(curve(q[0], q[1], q[2], 24)); }); LAST_REST = rest;
  for (const [i, tgt0] of [[0, opts.reachL], [1, opts.reachR]] as [number, P2 | undefined][]) if (tgt0 && arms[i]) { let tgt: P2 = tgt0; const S = arms[i].pts[0], side = i ? 1 : -1; let mx = (S[0] + tgt[0]) / 2 + side * 10 * u, my = (S[1] + tgt[1]) / 2 + 12 * u;
    if (opts.armKeep) {      /* (the arm's length along it stays the hanging arm's: a far point is reached only as far as the straight arm goes; a near one bends the elbow out) */
      const L = rest[i], d0 = Math.hypot(tgt[0] - S[0], tgt[1] - S[1]), dmax = 0.97 * L; if (d0 > dmax) tgt = [S[0] + ((tgt[0] - S[0]) * dmax) / d0, S[1] + ((tgt[1] - S[1]) * dmax) / d0];
      const d = Math.max(1e-6, Math.hypot(tgt[0] - S[0], tgt[1] - S[1])), nx0 = -(tgt[1] - S[1]) / d, ny0 = (tgt[0] - S[0]) / d, bx = side * 10 * u, by = 12 * u, sg = nx0 * bx + ny0 * by >= 0 ? 1 : -1, nx = nx0 * sg, ny = ny0 * sg, cx = (S[0] + tgt[0]) / 2, cy = (S[1] + tgt[1]) / 2;
      if (opts.elbow) { const half = L / 2, h = Math.sqrt(Math.max(0, half * half - (d / 2) * (d / 2))); mx = cx + nx * h; my = cy + ny * h; }      /* (Short 3 v4: a real elbow: upper arm and forearm each half the arm, the elbow out and down, away from the body) */
      else { let lo = 0, hi = L; for (let k = 0; k < 40; k++) { const h = (lo + hi) / 2; if (arcLen(curve(S, [cx + nx * h, cy + ny * h], tgt, 24)) < L) lo = h; else hi = h; } mx = cx + nx * lo; my = cy + ny * lo; } }
    arms[i] = { pts: [S, [mx, my], tgt], front: opts.reachFront ?? (Math.abs(tgt[0] - tcx) < 1.45 * T.a && tgt[1] > S[1]), elbow: !!(opts.elbow && opts.armKeep) }; }      // (a hand over the body is in front of it: behind it, the arm was hidden and the prop in the hand floated, the reviewer 28 Nov)
  LAST_HANDS = arms.map((a) => a.pts[2]); LAST_ARMS = arms.map((a) => a.pts.map((q) => [q[0], q[1]] as P2)); LAST_ELBOWS = arms.map((a) => !!a.elbow);
  const drawArm = (a: Arm) => { p.stroke(armPath(a.pts, !!a.elbow), 5.2 * u, armCol); p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u); };
  // behind the body: rifle, sword, arms
  if (rifle) {
    p.band([R0, R1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(R0, R1, 0.6), R1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (o.sword && mode !== "sit") {
    const s0: P2 = [tcx - 0.75 * T.a, torsoBot - 0.2 * HH];
    p.band([s0, [s0[0] - Math.sin(rad(25)) * 0.8 * HH, s0[1] + Math.cos(rad(25)) * 0.8 * HH]], "#c9ccd2", 3 * u, 1.2 * u, "round");
  }
  if (o.sir && opts.cane !== false && mode !== "sit" && mode !== "fall" && !cheer && !shrug) { // walking cane in the left hand (Short 3: cane false, none)
    const [hx, hy] = arms[0].pts[2];
    p.band([[hx + 1 * u, hy - 5 * u], [hx - 5 * u, sole - 3 * u]], "#5a3a22", 3.4 * u, 1.5 * u, "round");
    p.ell(hx + 1 * u, hy - 7 * u, 4.6 * u, 4.6 * u, GOLD, 2 * u);
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso / dress: shaded fill -> clothing clipped to it -> thick-thin ink ring
  if (dress) {
    const D: Blob = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, o.dress!, mul(o.dress!, SH_CLOTH), light);
    p.inkRing(dp, ow, thick);
    const Sw: Blob = { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.006, seed: seed + 8 };
    const sp = blobPts(300, chin + 0.12 * HH, Sw);
    p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.inkRing(sp, ow * 0.9, thick);
  } else {
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, () => {
      if (o.sir) { // tweed check, white shirt, mustard waistcoat, lapels
        const g = p.g; g.save(); g.globalAlpha = 0.22;
        for (let k = -8; k <= 8; k++) { p.stroke([[tcx + k * 9 * u, chin - 0.3 * HH], [tcx + k * 9 * u, torsoBot + 0.1 * HH]], 1.3 * u, "#3b2a1a"); p.stroke([[tcx - 1.4 * T.a, chin + k * 9 * u + 0.5 * HH], [tcx + 1.4 * T.a, chin + k * 9 * u + 0.5 * HH]], 1.3 * u, "#3b2a1a"); }
        g.restore();
        const top = chin - 0.02 * HH, vy = chin + 0.62 * HH;
        p.poly([[tcx - 15 * u, top], [tcx + 15 * u, top], [tcx, vy]], "#d6a53a", 2.2 * u);
        p.poly([[tcx - 11 * u, top], [tcx + 11 * u, top], [tcx, chin + 0.3 * HH]], "#ffffff", 2 * u);
        for (const s of [-1, 1]) p.poly([[tcx + s * 15 * u, top], [tcx + s * 27 * u, chin + 0.2 * HH], [tcx + s * 3 * u, vy + 2 * u], [tcx, vy]], TWEED_DARK, 2.2 * u);
        p.stroke([[tcx, vy], [tcx, torsoBot + 0.1 * HH]], 2.2 * u);
        for (const y of [chin + 0.4 * HH, chin + 0.5 * HH]) { p.dot(tcx, y, 2.6 * u, INK); p.dot(tcx, y, 1.8 * u, GOLD); }
        for (const y of [vy + 0.14 * HH, vy + 0.3 * HH]) { p.dot(tcx + 4 * u, y, 3 * u, INK); p.dot(tcx + 4 * u, y, 2.1 * u, "#3b2a1a"); }
        p.poly([[tcx + 17 * u, chin + 0.36 * HH], [tcx + 26 * u, chin + 0.36 * HH], [tcx + 25 * u, chin + 0.43 * HH], [tcx + 18 * u, chin + 0.43 * HH]], "#c62828", 1.4 * u);
      }
      if (o.belt) {
        for (const s of [-1, 1]) p.band([[tcx - s * 0.75 * T.a, chin - 0.05 * HH], [tcx + s * 0.8 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
        const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
        p.poly([[xc - 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc + 3.5 * u], [xc - 3.5 * u, yc + 3.5 * u]], "#d9dde0", 1.5 * u);
      }
      if (o.sam) { // Sam Browne: waist belt + one shoulder strap + brass buckle
        p.band([[tcx + 0.85 * T.a, chin - 0.02 * HH], [tcx - 0.9 * T.a, torsoBot - 0.36 * HH]], o.sam, 4.6 * u, 1.6 * u);
        p.band([[tcx - 1.3 * T.a, torsoBot - 0.33 * HH], [tcx + 1.3 * T.a, torsoBot - 0.33 * HH]], o.sam, 0.1 * HH, 1.6 * u);
        p.poly([[tcx - 5 * u, torsoBot - 0.385 * HH], [tcx + 5 * u, torsoBot - 0.385 * HH], [tcx + 5 * u, torsoBot - 0.275 * HH], [tcx - 5 * u, torsoBot - 0.275 * HH]], "#e2bb4c", 1.6 * u);
      }
      if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
      if (o.pistols && !BACK) for (const sd of [-1, 1]) {      // (Short 2: two pistol butts standing up out of the sash, a brass cap on each)
        const x = tcx + sd * 0.42 * T.a, y = torsoBot - 0.36 * HH;
        p.poly([[x - 4 * u, y + 4 * u], [x + 4 * u, y + 4 * u], [x + sd * 7 * u, y - 0.2 * HH], [x + sd * 7 * u - 9 * u, y - 0.21 * HH]], "#5a3a22", 2 * u);
        const [bx, by] = [x + sd * 7 * u - 4.5 * u, y - 0.21 * HH]; p.ell(bx, by, 6 * u, 4 * u, "#d9a441", 2 * u); }
      if (o.apron && !BACK) {      // (Short 3: the baker's apron: a bib from the chest, wider to the hem, two floury smudges)
        p.poly([[tcx - 0.42 * T.a, chin + 0.12 * HH], [tcx + 0.42 * T.a, chin + 0.12 * HH], [tcx + 0.46 * T.a, chin + 0.42 * HH], [tcx + 1.05 * T.a, chin + 0.5 * HH], [tcx + 1.1 * T.a, torsoBot + 0.2 * HH], [tcx - 1.1 * T.a, torsoBot + 0.2 * HH], [tcx - 1.05 * T.a, chin + 0.5 * HH], [tcx - 0.46 * T.a, chin + 0.42 * HH]], o.apron, 2.2 * u);
        for (const [dx, dy, r] of [[-0.35, 0.68, 0.11], [0.3, 0.9, 0.08], [0.05, 0.3, 0.06]] as [number, number, number][]) p.ell(tcx + dx * T.a, chin + dy * HH, r * T.a * 1.6, r * T.a, "#ffffff", 0); }
      if (o.patch && !BACK) { const x = tcx - 0.45 * T.a, y = chin + 0.62 * HH, r = 0.22 * T.a; p.poly([[x - r, y - r], [x + r, y - r * 0.9], [x + r * 0.95, y + r], [x - r * 1.05, y + r * 0.95]], o.patch, 1.8 * u);
        for (let k = 0; k < 4; k++) p.stroke([[x - r + k * 0.6 * r, y - r - 1 * u], [x - r + k * 0.6 * r + 1.5 * u, y - r + 3 * u]], 1.2 * u, INK); }
      for (let i = 0; i < (o.sir || BACK || o.apron ? 0 : 4); i++) {      // (no buttons on a back view: the reviewer 29 Nov)
        const y = chin + 0.12 * HH + i * 0.2 * HH;
        if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
        p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK); p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
      }
    });
    if (o.sash) { const s = facing || 1; p.poly([[tcx + s * 0.55 * T.a, torsoBot - 0.3 * HH], [tcx + s * 0.75 * T.a, torsoBot + 0.05 * HH], [tcx + s * 0.45 * T.a, torsoBot + 0.02 * HH]], o.sash, 1.6 * u); }
    p.inkRing(tp, ow, thick);
    if (o.sir) for (const s of [-1, 1]) // red bow tie over the collar
      p.poly([[tcx, chin + 0.035 * HH], [tcx + s * 13 * u, chin - 0.03 * HH], [tcx + s * 13 * u, chin + 0.1 * HH]], "#d12f2f", 2.2 * u);
  }
  // in front of the body: hands holding props
  for (const a of arms) if (a.front) {
    p.stroke(armPath(a.pts, !!a.elbow), 9 * u, "#e9e6f2");      // (a pale edge so an arm across the body reads against the jacket: the reviewer 28 Nov saw no arms on Roberts)
    drawArm(a);
    const [hx, hy] = a.pts[2];
    if (prop === "icecream") {
      p.poly([[hx - 8 * u, hy - 12 * u], [hx + 8 * u, hy - 12 * u], [hx, hy + 7 * u]], "#e0a35a", 1.8 * u);
      p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop)) {
      const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
      const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
      p.band(Rh([[hx, hy + 12 * u], [hx, hy - 44 * u]]), "#8a5a34", 5 * u, 1.5 * u, "round");
      p.poly(Rh([[hx - 12 * u, hy - 58 * u], [hx + 20 * u, hy - 58 * u], [hx + 20 * u, hy - 42 * u], [hx - 12 * u, hy - 42 * u]]), "#7d848c", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    }
  }
  if (prop === "shako") { // carried by the left hand
    const [hx, hy] = arms[0].pts[2];
    p.poly([[hx - 14 * u, hy + 3 * u], [hx + 14 * u, hy + 3 * u], [hx + 16 * u, hy + 30 * u], [hx - 16 * u, hy + 30 * u]], "#3a3d47", 2.2 * u);
    p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
    p.dot(hx, hy, 5.5 * u);
  }
  // ---- head: rotates with the body, plus its own tilt about the chin ----
  const Ah = A + headTilt, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  const ho = opts.hatOff, hatAt = (f: () => void) => { if (!ho) return f(); const g = p.g; g.save(); g.translate(300 + ho[0], hc + ho[1]); g.rotate(rad(ho[2])); g.translate(-300, -hc); f(); g.restore(); };
  hatAt(() => hatBehind(p, o, H, 300, hc, light, thick, ow, false));
  const hp = blobPts(300, hc, H); LAST_HEAD = { x: 300, y: hc, a: H.a, b: H.b };
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (!ho) hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap" && o.hat !== "bandana";
  if (o.beard && !BACK) { const u = W / 100, fx = 300 + 7 * u * facing, top = hc + 6 * u;      // (a full beard: from cheek to cheek under the eyes, down past the chin in a rounded point; its own ink and two strands)
    const bp: P2[] = [[fx - 0.9 * H.a, top], ...curve([fx - 0.95 * H.a, top + 0.35 * H.b], [fx - 0.55 * H.a, hc + 1.45 * H.b], [fx, hc + 1.62 * H.b], 10), ...curve([fx, hc + 1.62 * H.b], [fx + 0.55 * H.a, hc + 1.45 * H.b], [fx + 0.95 * H.a, top + 0.35 * H.b], 10), [fx + 0.9 * H.a, top], [fx + 0.4 * H.a, top + 0.5 * H.b], [fx - 0.4 * H.a, top + 0.5 * H.b]];
    p.shadedFill(bp, o.beard, mul(o.beard, SH_SKIN), light, H.a); p.inkRing(bp, ow, thick);
    for (const sd of [-0.35, 0.35]) p.stroke(curve([fx + sd * H.a, hc + 0.85 * H.b], [fx + sd * 1.1 * H.a, hc + 1.15 * H.b], [fx + sd * 0.7 * H.a, hc + 1.4 * H.b], 8), 2.5 * u, mix(o.beard, "#ffffff", 0.3)); }
  if (o.beard && o.braids && !BACK) { const u = W / 100, fx = 300 + 7 * u * facing;      // (Short 2: Blackbeard's beard ends in two plaited tails, each tied with a ribbon)
    for (const sd of [-1, 1]) { const x0 = fx + sd * 0.32 * H.a, y0 = hc + 1.38 * H.b;
      for (let i = 0; i < 5; i++) p.ell(x0 + sd * 1.5 * u * i, y0 + i * 0.09 * HH, 6.5 * u, 0.055 * HH, o.beard, 2 * u, 0, 360, sd * (i % 2 ? 25 : -25));
      const bx = x0 + sd * 7.5 * u, by = y0 + 0.47 * HH; p.poly([[bx, by], [bx - 10 * u, by - 6 * u], [bx - 10 * u, by + 6 * u]], o.braids, 1.6 * u); p.poly([[bx, by], [bx + 10 * u, by - 6 * u], [bx + 10 * u, by + 6 * u]], o.braids, 1.6 * u); p.dot(bx, by, 3 * u, o.braids); } }
  if (o.whiskers && !BACK) { const u = W / 100, fx = 300 + 7 * u * facing, tw = opts.twitch ?? 0;      // (The Pig War: side-whiskers from the temple down each cheek, widening to the jaw; twitch flicks their tips out)
    for (const sd of [-1, 1]) { const x0 = fx + sd * 0.8 * H.a, x1 = fx + sd * (1.02 + 0.06 * tw) * H.a, xi = fx + sd * (0.5 - 0.04 * tw) * H.a, y0 = hc - 0.15 * H.b, y1 = hc + (0.82 + 0.05 * tw) * H.b;
      const wp: P2[] = [[x0, y0], ...curve([x1, hc + 0.2 * H.b], [x1 + sd * 0.04 * H.a, hc + 0.6 * H.b], [fx + sd * (0.72 + 0.06 * tw) * H.a, y1], 8), ...curve([fx + sd * (0.72 + 0.06 * tw) * H.a, y1], [xi, hc + 0.62 * H.b], [fx + sd * 0.62 * H.a, hc + 0.25 * H.b], 8), [fx + sd * 0.7 * H.a, y0 + 0.05 * H.b]];
      p.shadedFill(wp, o.whiskers, mul(o.whiskers, SH_SKIN), light, H.a); p.inkRing(wp, ow * 0.8, thick);
      p.stroke(curve([fx + sd * 0.78 * H.a, hc + 0.05 * H.b], [fx + sd * 0.86 * H.a, hc + 0.4 * H.b], [fx + sd * 0.74 * H.a, hc + 0.7 * H.b], 6), 2 * u, mix(o.whiskers, "#ffffff", 0.35)); } }
  if (!BACK) faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout");
  if (ho) hatAt(() => hatOn(p, o, hp, H, 300, hc, light, seed, facing, false));      // (a slipped hat or wig: drawn over the face, where it slid)
  BACK = false;
  p.rot = null;
};

export type SideOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stand" | "swing" | "push" | "run" | "sit"; blink?: boolean | number; stomp?: number; pose?: number;
  /** step length as a multiple of 0.8 m (370 units): matches 1.6 m/s at 2 steps/s; scale by the view's foreshortening */
  stride?: number; light?: number; seed?: number;
  /** push mode: where the hands land at pose 1, in final canvas units (e.g. the swing kid's back) */
  hand?: [number, number];
  /** rig test only (planted fault 3): the arms swing with the legs on the same side, not opposite them */
  armFlip?: boolean;
  /** rig test only (planted fault 4): the hip moved by this many design units, the feet kept where they are */
  hipDy?: number;
  /** rig work (opt-in): while both feet are near the ground the hip settles under both legs (a soft minimum), so its path has no kink at heel strike */
  smoothHip?: boolean;
  /** rig work (opt-in), at a walk phase on a whole step: closeK 0-1 the closing half-step of a stop (the back foot comes up beside the front one,
   *  0.15 m apart, the hip advancing (S/2 - 0.075 m) x closeK over them); openK 0-1 the opening half-step of a start from the feet together */
  closeK?: number; openK?: number;
  /** rig work step 3 (mode "sit", opt-in): where each hand goes (near, far) in design units; null rests it on the knee. The arms are two parts
   *  with an elbow that bends down only, each part a fixed length (a far target stops the hand short, never stretches the arm) */
  sitHands?: (P2 | null)[];
  /** rig test only (planted faults): 1 the near forearm stretched 30 % to its target; 2 the near elbow bent the wrong way (up) */
  armFault?: number;
};
/** rig work (locomotion): the last bodySide call's ankles, stance flags, hip and hands, in its design units (read only; nothing drawn changes) */
export const LAST_SIDE: { ank: P2[]; stance: boolean[]; hip: P2; hands: P2[]; elbows: P2[]; shoulder: P2; nearFwd: number; legLen: number; knee: P2; legW: number; crown: number; armSeg: number } = { ank: [], stance: [], hip: [0, 0], hands: [], elbows: [], shoulder: [0, 0], nearFwd: 0, legLen: 0, knee: [0, 0], legW: 0, crown: 0, armSeg: 0 };

/** two-bone leg, knee bending forward (+x) */
const ik = (hip: P2, ank: P2, l1: number, l2: number): P2 => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

/** hip height of the seated kid in `swing` mode (design units); swingKid seats the torso bottom on the plank */
const SWING_HIP = 733;

/** side view facing screen-right; march footfalls land at phase 0 (near foot) and 0.5 (far foot), like the front view.
 *  The stance foot is planted: it slides back at exactly the walking speed while the hip rises and falls over it. */
export const bodySide = (p: Pen, o: Outfit, opts: SideOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1 } = opts;
  SIR = !!o.sir;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H: Blob = { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  const thick = thickAngle(light), ow = 5 * u;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = mix(o.pants, INK, 0.55), farCol = mix(o.pants, INK, 0.75), footCol = o.boots;
  type LegS = { ank: P2; pitch: number; near: boolean };
  const legs: LegS[] = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0; const stanceOf: boolean[] = [];
  if (mode === "march") {
    const S = 370 * stride, liftH = Math.max(22, 40 + 70 * (stomp - 1));
    const st = (ph: number) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < 0.5) { const s = c / 0.5; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - 0.5) / 0.5; // swing: cycloid in world space, so the foot leaves and lands at zero ground speed
      return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(2 * Math.PI * s), h: liftH * Math.sin(Math.PI * s), stance: false, s };
    };
    const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
    const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
    hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
    if (opts.smoothHip) { const other = stance === nL ? fL : nL, hS = ankY - hipY, hO = Math.sqrt(Math.max(1, legLen * legLen - other.x * other.x)), w = Math.exp(-((other.h / (0.3 * liftH)) ** 2)), kk = 55, sm = -kk * Math.log(Math.exp(-hS / kk) + Math.exp(-hO / kk)) + kk * Math.log(2);
      hipY = ankY - (hS * (1 - w) + Math.min(hS, sm) * w); }      /* (double support: the hip may not stand higher than either planted leg allows) */
    if (opts.closeK !== undefined || opts.openK !== undefined) {      // (the stop's closing half-step, or the start's opening one)
      const G = 69.375, Hd = S / 2 - G / 2, frontNear = nL.x > 0, cl = opts.closeK !== undefined, k = Math.max(0, Math.min(1, cl ? opts.closeK! : opts.openK!)), e = k * k * (3 - 2 * k), D = Hd * k;
      const fx = cl ? S / 2 - D : G / 2 + (S - G) * e - D, bx = cl ? -S / 2 + (S - G) * e - D : -G / 2 - D, mh = liftH * 0.7 * Math.sin(Math.PI * e);
      const fh = cl ? 0 : mh, bh = cl ? mh : 0, px = cl ? fx : bx, ox = cl ? bx : fx, oh = cl ? bh : fh;
      const hS = Math.sqrt(Math.max(1, legLen * legLen - px * px)), hO = Math.sqrt(Math.max(1, legLen * legLen - ox * ox)), w = Math.exp(-((oh / (0.3 * liftH)) ** 2)), kk = 55, sm = -kk * Math.log(Math.exp(-hS / kk) + Math.exp(-hO / kk)) + kk * Math.log(2);
      hipY = ankY - (hS * (1 - w) + Math.min(hS, sm) * w);
      const F = { x: fx, h: fh, stance: fh < 0.5, s: 0 }, Bk = { x: bx, h: bh, stance: bh < 0.5, s: 0 }, Ln = frontNear ? F : Bk, Lf = frontNear ? Bk : F;
      nL.x = Ln.x; nL.h = Ln.h; nL.stance = Ln.stance; nL.s = 0.5 * (Ln.h / Math.max(1, liftH)); fL.x = Lf.x; fL.h = Lf.h; fL.stance = Lf.stance; fL.s = 0.5 * (Lf.h / Math.max(1, liftH));
      nearFwd = nL.x / (S / 2); lean = cl ? 7 - 5 * e : 2 + 5 * e;
    }
    for (const [L, near] of [[fL, false], [nL, true]] as const) { stanceOf.push(L.stance);
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)), near }); }
    if (opts.closeK === undefined && opts.openK === undefined) lean = 4 + 3 * Math.cos(2 * two * phase); // 7 deg at contact, 1 deg at passing
    nearFwd = nL.x / (S / 2);
  } else if (mode === "run") {      // (rig work step 2, opt-in: a run. Each foot carries the weight for 35 % of its cycle, so there are two flight phases a cycle with both feet off the ground; one step is 1.3 m at stride 1 (601 units); the swing foot follows a cycloid in the world, so it leaves and lands at zero ground speed; the hip is lowest at mid-stance and highest in flight; a forward lean)
    const Sr = 462 * stride, Dt = 0.3, liftR = 95, two2 = Math.PI * 2;      /* (v2: a step of 1.0 m at stride 1 and 30 % stance, scaled to the toon's short legs (330 units): the foot lands 0.42 of a leg ahead of the hip) */
    const st = (ph: number) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < Dt) { const s = c / Dt; return { x: Sr * Dt - 2 * Sr * Dt * s, h: 0, stance: true, s: 0.5 * s }; }
      const s = (c - Dt) / (1 - Dt), wd = 2 * Sr * (s - Math.sin(two2 * s) / two2);
      return { x: -Sr * Dt + wd - 2 * Sr * (1 - Dt) * s, h: liftR * Math.pow(Math.sin(Math.PI * s), 0.6) * (1 + 0.6 * Math.sin(Math.PI * Math.min(1, s * 1.6))), stance: false, s: 0.5 + 0.5 * s };      /* (the heel kicks up at once after toe-off and the foot comes down late: the feet are clear of the ground all through the flight) */
    };
    const nL = st(0), fL = st(0.5), c2 = (((2 * phase) % 1) + 1) % 1;
    { const T = legLen * (0.88 + 0.045 * Math.cos(two2 * (c2 - (1 + Dt * 2) / 2))), reach = (L: { x: number; h: number }) => Math.sqrt(Math.max(1, legLen * legLen - L.x * L.x)) * 0.985 + L.h, kk = 30;
      hipY = ankY - (-kk * Math.log(Math.exp(-T / kk) + Math.exp(-reach(nL) / kk) + Math.exp(-reach(fL) / kk))); }      /* (the hip: highest in flight, lowest at mid-stance, never higher than either leg can reach: a soft minimum, so no leg is stretched and the path has no kink) */
    if (opts.hipDy) hipY += opts.hipDy;
    for (const [L, near] of [[fL, false], [nL, true]] as const) { stanceOf.push(L.stance);
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad(40 * Math.sin(Math.PI * (2 * L.s - 1))), near }); }
    lean = 12; nearFwd = nL.x / (Sr * Dt);
  } else if (mode === "sit") {      // (rig work step 3, opt-in: seated in a vehicle: the thighs level on the seat, the shins down to the floor, upright)
    hipY = ankY - 0.52 * legLen; lean = 0;      /* (upright: the arms are drawn in the lean's rotation, so at 0 a hand target in design units is exact) */
    for (const [dx, near] of [[-6, false], [0, true]] as const) legs.push({ ank: [300 + l1 * 0.98 + dx * u + 6 * u, ankY], pitch: 0, near });
  } else if (mode === "push") {
    hipY = ankY - 0.87 * legLen;
    legs.push({ ank: [300 - 0.5 * legLen, ankY], pitch: rad(-8), near: false }, { ank: [300 + 0.32 * legLen, ankY], pitch: 0, near: true });
    lean = 14 * pose;
  } else if (mode === "swing") {
    hipY = SWING_HIP;
    const a = rad(60 * pose);
    for (const [dx, near] of [[-6, false], [0, true]] as const) {
      const knee: P2 = [300 + l1 * 0.98 + dx * u, hipY + 6 * u];
      legs.push({ ank: [knee[0] + l2 * Math.sin(a), knee[1] + l2 * Math.cos(a)], pitch: -a * 0.5, near });
    }
  } else {
    legs.push({ ank: [300 - 4 * u, ankY], pitch: 0, near: false }, { ank: [300 + 4 * u, ankY], pitch: 0, near: true });
  }
  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip: P2 = [300, hipY];
  p.rot = null;
  for (const L of legs) {
    const knee = mode === "swing" ? ([300 + l1 * 0.98 + (L.near ? 0 : -6 * u), hipY + 6 * u] as P2) : mode === "sit" ? ([300 + l1 * 0.98 + (L.near ? 0 : -6 * u), hipY] as P2) : ik(hip, L.ank, l1, l2);
    if (mode === "sit" && L.near) LAST_SIDE.knee = knee;
    const hp0: P2 = [300 + (L.near ? 0 : -5 * u), hipY];
    p.stroke([hp0, knee, L.ank], 5.8 * u, L.near ? nearCol : farCol);
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
    footStroke(p, [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u],
      7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
  }
  // ---- upper body leans about the hip ----
  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T: Blob = { a: (o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06,
    rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const armCol = mix(o.jacket, INK, 0.5), farArm = mix(o.jacket, INK, 0.68);
  const S: P2 = [tcx + 0.05 * T.a, chin + 0.14 * HH], aLen = 0.95 * HH;
  const swingArm = (ang: number): [P2, P2, P2] => {
    const e: P2 = [S[0] + Math.sin(ang) * aLen * 0.5, S[1] + Math.cos(ang) * aLen * 0.5], a2 = ang + rad(16) * Math.sign(ang || 1);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5]];
  };
  const rifle = !!o.rifle && (mode === "march" || mode === "stand");
  /** a two-part arm from S to the target T: each part aLen/2; the elbow below the line from the shoulder to the hand (bends down only) */
  const armTo = (T: P2, fault = 0): [P2, P2, P2] => { const l = aLen * 0.5, l2 = fault === 1 ? l * 1.3 : l, dx = T[0] - S[0], dy = T[1] - S[1], d = Math.min(Math.hypot(dx, dy), l + l2 - 0.01), a0 = Math.atan2(dy, dx), A = Math.acos(Math.max(-1, Math.min(1, (l * l + d * d - l2 * l2) / (2 * l * d)))), k = fault === 2 ? a0 - A : a0 + A;
    const e: P2 = [S[0] + l * Math.cos(k), S[1] + l * Math.sin(k)], h: P2 = [S[0] + (dx / (Math.hypot(dx, dy) || 1)) * d, S[1] + (dy / (Math.hypot(dx, dy) || 1)) * d]; return [S, e, h]; };
  const pumpArm = (ang: number): [P2, P2, P2] => { const e: P2 = [S[0] + Math.sin(ang) * aLen * 0.48, S[1] + Math.cos(ang) * aLen * 0.48], a2 = ang + rad(95); return [S, e, [e[0] + Math.sin(a2) * aLen * 0.46, e[1] + Math.cos(a2) * aLen * 0.46]]; };      /* (run: the elbow bent near a right angle, the forearm forward) */
  const B0: P2 = [tcx + 0.72 * T.a, chin + 0.58 * HH], B1: P2 = [tcx - 0.95 * T.a - 22 * u, crown - 0.4 * HH];
  let near: [P2, P2, P2], far: [P2, P2, P2] | null;
  if (mode === "swing") { near = [S, [S[0] + 12 * u, S[1] - 0.16 * HH], [300 + 6 * u, chin - 0.3 * HH]]; far = [S, [S[0] + 8 * u, S[1] - 0.18 * HH], [300 + 2 * u, chin - 0.36 * HH]]; }
  else if (mode === "push") {
    const reach = 0.55 * HH + 0.45 * HH * pose;
    let hN: P2 = [S[0] + reach, S[1] + 0.06 * HH];
    if (opts.hand) {
      // target is in final canvas units; the arm is drawn inside the lean rotation, so undo it
      const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
      const tg: P2 = [300 + dx * Math.cos(th) - dy * Math.sin(th), hipY + dx * Math.sin(th) + dy * Math.cos(th)];
      hN = [hN[0] + (tg[0] - hN[0]) * pose, hN[1] + (tg[1] - hN[1]) * pose];
    }
    near = [S, [(S[0] + hN[0]) / 2, (S[1] + hN[1]) / 2 + 0.06 * HH], hN];
    far = [S, [(S[0] + hN[0]) / 2 - 4 * u, (S[1] + hN[1]) / 2 - 0.02 * HH], [hN[0] - 6 * u, hN[1] - 0.08 * HH]];
  } else if (mode === "sit") { const kn = LAST_SIDE.knee, rest: P2 = [kn[0] - 0.15 * l1, kn[1] - 2.9 * u], hs = opts.sitHands ?? [], tn = hs[0] ?? rest, tf = hs[1] ?? ([rest[0] - 4 * u, rest[1]] as P2);
    near = armTo(tn, opts.armFault ?? 0); far = armTo(tf); }      /* (an arm with no target rests its hand on the thigh by the knee) */
  else if (mode === "run") { const af = opts.armFlip ? -1 : 1; near = pumpArm(rad(-42) * nearFwd * af); far = pumpArm(rad(42) * nearFwd * af); }
  else if (rifle) { near = [S, [S[0] - 4 * u, S[1] + 0.42 * HH], B0]; far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0); }
  else { const af = opts.armFlip ? -1 : 1; near = swingArm(rad(-30) * nearFwd * af); far = mode === "march" ? swingArm(rad(30) * nearFwd * af) : null; }
  if (far) { p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm); p.dot(far[2][0], far[2][1], 5.5 * u); }
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.belt) p.band([[tcx - 0.65 * T.a, chin - 0.05 * HH], [tcx + 0.75 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
    if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
    if (!o.dress) for (let i = 0; i < 3; i++) { const y = chin + 0.16 * HH + i * 0.24 * HH; p.dot(tcx + 0.8 * T.a, y, 3 * u, INK); p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); }
  });
  p.inkRing(tp, ow, thick);
  if (rifle) {
    p.band([B0, B1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(B0, B1, 0.6), B1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol); p.dot(near[2][0], near[2][1], 5.5 * u);
  // ---- head ----
  const hx = 300 + 4 * u;
  hatBehind(p, o, H, hx, hc, light, thick, ow, true);
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
  faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout");
  p.rot = null;
  LAST_SIDE.ank = legs.map((L) => L.ank); LAST_SIDE.stance = stanceOf.length ? stanceOf : legs.map(() => true); LAST_SIDE.hip = hip; LAST_SIDE.hands = far ? [near[2], far[2]] : [near[2]]; LAST_SIDE.elbows = far ? [near[1], far[1]] : [near[1]]; LAST_SIDE.shoulder = S; LAST_SIDE.nearFwd = nearFwd; LAST_SIDE.legLen = legLen; LAST_SIDE.legW = 5.8 * u; LAST_SIDE.crown = crown; LAST_SIDE.armSeg = aLen * 0.5;
};

/** rope + seat + seated kid on a 700 x 2300 canvas; the pivot is design (350, 20); kid drawn at 0.92 scale */
export const swingKid = (p: Pen, o: Outfit, kick: number, expr: Expr, light = DEF_LIGHT, blink: number = 0) => {
  const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
  // two ropes from the pivot to the ends of a wide plank, the kid framed between them: a single rope behind the kid
  // ended at the cap and read as a hanging. Far rope behind the kid, near rope drawn over (clear of the face).
  const seat = rope + 18, x0 = 150, x1 = 550;
  p.line([[350, 20], [x0 + 16, seat + 4]], "#a07a4c", 10);
  p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
  const g = p.g;
  g.save();
  g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
  g.scale(k, k);
  bodySide(new Pen(g), o, { expr, mode: "swing", pose: kick, light, seed: 5, blink });
  g.restore();
  p.line([[350, 20], [x1 - 16, seat + 4]], "#a07a4c", 10);
};

// ---------------- effects ----------------
export const fxNote = (p: Pen, kind: number, col = "#1f2a44") => {
  p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
  p.stroke([[110, 190], [110, 40]], 14);
  if (kind === 0) p.poly([[110, 40], [170, 70], [170, 110], [110, 82]], col, 8);
  else {
    p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
    p.stroke([[186, 160], [186, 20]], 14);
    p.poly([[110, 40], [186, 20], [186, 50], [110, 70]], col, 8);
  }
};

/** spark / impact star on a 500 x 500 canvas; t in 0..1 */
export const fxBurst = (p: Pen, t: number, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
  if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};

/** water splash crown on an 800 x 800 canvas; t in 0..1 */
export const fxSplash = (p: Pen, t: number) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  const blue = "#bfe8ff", deep = "#6cc0f0";
  if (rise > 0.02) {
    const pts: P2[] = [];
    for (let i = 0; i < 19; i++) {
      const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
      pts.push([c - 330 + (660 * i) / 18, size - 120 - h]);
    }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], blue, 10);
    p.ell(c, size - 100, 360, 46, deep, 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
  }
};

/** dust puff on a 300 x 300 canvas; t in 0..1 */
export const fxPuff = (p: Pen, t: number) => {
  for (let i = 0; i < 5; i++) {
    const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
  }
};

/** circling stars on a 420 x 210 canvas */
export const fxStars = (p: Pen, t: number) => {
  for (let i = 0; i < 4; i++) {
    const a = t * Math.PI * 2 + (i * Math.PI) / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts: P2[] = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90); pts.push([x + r * Math.cos(b), y + r * Math.sin(b)]); }
    p.poly(pts, "#ffd84a", 6);
  }
};

/** three jittering strain ticks on a 300 x 300 canvas */
export const fxCreak = (p: Pen, t: number) => {
  const j = 6 * Math.sin(t * 40);
  for (const a of [-30, 0, 30]) {
    const b = rad(a - 90);
    p.stroke([[150 + 70 * Math.cos(b) + j, 230 + 70 * Math.sin(b)], [150 + 100 * Math.cos(b) + 10 + j, 230 + 100 * Math.sin(b)],
      [150 + 130 * Math.cos(b) + j, 230 + 130 * Math.sin(b)]], 10);
  }
};

/** flat water ring (drawn top-down) on a 600 x 600 canvas; t in 0..1 */
export const fxRing = (p: Pen, t: number) => {
  // thin light water rings (white crest, pale blue trailing rings), thinning as they spread
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.22;
    if (u <= 0 || u >= 1) continue;
    g.beginPath(); g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
    g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa"; g.lineWidth = 9 * (1 - u) + 3; g.stroke();
  }
};

/** text-free sign on a 700 x 520 canvas: "no marching in step on the bridge". A bridge (deck + arch + piers), four
 *  identical pairs of marching legs in the same stride (in step), a bold red X over all of it. */
export const fxSign = (p: Pen) => {
  const g = p.g, RED = "#d42f2f";
  p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
  p.poly(rrect(14, 14, 686, 506, 40), null, 14);
  // bridge: deck, stone arch underneath, two piers
  p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
  g.beginPath(); g.moveTo(112, 470); g.quadraticCurveTo(350, 300, 588, 470);
  g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = "round"; g.stroke();
  for (const x of [88, 612]) p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
  // four identical soldiers' legs mid-stride: same leg forward on every one = in step
  for (const x of [150, 278, 406, 534]) {
    p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);                  // coat hem
    p.stroke([[x - 8, 210], [x + 34, 262], [x + 46, 338]], 15, INK);           // front leg
    p.stroke([[x + 6, 210], [x - 12, 274], [x - 36, 336]], 15, INK);           // back leg
    p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);                          // boots point forward
    p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
  }
  // big red X
  for (const [a, b] of [[[96, 70], [604, 452]], [[604, 70], [96, 452]]] as [[number, number], [number, number]][]) {
    p.stroke([a, b], 58, "#ffffff");
    p.stroke([a, b], 42, RED);
  }
};

/** soft cartoon cloud on a 600 x 300 canvas */
export const fxCloud = (p: Pen, seed: number) => {
  const blobs: [number, number, number][] = [[150, 190, 80], [250, 150, 105], [360, 160, 95], [450, 195, 70], [300, 210, 90]];
  for (const [x, y, r] of blobs) p.ell(x + ((seed * 37) % 20) - 10, y, r, r * 0.8, "#ffffff", 0);
  p.ell(300, 235, 230, 40, "#ffffff", 0);
};

/** cast shadow on a 128 x 256 canvas: dark soft contact pool at the feet (y 205) and a softer tail that runs up the
 *  canvas = away from the sun, fading with distance; multiply colour (sRGB-encoded linear ratio), white = no change */
export const fxShadow = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 256);
  g.save(); g.filter = "blur(9px)";
  const lg = g.createLinearGradient(0, 205, 0, 22);
  lg.addColorStop(0, mix(col, WHITE, 0.08)); lg.addColorStop(0.55, mix(col, WHITE, 0.3)); lg.addColorStop(1, mix(col, WHITE, 0.85));
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(40, 205); g.bezierCurveTo(36, 120, 46, 50, 64, 30); g.bezierCurveTo(82, 50, 92, 120, 88, 205); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};

/** tight contact shadow right under the feet on a 128 x 128 canvas: dark core, short fall-off (multiply colour) */
export const fxContact = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

/** floating wooden plank, side-on, on a 320 x 110 canvas */
export const fxPlank = (p: Pen) => {
  p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
  p.line([[40, 46], [150, 44], [270, 50]], "#7d5234", 4);
  p.line([[60, 62], [200, 64], [284, 60]], "#7d5234", 4);
  p.dot(36, 54, 5, INK); p.dot(284, 54, 5, INK);
};

/** floating marching drum (no text) on a 260 x 240 canvas: white shell, red hoops, ink zig-zag cord */
export const fxDrum = (p: Pen) => {
  p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
  p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
  p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
  p.line([[52, 88], [82, 172], [112, 88], [142, 172], [172, 88], [202, 172]], INK, 6);
  p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};

/** soft ground contact blob on a 128 x 128 canvas, multiply colour (sRGB-encoded linear ratio) in the centre */
export const fxBlob = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  // soft contact shadow: flat core, then a long smooth (roughly gaussian) fall-off to white = no change
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.5, 0.04], [0.64, 0.18], [0.76, 0.42], [0.87, 0.72], [0.95, 0.92], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

// ---------------- the Emu War cast (Western Australia, 1932) ----------------
export const KHAKI = "#93864e";
export const DIGGER: Outfit = { jacket: KHAKI, pants: "#877a45", boots: "#4a3324", hat: "slouch", cap: "#8a7a4c", sam: "#5e3d24", buttons: "#c9a94a" };
export const DIGGER2: Outfit = { ...DIGGER, skin: "#f5c9a0", cap: "#847446" };
export const MAJOR: Outfit = { ...DIGGER, hat: "peaked", cap: "#8f8250", moustache: "#5b3a22", build: "stout", buttons: "#e2bb4c" };
export const FARMER: Outfit = { jacket: "#b5583a", pants: "#56627e", boots: "#4a3324", hat: "slouch", cap: "#b99a62", buttons: "#e9dcc0", skin: "#f0c39a" };
