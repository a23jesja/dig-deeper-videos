// Operation Mincemeat 1943 in the Emu look: the film. Our own Blender plates (public/mincemeat; blender/deck/mincemeat_set.py), the Emu toon
// cast over them, every prop drawn here or in props.ts. Script granskning/manus-batch-3/02-mincemeat.md with the reviewer's decision
// 02-mincemeat-beslut.md (line 4 without "Welshman"; line 7 "...Every spy needs a sweetheart."; no camera in shot 14; the empty doorway at
// most 2.5 s; no life-jacket edge in frame 1). Glyndwr Michael is never drawn: his cap on a step, his name on a card, white flowers. No body
// is carried, dressed or lowered. Hitler is never drawn. The Germans are plain grey: no insignia, no flags. Nothing is held at a mouth.
import React from "react";
import { Audio, staticFile, getInputProps } from "remotion";
import { Pen, LAST_HEAD, LAST_ARMS, LAST_ELBOWS, armPath, mix, type FrontOpts, type Outfit } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, type Shot, type Actor, type P2, type V3 } from "./engine";
import { WORDS, END, talkOf, ELDER, AIRMAN, CAPTAIN, CLERK, GREYMAN, FISHER, STRAW, BOINA, EH, AH, CAPH, CLH, GMH, QH, HORN, WIRE } from "./cast";
import * as K from "./props";
import { landingCraft } from "../madJack/props";

const LOG = (() => { try { return !!(getInputProps() as { armlog?: boolean }).armlog; } catch { return false; } })();
const K0 = 30000, MAP = K0 + 100, OFF = K0 + 200, TE = K0 + 240, STR = K0 + 300, SUB = K0 + 400, QUAY = K0 + 500, ROOM = K0 + 600, MR = K0 + 700, CO = K0 + 900, BE = K0 + 1500, HI = K0 + 2000, HZ = 60;
const L0 = 2.3, INK = K.INK, SKIN = "#f0c8a8", NAVY = "#22304e", GREY = "#70747a", GOLD = "#d8b85a";
type G = CanvasRenderingContext2D;
const T0: Record<string, number> = Object.fromEntries(SPECS.map((q) => [q.id, q.t0]));
const stand = (o: Partial<FrontOpts> = {}): FrontOpts => ({ mode: "stand", light: L0, armKeep: true, elbow: true, reachFront: true, ...o } as FrontOpts);
const still = (x: number, y: number) => () => [x, y] as [number, number];
const P = (id: string, q: V3): P2 => { const v = proj(id, q); return [v[0], v[1]]; };
const pxm = (id: string, q: V3) => proj(id, q)[1] - proj(id, [q[0], q[1], q[2] + 1])[1];
/** picture px per metre along x at a world point (for a view from above, where a metre of height is not a metre of picture) */
const pxx = (id: string, q: V3) => Math.hypot(P(id, [q[0] + 0.5, q[1], q[2]])[0] - P(id, [q[0] - 0.5, q[1], q[2]])[0], P(id, [q[0] + 0.5, q[1], q[2]])[1] - P(id, [q[0] - 0.5, q[1], q[2]])[1]);
const pulse = (t: number, at: number, len = 0.25) => Math.sin(Math.PI * clamp((t - at) / len));
const lerp2 = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const person = (o: Outfit, h: number, seed: number, z: number, at: (t: number) => [number, number], f: (t: number) => FrontOpts, x: Partial<Actor> = {}): Actor => ({ o, h, seed, sharp: true, at, f, lift: () => z, floor: () => z, ...x });
/** a picture point in a still figure's own design units (the engine's placing: feet at the floor point, 835 units to its height) */
const toDes = (id: string, x: number, y: number, fl: number, h: number, q: P2): P2 => { const ft = P(id, [x, y, fl]), k = (ft[1] - P(id, [x, y, fl + h])[1]) / 835; return [(q[0] - ft[0]) / k + 300, (q[1] - ft[1]) / k + 985]; };
const HANG_R: P2 = [372, 690], HANG_L: P2 = [228, 690];      // (where the rig's hands hang: every reach starts and ends there, so no hand jumps)
/** every hand and held end against a front figure's mouth, in head radii (the reviewer's rule: at least 1.0, every frame) */
let CUR_ID = "";
const ends = (tag: string, t: number, pts: P2[]) => { if (!LOG) return; const hd = LAST_HEAD, m: P2 = [hd.x, hd.y + 0.45 * hd.b], r = Math.max(hd.a, hd.b), d = Math.min(...pts.map((q) => Math.hypot(q[0] - m[0], q[1] - m[1]))) / r;
  console.log("ARMLOG " + JSON.stringify({ id: CUR_ID, t: Math.round(t * 1000) / 1000, tag: "held-" + tag, handMouth: Math.round(d * 100) / 100, head: [Math.round(hd.x), Math.round(hd.y), Math.round(hd.a), Math.round(hd.b)] })); };
const start = (id: string, fn?: (g: G, t: number) => void) => (g: G, t: number) => { CUR_ID = id; REP = []; fn?.(g, t); };
// ---- the replay layer (Eiffel's table layer): a figure behind a desk is drawn whole by the engine; the shot's "over" draws the desk in front
//      of it, then the figure's working arms, hands and held things replayed from its own drawing pass ----
type Rep = { m: [number, number, number, number, number, number]; draw: (p: Pen) => void };
let REP: Rep[] = [];
const fromD = (toD: (q: P2) => P2): Rep["m"] => { const o = toD([0, 0]), a = toD([1, 0]), b = toD([0, 1]), M00 = a[0] - o[0], M01 = b[0] - o[0], M10 = a[1] - o[1], M11 = b[1] - o[1], det = M00 * M11 - M01 * M10;
  const i00 = M11 / det, i01 = -M01 / det, i10 = -M10 / det, i11 = M00 / det; return [i00, i10, i01, i11, -(i00 * o[0] + i01 * o[1]), -(i10 * o[0] + i11 * o[1])]; };
const replay = (g: G) => { for (const r of REP) { g.save(); g.transform(...r.m); r.draw(new Pen(g)); g.restore(); } REP = []; };
const armsOver = (o: Outfit, which: [boolean, boolean] = [true, true]) => { const arms = LAST_ARMS.map((a) => a.map((q) => [q[0], q[1]] as P2)), el = LAST_ELBOWS.slice(), u = LAST_HEAD.a / 50, col = mix(o.jacket, "#1b1420", 0.5);
  return (pp: Pen) => arms.forEach((a, i) => { if (which[i]) { pp.stroke(armPath(a, el[i]), 9 * u, "#e9e6f2"); pp.stroke(armPath(a, el[i]), 5.2 * u, col); pp.dot(a[2][0], a[2][1], 15); } }); };
/** a desk drawn over the figures behind it: its top (with an inlay) and its front, from its world box */
const desk = (g: G, id: string, x0: number, x1: number, y0: number, y1: number, h: number, inlay: string, pool: P2 | null) => { const T = [P(id, [x0, y1, h]), P(id, [x1, y1, h]), P(id, [x1, y0, h]), P(id, [x0, y0, h])], F = [P(id, [x0, y0, h]), P(id, [x1, y0, h]), P(id, [x1, y0, 0]), P(id, [x0, y0, 0])], s = pxm(id, [(x0 + x1) / 2, y0, h]), lw = Math.max(4, s * 0.012);
  K.poly(g, F, "#4a3222", lw); const fi = (a: number, b: number): P2 => lerp2(lerp2(F[0], F[1], a), lerp2(F[3], F[2], a), b); for (const [a0, a1] of [[0.05, 0.47], [0.53, 0.95]]) K.poly(g, [fi(a0, 0.1), fi(a1, 0.1), fi(a1, 0.8), fi(a0, 0.8)], "#573b28", lw * 0.6);      // (its front, two sunk panels)
  K.poly(g, T, "#6a4a32", lw); const ti = (a: number, b: number): P2 => lerp2(lerp2(T[0], T[1], a), lerp2(T[3], T[2], a), b); K.poly(g, [ti(0.08, 0.14), ti(0.92, 0.14), ti(0.92, 0.86), ti(0.08, 0.86)], inlay, lw * 0.6);
  if (pool) { g.save(); g.beginPath(); T.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.clip(); K.glow(g, pool, s * 0.75, s * 0.2, 0.7); g.restore(); } };

