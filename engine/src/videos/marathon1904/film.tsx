// The 1904 Olympic marathon (Emu look): the film. Blender plates of our own road, orchard, stadium and Boston finish (public/marathon1904;
// blender/deck/marathon_set.py), our own 1904 car (car1904.ts, its sheet approved), the Emu toon cast over them. Runners, walkers and the car's
// crew are the rig's side view (bodySide: run = rig step 2, march = the walk of step 1, sit = rig step 3, all approved 30 Nov); the standers are
// the front view with the approved Emu actions. Shot list granskning/marathon-1904/bildlista-stopp.md with the decision bildlista-beslut.md
// (no car at the stadium, a gold medal instead of wreath and cup, green apples) and the car sheet's decision (nothing held at a mouth: at least
// 1.0 head radius, the hand never above the chin near the face). Tracking shots (1, 3, 6, 7b): the car or the runner holds its place while the
// roadside slides past (the plate's near fence and trees hidden, its ground a flat colour), as the Night Witches' clouds did.
import React from "react";
import { Audio, staticFile, getInputProps } from "remotion";
const LOG = (() => { try { return !!(getInputProps() as { armlog?: boolean }).armlog; } catch { return false; } })();
import { Pen, LAST_HEAD, LAST_SIDE, bodySide, setTalk, type FrontOpts, type Outfit, type SideOpts } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, type Shot, type Actor, type P2, type V3 } from "./engine";
import { WORDS, END, talkOf, LORZ, DRIVER, HICKS, TRAINER, CARVAJAL, BOY, OFFICIAL, CROWD, RUNNER, LH, HH, TRH, CH, BH, OH } from "./cast";
import { medal, cup, egg, bottle, spoon, apple, newspaper, banner, tape, post, milepost, pistol, boater, freckles, dust, puff, roadside } from "./props";
import { carWithCrew, mouthOf } from "./CarSheet";
import { UNITS_PER_M, walkPhase } from "../../craft/locomotion/walk";
import { runPhase } from "../../craft/locomotion/RigRun";

