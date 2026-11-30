// The Pig War (batch 2, Short 1): "A pig nearly started a war." in the Emu look: code-drawn toon figures and props over our own Blender plates
// (public/pig, blender/deck/pigwar_set.py). Shot list granskning/pig-war/bildlista-v1.md: an event every 1-2 s; every action has an approved
// precedent (Roberts v11 R, Blackbeard v13 B); arms bend at a real elbow and keep their length (armKeep); held props are drawn from the real
// hands; every effect after its cause. Nobody walks or runs; the pig never walks and is never shown hit.
import React from "react";
import { Audio, staticFile } from "remotion";
import { Pen, INK, mix, LAST_HEAD, bodyFront, LAST_HANDS, LAST_ARMS, LAST_REST, type FrontOpts, type Outfit } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, type Shot, type Actor, type P2, type V3 } from "./engine";
import { WORDS, talkOf, CUTLAR, MANAGER, YOUNGSOL, ADMIRAL, KAISER, MARINE, usSoldier } from "./cast";
import { pig, GROUND as PIG_GROUND, type PigOpts } from "./pig";
import { frigate, steamer, flagPole, bill, cuffs, spade, dirt, slateBoard, slateNib, armIn, token, islandMap, dispatch, document1872, pickelhaube, longboat, snow, leaves, daysPass, potato, signBoard, WOOD, WOOD_D, SKINH } from "./props";
import { cannon, quill, stamp } from "../blackbeardEmu/cast";
import { flash, puff } from "../itterEmu/cast";

const L0 = 2.3, ZG = 0.5;
const stand = (o: Partial<FrontOpts> = {}): FrontOpts => ({ mode: "stand", light: L0, armKeep: true, elbow: true, reachFront: true, ...o });
const still = (x: number, y: number) => () => [x, y] as [number, number];
const P = (id: string, q: V3): P2 => { const v = proj(id, q); return [v[0], v[1]]; };
const pxm = (id: string, q: V3) => proj(id, q)[1] - proj(id, [q[0], q[1], q[2] + 1])[1];
const mixP = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const pulse = (t: number, at: number, len = 0.25) => Math.sin(Math.PI * clamp((t - at) / len));
type Fr = { ft: number[]; k: number };
const frameOf = (id: string, x: number, y: number, h: number, z = ZG): Fr => { const ft = proj(id, [x, y, z]), hd = proj(id, [x, y, z + h]); return { ft, k: (ft[1] - hd[1]) / 835 }; };
const toDes = (F: Fr, q: P2): P2 => [(q[0] - F.ft[0]) / F.k + 300, (q[1] - F.ft[1]) / F.k + 985];
/** an actor standing on the meadow (its feet and its shadow at z = 0.5) */
const onGround = (o: Outfit, h: number, seed: number, at: (t: number) => [number, number], f: (t: number) => FrontOpts, x: Partial<Actor> = {}): Actor => ({ o, h, seed, sharp: true, at, f, lift: () => ZG, floor: () => ZG, ...x });
const dotR = () => (5.5 * 2 * LAST_HEAD.a) / 100;
let SCR: Pen | null = null;
/** where a pose rests its hands (design space), read by drawing it on a scratch canvas: every reach blends from here, so nothing snaps */
const restHands = (o: Outfit, f: FrontOpts): P2[] => { if (!SCR) { const cv = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(600, 1000) : document.createElement("canvas"); SCR = new Pen(cv.getContext("2d") as CanvasRenderingContext2D); }
  bodyFront(SCR, o, { ...f, reachL: undefined, reachR: undefined }); return LAST_HANDS.map((q) => [q[0], q[1]] as P2); };
/** a hand that comes in from (k = 1) or goes out to (k = 1) beyond the frame along its own sleeve (armIn's angle, degrees), from h (k = 0) */
const alongArm = (h: P2, ang: number, k: number): P2 => [h[0] - Math.sin((ang * Math.PI) / 180) * 1100 * k, h[1] + Math.cos((ang * Math.PI) / 180) * 1100 * k];
/** 0 -> 1 as a held action starts, 1 -> 0 as it ends (each over len seconds) */
const window01 = (t: number, a: number, b: number, len = 0.15) => ease((t - a) / len) * (1 - ease((t - b) / len));
const fist = (p: Pen, h: P2) => p.dot(h[0], h[1], dotR());

// ---- the pig, drawn at a world point (the ground under its neck, design x 800), 590 design units to the metre (a 1.5 m boar) ----
const PIG_DU_M = 590;
const pigAt = (g: CanvasRenderingContext2D, id: string, q: V3, o: PigOpts, dx = 0, mul = 1, flip = 1) => { const c = P(id, q), k = (pxm(id, q) / PIG_DU_M) * mul; g.save(); g.translate(c[0] + dx, c[1]); g.scale(k * flip, k); g.translate(-800, -PIG_GROUND);
  g.fillStyle = "rgba(10,8,12,0.35)"; g.beginPath(); g.ellipse(450, PIG_GROUND + 4, 330, 34, 0, 0, 7); g.fill();      /* (his contact shadow on the ground) */
  pig(new Pen(g), o); g.restore(); };

// ---- the cast's heights and face seeds ----
const CUT_H = 1.85, MAN_H = 1.72, YS_H = 1.55, ADM_H = 1.7, KAI_H = 1.8;
/** v20 (the v19 sweeps: elbows snapping in shot 3): a reach that swings round the shoulder at full arm's length between two hand places.
    The toon's elbow bends to one side or the other of the shoulder-hand line by a fixed bias, and changes side where that line lies along
    the bias: on a straight arm there is no bend to see change. The shoulder and the arm's length come from a dry-run draw of the same pose
    (off screen). toon.ts itself is unchanged (Roberts v11 and Blackbeard v13 stay byte-identical). */
const arcReach = (o: Outfit, base: FrontOpts, i: 0 | 1, from: P2, to: P2, k: number): P2 => { if (k <= 0) return from; if (k >= 1) return to;
  const c = new OffscreenCanvas(8, 8).getContext("2d") as unknown as CanvasRenderingContext2D; bodyFront(new Pen(c), o, base); const S = LAST_ARMS[i][0], L = LAST_REST[i];
  const a0 = Math.atan2(from[1] - S[1], from[0] - S[0]), a1 = Math.atan2(to[1] - S[1], to[0] - S[0]); let da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
  const r0 = Math.hypot(from[0] - S[0], from[1] - S[1]), r1 = Math.hypot(to[0] - S[0], to[1] - S[1]), rl = lerp(r0, r1, k), w = ease(Math.min(1, 4 * k, 4 * (1 - k))), r = rl + (Math.max(1.15 * L, rl) - rl) * w, a = a0 + da * k;
  return [S[0] + Math.cos(a) * r, S[1] + Math.sin(a) * r]; };
const CUT = (at: (t: number) => [number, number], f: (t: number) => FrontOpts, x: Partial<Actor> = {}) => onGround(CUTLAR, CUT_H, 61, at, f, x);
const MAN = (at: (t: number) => [number, number], f: (t: number) => FrontOpts, x: Partial<Actor> = {}) => onGround(MANAGER, MAN_H, 67, at, f, x);
const hatJump = (t: number, at: number): [number, number, number] | undefined => { const u = pulse(t, at, 0.28); return u > 0.01 ? [0, -55 * u, 6 * u] : undefined; };

// ==== s1 (0-2.25) / s28 (49.4-51.0): frame 1 and the loop: the pig close, chewing; soldiers by a cannon on the shore; the frigate in the bay ====
const S1PIG: V3 = [3085.45, -21.3, ZG];
const s1Frig = (g: CanvasRenderingContext2D, id: string, ports: number, guns: number, t: number) => { const q: V3 = [3146, -430, 0], c = P(id, q); frigate(g, c, pxm(id, q), -1, { ports: Array.from({ length: 9 }, (_, k) => clamp((ports - k * 0.04) / 0.12)), guns, t }); };
const shoreSoldiers = (id: string, jolt: number): Actor[] => [[3088.1, -37.4], [3087.4, -37.9]].map(([x, y], i) => onGround(usSoldier(i), 1.75, 171 + i, still(x, y), (t) => stand({ facing: i === 1 ? 0 : 1, expr: t > jolt ? "startled" : "neutral", tilt: t > jolt && t < jolt + 0.3 ? 5 * pulse(t, jolt, 0.3) : 0 })));
const pigShot = (id: string, chew: (t: number) => number, blink: (t: number) => number, ports: (t: number) => number, guns: (t: number) => number, jolt: number, drift: [number, number], liftOf: (t: number) => number = () => 0): Shot => ({ id, blur: 2.2, focus: 1.4, drift: [drift[0], drift[1], 0, 0],
  under: (g, t) => { s1Frig(g, id, ports(t), guns(t), t); },
  actors: [],      /* (no far soldiers: at phone size they merged with the ship into one blob, sweep C) */
  over: (g, t) => { pigAt(g, id, S1PIG, { chew: chew(t), potato: true, blink: blink(t), bobAmp: 2.2, lift: liftOf(t) }, -250); } });
