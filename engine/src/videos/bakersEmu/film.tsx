// Short 3: "London Bakers Hid a Trapdoor in Their Tables (1327)", in the Emu look, v4 (choice B: granskning/bakers-1327/bildlista-v4.md and the
// reviewer's four notes): 16 shots A-P, no setup repeated, no prop handed between hands but the story's two (the dough tipped onto the table, the
// pinch through the hole). Every reaching arm bends at a real elbow (toon opt-in `elbow`, with armKeep); side targets at 0.6-0.95 of the arm;
// every held prop is drawn from the figure's real hands; close-up arms in the toon's own style; Sir carries no cane.
import React from "react";
import { Audio, staticFile } from "remotion";
import { Pen, fxPuff, INK, bodyFront, setTalk, LAST_HANDS, LAST_HEAD, LAST_ARMS, LAST_REST, LAST_HIP, armPath, mix, type FrontOpts, type Outfit } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, armlog, type Shot, type Actor, type P2, type V3 } from "./engine";
import { SIR_DIGSWORTH, BAKER, BOY, BAKER2, SERJEANT, folk } from "./looks";
import { WORDS, talkOf, dough, pinch, tableTop, onTop, tableUnderP, bowl, tinyLoaf, loaf, peel, mace, recordBook, bookLine, cart, stackEdge, pilloryFrame, bakerySign, bundle, SEAM, CLOTH, WOOD, WOOD_D, WOOD_L } from "./cast";

const L0 = 2.3;
const stand = (o: Partial<FrontOpts> = {}): FrontOpts => ({ mode: "stand", light: L0, armKeep: true, elbow: true, chainDown: true, cane: false, reachFront: true, ...o });
const still = (x: number, y: number) => () => [x, y] as [number, number];
type Fr = { ft: number[]; k: number };
const frameOf = (id: string, x: number, y: number, h: number, z = 0): Fr => { const ft = proj(id, [x, y, z]), hd = proj(id, [x, y, z + h]); return { ft, k: (ft[1] - hd[1]) / 835 }; };
const toPic = (F: Fr, d: P2): P2 => [F.ft[0] + (d[0] - 300) * F.k, F.ft[1] + (d[1] - 985) * F.k];
const toDes = (F: Fr, q: P2): P2 => [(q[0] - F.ft[0]) / F.k + 300, (q[1] - F.ft[1]) / F.k + 985];
const pxm = (id: string, q: V3) => proj(id, q)[1] - proj(id, [q[0], q[1], q[2] + 1])[1];
const P = (id: string, q: V3): P2 => { const v = proj(id, q); return [v[0], v[1]]; };
const mixP = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const soft = (u: number) => 0.5 * clamp(u) + 0.5 * ease(u);
let SCR: Pen | null = null;
const SEED_OF = new Map<Outfit, number>([[BAKER, 131], [BOY, 137], [SIR_DIGSWORTH, 3], [BAKER2, 149], [SERJEANT, 151]]);
const handsOf = (o: Outfit, f: FrontOpts): P2[] => { if (!SCR) { const cv = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(600, 1000) : document.createElement("canvas"); SCR = new Pen(cv.getContext("2d") as CanvasRenderingContext2D); }
  bodyFront(SCR, o, { seed: SEED_OF.get(o) ?? 1, ...f }); return LAST_HANDS.map((q) => [q[0], q[1]] as P2); };
/** a point on an arc about a figure's shoulder (design space): angle a (deg; 0 right, 90 down, -90 up), r a share of the arm's length */
const arc = (o: Outfit, f: FrontOpts, i: number, a: number, r: number): P2 => { handsOf(o, f); const S = LAST_ARMS[i][0], L = LAST_REST[i], t = (a * Math.PI) / 180; return [S[0] + r * L * Math.cos(t), S[1] + r * L * Math.sin(t)]; };
const headOf = (o: Outfit, f: FrontOpts) => { handsOf(o, f); return { ...LAST_HEAD }; };
const handsPic = (F: Fr, o: Outfit, f: FrontOpts): P2[] => handsOf(o, f).map((q) => toPic(F, q));
/** a close-up arm in the toon's own style, from off the picture along the fixed direction dir (hand toward shoulder) to the hand h; s px per toon unit */
const toonArm = (g: CanvasRenderingContext2D, h: P2, dir: P2, s: number, jacket: string, tag: string) => { const p = new Pen(g), L = Math.hypot(dir[0], dir[1]) || 1, ux = dir[0] / L, uy = dir[1] / L, far: P2 = [h[0] + ux * 3000, h[1] + uy * 3000];
  p.stroke([far, h], 9 * s, "#e9e6f2"); p.stroke([far, h], 5.2 * s, mix(jacket, INK, 0.5)); p.dot(h[0], h[1], 5.5 * s); armlog(tag, [h]); };
/** redraw a figure's arms over a table top drawn after it, in the toon's own style (elbow included), inside a picture clip */
const armsOver = (g: CanvasRenderingContext2D, F: Fr, o: Outfit, f: FrontOpts, clip: P2[]) => { handsOf(o, f); const u = (2 * LAST_HEAD.a) / 100, p = new Pen(g);
  g.save(); g.beginPath(); clip.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.clip();
  for (const A of LAST_ARMS) { if (!A) continue; const c = armPath(A as [P2, P2, P2], true).map((q) => toPic(F, q)); p.stroke(c, 9 * u * F.k, "#e9e6f2"); p.stroke(c, 5.2 * u * F.k, mix(o.jacket, INK, 0.5)); const h = toPic(F, A[2]); p.dot(h[0], h[1], 5.5 * u * F.k); }
  g.restore(); };
/** v4: a close-up arm with a real elbow: shoulder S (it may lie off the picture), hand H, whole length L px; the elbow bends to the side nearer pref */
const closeArm = (g: CanvasRenderingContext2D, S: P2, H: P2, L: number, s: number, jacket: string, tag: string, pref: P2 = [0, 1]): P2 => {
  const d = Math.hypot(H[0] - S[0], H[1] - S[1]) || 1, bent = d < L * 0.985; let E: P2 = [(S[0] + H[0]) / 2, (S[1] + H[1]) / 2];
  if (bent) { const ux = (H[0] - S[0]) / d, uy = (H[1] - S[1]) / d; let nx = -uy, ny = ux; if (nx * pref[0] + ny * pref[1] < 0) { nx = -nx; ny = -ny; } const h = Math.sqrt((L / 2) ** 2 - (d / 2) ** 2); E = [E[0] + nx * h, E[1] + ny * h]; }
  const c = armPath([S, E, H], bent), p = new Pen(g); p.stroke(c, 9 * s, "#e9e6f2"); p.stroke(c, 5.2 * s, mix(jacket, INK, 0.5)); p.dot(H[0], H[1], 5.5 * s); armlog(tag, [H]); return E; };
