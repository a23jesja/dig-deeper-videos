// The Night Witches (batch 2, Short 5): what the film draws itself. On the figures (in their design space, from the head the rig last
// drew, LAST_HEAD: x 300, y its centre, a and b its half-width and half-height; the face's unit u = a / 50, the eyes at 300 + 7u*facing
// +-13u on the centre line, as faceFront places them): the pilot's goggles and braid, lashes, freckles, the sentry's stubble, the young
// soldier's big ears. The biplane's propeller (a soft disc spinning, two blades slowing and stopped) and its small bombs; searchlights;
// the fire; the windsock; the map, the lantern held at the shoulder, the calendar, the board of thirty stars, the helmets on the shelf,
// the bare cockpit (no radio). toon.ts is not touched.
import { Pen, INK } from "../emu/toon";
import type { P2 } from "./engine";

type Head = { x: number; y: number; a: number; b: number };
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const eyes = (h: Head, facing: number): [P2, P2, number] => { const u = h.a / 50, fx = h.x + 7 * u * facing; return [[fx - 13 * u, h.y], [fx + 13 * u, h.y], u]; };

/** the pilot's flying goggles: down (k = 1) two dark round lenses over the eyes in brass rims on a strap round the head; up (k = 0) on the
 *  helmet's brow above the brows; between, slid up the face (never across the eyes half-way for more than the slide) */
export const goggles = (p: Pen, h: Head, facing: number, k: number) => {
  const [L, R, u] = eyes(h, facing), dy = (1 - k) * -0.62 * h.b, sq = 1 - 0.35 * (1 - k);      // (up on the brow: higher and seen flatter)
  const g = p.g; g.save(); g.lineCap = "round";
  g.strokeStyle = "#3a2a1e"; g.lineWidth = 6 * u; g.beginPath(); g.moveTo(h.x - h.a * 0.98, h.y + dy + 2 * u); g.quadraticCurveTo(h.x, h.y + dy - 3 * u, h.x + h.a * 0.98, h.y + dy + 2 * u); g.stroke();      // (the strap round the head)
  for (const c of [L, R]) { p.ell(c[0], c[1] + dy, 10.5 * u, 9 * u * sq, "#8a7448", 2.2 * u); p.ell(c[0], c[1] + dy, 7.5 * u, 6.2 * u * sq, "#26323e", 1.2 * u); p.ell(c[0] - 2.5 * u, c[1] + dy - 2.2 * u * sq, 2.2 * u, 1.5 * u * sq, "#9fb4c8", 0); }
  g.strokeStyle = "#8a7448"; g.lineWidth = 3 * u; g.beginPath(); g.moveTo(L[0] + 10 * u, L[1] + dy); g.lineTo(R[0] - 10 * u, R[1] + dy); g.stroke(); g.restore(); };
/** the pilot's dark braid out from under the helmet at the nape, down behind the far shoulder (only when she is turned: facing -1 or 1) */
export const braid = (p: Pen, h: Head, facing0: number, col = "#3a2418") => { const facing = facing0 || -1;      // (facing us, it lies over her right shoulder: the same place as when she looks left, so it never jumps)
  const x0 = h.x - facing * h.a * 0.78, y0 = h.y + h.b * 0.78, u = h.a / 50;      // (from behind the head, low at the nape: not out of the cheek)
  for (let i = 0; i < 4; i++) { const y = y0 + i * 15 * u, x = x0 - facing * i * 2.5 * u; p.ell(x, y, 8.5 * u - i * 0.6 * u, 9 * u, col, 1.6 * u); }
  p.ell(x0 - facing * 11 * u, y0 + 62 * u, 4.5 * u, 3 * u, "#a0302a", 1.2 * u); p.ell(x0 - facing * 11 * u, y0 + 70 * u, 5 * u, 6 * u, col, 1.4 * u); };
/** lashes: two short strokes out and up from each eye's outer corner */
export const lashes = (p: Pen, h: Head, facing: number) => { const [L, R, u] = eyes(h, facing), g = p.g; g.save(); g.strokeStyle = INK; g.lineWidth = 2.2 * u; g.lineCap = "round";
  for (const [c, s] of [[L, -1], [R, 1]] as [P2, number][]) { const x = c[0] + s * 7.5 * u, y = c[1] - 4 * u; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * 4.5 * u, y - 3.5 * u); g.moveTo(x - s * 1.5 * u, y - 2 * u); g.lineTo(x + s * 2 * u, y - 7 * u); g.stroke(); } g.restore(); };
