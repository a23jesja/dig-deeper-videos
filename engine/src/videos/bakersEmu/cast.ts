// Short 3, the bakers' trapdoor table (London, 1327): the voice's words on the timeline, and the props in toon style, each outlined like the
// figures. Props drawn "at" a point take picture px; props held in a hand are drawn in that figure's 600 x 1000 design space.
import { Pen, INK } from "../emu/toon";
import type { P2, Word } from "./engine";
import TL from "../../../voice/bakers-1327/timeline.json";
import N1 from "../../../voice/bakers-1327/n1/pick.json";
import N2 from "../../../voice/bakers-1327/n2/pick.json";
import S3 from "../../../voice/bakers-1327/s3/pick.json";
import N4 from "../../../voice/bakers-1327/n4/pick.json";
import N5 from "../../../voice/bakers-1327/n5/pick.json";
import N6 from "../../../voice/bakers-1327/n6/pick.json";
import W7 from "../../../voice/bakers-1327/w7/pick.json";
import S8 from "../../../voice/bakers-1327/s8/pick.json";
import N9 from "../../../voice/bakers-1327/n9/pick.json";
import N10 from "../../../voice/bakers-1327/n10/pick.json";
import D11 from "../../../voice/bakers-1327/d11/pick.json";
import N12 from "../../../voice/bakers-1327/n12/pick.json";
import N13 from "../../../voice/bakers-1327/n13/pick.json";
import S14 from "../../../voice/bakers-1327/s14/pick.json";

// ---- the voice ----
const PICKS: Record<string, { words: Word[] }> = { n1: N1, n2: N2, s3: S3, n4: N4, n5: N5, n6: N6, w7: W7, s8: S8, n9: N9, n10: N10, d11: D11, n12: N12, n13: N13, s14: S14 } as never;
export const VOICE = (TL as { voices: { id: string; start: number }[] }).voices.map((v) => ({ id: v.id, at: v.start, words: PICKS[v.id].words }));
export const WORDS: Word[] = VOICE.flatMap((v) => v.words.map((w, i, ws) => ({ w: w.w, a: w.a + v.at, b: Math.min(w.b + v.at + 0.25, (ws[i + 1]?.a ?? w.b + 0.4) + v.at) })));
export const END = (TL as { end: number }).end;
/** a speaker's mouth (0-1) at film time T: open while one of their words is spoken */
export const talkOf = (ids: string[], T: number) => { for (const v of VOICE) if (ids.includes(v.id)) for (const w of v.words) { const a = w.a + v.at, b = w.b + v.at; if (T >= a && T < b) return 0.35 + 0.65 * Math.abs(Math.sin((T - a) * 16)); } return 0; };

// ---- colours ----
export const WOOD = "#9a6a3c", WOOD_D = "#6a4424", WOOD_L = "#b8885a", DOUGH = "#f3e3bf", DOUGH_D = "#d9c296", CRUST = "#b8783a", WICKER = "#c49a5a", CLOTH = "#e8e2d4", IRON = "#5a5a62";
const rot = (p: Pen, h: P2, a: number, s: number, draw: () => void) => { const g = p.g; g.save(); g.translate(h[0], h[1]); g.rotate((a * Math.PI) / 180); g.scale(s, s); draw(); g.restore(); };

/** a lump of dough centred at c, its size r (picture px or design units); squash 0-1 flattens it under a slap; bite: a dent pulled from its underside */
export const dough = (p: Pen, c: P2, r: number, squash = 0) => { const rx = r * (1 + 0.35 * squash), ry = r * 0.62 * (1 - 0.45 * squash);
  p.ell(c[0], c[1], rx, ry, DOUGH, Math.max(2, r * 0.09)); p.arc(c[0] - rx * 0.2, c[1] - ry * 0.25, rx * 0.45, ry * 0.35, 200, 300, Math.max(1.5, r * 0.05), "#fff8e6"); };