/** v4: a figure drawn into a frame of its own in the picture (F: its foot point and scale), with what it holds drawn from its real hands */
const drawFig = (g: CanvasRenderingContext2D, F: Fr, o: Outfit, f: FrontOpts, talk = 0, hold?: (p: Pen, h: P2[]) => void, tag = "fig"): P2[] => {
  g.save(); g.translate(F.ft[0], F.ft[1]); g.scale(F.k, F.k); g.translate(-300, -985); const p = new Pen(g); setTalk(talk); bodyFront(p, o, { seed: SEED_OF.get(o) ?? 1, ...f }); setTalk(0);
  const hs = LAST_HANDS.map((q) => [q[0], q[1]] as P2), dr = (5.5 * 2 * LAST_HEAD.a) / 100; hold?.(p, hs); g.restore(); armlog(tag, hs.map((q) => toPic(F, q))); void dr; return hs; };
const handDot = () => (5.5 * 2 * LAST_HEAD.a) / 100;
/** the boy's little pile of stolen dough on the cloth in his lap (design space): n pieces */
const lapPile = (p: Pen, c: P2, n: number) => { p.ell(c[0], c[1], 58, 15, CLOTH, 3); for (let i = 0; i < n; i++) pinch(p, [c[0] - 26 + (i % 3) * 26, c[1] - 8 - Math.floor(i / 3) * 11], 11); };
/** the pieces in the boy's pile at time T (the film's): two before the film; each pinch adds one when his hand lets go over his lap */
const RELEASES = [1.75, 17.0, 17.9, 19.2, 20.1];
const pileAt = (T: number) => 2 + RELEASES.filter((x) => T >= x).length;
const glow = (g: CanvasRenderingContext2D, a = 0.3) => { const gr = g.createRadialGradient(-100, 1000, 50, -100, 1000, 1300); gr.addColorStop(0, `rgba(255,150,60,${a})`); gr.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); };

// ---- sizes, places ----
const SIRH = 1.78, BAKH = 1.74, BOYH = 1.25, B2H = 1.7, SERH = 1.9, FOLKH = 1.66;
const BX = 150.0, BY = 60.0;
const TX0 = BX - 0.4, TX1 = BX + 1.0, TY0 = BY + 0.05, TY1 = BY + 0.8, TZ = 0.85;
const topQuad = (id: string): P2[] => [P(id, [TX0, TY1, TZ]), P(id, [TX1, TY1, TZ]), P(id, [TX1, TY0, TZ]), P(id, [TX0, TY0, TZ])];
const seamAt = (id: string): P2 => onTop(topQuad(id), SEAM[0], SEAM[1]);
const SIR_DOUGH = 0.085;
/** Sir's dough after the pinches of F and G (each takes a quarter of it) */
const PIECES = [16.6, 17.5, 18.75, 19.65];
const doughR = (T: number) => SIR_DOUGH * Math.sqrt(1 - 0.18 * PIECES.filter((x) => T >= x).length);

// ---- A (0-2.6): under the table, from the floor: the underside across the top with its little door; beyond, the baker's legs; the boy on his
//      stool right under the hole, big and facing us: his hand slides the door, pinches the dough sagging through, and lays the piece on his lap ----
const UBPOSE = (o: Partial<FrontOpts> = {}) => stand({ mode: "sit", sitK: 1, facing: 0, ...o });
const stool = (g: CanvasRenderingContext2D, F: Fr) => { const hd = headOf(BOY, UBPOSE()), seat = 985 - 0.4 * hd.b, p = new Pen(g), a = toPic(F, [215, seat - 8]), b = toPic(F, [385, seat + 16]);
  p.poly([[a[0], a[1]], [b[0], a[1]], [b[0], b[1]], [a[0], b[1]]], WOOD, 5); for (const x of [235, 355]) { const t = toPic(F, [x, seat + 16]), u = toPic(F, [x + 16, 985]); p.poly([[t[0], t[1]], [u[0], t[1]], [u[0], u[1]], [t[0], u[1]]], WOOD_D, 4); } };
const lapOf = (): P2 => { const hd = headOf(BOY, UBPOSE()); return [292, 985 - 0.4 * hd.b - 34]; };
/** the boy's frame with his right shoulder right under the hole, his hand reaching up at 0.87 of his arm */
const boyFrame = (hole: P2, k: number, up = 0.8, side = 0.42, arm = 0): Fr => { handsOf(BOY, UBPOSE()); const S = LAST_ARMS[arm][0], L = LAST_REST[arm]; return { ft: [hole[0] + side * L * k - (S[0] - 300) * k, hole[1] + up * L * k - (S[1] - 985) * k], k }; };
const HOLE_A: P2 = [400, 1090], HW_A = 100, YFAR_A = 1330, A_K = 1.55;
const knobA = (open: number): P2 => [HOLE_A[0] - HW_A * 0.7 + open * HW_A * 2.05, HOLE_A[1]];
const handA = (t: number): P2 => { const F = boyFrame(HOLE_A, A_K), lap = toPic(F, [lapOf()[0], lapOf()[1] - 10]), k = knobA(lerp(0.25, 1, soft(t / 0.45))), up: P2 = [HOLE_A[0], HOLE_A[1] + HW_A * 0.3];
  return t < 0.5 ? k : t < 0.8 ? mixP(knobA(1), up, soft((t - 0.5) / 0.3)) : t < 1.2 ? up : t < 1.65 ? mixP(up, lap, soft((t - 1.2) / 0.45)) : t < 1.85 ? lap : t < 2.3 ? mixP(lap, up, soft((t - 1.85) / 0.45)) : up; };
const A: Shot = { id: "A", blur: 2, focus: 1.5, drift: [1.0, 1.03, 0, 0], capForce: 1720,
  actors: [{ o: BAKER, h: BAKH, seed: 131, sharp: false, at: still(BX + 0.45, BY + 1.3), f: (t) => stand({ facing: 0, expr: "whistle", reachL: arc(BAKER, stand({ facing: 0 }), 0, 100, 0.88), reachR: arc(BAKER, stand({ facing: 0 }), 1, 80 + 8 * Math.sin(t * 4), 0.88) }), rot: (t) => 2 * Math.sin(t * 2.5), talk: () => 0 }],
  over: (g, t) => { tableUnderP(g, YFAR_A, HOLE_A, HW_A, lerp(0.25, 1, soft(t / 0.45))); glow(g, 0.3); const F = boyFrame(HOLE_A, A_K), carry = t >= 1.2 && t < 1.75; stool(g, F);
    drawFig(g, F, BOY, UBPOSE({ expr: t < 1.2 ? "grin" : "smile_closed", look: -0.5, reachL: toDes(F, handA(t)), reachR: arc(BOY, UBPOSE(), 1, 80, 0.86), headTilt: 4 * Math.sin(t * 3) }), 0,
      (p, hs) => { lapPile(p, lapOf(), pileAt(t)); if (carry) pinch(p, [hs[0][0], hs[0][1] + 6], 12); p.dot(hs[0][0], hs[0][1], handDot()); }, "boyA"); } };