/** freckles: three soft dots on each cheek */
export const freckles = (p: Pen, h: Head, facing: number) => { const [L, R, u] = eyes(h, facing);
  for (const c of [L, R]) for (let i = 0; i < 3; i++) p.dot(c[0] + (i - 1) * 3.5 * u, c[1] + 9 * u + (i % 2) * 2 * u, 1.2 * u, "#c4875a"); };
/** grey stubble over the jaw under the mouth */
export const stubble = (p: Pen, h: Head, facing: number) => { const u = h.a / 50, fx = h.x + 7 * u * facing;
  for (let i = 0; i < 60; i++) { const a = rnd(i) * Math.PI, r = 0.62 + rnd(i + 99) * 0.3, x = fx + Math.cos(a) * h.a * 0.72 * r, y = h.y + h.b * (0.3 + Math.sin(a) * 0.62 * r); p.dot(x, y, 0.9 * u, "rgba(110,110,108,0.75)"); } };
/** the young soldier's big ears: the one on the back side when he is turned, both when he faces us */
export const ears = (p: Pen, h: Head, facing: number, skin: string) => { const u = h.a / 50;
  for (const s of facing ? [-facing] : [-1, 1]) { const x = h.x + s * h.a * (facing ? 0.9 : 1.02); p.ell(x, h.y + 4 * u, 13 * u, 19 * u, skin, 2.2 * u); p.arc(x + s * -2 * u, h.y + 4 * u, 6 * u, 10 * u, s > 0 ? 270 : -90, s > 0 ? 450 : 90, 1.6 * u); } };

/** the propeller at the nose c: its disc an ellipse of radius R (ex: its x-axis squash for the view, rot: the disc's tilt, degrees);
 *  spin 1: a soft translucent disc with a faint blur blade; under about 0.35 the two blades themselves, turning at angle ang */
export const propeller = (g: CanvasRenderingContext2D, c: P2, R: number, ex: number, rot: number, ang: number, spin: number) => {
  g.save(); g.translate(c[0], c[1]); g.rotate((rot * Math.PI) / 180);
  if (spin > 0.35) { const al = Math.min(1, (spin - 0.35) / 0.3); g.fillStyle = `rgba(200,205,215,${0.16 * al})`; g.beginPath(); g.ellipse(0, 0, R * ex, R, 0, 0, 2 * Math.PI); g.fill();
    g.strokeStyle = `rgba(40,36,32,${0.35 * al})`; g.lineWidth = Math.max(2, R * 0.05); g.beginPath(); g.ellipse(0, 0, R * ex, R, 0, 0, 2 * Math.PI); g.stroke(); }
  const blades = 1 - Math.min(1, Math.max(0, (spin - 0.25) / 0.2));
  if (blades > 0) { g.globalAlpha = blades; for (const s of [0, Math.PI]) { const a = ang + s, tx = Math.cos(a) * R * ex, ty = Math.sin(a) * R, n = Math.hypot(tx, ty) || 1, w = R * 0.09;
      g.fillStyle = "#4a3624"; g.strokeStyle = INK; g.lineWidth = Math.max(1.5, R * 0.025); g.beginPath(); g.moveTo(-ty / n * w * 0.4, tx / n * w * 0.4); g.quadraticCurveTo(tx * 0.5 - ty / n * w, ty * 0.5 + tx / n * w, tx, ty); g.quadraticCurveTo(tx * 0.5 + ty / n * w, ty * 0.5 - tx / n * w, ty / n * w * 0.4, -tx / n * w * 0.4); g.closePath(); g.fill(); g.stroke(); }
    g.globalAlpha = 1; }
  g.fillStyle = "#3a3c3e"; g.beginPath(); g.arc(0, 0, R * 0.09, 0, 2 * Math.PI); g.fill(); g.restore(); };
