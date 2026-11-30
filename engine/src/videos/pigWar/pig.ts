// The Pig War's boar (batch 2, Short 1), drawn with the Pen API in the Emu toon's flat ink-outlined style.
// A Berkshire boar (HistoryLink 5724: "one of Griffin's Berkshire boars"; HC6 "black boar"): black, with the breed's
// white feet. For reading on a phone (the reviewer's decision, 30 Nov): a pale rim light on the top edge, a pink snout
// and ear, a visible eye with a white and a highlight.
// Design canvas 1000 x 700, the soles of the hooves on y = GROUND, facing screen-right. The pig never walks: it stands,
// chews (the lower jaw swings about its hinge and the potato rides with it), and can lift its head (shot 5).
import { Pen, INK } from "../emu/toon";

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const rot = (q: P2, a: number, c: P2): P2 => { const co = Math.cos(a), si = Math.sin(a), x = q[0] - c[0], y = q[1] - c[1]; return [c[0] + x * co - y * si, c[1] + x * si + y * co]; };
const bez = (p0: P2, p1: P2, p2: P2, p3: P2, n = 16): P2[] => { const o: P2[] = []; for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t; o.push([s * s * s * p0[0] + 3 * s * s * t * p1[0] + 3 * s * t * t * p2[0] + t * t * t * p3[0], s * s * s * p0[1] + 3 * s * s * t * p1[1] + 3 * s * t * t * p2[1] + t * t * t * p3[1]]); } return o; };
const ellPts = (cx: number, cy: number, rx: number, ry: number, n = 48, a = 0): P2[] => Array.from({ length: n }, (_, i) => rot([cx + rx * Math.cos((i / n) * Math.PI * 2), cy + ry * Math.sin((i / n) * Math.PI * 2)], a, [cx, cy]));

export const PIG_W = 1000, PIG_H = 700, GROUND = 590;      /* (short legs: the belly about 0.2 of the body's depth off the ground) */
const BODY = "#2e2833", BODY_D = "#1f1a24", RIM = "#aab6cc", SNOUT = "#f0a2aa", SNOUT_D = "#c97880", EAR_IN = "#e8909c", SOCK = "#efe8dc", HOOF = "#5a4a40", POTATO = "#c9995a", POTATO_D = "#9c7240", LEAF = "#5f9a46", EYE_W = "#f6f2ea";

export type PigOpts = {
  /** chew cycle 0..1 (jaw shut at 0, widest at 0.5) */ chew?: number;
  /** 0..1: the head lifts to look up (shot 5) */ lift?: number;
  /** 0..1: the cheeks bulge (stuffed) */ cheeks?: number;
  /** the potato held in the jaws */ potato?: boolean;
  /** a potato leaf stuck on the snout */ leaf?: boolean;
  /** 0..1 eyelid */ blink?: number;
  /** how far the jaw opens while chewing (1 = full) */ jawAmp?: number;
  /** how much the head bobs with each chew (1 = the sheet's) */ bobAmp?: number;
  /** planted faults (the sheet only): 1 = the potato drifts out of the mouth and floats */ fault?: number; faultK?: number;
};
/** read-only, after each pig(): the hoof soles, the jaw tips, the hinge, the potato's centre and radius, the neck joint */
export const LAST_PIG: { hooves: P2[]; upperTip: P2; lowerTip: P2; hinge: P2; potato: P2 | null; potR: number; neck: P2; eye: P2; top: number } = { hooves: [], upperTip: [0, 0], lowerTip: [0, 0], hinge: [0, 0], potato: null, potR: 0, neck: [0, 0], eye: [0, 0], top: 0 };

/** fill a shape with a pale rim on its top-left edge (light from the upper left): rim colour, then the body colour shifted down-right, clipped */
const rimFill = (p: Pen, pts: P2[], base: string, rim: string, d: number, ol: number) => {
  const g = p.g; p.poly(pts, rim, 0);
  g.save(); g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.clip();
  g.translate(d * 0.7, d); p.poly(pts, base, 0); g.restore(); p.poly(pts, null, ol);
};