/** a small piece of dough (a pinch) at c, size r */
export const pinch = (p: Pen, c: P2, r: number) => p.ell(c[0], c[1], r, r * 0.75, DOUGH, Math.max(2, r * 0.2));
/** the trapdoor table seen from above, in perspective: its top a quad (far left, far right, near right, near left); the seam: a faint square
 *  a third in from the right; sx, sy: the seam's centre as a share of the top (0-1 left to right, 0-1 far to near) */
export const SEAM: P2 = [0.32, 0.4];
export const tableTop = (g: CanvasRenderingContext2D, q: P2[], thick: number, seam = true) => { const p = new Pen(g);
  const [a, b, c, d] = q; p.poly([d, c, [c[0], c[1] + thick], [d[0], d[1] + thick]], WOOD_D, 6);
  p.poly(q, WOOD, 6); for (let i = 1; i < 5; i++) p.stroke([onTop(q, 0, i / 5), onTop(q, 1, i / 5)], 2.5, WOOD_D);
  if (seam) { const at = (u: number, v: number): P2 => { const l: P2 = [a[0] + (d[0] - a[0]) * v, a[1] + (d[1] - a[1]) * v], r: P2 = [b[0] + (c[0] - b[0]) * v, b[1] + (c[1] - b[1]) * v]; return [l[0] + (r[0] - l[0]) * u, l[1] + (r[1] - l[1]) * u]; };
    const s = 0.11; p.g.save(); p.g.globalAlpha = 0.85; p.poly([at(SEAM[0] - s, SEAM[1] - s * 1.6), at(SEAM[0] + s, SEAM[1] - s * 1.6), at(SEAM[0] + s, SEAM[1] + s * 1.6), at(SEAM[0] - s, SEAM[1] + s * 1.6)], null, 4); p.g.restore(); } };      /* (the trapdoor's seam: a clear square, larger than the dough set on it) */
/** a point on a table top quad at (u, v) */
export const onTop = (q: P2[], u: number, v: number): P2 => { const [a, b, c, d] = q; const l: P2 = [a[0] + (d[0] - a[0]) * v, a[1] + (d[1] - a[1]) * v], r: P2 = [b[0] + (c[0] - b[0]) * v, b[1] + (c[1] - b[1]) * v]; return [l[0] + (r[0] - l[0]) * u, l[1] + (r[1] - l[1]) * u]; };
/** the same table from below (the boy's view): the underside's boards across the top of the picture, the legs, and the square hole with its
 *  little sliding door (a "wicket") in two rails; open 0-1 slides the door to the left; sag: the dough hanging through the open hole (0-1) */
/** the table's underside seen from below in perspective (the boy's view): the near edge across the top of the picture, the boards receding to
 *  the far apron at yFar, the far legs; the hole with its sliding door at hole; returns the knob's point. The dough shows in the hole only while it
 *  is open, clipped to the hole (never over its frame) */