const s1 = pigShot("s1", (t) => (t * 1.6) % 1, (t) => (t > 1.95 && t < 2.08 ? 1 : 0), (t) => clamp((t - 0.7) / 0.4), (t) => ease((t - 1.2) / 0.35), 1.7, [1.0, 1.04], (t) => 0.45 * window01(t, 0.8, 1.6, 0.25));      // (he lifts his head to look out at us, then back to chewing)
const S28D = 1.6;
const s28 = pigShot("s28", (t) => (((t - S28D) * 1.6) % 1 + 1) % 1, (t) => (t > 0.8 && t < 0.93 ? 1 : 0), () => 0, () => 0, 99, [1.04, 1.0], (t) => 0.45 * window01(t, 0.2, 0.9, 0.25));      // (the lift done well before the last frame, which is frame 1)      // (the last frame is frame 1: chew phase 0, the drift back at 1.0, the frigate's ports shut)

// ==== s2 (2.25-4.90): the table map from above: a red-sleeved hand slides the Union Jack token onto the island; a blue-sleeved hand slides the US token in
//      from the other side and pushes it into the British one, which tips over while the hand still pushes ====
const MAPC: P2 = [540, 940], MAPW = 740;      // (the map 925 px tall, its bottom at 1403: the caption fits under it at the usual height)
const tokPic = (q: P2): P2 => [MAPC[0] + q[0] * MAPW, MAPC[1] + q[1] * MAPW * 1.25];
const UK0: P2 = [-0.62, 0.05], UK1: P2 = [-0.04, -0.04], US0: P2 = [0.62, 0.1], US1: P2 = [0.124, -0.04], US2: P2 = [0.094, -0.04];      // (v19: Britain from the west, Vancouver Island's side, the United States from the east, as on the 1872 map)      // (bases 60 px in radius on a 740 px map: they touch at 0.162 apart; the push takes it 0.03 further, the British one tipping away)      // (bases 60 px in radius: touching at 0.146 of the map apart)
const s2: Shot = { id: "s2", capForce: 1460, blur: 1.5, focus: 1, drift: [1.0, 1.04, 0, 0], actors: [], extraZones: () => [[100, 420, 980, 1540]],
  over: (g, t) => { islandMap(g, MAPC[0], MAPC[1], MAPW, "1859");
    const uk = mixP(UK0, UK1, ease((t - 0.15) / 0.55)), push = ease((t - 1.78) / 0.22), us = mixP(mixP(US0, US1, ease((t - 1.15) / 0.6)), US2, push), tip = ease((t - 1.8) / 0.2);
    token(g, tokPic([uk[0] - 0.03 * push, uk[1]]), 2.0, "uk", tip, -1);      /* (pushed along by the US token's base as it tips) */ token(g, tokPic(us), 2.0, "us");
    const ukA = 35, usA = -35;      // (the British arm from the lower right, the American from the lower left: each comes and goes along its own sleeve)
    const ukH: P2 = t < 0.75 ? tokPic(uk) : alongArm(tokPic(UK1), ukA, ease((t - 0.75) / 0.4));
    const usH: P2 = t < 1.15 ? alongArm(tokPic(US0), usA, 1 - ease((t - 0.75) / 0.4)) : t < 2.15 ? tokPic(us) : alongArm(tokPic(US2), usA, ease((t - 2.15) / 0.4));
    if (t < 1.15) armIn(g, [ukH[0] - 20, ukH[1] + 40], 1400, ukA, "#b8262c", "#f1efe6", 0.8);
    if (t > 0.7) armIn(g, [usH[0] + 20, usH[1] + 40], 1400, usA, "#3a4e86", "#d9b05a", 0.8); } };

// ==== s3 (4.90-7.70) / s9 (15.6-17.7) / s10 (17.7-19.7): the two-shot at the fence, the gate between them ====
const MAN_XY: [number, number] = [2990.3, 33.62], CUT_XY: [number, number] = [2990.3, 34.58];
const manRest = (f: number) => restHands(MANAGER, stand({ facing: f as 1 })), cutRest = (f: number) => restHands(CUTLAR, stand({ facing: f as -1 }));
const s3: Shot = { id: "s3", blur: 1.6, focus: 4.2, drift: [1.0, 1.12, 0, 40],
  actors: [MAN(still(...MAN_XY), (t) => stand({ facing: 1, expr: t < 0.95 ? "stern" : "shout", reachR: arcReach(MANAGER, stand({ facing: 1, expr: t < 0.95 ? "stern" : "shout", hatOff: hatJump(t, 0.95), look: 0.4, headTilt: 5 * Math.sin(t * 5) }), 1, manRest(1)[1], [600, 440 + 25 * Math.sin(t * 7)], ease(t / 0.25) * (1 - ease((t - 1.5) / 0.3))), hatOff: hatJump(t, 0.95), look: 0.4, headTilt: 5 * Math.sin(t * 5) })),
    CUT(still(...CUT_XY), (t) => { const pt = ease((t - 1.8) / 0.22), jab = 30 * (pulse(t, 2.15, 0.18) + pulse(t, 2.45, 0.18)); return stand({ facing: -1, expr: "stern", look: -0.4, reachL: arcReach(CUTLAR, stand({ facing: -1, expr: "stern", look: -0.4 }), 0, cutRest(-1)[0], [60 - jab, 500], pt) }); })] };
const s9Bill: P2 = [470, 540];      // (at his chest, clear of his face and whiskers)
const s9: Shot = { id: "s9", blur: 1.6, focus: 4.2, drift: [1.0, 1.12, -30, 40],
  actors: [MAN(still(...MAN_XY), (t) => { const up = ease((t - 0.1) / 0.3), tapW = window01(t, 0.75, 1.6), tap = pulse(t, 0.9, 0.2) + pulse(t, 1.4, 0.2), wv = 35 * Math.sin(t * 7) * window01(t, 0.45, 0.7, 0.1);
      const hold: P2 = [s9Bill[0] + wv, s9Bill[1]], rest = manRest(1);
      return stand({ facing: 1, expr: "stern", look: 0.5, headTilt: 4 * Math.sin(t * 6), reachR: mixP([rest[1][0] + 30, rest[1][1] - 20], hold, up), reachL: mixP(rest[0], [hold[0] - 131, hold[1] - 10 + 30 * tap], tapW)      /* (his free hand taps along the bill's left edge, never on its face: his arm is behind it) */ }); },
    { hold: (p, h) => { const br = restHands(MANAGER, stand({ facing: 1 }))[0]; p.stroke([[br[0] + 2, br[1] - 80], [br[0] + 22, br[1] - 80]], 8, "#2a1a10"); p.ell(br[0] + 22, br[1] - 70, 7, 9, null, 4); cuffs(p, [br[0] + 12, br[1] - 60], 1.0, 0); bill(p, [h[1][0] - 62, h[1][1] + 80], 1.15); fist(p, h[1]); fist(p, h[0]); } }),      /* (in his hand from the shot's first frame: held low, then raised; the handcuffs at his belt; his free hand drawn over the bill when it taps it) */
    CUT(still(...CUT_XY), (t) => stand({ facing: -1, reachL: cutRest(-1)[0], reachR: cutRest(-1)[1], expr: t < 1.7 ? "stern" : "shock", tilt: -7 * ease((t - 1.7) / 0.2), look: -0.4, hatOff: [0, -70 * ease((t - 1.7) / 0.08), 4 * ease((t - 1.7) / 0.08)] }))] };
const s10: Shot = { id: "s10", blur: 1.6, focus: 4.2, drift: [1.12, 1.02, 30, -40, -30, 40],      /* (it opens on shot 9's last framing: no jump at the cut) */
  actors: [MAN(still(...MAN_XY), (t) => { const rest = manRest(1); return stand({ facing: 1, expr: t < 1.7 ? "stern" : "shout", look: 0.5, hatOff: hatJump(t, 1.7), reachR: mixP(s9Bill, [rest[1][0] + 30, rest[1][1] - 20], ease(t / 0.4)), reachL: rest[0] }); },      /* (v21: his free arm hangs in front of him, as at the end of shot 9: no pop at the cut) */
    { hold: (p, h) => { const br = restHands(MANAGER, stand({ facing: 1 }))[0]; p.stroke([[br[0] + 2, br[1] - 80], [br[0] + 22, br[1] - 80]], 8, "#2a1a10"); p.ell(br[0] + 22, br[1] - 70, 7, 9, null, 4); cuffs(p, [br[0] + 12, br[1] - 60], 1.0, 0); bill(p, [h[1][0] - 62, h[1][1] + 80], 1.15); fist(p, h[1]); fist(p, h[0]); } }),      /* (v22: his free hand drawn over the cuffs, as in shot 9) */      /* (the bill still in his hand, lowered: it does not vanish at the cut; the handcuffs at his belt) */
    CUT(still(...CUT_XY), (t) => { const pt = ease((t - 1.2) / 0.2), shake = window01(t, 0.1, 0.9, 0.1); return stand({ facing: -1, tilt: -7 * (1 - ease(t / 0.3)), hatOff: [0, -70 * (1 - ease(t / 0.15)), 4 * (1 - ease(t / 0.15))], expr: t < 0.15 ? "shock" : t < 1.2 ? "stern" : "shout", look: -0.4 + 0.8 * Math.sin((t - 0.1) * 14) * shake, headTilt: 7 * Math.sin((t - 0.1) * 14) * shake, reachL: cutRest(-1)[0], reachR: mixP(cutRest(-1)[1], [60, 420], pt) }); })] };      /* (v23: both arms in the reaching pose, as in shot 9: drawn alike across the cut) */      /* (v22: the near arm across his body: its path never crosses the elbow solve's turning lines, so the bend never changes side) */      /* (he shakes his head: the head turns side to side; the body stays put) */

