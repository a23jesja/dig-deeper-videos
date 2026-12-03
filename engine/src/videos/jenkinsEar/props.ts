// The War of Jenkins' Ear 1739 (Emu look): the film's own things, drawn in picture px over the plates: the sailing ships (brig, sloop,
// warships) with their sails, flags and gun smoke, the printed news sheet with its woodcut of a jar, the bale's tag, the sword in its
// scabbard, the newspapers, the glass jar of cloudy brine (never a clear ear), the candle and its smoke with a question mark in it, the
// stone falling from the fort, the map of the Caribbean and its ship tokens, the die and the medal, the hammocks. Nothing of the injury is
// drawn anywhere. Admiral Vernon is not drawn.
import { INK, poly, line, ell, rrect, glow, shade, typed, squiggles } from "../mincemeat/props";
export { INK, poly, line, ell, rrect, glow, shade, typed, squiggles, armHand, crests, splash, foamRing } from "../mincemeat/props";
export type P2 = [number, number];
type G = CanvasRenderingContext2D;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (u: number) => { const x = clamp(u); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lerp2 = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const rnd = (i: number, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

// ---- flags ----
let UNION: HTMLCanvasElement | null = null, BURG: HTMLCanvasElement | null = null;
/** the Union Flag of 1707 (no red saltire yet), flat, on its own canvas */
const union1707 = (): HTMLCanvasElement => { if (UNION) return UNION; const cv = Object.assign(document.createElement("canvas"), { width: 240, height: 144 }), g = cv.getContext("2d")!, W = 240, H = 144; g.fillStyle = "#1f3a7a"; g.fillRect(0, 0, W, H);
  g.strokeStyle = "#f4f2ea"; g.lineWidth = 26; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, H); g.moveTo(W, 0); g.lineTo(0, H); g.stroke(); g.fillStyle = "#f4f2ea"; g.fillRect(W / 2 - 24, 0, 48, H); g.fillRect(0, H / 2 - 24, W, 48); g.fillStyle = "#c8282e"; g.fillRect(W / 2 - 14, 0, 28, H); g.fillRect(0, H / 2 - 14, W, 28); UNION = cv; return cv; };
/** the red ensign: red, the Union Flag of 1707 in its upper hoist corner */
const redEnsign = (): HTMLCanvasElement => { const cv = Object.assign(document.createElement("canvas"), { width: 240, height: 144 }), g = cv.getContext("2d")!; g.fillStyle = "#c8282e"; g.fillRect(0, 0, 240, 144); g.drawImage(union1707(), 0, 0, 240, 144, 0, 0, 110, 66); g.lineWidth = 3; g.strokeStyle = "rgba(20,14,20,0.5)"; g.strokeRect(0, 0, 110, 66); return cv; };
let ENSIGN: HTMLCanvasElement | null = null;
/** Spain's flag of the time on ships and forts: white with the red ragged cross of Burgundy */
const burgundy = (): HTMLCanvasElement => { if (BURG) return BURG; const cv = Object.assign(document.createElement("canvas"), { width: 240, height: 144 }), g = cv.getContext("2d")!, W = 240, H = 144; g.fillStyle = "#f6f3ea"; g.fillRect(0, 0, W, H); g.strokeStyle = "#b8282e"; g.lineWidth = 16; g.lineCap = "butt";
  for (const [a, b] of [[[14, 10], [226, 134]], [[226, 10], [14, 134]]] as [P2, P2][]) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); for (let i = 1; i < 7; i++) { const q = lerp2(a, b, i / 7), d = Math.hypot(b[0] - a[0], b[1] - a[1]), n: P2 = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d], s = i % 2 ? 1 : -1; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[0] + n[0] * 17 * s + (b[0] - a[0]) / d * 9, q[1] + n[1] * 17 * s + (b[1] - a[1]) / d * 9); g.lineWidth = 9; g.stroke(); g.lineWidth = 16; } }
  BURG = cv; return cv; };
export type FlagKind = "union" | "ensign" | "spain";
const flagSrc = (k: FlagKind) => (k === "union" ? union1707() : k === "spain" ? burgundy() : (ENSIGN ??= redEnsign()));
/** a flag flying from its upper hoist corner at c, w wide and h high (px), to the right (dir 1) or left (-1); fly 0 hanging limp .. 1 full */
export const flag = (g: G, kind: FlagKind, c: P2, w: number, h: number, t: number, fly = 1, dir = 1) => { const src = flagSrc(kind), n = 96; g.save(); g.translate(c[0], c[1]); g.scale(dir, 1);
  const top: number[] = [], xs: number[] = []; for (let i = 0; i <= n; i++) { const u = i / n; xs.push(u * w * (0.35 + 0.65 * fly)); top.push(Math.sin(u * 7 - t * 9) * h * 0.11 * u * fly + (1 - fly) * u * u * h * 0.9); }
  for (let i = 0; i < n; i++) { g.drawImage(src, (i / n) * 240, 0, 240 / n + 0.5, 144, xs[i], top[i], xs[i + 1] - xs[i] + 1, h); g.fillStyle = `rgba(10,10,30,${0.16 * (0.5 + 0.5 * Math.cos((i / n) * 7 - t * 9)) * fly})`; g.fillRect(xs[i], top[i], xs[i + 1] - xs[i] + 1, h); }
  g.beginPath(); for (let i = 0; i <= n; i++) (i ? g.lineTo(xs[i], top[i]) : g.moveTo(xs[i], top[i])); for (let i = n; i >= 0; i--) g.lineTo(xs[i], top[i] + h); g.closePath(); g.lineWidth = Math.max(2, h * 0.03); g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); g.restore(); };