/** a small bomb, length L px, along angle ang (radians, its nose that way): a dark body, a round nose, four fins at the tail */
export const bomb = (p: Pen, c: P2, ang: number, L: number) => { const g = p.g; g.save(); g.translate(c[0], c[1]); g.rotate(ang);
  p.poly([[-L * 0.3, -L * 0.03], [-L * 0.56, -L * 0.2], [-L * 0.62, -L * 0.2], [-L * 0.5, -L * 0.03], [-L * 0.5, L * 0.03], [-L * 0.62, L * 0.2], [-L * 0.56, L * 0.2], [-L * 0.3, L * 0.03]], "#4a4e46", Math.max(1.2, L * 0.03));      // (big tail fins)
  p.ell(0, 0, L * 0.44, L * 0.1, "#3c4038", Math.max(1.5, L * 0.035)); p.ell(L * 0.36, 0, L * 0.09, L * 0.085, "#2a2c28", Math.max(1.2, L * 0.03)); p.line([[L * 0.05, -L * 0.1], [L * 0.05, L * 0.1]], "#c8b040", Math.max(2, L * 0.02), false);      // (a slim body, a darker nose, a yellow band)
  p.ell(L * 0.12, -L * 0.05, L * 0.12, L * 0.03, "rgba(200,210,200,0.35)", 0); g.restore(); };
/** a searchlight's beam from its base on the ground, sweeping (ang: radians from straight up, + to the right); soft-edged, brightest low */
export const searchlight = (g: CanvasRenderingContext2D, base: P2, ang: number, len: number, w0: number, w1: number, al: number) => {
  const tip: P2 = [base[0] + Math.sin(ang) * len, base[1] - Math.cos(ang) * len], nx = Math.cos(ang), ny = Math.sin(ang);
  const gr = g.createLinearGradient(base[0], base[1], tip[0], tip[1]); gr.addColorStop(0, `rgba(235,240,255,${0.5 * al})`); gr.addColorStop(0.6, `rgba(220,230,255,${0.18 * al})`); gr.addColorStop(1, "rgba(220,230,255,0)");
  g.save(); g.filter = "blur(6px)"; g.fillStyle = gr; g.beginPath(); g.moveTo(base[0] - nx * w0, base[1] - ny * w0); g.lineTo(tip[0] - nx * w1, tip[1] - ny * w1); g.lineTo(tip[0] + nx * w1, tip[1] + ny * w1); g.lineTo(base[0] + nx * w0, base[1] + ny * w0); g.closePath(); g.fill(); g.restore();
  g.save(); const gl = g.createRadialGradient(base[0], base[1], 0, base[0], base[1], w0 * 4); gl.addColorStop(0, `rgba(255,255,240,${0.9 * al})`); gl.addColorStop(1, "rgba(255,255,240,0)"); g.fillStyle = gl; g.fillRect(base[0] - w0 * 4, base[1] - w0 * 4, w0 * 8, w0 * 8); g.restore(); };
/** a fire at base (its foot), s its height in px: tongues flickering up from orange to yellow, a warm glow round it */
export const fire = (g: CanvasRenderingContext2D, base: P2, s: number, t: number, glow = 1) => {
  g.save(); const gl = g.createRadialGradient(base[0], base[1] - s * 0.3, 0, base[0], base[1] - s * 0.3, s * 2.4); gl.addColorStop(0, `rgba(255,150,60,${0.45 * glow})`); gl.addColorStop(1, "rgba(255,120,40,0)"); g.fillStyle = gl; g.fillRect(base[0] - s * 2.4, base[1] - s * 2.7, s * 4.8, s * 4.8);
  for (const [col, k] of [["#e0461c", 1.0], ["#ff9a2a", 0.72], ["#ffe27a", 0.42]] as [string, number][]) { g.fillStyle = col; g.beginPath(); g.moveTo(base[0] - s * 0.32 * k, base[1]);
    for (let i = 0; i <= 6; i++) { const u = i / 6, x = base[0] + (u - 0.5) * s * 0.64 * k, hgt = s * k * (0.55 + 0.45 * Math.abs(Math.sin(t * (9 + i * 2.3) + i * 1.7))) * (1 - Math.abs(u - 0.5) * 1.1); g.lineTo(x + Math.sin(t * 7 + i) * s * 0.04, base[1] - hgt); }
    g.lineTo(base[0] + s * 0.32 * k, base[1]); g.closePath(); g.fill(); }
  g.restore(); };