export const tableUnderP = (g: CanvasRenderingContext2D, yFar: number, hole: P2, hw: number, open: number, withHole = true) => { const p = new Pen(g), xl = 60, xr = 1020;
  p.poly([[-80, -80], [1160, -80], [xr, yFar], [xl, yFar]], WOOD_D, 6); for (let i = 1; i < 7; i++) { const u = 1 - (1 - i / 7) ** 1.6, y = -80 + (yFar + 80) * u, x0 = -80 + (xl + 80) * u, x1 = 1160 + (xr - 1160) * u; p.stroke([[x0, y], [x1, y]], 4, "#4a2e16"); }      /* (boards across, closer together toward the far apron: a table seen from below) */
  p.poly([[xl - 10, yFar], [xr + 10, yFar], [xr + 10, yFar + 44], [xl - 10, yFar + 44]], WOOD, 6);      // (the far apron board)
  for (const x of [xl + 10, xr - 50]) p.poly([[x, yFar + 44], [x + 40, yFar + 44], [x + 44, 1960], [x - 4, 1960]], WOOD, 6);
  if (!withHole) return [0, 0] as P2;
  p.poly([[hole[0] - hw, hole[1] - hw * 0.6], [hole[0] + hw, hole[1] - hw * 0.6], [hole[0] + hw, hole[1] + hw * 0.6], [hole[0] - hw, hole[1] + hw * 0.6]], "#1a120c", 5);
  const vis = Math.min(1, open * 1.05); if (vis > 0.02) { g.save(); g.beginPath(); g.rect(hole[0] - hw + 5, hole[1] - hw * 0.6 + 5, 2 * hw - 10, hw * 1.2 - 10); g.clip(); p.ell(hole[0] + hw * 0.1, hole[1] + hw * 0.05, hw * 0.95, hw * 0.75, DOUGH, 4); p.arc(hole[0] - hw * 0.2, hole[1] - hw * 0.15, hw * 0.4, hw * 0.25, 200, 300, 3, "#fff8e6"); g.restore(); }
  for (const dy of [-hw * 0.72, hw * 0.72]) p.stroke([[hole[0] - hw * 1.2, hole[1] + dy], [hole[0] + hw * 3.3, hole[1] + dy]], 7, "#3a2412");
  const dx = open * hw * 2.05;      /* (it slides to the right, away from his head) */ p.poly([[hole[0] - hw + dx, hole[1] - hw * 0.66], [hole[0] + hw + dx, hole[1] - hw * 0.66], [hole[0] + hw + dx, hole[1] + hw * 0.66], [hole[0] - hw + dx, hole[1] + hw * 0.66]], WOOD_L, 5);
  p.dot(hole[0] - hw * 0.7 + dx, hole[1], 11, INK); p.dot(hole[0] - hw * 0.7 + dx, hole[1], 7, "#c9a23a"); return [hole[0] - hw * 0.7 + dx, hole[1]] as P2; };
export const tableUnder = (g: CanvasRenderingContext2D, x0: number, x1: number, yTop: number, yBot: number, hole: P2, hw: number, open: number, sag: number, legs = true) => { const p = new Pen(g);
  p.poly([[x0, yTop], [x1, yTop], [x1, yBot], [x0, yBot]], WOOD_D, 6); for (let i = 1; i < 6; i++) { const x = x0 + ((x1 - x0) * i) / 6; p.stroke([[x, yTop], [x, yBot]], 3, "#4a2e16"); }
  if (legs) for (const x of [x0 + 30, x1 - 70]) p.poly([[x, yBot], [x + 40, yBot], [x + 46, 2200], [x - 6, 2200]], WOOD, 6);
  // the hole, the dough hanging through it, then the door sliding in its rails
  p.poly([[hole[0] - hw, hole[1] - hw * 0.6], [hole[0] + hw, hole[1] - hw * 0.6], [hole[0] + hw, hole[1] + hw * 0.6], [hole[0] - hw, hole[1] + hw * 0.6]], "#1a120c", 4);
  if (sag > 0.01) { const w = hw * 0.85 * Math.min(1, open * 1.6); p.g.save(); p.g.beginPath(); p.g.rect(hole[0] - hw, hole[1] - hw * 0.6, 2 * hw, 400); p.g.clip(); p.ell(hole[0], hole[1] + hw * 0.1 + sag * hw * 0.5, w, hw * (0.55 + 0.6 * sag), DOUGH, 4); p.g.restore(); }
  for (const dy of [-hw * 0.72, hw * 0.72]) p.stroke([[hole[0] - hw * 2.3, hole[1] + dy], [hole[0] + hw * 1.2, hole[1] + dy]], 7, "#3a2412");
  const dx = -open * hw * 2.05; p.poly([[hole[0] - hw + dx, hole[1] - hw * 0.66], [hole[0] + hw + dx, hole[1] - hw * 0.66], [hole[0] + hw + dx, hole[1] + hw * 0.66], [hole[0] - hw + dx, hole[1] + hw * 0.66]], WOOD_L, 5);
  p.dot(hole[0] + hw * 0.7 + dx, hole[1], 9, INK); p.dot(hole[0] + hw * 0.7 + dx, hole[1], 6, "#c9a23a"); return [hole[0] + hw * 0.7 + dx, hole[1]] as P2; };