// ==== s4 (7.70-9.30): dawn, the potato patch: the farmer in his doorway leans out, sees the pig, flings his arm at it ====
const s4: Shot = { id: "s4", blur: 1.4, focus: 15, drift: [1.0, 1.05, 0, 0],
  under: (g, t) => { g.save(); g.fillStyle = "rgba(255,190,120,0.10)"; g.fillRect(0, 0, 1080, 1920); g.restore(); pigAt(g, "s4", [3000.0, 56.5, ZG], { chew: (t * 1.6) % 1, potato: true }, 0, 1, -1);      /* (facing him, by the cabin wall to his right, clear of his figure) */ },      // (dawn: a warm wash; the pig small in the patch, rooting)
  actors: [onGround(CUTLAR, CUT_H, 61, still(2998.9, 57.45), (t) => stand({ expr: t < 0.85 ? "neutral" : "shout", tilt: 6 * ease((t - 0.1) / 0.3), look: 0.6, reachL: mixP(restHands(CUTLAR, stand({ facing: 1 }))[0], [580, 500], ease((t - 0.85) / 0.15)), facing: 1 } as FrontOpts)      /* (v24: he flings the arm across his body at the pig: its path never crosses the elbow solve's turning lines) */, { lift: () => 0.62, floor: () => 0.62 })] };

// ==== s5 (9.30-10.75): close: the pig looks up, cheeks stuffed, a potato leaf on his snout; a blink ====
const S5PIG: V3 = [3001.7, 46.83, ZG];
const s5: Shot = { id: "s5", blur: 2.0, focus: 2, drift: [1.0, 1.05, 0, 0], actors: [],
  over: (g, t) => pigAt(g, "s5", S5PIG, { chew: (t * 1.4) % 1, jawAmp: 0.15, lift: ease((t - 0.1) / 0.35), cheeks: 1, leaf: true, blink: t > 0.9 && t < 1.03 ? 1 : 0 }, -170) };

// ==== s6 (10.75-12.10): the cabin side-on: a flash and a puff at the window; a potato pops up out of the plants and flies on along the shot's line ====
const WIN: V3 = [3001.3, 57.78, 1.95], S6FIRE = 0.25;
const s6Gun = (t: number) => { const rc = 0.12 * pulse(t, S6FIRE, 0.2); return { butt: [3001.0, 58.1 + rc, 1.97] as V3, muzzle: [3000.98, 57.25 + rc, 1.86] as V3 }; };      // (out through the window's open left pane, clear of the mullion)      // (the musket's barrel out of the window toward the patch; it jolts back at the shot)
const s6Pot = (t: number): V3 => { const u = clamp((t - S6FIRE - 0.05) / 0.85); return [lerp(3000.95, 3001.4, u), lerp(51.4, 47.2, u), 1.0 + 1.6 * u - 1.3 * u * u]; };      // (knocked out of his mouth by the ball: onward from the window, up over the woodpile, toward us)
const s6: Shot = { id: "s6", blur: 1.4, focus: 6, drift: [1.0, 1.03, 0, 0], actors: [],
  over: (g, t) => { const p = new Pen(g), gun = s6Gun(t), m = P("s6", gun.muzzle), b0 = P("s6", gun.butt), s = pxm("s6", WIN);
    { const c = [[3000.74, 57.76, 1.54], [3001.26, 57.76, 1.54], [3001.26, 57.76, 2.36], [3000.74, 57.76, 2.36]].map((q) => P("s6", q as V3)); p.poly(c, "#07070a", 4); }      // (the left pane open: a dark opening)
    p.stroke([b0, m], Math.max(9, s * 0.09), INK); p.stroke([b0, m], Math.max(6, s * 0.06), "#5a5a64"); p.ell(m[0], m[1], Math.max(7, s * 0.05), Math.max(7, s * 0.05), "#6a6a74", Math.max(3, s * 0.02)); p.dot(m[0], m[1], Math.max(4, s * 0.028), "#0a0a0e");      // (the barrel pointing almost at us: a short iron tube and its muzzle seen end-on, the bore dark)
    flash(p, m, s * 0.7, (t - S6FIRE) / 0.12, 180); puff(p, [m[0], m[1] - s * 0.1], s * 0.7, (t - S6FIRE - 0.04) / 1.0, "#e6e6e6");
    if (t > S6FIRE + 0.05 && t < S6FIRE + 0.92) { const q = s6Pot(t), a = P("s6", [3000.2, 49.55, 1.33]), b = P("s6", [3001.7, 49.55, 1.33]), sl = (b[1] - a[1]) / (b[0] - a[0]);
      g.save(); void a; void sl; if (q[1] > 49.55) { const C: [number, number, number][] = []; for (const yy of [49.55, 49.95, 50.35, 50.75, 51.15]) for (const [n, z] of [[5, 0.62], [4, 0.9], [3, 1.18]] as [number, number][]) for (let k = 0; k < n; k++) { const lc = P("s6", [3000.95 + (k - (n - 1) / 2) * 0.3, yy, z]); C.push([lc[0], lc[1], pxm("s6", [3000.95, yy, z]) * 0.15 * 1.1]); }      // (each log sampled along its length: its long side shows too)      // (a margin over the log's drawn rim)
        const x0 = Math.min(...C.map((c) => c[0] - c[2])), x1 = Math.max(...C.map((c) => c[0] + c[2])); g.beginPath(); g.rect(-50, -50, 1180, 2020); g.moveTo(x0, 2000);
        for (let x = x0; x <= x1; x += 2) { let y = 2000; for (const [cx, cy, r] of C) if (Math.abs(x - cx) < r) y = Math.min(y, cy - Math.sqrt(r * r - (x - cx) * (x - cx))); g.lineTo(x, y); }
        g.lineTo(x1, 2000); g.closePath(); g.clip("evenodd"); }      // (behind the woodpile: the pile as one solid mass under its logs' top outline; nothing shows through the gaps)
      potato(p, P("s6", q), pxm("s6", q) * 0.09, t * 10); g.restore(); } } };

// ==== s7 (12.10-13.20): close: the farmer at the window, smoke drifting by: brows up, mouth an O ("...Oops."), eyes dart ====
const winClip = (id: string) => (): P2[] => [[3000.7, 57.84, 1.5], [3001.9, 57.84, 1.5], [3001.9, 57.84, 2.4], [3000.7, 57.84, 2.4]].map((q) => P(id, q as V3));
const s7: Shot = { id: "s7", blur: 1.6, focus: 3.2, drift: [1.0, 1.05, 0, 0],
  actors: [{ o: CUTLAR, h: CUT_H, seed: 61, sharp: true, at: still(3001.3, 58.9), lift: () => 0.42, floor: () => 0.42, clip: winClip("s7"),
    hold: (p, h, t) => { const hd = h[1], g2 = p.g; g2.save(); g2.translate(hd[0], hd[1]); g2.rotate(0.62); p.poly([[-9, 160], [9, 160], [7, 30], [-7, 30]], "#7a4e2e", 5); p.poly([[-5, 30], [5, 30], [4, -420], [-4, -420]], "#55555e", 4); p.ell(0, -422, 6, 4, "#1a1a1e", 3); g2.restore(); fist(p, hd); const mz: P2 = [hd[0] + 420 * Math.sin(0.62), hd[1] - 420 * Math.cos(0.62)]; void mz;      /* (no smoke: it had cleared by the end of shot 6) */ },      /* (held across his chest, the muzzle up beside his head, clear of the hat) */      /* (the musket he fired, held upright beside him; a last wisp from its muzzle, rising away from his face) */
    f: (t) => stand({ facing: 0, reachR: [400, 520], expr: t < 0.05 ? "neutral" : "shock", look: t < 0.8 ? -0.1 : 0.7, hatOff: [0, -70 * ease((t - 0.02) / 0.08), -4 * ease((t - 0.02) / 0.08)] }), talk: (t) => talkOf(["d5"], t + 12.1) }],      /* (his hat jumps up off his head as he startles: the raised brows stay on his face) */
};

// ==== s8 (13.20-15.60): the company's sign; the British flag runs up the farm's pole, a farmhand hauling hand over hand ====
const POLE: V3 = [2975.5, 37.3, ZG], POLE_H = 7.5;
const s8Up = (t: number) => ease((t - 0.45) / 1.15);      // (it starts once his hands are on the halyard)
/** the halyard's hauling part, drawn in the hauler's own design space: from the pole's top down to his upper drawn hand while he hauls, to the cleat as he lets go */
const haulRope = (id: string, pole: V3, h: number, w: number) => (p: Pen, hands: P2[], _t: number, toD: (q: P2) => P2) => { const top = toD(P(id, [pole[0], pole[1], pole[2] + h])), c0 = P(id, [pole[0], pole[1], ZG + 1.1]), cl = toD([c0[0] - pxm(id, [pole[0], pole[1], ZG + 1.1]) * 0.12, c0[1]]),      /* (the cleat stands off the pole, so the rope shows as its own line) */ up = hands[0][1] < hands[1][1] ? hands[0] : hands[1], end = mixP([cl[0] - 4, cl[1]], up, w);
  const unit = Math.hypot(toD([1, 0])[0] - toD([0, 0])[0], toD([1, 0])[1] - toD([0, 0])[1]); p.stroke([[top[0] - 3, top[1]], end], 2.5 * unit, "#2a2a30"); };      // (2.5 px on screen at any size: a rope that shows)