/** the windsock on its pole's top: a striped cone streaming downwind, its tail lifting and falling */
export const windsock = (p: Pen, top: P2, L: number, t: number, dir = 1) => { const sw = Math.sin(t * 2.6) * 0.18, n = 5; let prev: P2 = top;
  for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, a0 = (0.32 + sw * u0) * dir, a1 = (0.32 + sw * u1) * dir, r0 = L * 0.16 * (1 - u0 * 0.55), r1 = L * 0.16 * (1 - u1 * 0.55);
    const c0: P2 = prev, c1: P2 = [top[0] + dir * L * u1, top[1] + L * u1 * Math.sin(Math.abs(a1)) * 0.6 + L * 0.05 * Math.sin(t * 5 + i)];
    p.poly([[c0[0], c0[1] - r0], [c1[0], c1[1] - r1], [c1[0], c1[1] + r1], [c0[0], c0[1] + r0]], i % 2 ? "#f2f0ea" : "#e0602a", Math.max(1.5, L * 0.012)); prev = c1; void a0; } };
/** the navigator's map between her hands: a sheet with fields, a river and a red route to a cross */
export const mapSheet = (p: Pen, hL: P2, hR: P2, ext = 0) => { const g = p.g, cx = (hL[0] + hR[0]) / 2 - ext / 2, cy = (hL[1] + hR[1]) / 2 - 40, w = Math.max(150, Math.abs(hR[0] - hL[0]) + 40) + ext,      // (ext: the sheet reaches further left, past her left hand)
    h = 120, ang = Math.atan2(hR[1] - hL[1], hR[0] - hL[0]);
  g.save(); g.translate(cx, cy); g.rotate(ang); p.poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], "#ece2c4", 3);
  p.poly([[-w * 0.4, -h * 0.35], [-w * 0.1, -h * 0.4], [-w * 0.05, -h * 0.05], [-w * 0.42, 0]], "#b8cc9a", 0); p.poly([[w * 0.1, h * 0.05], [w * 0.42, -h * 0.1], [w * 0.4, h * 0.35], [w * 0.12, h * 0.38]], "#cdbb92", 0);
  g.strokeStyle = "#6a90b8"; g.lineWidth = 5; g.beginPath(); g.moveTo(-w / 2, h * 0.2); g.bezierCurveTo(-w * 0.1, h * 0.1, 0, h * 0.4, w / 2, h * 0.25); g.stroke();
  g.strokeStyle = "#c0302a"; g.lineWidth = 4; g.setLineDash([10, 7]); g.beginPath(); g.moveTo(-w * 0.38, h * 0.32); g.lineTo(w * 0.28, -h * 0.28); g.stroke(); g.setLineDash([]);
  g.lineWidth = 5; g.beginPath(); g.moveTo(w * 0.24, -h * 0.34); g.lineTo(w * 0.34, -h * 0.2); g.moveTo(w * 0.34, -h * 0.34); g.lineTo(w * 0.24, -h * 0.2); g.stroke(); g.restore(); };
/** a lantern hanging from the hand h, swinging by sw (radians): its frame, its warm flame and glow */
export const handLantern = (p: Pen, h: P2, sw: number) => { const g = p.g, L = 70, c: P2 = [h[0] + Math.sin(sw) * L, h[1] + Math.cos(sw) * L];
  const gl = g.createRadialGradient(c[0], c[1], 0, c[0], c[1], 260); gl.addColorStop(0, "rgba(255,190,100,0.55)"); gl.addColorStop(1, "rgba(255,170,80,0)"); g.save(); g.fillStyle = gl; g.fillRect(c[0] - 260, c[1] - 260, 520, 520); g.restore();
  p.line([h, [c[0], c[1] - 34]], "#2a2620", 4); p.poly([[c[0] - 22, c[1] - 34], [c[0] + 22, c[1] - 34], [c[0] + 26, c[1] + 30], [c[0] - 26, c[1] + 30]], "rgba(255,214,140,0.9)", 4);
  p.ell(c[0], c[1] + 2, 7, 13, "#fff2b0", 0); p.poly([[c[0] - 28, c[1] + 30], [c[0] + 28, c[1] + 30], [c[0] + 24, c[1] + 40], [c[0] - 24, c[1] + 40]], "#3a3630", 3); return c; };
