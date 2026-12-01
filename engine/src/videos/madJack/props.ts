// Mad Jack Churchill (batch 2, Short 4): the props, flat Emu style, drawn by the film (in a figure's design space when held, else in picture px).
import { Pen, INK } from "../emu/toon";
import type { P2 } from "./engine";

const STEEL = "#d8dde2", STEEL_D = "#9aa2aa", BRASS = "#c8a050", LEATHER = "#4a2e1a", TARTAN = "#2e4a3a", TARTAN2 = "#7a2a24";
const rot = (p: Pen, h: P2, a: number, s: number, draw: () => void) => { const g = p.g; g.save(); g.translate(h[0], h[1]); g.rotate((a * Math.PI) / 180); g.scale(s, s); draw(); g.restore(); };

/** the basket-hilted sword in the fist at h, its blade along angle a (0 = straight up), out: the drawn share of the blade (0-1) */
export const claymore = (p: Pen, h: P2, a: number, out = 1) => rot(p, h, a, 1, () => { const L = 250 * out;
  if (L > 2) { p.poly([[-7, -30], [7, -30], [6, -30 - L * 0.92], [0, -30 - L], [-6, -30 - L * 0.92]], STEEL, 5); p.stroke([[0, -34], [0, -26 - L * 0.9]], 2, STEEL_D); }      // (a straight double-edged blade, a fuller down its middle)
  p.ell(0, -8, 30, 26, null, 5); p.stroke([[-26, -14], [26, -2]], 4, INK); p.stroke([[-24, 0], [24, -16]], 4, INK); p.stroke([[-28, -8], [28, -8]], 4, INK);      // (the basket: a cage of bars over the fist)
  p.poly([[-30, -30], [30, -30], [30, -24], [-30, -24]], BRASS, 4); p.dot(0, 26, 9, BRASS); });      // (the guard's top bar, the pommel under the fist)
/** the scabbard at his left hip in design space, its mouth m, down and out along ax; the sword's hilt sits in it when sheathed */
export const SCAB_M: P2 = [372, 640], SCAB_AX: P2 = [0.55, 0.835];      // (slung at a slant: drawn, the blade comes up and across his body, clear of the elbow's turning lines)
export const scabbard = (p: Pen, AX: P2 = SCAB_AX) => { const tip: P2 = [SCAB_M[0] + AX[0] * 245, SCAB_M[1] + AX[1] * 245]; p.stroke([SCAB_M, tip], 26, INK); p.stroke([SCAB_M, tip], 18, LEATHER); p.dot(tip[0], tip[1], 11, BRASS); p.ell(SCAB_M[0], SCAB_M[1], 15, 9, BRASS, 4); };      // (AX: the scabbard's slant; one shot (12) hangs it flatter)
/** the sword drawn from the scabbard by the fist at hd: the blade's drawn part runs from the fist to the scabbard's mouth (it stays straight) */
export const drawFromScabbard = (p: Pen, hd: P2, AX: P2 = SCAB_AX) => { const vx = SCAB_M[0] - hd[0], vy = SCAB_M[1] - hd[1], Ld = Math.hypot(vx, vy), ang = (Math.atan2(vx, -vy) * 180) / Math.PI; scabbard(p, AX); claymore(p, hd, ang, Math.max(0.02, (Ld - 24) / 250)); p.ell(SCAB_M[0], SCAB_M[1], 15, 9, BRASS, 4); };
/** the sword sheathed: only its hilt shows over the scabbard's mouth */
export const sheathed = (p: Pen, AX: P2 = SCAB_AX) => { scabbard(p, AX); claymore(p, [SCAB_M[0] - AX[0] * 30, SCAB_M[1] - AX[1] * 30], (Math.atan2(AX[0], -AX[1]) * 180) / Math.PI + 180, 0); };
/** a longbow held upright in the fist at h, tilted a degrees: a long thin curved stave, its string straight */
export const longbow = (p: Pen, h: P2, a: number) => rot(p, h, a, 1, () => { const H2 = 330, pts: P2[] = []; for (let i = 0; i <= 20; i++) { const u = i / 20 - 0.5; pts.push([34 - 34 * Math.cos(u * Math.PI), u * 2 * H2]); }      // (its middle, the grip, in the fist; the limbs curving away)
  p.stroke(pts, 13, INK); p.stroke(pts, 8, "#8a5a32"); p.stroke([[pts[0][0], pts[0][1]], [pts[20][0], pts[20][1]]], 2, "#e8e2d0"); p.poly([[-7, -16], [7, -16], [7, 16], [-7, 16]], "#5a3a22", 3); });