// ==== s1 (0-1.73) and s22 (44.73-46.2, the loop): the dawn sea, low and close: the black briefcase rides the swell and turns on its chain,
//      which runs down into the water; a corner of paper marked SECRET shows at its lid; a wave slaps over it; behind it a fishing boat's
//      bow swings toward us. u is the scene's own clock: 0 at the film's first frame ====
const seaScene = (g: G, id: string, u: number) => { const o = P(id, [K0, 0, 0]), s = pxm(id, [K0, 0, 0]), hor = P(id, [K0, 6000, 0])[1];
  K.crests(g, u + 20, hor + 10, 1920, 54, 5, "246,240,232", 0.5);
  const ap = ease((u + 1.6) / 3.4), bq: V3 = [K0 + 3.2 - 0.6 * ap, 20 - 5 * ap, 0]; K.boatBow(g, P(id, bq), pxm(id, bq), 0.85 - 0.75 * ap, u + 20);      // (the boat comes on and swings its bow toward the case)
  const bob = Math.sin(u * 2.7 + 0.4), ang = 0.07 + 0.1 * Math.sin(u * 1.9 + 1), sink = 0.1 * s, c: P2 = [o[0] + 0.02 * s * Math.sin(u * 1.3), o[1] + sink + 0.03 * s * bob], wl = o[1], wave = (x: number) => wl + 0.012 * s * Math.sin(x * 0.02 + u * 5);
  const above: P2[] = [[-60, -60], [1140, -60]]; for (let x = 1140; x >= -60; x -= 40) above.push([x, wave(x)]);
  const ring = K.caseRing(c, s, ang), drop: P2 = [c[0] - 0.36 * s + 0.02 * s * Math.sin(u * 2.1), wl + 0.5 * s];
  g.save(); g.globalAlpha = 0.28; K.briefcase(g, c, s, { ang }); K.chain(g, ring, drop, 0.06 * s, 0.05 * s); g.restore();      // (what is under the water, dim)
  g.save(); g.beginPath(); above.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.clip(); K.briefcase(g, c, s, { ang, peek: 1, wet: 1 }); K.chain(g, ring, drop, 0.06 * s, 0.05 * s); g.restore();
  K.foamRing(g, [c[0], wl], 0.3 * s, u + 3); K.foamRing(g, [c[0] - 0.36 * s, wl + 0.004 * s], 0.05 * s, u + 5, 0.7);      // (the water round the case, and where the chain goes under)
  const slap = (u - 0.7) / 0.7; if (slap > 0 && slap < 1) { K.splash(g, [c[0] + 0.16 * s, wl - 0.02 * s], 0.2 * s, slap, 18, 4); g.save(); g.globalAlpha = 0.8 * Math.sin(Math.PI * slap); K.line(g, [[c[0] - 0.42 * s + 0.5 * s * slap, wl - 0.05 * s], [c[0] - 0.1 * s + 0.5 * s * slap, wl - 0.13 * s * Math.sin(Math.PI * slap)], [c[0] + 0.2 * s + 0.5 * s * slap, wl - 0.03 * s]], 0.03 * s, "#f0f6ff"); g.restore(); } };      // (a wave slaps over it: a crest runs along its front and breaks at its corner)
const s1: Shot = { id: "s1", actors: [], drift: [1.04, 1.08, 0, 0], capForce: 1560, blur: 1.5, over: start("s1", (g, t) => seaScene(g, "s1", t)) };
const s22: Shot = { id: "s22", actors: [], drift: [1.08, 1.04, 0, 0], capForce: 1560, blur: 1.5, over: start("s22", (g, t) => seaScene(g, "s22", t - (END - T0.s22))) };

// ==== s2 (1.73-4.17): the map table from above: a hand in a navy sleeve sets the Allies' red arrow down on Africa, then slides it north-east
//      toward Sicily; a corner of the sheet reads 1943 ====
const toM = (id: string) => (u: number, v: number): P2 => P(id, [MAP + u, v, 0.806]);
const sM = (id: string) => pxx(id, [MAP, -0.1, 0.806]);
const ADIR = Math.atan2(0.26, 0.23), ALEN = 0.34, TIPA: [number, number] = [-0.25, -0.62], TIPB: [number, number] = [0.0, -0.335], TIPC: [number, number] = [0.036, -0.293];
const tailOf = (tip: [number, number], back = ALEN + 0.05): [number, number] => [tip[0] - back * Math.cos(ADIR), tip[1] - back * Math.sin(ADIR)];
const yearTag = (g: G, to: (u: number, v: number) => P2, s: number) => { const c = to(-0.4, 0.83), a = Math.atan2(to(-0.3, 0.83)[1] - c[1], to(-0.3, 0.83)[0] - c[0]); g.save(); g.translate(c[0], c[1]); g.rotate(a - 0.05); K.rrect(g, -0.17 * s, -0.062 * s, 0.34 * s, 0.124 * s, 4, "#f4ecd2", Math.max(3, s * 0.008)); K.typed(g, "1943", [0, 0.004 * s], 0.066 * s, "#2a2420", 0, "Georgia, 'Times New Roman', serif", 700); g.restore(); };
const s2: Shot = { id: "s2", actors: [], drift: [1.0, 1.06, 0, 0], capForce: 330, blur: 1.2,
  over: start("s2", (g, t) => { const to = toM("s2"), s = sM("s2"); K.medMap(g, to, s); yearTag(g, to, s);
    const push = 0.5 * clamp((t - 0.5) / 1.85) + 0.5 * ease((t - 0.5) / 1.85), tip = lerp2(TIPA, TIPB, push) as [number, number], drop = 1 - ease(t / 0.28);      /* (a long steady push: the arrow creeps toward Sicily) */
    { const lc = to(0.12 * Math.sin(t * 1.9), 0.1 + 0.08 * Math.sin(t * 1.3 + 1)); K.glow(g, lc, s * 0.6, s * 0.6, 0.22); }      /* (the hanging lamp sways a little: its pool of light drifts over the sheet) */
    g.save(); g.translate(0, -70 * drop); K.arrowToken(g, to, tip, ADIR, ALEN, s); g.restore();      // (set down from just above the sheet, then pushed)
    const tl = tailOf(tip), h = to(tl[0], tl[1]), away = ease((t - 2.36) / 0.3); K.armHand(g, [h[0] - 260, 2080], [h[0] - 30 * away, h[1] - 70 * drop + 60 * away], NAVY, SKIN, GOLD); }) };

// ==== s3 (4.17-5.2): close on Sicily: the arrow's tip arrives; a hand in a grey sleeve slides a row of plain grey blocks down onto the island
//      to meet it ====
const BLK: [number, number][] = [[-0.035, -0.2], [0.03, -0.19], [0.095, -0.183], [0.16, -0.176], [0.0, -0.25], [0.085, -0.243]];
const s3: Shot = { id: "s3", actors: [], drift: [1.0, 1.05, 0, 0], capForce: 1640, blur: 1.2,
  over: start("s3", (g, t) => { const to = toM("s3"), s = sM("s3"); K.medMap(g, to, s, { skip: ["SARDINIA"] });
    const tip = lerp2(TIPB, TIPC, ease(t / 0.25)) as [number, number]; K.arrowToken(g, to, tip, ADIR, ALEN, s);
    const tl = tailOf(tip), h = to(tl[0], tl[1]), away = ease((t - 0.25) / 0.3); K.armHand(g, [h[0] - 300, 2100], [h[0] - 200 * away, h[1] + 420 * away], NAVY, SKIN, GOLD, 150);
    const sl = ease((t - 0.3) / 0.45), off = 0.26 * (1 - sl); for (const b of BLK) K.block(g, to, [b[0], b[1] + off], s);      // (the row slides south onto the island under the grey hand's edge)
    const lift = ease((t - 0.78) / 0.22), hb = to(0.06, -0.135 + off + 0.1 * lift); K.armHand(g, [hb[0] + 240, -260], [hb[0] + 30 * lift, hb[1] - 60 * lift - 60], GREY, SKIN, null, 150); }) };

// ==== s4 (5.2-7.1): the London office at night: the older officer holds up a file marked MINCEMEAT and flips it open: nothing in it. The
//      second officer looks at it, then at him. The lamp over the desk swings ====
const DK = { x0: OFF - 1.0, x1: OFF + 1.0, y0: 0.45, y1: 1.35, h: 0.78 };
const officeOver = (id: string, lampT: (t: number) => number, lampOn = true) => (g: G, t: number) => { const pool = P(id, [OFF, 0.9, 0.78]); desk(g, id, DK.x0, DK.x1, DK.y0, DK.y1, DK.h, "#2e5a44", pool); if (!lampOn) { replay(g); return; }
  const top = P(id, [OFF, 0.9, 3.0]), bl = P(id, [OFF, 0.9, 2.12]), s = pxm(id, [OFF, 0.9, 2.1]), a = lampT(t), bulb = K.hangLamp(g, top, Math.hypot(bl[0] - top[0], bl[1] - top[1]), a, s); K.lampCone(g, bulb, [pool[0] + Math.sin(a) * s * 0.8, pool[1]], s * 1.1, 0.45); replay(g); };
