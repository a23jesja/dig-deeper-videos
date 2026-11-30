// Short 2, Blackbeard at Charleston: the voice's words on the timeline, and the props in toon style (drawn in a holder's 600 x 1000 design space
// at the hand, or straight in the picture), each outlined like the figures.
import { Pen, INK, GOLD } from "../emu/toon";
import type { P2, Word } from "./engine";
import TL from "../../../voice/blackbeard-charleston/timeline.json";
import N1 from "../../../voice/blackbeard-charleston/n1/pick.json";
import N2B from "../../../voice/blackbeard-charleston/n2b/pick.json";      // (line 2 re-recorded 30 Nov: take 2, where Whisper hears "ships")
import N3 from "../../../voice/blackbeard-charleston/n3/pick.json";
import W4 from "../../../voice/blackbeard-charleston/w4/pick.json";
import N5 from "../../../voice/blackbeard-charleston/n5/pick.json";
import N6 from "../../../voice/blackbeard-charleston/n6/pick.json";
import N7 from "../../../voice/blackbeard-charleston/n7/pick.json";
import D8 from "../../../voice/blackbeard-charleston/d8/pick.json";
import N9 from "../../../voice/blackbeard-charleston/n9/pick.json";
import N10 from "../../../voice/blackbeard-charleston/n10/pick.json";
import N11 from "../../../voice/blackbeard-charleston/n11/pick.json";
import N12 from "../../../voice/blackbeard-charleston/n12/pick.json";
import W13 from "../../../voice/blackbeard-charleston/w13/pick.json";
import N14 from "../../../voice/blackbeard-charleston/n14/pick.json";

// ---- the voice: each line's words on the timeline; "1718" (whisper's digits) shown as spoken, a year ----
const PICKS: Record<string, { words: Word[] }> = { n1: N1, n2b: N2B, n3: N3, w4: W4, n5: N5, n6: N6, n7: N7, d8: D8, n9: N9, n10: N10, n11: N11, n12: N12, w13: W13, n14: N14 } as never;
export const VOICE = (TL as { voices: { id: string; start: number }[] }).voices.map((v) => ({ id: v.id, at: v.start, words: PICKS[v.id].words }));
export const WORDS: Word[] = VOICE.flatMap((v) => v.words.map((w, i, ws) => ({ w: w.w, a: w.a + v.at, b: Math.min(w.b + v.at + 0.25, (ws[i + 1]?.a ?? w.b + 0.4) + v.at) })));
/** a speaker's mouth (0-1) at film time T: open while one of their words is spoken */
export const talkOf = (ids: string[], T: number) => { for (const v of VOICE) if (ids.includes(v.id)) for (const w of v.words) { const a = w.a + v.at, b = w.b + v.at; if (T >= a && T < b) return 0.35 + 0.65 * Math.abs(Math.sin((T - a) * 16)); } return 0; };

// ---- props ----
const GLASS = "#3f7a5a", LEAF = "#4caf50", WOOD = "#8a5a32", WOOD_D = "#5a3a20", IRON = "#4a4a52", PAPER = "#f1e4c4";
const rot = (p: Pen, h: P2, a: number, s: number, draw: () => void) => { const g = p.g; g.save(); g.translate(h[0], h[1]); g.rotate((a * Math.PI) / 180); g.scale(s, s); draw(); g.restore(); };
/** a green leaf (the medicine's mark: no red cross, the reviewer 29 Nov) centred at (x, y), r its half length */
export const leafMark = (p: Pen, x: number, y: number, r: number) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(-0.6);
  g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, -r * 0.9, r, 0); g.quadraticCurveTo(0, r * 0.9, -r, 0); g.closePath(); g.fillStyle = LEAF; g.fill(); g.lineWidth = Math.max(3, r * 0.16); g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(-r * 0.8, 0); g.lineTo(r * 0.8, 0); g.lineWidth = Math.max(2, r * 0.1); g.stroke(); g.restore(); };
/** a medicine bottle (green glass, a cork, a cream label with the green leaf) from its base at h, along angle a; open: the cork out */
export const medBottle = (p: Pen, h: P2, a = 0, s = 1, open = false) => rot(p, h, a, s, () => {
  p.poly([[-26, 8], [26, 8], [28, -64], [12, -84], [12, -106], [-12, -106], [-12, -84], [-28, -64]], GLASS, 6);
  if (!open) p.poly([[-10, -106], [10, -106], [8, -128], [-8, -128]], "#c9a06a", 5);
  p.poly([[-20, -54], [20, -54], [20, -12], [-20, -12]], "#f4ecd6", 4); leafMark(p, 0, -33, 13); p.stroke([[-16, 0], [-16, -50]], 5, "#8fc4a4"); });