/** an arrow in flight at c, pointing along angle ang (radians), s px per metre */
export const arrow = (p: Pen, c: P2, ang: number, s: number) => { const L = 0.75 * s, dx = Math.cos(ang), dy = Math.sin(ang), tail: P2 = [c[0] - dx * L, c[1] - dy * L];
  p.stroke([tail, c], Math.max(2, s * 0.012), "#6a4a2a"); p.poly([[c[0] + dx * s * 0.06, c[1] + dy * s * 0.06], [c[0] - dy * s * 0.025, c[1] + dx * s * 0.025], [c[0] + dy * s * 0.025, c[1] - dx * s * 0.025]], "#5a5a5a", 1.5);
  for (const sd of [-1, 1]) p.poly([[tail[0] + dx * s * 0.12, tail[1] + dy * s * 0.12], [tail[0] - dy * sd * s * 0.04, tail[1] + dx * sd * s * 0.04], [tail[0], tail[1]]], "#e8e2d0", 1); };
/** the bagpipes held at the chest by both hands (design space): the bag between the hands, a stiff blowpipe from the bag to the mouth,
 *  three drones up over the left shoulder; returns the drones' tops (for the sound rings). puff: the bag's fullness (0-1) */
export const bagpipes = (p: Pen, hL: P2, hR: P2, mouth: P2, puffK: number, dots = true, sag = 0): P2[] => {      // (dots: the hands holding it; sag: the bag emptying, 0-1)
  const c: P2 = [(hL[0] + hR[0]) / 2, (hL[1] + hR[1]) / 2 - 6], rx = (62 + 6 * puffK) * (1 + 0.12 * sag), ry = (44 + 5 * puffK) * (1 - 0.55 * sag);
  const tops: P2[] = [[c[0] + 300, c[1] - 250], [c[0] + 262, c[1] - 296], [c[0] + 220, c[1] - 336]];
  for (const [k, d] of tops.entries()) { const b0: P2 = [c[0] + rx * 0.55 + k * 4, c[1] - ry * 0.55 - k * 6]; p.stroke([b0, d], 14 - k * 2, INK); p.stroke([b0, d], 9 - k * 2, "#2a1a10"); p.dot(d[0], d[1], 9 - k, "#e8e2d0"); }      // (the drones from the bag's top corner out over his left shoulder, clear of his head, ivory tips)
  p.stroke([[c[0] + 30, c[1] + ry * 0.6], [c[0] - 30, c[1] + 150]], 12, INK); p.stroke([[c[0] + 30, c[1] + ry * 0.6], [c[0] - 30, c[1] + 150]], 7, "#2a1a10");      // (the chanter hanging below the bag)
  p.ell(c[0], c[1], rx, ry, TARTAN, 5); p.stroke([[c[0] - rx * 0.8, c[1] - ry * 0.3], [c[0] + rx * 0.8, c[1] - ry * 0.3]], 4, TARTAN2); p.stroke([[c[0] - rx * 0.75, c[1] + ry * 0.35], [c[0] + rx * 0.75, c[1] + ry * 0.35]], 4, TARTAN2); p.stroke([[c[0], c[1] - ry * 0.95], [c[0], c[1] + ry * 0.95]], 3, "#c8b060");      // (the bag: tartan, two red stripes, a gold line)
  p.stroke([[c[0] - 8, c[1] - ry * 0.85], mouth], 11, INK); p.stroke([[c[0] - 8, c[1] - ry * 0.85], mouth], 6, "#2a1a10");      // (the blowpipe: a straight stiff stick from the bag to his mouth)
  if (dots) { p.dot(hL[0], hL[1], 15, INK); p.dot(hR[0], hR[1], 15, INK); } return tops; };