// ---- B (2.6-7.45): the bakehouse, wide: two townsfolk and Sir wait with bowls; the baker draws a loaf out of the oven on his long peel ----
const MOUTH: V3 = [BX - 1.3, BY + 0.76, 0.98];
const BAK3: [number, number] = [BX + 0.15, BY + 0.3];
const s3Pull = (t: number) => soft((t - 0.35) / 1.1);
const s3Geo = () => { const F = frameOf("B", BAK3[0], BAK3[1], BAKH), M = toDes(F, P("B", MOUTH)); handsOf(BAKER, stand({ facing: -1 })); const S = LAST_ARMS[0][0], L = LAST_REST[0], d0 = Math.hypot(M[0] - S[0], M[1] - S[1]); return { F, M, S, L, ux: (M[0] - S[0]) / d0, uy: (M[1] - S[1]) / d0 }; };
const s3Targets = (t: number): [P2, P2] => { const q = s3Geo(), gIn: P2 = [q.S[0] + q.ux * 0.92 * q.L, q.S[1] + q.uy * 0.92 * q.L], k = 0.45 * q.L * s3Pull(t), front: P2 = [gIn[0] - q.ux * k, gIn[1] - q.uy * k]; return [front, [front[0] - q.ux * 0.45 * q.L, front[1] - q.uy * 0.45 * q.L]]; };
const PEEL_LEN = () => { const q = s3Geo(), [, back] = s3Targets(0), rx = (0.32 * pxm("B", MOUTH)) / q.F.k; return Math.hypot(q.M[0] - back[0], q.M[1] - back[1]) - 0.75 * rx; };      /* (the blade and loaf start at the mouth's rim, half out) */
const B: Shot = { id: "B", blur: 1.4, focus: 3, drift: [1.0, 1.04, 0, 0], capY: 260,
  actors: [
    ...([[149.58, 59.4, 2]] as [number, number, number][]).map(([x, y, i]): Actor => ({ o: folk(i), h: FOLKH - 0.03 * i, seed: 200 + 7 * i, sharp: true, at: still(x, y),
      f: (t) => stand({ facing: 1, expr: t > 1.3 && i === 2 ? "sniff" : "smile", look: 0.6, headTilt: 5 * Math.sin(t * 2.6 + i), reachL: arc(folk(i), stand({ facing: 1 }), 0, 75, 0.88), reachR: arc(folk(i), stand({ facing: 1 }), 1, 105, 0.88) }),
      rot: (t) => 2 * Math.sin(t * 2.2 + i), hold: (p, h) => bowl(p, [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 - 12], 120, 1) })),
    { o: SIR_DIGSWORTH, h: SIRH, seed: 3, sharp: true, at: still(149.0, 58.9), f: (t) => { const u = soft((t - 2.9) / 0.4); return stand({ facing: 1, expr: u > 0.5 ? "smile" : "neutral", look: 0.5, reachR: arc(SIR_DIGSWORTH, stand({ facing: 1 }), 1, lerp(95, 40, u), 0.88), reachL: arc(SIR_DIGSWORTH, stand({ facing: 1 }), 0, 100, 0.88) }); },
      hold: (p, h) => bowl(p, [h[1][0], h[1][1] - 8], 110, 1) },
    { o: BAKER, h: BAKH, seed: 131, sharp: true, at: still(BAK3[0], BAK3[1]), f: (t) => { const [a, b] = s3Targets(t); return stand({ facing: -1, expr: t > 1.5 ? "grin" : "neutral", look: t > 1.6 ? 0.7 : -0.9, reachL: a, reachR: b }); },
      hold: (p, h) => { const q = s3Geo(), dx = h[0][0] - h[1][0], dy = h[0][1] - h[1][1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, a = (Math.atan2(uy, ux) * 180) / Math.PI, L = PEEL_LEN(), rx = (0.32 * pxm("B", MOUTH)) / q.F.k, ry = rx * 0.8, g = p.g;
        g.save(); g.beginPath(); g.rect(-5000, -5000, 10000, 10000); g.ellipse(q.M[0], q.M[1], rx, ry, 0, 0, 2 * Math.PI); g.clip("evenodd");
        peel(p, [h[1][0] - ux * 30, h[1][1] - uy * 30], a, L - 60, 1); const blade: P2 = [h[1][0] + ux * (L + 15), h[1][1] + uy * (L + 15)]; loaf(p, [blade[0], blade[1] - 18], 0.75); g.restore(); } }] };

// ---- C (7.45-10.15): at the table: Sir tips the dough out of his uncovered bowl onto the seam; the baker grins, whistles and rubs his hands ----
const SIR4: [number, number] = [BX - 0.25, BY - 0.15], BAK4: [number, number] = [BX + 0.4, BY + 1.12];
const s4Tip = (t: number) => soft((t - 0.9) / 0.35) * (1 - soft((t - 1.6) / 0.35));
const s4Pose = (t: number): FrontOpts => { const F = frameOf("C", SIR4[0], SIR4[1], SIRH), s = toDes(F, seamAt("C")), pose = stand({ facing: 1 }), rest = arc(SIR_DIGSWORTH, pose, 1, 40, 0.9), over: P2 = [s[0] - 30, s[1] - 45];
  const bowlH = t < 0.6 ? rest : t < 1.6 ? mixP(rest, over, soft((t - 0.6) / 0.3)) : mixP(over, rest, soft((t - 1.6) / 0.35));
  return stand({ facing: 1, expr: t < 1.7 ? "smile" : "neutral", look: 0.6, reachR: bowlH, reachL: arc(SIR_DIGSWORTH, pose, 0, 105, 0.88), headTilt: t > 1.8 ? 4 * Math.sin((t - 1.8) * 7) : 0 }); };
const bakerPose4 = (t: number): FrontOpts => { const rub = t > 1.3 ? Math.sin((t - 1.3) * 10) * 22 : 0; return stand({ facing: 0, expr: t < 1.3 ? "grin" : "whistle", look: -0.7, headTilt: 5 * Math.sin(t * 5), reachL: [250 + rub, 640], reachR: [350 - rub, 640] }); };
const LEAVES = 1.1;
const C: Shot = { id: "C", blur: 1.4, focus: 2.2, drift: [1.0, 1.04, 0, 0], capY: 260, under: (g) => { const q = topQuad("C"); tableTop(g, q, pxm("C", [TX0, TY0, TZ]) * 0.05, true); const p = new Pen(g);
    const l0 = P("C", [TX0, TY0, TZ]), r0 = P("C", [TX1, TY0, TZ]), l1 = P("C", [TX0, TY0 - 0.01, 0.38]), r1 = P("C", [TX1, TY0 - 0.01, 0.38]), th = pxm("C", [TX0, TY0, TZ]) * 0.05; p.poly([[l0[0], l0[1] + th], [r0[0], r0[1] + th], r1, l1], CLOTH, 6); for (const x of [TX0 + 0.06, TX1 - 0.1]) { const a = P("C", [x, TY0 + 0.04, 0.38]), b = P("C", [x, TY0 + 0.04, 0]), w = pxm("C", [x, TY0, 0.2]) * 0.06; p.poly([a, [a[0] + w, a[1]], [b[0] + w, b[1]], b], WOOD_D, 5); } },
  actors: [
    { o: BAKER, h: BAKH, seed: 131, sharp: true, at: still(BAK4[0], BAK4[1]), clip: () => { const q = topQuad("C"); return [[0, 0], [1080, 0], [1080, q[1][1]], q[1], q[0], [0, q[0][1]]]; }, f: bakerPose4, talk: () => 0 },
    { o: SIR_DIGSWORTH, h: SIRH, seed: 3, sharp: true, at: still(SIR4[0], SIR4[1]), talk: (t) => talkOf(["s3"], t + 7.45), f: s4Pose,
      hold: (p, h, t) => { const tip = s4Tip(t); p.g.save(); p.g.translate(h[1][0], h[1][1] - 6); p.g.rotate((-75 * tip * Math.PI) / 180); bowl(p, [0, 0], 120, 0, t >= LEAVES); p.g.restore(); } }],
  over: (g, t) => { const s = seamAt("C"), r = SIR_DOUGH * pxm("C", [BX, BY + 0.4, TZ]);
    if (t >= LEAVES) { const F = frameOf("C", SIR4[0], SIR4[1], SIRH), b = handsPic(F, SIR_DIGSWORTH, s4Pose(LEAVES))[1], u = soft((t - LEAVES) / 0.14); dough(new Pen(g), mixP([b[0] + 20, b[1] - 20], s, u), r, u > 0.95 ? 0.2 : 0); }
    const q = topQuad("C"); armsOver(g, frameOf("C", BAK4[0], BAK4[1], BAKH), BAKER, bakerPose4(t), [q[0], q[1], [q[2][0], q[2][1] + 200], [q[3][0], q[3][1] + 200]]); } };

// ---- D (10.15-12.8): straight down onto the table: the baker leans over from the far side (his capped head and shoulders at the top), his hands
//      come down with the elbows out and slap the dough onto the bold seam; flour puffs; he kneads ----
const D_C: P2 = [540, 1180], D_R = 200;
const D: Shot = { id: "D", blur: 0, focus: 1, drift: [1.0, 1.04, 0, 0], actors: [], capForce: 1720, over: (g, t) => { const p = new Pen(g);
  g.fillStyle = WOOD; g.fillRect(0, 0, 1080, 1920); for (let i = 0; i < 9; i++) p.stroke([[-20, 120 + 230 * i], [1100, 120 + 230 * i + 6]], 4, WOOD_D);
  g.save(); g.globalAlpha = 0.9; p.poly([[D_C[0] - 330, D_C[1] - 330], [D_C[0] + 330, D_C[1] - 330], [D_C[0] + 330, D_C[1] + 330], [D_C[0] - 330, D_C[1] + 330]], null, 7); g.restore();      /* (the trapdoor's seam: a bold square round the dough) */
  const down = soft((t - 0.2) / 0.28), squash = t < 0.48 ? 0 : 0.3 - 0.1 * soft((t - 0.6) / 0.4); dough(p, D_C, D_R, squash);
  if (t > 0.5 && t < 1.0) { g.save(); g.translate(D_C[0], D_C[1] - 80); g.scale(1.1, 1.1); g.translate(-150, -180); fxPuff(p, (t - 0.5) / 0.5); g.restore(); }
  p.ell(540, 330, 360, 170, mix(BAKER.jacket, INK, 0.1), 6); p.ell(540, 250, 175, 150, "#f4f1e8", 6); p.arc(540, 250, 125, 100, 20, 160, 4, "#d8d2c4");      /* (his shoulders and his coif, seen from above) */
  for (const sd of [-1, 1]) { const kn = t > 0.8 ? 40 * Math.sin((t - 0.8) * 9 + sd * 1.3) * soft((t - 0.8) / 0.35) : 0, spread = lerp(120, 0, down);
    const H: P2 = [D_C[0] + sd * (D_R * 0.92 + spread), D_C[1] - D_R * 0.15 + kn - lerp(60, 0, down)], S: P2 = [540 + sd * 290, 400];
    closeArm(g, S, H, 1.05 * Math.hypot(D_C[0] + sd * D_R * 0.92 - S[0], D_C[1] - S[1]), 6.5, BAKER.jacket, `bkD${sd}`, [sd, 0]); } } };

// ---- E (12.8-15.5): the table from the front, low: the cloth to the floor; the boy lifts its hem from inside with his hand, grins, finger to
//      his lips, and lets it fall ----
const UB7: [number, number] = [BX + 0.3, BY + 0.45];
const eLift = (t: number) => soft((t - 0.15) / 0.45) * (1 - soft((t - 2.2) / 0.4));
const eHem = (x: number) => { const l1 = P("E", [TX0, TY0 - 0.01, 0.04]), r1 = P("E", [TX1, TY0 - 0.01, 0.04]); return lerp(l1[1], r1[1], (x - l1[0]) / (r1[0] - l1[0])); };
const eReach = (t: number): P2 => { const F = frameOf("E", UB7[0], UB7[1], BOYH), pose = UBPOSE(); handsOf(BOY, pose); const hd = headOf(BOY, pose), top: P2 = [hd.x + 0.15 * hd.a, hd.y - hd.b - 40], tp = toPic(F, top), base: P2 = [tp[0], eHem(tp[0])];
  return toDes(F, mixP(base, tp, eLift(t))); };
const ePose = (t: number): FrontOpts => { const pose = UBPOSE(), hd = headOf(BOY, pose), lips: P2 = [hd.x - 4, hd.y + hd.b * 0.5], sh = t > 0.9 && t < 2.0 ? soft((t - 0.9) / 0.3) * (1 - soft((t - 1.7) / 0.3)) : 0;
  return UBPOSE({ expr: t < 1.0 ? "grin" : "smile_closed", reachR: eReach(t), reachL: mixP(arc(BOY, pose, 0, 105, 0.86), lips, sh), headTilt: 5 * Math.sin(t * 3) }); };
const E: Shot = { id: "E", blur: 1.4, focus: 1.4, drift: [1.0, 1.04, 0, 0], capY: 260,
  under: (g) => { const p = new Pen(g), th = pxm("E", [TX0, TY0, TZ]) * 0.05, l0 = P("E", [TX0, TY0, TZ]), r0 = P("E", [TX1, TY0, TZ]), l1 = P("E", [TX0, TY0 - 0.01, 0.0]), r1 = P("E", [TX1, TY0 - 0.01, 0.0]);
    p.poly([[l0[0], l0[1] + th], [r0[0], r0[1] + th], r1, l1], "#2a1a10", 0); stool(g, frameOf("E", UB7[0], UB7[1], BOYH)); },
  actors: [{ o: BOY, h: BOYH, seed: 137, sharp: true, at: still(UB7[0], UB7[1]), f: ePose, talk: () => 0, hold: (p, h, t) => { lapPile(p, lapOf(), pileAt(t + 12.8)); void h; } }],
  over: (g, t) => { const q = topQuad("E"), th = pxm("E", [TX0, TY0, TZ]) * 0.05; tableTop(g, q, th, true); const p = new Pen(g), l0 = P("E", [TX0, TY0, TZ]), r0 = P("E", [TX1, TY0, TZ]), l1 = P("E", [TX0, TY0 - 0.01, 0.04]), r1 = P("E", [TX1, TY0 - 0.01, 0.04]);
    const F = frameOf("E", UB7[0], UB7[1], BOYH), hand = handsPic(F, BOY, ePose(t))[1], lift = eLift(t), W = 0.36 * (r1[0] - l1[0]);
    const pk: P2 = lift > 0.02 ? [hand[0], hand[1] + 4] : [hand[0], eHem(hand[0])];
    const eh = (x: number) => eHem(x), up = (u: number): P2 => [pk[0] + u * W, lerp(eh(pk[0] + u * W), pk[1], Math.cos((u * Math.PI) / 2) ** 0.6)];
    p.poly([[l0[0], l0[1] + th], [r0[0], r0[1] + th], r1, ...[1, 0.8, 0.6, 0.4, 0.2, 0, -0.2, -0.4, -0.6, -0.8, -1].map(up), l1], CLOTH, 6);      /* (the cloth: its hem held up by his own hand, from inside) */
    if (lift > 0.02) p.dot(hand[0], hand[1], 5.5 * ((2 * headOf(BOY, UBPOSE()).a) / 100) * F.k); } };

// ---- F (15.5-18.3): extreme close-up of the hole from below: the boy's forearm comes up from below (the elbow out of the picture), slides the
//      door on "opened", pinches twice; each piece goes down out of the picture to his lap ----
const HOLE_F: P2 = [540, 760], HW_F = 230;
const knobF = (open: number): P2 => [HOLE_F[0] - HW_F * 0.7 + open * HW_F * 2.05, HOLE_F[1]];
const handF = (T: number): P2 => { const up: P2 = [HOLE_F[0], HOLE_F[1] + HW_F * 0.3], down: P2 = [HOLE_F[0] - 60, 2150];
  if (T < 16.45) return knobF(soft((T - 16.05) / 0.4)); if (T < 16.5) return knobF(1);
  const cyc = (g0: number) => (T < g0 ? null : T < g0 + 0.4 ? mixP(up, down, soft((T - g0) / 0.4)) : T < g0 + 0.85 ? mixP(down, up, soft((T - g0 - 0.45) / 0.4)) : null);
  if (T < 16.6) return mixP(knobF(1), up, soft((T - 16.45) / 0.15)); return cyc(16.6) ?? cyc(17.5) ?? up; };
const F: Shot = { id: "F", blur: 3, focus: 1, drift: [1.0, 1.06, 0, 0], capForce: 1720, actors: [],
  over: (g, t) => { const T = t + 15.5; glow(g, 0.15); tableUnderP(g, 1350, HOLE_F, HW_F, soft((T - 16.05) / 0.4)); glow(g, 0.3); const h = handF(T);
    closeArm(g, [-120, 2900], h, 2 * 1250, 15, BOY.jacket, "boyF", [-1, 0.3]); if (PIECES.some((x) => T >= x && T < x + 0.4)) pinch(new Pen(g), [h[0], h[1] + 24], 44); } };

// ---- G (18.3-20.95): the table's front at table height, the cloth short: on the top the dough shrinks as a piece goes through the hole, twice;
//      below the hem the boy on his stool, his arm up behind the cloth to the hole; his hand comes down with each piece to his lap - the cause in the
//      same picture; "...Bit more." ----
const HEM_G = 0.62;
const gHole = (): P2 => { const F = frameOf("G", UB7[0], UB7[1], BOYH); return toDes(F, P("G", [BX + 0.05, BY + 0.5, 0.84])); };
const gHand = (T: number): P2 => { const lap: P2 = [lapOf()[0], lapOf()[1] - 10], up = gHole(), seg = (a: number, b: number, from: P2, to: P2) => mixP(from, to, soft((T - a) / (b - a)));
  return T < 18.75 ? up : T < 19.2 ? seg(18.75, 19.2, up, lap) : T < 19.3 ? lap : T < 19.65 ? seg(19.3, 19.65, lap, up) : T < 20.1 ? seg(19.65, 20.1, up, lap) : T < 20.2 ? lap : seg(20.2, 20.6, lap, up); };
const gCarry = (T: number) => (T >= 18.75 && T < 19.2) || (T >= 19.65 && T < 20.1);
const G: Shot = { id: "G", blur: 1.6, focus: 1.6, drift: [1.0, 1.04, 0, 0], capY: 260,
  under: (g) => { const p = new Pen(g), l0 = P("G", [TX0, TY0, TZ]), r0 = P("G", [TX1, TY0, TZ]), l1 = P("G", [TX0, TY0, 0.0]), r1 = P("G", [TX1, TY0, 0.0]); p.poly([l0, r0, r1, l1], "#2a1a10", 0); stool(g, frameOf("G", UB7[0], UB7[1], BOYH)); },
  actors: [{ o: BOY, h: BOYH, seed: 137, sharp: true, at: still(UB7[0], UB7[1]), talk: (t) => talkOf(["w7"], t + 18.3), f: (t) => UBPOSE({ expr: "grin", reachR: gHand(t + 18.3), reachL: arc(BOY, UBPOSE(), 0, 100, 0.86) }),
    hold: (p, h, t) => { const T = t + 18.3; lapPile(p, lapOf(), pileAt(T)); if (gCarry(T)) pinch(p, [h[1][0], h[1][1] + 6], 12); p.dot(h[1][0], h[1][1], handDot()); } }],
  over: (g, t) => { const T = t + 18.3, q = topQuad("G"), th = pxm("G", [TX0, TY0, TZ]) * 0.05, p = new Pen(g); tableTop(g, q, th, true);
    const s = seamAt("G"), R = doughR(T) * pxm("G", [BX, BY + 0.4, TZ]), sag = PIECES.some((x) => T >= x - 0.25 && T < x) ? 0.25 : 0; dough(p, [s[0], s[1] - R * 0.2], R, sag);
    const l0 = P("G", [TX0, TY0, TZ]), r0 = P("G", [TX1, TY0, TZ]), l1 = P("G", [TX0, TY0, HEM_G]), r1 = P("G", [TX1, TY0, HEM_G]); p.poly([[l0[0], l0[1] + th], [r0[0], r0[1] + th], r1, l1], CLOTH, 6);
    for (const x of [TX0 + 0.04, TX1 - 0.08]) { const a = P("G", [x, TY0, HEM_G]), b = P("G", [x, TY0, 0]), w = pxm("G", [x, TY0, 0.2]) * 0.06; p.poly([a, [a[0] + w, a[1]], [b[0] + w, b[1]], b], WOOD_D, 5); } } };

// ---- H (20.95-22.85): before the bakery: both hands hold the tiny loaf; his brows go up and the monocle drops on its chain ----
const SIR11: [number, number] = [199.3, -1.6];
const H: Shot = { id: "H", blur: 2, focus: 3, bright: 1.35, drift: [1.0, 1.05, 0, 0], capY: 260,
  under: (g) => { const c = P("H", [199.0, 4.05, 2.55]), k = pxm("H", [199.0, 4.05, 2.5]) / 160; bakerySign(new Pen(g), c, k); },
  actors: [{ o: SIR_DIGSWORTH, h: SIRH, seed: 3, sharp: true, at: still(SIR11[0], SIR11[1]), talk: (t) => talkOf(["s8"], t + 20.95),
    f: (t) => { const pose = stand({ facing: 0 }); handsOf(SIR_DIGSWORTH, pose); const S0 = LAST_ARMS[0][0], S1 = LAST_ARMS[1][0], L = LAST_REST[0], cx = (S0[0] + S1[0]) / 2, cy = S0[1] + 0.32 * L, lift = 10 * Math.sin(t * 3), l: P2 = [cx - 0.15 * L, cy], r: P2 = [cx + 0.15 * L, cy];
      return stand({ facing: 0, expr: t < 0.5 ? "neutral" : "doubt", reachL: [l[0], l[1] - lift], reachR: [r[0], r[1] - lift], monocleDrop: soft((t - 0.55) / 0.2), monocleSwing: t > 0.75 ? 7 * Math.sin((t - 0.75) * 9) * Math.exp(-(t - 0.75) * 2.2) : 0, headTilt: t > 1.0 ? 4 * Math.sin((t - 1.0) * 6) : 0 }); },
    hold: (p, h) => tinyLoaf(p, [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 - 12], 0.85) }] };

// ---- I (22.85-25.0): the serjeant in the open doorway raises his mace; the baker freezes mid-whistle and his hands fly up through the sides ----
const DH: V3 = [BX - 2.5, BY - 0.4, 0], DW = 1.0, DT = 2.1;
const drawOpenDoor = (g: CanvasRenderingContext2D, id: string) => { const q = [P(id, [DH[0] + 0.03, DH[1], DT]), P(id, [DH[0] + 0.03, DH[1] + DW, DT]), P(id, [DH[0] + 0.03, DH[1] + DW, 0]), P(id, [DH[0] + 0.03, DH[1], 0])], p = new Pen(g);
  p.poly(q, "#6a4628", 6); for (let i = 1; i < 5; i++) { const u = i / 5; p.stroke([mixP(q[0], q[1], u), mixP(q[3], q[2], u)], 3, "#4a2e16"); } for (const u of [0.22, 0.78]) p.stroke([mixP(q[0], q[3], u), mixP(q[1], q[2], u)], 9, "#3a3a40"); };
const DOORWAY: [number, number] = [BX - 2.25, BY - 0.95], BAK12: [number, number] = [BX - 0.8, BY + 0.15];
const I: Shot = { id: "I", blur: 1.4, focus: 2.5, drift: [1.2, 1.25, 0, 0, -20, -40], capY: 260, under: (g) => drawOpenDoor(g, "I"),
  actors: [
    { o: SERJEANT, h: SERH, seed: 151, sharp: true, at: still(DOORWAY[0], DOORWAY[1]), f: (t) => { const pose = stand({ facing: 1 }), u = soft((t - 0.05) / 0.3); return stand({ facing: 1, expr: "stern", reachR: arc(SERJEANT, pose, 1, lerp(75, -25, u), 0.92), reachL: arc(SERJEANT, pose, 0, 105, 0.88) }); },
      rot: (t) => 2 * Math.sin(t * 3), hold: (p, h, t) => mace(p, h[1], lerp(0, 25, soft((t - 0.05) / 0.3)), 0.9) },
    { o: BAKER, h: BAKH, seed: 131, sharp: true, at: still(BAK12[0], BAK12[1]), f: (t) => { const pose = stand({ facing: -1 }), u = soft((t - 0.3) / 0.3); return stand({ facing: -1, expr: t < 0.3 ? "whistle" : "shock", look: -1, reachL: arc(BAKER, pose, 0, lerp(100, 200, u), 0.9), reachR: arc(BAKER, pose, 1, lerp(80, -20, u), 0.9) }); },
      rot: (t) => (t > 0.3 ? -3 * soft((t - 0.3) / 0.3) : 0), talk: () => 0 }] };

// ---- J (25.0-27.45): nine whole tables on the cart; the serjeant taps each with his mace's head and its number shows on the table itself ----
const CART: V3 = [203.0, 0.95, 0.95], SER14: [number, number] = [201.6, 0.4];
const cartW = () => pxm("J", CART) * 1.4;
const TAP0 = 0.25, TAPD = 0.22;
const tapI = (t: number) => Math.min(8, Math.max(0, Math.floor((t - TAP0 + TAPD / 2) / TAPD)));
const MACE_A = 80, MACE_L = 214 * 0.9;
const jHand = (t: number): P2 => { const F = frameOf("J", SER14[0], SER14[1], SERH), i = tapI(t), e = toDes(F, stackEdge(P("J", CART), cartW(), i)), ph = ((t - TAP0) / TAPD) % 1, back = t < TAP0 - 0.1 ? 1 : 0.5 - 0.5 * Math.cos(ph * Math.PI * 2);
  const a = (MACE_A * Math.PI) / 180, tip: P2 = [e[0] - 16 * back, e[1]]; return [tip[0] - Math.sin(a) * MACE_L, tip[1] + Math.cos(a) * MACE_L]; };
const J: Shot = { id: "J", blur: 2, focus: 5, drift: [1.0, 1.04, 0, 0], capY: 260,
  under: (g, t) => { const c = P("J", CART), w = cartW(); cart(g, c, w, 9); const n = t < TAP0 - 0.04 ? 0 : tapI(t + 0.04) + 1;
    g.save(); g.font = `bold ${Math.round(w * 0.075)}px Arial Black, Arial`; g.textAlign = "center"; g.textBaseline = "middle";
    if (n > 0) { const e = stackEdge(c, w, n - 1), x = Math.min(1000, e[0] + w * 0.62), y = e[1] - w * 0.1, pop = 1 + 0.25 * Math.max(0, 1 - ((t - TAP0) % TAPD) / 0.08); g.font = `bold ${Math.round(150 * pop)}px Arial Black, Arial`;
      g.lineWidth = 14; g.strokeStyle = INK; g.strokeText(String(n), x, y); g.fillStyle = "#fff6d8"; g.fillText(String(n), x, y); } g.restore(); },      /* (v4: the count so far, large beside the table just tapped, readable on a phone) */
  actors: [{ o: SERJEANT, h: SERH, seed: 151, sharp: true, at: still(SER14[0], SER14[1]), f: (t) => stand({ facing: 1, expr: "stern", look: 0.8, reachR: jHand(t), reachL: arc(SERJEANT, stand({ facing: 1 }), 0, 105, 0.88) }),
    hold: (p, h) => mace(p, h[1], MACE_A, 0.9) }] };

// ---- the pillory (K, L, N): wooden frames; the arms come forward through the board, the hands through the rings; dough on a string ----
const PIL = [[204.2, -0.7], [205.6, 0.5]] as [number, number][];
const neckOf = (o: Outfit) => { const hd = headOf(o, stand({ facing: 0 })); return hd.y + hd.b + 14; };
const HX = 140;
const pilloried = (i: number, o: Outfit, seed: number, h: number, ex: (t: number) => Partial<FrontOpts>, swing: (t: number) => number = () => 0, talk?: (t: number) => number): Actor => ({ o, h, seed, sharp: true, at: still(PIL[i][0], PIL[i][1]), talk,
  f: (t) => { const y = neckOf(o); return stand({ facing: 0, reachL: [300 - HX, y], reachR: [300 + HX, y], ...ex(t) }); },
  hold: (p, _h, t) => { const y = neckOf(o); pilloryFrame(p, [300, y], 430, HX); const d: P2 = [300 + swing(t), y + 150]; p.stroke([[272, y + 26], d], 5, "#8a6a3a"); p.stroke([[328, y + 26], d], 5, "#8a6a3a"); dough(p, d, 58); } });
const JEER: [number, number] = [204.35, -1.2];
const K: Shot = { id: "K", blur: 2, focus: 5, drift: [1.06, 1.12, 0, -160], capY: 260,
  actors: [pilloried(0, BAKER, 131, BAKH, (t) => ({ expr: "nervous", look: Math.sin(t * 1.3) * 0.8, headTilt: 4 * Math.sin(t * 2.1) }), (t) => 5 * Math.sin(t * 2.4)), pilloried(1, BAKER2, 149, B2H, (t) => ({ expr: "pained", headTilt: 5 * Math.sin(t * 1.7) }), (t) => 4 * Math.sin(t * 2.0 + 1)),
    { o: folk(5), h: FOLKH, seed: 241, sharp: true, at: still(JEER[0], JEER[1]), f: (t) => { const k = Math.sin(t * 3.2), pose = stand({ facing: -1 }); return stand({ facing: -1, expr: k > 0 ? "laugh" : "grin", headTilt: 8 * k, reachL: arc(folk(5), pose, 0, 192 - 10 * k, 0.94), reachR: arc(folk(5), pose, 1, 90, 0.88) }); }, rot: (t) => 3 * Math.sin(t * 3.2) }] };
const L: Shot = { id: "L", blur: 2, focus: 5, drift: [1.0, 1.05, 0, 0], capY: 260,
  actors: [pilloried(0, BAKER, 131, BAKH, (t) => ({ expr: "nervous", look: t < 1.0 ? 0.8 : Math.sin(t * 4) > 0 ? 0.8 : -0.8, headTilt: 6 * Math.sin(t * 3.4) }), (t) => (t > 0.6 ? 5 * Math.sin((t - 0.6) * 6) * Math.exp(-(t - 0.6) * 1.5) : 0), (t) => talkOf(["d11"], t + 32.35)), pilloried(1, BAKER2, 149, B2H, (t) => ({ expr: "pained", headTilt: 4 * Math.sin(t * 2) }))],
  over: (g, t) => { const Fb = frameOf("L", PIL[0][0], PIL[0][1], BAKH), y = neckOf(BAKER), d = toPic(Fb, [300, y + 150]), into = soft(t / 0.5), hand: P2 = [lerp(1160, Math.min(930, d[0] + 80 * Fb.k), into), d[1] - 20 * Fb.k];
    closeArm(g, [1250, 2150], hand, 1.12 * Math.hypot(1250 - Math.min(930, d[0] + 80 * Fb.k), 2150 - d[1]), 2 * Fb.k, SIR_DIGSWORTH.jacket, "sirL", [0, 1]); g.save(); g.translate(hand[0], hand[1] - 16 * Fb.k); g.scale(Fb.k, Fb.k); tinyLoaf(new Pen(g), [0, 0], 0.85); g.restore();
    const hd = headOf(BAKER, stand({ facing: 0 })), u = (t * 0.9) % 1, sw = toPic(Fb, [hd.x + hd.a * 0.75, hd.y - hd.b * 0.2 + hd.b * 0.9 * u]); new Pen(g).ell(sw[0], sw[1], 9 * Fb.k, 13 * Fb.k, "#9fd4ff", 3); } };
const N: Shot = { id: "N", blur: 2, focus: 5, drift: [1.0, 1.03, 0, 0], capY: 1700,
  actors: [pilloried(0, BAKER, 131, BAKH, (t) => { const s = soft(t / 2.3); return { expr: s > 0.6 ? "dazed" : "nervous", headTilt: -16 * s + 3 * Math.sin(t * 2), look: -0.4 * s }; }, (t) => 3 * Math.sin(t * 2))],
  over: (g, t) => { const u = clamp(t / 2.5), a = u < 0.5 ? 0.0 : 0.14 * soft((u - 0.5) / 0.5); g.fillStyle = `rgba(255,140,60,${a.toFixed(3)})`; g.fillRect(0, 0, 1080, 1920); } };

// ---- M (35.15-37.0): the city's record, close: written lines under ASSISA PANIS; the clerk's finger runs down and taps twice ----
const M: Shot = { id: "M", blur: 2, focus: 1, drift: [1.0, 1.03, 0, 0], actors: [], capForce: 1720, over: (g, t) => { g.fillStyle = "#5a3a22"; g.fillRect(0, 0, 1080, 1920); const p = new Pen(g);
  for (let i = 0; i < 14; i++) p.stroke([[0, 140 * i + 30], [1080, 140 * i]], 3, "#4a2e16");
  const c: P2 = [540, 1520], w = 545; p.ell(860, 660, 70, 26, "#2a2a30", 5); p.poly([[800, 660], [920, 660], [905, 560], [815, 560]], "#2a2a30", 5); p.stroke([[880, 560], [990, 300]], 5, "#f4f1e8"); p.poly([[180, 700], [240, 700], [240, 480], [180, 480]], "#efe2c2", 5); p.ell(210, 455, 14, 26, "#ffcf5a", 3); recordBook(g, c, w); for (let i = 2; i < 11; i++) { const a = bookLine(c, w, i, 0.08), b = bookLine(c, w, i, 0.92); for (let x = a[0]; x < b[0] - 20; x += 26) p.stroke([[x, a[1] - 8], [x + 8, a[1] - 18], [x + 14, a[1] - 6], [x + 22, a[1] - 14]], 3, "#3a2a1e"); }
  const line = t < 1.0 ? lerp(2, 7, soft(t / 0.9)) : 7, tap = [1.05, 1.4].reduce((m, t0) => Math.max(m, t >= t0 && t < t0 + 0.2 ? 40 * Math.sin((Math.PI * (t - t0)) / 0.2) : 0), 0)      /* (two taps: the finger lands at 1.25 and 1.6) */, f = bookLine(c, w, line, 0.1); closeArm(g, [1400, f[1] + 420], [f[0], f[1] - 4 - tap], 2 * 560, 7, "#2a2a34", "clerk", [0, 1]); } };

// ---- O (39.5-41.3): the city gate from outside: the baker large in the arch, London's street behind him; he looks back, waves, and turns away ----
const BAK21: [number, number] = [155.95, 0.1];
const O: Shot = { id: "O", blur: 1.6, focus: 2.4, drift: [1.0, 1.04, 0, 0], capY: 260,
  actors: [{ o: BAKER, h: BAKH, seed: 131, sharp: true, at: still(BAK21[0], BAK21[1]), f: (t) => { const turn = t > 1.05, pose = stand({ facing: turn ? -1 : 1 }), wv = soft((t - 0.25) / 0.2) * (1 - soft((t - 0.85) / 0.2));
      return stand({ facing: turn ? -1 : 1, expr: t < 0.6 ? "pained" : "nervous", look: turn ? -1 : 1, headTilt: 7 * Math.sin(t * 3.1), reachL: arc(BAKER, pose, 0, 100, 0.9), reachR: mixP(arc(BAKER, pose, 1, 80, 0.9), arc(BAKER, pose, 1, -45 + 15 * Math.sin((t - 0.25) * 12), 0.9), wv) }); },
    rot: (t) => 2 * Math.sin(t * 2.4), hold: (p, h) => bundle(p, [h[0][0], h[0][1] + 4], 1) }] };

// ---- P (41.3-45.45): Sir at the end of his own table, turned toward it: he holds the tiny loaf up and frowns; then he bends at the waist - the
//      upper body turning about the fixed hip, drawn in two parts with the joint covered - his head going down under the table's top board ----
const P_FR: Fr = { ft: [760, 1585], k: 1.02 };
const P_TOP = 1150, P_X0 = 40, P_X1 = 575;
const bendP = (t: number) => soft((t - 1.85) / 0.75) + 0.03 * Math.sin((t - 2.6) * 5) * soft((t - 2.6) / 0.3);
const pPose = (t: number): FrontOpts => { const pose = stand({ facing: -1 }); handsOf(SIR_DIGSWORTH, pose); const S0 = LAST_ARMS[0][0], L = LAST_REST[0];
  return stand({ facing: -1, expr: t < 1.0 ? "neutral" : t < 1.9 ? "doubt" : "smile", look: -0.8, reachL: t < 1.7 ? [S0[0] - 0.35 * L, S0[1] - 0.75 * L + 8 * Math.sin(t * 4)] : mixP([S0[0] - 0.35 * L, S0[1] - 0.75 * L], [S0[0] - 0.86 * L, S0[1] + 0.12 * L], soft((t - 1.7) / 0.5)),      /* (bent over, the loaf hand hangs toward the floor) */
    reachR: arc(SIR_DIGSWORTH, pose, 1, 100, 0.88), headTilt: t < 1.7 ? 4 * Math.sin(t * 4) : 0 }); };
const P_: Shot = { id: "P", blur: 1.4, focus: 2, drift: [1.3, 1.34, 0, 0, 60, -60], capForce: 260, actors: [],
  over: (g, t) => { const F = P_FR, opts = { ...pPose(t), seed: 3 }; handsOf(SIR_DIGSWORTH, opts); const jr = LAST_HEAD.a * 0.78, hip = LAST_HIP - jr * 0.9, ang = -86 * bendP(t), p = new Pen(g);
    const shadow = new Pen(g); g.save(); g.globalAlpha = 0.35; shadow.ell(F.ft[0], F.ft[1], 120, 22, "#000", 0); shadow.ell((P_X0 + P_X1) / 2, F.ft[1], 300, 26, "#000", 0); g.restore();
    g.save(); g.globalAlpha = 0.3; p.poly([[P_X0 + 30, P_TOP + 40], [P_X1 - 30, P_TOP + 40], [P_X1 - 30, F.ft[1] - 20], [P_X0 + 30, F.ft[1] - 20]], "#1a0e06", 0); g.restore(); for (const x of [P_X0 + 60, P_X1 - 86]) p.poly([[x, P_TOP + 40], [x + 26, P_TOP + 40], [x + 26, F.ft[1] - 40], [x, F.ft[1] - 40]], mix(WOOD_D, INK, 0.3), 4);      /* (the shade under the table, and its two back legs) */
    const part = (up: boolean) => { g.save(); g.translate(F.ft[0], F.ft[1]); g.scale(F.k, F.k); g.translate(-300, -985);
      if (up) { g.translate(300, hip); g.rotate((ang * Math.PI) / 180); g.translate(-300, -hip); }
      g.beginPath(); if (up) g.rect(-3000, -3000, 6000, 3000 + hip + 2); else g.rect(-3000, hip - 2, 6000, 3000); g.clip();
      setTalk(up ? talkOf(["s14"], t + 41.3) : 0); bodyFront(new Pen(g), SIR_DIGSWORTH, opts); setTalk(0);
      if (up) { const h = LAST_HANDS[0]; tinyLoaf(new Pen(g), [h[0], h[1] - 15], 0.85); } g.restore(); };
    part(false);
    { g.save(); g.translate(F.ft[0], F.ft[1]); g.scale(F.k, F.k); g.translate(-300, -985); new Pen(g).ell(300, hip, jr, jr, SIR_DIGSWORTH.jacket, 5); g.restore(); }      /* (the hip joint, so no gap opens between the two parts) */
    part(true);
    p.poly([[P_X0, P_TOP], [P_X1, P_TOP], [P_X1 + 14, P_TOP + 40], [P_X0 - 14, P_TOP + 40]], WOOD, 6); p.poly([[P_X0 - 14, P_TOP + 40], [P_X1 + 14, P_TOP + 40], [P_X1 + 14, P_TOP + 78], [P_X0 - 14, P_TOP + 78]], WOOD_D, 6);
    for (const x of [P_X0 + 10, P_X1 - 46]) p.poly([[x, P_TOP + 78], [x + 36, P_TOP + 78], [x + 36, F.ft[1] - 6], [x, F.ft[1] - 6]], WOOD_D, 5);
    armlog("sirP", [toPic(F, LAST_HANDS[0])]); } };

const SHOTS: Shot[] = [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P_];
export const BAKERS_S = 45.45;
export const BakersFilm: React.FC<{ muted?: boolean }> = ({ muted }) => { const T = useT(), spec0 = SPECS.find((s) => T >= s.t0 && T < s.t1) ?? SPECS[SPECS.length - 1], shot = SHOTS.find((s) => s.id === spec0.id) ?? SHOTS[0];
  return <><ShotView shot={shot} spec={spec0} t={T - spec0.t0} words={WORDS} T={T} />{muted ? null : <Audio src={staticFile("craft/bakers-emu.wav")} />}</>; };