/** the picture point of a hauler's upper hand (design targets as his pose draws them) */
const haulHand = (F: Fr, hx: number, ph: number, w: number, rest: P2[], cleat: P2): P2 => { void rest; const L: P2 = [hx - 14, 470 + 80 * Math.sin(ph)], Rr: P2 = [hx, 470 - 80 * Math.sin(ph)], d = L[1] < Rr[1] ? L : Rr, hand: P2 = [F.ft[0] + (d[0] - 300) * F.k, F.ft[1] + (d[1] - 985) * F.k]; return mixP(cleat, hand, w); };      // (tied off at its cleat on the pole while nobody hauls; in his hand while he hauls)
const s8: Shot = { id: "s8", blur: 1.4, focus: 4, drift: [1.0, 1.16, 40, 60],
  under: (g, t) => { const f0 = P("s8", POLE), f1 = P("s8", [POLE[0], POLE[1], ZG + POLE_H]), s = pxm("s8", POLE), F = frameOf("s8", 2975.07, 36.95, 1.75), hx = toDes(F, P("s8", [POLE[0], POLE[1], ZG + 1.2]))[0] - 18;
    void F; void hx; flagPole(g, f0, f1, s8Up(t), "uk", s * 1.4, t, undefined, f1); const cl = P("s8", [POLE[0], POLE[1], ZG + 1.1]); new Pen(g).poly([[cl[0] - s * 0.16, cl[1] - 4], [cl[0] + s * 0.02, cl[1] - 4], [cl[0] + s * 0.02, cl[1] + 4], [cl[0] - s * 0.16, cl[1] + 4]], "#3a3a40", 2); },      /* (the cleat on the pole's left; the hauling part is drawn from his hand, in hold) */      /* (the halyard's hauling part runs down to his hand) */
  actors: [onGround({ jacket: "#6a5a44", pants: "#4a3a2a", boots: "#2a2220", hat: "slouch", cap: "#6a5a3a", build: "adult" }, 1.75, 181, still(2975.07, 36.95), (t) => { const w = window01(t, 0.3, 1.6), ph = t * 9, F = frameOf("s8", 2975.07, 36.95, 1.75), hx = toDes(F, P("s8", [POLE[0], POLE[1], ZG + 1.2]))[0] - 18, rest = restHands({ jacket: "#6a5a44", pants: "#4a3a2a", boots: "#2a2220", hat: "slouch", cap: "#6a5a3a", build: "adult" }, stand({ facing: 1 }));
    return stand({ facing: 1, expr: w > 0.5 ? "pained" : "neutral", reachL: mixP([hx + 10, 600], [hx - 14, 470 + 80 * Math.sin(ph)], w), reachR: mixP([hx, 560], [hx, 470 - 80 * Math.sin(ph)], w) }); }, { hold: (p, hands, t, toD) => haulRope("s8", POLE, POLE_H, window01(t, 0.3, 1.6))(p, hands, t, toD) })],      /* (on the pole's left, the flag flying out to the right: beside the pole, hauling hand over hand on the halyard; v24: his left hand rests at his chest before and after, on the rope's side, so that arm's bend never changes side) */
  over: (g) => { const c = P("s8", [2978.0, 32.25, ZG + 1.55]), s = pxm("s8", [2978.0, 32.25, ZG + 1.55]); signBoard(g, c, s * 1.3, ["HUDSON'S BAY", "COMPANY"], s * 1.6); } };

// ==== s11 (19.70-21.75): close: the manager reddens, holds up handcuffs; steam puffs from his ears ====
const s11Red = (t: number) => ease((t - 0.1) / 0.6);
const s11: Shot = { id: "s11", blur: 1.8, focus: 2.6, drift: [1.0, 1.05, 0, 0],
  actors: [{ o: MANAGER, h: MAN_H, seed: 67, sharp: true, at: still(2990.4, 33.4), lift: () => ZG, floor: () => ZG,
    f: (t) => { const rest = restHands(MANAGER, stand({ facing: 0 })), belt: P2 = [rest[0][0] + 12, rest[0][1] - 60], grab = ease((t - 0.15) / 0.2), up = ease((t - 0.45) / 0.35);      /* (v23: up in front of his chest) */      /* (65 and 39 degrees below level: the arm at full length across the elbow solve's turning line at 50 degrees, the hand inside the picture) */            /* (out: the arm straight down and out to his side, where the elbow's bend changes side with no bend to see; then up to show the cuffs) */
      return stand({ facing: 0, expr: "shout", reachR: [rest[1][0] + 30, rest[1][1] - 20], reachL: mixP(mixP(rest[0], belt, grab), [240, 520], up) }); },
    hold: (p, h, t) => { const rest = restHands(MANAGER, stand({ facing: 0 })), belt: P2 = [rest[0][0] + 12, rest[0][1] - 60]; bill(p, [h[1][0] - 62, h[1][1] + 80], 1.15); fist(p, h[1]);      /* (the bill still in his right hand, held inward clear of the frame's edge, low, as at the end of the last shot) */
      if (t < 0.35) { p.stroke([[belt[0] - 10, belt[1] - 20], [belt[0] + 10, belt[1] - 20]], 8, "#2a1a10"); p.ell(belt[0] + 10, belt[1] - 10, 7, 9, null, 4); } cuffs(p, t < 0.35 ? belt : h[0], 1.0, t < 0.35 ? 0 : t); fist(p, h[0]); },      /* (hung on a hook at his belt until taken) */      /* (the handcuffs hang at his belt until his left hand takes them, then go up with it) */
    fx: (p, t) => { const r = s11Red(t); if (r > 0) { const hd = LAST_HEAD, g = p.g; g.save(); g.beginPath(); g.ellipse(hd.x, hd.y + hd.b * 0.18, hd.a * 0.46, hd.b * 0.6, 0, 0, 7); g.clip();      /* (the flush on the face only: inside the whiskers, under the brim) */ g.globalCompositeOperation = "multiply"; g.fillStyle = `rgba(255,96,80,${(0.55 * r).toFixed(3)})`; g.fillRect(hd.x - hd.a, hd.y - hd.b, 2 * hd.a, 2 * hd.b); g.restore(); }      // (his face reddens: a multiply tint inside the head's outline, the features still drawn through it)
      for (const [at0, sd] of [[1.05, -1], [1.55, 1], [1.75, -1]] as [number, number][]) { const u = (t - at0) / 0.6; if (u > 0 && u < 1) { const hd = LAST_HEAD; puff(p, [hd.x + sd * hd.a * 1.15 + sd * 30 * u, hd.y - 60 * u], 40, u, "#f4f6f8"); } } } }],      // (steam from his ears, out to the sides: never over the face)
};

// ==== s12 (21.75-23.30): wide: a US steamer noses in by the wharf; the soldiers on its deck jolt to attention ====
const s12X = (t: number) => lerp(2995, 2962, ease(t / 1.3)), S12Y = -125, S12K = 0.8;      // (from the left, heading right toward the wharf beyond the frame's right edge; a 24 m steamer)
const s12: Shot = { id: "s12", blur: 1.3, focus: 60, drift: [1.0, 1.04, 0, 0],
  under: (g, t) => { const q: V3 = [s12X(t), S12Y, 0]; steamer(g, P("s12", q), pxm("s12", q) * S12K, 1, t); },
  actors: [0, 1, 2, 3, 4, 5].map((i) => ({ o: usSoldier(i + 3), h: 1.75, seed: 191 + i, sharp: true, at: (t: number) => [s12X(t) - [-8.6, -6.6, -4.8, 3.4, 5.2, 7.0][i], S12Y - 0.4] as [number, number],      /* (fore and aft of the paddle box, never over it: the drawing's x runs against the world's here, so the offsets are negated) */ lift: () => 2.6 * S12K, floor: () => 2.6 * S12K,
    f: (t: number) => stand({ facing: 0, expr: t > 0.85 ? "startled" : "neutral", tilt: 4 * pulse(t, 0.85, 0.3) }) }))};

// ==== s13 (23.30-24.75) / s17 (29.90-31.35): the camp slate: a hand chalks CO. D: 64 MEN; later wipes 64 and chalks 461 ====
const SLATE: V3 = [3097.2, -23.6, ZG + 1.55];
const slateAt = () => ({ c: P("s13", SLATE), w: pxm("s13", SLATE) * 0.75 });
/** the chalk's point along two lines of text written over [a, b] seconds: through each letter in turn, lifted from line 1's end to line 2's start (0.12 s); the line being written and how far */
const SLA = -60;      // (the chalk arm comes in from the lower right: its sleeve runs out of the right edge, above the caption band)
const chalkAt = (g: CanvasRenderingContext2D, c: P2, w: number, L: string[], t: number, a: number, b: number, from = 0, gap = 2.5) => { const n0 = L[0].length, n1 = L[1].length, total = n0 + gap + n1 - from;
  const p = from + clamp((t - a) / (b - a)) * total;
  if (p <= n0) { const k = Math.floor(p), u = p - k, A = slateNib(g, c, w, L, 0, k), B = slateNib(g, c, w, L, 0, Math.min(n0, k + 1)); const nib = mixP(A, B, u); return { nib, reveal: [0, nib[0]] as [number, number] }; }
  if (p <= n0 + gap) { const u = ease((p - n0) / gap), A = slateNib(g, c, w, L, 0, n0), B = slateNib(g, c, w, L, 1, 0); return { nib: [lerp(A[0], B[0], u), lerp(A[1], B[1], u) - 30 * Math.sin(Math.PI * u)] as P2, reveal: [1, -1e4] as [number, number] }; }
  const q = p - n0 - gap, k = Math.floor(q), u = q - k, A = slateNib(g, c, w, L, 1, k), B = slateNib(g, c, w, L, 1, Math.min(n1, k + 1)); const nib = mixP(A, B, u); return { nib, reveal: [1, nib[0]] as [number, number] }; };