export const pig = (p: Pen, o: PigOpts = {}) => {
  const chew = o.chew ?? 0, lift = o.lift ?? 0, cheeks = o.cheeks ?? 0, blink = o.blink ?? 0;
  const jaw = rad(11) * (o.jawAmp ?? 1) * (0.5 - 0.5 * Math.cos(chew * Math.PI * 2)), bob = 5 * (o.bobAmp ?? 1) * Math.sin(chew * Math.PI * 2);
  // ---- the legs (far pair first, darker), short, with the white socks and split hooves; the soles exactly on GROUND
  const leg = (x: number, far: boolean) => { const top = 455, wt = 62, wb = 42, col = far ? BODY_D : BODY, sk = GROUND - 44;      /* (a thick ham tapering to the trotter) */
    p.poly([...bez([x - wt / 2, top], [x - wt / 2, top + 50], [x - wb / 2 - 4, sk - 20], [x - wb / 2, sk]), ...bez([x + wb / 2, sk], [x + wb / 2 + 4, sk - 20], [x + wt / 2, top + 50], [x + wt / 2, top])], col, 7);
    p.poly([[x - wb / 2, sk - 2], [x + wb / 2, sk - 2], [x + wb / 2 + 1, GROUND - 18], [x - wb / 2 - 1, GROUND - 18]], far ? "#cfc8bc" : SOCK, 7);
    p.poly([[x - wb / 2 - 1, GROUND - 20], [x + wb / 2 + 1, GROUND - 20], [x + wb / 2 + 5, GROUND], [x - wb / 2 - 5, GROUND]], HOOF, 7);
    p.stroke([[x + 2, GROUND - 18], [x + 2, GROUND]], 4); return [x, GROUND] as P2; };
  const hooves = [leg(305, true), leg(655, true), leg(245, false), leg(590, false)];      /* (the far pair a little ahead of the near pair, so the four read as two pairs) */
  // ---- the curly tail, then the body (a heavy barrel, the back slightly arched), the bristle ridge along the back
  p.stroke(bez([150, 330], [100, 300], [95, 250], [130, 255]), 9); p.stroke(bez([130, 255], [160, 260], [150, 300], [125, 290]), 9);
  const body = [...bez([160, 470], [120, 420], [120, 290], [220, 250]), ...bez([220, 250], [380, 205], [560, 210], [690, 265]).slice(1), ...bez([690, 265], [740, 300], [740, 430], [690, 480]).slice(1), ...bez([690, 480], [560, 520], [300, 525], [160, 470]).slice(1)];
  rimFill(p, body, BODY, RIM, 13, 8);
  const bristleTop: number[] = []; for (let i = 0; i < 9; i++) { const x = 250 + i * 48, y = 236 - 18 * Math.sin((i / 8) * Math.PI); p.stroke([[x, y + 6], [x + 10, y - 12]], 5); bristleTop.push(y - 12 - 2.5); }      /* (the boar's bristles) */
  p.arc(470, 470, 170, 26, 20, 160, 5, "#140f18");      /* (the belly's line) */
  // ---- the head: one transform (the neck joint at (690, 330); lift turns it up, the chew bobs it)
  const neck: P2 = [690, 330], ha = -rad(16) * lift + rad(1.2) * (o.bobAmp ?? 1) * Math.sin(chew * Math.PI * 2), hd = bob * (1 - lift);
  const H = (q: P2): P2 => { const r = rot(q, ha, neck); return [r[0], r[1] + hd]; };
  const hinge = H([800, 440]), hingeL: P2 = [800, 440];
  const J = (q: P2): P2 => H(rot(q, jaw, hingeL));      /* (a point on the lower jaw: about the hinge, then with the head) */
  // the lower jaw (behind the head), then the potato in its grip, then the head over both
  const lowerTip = J([893, 463]);
  p.poly([...bez([770, 430], [800, 468], [850, 480], [893, 463]), ...bez([893, 463], [906, 458], [900, 446], [878, 445]).slice(1), ...bez([878, 445], [850, 444], [820, 442], [800, 440]).slice(1)].map(J), BODY_D, 7);      /* (the lower jaw: a chin tucked under the snout) */
  let pot: P2 | null = null; const potR = 34;
  const drawPotato = () => { if (!o.potato) return; let c = J([896, 462]); if (o.fault === 1) c = [c[0] + 70 * (o.faultK ?? 1), c[1] - 55 * (o.faultK ?? 1)];
    pot = c; p.ell(c[0], c[1], potR * 1.25, potR, POTATO, 7, 0, 360, -17); p.dot(c[0] - 12, c[1] - 8, 4, POTATO_D); p.dot(c[0] + 14, c[1] + 6, 4, POTATO_D); p.dot(c[0] + 2, c[1] + 14, 3.5, POTATO_D); };      /* (held between the lip and the chin, drawn over the lip so it reads as in the mouth) */
  const head = [...bez([690, 250], [760, 230], [830, 260], [880, 330]), ...bez([880, 330], [900, 360], [920, 380], [930, 400]).slice(1), ...bez([930, 400], [930, 440], [900, 450], [880, 445]).slice(1), ...bez([880, 445], [840, 445], [800, 445], [760, 440]).slice(1), ...bez([760, 440], [700, 430], [660, 380], [690, 250]).slice(1)].map(H);
  if (cheeks > 0) { const c = H([790, 428]); p.ell(c[0], c[1], 52 + 14 * cheeks, 30 + 24 * cheeks, BODY, 7); }      /* (stuffed cheeks: drawn under the head, so they swell its outline below the jaw) */
  rimFill(p, head, BODY, RIM, 11, 8);
  p.stroke([H([880, 445]), H([905, 448])], 6);      /* (the mouth's line at the upper lip) */
  drawPotato();
  // the snout disc (pink, seen three-quarter so it reads), its nostrils
  const sn = H([935, 405]); p.ell(sn[0], sn[1], 30, 44, SNOUT, 7, 0, 360, ha * 57.3); p.ell(sn[0] + 4, sn[1] - 13, 6, 10, SNOUT_D, 0, 0, 360, ha * 57.3); p.ell(sn[0] + 4, sn[1] + 13, 6, 10, SNOUT_D, 0, 0, 360, ha * 57.3);
  // the eye: a white, the pupil looking up when the head lifts, a highlight; the lid comes down to blink
  const eye = H([815, 330]); p.ell(eye[0], eye[1], 21, 23, EYE_W, 6); const pu: P2 = [eye[0] + 6, eye[1] - 2 - 8 * lift]; p.dot(pu[0], pu[1], 11, INK); p.dot(pu[0] - 4, pu[1] - 5, 3.5, "#ffffff");
  if (blink > 0) { p.ell(eye[0], eye[1], 25, 27, BODY, 0); p.arc(eye[0], eye[1] - 3, 19, 9, 15, 165, 6); }      /* (the lid shut: the eye covered, one curved lid line) */
  p.stroke([H([790, 302]), H([835, 298])], 7);      /* (the brow) */
  // the ear: a pink-lined flap flopping forward over the brow
  const ear = [...bez([730, 262], [760, 215], [820, 222], [872, 300]), ...bez([872, 300], [830, 296], [790, 286], [762, 290]).slice(1)].map(H); p.poly(ear, BODY, 7);
  p.poly([...bez([752, 262], [772, 232], [815, 238], [850, 290]), ...bez([850, 290], [815, 284], [786, 278], [768, 280]).slice(1)].map(H), EAR_IN, 0);      /* (the ear: a flap flopping forward over the brow, pink inside) */
  const leafTop: number[] = [];
  if (o.leaf) { const b0 = H([902, 446]), A = ha - rad(58),      /* (the stalk's end in his mouth, the leaflets up over his snout) */ U = (d: number, w: number): P2 => [b0[0] + Math.cos(A) * d - Math.sin(A) * w, b0[1] + Math.sin(A) * d + Math.cos(A) * w];
    p.stroke([U(-6, 0), U(92, 0)], 5, "#3f6e2e");      /* (a potato leaf stuck to the snout: the stalk, then leaflets in pairs and one at the tip) */
    for (const [d, sd, L] of [[28, 1, 30], [28, -1, 30], [56, 1, 34], [56, -1, 34]] as [number, number, number][]) { const c = U(d, sd * L * 0.55), e = ellPts(c[0], c[1], L * 0.55, L * 0.3, 20, A + sd * rad(50)); p.poly(e, LEAF, 5); leafTop.push(...e.map((q) => q[1] - 2.5)); }
    const tp = U(100, 0), e = ellPts(tp[0], tp[1], 26, 16, 20, A); p.poly(e, LEAF, 5); leafTop.push(...e.map((q) => q[1] - 2.5)); }
  const top = Math.min(...[...body, ...head, ...ear].map((q) => q[1]), ...bristleTop, ...leafTop);      /* (the drawn top: the bristles' tips included) */
  Object.assign(LAST_PIG, { hooves, upperTip: H([905, 448]), lowerTip, hinge, potato: pot, potR, neck, eye, top });
};