// ---- ships ----
export type ShipOpts = { masts?: number; set?: number; flag?: FlagKind | null; hull?: string; band?: string; ports?: number; fire?: (i: number) => number; dir?: number; dark?: number; pennant?: string; furl?: boolean };
/** a sailing ship of the 1730s from her side: the middle of her waterline at c, L her hull's length (px). masts 1 (a sloop: one mast, a
 *  big fore-and-aft sail and a jib), 2 (a brig) or 3 (a ship); set 0..1 how full her square sails draw (0: slack, hanging); ports gun ports
 *  along her side, fire(i) 0..1 the life of port i's shot (a flash, then smoke rolling off); dir 1 bow to the right, -1 to the left */
export const ship = (g: G, c: P2, L: number, t: number, o: ShipOpts = {}) => { const m = o.masts ?? 3, set = o.set ?? 1, h = L * 0.13, lw = Math.max(1.5, L * 0.007), dir = o.dir ?? 1, bob = Math.sin(t * 1.5 + L) * L * 0.004, hullC = o.hull ?? "#7a5232";
  g.save(); g.translate(c[0], c[1] + bob); g.scale(dir, 1); g.rotate(Math.sin(t * 1.1 + L) * 0.008);
  const mx = m === 1 ? [0.02] : m === 2 ? [-0.2, 0.16] : [-0.3, -0.02, 0.24], mh = m === 1 ? [7.4] : m === 2 ? [6.2, 6.8] : [5.6, 7.2, 6.4];
  line(g, [[L * 0.46, -h * 1.25], [L * 0.72, -h * 2.0]], lw * 2.4, INK); line(g, [[L * 0.46, -h * 1.25], [L * 0.72, -h * 2.0]], lw * 1.2, "#7a5a3a");      // (the bowsprit)
  mx.forEach((x, k) => { const X = x * L, top = -h * mh[k]; line(g, [[X, -h], [X, top]], lw * 2.4, INK); line(g, [[X, -h], [X, top]], lw * 1.2, "#7a5a3a");
    line(g, [[X, top * 0.96], [k === mx.length - 1 ? L * 0.7 : mx[k + 1] * L, k === mx.length - 1 ? -h * 2.0 : -h * 1.2]], Math.max(1, lw * 0.4), "rgba(40,30,24,0.7)"); line(g, [[X, top * 0.96], [X - L * 0.09, -h]], Math.max(1, lw * 0.4), "rgba(40,30,24,0.7)");      // (stays and shrouds)
    if (m === 1) { const boomEnd: P2 = [X - L * 0.46, -h * 1.5], gaff: P2 = [X - L * 0.3, top * 0.86]; poly(g, [[X, -h * 1.5], boomEnd, gaff, [X, top * 0.92]], "#efe6cc", lw); line(g, [[X, -h * 1.5], boomEnd], lw * 1.6, "#7a5a3a"); line(g, [[X, top * 0.92], gaff], lw * 1.4, "#7a5a3a"); poly(g, [[X + L * 0.04, top * 0.9], [L * 0.68, -h * 1.9], [X + L * 0.06, -h * 1.7]], "#e8dfc4", lw); }      // (the sloop's mainsail on its boom and gaff, her jib)
    else for (const [yy, ww] of [[0.34, 0.2], [0.62, 0.16], [0.86, 0.11]] as [number, number][]) { const y0 = top * yy, y1 = top * (yy - 0.26), w = L * ww, belly = lerp(0.02, 0.2, set) * w * (0.8 + 0.2 * Math.sin(t * 2 + k + yy * 9));
      line(g, [[X - w / 2, y0], [X + w / 2, y0]], lw * 1.5, "#5a4028");
      if (o.furl) { line(g, [[X - w / 2, y0 + lw * 2], [X + w / 2, y0 + lw * 2]], lw * 3.4, INK); line(g, [[X - w / 2, y0 + lw * 2], [X + w / 2, y0 + lw * 2]], lw * 2.2, "#e8dcc0"); continue; }
      g.beginPath(); g.moveTo(X - w / 2, y0); g.lineTo(X + w / 2, y0); g.quadraticCurveTo(X + w / 2 + belly, (y0 + y1) / 2, X + w * 0.46, y1 + (1 - set) * (y0 - y1) * 0.1); g.quadraticCurveTo(X + belly * 0.6, y1 + lerp(0.14, 0.02, set) * (y1 - y0) * -1, X - w * 0.46, y1 + (1 - set) * (y0 - y1) * 0.1); g.quadraticCurveTo(X - w / 2 + belly * 0.5, (y0 + y1) / 2, X - w / 2, y0); g.closePath(); g.fillStyle = set > 0.4 ? "#efe6cc" : "#e2d8bc"; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); } });
  if (o.pennant) { const X = mx[Math.min(1, mx.length - 1)] * L, top = -h * mh[Math.min(1, mh.length - 1)]; g.beginPath(); g.moveTo(X, top); for (let i = 1; i <= 8; i++) g.lineTo(X - i * L * 0.014, top + Math.sin(t * 6 + i) * L * 0.006 * (i / 8)); for (let i = 8; i >= 0; i--) g.lineTo(X - i * L * 0.014, top + L * 0.012 * (1 - i / 9) + Math.sin(t * 6 + i) * L * 0.006 * (i / 8)); g.closePath(); g.fillStyle = o.pennant; g.fill(); g.lineWidth = lw * 0.5; g.strokeStyle = INK; g.stroke(); }
  g.beginPath(); g.moveTo(-L * 0.5, -h * 1.75); g.lineTo(-L * 0.38, -h * 1.75); g.lineTo(-L * 0.36, -h * 1.1); g.lineTo(L * 0.38, -h * 1.0); g.quadraticCurveTo(L * 0.5, -h * 1.1, L * 0.53, -h * 1.4); g.quadraticCurveTo(L * 0.49, -h * 0.2, L * 0.37, 0); g.lineTo(-L * 0.42, 0); g.quadraticCurveTo(-L * 0.5, -h * 0.4, -L * 0.5, -h * 1.75); g.closePath(); g.fillStyle = hullC; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke();
  line(g, [[-L * 0.48, -h * 0.78], [L * 0.48, -h * 0.72]], lw * 1.6, o.band ?? "#e2ba4a", "butt"); g.fillStyle = "#3a2a1e"; g.fillRect(-L * 0.47, -h * 0.2, L * 0.86, h * 0.2);      // (a painted strake; dark below the waterline's edge)
  const np = o.ports ?? 0; for (let i = 0; i < np; i++) { const px = -L * 0.3 + (i + 0.5) * (L * 0.62 / np), py = -h * 0.5; rrect(g, px - L * 0.012, py - h * 0.1, L * 0.024, h * 0.2, 1, "#1e1612", 0); }      // (her gun ports)
  if (o.flag) { line(g, [[-L * 0.49, -h * 1.75], [-L * 0.49, -h * 3.0]], lw * 1.2, "#5a4028"); flag(g, o.flag, [-L * 0.49, -h * 3.0], h * 1.35, h * 0.82, t, 1, dir); }      // (her ensign on its staff at the stern, streaming aft)
  if (o.dark) { g.globalAlpha = o.dark; g.globalCompositeOperation = "source-atop"; g.fillStyle = "#0a1020"; g.fillRect(-L, -h * 9, 2 * L, h * 10); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
  for (let i = 0; i < np; i++) { const k = o.fire?.(i) ?? 0; if (k <= 0 || k >= 1) continue; const px = -L * 0.3 + (i + 0.5) * (L * 0.62 / np), py = -h * 0.5, r = h * (0.25 + 1.3 * k);      // (a gun fires: a flash at its port, then smoke rolling out toward us and up)
    if (k < 0.18) glow(g, [px, py + h * 0.1], h * 1.1, h * 0.9, 2.4 * (1 - k / 0.18), "255,220,140"); g.save(); g.filter = `blur(${Math.max(1.5, h * 0.09)}px)`; for (let j = 0; j < 5; j++) { g.fillStyle = `rgba(232,230,224,${0.75 * (1 - k)})`; g.beginPath(); g.arc(px + (rnd(i, j) - 0.5) * r * 1.2, py + h * 0.2 + k * h * 0.5 - rnd(i, j + 9) * r * 0.8 - k * h * 0.9, r * (0.35 + 0.3 * rnd(i, j + 4)), 0, 7); g.fill(); } g.restore(); }
  g.restore();
  g.save(); g.strokeStyle = "rgba(244,248,255,0.8)"; g.lineCap = "round"; g.lineWidth = Math.max(1.5, L * 0.007); for (let i = 0; i < 6; i++) { const x = c[0] + dir * (L * 0.46 - i * L * 0.17) + 4 * Math.sin(t * 5 + i), y = c[1] + bob + L * 0.006; g.beginPath(); g.moveTo(x - L * 0.03, y); g.quadraticCurveTo(x, y - L * 0.012, x + L * 0.03, y); g.stroke(); } g.restore(); };