const swing = (t: number) => 0.13 * Math.sin(t * 2.7 + 0.6) * Math.exp(-0.18 * t);
const fileAt = (t: number): P2 => [398 - 10 * pulse(t, 0.6, 0.16), 632 - 14 * ease((t - 0.1) / 0.3) - 10 * pulse(t, 0.6, 0.16)];      // (the file at his waist and chest: its top stays a head radius and more under his mouth)
const s4: Shot = { id: "s4", drift: [1.0, 1.06, 0, 0], capForce: 1500, under: start("s4"), over: officeOver("s4", swing),
  actors: [person(ELDER, EH, 81, 0, still(OFF - 0.42, 1.65), (t) => stand({ facing: 0, look: t < 1.05 ? 0.8 : 0.4, expr: t < 0.75 ? "neutral" : "doubt", headTilt: 5 * ease((t - 0.2) / 0.3) - 3 * pulse(t, 1.1, 0.4), reachR: fileAt(t) }),
      { glasses: HORN, hold: (p, hands, t) => { const H = hands[1], open = ease((t - 0.62) / 0.3) * (1 - 0.04 * pulse(t, 1.0, 0.3)), g = p.g, w = 112, c: P2 = [H[0] - 6, H[1] - 54];      /* (he holds the file by the foot of its spine and flicks it open) */
          K.fileFolder(g, c, w, open); p.dot(H[0], H[1], 15); ends("file", t, [...hands, [c[0], c[1] - w * 0.65], [c[0] + w, c[1] - w * 0.65], [c[0] - w * open, c[1] - w * 0.65]]); } }),
    person(AIRMAN, AH, 82, 0, still(OFF + 0.45, 1.65), (t) => stand({ facing: t < 1.2 ? -1 : 0, look: t < 1.2 ? -1 : -0.9, expr: t < 0.95 ? "neutral" : "doubt", headTilt: -4 * ease((t - 0.1) / 0.3) + 7 * ease((t - 1.2) / 0.25) }),
      { glasses: WIRE, rot: (t) => -3 * ease((t - 0.3) / 0.4) + 3 * ease((t - 1.2) / 0.3), hold: (_p, h, t) => ends("hands", t, h) })] };      // (he leans to look into the file, then straightens and looks at the older man)

// ==== s5 (7.1-9.6): a London street at night, rain: an empty doorway, a worn flat cap on its step; the street lamp flickers. No figure ====
const flick = (_t: number) => 1;      // (v2: a steady lamp; the faltering lamp of v1 read as a render fault)
const s5: Shot = { id: "s5", actors: [], drift: [1.0, 1.08, 0, 0], capForce: 1640, blur: 1.5,
  over: start("s5", (g, t) => { const c = P("s5", [STR, 0.5, 0.18]), s = pxm("s5", [STR, 0.5, 0.18]), k = flick(t), fy = P("s5", [STR, -0.1, 0])[1];
    K.glow(g, [c[0] - 0.3 * s, c[1] - 0.1 * s], 1.3 * s, 0.6 * s, 0.34 * k);      // (the lamp's light on the step)
    K.flatCap(g, c, 0.3 * s, 1); for (let i = 0; i < 3; i++) { const u = ((t * 1.4 + i * 0.37) % 1); g.save(); g.globalAlpha = 0.8 * (1 - u); K.ell(g, [c[0] - 0.02 * s + (i - 1) * 0.04 * s, c[1] - 0.3 * s * 0.3 - (i % 2) * 0.012 * s], 0.008 * s + u * 0.018 * s, 0.004 * s + u * 0.008 * s, null, 3, 0, "#dfe6f2"); g.restore(); }      // (rain drops landing on the cap's crown)
    g.fillStyle = `rgba(6,8,20,${0.34 * (1 - k)})`; g.fillRect(-60, -60, 1200, 2040);      // (the lamp falters: the step, the door and the cap dim together)
    K.rain(g, t, Math.min(fy, c[1] + 0.25 * s), 110, 0.9); const d = ((t * 0.9) % 1), dx = c[0] + 0.52 * s, dy0 = P("s5", [STR, 0.6, 2.25])[1]; g.fillStyle = "rgba(220,230,246,0.8)"; g.beginPath(); g.ellipse(dx, lerp(dy0, c[1], d * d), 5, 11, 0, 0, 7); g.fill(); }) };      // (a drip from the lintel)

// ==== s6 (9.6-11.2): the wardrobe's rail: a hand hangs a khaki uniform jacket on it and lets go; the jacket swings ====
const s6: Shot = { id: "s6", actors: [], drift: [1.04, 1.08, 0, 0, 20, 36], capForce: 1640,
  over: start("s6", (g, t) => { const R = P("s6", [OFF - 2.5, 1.9, 1.9]), s = pxm("s6", [OFF - 2.5, 1.9, 1.86]), inn = ease(t / 0.36), on = t >= 0.36, sw = on ? 0.2 * Math.exp(-2.0 * (t - 0.36)) * Math.cos(6.5 * (t - 0.36)) : 0.2 * inn;
    const hook: P2 = [R[0] + (1 - inn) * 640, R[1] - (1 - inn) * 60 - (on ? 0 : 26 * Math.sin(Math.PI * inn))]; K.uniform(g, hook, s, sw);
    const off = ease((t - 0.42) / 0.3); K.armHand(g, [1260, hook[1] - 140], [hook[0] + 0.07 * s + 760 * off, hook[1] + 0.05 * s - 60 * off], NAVY, SKIN, GOLD); }) };      // (his hand carries it in by the hanger's hook, sets it on the rail and draws back)

// ==== s6b (11.2-12.87): the desk from above: a hand brings a rubber stamp down on the identity card: MAJOR W. MARTIN, ROYAL MARINES ====
const s6b: Shot = { id: "s6b", actors: [], drift: [1.12, 1.16, 0, 0], capForce: 380, blur: 1.5, shake: (t) => [0, 7 * pulse(t, 0.78, 0.12)],
  over: start("s6b", (g, t) => { const hit = 0.78, c: P2 = [530, 1040], w = 800, ink = t > hit + 0.1 ? 1 : 0, sc: P2 = [c[0] + w * 0.28 + 4, c[1] + w * 0.66 * 0.22 + 30];
    K.idCard(g, c, w, -0.05, ink); const dn = ease((t - 0.45) / (hit - 0.45)), up2 = ease((t - hit - 0.08) / 0.2), away = ease((t - 1.05) / 0.4), lift = 230 * (1 - dn) + 200 * up2, at: P2 = [sc[0] + 150 * (1 - ease(t / 0.45)) + 560 * away, sc[1] + 130 * away];
    K.stampTool(g, at, 150, lift); const gr = K.stampGrip(at, 150, lift); K.armHand(g, [1280, gr[1] + 320], [gr[0] + 14, gr[1] + 10], NAVY, SKIN, GOLD, 66); }) };

// ==== s7 (12.87-16.3): the desk from above: three things slapped down one after another, a hand each: a bundle of letters tied with a
//      ribbon; a snapshot of a smiling young woman; two theatre ticket stubs ====
const slapIn = (t: number, at: number) => ({ k: ease((t - at + 0.3) / 0.3), away: ease((t - at - 0.12) / 0.3), hit: pulse(t, at, 0.14) });
const S7 = [0.3, 1.32, 2.86];
const s7: Shot = { id: "s7", actors: [], drift: [1.05, 1.1, 0, 0], capForce: 330, blur: 1.5, shake: (t) => [0, 6 * Math.max(...S7.map((a) => pulse(t, a, 0.12)))],
  over: start("s7", (g, t) => { const a = slapIn(t, S7[0]), b = slapIn(t, S7[1]), c = slapIn(t, S7[2]);
    const la: P2 = [400 - 620 * (1 - a.k), 760 - 40 * (1 - a.k)]; if (a.k > 0) { K.letters(g, la, 520, -0.08 + 0.2 * (1 - a.k)); K.armHand(g, [-200, la[1] + 260], [la[0] - 60 - 520 * a.away, la[1] + 10 + 90 * a.away], NAVY, SKIN, GOLD, 64); }
    const sb: P2 = [710 + 560 * (1 - b.k), 1090 - 30 * (1 - b.k)]; if (b.k > 0) { K.snapshot(g, sb, 340, 0.09 - 0.25 * (1 - b.k)); K.armHand(g, [1280, sb[1] + 330], [sb[0] + 150 + 520 * b.away, sb[1] + 170 + 80 * b.away], NAVY, SKIN, GOLD, 64); }
    const tc: P2 = [400 - 40 * (1 - c.k), 1440 + 620 * (1 - c.k)]; if (c.k > 0) { K.ticketStubs(g, tc, 360, -0.06 + 0.2 * (1 - c.k)); K.armHand(g, [tc[0] - 240, 2100], [tc[0] - 30 - 60 * c.away, tc[1] + 90 + 520 * c.away], NAVY, SKIN, GOLD, 64); } }) };