/** a wicker basket at c (its rim's centre), width w; fill: how many pieces of dough are in it (each drawn, so the count is exact) */
/** where the i-th piece of dough sits in a basket at c, width w (the hand carries each piece to its own slot) */
export const basketSlot = (c: P2, w: number, i: number): P2 => { const k = i % 6, row = Math.floor(i / 6); return [c[0] - w * 0.32 + (k * w * 0.64) / 5 + (row % 2) * w * 0.05, c[1] - 6 - row * w * 0.07]; };
export const basket = (p: Pen, c: P2, w: number, fill: number) => { const h = w * 0.55;
  p.poly([[c[0] - w / 2, c[1]], [c[0] + w / 2, c[1]], [c[0] + w * 0.4, c[1] + h], [c[0] - w * 0.4, c[1] + h]], WICKER, 5);
  for (let i = 1; i < 4; i++) p.stroke([[c[0] - w * (0.5 - 0.1 * i / 4), c[1] + (h * i) / 4], [c[0] + w * (0.5 - 0.1 * i / 4), c[1] + (h * i) / 4]], 2.5, "#8a6430");
  for (let i = 0; i < fill; i++) pinch(p, basketSlot(c, w, i), w * 0.07);
  p.ell(c[0], c[1], w / 2, w * 0.08, null, 5); };
/** a cloth-covered bowl of dough, its rim's centre at c, width w (design or picture); cloth 0-1: 1 covered, 0 lifted off */
export const bowl = (p: Pen, c: P2, w: number, cloth = 1, empty = false) => { p.poly([[c[0] - w / 2, c[1]], [c[0] + w / 2, c[1]], [c[0] + w * 0.3, c[1] + w * 0.42], [c[0] - w * 0.3, c[1] + w * 0.42]], "#a8744a", 5);
  if (cloth > 0.02) p.poly([[c[0] - w * 0.55, c[1] + 4], [c[0] - w * 0.3, c[1] - w * 0.22 * cloth], [c[0] + w * 0.32, c[1] - w * 0.24 * cloth], [c[0] + w * 0.55, c[1] + 4], [c[0] + w * 0.4, c[1] + w * 0.12], [c[0] - w * 0.42, c[1] + w * 0.12]], CLOTH, 4);
  else if (!empty) dough(p, [c[0], c[1] - w * 0.06], w * 0.34); };
/** Sir's tiny loaf at c, s its scale (1 = about 60 design units long): always this size */
export const tinyLoaf = (p: Pen, c: P2, s = 1) => rot(p, c, -8, s, () => { p.ell(0, 0, 30, 17, CRUST, 4); for (const x of [-12, 0, 12]) p.stroke([[x - 4, -10], [x + 4, -2]], 2.5, "#7a4a1a"); });
/** a loaf on the peel */
export const loaf = (p: Pen, c: P2, s = 1) => rot(p, c, 0, s, () => { p.ell(0, 0, 46, 24, CRUST, 5); for (const x of [-18, 0, 18]) p.stroke([[x - 6, -14], [x + 6, -4]], 3, "#7a4a1a"); });
/** the baker's peel: a long pole from the grip at h along angle a (degrees, 0 = to the right), its blade at the far end */
export const peel = (p: Pen, h: P2, a: number, len: number, s = 1) => rot(p, h, a, s, () => { p.poly([[-20, -6], [len, -6], [len, 6], [-20, 6]], WOOD_L, 4); p.poly([[len, -26], [len + 90, -30], [len + 96, 30], [len, 26]], WOOD_L, 5); });
/** the serjeant's mace from the grip at h, up along angle a: a staff with a crowned head */
export const mace = (p: Pen, h: P2, a: number, s = 1) => rot(p, h, a, s, () => { p.poly([[-6, 40], [6, 40], [6, -150], [-6, -150]], "#c9a23a", 4); p.poly([[-24, -150], [24, -150], [30, -200], [12, -186], [0, -214], [-12, -186], [-30, -200]], "#d9b24a", 5); p.dot(0, -165, 9, "#b8262c"); });
/** the record book open, its spine's foot at c, page width w: lines of writing; 1327 in the margin of the right page */
export const recordBook = (g: CanvasRenderingContext2D, c: P2, w: number) => { const p = new Pen(g), h = w * 1.25;
  p.poly([[c[0] - w * 1.04, c[1] + 12], [c[0] + w * 1.04, c[1] + 12], [c[0] + w * 1.04, c[1] - h - 12], [c[0] - w * 1.04, c[1] - h - 12]], "#6a3a22", 6);
  for (const sd of [-1, 1]) { p.poly([[c[0], c[1]], [c[0] + sd * w, c[1] + 4], [c[0] + sd * w, c[1] - h + 4], [c[0], c[1] - h]], "#efe2c2", 4);
    for (let i = 0; i < 11; i++) { const y = c[1] - h + w * 0.26 + i * (h - w * 0.26 - 40) / 11, x0 = c[0] + sd * 40, x1 = c[0] + sd * (w - 30 - ((i * 37) % 60)); p.stroke([[x0, y], [x1, y]], 3.5, "#6a5a48"); } }
  g.save(); g.fillStyle = "#6a3a22"; g.font = `bold ${Math.round(w * 0.11)}px Georgia`; g.fillText("1327", c[0] + w * 0.08, c[1] - h + w * 0.16); g.font = `bold ${Math.round(w * 0.075)}px Georgia`; g.fillText("ASSISA PANIS", c[0] - w * 0.92, c[1] - h + w * 0.16); g.restore();
  const px = c[0] - w * 0.55, py = c[1] - h * 0.42, k = w / 470;      // (a small sketch of a pillory in the left page's margin, as clerks drew)
  p.stroke([[px, py + 120 * k], [px, py - 40 * k]], 5 * k, "#5a3a22"); p.poly([[px - 60 * k, py - 40 * k], [px + 60 * k, py - 40 * k], [px + 60 * k, py - 16 * k], [px - 60 * k, py - 16 * k]], null, 4 * k); p.ell(px, py - 62 * k, 20 * k, 20 * k, null, 4 * k); };