/** the calendar on the hut wall (a quad of picture points), showing year y; a page of the year before lifting off as k goes 0..1 */
export const calendar = (g: CanvasRenderingContext2D, q: P2[], year: number, k: number) => {
  const [a, b, c, d] = q, mid = (u: number, v: number): P2 => [a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * v], w = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const page = (yr: number) => { g.fillStyle = "#f2ecdc"; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#b03a34"; const t0 = mid(0, 0), t1 = mid(1, 0.22); g.fillRect(t0[0], t0[1], t1[0] - t0[0], t1[1] - t0[1]);
    g.fillStyle = INK; g.font = `900 ${Math.round(w * 0.3)}px 'Arial Black', Arial`; g.textAlign = "center"; const m = mid(0.5, 0.66); g.fillText(String(yr), m[0], m[1]); };
  page(year); if (k > 0 && k < 1) { g.save(); const pv = mid(0.5, 0); g.translate(pv[0], pv[1]); g.rotate(-0.9 * k); g.translate(0, -k * w * 0.8); g.globalAlpha = 1 - k; g.translate(-pv[0], -pv[1]); page(year - 1); g.restore(); } };
/** the board of thirty small red stars (a quad of picture points): six rows of five */
export const starBoard = (g: CanvasRenderingContext2D, q: P2[], shown = 30) => { const [a, b, c, d] = q, at = (u: number, v: number): P2 => [a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * v];
  g.fillStyle = "#4a3626"; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fill(); g.stroke(); void c;
  const r = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.055;
  for (let i = 0; i < Math.min(30, shown); i++) { const m = at(0.12 + (i % 5) * 0.19, 0.12 + Math.floor(i / 5) * 0.152); g.fillStyle = "#d03a30"; g.beginPath();
    for (let j = 0; j < 10; j++) { const ang = -Math.PI / 2 + (j * Math.PI) / 5, rr = j % 2 ? r * 0.42 : r; g.lineTo(m[0] + Math.cos(ang) * rr, m[1] + Math.sin(ang) * rr); } g.closePath(); g.fill(); } };
/** a leather flying helmet lying on the shelf at c (its foot), s its width: a dome, the ear flaps, goggles on top */
export const helmetObj = (p: Pen, c: P2, s: number, col = "#5a3c26") => { p.ell(c[0], c[1] - s * 0.28, s * 0.5, s * 0.34, col, Math.max(2, s * 0.04), 180, 360);
  p.poly([[c[0] - s * 0.5, c[1] - s * 0.28], [c[0] + s * 0.5, c[1] - s * 0.28], [c[0] + s * 0.46, c[1]], [c[0] - s * 0.46, c[1]]], col, Math.max(2, s * 0.04));
  p.ell(c[0] - s * 0.18, c[1] - s * 0.5, s * 0.13, s * 0.09, "#26323e", Math.max(1.5, s * 0.03)); p.ell(c[0] + s * 0.18, c[1] - s * 0.5, s * 0.13, s * 0.09, "#26323e", Math.max(1.5, s * 0.03)); };
/** the front cockpit's bare inside, seen from above (its opening an ellipse of picture points): a plain board with two gauges, an empty
 *  bracket where a radio would sit and a cut wire swinging under it, a stopwatch ticking, a torch rolling a little on the bare seat */