// ==== s8 (16.3-19.1): the two officers, closer: the older one holds the snapshot at his chest and peers at it over his glasses for half a
//      second: "...Every spy needs a sweetheart." The second officer looks at it, then shrugs, his palms open at his waist ====
const s8: Shot = { id: "s8", drift: [1.0, 1.02, 0, 0], capForce: 1560, under: start("s8"), over: officeOver("s8", (t) => swing(t + 3), false),
  actors: [person(ELDER, EH, 81, 0, still(OFF - 0.27, 1.6), (t) => { const say = t > 0.55 && t < 2.55; return stand({ facing: 0, look: t < 0.5 ? 0.9 : t < 2.3 ? 0.5 : 0, expr: t < 0.5 ? "doubt" : t < 2.2 ? "neutral" : "smile", headTilt: 8 * ease(t / 0.2) * (1 - ease((t - 2.2) / 0.3)) + 2 * (say ? Math.sin(t * 7) : 0), blink: t < 0.5 ? 0.5 : undefined, reachR: [404, 596 - 8 * pulse(t, 1.5, 0.5)] }); },
      { glasses: HORN, talk: (t) => talkOf(["d7"], t + T0.s8), hold: (p, hands, t) => { const H = hands[1], c: P2 = [H[0] + 16, H[1] - 64]; K.snapshot(p.g, c, 104, 0.1 + 0.03 * Math.sin(t * 3), false); p.dot(H[0], H[1], 15); ends("photo", t, [...hands, [c[0] - 52, c[1] - 66], [c[0] + 52, c[1] - 66]]); } }),      /* (the snapshot at his chest, its top a head radius and more under his chin) */
    person(AIRMAN, AH, 82, 0, still(OFF + 0.34, 2.1), (t) => { const sh = ease((t - 2.15) / 0.22) * (1 - ease((t - 2.62) / 0.18)); return stand({ facing: t < 2.05 ? -1 : 0, look: t < 2.05 ? -1 : 0, expr: t < 2.05 ? "neutral" : "doubt", headTilt: 11 * sh }); },
      { glasses: WIRE, lift: (t) => 0.045 * ease((t - 2.15) / 0.2) * (1 - ease((t - 2.62) / 0.18)), hold: (_p, h, t) => ends("hands", t, h) })] };

// ==== s9 (19.1-22.3): across the desk: the briefcase lies open; a hand lays a paper marked SECRET into it and shuts the lid, the locks snap;
//      a second hand clips a steel chain to its handle and lets it go: the chain swings over the desk's edge ====
const s9: Shot = { id: "s9", actors: [], drift: [1.18, 1.24, 0, 0, 0, -120], capForce: 1640, blur: 2, shake: (t) => [0, 6 * pulse(t, 1.3, 0.12)],
  over: start("s9", (g, t) => { const c = P("s9", [OFF + 0.05, 0.86, 0.78]), s = pxm("s9", [OFF + 0.05, 0.86, 0.78]), w = 0.5 * s, hb = 0.115 * s, dp = 0.1 * s, lw = Math.max(4, s * 0.012);
    const shut = ease((t - 1.05) / 0.25), a = (1 - shut) * 1.75, lh = 0.36 * s * Math.sin(Math.min(a, Math.PI / 2)) * (a > Math.PI / 2 ? 1 : 1), lean = 0.36 * s * Math.cos(a) * 0.3;
    K.shade(g, [c[0] + 0.03 * s, c[1] + 0.02 * s], w * 0.7, 0.07 * s, 0.6);
    if (shut <= 0.86) K.poly(g, [[c[0] - w / 2, c[1] - hb - dp], [c[0] + w / 2, c[1] - hb - dp], [c[0] + w / 2 + lean * 0.2, c[1] - hb - dp - lh], [c[0] - w / 2 + lean * 0.2, c[1] - hb - dp - lh]], "#b89a6a", lw);      // (the lid standing open behind: its tan lining)
    K.poly(g, [[c[0] - w / 2, c[1] - hb], [c[0] + w / 2, c[1] - hb], [c[0] + w / 2 - 0.02 * s, c[1] - hb - dp], [c[0] - w / 2 + 0.02 * s, c[1] - hb - dp]], shut < 1 ? "#a88a5c" : "#2c2622", lw);      // (its inside, seen from a little above; when shut, the lid's top)
    const lay = ease((t - 0.2) / 0.45), pc: P2 = [c[0] + 0.02 * s, lerp(c[1] - hb - dp - 0.2 * s, c[1] - hb - dp * 0.5, lay)], ph = lerp(0.3 * s, dp * 0.8, lay), pw = 0.4 * s;
    if (shut < 0.98) { g.save(); if (lay >= 1) { g.beginPath(); g.rect(c[0] - w, c[1] - hb - dp - 4, 2 * w, dp + 4); g.clip(); } K.poly(g, [[pc[0] - pw / 2, pc[1] - ph / 2], [pc[0] + pw / 2, pc[1] - ph / 2], [pc[0] + pw / 2 + 0.01 * s, pc[1] + ph / 2], [pc[0] - pw / 2 - 0.01 * s, pc[1] + ph / 2]], "#f2ecd8", lw * 0.8); K.typed(g, "SECRET", [pc[0] - 0.05 * pw, pc[1] - 0.14 * ph * (1 - lay)], Math.max(8, Math.min(ph * 0.3, pw * 0.14)), "#b8281e", 0, "Arial, sans-serif", 900); g.restore(); }      // (the paper: held up to us, then laid flat in the case)
    K.rrect(g, c[0] - w / 2, c[1] - hb, w, hb, hb * 0.18, "#2c2622", lw); for (const sx of [-1, 1]) K.rrect(g, c[0] + sx * w * 0.27 - w * 0.04, c[1] - hb * (0.98 + 0.25 * (1 - ease((t - 1.3) / 0.1))), w * 0.08, hb * 0.34, 2, GOLD, lw * 0.6);      // (the case's front; its two brass locks snap down)
    K.line(g, [[c[0] - w * 0.1, c[1] - hb * 0.5], [c[0] - w * 0.1, c[1] - hb * 0.14], [c[0] + w * 0.1, c[1] - hb * 0.14], [c[0] + w * 0.1, c[1] - hb * 0.5]], lw * 2.4, INK); K.line(g, [[c[0] - w * 0.1, c[1] - hb * 0.5], [c[0] - w * 0.1, c[1] - hb * 0.14], [c[0] + w * 0.1, c[1] - hb * 0.14], [c[0] + w * 0.1, c[1] - hb * 0.5]], lw * 1.2, "#4a342a");      // (its handle, toward us)
    if (shut > 0.86 && shut < 1) K.poly(g, [[c[0] - w / 2, c[1] - hb - dp], [c[0] + w / 2, c[1] - hb - dp], [c[0] + w / 2 + lean * 0.2, c[1] - hb - dp - lh], [c[0] - w / 2 + lean * 0.2, c[1] - hb - dp - lh]], "#2c2622", lw);      // (the lid coming down: its black outside)
    // (the first hand: the paper in from the right, then onto the lid to shut it, then away)
    const h1: P2 = t < 0.7 ? [pc[0] + pw * 0.44, pc[1] + ph * 0.3 * (1 - lay)] : lerp2([pc[0] + pw * 0.42, pc[1]], [c[0] + w * 0.18, c[1] - hb - dp - lh * 0.6 - 10], ease((t - 0.7) / 0.3)), out1 = ease((t - 1.36) / 0.3); K.armHand(g, [1300, h1[1] - 180], [h1[0] + 620 * out1, h1[1] - 120 * out1], NAVY, SKIN, GOLD, 62);
    // (the chain: carried in by its snap hook from the left, clipped on the handle; its free end drops over the desk's edge and swings)
    const cin = ease((t - 1.7) / 0.4), on = t > 2.1, hd: P2 = [c[0] - w * 0.1, c[1] - hb * 0.2], hook: P2 = on ? hd : lerp2([-120, hd[1] - 120], hd, cin), sw = on ? 0.5 * Math.exp(-1.6 * (t - 2.1)) * Math.cos(6 * (t - 2.1)) : 0.5, Lc = 0.34 * s, free: P2 = [hook[0] - Math.sin(sw) * Lc - (on ? 0 : 120 * (1 - cin)), hook[1] + Math.cos(sw) * Lc];
    if (cin > 0) { K.chain(g, hook, free, 0.02 * s, 0.045 * s); K.ell(g, free, 0.03 * s, 0.03 * s, null, lw * 1.2, 0, "#aab0ba"); const out2 = ease((t - 2.14) / 0.3); if (out2 < 1) K.armHand(g, [-220, hook[1] + 160], [hook[0] - 46 - 560 * out2, hook[1] - 8 + 60 * out2], NAVY, SKIN, GOLD, 60); } }) };