/** a puff of gun smoke with a short flash: k 0..1 its life, at c, r its size */
export const gunPuff = (g: G, c: P2, r: number, k: number, seed = 1) => { if (k <= 0 || k >= 1) return; if (k < 0.2) glow(g, c, r * 1.4, r * 1.1, 2.2 * (1 - k / 0.2), "255,220,140"); g.save(); g.filter = `blur(${Math.max(1.5, r * 0.1)}px)`; for (let j = 0; j < 6; j++) { g.fillStyle = `rgba(232,230,224,${0.8 * (1 - k)})`; g.beginPath(); g.arc(c[0] + (rnd(seed, j) - 0.5) * r * (0.6 + 1.6 * k), c[1] - rnd(seed, j + 9) * r * 1.2 * k - r * 0.5 * k, r * (0.3 + 0.5 * k) * (0.7 + 0.5 * rnd(seed, j + 4)), 0, 7); g.fill(); } g.restore(); };
/** a block of stone knocked out of a wall: from a, falling and tumbling, k 0..1; dust where it was */
export const stoneFall = (g: G, a: P2, s: number, k: number, drop: number) => { if (k <= 0) return; gunPuff(g, a, s * 1.6, clamp(k * 1.4), 7); if (k >= 1) return; const c: P2 = [a[0] - s * 1.2 * k, a[1] + drop * k * k]; g.save(); g.translate(c[0], c[1]); g.rotate(k * 5); poly(g, [[-s * 0.5, -s * 0.36], [s * 0.5, -s * 0.36], [s * 0.42, s * 0.36], [-s * 0.5, s * 0.3]], "#a8a294", Math.max(2, s * 0.08)); g.restore(); };