/** a stick of chalk held at the nib, pointing back along the arm */
const chalk = (p: Pen, nib: P2, s: number) => { const g = p.g; g.save(); g.translate(nib[0], nib[1]); g.rotate(-0.5); p.poly([[-6 * s, 0], [6 * s, 0], [6 * s, 40 * s], [-6 * s, 40 * s]], "#f6f6f0", 3); g.restore(); };
const s13: Shot = { id: "s13", blur: 2.2, focus: 2.4, drift: [1.0, 1.05, 0, 0], actors: [],
  over: (g, t) => { const { c, w } = slateAt(), L = ["U.S. ARMY", "64 MEN"], ch = chalkAt(g, c, w, L, t, 0.1, 1.0, 0, 8);      /* (v21: the move from the first line to the second gets more of the time: no hand step over 150 px) */ slateBoard(g, c, w, L, 0, 0, t >= 1.0 ? [1, 1e4] : ch.reveal); slateLedge(g, c, w);
    const h: P2 = t < 1.02 ? ch.nib : alongArm(slateNib(g, c, w, L, 1, 6), SLA, ease((t - 1.02) / 0.4)); chalk(new Pen(g), h, 1); armIn(g, [h[0] + 30, h[1] + 30], 1600, SLA, "#3a4e86", "#d9b05a", 0.55); } };
/** the slate's chalk ledge: a wooden shelf along the frame's foot (its top face, then its front), on which the chalk and the rag lie */
const slateLedge = (g: CanvasRenderingContext2D, c: P2, w: number) => { const p = new Pen(g), y0 = c[1] + w * 0.7, x0 = c[0] - w * 0.54, x1 = c[0] + w * 0.54;
  p.poly([[x0, y0], [x1, y0], [x1 + 12, y0 + 34], [x0 - 12, y0 + 34]], "#a07a4e", 4); p.poly([[x0 - 12, y0 + 34], [x1 + 12, y0 + 34], [x1 + 12, y0 + 52], [x0 - 12, y0 + 52]], "#6e4f30", 4); };
const s17: Shot = { id: "s17", blur: 2.2, focus: 2.4, drift: [1.05, 1.08, 0, 0], actors: [],
  over: (g, t) => { const { c, w } = slateAt(), L1 = ["U.S. ARMY", "64 MEN"], L2 = ["U.S. ARMY", "461 MEN"], ch = chalkAt(g, c, w, L2, t, 0.76, 1.06, L2[0].length + 2.5), p = new Pen(g);
    const line2 = slateNib(g, c, w, L1, 1, 0), line2end = slateNib(g, c, w, L1, 1, 6), wipeX = lerp(line2[0] - 20, line2end[0] + 30, ease((t - 0.04) / 0.26));      // (the rag sweeps along the line, left to right)
    const ledge: P2 = [c[0] + w * 0.32, c[1] + w * 0.7 + 6], ragRest: P2 = [ledge[0] + 10, ledge[1] + 4], chalkRest: P2 = [ledge[0] - 40, ledge[1] + 2];      /* (both lying on the ledge's top face) */      // (the slate's ledge: the chalk lies there while the rag is used; the rag is set down there after)
    if (t < 0.3) slateBoard(g, c, w, L1, 0, 0, undefined, [1, wipeX]); else slateBoard(g, c, w, L2, 0, 0, t >= 1.06 ? [1, 1e4] : t < 0.76 ? [1, -1e4] : ch.reveal); slateLedge(g, c, w);
    const rag: P2 = [wipeX, line2[1] + 12 * Math.sin(t * 40)], start = slateNib(g, c, w, L2, 1, 0);
    const h: P2 = t < 0.3 ? rag : t < 0.42 ? mixP(rag, ragRest, ease((t - 0.3) / 0.12)) : t < 0.43 ? ragRest : t < 0.46 ? mixP(ragRest, chalkRest, ease((t - 0.43) / 0.03)) : t < 0.76 ? mixP(chalkRest, start, ease((t - 0.46) / 0.3)) : t < 1.07 ? ch.nib : alongArm(slateNib(g, c, w, L2, 1, 7), SLA, 0.85 * ease((t - 1.07) / 0.38));
    if (t >= 0.42) p.ell(ragRest[0], ragRest[1], 34, 24, "#b8b2a6", 4);      // (the rag, set down on the ledge, stays there)
    if (t < 0.45) chalk(p, chalkRest, 1);      // (the chalk lying on the ledge until he takes it up)
    if (t < 0.42) p.ell(h[0], h[1], 34, 24, "#b8b2a6", 4); else if (t >= 0.45) chalk(p, h, 1);
    armIn(g, [h[0] + 30, h[1] + 30], 1600, SLA, "#3a4e86", "#d9b05a", 0.55); } } as Shot;

// ==== s14 (24.75-26.60) / s19 (33.40-34.60): the bay: the frigate glides in; ports bang open one after another; guns run out; then two more ships ====
const FR1 = (t: number): V3 => [lerp(3110, 3070, ease(t / 0.9)), -130, 0];      // (v20: in from the west, the screen's left, as the British came)
const portsAt = (t: number, t0: number) => Array.from({ length: 9 }, (_, k) => clamp((t - t0 - Math.floor(k / 3) * 0.3) / 0.1));
const s14: Shot = { id: "s14", blur: 1.0, focus: 200, drift: [1.0, 1.04, 0, 0], actors: [],
  under: (g, t) => { const q2: V3 = [lerp(3065, 3025, ease((t - 0.5) / 1.0)), -330, 0]; if (t > 0.5) frigate(g, P("s14", q2), pxm("s14", q2), 1, { ports: Array(9).fill(1), guns: 1, wake: 1 - ease((t - 1.0) / 0.5), t });      // (a second warship, further out: "warships")
    const q = FR1(t); frigate(g, P("s14", q), pxm("s14", q), 1, { ports: portsAt(t, 0.55), guns: ease((t - 1.45) / 0.3), wake: 1 - ease((t - 0.7) / 0.5), t }); } };
const s19: Shot = { id: "s19", blur: 1.0, focus: 200, drift: [1.04, 1.07, 0, 0], actors: [],
  under: (g, t) => { const all = Array(9).fill(1);
    const q3: V3 = [lerp(2935, 2990, ease((t - 0.6) / 0.5)), -400, 0], q2: V3 = [lerp(3205, 3150, ease((t - 0.1) / 0.5)), -400, 0], q1: V3 = [3070, -400, 0];      // (three in a line far out across the bay: the first in the middle, one sliding in from each side)
    if (t > 0.6) frigate(g, P("s19", q3), pxm("s19", q3), -1, { ports: all, guns: 1, wake: 1 - ease((t - 0.9) / 0.3), t });
    if (t > 0.1) frigate(g, P("s19", q2), pxm("s19", q2), 1, { ports: all, guns: 1, wake: 1 - ease((t - 0.4) / 0.3), t });
    frigate(g, P("s19", q1), pxm("s19", q1), -1, { ports: all, guns: 1, t }); } };

// ==== s15 (26.60-28.60): the earth wall from the beach: a spadeful of dirt flies off a blade over the top every 0.5 s; the hands stay behind ====
const CREST_Y = -30.75, CREST_Z = 1.93;      // (the turf cap's front edge: the wall's visible top from the beach)
const throws = [[0.15, 3119.0], [0.45, 3121.0], [0.8, 3120.0], [1.1, 3119.0], [1.4, 3121.0], [1.7, 3120.0]] as [number, number][];      // (the three diggers, each throwing in turn)
/** where a spadeful thrown from the blade at x lands on the wall's sloping face (its front runs from y -32.2 at the meadow to -30.6 at the crest) */
const zFace = (y: number) => Math.max(0.5, 0.5 + (y + 32.2) * 0.875);      // (the face, and the meadow past its foot)
/* The throw, built on its motion (granskning/pig-war: the cause-line checks on v13-v15): the blade follows one smooth path - it rises over the
   crest, swings up and to the left, gathering speed and then slowing to rest, holds, and sinks back. The earth rides the blade's load point and
   leaves it at the swing's fastest moment, at the blade's own velocity: from then on it flies under gravity until it meets the wall's face (or
   leaves the picture), then slides a hand's breadth down the face and stops. Each lump keeps one size in the world (0.1 m): on screen it grows
   only as it comes nearer the camera. Each digger's kepi rides at his own handle's end, just over the crest. (Simulated against this camera
   in scratchpad tools/s15sim.py before it was written: v18: largest step 0.124 m a frame against a drawn lump 0.17 m across; it clears the crest by 0.19 m.) */