// ==== s10 (22.3-24.9): the top letter, close: a red pencil rings GREECE, then SARDINIA, and strikes out SICILY ====
const s10: Shot = { id: "s10", actors: [], drift: [1.05, 1.1, 0, 0], capForce: 296, blur: 3,
  over: start("s10", (g, t) => { const W = K.fakeLetter(g, 140, 520, 940, 1740), k1 = clamp((t - 0.42) / 0.36), k2 = clamp((t - 0.95) / 0.42), k3 = clamp((t - 1.82) / 0.24);
    const p1 = K.ring(g, W[0].c, W[0].rx, W[0].ry, k1, 9), p2 = K.ring(g, W[1].c, W[1].rx, W[1].ry, k2, 9), p3 = K.strike(g, W[2].c, W[2].rx, k3, 11), rx2 = W[2].rx * 0.94 * 1.05, a2: P2 = [W[2].c[0] - rx2, W[2].c[1] + 16 + 6.6], b2: P2 = [W[2].c[0] + rx2, W[2].c[1] + 16 - 9.9], k4 = clamp((t - 2.08) / 0.17), q2 = lerp2(b2, a2, k4); if (k3 >= 1 && k4 > 0) K.line(g, [b2, q2], 11, "#c8281e");      // (the second stroke runs back from the right end)
    const tip: P2 = t < 0.42 ? lerp2([p1[0] + 260, p1[1] + 240], p1, ease(t / 0.42)) : t < 0.78 ? p1 : t < 0.95 ? lerp2(p1, p2, ease((t - 0.78) / 0.17)) : t < 1.37 ? p2 : t < 1.82 ? lerp2(p2, p3, ease((t - 1.37) / 0.45)) : t < 2.08 ? p3 : t < 2.25 ? q2 : lerp2(a2, [a2[0] + 300, a2[1] + 330], ease((t - 2.25) / 0.34));
    const tp: P2 = tip, grip = K.pencil(g, tp, 330); K.armHand(g, [grip[0] + 420, 2120], [grip[0] + 26, grip[1] + 30], NAVY, SKIN, GOLD, 64); }) };

// ==== s11 (24.9-25.9): the night sea: a submarine breaks the surface in white water, its conning tower first; a steel canister is lashed on
//      its casing ====
const subAt = (id: string): [P2, number] => [P(id, [SUB, 0, 0]), pxm(id, [SUB, 0, 0])];
const s11: Shot = { id: "s11", actors: [], drift: [1.0, 1.07, 0, 0], capForce: 1640, blur: 1.5,
  over: start("s11", (g, t) => { const [c, s] = subAt("s11"), rise = ease(t / 0.7); K.crests(g, t, c[1] - 0.6 * s, 1920, 46, 31, "190,205,235", 0.36);
    K.submarine(g, [c[0], c[1] + Math.sin(t * 3) * 0.06 * s * rise], s, -7.2 * (1 - rise), t, { canister: true, dark: 0.22 }); K.surge(g, c, s, clamp(t / 0.95), 9); }) };

// ==== s11b (25.9-26.73): the conning tower's rim, close: the captain's head and shoulders rise above it; he looks to one side, to the other,
//      then down at the casing, and nods ====
const rimY = (id: string) => P(id, [SUB, 0, 5.35])[1];
const s11b: Shot = { id: "s11b", drift: [1.0, 1.04, 0, 0], capForce: 1640, blur: 1.5,
  under: start("s11b", (g, t) => K.crests(g, t + 3, P("s11b", [SUB, 3000, 0])[1] + 8, rimY("s11b"), 16, 33, "190,205,235", 0.3)),
  over: (g, t) => { const y = rimY("s11b"), s = pxm("s11b", [SUB, 0, 5.35]), lw = Math.max(5, s * 0.02); const top: P2[] = []; for (let i = 0; i <= 20; i++) { const u = i / 20; top.push([-80 + u * 1240, y + 0.06 * s * Math.pow(Math.abs(u - 0.5) * 2, 2.2)]); }
    K.poly(g, [...top, [1160, 2000], [-80, 2000]], "#5f6771", lw); K.line(g, top.map((q) => [q[0], q[1] + 0.07 * s] as P2), lw * 0.9, "#4a5059", "butt"); for (let i = 0; i < 9; i++) K.ell(g, [60 + i * 120, y + 0.2 * s + 0.06 * s * Math.pow(Math.abs(i / 8 - 0.5) * 2, 2.2)], 0.018 * s, 0.018 * s, "#3e444c");      // (the bridge screen's steel, its rivets)
    K.rrect(g, 780, y - 0.2 * s, 0.11 * s, 0.26 * s, 6, "#8a929c", lw * 0.7); K.ell(g, [780 + 0.055 * s, y - 0.2 * s], 0.075 * s, 0.03 * s, "#3a3e44", lw * 0.6);      // (a voice pipe on the rim)
    for (let i = 0; i < 6; i++) { const u = ((t * 1.3 + i / 6) % 1); g.fillStyle = `rgba(214,226,246,${0.75 * (1 - u)})`; g.beginPath(); g.ellipse(120 + i * 170, y + 0.1 * s + u * 0.5 * s, 5, 10 + 8 * u, 0, 0, 7); g.fill(); } },      // (sea water still running off it)
  actors: [person(CAPTAIN, CAPH, 83, 4.3, still(SUB - 0.25, 0), (t) => stand({ facing: t < 0.2 ? 0 : t < 0.4 ? -1 : t < 0.58 ? 1 : 0, look: t < 0.2 ? 0 : t < 0.4 ? -1 : t < 0.58 ? 1 : 0.6, expr: "stern", headTilt: 9 * ease((t - 0.6) / 0.14) * (1 - 0.5 * pulse(t, 0.72, 0.1)) }),
    { lift: (t) => 4.3 - 0.5 * (1 - ease(t / 0.22)), floor: () => 6, clip: () => { const y = rimY("s11b"), s = pxm("s11b", [SUB, 0, 5.35]); const pts: P2[] = [[-80, -80], [1160, -80]]; for (let i = 20; i >= 0; i--) { const u = i / 20; pts.push([-80 + u * 1240, y + 0.06 * s * Math.pow(Math.abs(u - 0.5) * 2, 2.2)]); } return pts; }, hold: (_p, h, t) => ends("hands", t, h) })] };

// ==== s12 (26.73-28.47): the night sea again: a splash beside the hull; the submarine gets under way and dives; where the
//      splash was, a small orange shape rides the swell and drifts off toward the far coast. No body is seen ====
const s12: Shot = { id: "s12", actors: [], drift: [1.07, 1.12, 0, 0, -28, 0], capForce: 1640, blur: 1.5,
  over: start("s12", (g, t) => { const [c, s] = subAt("s12"); K.crests(g, t + 5, c[1] - 0.6 * s, 1920, 46, 31, "190,205,235", 0.36);
    const go = ease((t - 0.45) / 1.3), sp: P2 = [c[0] - 2.6 * s, c[1] + 1.5 * s]; const dive = ease((t - 0.7) / 0.95); K.submarine(g, [c[0] + 7 * s * go, c[1] + Math.sin(t * 3) * 0.05 * s * (1 - dive)], s, -7.6 * dive, t, { canister: false, dark: 0.22 }); K.surge(g, [c[0] + 7 * s * go, c[1]], s, clamp((t - 0.75) / 0.95), 7);      /* (she gets under way and dives: the tower goes down into white water) */
    const dr = ease((t - 0.5) / 1.2), jc: P2 = [sp[0] - 1.6 * s * dr, sp[1] - 1.1 * s * dr + Math.sin(t * 3.4) * 0.05 * s], js = s * (0.5 - 0.17 * dr), show = ease((t - 0.3) / 0.25);
    if (show > 0) { g.save(); g.globalAlpha = show; g.save(); g.beginPath(); g.rect(jc[0] - js, jc[1] - js, 2 * js, js * 1.1); g.clip(); K.ell(g, [jc[0], jc[1]], js * 0.55, js * 0.26, "#e8842a", Math.max(2, js * 0.07)); K.ell(g, [jc[0], jc[1] - js * 0.06], js * 0.2, js * 0.1, "#b85a16", Math.max(1.5, js * 0.04)); g.restore(); K.foamRing(g, [jc[0], jc[1] + js * 0.1], js * 0.6, t, 0.7); g.restore(); }      // (a life jacket's orange collar, half under the water, nothing in it to be seen)
    K.splash(g, sp, 1.5 * s, clamp((t - 0.06) / 0.62), 26, 9); }) };