// ---- the news sheet, the tag, the papers ----
/** the printed news sheet: its middle at c, w wide (px), turned by ang; a headline (EAR), a woodcut of a jar with something dark in cloudy
 *  brine, columns of print; flap -1..1 bends its free edge in the gust */
export const newsSheet = (g: G, c: P2, w: number, ang: number, flap = 0) => { const h = w * 1.36, lw = Math.max(3, w * 0.022); g.save(); g.translate(c[0], c[1]); g.rotate(ang); g.transform(1, 0, flap * 0.1, 1, 0, 0);
  poly(g, [[-w / 2, -h / 2], [w / 2, -h / 2 + flap * w * 0.05], [w / 2 + flap * w * 0.04, h / 2], [-w / 2, h / 2]], "#efe6cc", lw); typed(g, "EAR", [0, -h * 0.33], h * 0.15, "#1e1a1a", 0, "Georgia, 'Times New Roman', serif", 900); line(g, [[-w * 0.4, -h * 0.2], [w * 0.4, -h * 0.2]], lw * 0.7, "#1e1a1a", "butt");
  rrect(g, -w * 0.24, -h * 0.16, w * 0.48, h * 0.4, 2, "#f6f0dc", lw * 0.6); jarShape(g, [0, h * 0.2], w * 0.2, 1, true);      // (the woodcut: a jar)
  squiggles(g, -w * 0.4, h * 0.3, w * 0.36, 3, h * 0.045, h * 0.014, 3); squiggles(g, w * 0.04, h * 0.3, w * 0.36, 3, h * 0.045, h * 0.014, 5); g.restore(); };
/** a glass jar standing on c (the middle of its foot), w wide: a cork, cloudy grey-green brine, a dim blur in it (never a shape that can be
 *  read); woodcut: drawn in ink lines only */
export function jarShape(g: G, c: P2, w: number, k = 1, woodcut = false) { const h = w * 1.5, lw = Math.max(woodcut ? 2 : 3, w * 0.045); g.save(); g.translate(c[0], c[1]);
  if (!woodcut) shade(g, [w * 0.06, 0], w * 0.8, w * 0.16, 0.5 * k);
  rrect(g, -w * 0.5, -h, w, h, w * 0.14, woodcut ? "#f0e8d0" : "rgba(196,208,190,0.9)", lw); rrect(g, -w * 0.42, -h * 0.82, w * 0.84, h * 0.76, w * 0.1, woodcut ? "#d8cfb4" : "#9aa88a", 0);      // (the glass; the brine)
  g.save(); g.beginPath(); g.rect(-w * 0.42, -h * 0.82, w * 0.84, h * 0.76); g.clip(); if (!woodcut) { g.filter = `blur(${Math.max(3, w * 0.07)}px)`; ell(g, [0, -h * 0.38], w * 0.17, w * 0.2, "rgba(96,84,62,0.75)"); g.filter = "none"; for (let i = 0; i < 5; i++) ell(g, [(rnd(i, 3) - 0.5) * w * 0.6, -h * (0.15 + 0.6 * rnd(i, 4))], w * 0.03, w * 0.03, "rgba(232,238,224,0.5)"); } else ell(g, [0, -h * 0.38], w * 0.14, w * 0.17, "#6a6252", lw * 0.6); g.restore();
  rrect(g, -w * 0.3, -h * 1.14, w * 0.6, h * 0.16, w * 0.05, woodcut ? "#b8a888" : "#a87c4a", lw); if (!woodcut) { line(g, [[-w * 0.36, -h * 0.9], [-w * 0.36, -h * 0.2]], lw * 0.8, "rgba(255,255,255,0.6)"); rrect(g, -w * 0.5, -h, w, h, w * 0.14, null, lw); } g.restore(); }