/** a line on the right page (0-10) as a picture point, for the clerk's finger */
export const bookLine = (c: P2, w: number, i: number, x = 0.5): P2 => { const h = w * 1.25; return [c[0] + 40 + (w - 80) * x, c[1] - h + w * 0.26 + i * (h - w * 0.26 - 40) / 11]; };      /* (v4: the lines start under the headings, none through them) */
/** the cart at c (its bed's front left), width w: two wheels; n tables stacked on its bed, each a slab with four short legs */
export const cart = (g: CanvasRenderingContext2D, c: P2, w: number, n: number, lift?: { k: number; at: P2 }) => { const p = new Pen(g), h = w * 0.12;
  for (const x of [c[0] + w * 0.18, c[0] + w * 0.82]) { p.ell(x, c[1] + h + w * 0.12, w * 0.13, w * 0.13, WOOD_D, 6); p.dot(x, c[1] + h + w * 0.12, w * 0.025, IRON); }
  p.poly([[c[0], c[1]], [c[0] + w, c[1]], [c[0] + w, c[1] + h], [c[0], c[1] + h]], WOOD, 6); p.stroke([[c[0] + w, c[1] + h * 0.5], [c[0] + w * 1.35, c[1] + h * 0.2]], 10, WOOD_D);
  for (let i = 0; i < n; i++) { const y = c[1] - i * w * 0.05, x = c[0] + w * 0.08 + ((i * 13) % 5) * 4; table1(p, [x, y], w * 0.84); }
  if (lift && lift.k < n) table1(p, lift.at, w * 0.84); };
/** a stacked table's end (picture) for table i on a cart at c, width w: where the serjeant's mace taps it */
export const stackEdge = (c: P2, w: number, i: number): P2 => [c[0] + w * 0.08 + ((i * 13) % 5) * 4, c[1] - i * w * 0.05 - w * 0.011];
const table1 = (p: Pen, foot: P2, w: number) => { const t = w * 0.022; p.poly([[foot[0], foot[1] - t], [foot[0] + w, foot[1] - t], [foot[0] + w, foot[1]], [foot[0], foot[1]]], WOOD_L, 4); for (const x of [0.04, 0.9]) p.poly([[foot[0] + w * x, foot[1] - t], [foot[0] + w * x + 9, foot[1] - t], [foot[0] + w * x + 9, foot[1] - t - w * 0.026], [foot[0] + w * x, foot[1] - t - w * 0.026]], WOOD_D, 3); };      /* (each table upside down on the one below, legs up: whole tables) */
/** the pillory: a post from the ground at base up to the board at y, board width w; holes for the head (centre) and both hands. Drawn in two
 *  parts: post() behind the figure, board() over its neck and wrists */