export const cockpitInside = (p: Pen, c: P2, rx: number, ry: number, t: number) => { const g = p.g; g.save(); g.beginPath(); g.ellipse(c[0], c[1], rx, ry, 0, 0, 2 * Math.PI); g.clip();
  g.fillStyle = "#1e1a16"; g.fillRect(c[0] - rx, c[1] - ry, rx * 2, ry * 2);
  p.poly([[c[0] - rx * 0.9, c[1] - ry * 0.95], [c[0] + rx * 0.9, c[1] - ry * 0.95], [c[0] + rx * 0.85, c[1] - ry * 0.35], [c[0] - rx * 0.85, c[1] - ry * 0.35]], "#6a4e34", 3);      // (the plain wooden board)
  for (const dx of [-0.5, 0.0]) { p.ell(c[0] + dx * rx, c[1] - ry * 0.64, rx * 0.13, rx * 0.13, "#e8e2d0", 3); p.line([[c[0] + dx * rx, c[1] - ry * 0.64], [c[0] + dx * rx + rx * 0.08, c[1] - ry * 0.7]], INK, 3); }
  const bx = c[0] + rx * 0.5, by = c[1] - ry * 0.62; p.line([[bx - rx * 0.16, by - ry * 0.12], [bx - rx * 0.16, by + ry * 0.12], [bx + rx * 0.16, by + ry * 0.12], [bx + rx * 0.16, by - ry * 0.12]], "#8a8c8e", 5);      // (the empty bracket)
  g.save(); g.setLineDash([10, 8]); g.strokeStyle = "rgba(240,236,220,0.85)"; g.lineWidth = 3; g.strokeRect(bx - rx * 0.15, by - ry * 0.42, rx * 0.3, ry * 0.32); g.restore();      // (a dashed outline where the radio would sit: none)
  const sw = Math.sin(t * 3.4) * 0.9; g.strokeStyle = "#c0302a"; g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); g.moveTo(bx, by + ry * 0.12); g.quadraticCurveTo(bx + Math.sin(sw) * rx * 0.08, by + ry * 0.3, bx + Math.sin(sw) * rx * 0.16, by + ry * 0.42); g.stroke();      // (the cut wire swinging)
  const sx = c[0] - rx * 0.3, sy = c[1] + ry * 0.25; p.ell(sx, sy, rx * 0.15, rx * 0.15, "#d8d2be", 3); p.dot(sx, sy - rx * 0.17, rx * 0.03, "#8a8c8e");
  const ha = -Math.PI / 2 + Math.floor(t * 4) * (Math.PI / 15); p.line([[sx, sy], [sx + Math.cos(ha) * rx * 0.12, sy + Math.sin(ha) * rx * 0.12]], "#c0302a", 3);      // (the stopwatch's hand ticking)
  const tx = c[0] + rx * 0.3, ty = c[1] + ry * 0.45; g.translate(tx, ty); g.rotate(0.3);      // (the torch lies still on the bare seat) p.poly([[-rx * 0.18, -ry * 0.05], [rx * 0.12, -ry * 0.05], [rx * 0.12, ry * 0.05], [-rx * 0.18, ry * 0.05]], "#4a5a3a", 2.5); p.ell(rx * 0.15, 0, rx * 0.04, ry * 0.08, "#f6e6a0", 2.5);
  g.restore(); };
/** a tiny biplane silhouette (seen through the hut window, far off), L its length in px, nose toward dir (1 right, -1 left), climbing by ang */
export const tinyPlane = (g: CanvasRenderingContext2D, c: P2, L: number, dir: number, ang: number, col = "#0a0e18") => { g.save(); g.translate(c[0], c[1]); g.rotate(-dir * ang); g.scale(dir, 1); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = Math.max(1.2, L * 0.03);
  g.beginPath(); g.moveTo(L * 0.5, 0); g.lineTo(L * 0.42, -L * 0.07); g.lineTo(-L * 0.4, -L * 0.04); g.lineTo(-L * 0.5, -L * 0.16); g.lineTo(-L * 0.52, 0.02 * L); g.lineTo(L * 0.42, L * 0.06); g.closePath(); g.fill();
  g.fillRect(L * 0.05, -L * 0.2, L * 0.2, L * 0.035); g.fillRect(L * 0.02, L * 0.05, L * 0.2, L * 0.035); g.beginPath(); g.moveTo(L * 0.12, -L * 0.18); g.lineTo(L * 0.1, L * 0.06); g.moveTo(L * 0.22, -L * 0.18); g.lineTo(L * 0.2, L * 0.06); g.stroke(); g.restore(); };
/** soft smoke: a few blurred dark blobs rising and spreading from c (k 0..1 its age), never hard-edged discs */
export const smoke = (g: CanvasRenderingContext2D, c: P2, s: number, k: number, al = 0.55, col = "40,36,38") => { if (k <= 0) return; g.save(); g.filter = `blur(${Math.max(4, s * 0.25)}px)`;
  for (let i = 0; i < 5; i++) { const a = rnd(i + 7) * 2 - 1, r = s * (0.5 + 0.35 * rnd(i + 3)) * (0.6 + 0.6 * Math.min(1, k)), x = c[0] + a * s * 0.6 * Math.min(1, k + 0.3), y = c[1] - s * (0.2 + 0.5 * i / 5) * (0.5 + k);
    g.fillStyle = `rgba(${col},${al * (1 - 0.6 * Math.min(1, k)) * (1 - i * 0.12)})`; g.beginPath(); g.arc(x, y, r, 0, 2 * Math.PI); g.fill(); } g.restore(); };