export const jar = (g: G, c: P2, w: number) => jarShape(g, c, w, 1, false);
/** a cargo tag on a string: its eyelet at c, w wide, swinging by ang */
export const baleTag = (g: G, c: P2, w: number, ang: number) => { const lw = Math.max(3, w * 0.05); g.save(); g.translate(c[0], c[1]); g.rotate(ang); line(g, [[0, 0], [0, w * 0.3]], Math.max(5, lw * 1.2), "#6a5a3a"); poly(g, [[-w * 0.2, w * 0.3], [w * 0.2, w * 0.3], [w * 0.5, w * 0.55], [w * 0.5, w * 1.4], [-w * 0.5, w * 1.4], [-w * 0.5, w * 0.55]], "#e2cf9a", lw); ell(g, [0, w * 0.5], w * 0.07, w * 0.07, "#6a5a3a", lw * 0.5); squiggles(g, -w * 0.34, w * 0.75, w * 0.68, 3, w * 0.17, w * 0.06, 2); g.restore(); };
/** a newspaper held up in two hands (design units): its top corners at the hands; a headline band */
export const paperUp = (g: G, hL: P2, hR: P2, head: string, drop = 190) => { const lw = 5, top = Math.min(hL[1], hR[1]) - 18, x0 = hL[0] - 16, x1 = hR[0] + 16, w = x1 - x0; poly(g, [[x0, top], [x1, top], [x1 + 4, top + drop], [x0 - 4, top + drop]], "#efe6cc", lw); g.fillStyle = "#1e1a1a"; g.fillRect(x0 + 8, top + 46, w - 16, 5); typed(g, head, [(x0 + x1) / 2, top + 76], Math.min(24, (w - 44) / (head.length * 0.62)), "#1e1a1a", 0, "Georgia, 'Times New Roman', serif", 900); squiggles(g, x0 + 12, top + 104, w * 0.4, 4, 20, 6, 4); squiggles(g, x0 + w * 0.54, top + 104, w * 0.4, 4, 20, 6, 6); line(g, [[(x0 + x1) / 2, top + 96], [(x0 + x1) / 2, top + drop - 10]], 2, "rgba(30,26,26,0.5)", "butt"); };
/** a sword and its scabbard at a hip (design units): the scabbard hangs from the belt point straight down; the hilt is where the hand has
 *  drawn it to, on the scabbard's own line above the belt point (hilt = belt: not drawn at all); the blade shows between the two */
export const SWORD_U: P2 = [0.035, 0.999];
export const swordDraw = (g: G, belt: P2, hilt: P2, len = 190) => { const u = SWORD_U, n: P2 = [-u[1], u[0]], tip: P2 = [belt[0] + u[0] * len, belt[1] + u[1] * len];
  line(g, [belt, tip], 22, INK); line(g, [belt, tip], 14, "#3a2a1e"); line(g, [lerp2(belt, tip, 0.9), tip], 14, "#c8a24a"); line(g, [belt, lerp2(belt, tip, 0.08)], 16, "#c8a24a");      // (the scabbard, its brass chape and throat)
  if (Math.hypot(hilt[0] - belt[0], hilt[1] - belt[1]) > 3) { line(g, [hilt, belt], 14, INK); line(g, [hilt, belt], 8, "#d8dce4"); }      // (the blade, as far as it has left the scabbard)
  line(g, [[hilt[0] + n[0] * 26, hilt[1] + n[1] * 26], [hilt[0] - n[0] * 26, hilt[1] - n[1] * 26]], 16, INK); line(g, [[hilt[0] + n[0] * 26, hilt[1] + n[1] * 26], [hilt[0] - n[0] * 26, hilt[1] - n[1] * 26]], 9, "#c8a24a"); const top: P2 = [hilt[0] - u[0] * 40, hilt[1] - u[1] * 40]; line(g, [hilt, top], 18, INK); line(g, [hilt, top], 11, "#5a3a22"); ell(g, top, 9, 9, "#c8a24a", 4); };      // (its guard, grip and pommel)
/** where a hand grips a hilt */
export const swordGrip = (hilt: P2): P2 => [hilt[0] - SWORD_U[0] * 20, hilt[1] - SWORD_U[1] * 20];

// ---- the candle, the smoke ----
/** a candle in a tall brass candlestick: the stick's foot at c, s px per metre; lit 0..1 its flame; returns the wick's place */
export const candle = (g: G, c: P2, s: number, lit: number, t: number, stick = 0.34, glowR = 0.5): P2 => { const lw = Math.max(3, s * 0.014), top: P2 = [c[0], c[1] - stick * s]; ell(g, c, 0.07 * s, 0.022 * s, "#c8a24a", lw); line(g, [c, top], lw * 2.6, INK); line(g, [c, top], lw * 1.3, "#c8a24a"); ell(g, top, 0.045 * s, 0.016 * s, "#d8b45a", lw * 0.8); rrect(g, top[0] - 0.02 * s, top[1] - 0.13 * s, 0.04 * s, 0.13 * s, 3, "#f4eedc", lw * 0.8);
  const w: P2 = [top[0], top[1] - 0.135 * s]; line(g, [w, [w[0], w[1] - 0.012 * s]], lw * 0.7, "#2a2420"); if (lit > 0.02) { const fl = 0.045 * s * lit * (1 + 0.12 * Math.sin(t * 23)); glow(g, [w[0], w[1] - fl], glowR * s * lit, glowR * s * lit, 1.3 * lit, "255,214,140"); g.beginPath(); g.moveTo(w[0], w[1] - fl * 2.2); g.quadraticCurveTo(w[0] + fl * 0.7, w[1] - fl * 0.6, w[0], w[1]); g.quadraticCurveTo(w[0] - fl * 0.7, w[1] - fl * 0.6, w[0], w[1] - fl * 2.2); g.fillStyle = "#ffd24a"; g.fill(); g.lineWidth = lw * 0.6; g.strokeStyle = "#c8742a"; g.stroke(); } return w; };