/** puffed cheeks over a head (design space): two round skin bulges either side of the mouth */
export const cheeks = (p: Pen, hd: { x: number; y: number; a: number; b: number }, skin: string, k: number) => { if (k <= 0) return; for (const sd of [-1, 1]) p.ell(hd.x + sd * hd.a * 0.5, hd.y + hd.b * 0.38, hd.a * 0.26 * k, hd.b * 0.2 * k, skin, 2.5); };
/** the landing craft seen from its bow (picture px): a square grey steel hull riding the water, darker side panels, its ramp hinged at the
 *  bottom: up (k = 0) it closes the bow; lowering (k to 1) it swings toward us and lies on the sand, the well inside showing */
export const landingCraft = (p: Pen, c: P2, s: number, k: number, bob: number) => { const w = 3.2 * s, hgt = 1.5 * s, y0 = c[1] + bob, lw = Math.max(2, s * 0.03), sd = w * 0.13;
  p.poly([[c[0] - w / 2, y0], [c[0] + w / 2, y0], [c[0] + w / 2, y0 - hgt], [c[0] - w / 2, y0 - hgt]], "#7a8288", lw);
  for (const sg of [-1, 1]) p.poly([[c[0] + sg * w / 2, y0], [c[0] + sg * (w / 2 - sd), y0], [c[0] + sg * (w / 2 - sd), y0 - hgt * 1.04], [c[0] + sg * w / 2, y0 - hgt]], "#5e666c", lw);      // (the hull's sides, turned away)
  for (let i = 1; i < 4; i++) for (const sg of [-1, 1]) p.dot(c[0] + sg * (w / 2 - sd * 0.5), y0 - (hgt * i) / 4, Math.max(1.5, s * 0.02), "#3e4448");      // (rivets)
  const rw = w - 2 * sd, a = (k * Math.PI) / 2, Lr = hgt * 0.92;
  if (k > 0.05) { p.poly([[c[0] - rw / 2, y0], [c[0] + rw / 2, y0], [c[0] + rw / 2, y0 - hgt * 0.96], [c[0] - rw / 2, y0 - hgt * 0.96]], "#9aa2a8", lw); p.poly([[c[0] - rw / 2 + s * 0.08, y0 - hgt * 0.35], [c[0] + rw / 2 - s * 0.08, y0 - hgt * 0.35], [c[0] + rw / 2 - s * 0.08, y0 - hgt * 0.9], [c[0] - rw / 2 + s * 0.08, y0 - hgt * 0.9]], "#868e94", Math.max(1.5, s * 0.015)); }      // (the well inside: pale steel, the back bulkhead)
  const fy = y0 - Lr * Math.cos(a) + Lr * 0.32 * Math.sin(a), fw = rw * (1 + 0.14 * Math.sin(a));
  p.poly([[c[0] - rw / 2, y0], [c[0] + rw / 2, y0], [c[0] + fw / 2, fy], [c[0] - fw / 2, fy]], "#8a9298", lw);      // (the ramp: a tall slab when up, swinging down toward us to lie on the sand)
  for (let i = 1; i < 5; i++) { const u = i / 5; p.stroke([[c[0] - lerpN(rw, fw, u) / 2 + 4, lerpN(y0, fy, u)], [c[0] + lerpN(rw, fw, u) / 2 - 4, lerpN(y0, fy, u)]], Math.max(1.5, s * 0.012), "#6a7278"); }      // (its cleats)
  p.stroke([[c[0] - w / 2, y0 + s * 0.04], [c[0] + w / 2, y0 + s * 0.04]], Math.max(2, s * 0.03), "rgba(220,235,245,0.7)"); };      // (a white line of water at its waterline)
const lerpN = (a: number, b: number, u: number) => a + (b - a) * u;
/** a splash (picture px) at c, size s px per metre, k from 0 to 1: drops thrown up and out, falling back, fading */
export const splash = (p: Pen, c: P2, s: number, k: number, wide = 1) => { if (k < 0 || k > 1) return; const g = p.g; g.save(); g.globalAlpha = 0.9 * (1 - k); g.fillStyle = "#eef6fa";
  for (let i = 0; i < 18; i++) { const a = Math.PI * (0.08 + 0.84 * (i / 17)), v = s * (1.2 + 0.6 * ((i * 37) % 5) / 5), x = c[0] - Math.cos(a) * v * k * 1.4 * wide, y = c[1] - Math.sin(a) * v * k * 2.2 + 0.5 * 9.8 * s * 0.18 * k * k * 4; g.beginPath(); g.arc(x, y, Math.max(2, s * 0.06 * (1 - k * 0.5)), 0, 7); g.fill(); }
  g.restore(); };