/** a whiff from a point upward (an opened bottle's smell): three wavy green strands, u its life 0-1 */
export const whiff = (g: CanvasRenderingContext2D, x: number, y: number, u: number, s = 1, toward = 0) => { g.save(); g.globalAlpha = Math.sin(Math.PI * Math.min(1, u)) * 0.9; g.strokeStyle = "#8fd18a"; g.lineWidth = 7 * s; g.lineCap = "round";
  for (let k = -1; k <= 1; k++) { g.beginPath(); for (let i = 0; i <= 12; i++) { const v = i / 12, yy = y - v * 150 * s * Math.min(1, u * 1.6), xx = x + k * 18 * s + toward * v * v * 80 * s + Math.sin(v * 9 + u * 8 + k) * 12 * s; i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); } g.restore(); };
/** a ship's cannon on its carriage seen from the side and behind, its muzzle toward +x; run 0 (in) .. 1 (out); drawn at its carriage's foot c, s px per unit */
export const cannon = (g: CanvasRenderingContext2D, c: P2, s: number, run: number, flip = 1) => { g.save(); g.translate(c[0] + flip * run * 60 * s, c[1]); g.scale(s * flip, s); const p = new Pen(g);
  p.poly([[-120, 0], [110, 0], [110, -70], [-60, -70], [-120, -40]], WOOD, 7); for (const x of [-80, 70]) { p.ell(x, 0, 34, 34, WOOD_D, 7); p.dot(x, 0, 9, IRON); }
  p.poly([[-150, -140], [190, -112], [190, -76], [-150, -66]], IRON, 7); p.ell(-150, -103, 22, 38, IRON, 7); p.ell(190, -94, 10, 20, "#16161a", 5); p.stroke([[-130, -128], [160, -106]], 6, "#7a7a86"); g.restore(); };
/** a chart of the harbour (top-down): water, the two shores closing round the mouth, CHARLES TOWN, MAY 1718, four ship tokens (their places given) */
export const chart = (g: CanvasRenderingContext2D, cx: number, cy: number, w: number, tokens: P2[], hand?: P2) => { const h = w * 1.25; g.save(); g.translate(cx, cy);
  g.fillStyle = "#efe0b8"; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.fill(); g.stroke();
  g.fillStyle = "#9cc6d8"; g.beginPath(); g.rect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28); g.fill();
  g.fillStyle = "#d9c48a"; g.lineWidth = 6; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * (w / 2 - 14), -h / 2 + 14); g.lineTo(sd * w * 0.06, -h / 2 + 14); g.quadraticCurveTo(sd * w * 0.28, -h * 0.1, sd * w * 0.1, h * 0.06); g.lineTo(sd * w * 0.36, h * 0.12); g.lineTo(sd * (w / 2 - 14), h * 0.1); g.closePath(); g.fill(); g.stroke(); }
  for (let i = 0; i < 9; i++) { g.fillStyle = "#f6f2e6"; g.fillRect(-w * 0.04 - 40 + (i % 3) * 30, -h * 0.4 + Math.floor(i / 3) * 26, 22, 18); g.strokeRect(-w * 0.04 - 40 + (i % 3) * 30, -h * 0.4 + Math.floor(i / 3) * 26, 22, 18); }
  g.fillStyle = "#3a2414"; g.textAlign = "center"; g.font = `900 ${Math.round(w * 0.075)}px Georgia, serif`; g.fillText("CHARLES TOWN", 0, -h * 0.43 + w * 0.32);
  g.font = `900 ${Math.round(w * 0.07)}px Georgia, serif`; g.fillText("MAY 1718", w * 0.27, -h * 0.44);
  g.strokeStyle = "rgba(40,60,90,0.5)"; g.lineWidth = 4; g.setLineDash([12, 10]); g.beginPath(); g.moveTo(-w * 0.42, h * 0.2); g.lineTo(w * 0.42, h * 0.2); g.stroke(); g.setLineDash([]);
  for (const [tx, ty] of tokens) { g.save(); g.translate(tx * w, ty * h); g.fillStyle = "#1d1a20"; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(-34, 0); g.lineTo(34, 0); g.lineTo(24, 18); g.lineTo(-24, 18); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -46); g.stroke(); g.fillStyle = "#1d1a20"; g.beginPath(); g.moveTo(0, -46); g.lineTo(26, -38); g.lineTo(0, -28); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  if (hand) sleeveHand(g, [hand[0] * w, hand[1] * h], 1200);
  g.restore(); };