/** smoke rising from a snuffed wick at w: a thin grey thread that widens; in it, a question mark forms and drifts up and fades (k 0..1) */
export const smokeQ = (g: G, w: P2, s: number, k: number, t: number) => { if (k <= 0) return; g.save(); g.lineCap = "round"; g.lineJoin = "round"; const rise = 0.9 * s * clamp(k * 1.6);
  g.strokeStyle = `rgba(196,196,204,${0.7 * (1 - k * 0.6)})`; g.lineWidth = Math.max(3, 0.012 * s); g.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 20, x = w[0] + Math.sin(u * 6 + t * 3) * 0.03 * s * u, y = w[1] - u * rise * 0.5; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke();
  const q = clamp((k - 0.2) / 0.4), fade = 1 - clamp((k - 0.75) / 0.25), cy = w[1] - rise * 0.5 - 0.2 * s - 0.25 * s * k, cx = w[0] + 0.02 * s * Math.sin(t * 2), r = 0.15 * s;
  if (q > 0) { g.filter = `blur(${Math.max(2, 0.008 * s)}px)`; g.strokeStyle = `rgba(214,214,222,${0.9 * q * fade})`; g.lineWidth = Math.max(8, 0.035 * s); g.beginPath(); g.arc(cx, cy, r, Math.PI * 1.05, Math.PI * 1.05 + Math.PI * 1.45 * q); g.stroke(); if (q > 0.7) { g.beginPath(); g.moveTo(cx, cy + r); g.lineTo(cx, cy + r * 1.7); g.stroke(); g.fillStyle = `rgba(214,214,222,${0.9 * fade})`; g.beginPath(); g.arc(cx, cy + r * 2.4, Math.max(5, 0.022 * s), 0, 7); g.fill(); } } g.restore(); };

// ---- the map of the Caribbean ----
type UV = [number, number];
const CUBA: UV[] = [[-0.5, 0.52], [-0.3, 0.6], [-0.05, 0.56], [0.2, 0.46], [0.36, 0.4], [0.3, 0.34], [0.05, 0.44], [-0.2, 0.48], [-0.42, 0.44]];
const JAMAICA: UV[] = [[-0.06, 0.22], [0.1, 0.24], [0.14, 0.17], [-0.02, 0.14]];
const HISP: UV[] = [[0.42, 0.34], [0.62, 0.36], [0.62, 0.2], [0.5, 0.22], [0.4, 0.26]];
const FLORIDA: UV[] = [[-0.3, 0.95], [-0.14, 0.95], [-0.16, 0.74], [-0.24, 0.72]];
const MAIN: UV[] = [[-0.62, 0.95], [-0.62, -0.1], [-0.5, -0.2], [-0.42, -0.42], [-0.3, -0.52], [-0.16, -0.5], [-0.02, -0.38], [0.12, -0.3], [0.3, -0.26], [0.62, -0.3], [0.62, -0.95], [-0.62, -0.95]];
/** the places the film's tokens use (sheet metres: x east, y north) */
export const CARIB = { havana: [-0.3, 0.64] as UV, jamaica: [0.02, 0.1] as UV, portobelo: [-0.24, -0.4] as UV, cartagena: [0.06, -0.26] as UV };
/** the Caribbean on a sheet: to(u, v) a sheet point's picture place, s the picture px per sheet metre: a blue wash, the islands and the
 *  mainland in sand, the names the story needs */
export const caribMap = (g: G, to: (u: number, v: number) => P2, s: number, only: string[] | null = null) => { const R = [-0.62, -0.95, 0.62, 0.95], Pm = (pts: UV[]) => pts.map(([u, v]) => to(u, v)); g.save(); poly(g, [to(R[0], R[1]), to(R[2], R[1]), to(R[2], R[3]), to(R[0], R[3])], "rgba(122,170,196,0.42)");
  for (const land of [MAIN, CUBA, JAMAICA, HISP, FLORIDA]) poly(g, Pm(land), "#e2d2a4", Math.max(2, s * 0.009), "#6a5236");
  const name = (txt: string, u: number, v: number, hm: number, col = "#4a3a28") => { if (only && !only.includes(txt)) return; const c0 = to(u, v), ex = to(u + 0.1, v), ey = to(u, v - 0.1), a = Math.atan2(ex[1] - c0[1], ex[0] - c0[0]), k = Math.hypot(ey[0] - c0[0], ey[1] - c0[1]) / 0.1; typed(g, txt, c0, hm * k, col, a, "Georgia, 'Times New Roman', serif", 700); };
  name("CUBA", -0.2, 0.535, 0.04); name("PORTOBELO", -0.3, -0.62, 0.034, "#7a2a1e"); name("CARTAGENA", 0.24, -0.44, 0.034, "#7a2a1e");
  for (const k of ["portobelo", "cartagena"] as const) { const q = to(CARIB[k][0], CARIB[k][1] - 0.035); ell(g, q, s * 0.016, s * 0.016, "#a8322a", Math.max(2, s * 0.005)); } g.restore(); };