const ss5 = (x: number) => { const v = clamp(x); return v * v * v * (v * (6 * v - 15) + 10); };
const nrm = (v: V3): V3 => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
/* v19 (the v18 check: the blade stood still while the earth slid off it): the blade never stops in view. It rises (holding a moment at the
   top), swings up and to the left gathering speed, and at the swing's fastest moment the earth leaves it at the blade's own velocity. The blade
   then slows - its sideways motion slowest of all, so on screen it keeps moving left - while it falls at 6 m/s2, less than the earth's
   gravity, so the earth flies on ahead of it; it is below the crest before that digger's next throw. Simulated in tools/s15sim2.py: the
   blade's slowest on-screen speed after release 8 px a frame, the earth clear of it at 14; largest step 0.8 of the lump's drawn width;
   crest cleared by 0.25 m; growth x1.29. */
const S15V: V3 = [-1.0, -1.75, 1.84], S15H0 = nrm([0.35, 0.3, -0.9]), S15H1 = nrm([0.6, 0.3, -0.6]), S15HR = nrm([S15H0[0] + S15H1[0], S15H0[1] + S15H1[1], S15H0[2] + S15H1[2]]);
const S15REL = 0.375, S15T1 = 0.125, S15T = 0.2, S15TX = 0.5, S15GB = 6.0, S15LOADK = 0.12, S15RISE = 0.45, S15LUMP = 0.14;
const add3 = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const s15Blade = (u: number, x: number): { B: V3; H: V3 } => { const BR: V3 = [x - 0.1, -30.02, CREST_Z + 0.45], Bs = add3(BR, S15V, -S15T1 / 2);
  if (u < 0.25) { const k = ss5(u / 0.25); return { B: [Bs[0], Bs[1], Bs[2] - S15RISE * (1 - k)], H: nrm([S15H0[0] * (1 - k) + S15HR[0] * k, S15H0[1] * (1 - k) + S15HR[1] * k, S15H0[2] * (1 - k) + S15HR[2] * k]) }; }
  if (u < S15REL) { const tau = u - 0.25; return { B: add3(Bs, S15V, (tau * tau) / (2 * S15T1)), H: S15HR }; }
  const tau = u - S15REL, s = tau < S15T ? tau - (tau * tau) / (2 * S15T) : S15T / 2, sx = tau < S15TX ? tau - (tau * tau) / (2 * S15TX) : S15TX / 2;
  return { B: [BR[0] + S15V[0] * sx, BR[1] + S15V[1] * s, BR[2] + S15V[2] * s - 0.5 * S15GB * tau * tau], H: S15HR }; };
const s15Load = (u: number, x: number): V3 => { const { B, H } = s15Blade(u, x); return add3(B, H, S15LOADK); };      // (the load lies near the blade's tip)
/** where the earth is at u (seconds since the throw began), and whether it is still on the blade */
const s15Earth = (u: number, x: number): { q: V3; on: boolean } => { if (u < S15REL) return { q: s15Load(u, x), on: true };
  const L = s15Load(S15REL, x), T = u - S15REL, at = (s: number): V3 => [L[0] + S15V[0] * s, L[1] + S15V[1] * s, L[2] + S15V[2] * s - 4.9 * s * s];
  for (let s = 0; s <= T; s += 0.002) { const q = at(s); if (q[1] < CREST_Y && q[2] <= zFace(q[1])) { const vi: V3 = [S15V[0], S15V[1], S15V[2] - 9.8 * s], n = nrm([0, -0.875, 1]), dn = vi[0] * n[0] + vi[1] * n[1] + vi[2] * n[2], vt: V3 = [vi[0] - dn * n[0], vi[1] - dn * n[1], vi[2] - dn * n[2]], va = Math.hypot(vt[0], vt[1], vt[2]), A = 30, tau = T - s, sl = tau < va / A ? va * tau - 0.5 * A * tau * tau : (va * va) / (2 * A);      /* (landed: it keeps its whole velocity along the face - sideways too - and slides on in that direction, slowing to a stop) */ return { q: [q[0] + (vt[0] / va) * sl, q[1] + (vt[1] / va) * sl, q[2] + (vt[2] / va) * sl], on: false }; } }
  return { q: at(T), on: false }; };
const DIGGERS = [3119.0, 3120.0, 3121.0];      // (three diggers in the trench, each throwing in turn)
const s15: Shot = { id: "s15", blur: 1.2, focus: 9, drift: [1.0, 1.1, 0, 30], actors: [],
  over: (g, t) => { const p = new Pen(g), a = P("s15", [3100, CREST_Y, CREST_Z]), b = P("s15", [3140, CREST_Y, CREST_Z]);
    const crest = () => { g.beginPath(); g.moveTo(a[0] - 2000, a[1] - (b[1] - a[1]) / (b[0] - a[0]) * 2000); g.lineTo(b[0] + 2000, b[1] + (b[1] - a[1]) / (b[0] - a[0]) * 2000); g.lineTo(b[0] + 2000, -10); g.lineTo(a[0] - 2000, -10); g.closePath(); g.clip(); };
    g.save(); crest(); for (const [k, xd] of DIGGERS.entries()) { let u = 9; for (const [t0, xx] of throws) if (xx === xd && t >= t0) u = t - t0; const heave = ss5(u / 0.25) * (1 - ss5((u - 0.45) / 0.4));
      const q: V3 = [xd + 0.25, -29.6, CREST_Z + 0.13 + 0.05 * heave + 0.015 * Math.sin(t * 7 + k * 2.1)], c = P("s15", q), s = pxm("s15", q);
      new Pen(g).ell(c[0], c[1], s * 0.13, s * 0.09, "#26325a", Math.max(3, s * 0.012)); new Pen(g).dot(c[0], c[1] - s * 0.03, Math.max(2, s * 0.012), "#d9b05a"); } g.restore();      // (his kepi just over the crest beside his handle; it rises a little as he heaves)
    const earth: (() => void)[] = [];      // (every spade first, then every lump of earth: a lump in front of the wall is never covered by a spade behind its crest)
    for (const [t0, x] of throws) { const u = t - t0; if (u < 0) continue;
      if (u < 0.95) { const { B, H } = s15Blade(u, x), qp = P("s15", B), h1 = P("s15", [B[0] + 0.3 * H[0], B[1] + 0.3 * H[1], B[2] + 0.3 * H[2]]), ang = (Math.atan2(h1[0] - qp[0], -(h1[1] - qp[1])) * 180) / Math.PI;
        g.save(); crest(); spade(p, qp, ang, pxm("s15", B), 0); g.restore(); }      // (the blade and the shaft show only above the wall's crest)
      const { q, on } = s15Earth(u, x), c = P("s15", q), r = pxm("s15", q) * S15LUMP, behind = on || q[1] > CREST_Y;
      earth.push(() => { if (behind) { g.save(); crest(); } dirt(p, c, r, 0.3, x); if (behind) g.restore(); }); }      // (on the blade, or still behind the crest's line: cut by the wall like the blade)
    for (const e of earth) e(); } };

// ==== s16 (28.60-29.90): behind the wall: a soldier shoves a cannon to the embrasure; it rolls on from his hand; a row of soldiers behind ====
/** how far the gun has rolled (0-1 of its 1.3 m): it gathers speed only while his hand pushes (0.2-0.35 s), then coasts and slows to a stop by 0.85 s */
const S16PUSH0 = 0.15, S16PUSH1 = 0.6, S16STOP = 0.8;      // (v20: he pushes it through most of its roll; it coasts only the last stretch)
const s16Run = (t: number) => { const a = S16PUSH1 - S16PUSH0, b = S16STOP - S16PUSH1, vmax = 1 / (a / 2 + b / 2);
  if (t <= S16PUSH0) return 0; if (t <= S16PUSH1) return (vmax * (t - S16PUSH0) ** 2) / (2 * a); const u = Math.min(t, S16STOP) - S16PUSH1; return (vmax * a) / 2 + vmax * u - (vmax * u * u) / (2 * b); }, S16C0: V3 = [3128.0, -25.3, ZG], S16C1: V3 = [3128.0, -25.75, ZG], S16K = 2.5;      // (a field piece on its carriage, its breech at hip height (0.78 m): a standing man can put his hand on it)      // (pushed off fast, it rolls on and slows to a stop)
const s16C = (t: number): V3 => [S16C0[0], lerp(S16C0[1], S16C1[1], s16Run(t)), ZG];
const s16: Shot = { id: "s16", blur: 1.4, focus: 6, drift: [1.0, 1.14, -60, 40],
  under: (g, t) => { const q = s16C(t), c = P("s16", q), s = (pxm("s16", q) / 330) * S16K; cannon(g, c, s, 0, -1); const p = new Pen(g), rolled = (S16C0[1] - q[1]) / (0.26 * 2 * Math.PI) * 1.6;      // (the wheels turn as it rolls: spokes, one turn per wheel's round)
    for (const wx of [80, -70]) { const wc: P2 = [c[0] + wx * s, c[1]]; for (let k = 0; k < 3; k++) { const a = rolled * 2 * Math.PI / 1.6 + (k * Math.PI) / 3; p.stroke([[wc[0] - Math.cos(a) * 30 * s, wc[1] - Math.sin(a) * 30 * s], [wc[0] + Math.cos(a) * 30 * s, wc[1] + Math.sin(a) * 30 * s]], Math.max(2, 4 * s), "#3a2414"); } p.dot(wc[0], wc[1], 9 * s, "#3a3c42"); } },
  actors: [onGround(usSoldier(7), 1.75, 201, still(3128.0, -23.8), (t) => { const F = frameOf("s16", 3128.0, -23.8, 1.75), q = s16C(Math.min(t, S16PUSH1)), s = (pxm("s16", q) / 330) * S16K, br = toDes(F, [P("s16", q)[0] + 150 * s, P("s16", q)[1] - 100 * s]);
      return stand({ facing: -1, expr: t < 0.3 ? "pained" : "grin", tilt: -9 * window01(t, 0.0, S16PUSH1, 0.1), reachL: t < S16PUSH1 ? br : mixP(br, restHands(usSoldier(7), stand({ facing: -1 }))[0], ease((t - S16PUSH1) / 0.25)) }); }),      /* (his hand on the breech until the shove ends; then it comes back) */      /* (leaning into the shove) */
  ] };      /* (no row of soldiers behind him: in this frame they would stand over the nearer cannon's path, a depth-order fault) */