// ==== s13 (28.47-29.8): morning on the quay at Huelva: a fisherman holds the wet black briefcase in both hands at his chest, its chain
//      hanging, water dripping from it; the man in the straw hat leans in and points at it; the third man's brows shoot up ====
const QF = 1.3, QP: [number, number][] = [[QUAY - 0.62, 1.25], [QUAY + 0.2, 1.4], [QUAY + 1.0, 1.25]];
const s13: Shot = { id: "s13", drift: [1.1, 1.15, 0, 0, 0, 100], capForce: 1420, blur: 1.5, under: start("s13"),
  actors: [person(STRAW, QH - 0.04, 92, QF, still(...QP[0]), (t) => stand({ facing: 1, look: 1, expr: t < 0.35 ? "neutral" : "shout", headTilt: 6 * ease((t - 0.2) / 0.2), reachR: [462 + 10 * pulse(t, 0.45, 0.2) + 10 * pulse(t, 0.85, 0.2), 512] }),
      { rot: (t) => 4 * ease((t - 0.2) / 0.3), hold: (p, h, t) => { p.dot(h[1][0], h[1][1], 14); ends("hands", t, h); } }),
    person(FISHER, QH, 91, QF, still(...QP[1]), (t) => stand({ facing: 0, look: t < 0.7 ? 0 : 0.3, expr: t < 0.8 ? "doubt" : "startled", headTilt: 8 * (1 - ease((t - 0.7) / 0.2)), reachL: [188, 622 - 6 * pulse(t, 0.9, 0.3)], reachR: [412, 622 - 6 * pulse(t, 0.9, 0.3)] }),
      { hold: (p, hands, t) => { const g = p.g, HL = hands[0], HR = hands[1], S = (HR[0] - HL[0] - 8) / 0.46, c: P2 = [(HL[0] + HR[0]) / 2, (HL[1] + HR[1]) / 2 + 0.2 * S], ang = 0.02 * Math.sin(t * 3);
          K.briefcase(g, c, S, { ang, wet: 1 }); const ring = K.caseRing(c, S, ang), free: P2 = [ring[0] - 0.1 * S + 0.02 * S * Math.sin(t * 4), c[1] + 0.3 * S]; K.chain(g, ring, free, 0.03 * S, 0.045 * S); K.ell(g, free, 0.03 * S, 0.03 * S, null, 5, 0, "#aab0ba");
          for (let i = 0; i < 4; i++) { const u = (t * 1.5 + i * 0.27) % 1; g.fillStyle = `rgba(214,228,246,${0.9 * (1 - u)})`; g.beginPath(); g.ellipse(c[0] + (i - 1.5) * 0.11 * S, c[1] + 8 + u * u * 0.7 * S, 5, 9 + 6 * u, 0, 0, 7); g.fill(); }      /* (sea water still dripping from it) */
          p.dot(HL[0], HL[1], 15); p.dot(HR[0], HR[1], 15); ends("case", t, [...hands, [c[0] - 0.23 * S, c[1] - 0.38 * S], [c[0] + 0.23 * S, c[1] - 0.38 * S]]); } }),      /* (the case in both hands at his chest, its handle a head radius and more under his mouth) */
    person(BOINA, QH + 0.03, 93, QF, still(...QP[2]), (t) => stand({ facing: -1, look: -1, expr: t < 0.5 ? "doubt" : "startled", headTilt: -6 * ease((t - 0.4) / 0.2) }), { rot: (t) => -4 * ease((t - 0.45) / 0.3), hold: (_p, h, t) => ends("hands", t, h) })] };

// ==== s14 (29.8-32.3): a shuttered room: the man in grey holds the letter up beside the desk lamp and reads; he turns his head to the
//      shutter behind him and back (his body does not turn); his eyes widen; he slides the letter into an envelope at his chest ====
const RD = { x0: ROOM - 0.9, x1: ROOM + 0.9, y0: 0.9, y1: 1.5, h: 0.78 }, GMX = ROOM + 0.05, GMY = 1.85;
const roomLamp = (g: G, id: string, k: number) => { const f = P(id, [ROOM + 0.6, 1.2, 0.78]), s = pxm(id, [ROOM + 0.6, 1.2, 0.78]), lw = Math.max(4, s * 0.014), top: P2 = [f[0], f[1] - 0.44 * s];
  K.ell(g, [f[0], f[1]], 0.1 * s, 0.03 * s, "#c8a24a", lw); K.line(g, [f, top], lw * 2.4, INK); K.line(g, [f, top], lw * 1.2, "#c8a24a"); K.poly(g, [[top[0] - 0.08 * s, top[1] - 0.14 * s], [top[0] + 0.08 * s, top[1] - 0.14 * s], [top[0] + 0.19 * s, top[1] + 0.03 * s], [top[0] - 0.19 * s, top[1] + 0.03 * s]], "#f0d48c", lw); K.glow(g, [top[0], top[1] + 0.05 * s], 0.75 * s, 0.75 * s, 0.9 * k, "255,214,140"); };
const letterAt = (t: number): P2 => { const dn = ease((t - 1.86) / 0.3); return lerp2([492, 548 - 8 * pulse(t, 0.3, 0.5) - 14 * ease((t - 1.5) / 0.2) * (1 - dn)], [494, 590], dn); };      // (beside the lamp; then lowered and turned level, out to his side: the arm keeps its bend)
const s14: Shot = { id: "s14", drift: [1.12, 1.13, 0, 0, -60, 50], capForce: 1560, under: start("s14"),
  over: (g, t) => { desk(g, "s14", RD.x0, RD.x1, RD.y0, RD.y1, RD.h, "#5a2e2a", P("s14", [ROOM + 0.5, 1.2, 0.78])); roomLamp(g, "s14", 1); replay(g); },
  actors: [person(GREYMAN, GMH, 84, 0, still(GMX, GMY), (t) => { const lk = t > 0.9 && t < 1.32; return stand({ facing: lk ? -1 : 1, look: lk ? -1 : 0.9, expr: t < 0.9 ? "neutral" : lk ? "nervous" : t < 1.52 ? "neutral" : t < 2.05 ? "startled" : "stern", reachR: letterAt(t), reachL: lerp2(lerp2(HANG_L, [262, 604], ease((t - 1.74) / 0.28)), [394, 598], ease((t - 2.14) / 0.3)) }); },      /* (the envelope up from his side, then slid over the letter) */
    { rot: (t) => 2 * Math.sin(t * 2.2) * (1 - ease((t - 0.8) / 0.2)) + 3 * ease((t - 1.5) / 0.2) * (1 - ease((t - 1.9) / 0.3)), fx: (p) => K.fedora(p.g, LAST_HEAD.x, LAST_HEAD.y, LAST_HEAD.a, LAST_HEAD.b), hold: (p, hands, t) => { const g = p.g, HR = hands[1], HL = hands[0], dn = ease((t - 1.86) / 0.3), inn = ease((t - 2.12) / 0.3), lw = 86, lh = 118;
        const env: P2 | null = [HL[0] + 34, HL[1] - 8], ec: P2 = env; void inn;
        // (the letter: upright in his hand beside the lamp, the light through it; then turned level, held by its right end, and slid in behind the envelope's front)
        const ang = lerp(-0.12, Math.PI / 2, dn), lc: P2 = [HR[0] + lerp(8, -lh / 2, dn), HR[1] - lerp(lh * 0.52, 4, dn)];
        g.save(); g.translate(lc[0], lc[1]); g.rotate(ang); K.poly(g, [[-lw / 2, -lh / 2], [lw / 2, -lh / 2], [lw / 2, lh / 2], [-lw / 2, lh / 2]], "#f4ecd4", 5); K.squiggles(g, -lw * 0.36, -lh * 0.3, lw * 0.72, 5, lh * 0.12, lh * 0.03, 8); g.fillStyle = "#b8281e"; g.fillRect(-lw * 0.3, -lh * 0.43, lw * 0.6, lh * 0.05); g.restore();
        if (dn < 0.3) K.glow(g, [lc[0] + 10, lc[1]], 70, 80, 0.5 * (1 - dn / 0.3), "255,224,150");
        if (env) { g.save(); g.translate(ec[0], ec[1]); K.poly(g, [[-66, -48], [66, -48], [66, 48], [-66, 48]], "#e6d8b4", 5); K.line(g, [[-66, -48], [0, 4], [66, -48]], 3, "rgba(90,80,70,0.6)"); g.restore(); p.dot(HL[0], HL[1], 15); }
        p.dot(HR[0], HR[1], 15); const ca = Math.cos(ang), sa = Math.sin(ang), cor = ([-1, 1] as number[]).flatMap((sx) => ([-1, 1] as number[]).map((sy) => [lc[0] + sx * lw / 2 * ca - sy * lh / 2 * sa, lc[1] + sx * lw / 2 * sa + sy * lh / 2 * ca] as P2)); ends("letter", t, [...hands, ...cor, ...(env ? [[ec[0] - 66, ec[1] - 48] as P2, [ec[0] + 66, ec[1] - 48] as P2] : [])]); } })] };