export const pilloryPost = (g: CanvasRenderingContext2D, base: P2, top: number, s: number) => new Pen(g).poly([[base[0] - 14 * s, base[1]], [base[0] + 14 * s, base[1]], [base[0] + 14 * s, top], [base[0] - 14 * s, top]], WOOD_D, 6 * s);
/** the pillory in a figure's design space: the board across its neck at c, a light-wood ring round each wrist at hx, the two posts from the board's
 *  ends down to the ground (y 985), clear of the body */
export const pilloryFrame = (p: Pen, c: P2, w: number, hx: number) => { const h = 50; for (const sd of [-1, 1]) p.poly([[c[0] + sd * (w / 2 - 6), c[1]], [c[0] + sd * (w / 2 - 34), c[1]], [c[0] + sd * (w / 2 - 34), 985], [c[0] + sd * (w / 2 - 6), 985]], WOOD_D, 5);
  p.poly([[c[0] - w / 2, c[1] - h / 2], [c[0] + w / 2, c[1] - h / 2], [c[0] + w / 2, c[1] + h / 2], [c[0] - w / 2, c[1] + h / 2]], WOOD, 6); p.stroke([[c[0] - w / 2, c[1]], [c[0] + w / 2, c[1]]], 3, WOOD_D);
  p.arc(c[0], c[1] - 4, 46, 30, 200, 340, 6, "#3a2412");      /* (the neck hole's rim round his neck) */
  for (const sd of [-1, 1]) { p.ell(c[0] + sd * hx, c[1], 27, 23, "#d8b888", 4); p.dot(c[0] + sd * hx, c[1], 20, INK); } };
export const pilloryBoard = (g: CanvasRenderingContext2D, c: P2, w: number, s: number) => { const p = new Pen(g), h = 46 * s;
  p.poly([[c[0] - w / 2, c[1] - h / 2], [c[0] + w / 2, c[1] - h / 2], [c[0] + w / 2, c[1] + h / 2], [c[0] - w / 2, c[1] + h / 2]], WOOD, 6 * s); p.stroke([[c[0] - w / 2, c[1]], [c[0] + w / 2, c[1]]], 3 * s, WOOD_D);
 };
/** the bakehouse door leaf, hinged on the picture line from top hinge ht to bottom hinge hb, its free edge's top and bottom at open 0 at ft and fb;
 *  open 0-1 swings the free edge in toward the hinge (a perspective squeeze), so the leaf narrows as it opens against the wall */
export const doorLeaf = (g: CanvasRenderingContext2D, ht: P2, hb: P2, ft: P2, fb: P2, open: number) => { const p = new Pen(g), k = Math.cos((open * Math.PI) / 2) * 0.92 + 0.08;
  const a: P2 = [ht[0] + (ft[0] - ht[0]) * k, ht[1] + (ft[1] - ht[1]) * k - 30 * (1 - k)], b: P2 = [hb[0] + (fb[0] - hb[0]) * k, hb[1] + (fb[1] - hb[1]) * k + 30 * (1 - k)];
  p.poly([ht, a, b, hb], "#7a5232", 6); for (let i = 1; i < 4; i++) { const u = i / 4; p.stroke([[ht[0] + (hb[0] - ht[0]) * u, ht[1] + (hb[1] - ht[1]) * u], [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]], 3, "#5a3a20"); }
  return { a, b, edgeMid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as P2 }; };