// ==== s18 (31.35-33.40): close: the young soldier at the wall: head turns, brows up, points out over the bay, steps back once ====
const s18Back = (t: number) => 0 * t;      // (v23: no step back)
const s18: Shot = { id: "s18", blur: 2.0, focus: 3, drift: [1.0, 1.12, 0, 40],
  actors: [onGround(YOUNGSOL, YS_H, 221, (t) => [3129.6, -27.2 + s18Back(t)], (t) => stand({ facing: t < 0.05 ? 1 : -1, expr: t < 0.25 ? "neutral" : "shock", look: t < 0.85 ? -0.8 : 0, headTilt: 5 * Math.sin(t * 6), reachL: mixP(restHands(YOUNGSOL, stand({ facing: -1 }))[0], [640, 520 + 20 * Math.sin(t * 9) * ease((t - 1.05) / 0.1)], ease((t - 0.85) / 0.32)),      /* (v22: his left arm across his body: its path never crosses the elbow solve's turning lines) */
      tilt: 7 * ease((t - 1.55) / 0.3) } as FrontOpts)      /* (v23: he recoils, leaning back with his feet planted: no step) */, { talk: (t) => talkOf(["w12"], t + 31.35) })] };

// ==== s20 (34.60-36.90): the admiral's great cabin: he holds up the dispatch, shakes his head; his whiskers twitch ====
const ADM_XY: [number, number] = [4000.0, 1.75];      // (back by the stern windows: small enough that the caption fits under the paper he holds below his chin)
const s20: Shot = { id: "s20", blur: 1.6, focus: 2.2, drift: [1.0, 1.06, 0, 20], capForce: 1460,      /* (he holds the paper at his chest from the first frame: the caption sits under it at the usual height) */
  actors: [{ o: ADMIRAL, h: ADM_H, seed: 231, sharp: true, at: still(...ADM_XY),
    f: (t) => { const up = ease((t - 0.1) / 0.3), shake = window01(t, 0.9, 1.7, 0.1); return stand({ facing: 0, look: 0.7 * Math.sin((t - 0.9) * 14) * shake, headTilt: 8 * Math.sin((t - 0.9) * 14) * shake, expr: t < 0.9 ? "neutral" : "stern", twitch: pulse(t, 2.0, 0.2), tilt: 3 * Math.sin(t * 2.4), reachL: [125, 560], reachR: [475, 560]      /* (v24: the paper held still: the small lift before the cut turned both elbows' bend) */ }); },      /* (he lifts it to his chest before the cut to it) */
    hold: (p, h, t) => { const c: P2 = [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 - 20], w = Math.abs(h[1][0] - h[0][0]) + 6; dispatch(p.g, c, w, 0);      /* (his hands at the paper's two edges, as in the close-up) */ fist(p, h[0]); fist(p, h[1]); void t; } }] };
// ==== s21 (36.90-38.30): the dispatch itself, held in his hands: the pig sketch; his thumb taps the pig ====
const s21: Shot = { id: "s21", capForce: 1460, blur: 10, focus: 2, drift: [1.0, 1.03, 0, 0], actors: [], tint: "rgba(20,14,8,0.25)", extraZones: () => [[60, 560, 1020, 1420]],
  over: (g, t) => { const p = new Pen(g); { const k = 1.9, by = 1811; g.save(); g.beginPath(); g.rect(0, 0, 1080, 700); g.clip(); g.translate(540, by); g.scale(k, k); g.translate(-300, -985); bodyFront(new Pen(g), ADMIRAL, stand({ facing: 0, expr: "stern", look: 0, twitch: pulse(t, 0.75, 0.2), headTilt: 3 * Math.sin(t * 3), seed: 231 })); g.restore(); }      /* (his head over the top of the paper: the rest of him behind it) */
    p.ell(540, 1792, 260, 34, "rgba(10,8,12,0.35)", 0); for (const lx of [455, 625]) { p.poly([[lx - 22, 1205], [lx + 22, 1205], [lx + 22, 1775], [lx - 22, 1775]], "#8d8f96", 7); p.ell(lx + (lx < 540 ? -14 : 14), 1782, 52, 24, "#1c1a20", 7); }      /* (v21: his legs the wide shot's length against his head, 1.09 head widths, ending in his shoes, his shadow under them) */ p.poly([[330, 690], [750, 690], [790, 1225], [290, 1225]], "#1e2a4e", 8); p.dot(540, 1196, 12, "#d9b05a");      /* (his coat ends a little below the paper and his grey legs show under it: his proportions as in the wide shot) */      /* (his coat from the shoulders down, behind the paper, its gold buttons) */
    const hands = [-1, 1].map((sx) => { const tap = sx > 0 ? 40 * (pulse(t, 0.7, 0.15) + pulse(t, 0.95, 0.15)) : 0; return [540 + sx * 325, 930 + 40 * Math.sin(t * 2) - tap] as P2;      /* (the tap: his hand along the paper's edge, never in front of it) */ });
    for (const [k, sx] of [-1, 1].entries()) { const sh: P2 = [540 + sx * 150, 735], hd = hands[k], el: P2 = [540 + sx * 290, 1185]; p.line([sh, el, hd], "#2b3d70", 34); }      /* (elbows below the paper's bottom edge: each forearm rises in view to its hand) */      /* (his arms from the shoulders, out and down to his hands at the paper's edges: mostly behind it) */
    dispatch(g, [540, 930], 650, 0);      /* (the paper the same size against his head as in the wide shot) */ for (const [k, sx] of [-1, 1].entries()) { const [x, y] = hands[k];
      void y; p.dot(x, y, 27, INK); } } };      /* (his hands as the toon's ink dots, as in shot 20) */

// ==== s22a (38.30-39.90) / s22b (39.90-41.50): the two camps; the days pass; snow, then green leaves ====
const s22a: Shot = { id: "s22a", blur: 1.3, focus: 30, drift: [1.0, 1.03, 0, 0], actors: [],
  under: (g, t) => { const f0 = P("s22a", [3118.5, -10, ZG]), f1 = P("s22a", [3118.5, -10, ZG + 8]); flagPole(g, f0, f1, 1, "us", pxm("s22a", [3118.5, -10, ZG]) * 1.6, t);      /* (between the two rows of tents) */ },
  over: (g, t) => { daysPass(g, t / 1.07 + 0.5); snow(g, t, 1 - clamp((t - 1.45) / 0.15), (t - 0.7) * 2600);      /* (it starts falling from the top at 0.7 s) */ } };
const s22b: Shot = { id: "s22b", blur: 1.3, focus: 60, drift: [1.0, 1.03, 0, 0], actors: [],
  under: (g, t) => { const f0 = P("s22b", [2878, 486, ZG]), f1 = P("s22b", [2878, 486, ZG + 8]); flagPole(g, f0, f1, 1, "uk", pxm("s22b", [2878, 486, ZG]) * 1.6, t); },
  over: (g, t) => { daysPass(g, t / 1.07 + 0.5); leaves(g, t, 1, (t - 0.6) * 2600);      /* (they start falling from the top at 0.6 s) */ } };

// ==== s23 (41.50-42.90): the Kaiser at his desk, his spiked helmet beside him; he looks down at the document and nods once ====
const deskFront = (g: CanvasRenderingContext2D, id: string, x0: number, x1: number, y: number, d: number, zt: number) => { const p = new Pen(g), q = (x: number, yy: number, z: number) => P(id, [x, yy, z]);
  p.poly([q(x0, y - d, zt), q(x1, y - d, zt), q(x1, y + d, zt), q(x0, y + d, zt)], "#7a4e2e", 6); p.poly([q(x0, y - d, zt), q(x1, y - d, zt), q(x1, y - d, 0), q(x0, y - d, 0)], "#5a3820", 7); p.poly([q(x0 + 0.15, y - d, zt - 0.12), q(x1 - 0.15, y - d, zt - 0.12), q(x1 - 0.15, y - d, zt - 0.2), q(x0 + 0.15, y - d, zt - 0.2)], "#6a4428", 4); };