/** a small wooden ship token on the sheet at (u, v), heading along dir (radians, 0 = east); col its paint */
export const shipToken = (g: G, to: (u: number, v: number) => P2, at: UV, dir: number, s: number, col = "#c8322a") => { const c = to(at[0], at[1]), L = 0.085 * s, lw = Math.max(2, s * 0.006); g.save(); g.translate(c[0], c[1]); g.rotate(-dir); shade(g, [L * 0.08, L * 0.14], L * 0.8, L * 0.3, 0.4);
  poly(g, [[-L * 0.5, -L * 0.2], [L * 0.26, -L * 0.2], [L * 0.5, 0], [L * 0.26, L * 0.2], [-L * 0.5, L * 0.2]], col, lw); ell(g, [-L * 0.05, 0], L * 0.07, L * 0.07, "#f4ece0", lw * 0.6); g.restore(); };

// ---- the medal ----
/** the medal lying or spinning on the bench: its middle at c, r its size (px); turn radians about its upright axis (it shows edge-on at a
 *  quarter turn); flat 0 spinning upright .. 1 fallen flat (seen from above: a full disc); its legend runs round its edge */
export const medal = (g: G, c: P2, r: number, turn: number, flat = 0) => { const lw = Math.max(3, r * 0.04), k = lerp(Math.abs(Math.cos(turn)), 1, flat), sq = lerp(1, 1, flat); shade(g, [c[0] + r * 0.1, c[1] + r * lerp(1.0, 0.12, flat)], r * 1.1, r * 0.3, 0.45);
  g.save(); g.translate(c[0], c[1]); g.scale(Math.max(0.06, k), sq); ell(g, [0, 0], r, r, "#d8b24a", 0); ell(g, [0, 0], r * 0.8, r * 0.8, "#e8c860", 0);
  if (k > 0.3) { g.save(); g.fillStyle = "#6a4e16"; g.font = `900 ${Math.round(r * 0.2)}px Georgia, 'Times New Roman', serif`; g.textAlign = "center"; g.textBaseline = "middle"; const txt = "VERNON CONQUERED CARTAGENA • "; for (let i = 0; i < txt.length; i++) { const a = -Math.PI / 2 + (i / txt.length) * Math.PI * 2; g.save(); g.rotate(a + Math.PI / 2); g.fillText(txt[i], 0, -r * 0.88); g.restore(); } g.restore();
    g.fillStyle = "#b8922e"; g.beginPath(); g.moveTo(-r * 0.36, r * 0.3); g.lineTo(-r * 0.3, -r * 0.05); g.lineTo(-r * 0.12, -r * 0.05); g.lineTo(-r * 0.12, -r * 0.3); g.lineTo(r * 0.02, -r * 0.3); g.lineTo(r * 0.02, -r * 0.05); g.lineTo(r * 0.34, -r * 0.05); g.lineTo(r * 0.38, r * 0.3); g.closePath(); g.fill(); }      // (a fort's outline struck on it)
  g.restore(); g.save(); g.translate(c[0], c[1]); g.beginPath(); g.ellipse(0, 0, Math.max(r * 0.06, r * k), r, 0, 0, 7); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); g.restore(); };
/** the die: a short steel punch with a struck face, standing on c, w wide */
export const die = (g: G, c: P2, w: number, press = 0) => { const lw = Math.max(3, w * 0.05); shade(g, [c[0], c[1] + w * 0.04], w * 0.7, w * 0.2, 0.5); g.save(); g.translate(c[0], c[1] + press); rrect(g, -w / 2, -w * 0.9, w, w * 0.9, w * 0.08, "#8a929c", lw); rrect(g, -w * 0.56, -w * 1.02, w * 1.12, w * 0.16, w * 0.05, "#6a727c", lw); line(g, [[-w * 0.3, -w * 0.6], [-w * 0.3, -w * 0.15]], lw * 0.8, "rgba(255,255,255,0.5)"); g.restore(); };
/** a canvas hammock slung between two points, swaying; empty */
export const hammock = (g: G, a: P2, b: P2, sag: number, t: number, seed = 0) => { const sw = Math.sin(t * 2.6 + seed) * sag * 0.5, m: P2 = [(a[0] + b[0]) / 2 + sw, (a[1] + b[1]) / 2 + sag], lw = Math.max(2, sag * 0.06); g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(m[0], m[1] + sag, b[0], b[1]); g.quadraticCurveTo(m[0], m[1] - sag * 0.25, a[0], a[1]); g.closePath(); g.fillStyle = "#d8cfb4"; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(m[0], m[1] + sag * 0.5, b[0], b[1]); g.lineWidth = lw * 0.6; g.strokeStyle = "rgba(90,80,60,0.6)"; g.stroke(); };
/** a gull: its body's middle at c, r its size; k 0 perched with its wings folded .. 1 flying (its wings beat with ph); the wings grow out
 *  of the folded shape and the legs tuck up as k rises */