// ==== s15 (32.3-34.7): the signals table: the teleprinter's tape runs out; a hand stamps URGENT on a telegram; a second telegram is laid on
//      top and stamped too ====
const s15: Shot = { id: "s15", actors: [], drift: [1.25, 1.3, 0, 0, -120, 250], capForce: 1700, blur: 1.5, shake: (t) => [0, 6 * Math.max(pulse(t, 0.6, 0.12), pulse(t, 1.68, 0.12))],
  over: start("s15", (g, t) => { const sl = P("s15", [TE, 0.6, 0.94]), s = pxx("s15", [TE, 0.4, 0.8]), c1 = P("s15", [TE + 0.22, 0.34, 0.8]), w = 0.44 * s;
    const tb = P("s15", [TE - 0.34, 0.16, 0.81]); K.tape(g, sl, tb, 0.3 + 0.28 * t + 0.03 * Math.sin(t * 40), 0.07 * s, t);
    K.cable(g, c1, w, -0.07, t > 0.68 ? 1 : 0, 2); const in2 = ease((t - 1.0) / 0.3), c2: P2 = [c1[0] + 0.06 * s - 700 * (1 - in2), c1[1] + 0.07 * s + 40 * (1 - in2)];
    if (in2 > 0) { K.cable(g, c2, w, 0.05 + 0.2 * (1 - in2), t > 1.76 ? 1 : 0, 5); const o2 = ease((t - 1.3) / 0.25); if (o2 < 1) K.armHand(g, [-220, c2[1] + 240], [c2[0] - w * 0.36 - 600 * o2, c2[1] + 20 + 60 * o2], NAVY, SKIN, GOLD, 60); }
    const hitAt = t < 1.2 ? 0.6 : 1.68, tgt: P2 = t < 1.2 ? [c1[0] + 10, c1[1] + 34] : [c1[0] + 0.06 * s + 10, c1[1] + 0.07 * s + 34], dn = ease((t - hitAt + 0.3) / 0.3), up = ease((t - hitAt - 0.08) / 0.2), away = ease((t - 2.0) / 0.35), lift = 210 * (1 - dn) + 190 * up;
    const at: P2 = [tgt[0] + 520 * away, tgt[1] + 60 * away]; K.stampTool(g, at, 0.14 * s, lift, "#7a2222"); const gr = K.stampGrip(at, 0.14 * s, lift); K.armHand(g, [1290, gr[1] + 300], [gr[0] + 12, gr[1] + 10], NAVY, SKIN, GOLD, 62); }) };

// ==== s16 (34.7-36.2): a plain grey map room: the young clerk turns from the map with a sheet of paper in his hand, his eyes wide: "...Greece!
//      I knew it!" He jabs his finger at the sheet twice and beams ====
const toB = (u: number, v: number): P2 => P("s16", [MR - 0.7 + u * 0.72, 1.925, 1.65 + v * 0.72]);
const s16: Shot = { id: "s16", drift: [1.2, 1.26, 0, 0, 0, 140], capForce: 1700,
  under: start("s16", (g) => { const s = pxm("s16", [MR - 0.7, 1.925, 1.65]) * 0.72; K.medMap(g, toB, s, { skip: ["SARDINIA", "SICILY", "ITALY"] }); for (const b of BLK) { const q = toB(b[0], b[1]); K.ell(g, q, s * 0.016, s * 0.016, "#7a7e84", Math.max(2, s * 0.005)); } }),      // (the board's map, grey pins on Sicily)
  actors: [person(CLERK, CLH, 85, 0, still(MR + 0.3, 1.45), (t) => { const T = t + T0.s16, say = talkOf(["w13"], T) > 0, jab = pulse(t, 0.72, 0.18) + pulse(t, 0.98, 0.18);
      return stand({ facing: t < 0.3 ? -1 : 0, look: t < 0.3 ? -1 : t > 1.22 ? 0.9 : 0, expr: t < 0.3 ? "neutral" : t < 0.7 ? "startled" : "grin", headTilt: (say ? 5 * Math.sin(t * 13) : 0) + 6 * ease((t - 1.22) / 0.2), reachL: [246, 636], reachR: lerp2([372, 640], [306 + 12 * jab, 596 + 12 * jab], ease((t - 0.5) / 0.2)) }); },
    { talk: (t) => talkOf(["w13"], t + T0.s16), rot: (t) => 4 * pulse(t, 0.32, 0.3), lift: (t) => 0.05 * pulse(t, 0.36, 0.26), floor: () => 0,
      hold: (p, hands, t) => { const HL = hands[0], HR = hands[1], c: P2 = [HL[0] + 30, HL[1] - 46], g = p.g; g.save(); g.translate(c[0], c[1]); g.rotate(-0.08 + 0.03 * Math.sin(t * 9)); K.poly(g, [[-46, -62], [46, -62], [46, 62], [-46, 62]], "#f4ecd4", 5); K.squiggles(g, -34, -44, 68, 6, 16, 4, 12); g.restore(); p.dot(HL[0], HL[1], 15); p.dot(HR[0], HR[1], 15); ends("sheet", t, [...hands, [c[0] - 46, c[1] - 62], [c[0] + 46, c[1] - 62]]); } })] };

// ==== s17 (36.2-38.2): the map table: the grey hand hangs over the blocks on Sicily for half a second; then it sweeps three of them across
//      to Greece and rakes two up to Sardinia; the last is knocked over and lies on the island. The red arrow still points at Sicily ====
const GRE: [number, number][] = [[0.47, 0.4], [0.53, 0.5], [0.5, 0.31]], SAR: [number, number][] = [[-0.365, 0.28], [-0.335, 0.17]];
const s17: Shot = { id: "s17", actors: [], drift: [1.06, 1.1, 0, 0], capForce: 330, blur: 1.2,
  over: start("s17", (g, t) => { const to = toM("s17"), s = sM("s17"); K.medMap(g, to, s); yearTag(g, to, s); K.arrowToken(g, to, TIPC, ADIR, ALEN, s);
    const a = ease((t - 0.62) / 0.36), b = ease((t - 1.28) / 0.36), tipK = ease((t - 1.36) / 0.16);
    const at: [number, number][] = [lerp2(BLK[0], SAR[0], b) as [number, number], lerp2(BLK[1], GRE[0], a) as [number, number], [BLK[2][0] + 0.02 * tipK, BLK[2][1] - 0.02 * tipK], lerp2(BLK[3], GRE[1], a) as [number, number], lerp2(BLK[4], SAR[1], b) as [number, number], lerp2(BLK[5], GRE[2], a) as [number, number]];
    at.forEach((q, i) => K.block(g, to, q, s, i === 2 ? tipK : 0, i === 2 ? 0 : 0.5 * (i % 2 ? a : b) * (i % 3 - 1)));
    // (the hand: in from the north, hanging over the island, trembling a little; round to the blocks' west side and across to the east; back, and a rake to the north-west; away)
    const hov: [number, number] = [0.07 + 0.006 * Math.sin(t * 31), -0.09 + 0.005 * Math.sin(t * 23)], w1: [number, number] = [-0.07, -0.25], e1: [number, number] = [0.36, 0.26], s2: [number, number] = [0.14, -0.3], n2: [number, number] = [-0.26, 0.1];
    const hp: [number, number] = t < 0.16 ? lerp2([0.1, 0.5], hov, ease(t / 0.16)) as [number, number] : t < 0.5 ? hov : t < 0.62 ? lerp2(hov, w1, ease((t - 0.5) / 0.12)) as [number, number] : t < 0.98 ? lerp2(w1, e1, a) as [number, number] : t < 1.28 ? lerp2(e1, s2, ease((t - 0.98) / 0.3)) as [number, number] : t < 1.64 ? lerp2(s2, n2, b) as [number, number] : lerp2(n2, [-0.1, 0.9], ease((t - 1.64) / 0.3)) as [number, number];
    const h = to(hp[0], hp[1]); K.armHand(g, [h[0] + 60, -220], h, GREY, SKIN, null, 62); }) };

// ==== s18 (38.2-39.6): a coast by day: grey transport ships slide one after another across the sea toward the east; a long goods train
//      crosses the viaduct, its loads under tarpaulins ====
const s18: Shot = { id: "s18", actors: [], drift: [1.25, 1.3, 0, 0, 0, 280], capForce: 1700, blur: 1.2,
  under: start("s18", (g, t) => { const r: V3 = [CO, 300, 25.05], s = pxm("s18", r), x0 = P("s18", [CO - 60 + 55 * t, 300, 25.05]); K.train(g, x0[0], x0[1], s * 2.6, t, 7);      /* (drawn two and a half times its size so that it reads on a phone: a toy train on the far viaduct) */ }),
  over: (g, t) => { const y0 = P("s18", [CO, 240, 0])[1]; K.crests(g, t, y0, 1920, 40, 51, "250,250,255", 0.5);
    for (const [y, x, v, k] of [[215, 20, 16, 3], [140, -40, 20, 2], [70, -32, 24, 1]] as [number, number, number, number][]) { const q: V3 = [CO + x + v * t, y, 0]; K.transport(g, P("s18", q), 62 * pxm("s18", q), t, k); } } };