/** Blackbeard's hand from below the picture: his dark coat sleeve with a turned-back cuff, and the toon's round hand (an ink ring, skin) at h */
export const sleeveHand = (g: CanvasRenderingContext2D, h0: P2, len: number, ang = -28) => { const p = new Pen(g), h: P2 = [0, 0]; g.save(); g.translate(h0[0], h0[1]); g.rotate((ang * Math.PI) / 180);      // (the forearm comes in from the lower right, at an angle: an arm, not a post)
  p.poly([[h[0] - 95, h[1] + len], [h[0] - 70, h[1] + 70], [h[0] + 70, h[1] + 70], [h[0] + 105, h[1] + len]], "#34303a", 9);
  p.poly([[h[0] - 78, h[1] + 120], [h[0] - 70, h[1] + 52], [h[0] + 72, h[1] + 52], [h[0] + 82, h[1] + 120]], "#4a4452", 8); p.ell(h[0], h[1], 58, 52, "#ffdcbc", 9); g.restore(); };
/** a little slate board nailed to the mast (c: its centre), with n day marks chalked, the last one drawn up to u */
export const slate = (g: CanvasRenderingContext2D, c: P2, w: number, n: number, u: number) => { const h = w * 0.62; g.save(); g.translate(c[0], c[1]); g.fillStyle = "#2a2e2c"; g.strokeStyle = "#7a5a32"; g.lineWidth = w * 0.06; g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.fill(); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(-w / 2 - w * 0.03, -h / 2 - w * 0.03, w * 1.06, h + w * 0.06);
  g.strokeStyle = "#f2f2ea"; g.lineWidth = w * 0.035; g.lineCap = "round"; const sp = w * 0.11;
  for (let i = 0; i < n; i++) { const d = i === n - 1 ? u : 1; if (d <= 0) continue; if (i === 4) { g.beginPath(); g.moveTo(-w * 0.42, h * 0.22); g.lineTo(-w * 0.42 + 4.6 * sp * d, -h * 0.22); g.stroke(); continue; }
    const x = -w * 0.38 + (i > 4 ? i : i) * sp; g.beginPath(); g.moveTo(x, -h * 0.3); g.lineTo(x, -h * 0.3 + h * 0.6 * d); g.stroke(); } g.restore(); };
/** a white flag on a line up a mast: its top-left at q, s its size, waving by t */
export const whiteFlag = (g: CanvasRenderingContext2D, q: P2, s: number, t: number) => { g.save(); g.translate(q[0], q[1]); g.fillStyle = "#fbfaf4"; g.strokeStyle = INK; g.lineWidth = Math.max(3, s * 0.08); g.beginPath(); g.moveTo(0, 0);
  for (let i = 0; i <= 8; i++) g.lineTo(i * s * 0.18, Math.sin(t * 10 + i * 0.8) * s * 0.06); for (let i = 8; i >= 0; i--) g.lineTo(i * s * 0.18, s * 0.9 + Math.sin(t * 10 + i * 0.8) * s * 0.06); g.closePath(); g.fill(); g.stroke(); g.restore(); };
/** a grappling hook (four iron claws) at q, turned a degrees, s px per unit */
export const grapnel = (g: CanvasRenderingContext2D, q: P2, a: number, s: number) => { g.save(); g.translate(q[0], q[1]); g.rotate((a * Math.PI) / 180); g.scale(s, s); g.strokeStyle = INK; g.lineCap = "round";
  for (const w of [16, 9]) { g.lineWidth = w; g.strokeStyle = w > 10 ? INK : "#7a7a86"; g.beginPath(); g.moveTo(0, -50); g.lineTo(0, 30); for (const sd of [-1, 1]) { g.moveTo(0, 30); g.quadraticCurveTo(sd * 46, 40, sd * 40, 0); } g.stroke(); } g.restore(); };