export const gull = (g: G, c: P2, r: number, ph: number, k = 1) => { const lw = Math.max(3, r * 0.09), kk = clamp(k); g.save(); g.lineCap = "round"; g.lineJoin = "round";
  if (kk > 0) { const f = Math.sin(ph) * 0.75 * kk, L = r * (0.3 + 1.2 * kk); for (const sd of [-1, 1]) { const tip: P2 = [c[0] + sd * L, c[1] - r * 0.2 * kk - L * f], mid: P2 = [c[0] + sd * L * 0.45, c[1] - r * 0.3 * kk - L * f * 0.25]; for (const [w, col] of [[lw * 3.4, INK], [lw * 2.0, "#e8e8e4"]] as [number, string][]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(c[0] + sd * r * 0.1, c[1] - r * 0.12); g.quadraticCurveTo(mid[0], mid[1] - r * 0.12, tip[0], tip[1]); g.stroke(); } ell(g, tip, lw * 0.9, lw * 0.9, "#3a3a40"); } }
  if (kk < 1) for (const dx of [-0.08, 0.1]) line(g, [[c[0] + dx * r, c[1] + r * 0.26], [c[0] + dx * r, c[1] + r * (0.26 + 0.2 * (1 - kk))]], lw * 0.8, "#e8923a");
  ell(g, c, r * 0.55, r * 0.3, "#f4f4f0", lw); if (kk < 0.6) { g.globalAlpha = 1 - kk / 0.6; ell(g, [c[0] - r * 0.12, c[1] - r * 0.04], r * 0.36, r * 0.17, "#b8bcc4", lw * 0.7, -0.12); g.globalAlpha = 1; }      // (its body; its folded grey wing)
  ell(g, [c[0] + r * 0.5, c[1] - r * 0.26], r * 0.2, r * 0.19, "#f4f4f0", lw); poly(g, [[c[0] + r * 0.66, c[1] - r * 0.3], [c[0] + r * 0.95, c[1] - r * 0.22], [c[0] + r * 0.66, c[1] - r * 0.17]], "#e8b23a", lw * 0.7); ell(g, [c[0] + r * 0.55, c[1] - r * 0.3], r * 0.035, r * 0.035, INK); g.restore(); };
/** a small wooden mallet in a fist at H (design units): its handle through the fist, its head below and a little to one side */
export const mallet = (g: G, H: P2) => { const hc: P2 = [H[0] + 16, H[1] + 52]; line(g, [[H[0] - 6, H[1] - 26], hc], 15, INK); line(g, [[H[0] - 6, H[1] - 26], hc], 9, "#8a6238"); g.save(); g.translate(hc[0], hc[1]); g.rotate(0.3); rrect(g, -34, -20, 68, 40, 7, "#a87c4a", 5); g.restore(); };
/** the mallet head's striking face, for a fist at H */
export const malletFace = (H: P2): P2 => [H[0] + 10, H[1] + 74];
/** the die seen from straight above: a round steel top, c its middle, r its size */
export const dieTop = (g: G, c: P2, r: number) => { shade(g, [c[0] + r * 0.12, c[1] + r * 0.14], r * 1.15, r * 1.15, 0.5); ell(g, c, r, r, "#7a828c", Math.max(4, r * 0.05)); ell(g, c, r * 0.8, r * 0.8, "#99a2ac", Math.max(3, r * 0.03)); ell(g, [c[0] - r * 0.25, c[1] - r * 0.28], r * 0.3, r * 0.2, "rgba(255,255,255,0.35)", 0, -0.6); };
/** a glint crossing a disc (k 0..1) */
export const glint = (g: G, c: P2, r: number, k: number) => { if (k <= 0 || k >= 1) return; g.save(); g.beginPath(); g.arc(c[0], c[1], r, 0, 7); g.clip(); g.globalAlpha = 0.6 * Math.sin(Math.PI * k); g.translate(c[0] + (k * 2 - 1) * r * 1.3, c[1]); g.rotate(0.5); g.fillStyle = "#ffffff"; g.fillRect(-r * 0.14, -r * 1.6, r * 0.28, r * 3.2); g.restore(); };
/** a tricorn or round hat held in a hand (design units), its crown up: for a crowd holding hats at chest height */
export const hatInHand = (g: G, c: P2, w: number, col = "#2e2a36") => { ell(g, [c[0], c[1]], w * 0.5, w * 0.16, col, 5); g.beginPath(); g.moveTo(c[0] - w * 0.3, c[1] - w * 0.04); g.quadraticCurveTo(c[0], c[1] - w * 0.5, c[0] + w * 0.3, c[1] - w * 0.04); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); };
void [ease];