const s23: Shot = { id: "s23", capForce: 1460, blur: 1.6, focus: 2.4, drift: [1.0, 1.1, 0, 30],
  actors: [{ o: KAISER, h: KAI_H, seed: 241, sharp: true, at: still(4201.0, 0.9), f: (t) => stand({ facing: 0, expr: t < 0.75 ? "neutral" : "stern", headTilt: 10 * ease((t - 0.1) / 0.25) + 12 * pulse(t, 0.8, 0.3), look: 0, reachL: [230, 640], reachR: mixP([370, 640], [440, 600], ease((t - 0.3) / 0.25)) }) }],
  over: (g) => { deskFront(g, "s23", 4199.9, 4202.1, 0.25, 0.4, 0.95); const c = P("s23", [4201.45, 0.5, 0.95]); pickelhaube(new Pen(g), c, pxm("s23", [4201.45, 0.5, 0.95]) * 0.42);      /* (at the back of the desk: above the caption band) */      /* (at the desk's right end, clear of the caption) */ } };

// ==== s24 (42.90-44.60): hands: the seal presses into the wax on a document dated 1872, then lifts ====
const S24A = -42;      // (steeper: the sleeve runs out to the right, clear of the caption)
const s24: Shot = { id: "s24", capForce: 1460, blur: 1.5, focus: 1, drift: [1.0, 1.04, 0, 0], actors: [], extraZones: () => [[100, 420, 980, 1540]],
  over: (g, t) => { const press = window01(t, 0.3, 0.85, 0.06); document1872(g, 540, 900, 600, ease((t - 0.9) / 0.15)); const seal: P2 = [540 + 600 * 0.18, 900 + 600 * 1.3 * 0.32], p = new Pen(g);
    if (press > 0) p.ell(seal[0], seal[1], 600 * 0.11 * (1 + 0.18 * press), 600 * 0.1 * (1 + 0.18 * press), "#b8262c", 6);      // (the wax squashing out under it)
    const k = t < 0.3 ? 1 - ease(t / 0.3) : t < 0.9 ? 0 : ease((t - 0.9) / 0.4), st = alongArm(seal, S24A, k * 0.3);
    stamp(p, st, 2.6 - 0.25 * press); armIn(g, [st[0], st[1] - 120], 1600, S24A, "#1f3466", "#d9b05a", 0.9); } };

// ==== s25 (44.60-46.60): the map: a hand draws the line through the strait with a quill, then (quill still in hand) pushes the British token off the island; the US token stays ====
const S25UK0: P2 = [-0.03, -0.08], S25UK1: P2 = [-0.38, -0.1], S25US: P2 = [0.07, 0.06], QA = 25, WA = -95;      // (the sleeve runs out to the right, a little upward: the hand and quill never cross the caption band)
const s25: Shot = { id: "s25", capForce: 1460, blur: 1.5, focus: 1, drift: [1.04, 1.08, 0, 0], actors: [], extraZones: () => [[100, 420, 980, 1540]],
  over: (g, t) => { const lu = ease((t - 0.1) / 0.8); islandMap(g, MAPC[0], MAPC[1], MAPW, "1872", lu); const p = new Pen(g);
    const off = ease((t - 1.2) / 0.45), uk = mixP(S25UK0, S25UK1, off); token(g, tokPic(uk), 2.0, "uk"); token(g, tokPic(S25US), 2.0, "us");
    const qa = (QA * Math.PI) / 180, grip: P2 = [12 * 3.2 * Math.cos(qa) + 60 * 3.2 * Math.sin(qa), 12 * 3.2 * Math.sin(qa) - 60 * 3.2 * Math.cos(qa)];      // (the hand on the shaft, a third of the way up from the nib)
    const nibLine = tokPic([lerp(-0.17, -0.2, lu), lerp(-0.47, 0.47, lu)]), atLine: P2 = [nibLine[0] + grip[0], nibLine[1] + grip[1]], push = (q: P2): P2 => { const c = tokPic(q); return [c[0] + 70, c[1] + 10]; };      // (pushing: the hand against the token's right side)
    const hand: P2 = t < 0.9 ? atLine : t < 1.2 ? mixP(atLine, push(S25UK0), ease((t - 0.9) / 0.3)) : t < 1.65 ? push(uk) : alongArm(push(S25UK1), WA, 0.75 * ease((t - 1.65) / 0.35));
    quill(p, [hand[0] - grip[0], hand[1] - grip[1]], QA, 3.2); armIn(g, hand, 1600, WA, "#1f3466", "#d9b05a", 0.8); } };      /* (one hand all through: the quill stays in it) */

// ==== s26 (46.60-47.95): the British camp seen from the cove: the Union Jack runs down its pole, a marine beside it hauling; a marine in a longboat waves ====
const S26POLE: V3 = [2878, 486, ZG], S26HAUL: [number, number] = [2877.53, 486.28], S26BOAT: V3 = [2871.5, 474, 0];
const s26Down = (t: number) => 1 - ease((t - 0.25) / 0.85) * 0.88;      // (it starts once his hands are on the halyard)
const s26: Shot = { id: "s26", blur: 1.3, focus: 20, drift: [1.0, 1.1, 0, 30],
  under: (g, t) => { const f0 = P("s26", S26POLE), f1 = P("s26", [S26POLE[0], S26POLE[1], S26POLE[2] + 8]), s = pxm("s26", S26POLE); const F = frameOf("s26", S26HAUL[0], S26HAUL[1], 1.75), hx = toDes(F, P("s26", [S26POLE[0], S26POLE[1], 1.8]))[0] - 18; flagPole(g, f0, f1, s26Down(t), "uk", s * 1.6, t, undefined, f1); void F; void hx; { const cl = P("s26", [S26POLE[0], S26POLE[1], ZG + 1.1]); new Pen(g).poly([[cl[0] - s * 0.16, cl[1] - 3], [cl[0] + s * 0.02, cl[1] - 3], [cl[0] + s * 0.02, cl[1] + 3], [cl[0] - s * 0.16, cl[1] + 3]], "#3a3a40", 2); }
    longboat(new Pen(g), P("s26", S26BOAT), pxm("s26", S26BOAT), 1); },
  actors: [onGround(MARINE, 1.75, 251, still(...S26HAUL), (t) => { const w = window01(t, 0.1, 1.0), ph = t * 9, F = frameOf("s26", S26HAUL[0], S26HAUL[1], 1.75), hx = toDes(F, P("s26", [S26POLE[0], S26POLE[1], 1.8]))[0] - 18, rest = restHands(MARINE, stand({ facing: 1 }));
      return stand({ facing: 1, expr: "neutral", reachL: mixP(rest[0], [hx - 14, 470 + 80 * Math.sin(ph)], w), reachR: mixP([hx, 560], [hx, 470 - 80 * Math.sin(ph)], w) }); }, { hold: (p, hands, t, toD) => haulRope("s26", S26POLE, 8, window01(t, 0.1, 1.0))(p, hands, t, toD) }),
    { o: MARINE, h: 1.75, seed: 253, sharp: true, at: still(S26BOAT[0] + 0.3, S26BOAT[1]), lift: () => 0.25, floor: () => 0.25,
      clip: () => { const a = P("s26", [S26BOAT[0] - 4, S26BOAT[1], 0.78]), b = P("s26", [S26BOAT[0] + 4, S26BOAT[1], 0.78]); return [[a[0] - 400, -10], [b[0] + 400, -10], [b[0] + 400, b[1]], [a[0] - 400, a[1]]]; },      /* (shown from the gunwale up: seated in the boat) */
      f: (t) => stand({ facing: 1, expr: "smile", reachR: [560 + 45 * Math.sin((t - 0.4) * 10), 330] }) }] };      /* (v24: waving from the shot's first frame: the arm never swings up past the elbow solve's turning line) */      /* (waving: the hand side to side at head height, the arm at its own length) */

// ==== s27 (47.95-49.40): the potato patch, quiet: one potato rolls to a stop; the camera pushes in ====
const s27: Shot = { id: "s27", blur: 2.0, focus: 2, drift: [1.0, 1.12, 0, 30], actors: [],
  over: (g, t) => { const u = 1 - Math.pow(1 - clamp(t / 0.95), 2), q: V3 = [lerp(3003.6, 3001.5, u), 46.83, 0.56]      /* (v20: already rolling when the shot opens - it rolled in before the cut - and slowing to a stop) */, r = pxm("s27", q) * 0.06, sh = P("s27", [q[0] - 0.02, q[1] + 0.03, 0.505]); g.save(); g.fillStyle = "rgba(10,8,12,0.38)"; g.beginPath(); g.ellipse(sh[0], sh[1], r * 1.4, r * 0.4, 0, 0, 7); g.fill(); g.restore(); potato(new Pen(g), P("s27", q), r, -u * 9); } };      // (its contact shadow on the furrow)

const SHOTS: Shot[] = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14, s15, s16, s17, s18, s19, s20, s21, s22a, s22b, s23, s24, s25, s26, s27, s28];
export const PIGWAR_S = 51.0;
export const PigWarFilm: React.FC<{ muted?: boolean }> = ({ muted }) => { const T = useT(), spec0 = SPECS.find((s) => T >= s.t0 && T < s.t1) ?? SPECS[SPECS.length - 1], shot = SHOTS.find((s) => s.id === spec0.id) ?? SHOTS[0];
  return <><ShotView shot={shot} spec={spec0} t={T - spec0.t0} words={WORDS} T={T} />{muted ? null : <Audio src={staticFile("craft/pig-war.wav")} />}</>; };
void mix; void shoreSoldiers; void cannon; void bodyFront; void LAST_HANDS; void WOOD; void WOOD_D;