/** the ammunition box with MAD JACK painted on it (picture px), w wide */
export const madBox = (p: Pen, c: P2, w: number) => { const h = w * 0.5, g = p.g; p.poly([[c[0] - w / 2, c[1]], [c[0] + w / 2, c[1]], [c[0] + w / 2, c[1] - h], [c[0] - w / 2, c[1] - h]], "#5a5a3a", Math.max(2, w * 0.025));
  p.poly([[c[0] - w / 2 - w * 0.02, c[1] - h], [c[0] + w / 2 + w * 0.02, c[1] - h], [c[0] + w / 2 + w * 0.02, c[1] - h - w * 0.08], [c[0] - w / 2 - w * 0.02, c[1] - h - w * 0.08]], "#4a4a30", Math.max(2, w * 0.025));
  g.save(); g.fillStyle = "#f0ece0"; g.font = `900 ${Math.round(w * 0.17)}px 'Arial Black', Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("MAD JACK", c[0], c[1] - h * 0.48); g.restore();
  for (const sd of [-1, 1]) p.poly([[c[0] + sd * w * 0.38 - w * 0.04, c[1] - h * 0.9], [c[0] + sd * w * 0.38 + w * 0.04, c[1] - h * 0.9], [c[0] + sd * w * 0.38 + w * 0.04, c[1] - h * 0.75], [c[0] + sd * w * 0.38 - w * 0.04, c[1] - h * 0.75]], "#3a3a26", 1.5); };
/** a plank barn door (picture px), its corners given, with a number chalked on it, revealed along the chalk's stroke by k (0-1) */
export const barnDoor = (p: Pen, q: P2[], label: string, k: number) => { const g = p.g; p.poly(q, "#6a4a30", 3); const top = (q[0][1] + q[1][1]) / 2, bot = (q[2][1] + q[3][1]) / 2, l = (q[0][0] + q[3][0]) / 2, r = (q[1][0] + q[2][0]) / 2;
  for (let i = 1; i < 5; i++) p.stroke([[l + ((r - l) * i) / 5, top + 2], [l + ((r - l) * i) / 5, bot - 2]], 1.5, "#4a3020");
  if (k <= 0) return; g.save(); g.beginPath(); g.rect(l, top, (r - l) * k, bot - top); g.clip(); g.fillStyle = "rgba(245,245,240,0.92)"; g.font = `900 ${Math.round((bot - top) * 0.3)}px 'Comic Sans MS', 'Arial Black', Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label, (l + r) / 2, top + (bot - top) * 0.2); g.restore(); };      // (high on the door: above the heads in front of it)
/** a newspaper held open by its top corners (design space), hanging below the hands: its headline at the top, its lines inside it;
 *  dots: the hands on it (none once it is let go) */