/** a simple toon pigeon at c, facing dir (+1 right), s its size; wing 0-1: the wings up (only while it flutters), peck 0-1: the head down */
export const pigeon = (p: Pen, c: P2, s: number, dir: number, wing: number, peck: number) => rot(p, c, 0, s, () => { const g = p.g; g.save(); g.scale(dir, 1);
  p.ell(0, 0, 34, 22, "#8a8f9a", 4); p.poly([[-30, -4], [-58, -14], [-56, 6]], "#6a6e78", 4);
  if (wing > 0.02) { p.poly([[-6, -10], [-30, -10 - 60 * wing], [14, -12 - 50 * wing], [16, -8]], "#a0a6b0", 4); p.poly([[-2, -8], [-40, -8 - 40 * wing], [6, -8]], "#7a808a", 3); }
  else p.poly([[-18, -6], [16, -8], [10, 8], [-22, 6]], "#a0a6b0", 3);
  const hx = 30, hy = -18 + 22 * peck; p.ell(hx, hy, 14, 12, "#7a8090", 3); p.dot(hx + 5, hy - 3, 3, INK); p.poly([[hx + 12, hy - 1], [hx + 24, hy + 3], [hx + 12, hy + 5]], "#e0a040", 2);
  for (const x of [-6, 8]) p.stroke([[x, 18], [x + 2, 30]], 3, "#d07a4a"); g.restore(); });
/** the bakery's hanging sign (a loaf on a board) at c, s its scale */
export const bakerySign = (p: Pen, c: P2, s: number) => rot(p, c, 0, s, () => { p.stroke([[-70, -90], [70, -90]], 6, IRON); for (const x of [-50, 50]) p.stroke([[x, -90], [x, -60]], 3, IRON); p.poly([[-64, -60], [64, -60], [64, 40], [-64, 40]], "#e8d8a8", 5); p.ell(0, -10, 44, 24, CRUST, 4); for (const x of [-16, 0, 16]) p.stroke([[x - 5, -22], [x + 5, -12]], 3, "#7a4a1a"); });
/** the gate's two doors closing in the arch (picture rect l, r, top, bot); shut 0-1 */
export const gateDoors = (g: CanvasRenderingContext2D, l: number, r: number, top: number, bot: number, shut: number) => { const p = new Pen(g), m = (l + r) / 2, w = (m - l) * shut;
  for (const [x0, x1] of [[l, l + w], [r - w, r]] as [number, number][]) { if (x1 - x0 < 2) continue; p.poly([[x0, top], [x1, top], [x1, bot], [x0, bot]], "#6a4628", 6); for (let i = 1; i < 5; i++) { const x = x0 + ((x1 - x0) * i) / 5; p.stroke([[x, top], [x, bot]], 3, "#4a2e16"); }
    for (const y of [top + (bot - top) * 0.25, top + (bot - top) * 0.75]) p.stroke([[x0, y], [x1, y]], 8, IRON); } };

/** a cloth bundle tied at the top, hanging from the hand at h (design space), s its scale */
export const bundle = (p: Pen, h: P2, s = 1) => rot(p, h, 0, s, () => { p.poly([[-8, 0], [8, 0], [30, 40], [44, 90], [30, 128], [-30, 128], [-44, 90], [-30, 40]], "#b49a6a", 5); p.poly([[-10, 6], [-26, -10], [-6, 2]], "#b49a6a", 4); p.poly([[10, 6], [26, -10], [6, 2]], "#b49a6a", 4); p.stroke([[-24, 70], [26, 74]], 3, "#8a7448"); });
/** a whole table (side view: top and four legs, two seen) between its two ends a and b (picture), legs hanging down by drop px */
export const tableSide = (p: Pen, a: P2, b: P2, drop: number) => { const t = 0.09 * Math.hypot(b[0] - a[0], b[1] - a[1]), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  p.poly([[a[0] - nx * t / 2, a[1] - ny * t / 2], [b[0] - nx * t / 2, b[1] - ny * t / 2], [b[0] + nx * t / 2, b[1] + ny * t / 2], [a[0] + nx * t / 2, a[1] + ny * t / 2]], WOOD_L, 5);
  for (const u of [0.08, 0.86]) { const x = a[0] + dx * u, y = a[1] + dy * u; p.poly([[x, y], [x + dx * 0.06, y + dy * 0.06], [x + dx * 0.06, y + dy * 0.06 + drop], [x, y + drop]], WOOD_D, 4); } };