/** a coil of rope lying on the deck: centre c, rx its half width in px */
export const ropeCoil = (g: CanvasRenderingContext2D, c: P2, rx: number, hgt: number) => { const p = new Pen(g); for (let i = 0; i < 4; i++) { const y = c[1] - (i * hgt) / 4; p.ell(c[0], y, rx * (1 - i * 0.06), rx * 0.32 * (1 - i * 0.06), "#c9a86a", Math.max(4, rx * 0.06)); p.arc(c[0], y, rx * 0.75 * (1 - i * 0.06), rx * 0.22, 200, 340, Math.max(3, rx * 0.03), "#8a6a3a"); }
  p.ell(c[0], c[1] - hgt, rx * 0.4, rx * 0.12, "#5a4220", Math.max(3, rx * 0.04)); };
/** the note: a sheet unrolled by u between two rolls (c its middle, w its width), with ONE CHEST OF MEDICINES on it once open; ink 0-1 how much is written */
export const note = (g: CanvasRenderingContext2D, cx: number, cy: number, w: number, u: number, ink = 1, sealed = true) => { const hh = (w * 0.7 / 2) * Math.max(0.06, u), hw = w / 2;
  g.save(); g.translate(cx, cy); g.fillStyle = PAPER; g.strokeStyle = INK; g.lineWidth = Math.max(4, w * 0.02); g.beginPath(); g.rect(-hw, -hh, w, 2 * hh); g.fill(); g.stroke();
  for (const sy of [-1, 1]) { g.fillStyle = "#e2d0a6"; g.beginPath(); g.ellipse(0, sy * hh, hw + w * 0.02, w * 0.045, 0, 0, 7); g.fill(); g.stroke(); }
  if (u > 0.1) { g.save(); g.beginPath(); g.rect(-hw, -hh, w, 2 * hh); g.clip();      /* (the writing and seal stay on the paper; the shrinking paper hides them as it rolls) */ g.fillStyle = "#2a1a10"; g.textAlign = "center"; g.font = `900 ${Math.round(w * 0.1)}px Georgia, serif`;
    g.textAlign = "left"; const lines = NOTE_LINES, total = lines.join("").length; let left = Math.round(total * ink);
    lines.forEach((l, i) => { const show = l.slice(0, Math.max(0, Math.min(l.length, left))); left -= l.length; g.fillText(show, -g.measureText(l).width / 2, -w * 0.12 + i * w * 0.13); });
    if (sealed) { g.fillStyle = "#b8262c"; g.beginPath(); g.arc(w * 0.32, w * 0.22, w * 0.06, 0, 7); g.fill(); g.lineWidth = 4; g.stroke(); } g.restore(); }
  g.restore(); };
export const NOTE_LINES = ["ONE CHEST", "OF", "MEDICINES"];
/** the pen's point after the first n letters of line i of the note (w wide), from the note's middle */
export const noteNib = (g: CanvasRenderingContext2D, w: number, i: number, n: number): P2 => { g.save(); g.font = `900 ${Math.round(w * 0.1)}px Georgia, serif`;
  const l = NOTE_LINES[i], x0 = -g.measureText(l).width / 2, x = x0 + g.measureText(l.slice(0, n)).width; g.restore(); return [x, -w * 0.12 + i * w * 0.13]; };