export const paper = (p: Pen, hL: P2, hR: P2, head: string, dots = true) => { const g = p.g, cx = (hL[0] + hR[0]) / 2, cy = (hL[1] + hR[1]) / 2, w = Math.max(60, Math.abs(hR[0] - hL[0]) + 30), h = 230, ang = Math.atan2(hR[1] - hL[1], hR[0] - hL[0]);
  g.save(); g.translate(cx, cy); g.rotate(ang); p.poly([[-w / 2, -h * 0.08], [w / 2, -h * 0.08], [w / 2, h * 0.92], [-w / 2, h * 0.92]], "#efeadc", 4);
  g.fillStyle = "#1a1a1a"; g.font = `900 ${Math.round(w * 0.16)}px 'Times New Roman', serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(head, 0, h * 0.12);
  for (let i = 0; i < 5; i++) p.stroke([[-w * 0.4, h * 0.32 + i * 26], [w * 0.4, h * 0.32 + i * 26]], 6, "#b8b2a4");
  g.restore(); if (dots) { p.dot(hL[0], hL[1], 15, INK); p.dot(hR[0], hR[1], 15, INK); } };
/** the searchlight's beam (picture px) from its lamp a toward the point b, w the far width, a: its strength */
export const beam = (g: CanvasRenderingContext2D, a: P2, b: P2, w: number, al: number) => { if (al <= 0) return; const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  const gr = g.createLinearGradient(a[0], a[1], b[0], b[1]); gr.addColorStop(0, `rgba(255,250,225,${0.55 * al})`); gr.addColorStop(1, `rgba(255,250,225,${0.12 * al})`);
  g.save(); g.fillStyle = gr; g.beginPath(); g.moveTo(a[0] + nx * 6, a[1] + ny * 6); g.lineTo(b[0] + nx * w, b[1] + ny * w); g.lineTo(b[0] - nx * w, b[1] - ny * w); g.lineTo(a[0] - nx * 6, a[1] - ny * 6); g.closePath(); g.fill();
  const pool = g.createRadialGradient(b[0], b[1], 0, b[0], b[1], w * 1.2); pool.addColorStop(0, `rgba(255,250,225,${0.35 * al})`); pool.addColorStop(1, "rgba(255,250,225,0)"); g.fillStyle = pool; g.beginPath(); g.ellipse(b[0], b[1], w * 1.2, w * 0.55, 0, 0, 7); g.fill(); g.restore(); };
/** a lit window or doorway's warm glow (picture px), a quad, strength al (0 = dark) */
export const glow = (g: CanvasRenderingContext2D, q: P2[], al: number) => { if (al <= 0) return; g.save(); g.fillStyle = `rgba(255,196,110,${0.9 * al})`; g.beginPath(); q.forEach((v, i) => (i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]))); g.closePath(); g.fill();
  const cx = q.reduce((s, v) => s + v[0], 0) / q.length, cy = q.reduce((s, v) => s + v[1], 0) / q.length, r = Math.abs(q[1][0] - q[0][0]) * 1.6; const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, `rgba(255,190,100,${0.35 * al})`); gr.addColorStop(1, "rgba(255,190,100,0)"); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.restore(); };
/** a tunnel hole in the ground (picture px): a dark ellipse with a rim of dug earth */
export const hole = (p: Pen, c: P2, rx: number, ry: number) => { p.ell(c[0], c[1] + ry * 0.25, rx * 1.35, ry * 1.5, "#4a3c2c", 0); p.ell(c[0], c[1], rx, ry, "#0c0a08", 2); };
/** the officer's empty sword belt (design space): a cross strap and a hanging frog with nothing in it */
export const emptyFrog = (p: Pen, sway: number) => { p.stroke([[250, 470], [372, 640]], 12, LEATHER); const top: P2 = [372, 640]; p.stroke([top, [top[0] + 10 + sway * 6, top[1] + 70]], 16, INK); p.stroke([top, [top[0] + 10 + sway * 6, top[1] + 70]], 10, LEATHER); p.ell(top[0] + 10 + sway * 6, top[1] + 74, 12, 7, null, 4); };
/** the kilt (design space): a pleated tartan skirt from the waist to the knee; sway: its swing (-1 to 1) */
export const kilt = (p: Pen, sway = 0, waist = 640, knee = 790, half = 82) => { const q: P2[] = [[300 - half, waist], [300 + half, waist], [300 + half * 1.18 + sway * 10, knee], [300 - half * 1.18 + sway * 10, knee]]; p.poly(q, TARTAN, 5);
  for (let i = 1; i < 6; i++) { const u = i / 6; p.stroke([[300 - half + 2 * half * u, waist + 4], [300 - half * 1.18 + 2 * half * 1.18 * u + sway * 10, knee - 3]], 2.5, "#1e3428"); }
  p.stroke([[300 - half, waist + (knee - waist) * 0.35], [300 + half, waist + (knee - waist) * 0.35]], 4, TARTAN2); p.stroke([[300 - half * 1.08, waist + (knee - waist) * 0.7], [300 + half * 1.08, waist + (knee - waist) * 0.7]], 4, TARTAN2);
  p.poly([[300 + half * 0.3, waist + 20], [300 + half * 0.62, waist + 20], [300 + half * 0.62, waist + 78], [300 + half * 0.3, waist + 78]], "#e8e0c8", 3); };      // (the sporran's place: a pale pouch)
