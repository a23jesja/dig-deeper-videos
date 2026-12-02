// The 1904 Olympic marathon (Emu look): the film's own props, drawn in code in the Emu toon's manner (flat colour, a thick ink outline).
// Sizes in px at the call. Text only where the shot list has it (banners, the bottle's label, the newspapers); numerals allowed in picture.
import { Pen } from "../emu/toon";
export type P2 = [number, number];
const INK = "#1b1420";
const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const txt = (g: CanvasRenderingContext2D, s: string, c: P2, size: number, col = INK, font = "Georgia", rot = 0) => { g.save(); g.translate(c[0], c[1]); g.rotate(rot); g.fillStyle = col; g.font = `900 ${Math.round(size)}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 0, 0); g.restore(); };

/** a gold medal on its ribbon, the ribbon's top at c (held there), the disc hanging s below */
export const medal = (p: Pen, c: P2, s: number, swing = 0) => { const g = p.g, d: P2 = [c[0] + Math.sin(swing) * s * 0.9, c[1] + Math.cos(swing) * s * 0.9];
  p.poly([[c[0] - s * 0.18, c[1]], [c[0] + s * 0.18, c[1]], [d[0] + s * 0.12, d[1] - s * 0.2], [d[0] - s * 0.12, d[1] - s * 0.2]], "#b8282a", Math.max(2, s * 0.05));
  g.save(); p.ell(d[0], d[1], s * 0.32, s * 0.32, "#e2b840", Math.max(2.5, s * 0.07)); p.ell(d[0], d[1], s * 0.2, s * 0.2, null, Math.max(1.5, s * 0.04)); g.restore(); };
/** a tin cup (side view), its rim at the top, filled 0..1 with egg white */
export const cup = (p: Pen, c: P2, s: number, fill = 0) => { p.poly([[c[0] - s * 0.4, c[1] - s * 0.5], [c[0] + s * 0.4, c[1] - s * 0.5], [c[0] + s * 0.32, c[1] + s * 0.5], [c[0] - s * 0.32, c[1] + s * 0.5]], "#b8bcc0", Math.max(2, s * 0.08));
  p.ell(c[0] + s * 0.5, c[1], s * 0.16, s * 0.26, null, Math.max(2, s * 0.07));
  p.ell(c[0], c[1] - s * 0.5, s * 0.38, s * 0.08, fill > 0 ? "#f4f0dc" : "#3a3a42", Math.max(1.5, s * 0.04)); };      // (the rim always drawn: full, cream; empty, its dark inside)
/** an egg (whole, or cracked in two halves opening by k) */
export const egg = (p: Pen, c: P2, s: number, k = 0, rot = 0) => { const g = p.g; g.save(); g.translate(c[0], c[1]); g.rotate(rot);
  if (k <= 0) p.ell(0, 0, s * 0.38, s * 0.5, "#f2e6cc", Math.max(2, s * 0.08));
  else for (const sd of [-1, 1]) { g.save(); g.translate(sd * k * s * 0.35, 0); g.rotate(sd * k * 0.6); p.poly(Array.from({ length: 9 }, (_, i) => { const a = Math.PI / 2 + sd * (Math.PI * i / 8); return [Math.cos(a) * s * 0.38, Math.sin(a) * s * 0.5 * (sd < 0 ? 1 : 1)] as P2; }).concat([[0, -s * 0.1], [sd * s * 0.06, s * 0.05]]), "#f2e6cc", Math.max(2, s * 0.08)); g.restore(); }
  g.restore(); };
/** a small brown bottle, label STRYCHNINE, tipped by ang */
export const bottle = (p: Pen, c: P2, s: number, ang = 0, label = true) => { const g = p.g; g.save(); g.translate(c[0], c[1]); g.rotate(ang);
  p.poly([[-s * 0.3, -s * 0.2], [-s * 0.3, s * 0.5], [s * 0.3, s * 0.5], [s * 0.3, -s * 0.2], [s * 0.1, -s * 0.35], [s * 0.1, -s * 0.55], [-s * 0.1, -s * 0.55], [-s * 0.1, -s * 0.35]], "#6a3a1a", Math.max(2, s * 0.05));
  if (label) { p.poly([[-s * 0.27, -s * 0.06], [s * 0.27, -s * 0.06], [s * 0.27, s * 0.36], [-s * 0.27, s * 0.36]], "#f0e6c8", Math.max(1.5, s * 0.025)); txt(g, "STRYCH-", [0, s * 0.07], s * 0.1, "#6a1a1a", "Arial"); txt(g, "NINE", [0, s * 0.22], s * 0.12, "#6a1a1a", "Arial"); }      // (the label across the bottle, two lines, upright with it)
  g.restore(); };
/** a spoon (bowl at c, handle along ang) */
export const spoon = (p: Pen, c: P2, s: number, ang = 0, drop = 0) => { const g = p.g; g.save(); g.translate(c[0], c[1]); g.rotate(ang); p.line([[s * 0.15, 0], [s * 0.95, 0]], "#9aa0a6", Math.max(3, s * 0.06)); p.ell(0, 0, s * 0.18, s * 0.1, "#b8bcc0", Math.max(2, s * 0.04)); if (drop > 0) p.ell(0, -s * 0.02, s * 0.05 * drop, s * 0.04 * drop, "#d8d0b8", 1); g.restore(); };
/** a green apple (bitten: a bite out of its right side) */
export const apple = (p: Pen, c: P2, s: number, bitten = false) => { const g = p.g; p.ell(c[0], c[1], s * 0.5, s * 0.46, "#8ab838", Math.max(2, s * 0.08)); p.line([[c[0], c[1] - s * 0.42], [c[0] + s * 0.06, c[1] - s * 0.62]], "#5a3a1a", Math.max(2, s * 0.06), false);
  p.ell(c[0] + s * 0.16, c[1] - s * 0.58, s * 0.14, s * 0.06, "#5e8a2a", Math.max(1.5, s * 0.03), 0, 360, -0.4);
  if (bitten) { g.save(); g.beginPath(); g.arc(c[0] + s * 0.5, c[1] - s * 0.02, s * 0.24, 0, 7); g.fillStyle = "#f4ecc8"; g.fill(); g.lineWidth = Math.max(2, s * 0.06); g.strokeStyle = INK; g.stroke(); g.restore(); } };
/** a newspaper held open between two hands (picture px), its headline */
export const newspaper = (p: Pen, hL: P2, hR: P2, head: string, sub: string, flip = 0) => { const g = p.g, cx = (hL[0] + hR[0]) / 2, cy = (hL[1] + hR[1]) / 2 + 95, w = Math.max(340, Math.abs(hR[0] - hL[0]) + 120) * (1 - 0.85 * Math.sin(Math.PI * Math.min(1, flip))), h = 300;
  p.poly([[cx - w / 2, cy - h * 0.6], [cx + w / 2, cy - h * 0.6], [cx + w / 2, cy + h * 0.4], [cx - w / 2, cy + h * 0.4]], "#f0ead8", 7);
  if (w > 120) { g.save(); g.beginPath(); g.rect(cx - w / 2, cy - h * 0.6, w, h); g.clip(); txt(g, head, [cx, cy - h * 0.42], 46); txt(g, sub, [cx, cy - h * 0.25], 27);
    g.strokeStyle = "#8a8070"; g.lineWidth = 4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(cx - w * 0.4, cy - h * 0.04 + i * 26); g.lineTo(cx + w * (0.4 - 0.1 * rnd(i)), cy - h * 0.04 + i * 26); g.stroke(); } g.restore(); } };
/** a cloth banner between two poles (picture px), its words */
export const banner = (p: Pen, a: P2, b: P2, poleH: number, words: string, t: number, col = "#f0e6c8") => { const g = p.g, top = Math.min(a[1], b[1]) - poleH, hgt = poleH * 0.22;
  p.line([a, [a[0], top - hgt * 0.2]], "#6a4a2a", Math.max(4, poleH * 0.025)); p.line([b, [b[0], top - hgt * 0.2]], "#6a4a2a", Math.max(4, poleH * 0.025));
  const pts: P2[] = []; for (let i = 0; i <= 10; i++) pts.push([lerp(a[0], b[0], i / 10), top + Math.sin(t * 3 + i) * hgt * 0.04]); for (let i = 10; i >= 0; i--) pts.push([lerp(a[0], b[0], i / 10), top + hgt + Math.sin(t * 3 + i + 1) * hgt * 0.04]);
  p.poly(pts, col, Math.max(3, hgt * 0.05)); g.save(); g.font = `900 ${Math.round(hgt * 0.5)}px Arial`; const fw = g.measureText(words).width; g.restore(); txt(g, words, [(a[0] + b[0]) / 2, top + hgt / 2], hgt * 0.5 * Math.min(1, (Math.abs(b[0] - a[0]) * 0.86) / fw), "#2a2a6a", "Arial"); };      // (the words fitted between the poles)
/** the finish tape between two posts (picture px): taut, or broken (k 0..1: the ends falling away) */
export const tape = (p: Pen, a: P2, b: P2, broke: number, mid: P2 | null = null, posts = true) => { const g = p.g; g.save(); g.lineCap = "round"; g.lineWidth = 7; g.strokeStyle = "#f6f6f0";
  if (broke <= 0) { g.beginPath(); g.moveTo(a[0], a[1]); if (mid) g.quadraticCurveTo(mid[0], mid[1], b[0], b[1]); else g.lineTo(b[0], b[1]); g.stroke(); }
  else { const m: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; for (const e of [a, b]) { g.beginPath(); g.moveTo(e[0], e[1]); g.quadraticCurveTo((e[0] + m[0]) / 2, e[1] + 30 * broke, lerp(e[0], m[0], 0.8 - 0.2 * broke), m[1] + 90 * broke); g.stroke(); } }
  g.restore(); if (posts) { p.line([[a[0], a[1] - 4], [a[0], a[1] + 220]], "#e8e0cc", 9); p.line([[b[0], b[1] - 4], [b[0], b[1] + 220]], "#e8e0cc", 9); } };
/** a finish post from its top (the tape's height) down to its foot on the ground */
export const post = (p: Pen, top: P2, foot: P2) => p.line([[top[0], top[1] - 6], foot], "#e8e0cc", 9);
/** a wooden mile post at its foot c, height h, with squiggles (no figures) */
export const milepost = (p: Pen, c: P2, h: number) => { p.poly([[c[0] - h * 0.06, c[1]], [c[0] + h * 0.06, c[1]], [c[0] + h * 0.06, c[1] - h], [c[0] - h * 0.06, c[1] - h]], "#9a7a52", Math.max(2, h * 0.025));
  p.poly([[c[0] - h * 0.22, c[1] - h * 0.98], [c[0] + h * 0.22, c[1] - h * 0.98], [c[0] + h * 0.22, c[1] - h * 0.74], [c[0] - h * 0.22, c[1] - h * 0.74]], "#f0e6c8", Math.max(2, h * 0.025));
  const g = p.g; g.save(); g.strokeStyle = INK; g.lineWidth = Math.max(2, h * 0.02); g.beginPath(); for (let i = 0; i < 6; i++) { const x = c[0] - h * 0.15 + i * h * 0.06; g.moveTo(x, c[1] - h * 0.9); g.quadraticCurveTo(x + h * 0.03, c[1] - h * 0.84, x, c[1] - h * 0.8); } g.stroke(); g.restore(); };
/** a starting pistol held at c, pointing up (tipped by ang) */
export const pistol = (p: Pen, c: P2, s: number, ang = -1.3) => { const g = p.g; g.save(); g.translate(c[0], c[1]); g.rotate(ang); p.poly([[0, -s * 0.12], [s * 0.9, -s * 0.12], [s * 0.9, s * 0.08], [s * 0.2, s * 0.08], [s * 0.1, s * 0.5], [-s * 0.15, s * 0.5], [-s * 0.05, s * 0.05]], "#2a2a30", Math.max(2, s * 0.06)); g.restore(); };
/** a straw boater on a head (front view: the head's centre and half-width), tipped */
export const boater = (p: Pen, h: { x: number; y: number; a: number; b: number }, tip = 0) => { const g = p.g; g.save(); g.translate(h.x, h.y - h.b * 0.82); g.rotate(tip);
  p.ell(0, 0, h.a * 1.35, h.a * 0.24, "#e8d08a", Math.max(3, h.a * 0.07)); p.poly([[-h.a * 0.78, 0], [-h.a * 0.72, -h.a * 0.42], [h.a * 0.72, -h.a * 0.42], [h.a * 0.78, 0]], "#e8d08a", Math.max(3, h.a * 0.07)); p.line([[-h.a * 0.76, -h.a * 0.1], [h.a * 0.76, -h.a * 0.1]], "#8a2a2a", h.a * 0.12, false); g.restore(); };
/** freckles on a face (front view) */
export const freckles = (p: Pen, h: { x: number; y: number; a: number; b: number }, f: number) => { const u = h.a / 50; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.dot(h.x + 7 * u * f + s * (14 + 4 * i) * u, h.y + 10 * u + (i % 2) * 4 * u, 1.8 * u, "#b8784a"); };
/** dust thrown up (a soft cloud) */
export const dust = (g: CanvasRenderingContext2D, c: P2, r: number, k: number, al = 0.55) => { if (k <= 0) return; g.save(); g.filter = `blur(${Math.max(3, r * 0.2)}px)`;
  for (let i = 0; i < 5; i++) { const a = i * 1.9, rr = r * (0.45 + 0.55 * Math.min(1, k)) * (0.7 + 0.3 * rnd(i + 5)); g.fillStyle = `rgba(214,196,156,${al * (1 - 0.6 * Math.min(1, k))})`; g.beginPath(); g.arc(c[0] + Math.cos(a) * r * 0.6 * k, c[1] + Math.sin(a) * r * 0.25 * k - r * 0.3 * k, rr, 0, 7); g.fill(); } g.restore(); };
/** smoke puff (the pistol's, the car's cough) */
export const puff = (g: CanvasRenderingContext2D, c: P2, r: number, k: number, col = "200,200,200") => { if (k <= 0 || k >= 1) return; g.save(); g.filter = `blur(${Math.max(3, r * 0.15)}px)`;
  for (let i = 0; i < 4; i++) { const rr = r * (0.4 + 0.6 * k) * (0.7 + 0.3 * rnd(i)); g.fillStyle = `rgba(${col},${0.85 * (1 - k)})`; g.beginPath(); g.arc(c[0] + Math.cos(i * 1.7) * r * 0.5 * k, c[1] - r * 0.8 * k + Math.sin(i * 1.7) * r * 0.3 * k, rr, 0, 7); g.fill(); } g.restore(); };
/** the near roadside passing by in a tracking shot: fence posts and grass tufts at the given depth's px per metre, moving left by x0 metres */
export const roadside = (p: Pen, groundY: number, pxm: number, x0: number, back: boolean) => { const g = p.g;
  if (back) { const fy = groundY - 0.75 * pxm; for (let i = -2; i < 14; i++) { const x = ((i * 3 - x0) % 42 + 42) % 42 * pxm * 0.45 - 200; p.poly([[x, fy], [x + 0.08 * pxm * 0.45, fy], [x + 0.08 * pxm * 0.45, fy - 1.2 * pxm * 0.45], [x, fy - 1.2 * pxm * 0.45]], "#8a6a44", 3); }
    g.fillStyle = "#8a6a44"; g.fillRect(-10, fy - 0.95 * pxm * 0.45, 1100, 5); g.fillRect(-10, fy - 0.55 * pxm * 0.45, 1100, 5); }      // (the fence behind the road, smaller with distance)
  else for (let i = 0; i < 16; i++) { const x = ((i * 1.7 + rnd(i) - x0) % 27.2 + 27.2) % 27.2 * pxm - 150, y = groundY + 0.25 * pxm + rnd(i + 3) * 0.3 * pxm; g.fillStyle = "#a89a5a"; g.beginPath(); g.moveTo(x - 12, y); g.lineTo(x - 4, y - 26); g.lineTo(x + 2, y - 8); g.lineTo(x + 8, y - 30); g.lineTo(x + 14, y); g.closePath(); g.fill(); } };      // (grass tufts at the road's near edge)