/** a quill held at h (its nib at h), the feather up and back */
export const quill = (p: Pen, h: P2, a = 0, s = 1) => rot(p, h, a, s, () => { p.poly([[0, 0], [6, -20], [40, -150], [20, -170], [-4, -30]], "#f4f2ea", 5); p.stroke([[0, 0], [30, -160]], 4, "#b8b2a2"); });
/** a seal stamp (a turned handle and a brass foot) held at h */
export const stamp = (p: Pen, h: P2, s = 1) => rot(p, h, 0, s, () => { p.poly([[-18, 10], [18, 10], [14, -10], [-14, -10]], GOLD, 5); p.ell(0, -50, 16, 40, "#6a3a1a", 5); });
/** the medicine chest: wooden, iron bands, the green leaf on its front; base centre c, w wide; lid open 0-1; bottles inside shown when open */
export const medChest = (g: CanvasRenderingContext2D, c: P2, w: number, open: number, leaf = true) => { const h = w * 0.55, p = new Pen(g); g.save(); g.translate(c[0], c[1]);
  { const inner = h * 0.9 * open, lw = w / 2 * (1 - 0.04 * open); if (inner > 1) { p.poly([[-w / 2, -h], [w / 2, -h], [lw, -h - inner], [-lw, -h - inner]], "#a0703e", 7); p.poly([[-lw * 0.8, -h - inner * 0.12], [lw * 0.8, -h - inner * 0.12], [lw * 0.8, -h - inner * 0.88], [-lw * 0.8, -h - inner * 0.88]], WOOD_D, 4); } }      // (the lid's inside, rising behind as it opens)
  if (open > 0.01) { g.save(); for (let i = 0; i < 5; i++) { const x = -w * 0.36 + i * w * 0.18, b = -h + 4, tp = -h - w * 0.12;
    p.poly([[x - w * 0.06, b], [x + w * 0.06, b], [x + w * 0.05, tp], [x - w * 0.05, tp]], i % 2 ? "#3f7a5a" : "#7a4a2a", 5); p.poly([[x - w * 0.025, tp], [x + w * 0.025, tp], [x + w * 0.025, tp - w * 0.05], [x - w * 0.025, tp - w * 0.05]], "#c9a06a", 4); } g.restore(); }
  { const slab = h * 0.3 * (1 - open), lw = w / 2 * (1 - 0.04 * open); if (slab > 1) { p.poly([[-w / 2, -h], [w / 2, -h], [lw, -h - slab], [-lw, -h - slab]], "#a0703e", 7); for (const x of [-0.32, 0.32]) p.poly([[x * w - w * 0.04, -h], [x * w + w * 0.04, -h], [x * w * (1 - 0.04 * open) + w * 0.04, -h - slab], [x * w * (1 - 0.04 * open) - w * 0.04, -h - slab]], IRON, 4); } }      /* (closed, exactly the lid of v10: s21's chest unchanged) */      // (the lid's front, lifting away: it covers what is inside till it opens)
  p.poly([[-w / 2, 0], [w / 2, 0], [w / 2, -h], [-w / 2, -h]], WOOD, 8); for (const x of [-0.32, 0.32]) p.poly([[x * w - w * 0.04, 0], [x * w + w * 0.04, 0], [x * w + w * 0.04, -h], [x * w - w * 0.04, -h]], IRON, 5);
  if (leaf) { g.fillStyle = "#f4ecd6"; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(0, -h * 0.5, w * 0.13, 0, 7); g.fill(); g.stroke(); leafMark(p, 0, -h * 0.5, w * 0.1); }
  g.restore(); };
/** the medicine chest's lid's front edge (its top) above the chest's base, for open 0-1 (negative: up), w the chest's width */
export const chestLidTop = (w: number, open: number) => -w * 0.55 * (1 + Math.max(0.3 * (1 - open), 0.9 * open));
/** a small iron strongbox: base centre c, w wide, lid open 0-1, coins and a gold watch inside */
export const strongbox = (g: CanvasRenderingContext2D, c: P2, w: number, open: number, t: number) => { const h = w * 0.5, p = new Pen(g); g.save(); g.translate(c[0], c[1]);
  if (open > 0.01) p.poly([[-w / 2, -h], [w / 2, -h], [w / 2 * 0.95, -h - h * 0.8 * open], [-w / 2 * 0.95, -h - h * 0.8 * open]], "#3a3a44", 7);      // (the lid's inside, rising behind)
  { g.save();
    for (let i = 0; i < 7; i++) p.ell(-w * 0.32 + i * w * 0.1, -h - 4 - (i % 2) * 10, w * 0.06, w * 0.03, GOLD, 4); p.ell(w * 0.18, -h - 18, w * 0.08, w * 0.08, GOLD, 5); p.ell(w * 0.18, -h - 18, w * 0.055, w * 0.055, "#fbf6e6", 3);
    const gl = Math.max(0, Math.sin(t * 9)); if (gl > 0.3) { g.globalAlpha *= gl; p.stroke([[-w * 0.1, -h - 60], [-w * 0.1, -h - 20]], 4, "#fff6c8"); p.stroke([[-w * 0.1 - 20, -h - 40], [-w * 0.1 + 20, -h - 40]], 4, "#fff6c8"); } g.restore(); }
  { const slab = h * 0.25 * (1 - open); if (slab > 1) p.poly([[-w / 2, -h], [w / 2, -h], [w / 2 * 0.95, -h - slab], [-w / 2 * 0.95, -h - slab]], "#55555f", 7); }      // (the lid's front, lifting away from the coins)
  p.poly([[-w / 2, 0], [w / 2, 0], [w / 2, -h], [-w / 2, -h]], "#55555f", 8); p.poly([[-w * 0.08, -h * 0.75], [w * 0.08, -h * 0.75], [w * 0.08, -h * 0.4], [-w * 0.08, -h * 0.4]], GOLD, 4);
  g.restore(); };