// ==== s19 (39.6-40.9): a Sicilian beach at dawn: three landing craft run in and ground at the water's edge; their ramps drop with a splash
//      each; guns flash on the far hills. No soldier is seen ====
const LCS: [number, number, number][] = [[BE - 6.4, 10.5, 0.42], [BE - 1.4, 12.5, 0.56], [BE + 5, 17, 0.7]];
const s19: Shot = { id: "s19", actors: [], drift: [1.22, 1.3, 0, 0, 60, 0], capForce: 1640, blur: 1.5,
  under: start("s19", (g, t) => { for (const [k, at] of [[0, 0.2], [1, 0.52], [2, 0.86], [0, 1.08]] as [number, number][]) { const q: P2 = [[790, 932], [905, 920], [1010, 906]][k] as P2, u = (t - at) / 0.22; if (u > 0 && u < 1) K.glow(g, q, 90, 60, 2.2 * Math.sin(Math.PI * u), "255,214,150"); if (u > 0.3) { g.save(); g.globalAlpha = 0.5 * clamp(1 - (u - 0.3) / 3); g.filter = "blur(6px)"; K.ell(g, [q[0] + 8 * u, q[1] - 14 * u], 16 + 10 * u, 12 + 8 * u, "#5a5a60"); g.restore(); } }      // (far gun flashes, and their smoke)
    const y0 = P("s19", [BE, 7.5, 0])[1], yh = P("s19", [BE, 3000, 0])[1]; K.crests(g, t, yh + 6, y0, 30, 61, "250,246,238", 0.5); }),
  over: (g, t) => { const p = new Pen(g); [...LCS].reverse().forEach(([x, y, at]) => { const run = 1 - ease(t / at), q: V3 = [x, y + 16 * run, 0], c = P("s19", q), s = pxm("s19", q), k = ease((t - at - 0.06) / 0.3), jolt = pulse(t, at, 0.14) * s * 0.05;
      landingCraft(p, [c[0], c[1] + jolt], s, k, t < at ? Math.sin(t * 7 + x) * s * 0.04 : 0); K.foamRing(g, [c[0], c[1] + s * 0.06], 1.7 * s, t + x, 0.8); K.splash(g, [c[0], c[1] + s * 0.5], 1.3 * s, clamp((t - at - 0.3) / 0.45), 16, 7 + y); });
    const e0 = P("s19", [BE - 30, 7.4, 0]), e1 = P("s19", [BE + 30, 7.4, 0]); g.save(); g.strokeStyle = "rgba(250,248,244,0.8)"; g.lineCap = "round"; g.lineWidth = 8; for (let i = 0; i < 18; i++) { const u = (i + 0.5) / 18, x = lerp(e0[0], e1[0], u), y = lerp(e0[1], e1[1], u) + 8 * Math.sin(t * 4 + i * 1.9); g.globalAlpha = 0.5 + 0.4 * Math.sin(t * 4 + i * 1.9); g.beginPath(); g.moveTo(x - 40, y); g.quadraticCurveTo(x, y - 10, x + 40, y); g.stroke(); } g.restore(); } };      // (foam running up the sand)

// ==== s20 (40.9-42.3): the hilltop: two hands haul the halyard and the flag runs up the pole; the sun crosses the sky twice: weeks ====
/** shot 20's time lapse: the day's phase v (0..1 across the sky), whether it is day, and the daylight 0..1 (each change a ramp) */
const day20 = (t: number) => { const c = 0.15 + (t / 1.4) * 1.25, f = c % 1, isDay = f < 0.5, v = f * 2; return { isDay, v, day: isDay ? clamp(1.15 * Math.sin(Math.PI * v)) : 0 }; }, NIGHT20 = 0.42;      // (v2: day, one night, day)
const s20: Shot = { id: "s20", actors: [], drift: [1.0, 1.04, 0, 0], capForce: 1640, blur: 1.5,
  under: start("s20", (g, t) => { const { isDay, v, day } = day20(t), x = lerp(-140, 1220, v), y = 400 - 270 * Math.sin(Math.PI * v), n = 1 - day;      /* (the sun is up at the cut; it sets, and two more days pass: each change a ramp) */
    g.save(); g.fillStyle = `rgba(10,16,48,${(1 - (1 - 0.6 * n) / (1 - NIGHT20 * n)).toFixed(3)})`; g.fillRect(-60, -60, 1200, 2040); if (day < 0.5) { g.globalAlpha = 1 - day * 2; g.fillStyle = "#ffffff"; for (let i = 0; i < 30; i++) { const sx = (i * 337) % 1080; if (sx > 490 && sx < 590) continue; g.fillRect(sx, 30 + ((i * 191) % 430), 5, 5); } g.globalAlpha = 1; }      /* (no star on the pole, its ball or the halyard) */      /* (the stars only in the open sky above the plate's clouds; the rest of the night's dark is laid over the whole picture at the end of the over layer) */
    if (isDay) { g.globalAlpha = clamp((day - 0.15) / 0.25); const p = new Pen(g); p.ell(x, y, 64, 64, "#ffd24a", 8); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.28; p.stroke([[x + Math.cos(a) * 84, y + Math.sin(a) * 84], [x + Math.cos(a) * 112, y + Math.sin(a) * 112]], 8, "#ffd24a"); } } g.restore(); }),
  over: (g, t) => { const s = pxm("s20", [HI, 0, HZ + 4]), up = ease(t / 0.55), top = P("s20", [HI, 0, HZ + 6.25]), low = P("s20", [HI, 0, HZ + 1.6]), c = lerp2(low, top, up), fw = 1.9 * s, fh = 1.15 * s;
    const cl = P("s20", [HI, 0, HZ + 0.42]), hx = top[0] + 0.07 * s; K.line(g, [[hx, top[1]], [hx, cl[1]]], Math.max(3, s * 0.02), "#d8d2c0", "butt"); K.line(g, [[hx - 0.1 * s, cl[1]], [hx + 0.1 * s, cl[1]]], Math.max(5, s * 0.035), "#3a3028"); K.line(g, [[hx - 0.06 * s, cl[1] - 0.03 * s], [hx + 0.06 * s, cl[1] + 0.03 * s]], Math.max(3, s * 0.02), "#d8d2c0"); K.line(g, [[hx + 0.06 * s, cl[1] - 0.03 * s], [hx - 0.06 * s, cl[1] + 0.03 * s]], Math.max(3, s * 0.02), "#d8d2c0");      /* (the halyard made fast in a figure of eight on a cleat near the pole's foot) */ K.flag(g, [c[0] + 0.07 * s, c[1]], fw, fh, t, 0.45 + 0.55 * up);
    if (t < 1.02) { const ph = t * 11, out = ease((t - 0.55) / 0.45), x = top[0] + 0.07 * s; for (const [sd, k] of [[-1, 0], [1, Math.PI]] as [number, number][]) { const y = low[1] + 60 + 100 * Math.sin(ph + k) * (1 - out) + 800 * out; K.armHand(g, [x + sd * (260 + 500 * out), 2100], [x + sd * (22 + 700 * Math.pow(out, 0.7)), y], "#8a8452", SKIN, null, 56); } }
    g.fillStyle = `rgba(10,16,48,${(NIGHT20 * (1 - day20(t).day)).toFixed(3)})`; g.fillRect(-60, -60, 1200, 2040); } };      // (the night falls on the flag, the hands and the halyard too)      // (hand over hand on the halyard, then away)

// ==== s21 (42.3-44.73): the desk, still: the stamped identity card; a plain typed card is slid over it: GLYNDWR MICHAEL; a hand lays a sprig
//      of white flowers beside it ====
const s21: Shot = { id: "s21", actors: [], drift: [1.08, 1.14, 0, 0], capForce: 380, blur: 1.5,
  over: start("s21", (g, t) => { K.idCard(g, [520, 950], 600, -0.07, 1); const inn = ease((t - 0.3) / 0.7), c: P2 = [540, 990 + 760 * (1 - inn)]; K.nameCard(g, c, 800, 0.015);
    const o1 = ease((t - 1.0) / 0.3); if (inn > 0 && o1 < 1) K.armHand(g, [c[0] + 120, 2120], [c[0] + 60, c[1] + 170 + 620 * o1], NAVY, SKIN, GOLD, 64);
    const fin = ease((t - 1.35) / 0.5), a: P2 = [300, 1300 + 700 * (1 - fin)], b: P2 = [800, 1210 + 700 * (1 - fin)]; if (fin > 0) { K.sprig(g, a, b, 90); const o2 = ease((t - 1.9) / 0.35); if (o2 < 1) K.armHand(g, [a[0] - 120, 2140], [a[0] + 10, a[1] + 40 + 640 * o2], NAVY, SKIN, GOLD, 64); } }) };

/** a caption ends at the cut: a word begun before a cut does not run on into the next shot (it would jump to that shot's caption place) */
const CUTS = SPECS.filter((q) => q.t0 < 90 && q.t0 > 0).map((q) => q.t0);
const WORDS_CUT = WORDS.map((w) => { const c = CUTS.find((q) => q > w.a + 0.001 && q < w.b); return c === undefined ? w : c - w.a >= 0.14 ? { ...w, b: c } : { ...w, a: c }; });
const SHOTS: Shot[] = [s1, s2, s3, s4, s5, s6, s6b, s7, s8, s9, s10, s11, s11b, s12, s13, s14, s15, s16, s17, s18, s19, s20, s21, s22];
export const MINCEMEAT_S = END;
const BY_ID = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
const FILM = SPECS.filter((q) => q.t0 < 90);

export const MincemeatFilm: React.FC<{ muted?: boolean }> = ({ muted }) => {
  const T = useT(); const spec = FILM.find((q) => T >= q.t0 && T < q.t1) ?? FILM[FILM.length - 1];
  return <>
    <ShotView shot={BY_ID[spec.id]} spec={spec} t={T - spec.t0} words={WORDS_CUT} T={T} />
    {muted ? null : <Audio src={staticFile("craft/mincemeat.wav")} />}
  </>; };