const L0 = 2.3, M0 = 50000, SX = M0 - 300, OX = M0 + 300, FX = M0 + 600, BX = M0 + 900, GZ = 0.02;
const stand = (o: Partial<FrontOpts> = {}): FrontOpts => ({ mode: "stand", light: L0, armKeep: true, elbow: true, reachFront: true, ...o } as FrontOpts);
const still = (x: number, y: number) => () => [x, y] as [number, number];
const P = (id: string, q: V3): P2 => { const v = proj(id, q); return [v[0], v[1]]; };
const pxm = (id: string, q: V3) => proj(id, q)[1] - proj(id, [q[0], q[1], q[2] + 1])[1];
const pulse = (t: number, at: number, len = 0.25) => Math.sin(Math.PI * clamp((t - at) / len));
const person = (o: Outfit, h: number, seed: number, z: number, at: (t: number) => [number, number], f: (t: number) => FrontOpts, x: Partial<Actor> = {}): Actor => ({ o, h, seed, sharp: true, at, f, lift: () => z, floor: () => z, ...x });
/** a side-view figure (rig: run, march or sit) with its feet at picture point c, k px per metre, facing +1 right / -1 left */
const side = (g: CanvasRenderingContext2D, c: P2, k: number, face: number, o: Outfit, opts: SideOpts, rot = 0) => { const K = k / UNITS_PER_M; g.save(); g.translate(c[0], c[1]); g.rotate((rot * Math.PI) / 180); g.scale(face * K, K); g.translate(-300, -975);
  bodySide(new Pen(g), o, { light: L0, ...opts }); g.restore();
  if (LOG && SIDE_ID) { const m = mouthOf({ S: LAST_SIDE.shoulder, crown: LAST_SIDE.crown }), d = Math.min(...LAST_SIDE.hands.map((h) => Math.hypot(h[0] - m.at[0], h[1] - m.at[1]))) / m.r, above = LAST_SIDE.hands.some((h) => h[1] < m.at[1] + 0.55 * m.r && Math.abs(h[0] - m.at[0]) < 2 * m.r);
    const nose: P2 = [m.at[0] + 0.22 * m.r, m.at[1] - 0.3 * m.r], segD = (q: P2, a1: P2, b1: P2) => { const vx = b1[0] - a1[0], vy = b1[1] - a1[1], u = Math.max(0, Math.min(1, ((q[0] - a1[0]) * vx + (q[1] - a1[1]) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(q[0] - a1[0] - u * vx, q[1] - a1[1] - u * vy); };
    const arms = LAST_SIDE.hands.map((h, i) => [LAST_SIDE.shoulder, LAST_SIDE.elbows[i], h] as P2[]), face = Math.min(...arms.flatMap((A) => [mouth_(A, m.at), mouth_(A, nose)])) / m.r;
    function mouth_(A: P2[], q: P2) { return Math.min(segD(q, A[0], A[1]), segD(q, A[1], A[2])); }
    console.log("ARMLOG " + JSON.stringify({ id: SIDE_ID, t: Math.round(SIDE_T * 1000) / 1000, tag: "side" + (opts.seed ?? 0), mode: opts.mode, handMouth: Math.round(d * 100) / 100, aboveChin: above, armToFace: Math.round(face * 100) / 100 })); } };      // (armToFace: the nearest distance from any arm segment (shoulder-elbow-hand) to the mouth or the nose, in head radii)      // (each side-view figure's nearest hand to its mouth in head radii, and whether a hand is above its chin near the face)
let SIDE_ID = "", SIDE_T = 0;
const sideCtx = (id: string, t: number) => { SIDE_ID = id; SIDE_T = t; };
/** a runner at picture ground point c who has covered dist metres (the planted foot fixed: rig step 2's phase from the distance) */
const runner = (g: CanvasRenderingContext2D, c: P2, k: number, face: number, o: Outfit, seed: number, dist: number, expr: SideOpts["expr"] = "nervous", st = 1) => side(g, c, k, face, o, { mode: "run", phase: runPhase(dist, st), stride: st, seed, expr });
/** each running take's stride and step offset (metres), chosen so its first and last frames fall where the arm pump's fists are low, at
 *  least 1.0 head radius from the mouth (the reviewer's condition 3 for the run exception: no take starts or ends with a fist at a jaw) */
const RUNPH: Record<string, [number, number][]> = {"s1": [[0.99, 1.33], [0.99, 2.32]], "s2": [[1.0, 0.2], [1.0, 1.24], [1.0, 0.28], [1.0, 1.32], [1.0, 0.36], [1.0, 1.28]], "s3": [[0.9, 0.27]], "s7b": [[0.89, 0.44]], "s8": [[1.03, 1.275]], "s18b": [[1.02, 0.135]], "s22": [[1.01, 1.31]]};
const walker = (g: CanvasRenderingContext2D, c: P2, k: number, face: number, o: Outfit, seed: number, dist: number, rot: number, expr: SideOpts["expr"] = "dazed", stride = 0.7) => side(g, c, k, face, o, { mode: "march", phase: walkPhase(dist, stride), stride, seed, expr, smoothHip: true }, rot);
/** the car at a picture ground point (its wheelbase middle), k px per metre, facing +1 right / -1 left */
const car = (g: CanvasRenderingContext2D, c: P2, k: number, face: number, t: number, o: Parameters<typeof carWithCrew>[3], id = "") => { g.save(); g.translate(c[0], c[1]); g.scale(face, 1); const hm = carWithCrew(g, k, t, o); g.restore();
  if (LOG && o.lorz !== false) console.log("ARMLOG " + JSON.stringify({ id, t: Math.round(t * 1000) / 1000, tag: "lorzseated", handMouth: Math.round(hm.handMouth * 100) / 100 })); };      // (the reviewer's measure for Lorz's seated wave, in head radii)
/** a hand from the frame's bottom edge (a sleeve up from below, a round hand at c), for the hands-only close-ups (Hannibal s19's way) */
const hand = (p: Pen, c: P2, side_: number, sk = "#e8b896", sleeve = "#f4f0e6") => { const bx = c[0] - side_ * 160; p.poly([[bx - 80, 2100], [bx + 80, 2100], [c[0] + 52, c[1] + 44], [c[0] - 52, c[1] + 44]], sleeve, 8);
  p.ell(c[0], c[1] + 20, 66, 56, sk, 8); p.ell(c[0] - side_ * 56, c[1] - 4, 22, 36, sk, 6); for (let i = 0; i < 4; i++) p.ell(c[0] - 38 + i * 25, c[1] - 34, 13, 26, sk, 5); };

/** a finish line across the road at X (posts at y = -2.6 near and +2.6 far, the tape at 1.05 m): the far post, the tape (bulging round the
 *  runner, then broken), the runner, then the near post over him; x is the runner's position */
const finish = (g: CanvasRenderingContext2D, id: string, X: number, x: number, drawRunner: () => void) => { const p = new Pen(g), a = P(id, [X, -2.6, 1.05]), b = P(id, [X, 2.6, 1.05]), broke = clamp((x - X + 0.15) / 0.3);
  p.line([[b[0], b[1] - 6], P(id, [X, 2.6, GZ])], "#d6cfbd", 6, false); if (broke < 1) tape(p, a, b, 0, x > X - 0.4 ? P(id, [x + 0.25, 0, 1.05]) : null, false); else tape(p, a, b, clamp((x - X - 0.15) / 0.4), null, false);
  drawRunner(); post(p, a, P(id, [X, -2.6, GZ])); };
// ==== s1 (0-2.0) / the loop: tracking with the car: it holds its place mid-frame, overtaking two runners; Lorz waves from the back seat ====
const VC = 3.6, VR = 3.5;
const trackCar = (id: string, T0: number, crew: { wave: boolean; smoke?: number; cough?: boolean; stop?: number; runners?: boolean }, pre?: (g: CanvasRenderingContext2D, t: number) => void) => (g: CanvasRenderingContext2D, t: number) => {
  sideCtx(id, t); const T = t + T0, gy = P(id, [M0, -1.2, GZ])[1], k = pxm(id, [M0, -1.2, GZ]), gyF = P(id, [M0, 1.1, GZ])[1], kF = pxm(id, [M0, 1.1, GZ]), p = new Pen(g), stop = crew.stop ?? 0, roll = VC * T * (1 - stop);
  if (crew.runners) for (let i = 0; i < 2; i++) { const rel = (i ? -2.7 : 2.55) - (VC - VR) * T; runner(g, [540 + rel * kF, gyF], kF, 1, RUNNER(i + 1), 60 + i, VR * T + RUNPH.s1[i][1], "pained", RUNPH.s1[i][0]); }      // (two runners on the far side, never behind the car: one ahead of its bonnet being caught, one behind its tail being left)
  if (pre) pre(g, t);
  car(g, [540, gy], k, 1, T, { spin: roll, bump: 0.02 * Math.sin(T * 7), smoke: crew.smoke ?? 1, cough: !!crew.cough, dust: (crew.runners ? 0.12 : 0.8) * (1 - stop), wave: crew.wave }, id);
  roadside(p, gy, k, roll, false); };      // (grass tufts at the near edge, the fastest)
const s1: Shot = { id: "s1", drift: [1.0, 1.04, 0, 0], capForce: 1720, under: trackCar("s1", 0, { wave: true, runners: true }), actors: [] };      // (pushed in on Lorz from frame 1: the car still most of the width)

// ==== s2 (2.0-4.4): the start: under the ST. LOUIS 1904 MARATHON banner the starter's pistol puffs; the runners set off across the road ====
const s2: Shot = { id: "s2", drift: [1.0, 1.08, 0, 30], capForce: 1720,
  under: (g, t) => { const p = new Pen(g), a = P("s2", [SX - 4.6, 2.6, GZ]), b = P("s2", [SX + 4.6, 2.6, GZ]); banner(p, a, b, 4.2 * pxm("s2", [SX, 2.6, GZ]), "ST. LOUIS 1904 MARATHON", t);      // (the banner behind the runners' lanes, its poles wide of their whole path: no runner crosses a pole (their side-view jackets let what is behind show faintly))
    sideCtx("s2", t); const R6 = [[0.7, -2.2], [0.7, -3.6], [-0.5, -1.6], [-0.5, -3.0], [-1.7, -2.5], [-1.7, -3.9]];      // (six runners in three lanes, apart: each lane drawn far to near)
    const V6 = [2.16, 2.14, 2.12, 2.1, 2.08, 2.12]; R6.forEach(([lane, x0], i) => { const x = SX + x0 + V6[i] * t, c = P("s2", [x, lane, GZ]); runner(g, c, pxm("s2", [x, lane, GZ]), 1, RUNNER(i), 70 + i, V6[i] * t + RUNPH.s2[i][1], i % 2 ? "stern" : "neutral", RUNPH.s2[i][0]); }); },
  actors: [person({ ...OFFICIAL(0), jacket: "#cdb88e", hat: "slouch", cap: "#5a4632" }, OH, 81, GZ, still(SX + 2.0, -10), (t) => stand({ facing: -1, expr: t < 1.0 ? "stern" : "smile", look: lerp(-0.2, -0.6, ease((t - 0.3) / 1.2)), headTilt: 4 * pulse(t, 1.2, 0.5), reachL: [212, 565] as P2 }),
    { hold: (p, h, t) => { const pa = -0.95, g = p.g; g.save(); g.translate(h[0][0], h[0][1]); g.scale(-1, 1); pistol(p, [0, 0], 140, pa); g.restore(); p.dot(h[0][0], h[0][1], 15);
      const m: P2 = [h[0][0] - 0.9 * 140 * Math.cos(pa), h[0][1] + 0.9 * 140 * Math.sin(pa)]; puff(p.g, [m[0] - 30 * t, m[1] - 110 * t], 160, clamp((t - 0.03) / 1.3), "250,250,246"); } })] };      // (the starter near us on the right, his starting pistol held out at his side pointed up into the air, away from his head and from the runners; fired on frame 1, white smoke rising from its muzzle; he keeps it raised and watches them go)

// ==== s3 (4.4-5.8): close, tracking: Lorz running, slowing, his face pained ====
const trackRunner = (id: string, o: Outfit, seed: number, v: (t: number) => number, expr: SideOpts["expr"], T0 = 0) => (g: CanvasRenderingContext2D, t: number) => {
  sideCtx(id, t); const gy = P(id, [M0, 0, GZ])[1], k = pxm(id, [M0, 0, GZ]), p = new Pen(g); let d = 0; for (let f = 0; f < Math.round((t + T0) * 30); f++) d += v(f / 30) / 30;
  runner(g, [520, gy], k, 1, o, seed, d + RUNPH[id][0][1], expr, RUNPH[id][0][0]); roadside(p, gy, k, d, false); };
const s3: Shot = { id: "s3", drift: [1.0, 1.06, 0, 0], under: trackRunner("s3", LORZ, 52, (t) => 3.6 - 1.2 * ease((t - 0.6) / 0.8), "pained"), actors: [] };

// ==== s3b (5.8-6.5): cut: Lorz stands at the roadside, front-on, his hand pressed to his side, head down, panting ====
const s3b: Shot = { id: "s3b", drift: [1.04, 1.1, 0, 0],
  actors: [person(LORZ, LH, 52, GZ, still(M0 + 106.3, -1.0), (t) => stand({ facing: 1, expr: "pained", headTilt: 8 + 3 * Math.sin(t * 12), reachR: [372, 640] as P2, blink: 0.4 }))] };

// ==== s4 (6.5-7.7): wide: the car drives in from the left and stops beside him; he looks at it ====
const S4C = (t: number) => M0 + 20 - 4.5 + 4.5 * ease(t / 0.9);
const s4: Shot = { id: "s4", drift: [1.0, 1.04, 0, 0],
  under: (g, t) => { const x = S4C(t), c = P("s4", [x, -0.6, GZ]), k = pxm("s4", [x, -0.6, GZ]); car(g, c, k, 1, t, { spin: x - M0, bump: 0, smoke: 1, cough: false, dust: 0.6 * (1 - ease(t / 0.9)), wave: false, lorz: false }); },
  actors: [person(LORZ, LH, 52, GZ, still(M0 + 22.0, -2.0), (t) => stand({ facing: t < 0.5 ? 1 : -1, expr: t < 0.7 ? "pained" : "doubt", look: t < 0.5 ? 0.3 : -0.5, reachR: t < 0.6 ? ([372, 640] as P2) : undefined }))] };

// ==== s5 (7.7-8.9): close: the driver grins: "Going my way?"; the engine idles (the car shakes, exhaust) ====
const s5: Shot = { id: "s5", drift: [1.0, 1.06, 0, 0],
  under: (g, t) => { const x = M0 + 30 + 0.35, c = P("s5", [x, -0.3, GZ]), k = pxm("s5", [x, -0.3, GZ]); setTalk(talkOf(["d4"], 7.7 + t)); car(g, c, k, 1, t, { spin: 0, bump: 0.008 * Math.sin(t * 40), smoke: 1, cough: false, dust: 0, wave: false, lorz: false, exprD: "grin" }); setTalk(0); },      // (the driver says his line: his mouth moves with Daniel's words)
  actors: [] };

// ==== s6 (8.9-10.05): tracking with the car: Lorz in the back seat, waving; mile posts whip past ====
const s6: Shot = { id: "s6", drift: [1.0, 1.0, 0, 0],
  under: trackCar("s6", 9, { wave: true }, (g, t) => { const p = new Pen(g), gy = P("s6", [M0 + 40, 3.4, GZ])[1], k = pxm("s6", [M0 + 40, 3.4, GZ]); for (let i = 0; i < 2; i++) { const x = 1300 - ((VC * t * k + i * 900) % 1800); milepost(p, [x, gy], 1.25 * k); } }),      // (mile posts on the far verge, behind the car, whipping past)
  actors: [] };

// ==== s7 (10.05-11.4): wide: the car coughs black smoke, slows and stops ====
const S7C = (t: number) => { const v = (u: number) => (u < 0.3 ? 4.6 : 4.6 * (1 - ease((u - 0.3) / 0.8))); let x = 0; for (let f = 0; f < Math.round(t * 30); f++) x += v(f / 30) / 30; return M0 + 60 - 1.6 + x; };
const s7: Shot = { id: "s7", drift: [1.0, 1.05, 0, 0],
  under: (g, t) => { const x = S7C(t), c = P("s7", [x, -0.6, GZ]), k = pxm("s7", [x, -0.6, GZ]); car(g, c, k, 1, t, { spin: x - M0, bump: t > 0.2 && t < 1.0 ? 0.03 * Math.sin(t * 30) : 0, smoke: 1, cough: t > 0.15, dust: 0.5 * (1 - ease((t - 0.3) / 0.8)), wave: false, exprD: t < 0.2 ? "neutral" : t < 0.8 ? "shock" : "doubt", exprL: t < 0.2 ? "smile" : t < 0.7 ? "shock" : "doubt" }, "s7"); },      // (both start at the bangs, then look doubtful as it dies)
  actors: [] };

// ==== s7b (11.4-12.35): close, tracking: Lorz running on ====
const s7b: Shot = { id: "s7b", drift: [1.0, 1.05, 0, 0], under: trackRunner("s7b", LORZ, 52, () => 3.8, "grin", 3), actors: [] };

// ==== s8 (12.35-13.8): the stadium finish: Lorz runs through the tape; the crowd on the stand cheers ====
/** spectators on the grandstand's tiers seen by a stadium shot (their legs below the tier's front edge hidden); cheering (fists bobbing at
 *  the chest) or murmuring (still, doubtful) */
const crowdOn = (id: string, xc: number, cheer: boolean, n = 10): Actor[] => Array.from({ length: n }, (_, i) => { const tier = 1 + (i % 4), x = xc - 8 + ((i * 1.73) % 16), y = 9.0 + tier * 0.9 + 0.5, z = 0.45 * (tier + 1);
  return person(CROWD(i), 1.65, 300 + i, z, still(x, y), (t) => stand({ facing: i % 3 === 0 ? -1 : i % 3 === 1 ? 1 : 0, expr: cheer ? "grin" : i % 2 ? "doubt" : "neutral", look: 0.2, headTilt: cheer ? 0 : 4 * Math.sin(t * 2 + i),
    reachL: cheer && i % 2 ? ([250, 560 - 30 * Math.abs(Math.sin(t * 9 + i))] as P2) : undefined, reachR: cheer && i % 2 ? ([350, 560 - 30 * Math.abs(Math.sin(t * 9 + i))] as P2) : undefined }),
    { clip: () => { const e1 = P(id, [xc - 40, y - 0.45, z]), e2 = P(id, [xc + 40, y - 0.45, z]); return [[e1[0], e1[1]], [e2[0], e2[1]], [e2[0], -3000], [e1[0], -3000]]; } }); });
const S8X = (t: number) => FX - 2.4 + 3.7 * t;
const s8: Shot = { id: "s8", drift: [1.0, 1.04, 0, 0],
  over: (g, t) => { sideCtx("s8", t); const x = S8X(t); finish(g, "s8", FX + 0.6, x, () => runner(g, P("s8", [x, 0, GZ]), pxm("s8", [x, 0, GZ]), 1, LORZ, 52, 3.7 * t + RUNPH.s8[0][1], "grin", RUNPH.s8[0][0])); },
  actors: Array.from({ length: 10 }, (_, i) => { const tier = 1 + (i % 4), x = FX - 8 + ((i * 1.73) % 16), y = 9.0 + tier * 0.9 + 0.5, z = 0.45 * (tier + 1);
    return person(CROWD(i), 1.65, 300 + i, z, still(x, y), (t) => stand({ facing: i % 3 === 0 ? -1 : i % 3 === 1 ? 1 : 0, expr: t > 0.6 ? "grin" : "neutral", look: 0.2, reachL: t > 0.7 && i % 2 ? ([250, 560 - 30 * Math.abs(Math.sin(t * 9 + i))] as P2) : undefined, reachR: t > 0.7 && i % 2 ? ([350, 560 - 30 * Math.abs(Math.sin(t * 9 + i))] as P2) : undefined }),
      { clip: () => { const e1 = P("s8", [FX - 40, y - 0.45, z]), e2 = P("s8", [FX + 40, y - 0.45, z]); return [[e1[0], e1[1]], [e2[0], e2[1]], [e2[0], -3000], [e1[0], -3000]]; } }); }) };      // (the crowd on the tiers, their legs hidden by the tier in front: fists up at the chest when he wins)

// ==== s9 (13.8-15.1): Lorz, front-on, fists at his chest, grinning; two officials confer, one points his rolled programme at him; his grin freezes ====
const s9: Shot = { id: "s9", drift: [1.0, 1.05, 0, 0], capForce: 1720,
  actors: [person(LORZ, LH, 52, GZ, still(FX + 4.8, -0.6), (t) => stand({ facing: -1, expr: t < 0.75 ? "grin" : "shock", look: t < 0.75 ? 0.2 : -0.6, reachL: [262, 548 + (t < 0.75 ? 18 * Math.abs(Math.sin(t * 8)) : 0)] as P2, reachR: [338, 548 + (t < 0.75 ? 18 * Math.abs(Math.sin(t * 8 + 1)) : 0)] as P2 }),
      { hold: (p, h, t) => { medal(p, [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2], 110, 0.1 * Math.sin(t * 8)); p.dot(h[0][0], h[0][1], 15); p.dot(h[1][0], h[1][1], 15); } }),      // (the gold medal already in his hands, by its ribbon at his chest: s10 continues it)
    person(OFFICIAL(1), OH, 82, GZ, still(FX + 3.4, 0.2), (t) => stand({ facing: t < 0.5 ? -1 : 1, expr: "stern", look: t < 0.5 ? -0.4 : 0.5, reachR: [lerp(372, 268, ease((t - 0.5) / 0.3)), lerp(690, 500, ease((t - 0.5) / 0.3))] as P2 }),
      { hold: (p, h, t) => { const u = ease((t - 0.5) / 0.3), a = lerp(Math.PI / 2 - 0.2, -0.15, u), c = Math.cos(a), s = Math.sin(a), H = h[1]; p.line([[H[0] - c * 40, H[1] - s * 40], [H[0] + c * 260, H[1] + s * 260]], "#f0e6c8", 26); p.dot(H[0], H[1], 15); } }),      // (his rolled programme pointed out from his chest at Lorz)
    person(OFFICIAL(2), OH, 83, GZ, still(FX + 2.75, 0.4), (t) => stand({ facing: 1, expr: "doubt", look: 0.3, headTilt: 5 * pulse(t, 0.2, 0.5) })), ...crowdOn("s9", FX + 3.75, false)] };

// ==== s10 (15.1-16.0): Lorz holds his gold medal by its ribbon at his chest; he hangs his head and it slips from his hands to the ground ====
const s10drop = (t: number) => clamp((t - 0.45) / 0.4);
const s10: Shot = { id: "s10", drift: [1.04, 1.1, 0, 0], capForce: 330,
  actors: [person(LORZ, LH, 52, GZ, still(FX + 2.1, -1.4), (t) => stand({ facing: 0, expr: t < 0.3 ? "shock" : "pained", headTilt: 10 * ease((t - 0.2) / 0.3), reachL: [270, 560 + 40 * ease((t - 0.3) / 0.3)] as P2, reachR: [330, 560 + 40 * ease((t - 0.3) / 0.3)] as P2 }),
    { hold: (p, h, t) => { const d = s10drop(t), top: P2 = [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2], fall = d * d * 420; medal(p, [top[0], top[1] + fall], 110, d * 1.2); if (d <= 0) { p.dot(h[0][0], h[0][1], 15); p.dot(h[1][0], h[1][1], 15); } } }),
    person(OFFICIAL(1), OH, 82, GZ, still(FX + 3.5, 0.2), () => stand({ facing: -1, expr: "stern", look: -0.3 })), ...crowdOn("s10", FX + 2, false)] };

// ==== s11 (16.0-17.7): the road: Hicks walks heavily, swaying; the trainer jogs beside him with a sponge ====
const s11: Shot = { id: "s11", drift: [1.0, 1.05, 0, 0],
  under: (g, t) => { sideCtx("s11", t); const xT = M0 + 180.2 + 1.1 * t, cT = P("s11", [xT, 1.4, GZ]); walker(g, cT, pxm("s11", [xT, 1.4, GZ]), 1, TRAINER, 91, 1.1 * t, 0, "nervous", 0.75);      // (the trainer hurrying beside him: his steps from the distance he covers, no sliding)
    const x = M0 + 180 - 1.0 + 1.1 * t, c = P("s11", [x, -0.6, GZ]); walker(g, c, pxm("s11", [x, -0.6, GZ]), 1, HICKS, 61, 1.1 * t, 5 * Math.sin(t * 4.5), "dazed"); },
  actors: [] };

// ==== s12 (17.7-19.4): hands only: the trainer cracks an egg into a cup and tips a pinch into it from a brown bottle labelled STRYCHNINE ====
const s12: Shot = { id: "s12", drift: [1.0, 1.04, 0, 0], blur: 9, capForce: 300,
  under: (g, t) => { const p = new Pen(g), cupC: P2 = [380, 1320], ck = ease((t - 0.3) / 0.3), hc: P2 = [cupC[0] + 60, cupC[1] - 330];
    egg(p, [hc[0], hc[1] - 72], 130, ck, 0); hand(p, hc, -1);      // (his right hand holds the egg over the cup and cracks it with its fingers; the shells stay in his hand to the cut)
    if (ck > 0.3) { const k = clamp((t - 0.42) / 0.22), top = hc[1] - 20, bot = lerp(top + 40, cupC[1] - 140, k), w = 15 * (1 - clamp((t - 0.72) / 0.12)); if (w > 1) { g.fillStyle = "rgba(250,248,232,0.96)"; g.strokeStyle = "rgba(27,20,32,0.5)"; g.lineWidth = 2; g.beginPath(); g.ellipse(hc[0], (top + bot) / 2, w, (bot - top) / 2, 0, 0, 7); g.fill(); g.stroke(); } }      // (the egg white running down from the cracked egg, in front of his hand, into the cup)
    cup(p, cupC, 260, t > 0.62 ? 1 : 0); hand(p, [cupC[0] - 30, cupC[1] + 170], 1); },      // (his left hand holds the cup; it shows full once the white has run in)
  actors: [] };
// ==== s12b (18.55-19.4): cut, a little closer: the brown bottle (STRYCH-NINE) already in his hand over the cup; he tips it and shakes white powder in ====
const s12b: Shot = { id: "s12b", drift: [1.22, 1.26, 0, 0], blur: 12, capForce: 300,
  under: (g, t) => { const p = new Pen(g), cupC: P2 = [300, 1500], tip = ease((t - 0.1) / 0.25), shake = tip > 0.9 ? 0.05 * Math.sin(t * 40) : 0, a = -1.0 * tip + shake, bc: P2 = [cupC[0] + 300, cupC[1] - 560];
    cup(p, cupC, 300, 1); hand(p, [cupC[0] - 40, cupC[1] + 195], 1); bottle(p, bc, 480, a); hand(p, [bc[0] + 10, bc[1] + 195], -1);
    const mouth: P2 = [bc[0] + 0.55 * 480 * Math.sin(a), bc[1] - 0.55 * 480 * Math.cos(a)];
    if (tip > 0.9) for (let i = 0; i < 8; i++) { const u = ((t * 2.5 + i / 8) % 1), y = mouth[1] + u * (cupC[1] - 145 - mouth[1]); g.fillStyle = "#f4ecd8"; g.strokeStyle = "#1b1420"; g.lineWidth = 2; g.beginPath(); g.arc(mouth[0] + lerp(0, cupC[0] + 10 - mouth[0], u) + 5 * Math.sin(i * 2.3), y, 7, 0, 7); g.fill(); g.stroke(); } },      // (closer, from another side: the cup low on the left, the bottle big over it; the powder falls from its mouth into the cup)
  actors: [] };

// ==== s13 (19.4-20.85): Hicks, front-on, holds the cup at his chest; cut: it is empty; his eyes go wide, he lurches ====
const s13: Shot = { id: "s13", drift: [1.04, 1.07, 0, 0],
  actors: [person(HICKS, HH, 61, GZ, still(M0 + 192, -1.0), (t) => stand({ facing: 0, expr: "dazed", reachL: [278, 585] as P2, reachR: [322, 585] as P2, headTilt: 3 * Math.sin(t * 6) }),
    { rot: (t) => 3 * Math.sin(t * 5), hold: (p, h) => { const c: P2 = [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 - 10]; cup(p, c, 110, 1); p.dot(h[0][0], h[0][1], 15); p.dot(h[1][0], h[1][1], 15); } })] };      // (the full cup at his chest)
// ==== s13b (19.95-20.85): cut, closer: the cup is empty (its dark inside showing); his eyes go wide, he lurches ====
const s13b: Shot = { id: "s13b", drift: [1.0, 1.04, 0, 0],
  actors: [person(HICKS, HH, 61, GZ, still(M0 + 192, -1.0), (t) => stand({ facing: 0, expr: "shock", reachL: [278, 595] as P2, reachR: [322, 595] as P2, headTilt: -4 }),
    { rot: (t) => 6 * ease(t / 0.3) * Math.sin(t * 9), hold: (p, h, t) => { const c: P2 = [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 - 10]; cup(p, c, 110, 0); p.dot(h[0][0], h[0][1], 15); p.dot(h[1][0], h[1][1], 15);
      if (t < 0.4) { const H = LAST_HEAD; p.g.save(); p.g.strokeStyle = "#1b1420"; p.g.lineWidth = 4; p.g.beginPath(); p.g.arc(H.x, H.y + H.b * 1.25, H.a * 0.18, 0.2, Math.PI - 0.2); p.g.stroke(); p.g.restore(); } } })] };      // (a gulp line on his throat)

// ==== s14 (20.85-22.9): the trainer holds the bottle up at his chest like a doctor, measures one drop onto a spoon, and nods gravely ====
const s14tip = (t: number) => ease((t - 0.5) / 0.3) * (1 - ease((t - 1.3) / 0.25));
const s14: Shot = { id: "s14", drift: [1.0, 1.05, 0, 0],
  actors: [person(TRAINER, TRH, 91, GZ, still(M0 + 176, -1.0), (t) => stand({ facing: 0, expr: "stern", look: 0.2, blink: t > 0.4 && t < 1.3 ? 0.5 : undefined, headTilt: 8 * pulse(t, 1.45, 0.3) + 8 * pulse(t, 1.75, 0.3), reachR: [342, 600 - 25 * pulse(t, 0.0, 0.45)] as P2, reachL: [175, 700] as P2 }),
    { hold: (p, h, t) => { const a = -1.9 * s14tip(t), L = 150, bc: P2 = [h[1][0] + 0.45 * L * Math.sin(a), h[1][1] - 0.45 * L * Math.cos(a)], sp: P2 = [h[0][0] + 80, h[0][1] - 6];      /* (the spoon's handle in his fist, its bowl held out under the neck) */
      p.dot(h[1][0], h[1][1], 15); bottle(p, bc, L, a); const mo: P2 = [bc[0] + 0.55 * L * Math.sin(-1.9), bc[1] - 0.55 * L * Math.cos(-1.9)], bw: P2 = [mo[0] + 10, mo[1] + 55], sa = Math.atan2(h[0][1] - bw[1], h[0][0] - bw[0]); spoon(p, bw, Math.min(120, Math.hypot(h[0][0] - bw[0], h[0][1] - bw[1]) / 0.95), sa, t > 1.05 ? 1.4 : 0); p.dot(h[0][0], h[0][1], 15);      // (the spoon drawn over the bottle, its bowl under the neck, its handle running back into his other fist)      // (the bottle held by its base, below the label, and turned about his hand: its neck tips down over the spoon in his other hand, never up at his face)
      const mouth: P2 = [bc[0] + 0.55 * L * Math.sin(a), bc[1] - 0.55 * L * Math.cos(a)];
      if (t > 0.8 && t < 1.05) { const u = clamp((t - 0.95) / 0.1), q: P2 = [lerp(mouth[0], bw[0], u), lerp(mouth[1], bw[1], u)]; void sp; p.g.fillStyle = "#f0e8d0"; p.g.strokeStyle = "#1b1420"; p.g.lineWidth = 3; p.g.beginPath(); p.g.arc(q[0], q[1], 6 + 5 * clamp((t - 0.8) / 0.15), 0, 7); p.g.fill(); p.g.stroke(); } } })] };      // (one drop swells at the neck and falls onto the spoon at t 1.05; he nods twice, gravely)

// ==== s15 (22.9-24.85): close: brandy splashes into the cup from a flask (hands); cut: Hicks, the empty cup at his chest, wobbles where he stands ====
const s15: Shot = { id: "s15", drift: [1.0, 1.06, 0, 0], capForce: 1720,
  under: (g, t) => { if (t >= 0.95) return; const p = new Pen(g), cupC: P2 = [420, 1250], tip = ease(t / 0.3); cup(p, cupC, 260, 1); hand(p, [cupC[0] - 30, cupC[1] + 170], 1);
    g.save(); g.translate(cupC[0] + 260, cupC[1] - 340); g.rotate(-1.1 * tip); p.poly([[-70, -110], [70, -110], [80, 120], [-80, 120]], "#8a6a3a", 8); p.poly([[-24, -110], [24, -110], [20, -170], [-20, -170]], "#8a6a3a", 7); g.restore(); hand(p, [cupC[0] + 300, cupC[1] - 200], -1);
    if (tip > 0.8) { g.strokeStyle = "rgba(150,80,30,0.9)"; g.lineWidth = 16; g.lineCap = "round"; g.beginPath(); g.moveTo(cupC[0] + 100, cupC[1] - 380); g.quadraticCurveTo(cupC[0] + 30, cupC[1] - 300, cupC[0] + 10, cupC[1] - 140); g.stroke(); } },      // (the brandy poured from the flask into the cup)
  actors: [person(HICKS, HH, 61, GZ, (t) => (t < 0.95 ? [M0 + 400, 40] : [M0 + 170, -1.0]), (t) => stand({ facing: 0, expr: "dazed", reachL: [278, 585] as P2, reachR: [322, 585] as P2, blink: 0.5 }),
    { rot: (t) => 6 * Math.sin(t * 5), hold: (p, h, t) => { if (t < 0.95) return; const c: P2 = [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 - 10]; cup(p, c, 110, 0); p.dot(h[0][0], h[0][1], 15); p.dot(h[1][0], h[1][1], 15); },
      clip: (t) => (t < 0.95 ? [[0, 0], [1, 0], [1, 1], [0, 1]] : null) })] };      // (Hicks only after the cut)

// ==== s16 (24.85-26.8): the orchard: Carvajal picks a green apple from a low branch at his shoulder, his far hand across his body ====
const CARV: [number, number] = [OX + 0.1, 2.6];
const s16pick = (t: number) => ease((t - 0.15) / 0.5) * (1 - ease((t - 0.95) / 0.45));
const branch = (g: CanvasRenderingContext2D, end: P2) => { const p = new Pen(g); p.line([[-60, end[1] - 330], [end[0] - 160, end[1] - 110], [end[0] + 10, end[1] - 30]], "#5a4632", 34); p.line([[end[0] - 160, end[1] - 110], [end[0] - 120, end[1] - 230]], "#5a4632", 18);
  const cl: [number, number, number][] = [[0.15, -60, 95], [0.35, 50, 80], [0.55, -50, 85], [0.75, 30, 70], [0.9, -55, 60], [0.05, 60, 90]];
  for (const [u, dy, r] of cl) { const bx = lerp(-60, end[0] + 10, u), by = lerp(end[1] - 330, end[1] - 30, u) + dy; for (let j = 0; j < 4; j++) p.ell(bx + Math.cos(j * 1.7) * r * 0.5, by + Math.sin(j * 1.7) * r * 0.35, r * 0.7, r * 0.5, j % 2 ? "#6a8a3a" : "#5e7a36", 4); } };      // (a leafy apple bough reaching in from the tree on the left)
const s16: Shot = { id: "s16", drift: [1.0, 1.05, 0, 0],
  actors: [person(CARVAJAL, CH, 71, 0, still(...CARV), (t) => stand({ facing: -1, expr: t < 1.2 ? "smile" : "grin", look: -0.4, reachL: [lerp(228, 190, s16pick(t)), lerp(690, 554, s16pick(t))] as P2 }),
    { hold: (p, h, t, toD) => { const attach = t < 0.65, br = toD(P("s16", [CARV[0] - 0.8, CARV[1], 1.32])), ap: P2 = [190, 520], twig = (end: P2) => p.line([br, [lerp(br[0], end[0], 0.5) - 8, lerp(br[1], end[1], 0.5)], end], "#5a4632", 9);
      const tip: P2 = attach ? [ap[0], ap[1] - 34] : [lerp(ap[0], br[0], 0.12 + 0.3 * ease((t - 0.65) / 0.25)), ap[1] - 40 - 60 * ease((t - 0.65) / 0.25)]; twig(tip); for (let i = 0; i < 4; i++) p.ell(tip[0] - 26 + 18 * i, tip[1] - 14 - 10 * (i % 2), 22, 12, i % 2 ? "#6a8a3a" : "#5e7a36", 3, 0, 360, i % 2 ? 0.5 : -0.5);      // (a cluster of leaves at the twig's end: the apple hangs from it, and the leaves stay after the pick)
      if (attach) apple(p, ap, 60); else apple(p, [h[0][0], h[0][1] - 34], 60);      // (the apple hangs out at his side on a twig from the bough, where his left hand arrives (t 0.65); picked, the twig springs back up toward the bough, away from him)
      p.dot(h[0][0], h[0][1], 15); } })],
  under: (g) => { const e = P("s16", [CARV[0] - 0.8, CARV[1], 1.32]); branch(g, e); } };      // (the branch reaches in from the left to his left shoulder; the apple on it until his hand takes it)

// ==== s17 (26.8-29.25): cut: the bitten apple in his hand below his chin, cheeks full; his face turns green, the apple drops, he clutches his stomach ====
const s17: Shot = { id: "s17", drift: [1.04, 1.12, 0, 20],
  actors: [person(CARVAJAL, CH, 71, 0, still(OX + 1.2, 2.3), (t) => { const hold = t < 1.25, u = ease((t - 1.35) / 0.4);
    return stand({ facing: 0, expr: t < 0.9 ? "smile_closed" : "pained", blink: t > 1.0 ? 0.5 : undefined, headTilt: t > 1.5 ? 5 * Math.sin(t * 6) : t < 0.9 ? 4 * Math.sin(t * 15) : 0, reachR: hold ? ([330 + 12 * Math.sin(t * 7), 590 - 14 * Math.abs(Math.sin(t * 7))] as P2) : ([lerp(330, 322, u), lerp(590, 650, u)] as P2), reachL: hold ? undefined : ([lerp(228, 278, u), lerp(690, 650, u)] as P2) }); },
    { talk: (t) => (t < 0.85 ? 0.35 + 0.35 * Math.abs(Math.sin(t * 11)) : 0), hold: (p, h, t) => { if (t < 1.25) { apple(p, [h[1][0], h[1][1] - 36], 64, true); p.dot(h[1][0], h[1][1], 15); } else { const d = t - 1.25; apple(p, [h[1][0] + 10, h[1][1] - 36 + 4.9 * d * d * 600], 64, true); p.dot(h[0][0], h[0][1], 15); p.dot(h[1][0], h[1][1], 15); }
      if (t > 0.9) { const H = LAST_HEAD; p.g.save(); p.g.beginPath(); p.g.ellipse(H.x, H.y, H.a * 0.84, H.b * 0.86, 0, 0, 7); p.g.clip(); p.g.globalAlpha = 0.32 * ease((t - 0.9) / 0.4); p.g.fillStyle = "#5aa030"; p.g.beginPath(); p.g.ellipse(H.x, H.y + H.b * 0.45, H.a * 0.95, H.b * 0.6, 0, 0, 7); p.g.fill(); p.g.restore(); } } })] };      // (the green tinge over his face)

// ==== s18 (29.25-30.45): two-shot: the boy in the straw boater shouts "Mister, you're in a race!"; Carvajal looks up, miserable ====
const s18: Shot = { id: "s18", drift: [1.0, 1.05, 0, 0],
  actors: [person(CARVAJAL, CH, 71, 0, still(OX - 0.55, 2.6), (t) => stand({ facing: 1, expr: "pained", look: t > 0.4 ? 0.6 : 0.1, headTilt: t > 0.4 ? -5 : 5, reachL: [278, 650] as P2, reachR: [322, 650] as P2 }), { hold: (p, h) => { p.dot(h[0][0], h[0][1], 15); p.dot(h[1][0], h[1][1], 15); } }),
    person(BOY, BH, 31, 0, still(OX - 1.6, 2.2), (t) => stand({ facing: 1, expr: "shout", look: 0.4, reachL: [255, 680 - 15 * Math.abs(Math.sin(t * 9))] as P2, reachR: [345, 680 - 15 * Math.abs(Math.sin(t * 9 + 1))] as P2 }), { lift: (t) => 0.05 * Math.abs(Math.sin(t * 9)), talk: (t) => talkOf(["w11"], 29.25 + t), hold: (p) => { boater(p, LAST_HEAD); freckles(p, LAST_HEAD, 1); } })] };

// ==== s18b (30.45-30.9): cut: Carvajal runs on along the road ====
const s18b: Shot = { id: "s18b", drift: [1.0, 1.0, 0, 0],
  under: (g, t) => { sideCtx("s18b", t); const x = OX + 10 - 0.9 + 3.0 * t, c = P("s18b", [x, 0, GZ]); runner(g, c, pxm("s18b", [x, 0, GZ]), 1, CARVAJAL, 71, 3.0 * t + RUNPH.s18b[0][1], "pained", RUNPH.s18b[0][0]); }, actors: [] };

// ==== s19 (30.9-32.75): the finish: Hicks walks over the line slowly, swaying, on his own; two trainers stand at the posts with their hands out ====
const s19: Shot = { id: "s19", drift: [1.0, 1.04, 0, 0],
  over: (g, t) => { sideCtx("s19", t); const x = FX - 2.0 + 1.0 * t + 0.25 * t * t; finish(g, "s19", FX + 0.6, x, () => walker(g, P("s19", [x, 0, GZ]), pxm("s19", [x, 0, GZ]), 1, HICKS, 61, x - (FX - 2.0), 6 * Math.sin(t * 4), "dazed", 0.6)); },      // (drawn over the standers: he is nearer than they are)
  actors: [0].map((i) => person(i ? TRAINER : OFFICIAL(0), i ? TRH : OH, 91 + i * 5, GZ, still(FX + (i ? 2.35 : 2.1), i ? 3.0 : 3.5), (t) => stand({ facing: -1, expr: "nervous", look: -0.4, headTilt: 4 * Math.sin(t * 5 + i), reachL: [235, 640 - 10 * Math.sin(t * 6 + i)] as P2, reachR: [365, 640 - 10 * Math.sin(t * 6 + i + 1)] as P2 }), { hold: (p, h) => { p.dot(h[0][0], h[0][1], 15); p.dot(h[1][0], h[1][1], 15); } })).concat(crowdOn("s19", FX - 0.1, true)) };      // (hands held out at the waist, ready, never touching him)

// ==== s20 (32.75-34.1): Hicks, front-on, holds his gold medal by its ribbon at his chest, a dazed half-smile ====
const s20: Shot = { id: "s20", drift: [1.04, 1.12, 0, 0], capForce: 330,
  actors: [person(HICKS, HH, 61, GZ, still(FX + 1.0, -1.6), (t) => stand({ facing: 0, expr: t < 0.4 ? "dazed" : "smile", blink: 0.4, headTilt: 5 * Math.sin(t * 4), reachL: [272, 575 - 25 * pulse(t, 0.5, 0.4) - 25 * pulse(t, 1.0, 0.3)] as P2, reachR: [328, 575 - 25 * pulse(t, 0.5, 0.4) - 25 * pulse(t, 1.0, 0.3)] as P2 }),
    { rot: (t) => 4 * Math.sin(t * 3.5), hold: (p, h, t) => { const top: P2 = [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2]; medal(p, top, 110, 0.12 * Math.sin(t * 4)); p.dot(h[0][0], h[0][1], 15); p.dot(h[1][0], h[1][1], 15); } }), ...crowdOn("s20", FX + 1, true)] };      // (he lifts the medal a little, twice, at his chest; the stand cheers)

// ==== s21 (34.1-37.3): Lorz, standing, reads a newspaper held in both hands: LORZ BANNED FOR LIFE; he turns it over: LORZ WINS BOSTON MARATHON 1905; he pumps a fist at his chest ====
const s21: Shot = { id: "s21", drift: [1.0, 1.06, 0, 0], capForce: 1720,
  actors: [person(LORZ, LH, 52, GZ, still(FX + 8.2, -1.2), (t) => { const up = ease(t / 0.3); return stand({ facing: 0, expr: t < 0.5 ? "neutral" : "pained", look: 0.0, headTilt: 6 * up, reachL: [250, lerp(640, 570, up)] as P2, reachR: [350, lerp(640, 570, up)] as P2 }); },
    { hold: (p, h, t) => { newspaper(p, h[0], h[1], "LORZ", "BANNED FOR LIFE", 0); p.dot(h[0][0], h[0][1], 15); p.dot(h[1][0], h[1][1], 15); } }), ...crowdOn("s21", FX + 8, false)] };      // (he lifts the newspaper to his chest and reads; his face falls)
// ==== s21b (35.2-36.7): insert, hands only: the newspaper's front page held up close: LORZ / BANNED FOR LIFE, shaking a little in his hands ====
const s21b: Shot = { id: "s21b", drift: [1.0, 1.05, 0, 0], blur: 10, capForce: 1720,
  under: (g, t) => { const p = new Pen(g), sh = 3 * Math.sin(t * 13), cx = 540 + sh, top = 520, bot = 1330, L = 110, Rr = 970;
    p.poly([[L, top], [Rr, top + 10], [Rr - 6, bot], [L + 6, bot - 8]].map((q) => [q[0] + sh, q[1]] as P2), "#f2ecda", 8);
    const tx = (s_: string, y: number, sz: number, f = "Georgia") => { g.save(); g.fillStyle = "#1b1420"; g.font = `900 ${sz}px ${f}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s_, cx, y); g.restore(); };
    tx("THE ST. LOUIS DAILY", top + 60, 40, "Georgia"); g.fillStyle = "#1b1420"; g.fillRect(L + 40 + sh, top + 95, Rr - L - 80, 5);
    tx("LORZ", top + 220, 190); tx("BANNED FOR LIFE", top + 380, 78, "Arial");
    g.strokeStyle = "#8a8070"; g.lineWidth = 6; for (let i = 0; i < 6; i++) for (const c of [0, 1]) { const x0 = L + 60 + c * 420 + sh; g.beginPath(); g.moveTo(x0, top + 480 + i * 48); g.lineTo(x0 + 340 - 40 * ((i + c) % 3 === 2 ? 1 : 0), top + 480 + i * 48); g.stroke(); }
    hand(p, [L + 20 + sh, bot - 60], 1, "#f0c8a8", "#f2efe6"); hand(p, [Rr - 20 + sh, bot - 60], -1, "#f0c8a8", "#f2efe6"); },      // (his two hands at the paper's lower corners, fingers over its edge)
  actors: [] };
// ==== s21c (36.7-37.3): "Briefly": Lorz drops the paper to his side and grins, a fist pumped at his chest ====
const s21c: Shot = { id: "s21c", drift: [1.04, 1.1, 0, 0], capForce: 1720,
  actors: [person(LORZ, LH, 52, GZ, still(FX + 8.2, -1.2), (t) => stand({ facing: 0, expr: t < 0.15 ? "doubt" : "grin", look: 0.0, reachL: [228, 690] as P2, reachR: [345, 590 - 45 * Math.abs(Math.sin(t * 10))] as P2 }),
    { hold: (p, h) => { const g = p.g, c = h[0]; g.save(); g.translate(c[0], c[1]); g.rotate(0.15); p.poly([[-40, 0], [40, 0], [34, 190], [-34, 190]], "#f2ecda", 6); g.restore(); p.dot(h[0][0], h[0][1], 15); p.dot(h[1][0], h[1][1], 15); } }), ...crowdOn("s21c", FX + 8, false)] };      // (the folded paper hanging from his left hand at his side)

// ==== s22 (37.3-39.3): Boston, spring: Lorz runs through the tape under the BOSTON 1905 banner ====
const s22: Shot = { id: "s22", drift: [1.0, 1.04, 0, 0],
  under: (g, t) => { sideCtx("s22", t); const p = new Pen(g), x = BX - 2.8 + 3.6 * t;
    banner(p, P("s22", [BX - 3.5, 2.8, GZ]), P("s22", [BX + 3.5, 2.8, GZ]), 4.0 * pxm("s22", [BX, 2.8, GZ]), "BOSTON 1905", t, "#e8f0e0");
    finish(g, "s22", BX + 0.6, x, () => runner(g, P("s22", [x, 0, GZ]), pxm("s22", [x, 0, GZ]), 1, LORZ, 52, 3.6 * t + RUNPH.s22[0][1], "grin", RUNPH.s22[0][0])); },
  actors: [] };

// ==== s23 (39.3-40.89): the roadside: a horn; a car passes behind him; Lorz glances at it and raises an eyebrow (into frame 1) ====
const s23: Shot = { id: "s23", drift: [1.0, 1.06, 0, 0],
  under: (g, t) => { const x = M0 + 120 - 3.4 + 5.0 * t, c = P("s23", [x, 2.2, GZ]), k = pxm("s23", [x, 2.2, GZ]); car(g, c, k, 1, t, { spin: x - M0, bump: 0, smoke: 1, cough: false, dust: 0.6, wave: false, lorz: false }); dust(g, [c[0] - 2.0 * k, c[1] - 0.2 * k], 0.8 * k, 0.6); },
  actors: [person(LORZ, LH, 52, GZ, still(M0 + 120.6, -2.2), (t) => stand({ facing: t < 0.45 ? 0 : -1, expr: t < 0.6 ? "neutral" : "doubt", look: t < 0.45 ? 0 : -0.6 }))] };

const SHOTS: Shot[] = [s1, s2, s3, s3b, s4, s5, s6, s7, s7b, s8, s9, s10, s11, s12, s12b, s13, s13b, s14, s15, s16, s17, s18, s18b, s19, s20, s21, s21b, s21c, s22, s23];
export const MARATHON_S = END;
const BY_ID = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
void dust;

export const MarathonFilm: React.FC<{ muted?: boolean }> = ({ muted }) => {
  const T = useT(); const spec = SPECS.find((q) => T >= q.t0 && T < q.t1) ?? SPECS[SPECS.length - 1];
  return <>
    <ShotView shot={BY_ID[spec.id]} spec={spec} t={T - spec.t0} words={WORDS} T={T} />
    {muted ? null : <Audio src={staticFile("craft/marathon-1904.wav")} />}
  </>; };