/** a gold coin held at h, a glint at times */
export const coin = (p: Pen, h: P2, t: number) => { p.ell(h[0], h[1] - 30, 22, 22, GOLD, 5); p.ell(h[0], h[1] - 30, 12, 12, null, 3); const gl = Math.max(0, Math.sin(t * 7)); if (gl > 0.4) { p.g.save(); p.g.globalAlpha = gl; p.stroke([[h[0] + 10, h[1] - 80], [h[0] + 10, h[1] - 40]], 4, "#fff6c8"); p.stroke([[h[0] - 10, h[1] - 60], [h[0] + 30, h[1] - 60]], 4, "#fff6c8"); p.g.restore(); } };
/** a sack (s px per unit) at c, its neck up */
export const sack = (p: Pen, c: P2, s = 1) => rot(p, c, 0, s, () => { p.poly([[-40, 40], [40, 40], [46, -10], [20, -44], [10, -60], [-10, -60], [-20, -44], [-46, -10]], "#c9b07a", 6); p.stroke([[-14, -44], [14, -44]], 6, "#7a5a32"); });
/** a small keg at c (its centre), s px per unit */
export const keg = (p: Pen, c: P2, s = 1) => rot(p, c, 0, s, () => { p.poly([[-34, -46], [34, -46], [42, 0], [34, 46], [-34, 46], [-42, 0]], WOOD, 6); for (const y of [-26, 26]) p.stroke([[-38, y], [38, y]], 7, IRON); });
/** a broad plumed hat (black felt, a white plume): its brim's middle at c, w wide, tipped a degrees */
export const plumedHat = (g: CanvasRenderingContext2D, c: P2, w: number, a = 0) => { const p = new Pen(g); g.save(); g.translate(c[0], c[1]); g.rotate((a * Math.PI) / 180);
  { const P: P2[] = []; for (let i = 0; i <= 10; i++) { const v = i / 10; P.push([w * (0.1 + 0.42 * v) + Math.sin(v * 3) * w * 0.04, -w * (0.16 + 0.5 * v) - Math.sin(v * Math.PI) * w * 0.1]); }      // (a curling white plume: its two edges and its vanes)
    const L = P.map(([x, y], i): P2 => [x - w * 0.09 * Math.sin((i / 10) * Math.PI), y - w * 0.04]), Rr = P.map(([x, y], i): P2 => [x + w * 0.09 * Math.sin((i / 10) * Math.PI), y + w * 0.06]);
    p.poly([...L, ...Rr.reverse()], "#f6f4ee", 5); for (let i = 2; i < 10; i += 2) p.stroke([L[i], P[i]], 3, "#c9c5bb"); p.stroke(P, 3, "#bdb8ac"); }
  p.ell(0, -w * 0.18, w * 0.3, w * 0.22, "#2a2630", 6); p.ell(0, 0, w / 2, w * 0.1, "#2a2630", 6); p.stroke([[-w * 0.28, -w * 0.06], [w * 0.28, -w * 0.06]], 6, "#c9a23a"); g.restore(); };
/** a cutlass from its grip at h, along angle a; out 0-1 how much of the blade shows (half-drawn from a scabbard at the hip) */
export const cutlass = (p: Pen, h: P2, a: number, out = 1) => rot(p, h, a, 1, () => { const L = 230 * out; p.poly([[-6, -10], [6, -10], [16, -10 - L * 0.85], [-2, -10 - L], [-8, -10 - L * 0.85]], "#d8dde2", 6); p.poly([[-26, -10], [26, -10], [26, 4], [-26, 4]], GOLD, 5); p.poly([[-8, 4], [8, 4], [8, 40], [-8, 40]], "#3a2a1a", 4); });
/** a lit taper (a thin burning stick) held at h along angle a */
/** a lit taper in the hand at h, turned a degrees; len: its length above the fist (s19 v13: a longer one, so his arm keeps its length as the flame meets the match) */
export const taper = (p: Pen, h: P2, a: number, t: number, len = 90) => rot(p, h, a, 1, () => { p.poly([[-5, 10], [5, 10], [4, -len], [-4, -len]], "#e8dcb0", 4); const f = 1 + 0.15 * Math.sin(t * 30); p.ell(0, -len - 14, 9 * f, 16 * f, "#ffb040", 3); p.ell(0, -len - 10, 4, 8, "#fff2a0", 0); });
