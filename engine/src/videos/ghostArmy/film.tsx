// The Ghost Army (batch 2, Short 2): the film. Blender plates (public/ghost, blender/deck/ghostarmy_set.py), the Emu toon cast over them,
// the rubber tanks, trucks and planes drawn here so they can wobble, swell and sag. Shot list granskning/ghost-army/bildlista-v1.md: an
// event every 1-2 s; every action has an approved precedent; every arm path is planned so it never crosses the toon's elbow turning lines
// while bent (hands start on what they hold, or point across the body); bendside.py checks every render.
import React from "react";
import { Audio, staticFile } from "remotion";
import { Pen, INK, bodyFront, LAST_HANDS, LAST_HEAD, setGlasses, type FrontOpts, type Outfit } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, type Shot, type Actor, type P2, type V3 } from "./engine";
import { WORDS, talkOf, ARTIST, YOUNGGI, FARMER, OLDFARMER, SPY, CAFEGI, gi } from "./cast";
import { tank, truck, plane, flyer, compressor, hose, halftrack, rings, rubberPoint, radio, secretBoard, folder, drawer, newspaper, stencil, boat, bird, unitToken, wobAt, wobBalloon, hiss, rubberStamp, truckRear, type Rubber } from "./props";
import { armIn, signBoard } from "../pigWar/props";
import { stamp, quill } from "../blackbeardEmu/cast";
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
const onGround = (o: Outfit, h: number, seed: number, at: (t: number) => [number, number], f: (t: number) => FrontOpts, x: Partial<Actor> = {}): Actor => ({ o, h, seed, sharp: true, at, f: (t) => { setGlasses(null); return f(t); }, lift: () => ZG, floor: () => ZG, ...x });      // (no glasses unless the artist's own draw sets them: the toon's glasses are a global switch)
let SCR: Pen | null = null;
const restHands = (o: Outfit, f: FrontOpts): P2[] => { if (!SCR) { const cv = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(600, 1000) : document.createElement("canvas"); SCR = new Pen(cv.getContext("2d") as CanvasRenderingContext2D); }
  bodyFront(SCR, o, { ...f, reachL: undefined, reachR: undefined }); return LAST_HANDS.map((q) => [q[0], q[1]] as P2); };
const alongArm = (h: P2, ang: number, k: number): P2 => [h[0] - Math.sin((ang * Math.PI) / 180) * 1100 * k, h[1] + Math.cos((ang * Math.PI) / 180) * 1100 * k];
const window01 = (t: number, a: number, b: number, len = 0.15) => ease((t - a) / len) * (1 - ease((t - b) / len));
const SLEEVE = "#6b6a45", CUFF = "#5d5a3c";
/** a rubber thing on the ground at world q, drawn in shot id */
const rubberAt = (draw: (p: Pen, c: P2, s: number, f: 1 | -1, o: Rubber) => void, g: CanvasRenderingContext2D, id: string, q: V3, f: 1 | -1, o: Rubber = {}) => { const c = P(id, q), s = pxm(id, q);
  g.save(); g.fillStyle = "rgba(10,8,12,0.3)"; g.beginPath(); g.ellipse(c[0], c[1] + s * 0.05, s * 3.1, s * 0.35, 0, 0, 7); g.fill(); g.restore(); draw(new Pen(g), c, s, f, o); };
const AH = 1.88, YH = 1.6, FH = 1.75, GH = 1.78;      // (heights: the artist, the young GI, the farmers, the GIs)
/** the artist GI drawn with his round glasses on (setGlasses wraps the draw) */
const artistActor = (at: (t: number) => [number, number], f: (t: number) => FrontOpts, x: Partial<Actor> = {}): Actor => { const a = onGround(ARTIST, AH, 401, at, f, x), f0 = a.f; return { ...a, f: (t) => { setGlasses("#2a2a2a"); return f0(t); } }; };

// ==== s1 (0-2.07) / s24 (49.66-51.90): the field at dawn: the artist's finger on the rubber tank's side; the poke; the wobble ====
const TK1: V3 = [6998.5, 30.6, ZG], ART1: [number, number] = [7001.25, 29.6];      // (near enough that the hull is within his reach: the finger comes in and touches the hull just left of his body (picture x 618), never over his coat)
const pokeShot = (id: string, poke: number, drift: [number, number, number, number], back = false, appr = 0.133): Shot => ({ id, blur: 1.4, focus: 3, drift,
  under: (g, t) => rubberAt(tank, g, id, TK1, -1, { wob: -wobBalloon(t, poke), star: 1 }),      // (the wobble from the frame after the finger touches)      // (no crease: beside his shoulder it read as a ghost arm)
  actors: [artistActor(still(...ART1), (t) => { const F = frameOf(id, ART1[0], ART1[1], AH), side = toDes(F, [626, 872]), off = (36 / F.k) * (1 - ease((t - (poke - appr)) / appr) + ease((t - (poke + 0.07)) / 0.4)), push = -off;      // (the finger 36 px off the hull, in over four frames, touching at the poke, and straight back off: the tank wobbles with no finger on it; shot 24 ends with the hand at frame 1's place)
    return stand({ facing: -1, expr: t > poke + 0.8 && t < poke + 1.45 ? "smile" : "neutral", look: -0.5, reachR: [side[0] - push, side[1]] }); })] });      // (the near arm, in front of his body; the smile gone again before the loop's seam)      // (his hand on the tank from the first frame: the poke is a short push in and out along the side)
const s1 = pokeShot("s1", 0.067, [1.0, 1.12, 0, 30], false, 0.067), s24 = pokeShot("s24", 0.54, [1.12, 1.0, 0, 0], true);      // (v12: in shot 1 the finger touches on frame 2 and the wobble starts on frame 3)      // (shot 24 pulls back to frame 1's framing: the loop's seam meets at scale 1, no pan)

/** a stamping: the hand brings a rubber stamp down onto `at` (its face fw px wide, the size of the ink it leaves), presses at tp, lifts; the ink
 *  shows only as the face leaves the paper. The hand enters and leaves along its sleeve over 0.45 s (no step over 150 px). Returns the ink's opacity. */
const stamping = (g: CanvasRenderingContext2D, t: number, at: P2, fw: number, t0: number, ang: number) => { const p = new Pen(g), tp = t0 + 0.65, up = 110;
  const into = ease((t - t0) / 0.45), press = pulse(t, t0 + 0.45, 0.4), out = ease((t - (tp + 0.25)) / 0.45), lift = up * (1 - press) * (t < tp ? 1 : 1);
  if (t < t0 || out >= 1) return t > tp ? 1 : 0;
  const face: P2 = [at[0], at[1] - (t < t0 + 0.45 ? up : lift)], hand = alongArm([face[0], face[1] - fw * 0.55], ang, t < t0 + 0.45 ? 1 - into : out);
  const fc: P2 = [hand[0], hand[1] + fw * 0.55]; rubberStamp(p, fc, fw); armIn(g, [hand[0], hand[1] - 10], 1500, ang, SLEEVE, CUFF, 0.8); return t > tp ? clamp((t - tp) / 0.04) : 0; };

// ==== s2 (2.07-3.77): the camp board: TOP SECRET, the calendar at 1944; a hand stamps the folder on the crate, lifts the stamp ====
const s2: Shot = { id: "s2", blur: 2.2, focus: 2, drift: [1.0, 1.12, 0, 30], actors: [],
  over: (g, t) => { const p = new Pen(g); secretBoard(p, [540, 420], 560);
    p.poly([[180, 1180], [900, 1180], [900, 1400], [180, 1400]], "#8a6a46", 6); p.stroke([[180, 1290], [900, 1290]], 3, "#6a4e34");      // (the crate)
    const inkAt: P2 = [540, 1140 - 6 * 4.2 + 9 * 4.2]; let ink = 0; const draw = () => { ink = stamping(g, t, inkAt, 72 * 4.2, 0.05, -100); };
    folder(p, [540, 1140], 420, [["TOP SECRET", "#b8262c", t > 0.76 ? clamp((t - 0.76) / 0.04) : 0]]); draw(); void ink; } };      // (the arm from the right, clear of the board; the ink as the stamp lifts)

// ==== s3 (3.77-5.97): the camp, wide: rows of GIs standing; a sign 1,100 MEN; they snap to attention; two at the front turn heads ====
const CROWD = [...[0, 1, 2, 3, 4].map((k) => ({ x: 6987.6 + 0.95 * k, y: -47 })), ...[0, 1, 2, 3, 4].map((k) => ({ x: 6988.08 + 0.95 * k, y: -50 })), ...[0, 1, 2, 3, 4, 5].map((k) => ({ x: 6987.6 + 0.95 * k, y: -53 }))].map((q, i) => ({ ...q, i }));      // (rows staggered by half a place: each head in the row behind shows between two in front)      // (three rows on the frame's left half; the sign on its right)
const s3: Shot = { id: "s3", blur: 1.2, focus: 25, drift: [1.0, 1.1, 0, 30],
  under: (g) => { signBoard(g, P("s3", [6986.9, -56.0, 2.4]), 330, ["23rd SPECIAL", "1,100 MEN"], 260); },
  actors: CROWD.map(({ x, y, i }) => onGround(gi(i), GH, 300 + i, still(x, y), (t) => stand({ facing: 0, expr: t > 0.43 ? "stern" : "neutral", tilt: 5 * pulse(t, 0.3 + 0.04 * i, 0.25) + 2.5 * Math.sin(t * 2.6 + i * 1.7), headTilt: 5 * Math.sin(t * 3.1 + i), look: (i === 1 ? 0.7 * window01(t, 1.43, 2.1) : i === 2 ? -0.7 * window01(t, 1.43, 2.1) : 0) + 0.45 * Math.sin(t * 2.2 + i * 2.3) * (t < 0.43 ? 1 : 0.4) }))) };

// ==== s4 (5.97-8.21): close: the artist paints the white star on the rubber tank; the star shows behind the brush's tip ====
const TK4: V3 = [6990.8, 31.6, ZG], ART4: [number, number] = [6992.75, 29.6], STAR4R = 0.22, STAR4X = -0.4;      // (the star's far edge within 0.8 of his reach, clear of his body)      // (the star 0.7 m from him: clear of his body, its far edge within his arm and the brush)      // (he stands beside the star, painting at arm's length with a long brush: never in front of it)
const brushU = (t: number) => clamp((t - 0.13) / 1.45);      // (the brush's sweep, the star's right edge to its left)
const STAR4Y = 1.12;      // (the star low on the hull: his hand paints at chest height, the brush below his face)
const s4Star = (t: number) => { const s = pxm("s4", TK4), c = P("s4", TK4), r = STAR4R * s, sc: P2 = [c[0] - STAR4X * s, c[1] - STAR4Y * s], u = brushU(t);
  const tip: P2 = [sc[0] + 1.1 * r - 2.2 * r * u, sc[1] + 0.95 * r * Math.sin(u * Math.PI * 8 + Math.PI / 2)]; return { sc, r, tip, reveal: clamp((sc[0] + 1.1 * r - tip[0]) / (2.2 * r)) }; };
const BRUSH_DIR: P2 = [-0.93, -0.36], BRUSH_M = 0.48;      // (from the hand to the bristle tip, and the brush's length)
const s4: Shot = { id: "s4", blur: 1.6, focus: 4, drift: [1.0, 1.12, 0, 30],
  under: (g, t) => rubberAt(tank, g, "s4", TK4, -1, { star: 1, starX: STAR4X, starY: STAR4Y, starR: STAR4R, paint: { path: Array.from({ length: Math.max(0, Math.floor((t - 0.13) * 30)) + 1 }, (_, i) => s4Star(Math.min(t, 0.13 + i / 30)).tip), w: 0.55 * STAR4R * pxm("s4", TK4) } }),      // (turned so its star faces the artist; painted from its right edge leftward, only behind the bristle tip)
  actors: [artistActor(still(...ART4), (t) => { const F = frameOf("s4", ART4[0], ART4[1], AH), L = BRUSH_M * pxm("s4", [ART4[0], ART4[1], 1.2]), { tip } = s4Star(t), lean = window01(t, 1.7, 9);
      return stand({ facing: -1, expr: t > 1.7 ? "smile" : "neutral", look: -0.4, tilt: -5 * lean, reachR: toDes(F, [tip[0] - BRUSH_DIR[0] * L, tip[1] - BRUSH_DIR[1] * L]) }); },
    { hold: (p, h) => { const b = h[1], Lb = (BRUSH_M * 835) / AH, e: P2 = [b[0] + BRUSH_DIR[0] * Lb, b[1] + BRUSH_DIR[1] * Lb], m: P2 = [b[0] + BRUSH_DIR[0] * Lb * 0.72, b[1] + BRUSH_DIR[1] * Lb * 0.72];
      p.line([b, m], "#a07040", 9); p.line([m, e], "#f2efe4", 14); p.dot(b[0], b[1], 12); } })] };      // (the brush: the wooden handle in his hand, the white bristles at its far end on the star)

// ==== s5 (8.21-10.95): wide: the compressor runs and puffs; the heap swells into a tank; a second hose fills a truck, a third a plane ====
const CMP: V3 = [6996.0, 23.6, ZG], TK5: V3 = [6996.0, 27.0, ZG], TR5: V3 = [6993.6, 33.5, ZG], PL5: V3 = [6998.9, 40.0, ZG];      // (v12: from above and closer, the four one behind the other, each clear of the next in the picture and inside the frame)
const s5: Shot = { id: "s5", blur: 1.2, focus: 18, drift: [1.0, 1.12, 0, 30], actors: [], capForce: 300,
  under: (g, t) => { rubberAt(plane, g, "s5", PL5, -1, { infl: (t - 2.09) / 0.6 }); rubberAt(truck, g, "s5", TR5, 1, { infl: (t - 1.64) / 0.6 }); rubberAt(tank, g, "s5", TK5, 1, { infl: (t - 0.39) / 1.0, star: 1 }); },
  over: (g, t) => { const p = new Pen(g), c = P("s5", CMP), s = pxm("s5", CMP), run = t > 0.04, ex = compressor(p, c, s, run ? 0.07 * Math.sin(t * 60) : 0, run ? 0.04 * Math.abs(Math.sin(t * 47)) : 0);
    for (let b = 0.22; b < t; b += 0.35) { const k = (t - b) / 1.0; if (k < 0.08) continue; puff(p, [ex[0], ex[1] - (t - b) * 70], s * 0.5 * Math.min(1, (k - 0.08) * 6), k); }      // (v12: it shakes from the start; its puffs begin small after that and grow)
    const nz: P2 = [c[0] - 0.7 * s, c[1] - 0.6 * s], nzR: P2 = [c[0] + 0.7 * s, c[1] - 0.6 * s], w = Math.max(3, s * 0.05);      // (v12: each hose lies on the ground and goes round the tank's ends to its own swelling thing)
    const via = (a0: P2, path: V3[], end?: P2) => { const pts: P2[] = [a0, ...path.map((q) => P("s5", q)), ...(end ? [end] : [])], sm: P2[] = []; for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 8; k++) { const u = k / 8; sm.push([lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]); } sm.push(pts[pts.length - 1]); p.line(sm, "#2a2a26", w); };
    { const tc = P("s5", TK5), ts = pxm("s5", TK5), iT = (t - 0.39) / 1.0, end = rubberPoint(tc, ts, 1, { infl: iT, star: 1 }, 3.0, -2.75, 0.55); via(nz, [[TK5[0] - 2.6, TK5[1] - 1.5, ZG]], end); }      // (v12: each hose ends on its thing's own outline as drawn at this inflation: the tank's low near end)
    { const rc = P("s5", TR5), rs = pxm("s5", TR5), iR = (t - 1.64) / 0.6, u = Math.min(1, Math.max(0, iR)), wc = rubberPoint(rc, rs, 1, { infl: iR }, 3.3, -2.4, 0.5); via(nz, [[TK5[0] - 3.7, TK5[1] - 1.2, ZG], [TK5[0] - 3.7, TR5[1] - 0.9, ZG]], [wc[0], wc[1] + rs * 0.5 * (0.25 + 0.75 * u)]); }      // (the truck's rear wheel, at its bottom)
    { const pc = P("s5", PL5), ps = pxm("s5", PL5), iP = (t - 2.09) / 0.6, wc = rubberPoint(pc, ps, -1, { infl: iP }, 5.0, 1.4, 0.35); via(nzR, [[TK5[0] + 4.1, TK5[1] - 1.2, ZG], [PL5[0] + 0.5, PL5[1] - 0.6, ZG]], [wc[0], wc[1] + ps * 0.38 * Math.max(0.05, Math.min(1, iP))]); } } };      // (the plane's wheel, at its bottom: clear of the truck's end, so the hose never runs along its roof)     // (each swelling thing joined to the compressor by its own hose: the plane from its right side)

// ==== s6 (10.95-13.11): very wide: a row of rubber tanks under nets reads as real; a plane with no markings passes over, its shadow slides ====
const ROW6 = Array.from({ length: 5 }, (_, i) => [6973 + i * 9, 70 + (i % 2) * 3, ZG] as V3);      // (v12: out in the open field north of the lane, the hedge behind them)
const s6: Shot = { id: "s6", blur: 1.0, focus: 35, drift: [1.0, 1.12, 0, 30], actors: [],
  under: (g, t) => { const up = clamp((t - 0.25) / 1.6), u = up, sx = lerp(-140, 1220, up) + 40, sh: P2 = [sx, P("s6", [7000, 71.5, ZG])[1]]; if (up > 0.06 && up < 0.94) {      /* (v12: the shadow under the plane's own x, along the row) */ g.save(); g.fillStyle = "rgba(10,10,14,0.35)"; g.beginPath(); g.ellipse(sh[0], sh[1], 110, 20, 0, 0, 7); g.fill(); g.restore(); } void sx;
    for (const q of [...ROW6].sort((a, b) => b[1] - a[1])) rubberAt(tank, g, "s6", q, 1, { nets: true, col: "#5a6040" }); },      // (its shadow sliding along the row)
  over: (g, t) => { const u = clamp((t - 0.25) / 1.6); if (u > 0 && u < 1) { const c: P2 = [lerp(-140, 1220, u), 260 + 40 * u]; g.save(); g.translate(c[0], c[1]); g.rotate(Math.PI / 2); flyer(new Pen(g), [0, 0], 190); g.restore(); } } };      // (its nose the way it flies)

// ==== s7 (13.11-15.95): the farm lane, wide: two GIs hold the rubber tank at waist height (one hand each under its edge), it bobs; the
//      two farmers stand at the fence; one nudges the other ====
const G7A: [number, number] = [6995.0, 42.3], G7B: [number, number] = [6999.0, 42.3], TK7Y = 42.55, TK7S = 0.61;      // (v12: a closer camera; the two GIs 4 m apart, each just outside his end of the tank (scaled to fit between them))
/** the tank's underside at the height of the GIs' hanging hands (decision change 1: the arm hanging down and out, 0.85-0.95 L): read from their rest pose */
let LIFT7 = -1; const lift7 = () => { if (LIFT7 < 0) LIFT7 = ((985 - restHands(gi(0), stand({ facing: 1 }))[1][1]) / 835) * GH + 0.04; return LIFT7; };
const bob7 = (t: number) => 0.035 * (1 - Math.cos(t * 7.9)), TK7DZ = 0.12;      // (v12: only upward from the hands, so they follow it; TK7DZ: the tank's underside on the fists)
const holdHand = (id: string, at: [number, number], end: number, t: number): P2 => { const F = frameOf(id, at[0], at[1], GH); return toDes(F, P(id, [end, TK7Y - 0.25, ZG + lift7() + bob7(t)])); };
const s7: Shot = { id: "s7", blur: 1.4, focus: 6, drift: [1.0, 1.06, 0, 10],
  under: (g, t) => { const x0 = (G7A[0] + G7B[0]) / 2, c = P("s7", [x0, TK7Y, ZG + lift7() + bob7(t) + TK7DZ]), s = pxm("s7", [x0, TK7Y, ZG + lift7()]); tank(new Pen(g), c, s * TK7S, 1, { star: 1, wob: 0.06 * Math.sin(t * 7.9 - 1) }); },
  actors: [onGround(FARMER, FH, 501, still(6993.0, 44.7), (t) => stand({ facing: 1, expr: "neutral", look: 0.6 - 0.3 * Math.sin(t * 2.4), headTilt: 6 * Math.sin(t * 2.4), tilt: 4 * pulse(t, 1.49, 0.3) })),
    onGround(OLDFARMER, FH * 0.97, 502, still(6991.9, 44.75), (t) => stand({ facing: 1, expr: "neutral", look: 0.5 - 0.3 * Math.sin(t * 2.1 + 1), headTilt: -5 * Math.sin(t * 2.1 + 1), tilt: -3 * pulse(t, 1.49, 0.3) })),
    onGround(gi(0), GH, 503, still(...G7A), (t) => stand({ facing: 1, expr: t > 1.1 && t < 1.6 ? "smile" : "pained", look: -0.3 + 0.9 * window01(t, 1.1, 1.6), tilt: 3 * Math.sin(t * 7.9), reachR: holdHand("s7", G7A, G7A[0] + 0.62, t) }), { hold: (p, h) => p.dot(h[1][0], h[1][1], 26, INK) }),
    onGround(gi(1), GH, 504, still(...G7B), (t) => stand({ facing: -1, expr: t > 2.0 && t < 2.5 ? "smile" : "pained", look: 0.3 + 0.6 * window01(t, 2.0, 2.5), tilt: -3 * Math.sin(t * 7.9), reachL: holdHand("s7", G7B, G7B[0] - 0.62, t) }), { hold: (p, h) => p.dot(h[0][0], h[0][1], 26, INK) })] };

// ==== s8 (15.95-18.07): close two-shot: the farmers' jaws drop, brows up, the old one's beard twitches ====
const s8: Shot = { id: "s8", blur: 2.4, focus: 3, drift: [1.0, 1.12, 0, 30],
  actors: [onGround(FARMER, FH, 501, still(6988.65, 44.6), (t) => stand({ facing: 0, expr: t < 0.15 ? "neutral" : t < 0.65 ? "shock" : "startled", look: 0.3 })),
    onGround(OLDFARMER, FH * 0.97, 502, still(6989.85, 44.65), (t) => stand({ facing: 0, expr: t < 0.2 ? "neutral" : "shock", look: 0.3, twitch: pulse(t, 1.45, 0.25), hatOff: t > 0.18 ? [0, -60 * ease((t - 0.18) / 0.08), 3] : undefined }))] };

// ==== s9 (18.07-20.20): the GI (Will), close: "The Americans are very strong." He grins and shrugs one shoulder ====
const s9: Shot = { id: "s9", blur: 2.4, focus: 3, drift: [1.0, 1.16, 50, 40],
  actors: [onGround(YOUNGGI, YH, 601, still(7000.0, 40.1), (t) => stand({ facing: 0, expr: t > 0.13 ? "smile" : "neutral", tilt: 6 * pulse(t, 1.13, 0.45) + 2.5 * Math.sin(t * 3), headTilt: 7 * Math.sin(t * 4.2), look: 0.15 + 0.25 * Math.sin(t * 2.7) }), { talk: (t) => talkOf(["w6"], t + 18.07) })] };

// ==== s10 (20.20-22.54): the loudspeaker half-track rolls in and stops; its cone shakes; sound rings spread from it ====
const HT10 = (t: number): V3 => [lerp(7016, 7003.2, 1 - Math.pow(1 - clamp(t / 0.8), 2)), 33.0, ZG];
const s10: Shot = { id: "s10", blur: 1.2, focus: 10, drift: [1.0, 1.14, -60, 30], actors: [],
  under: (g, t) => { const q = HT10(t), s = pxm("s10", q), shake = t > 1.1 ? Math.sin(t * 70) : 0, c0 = P("s10", q), c: P2 = [c0[0] + shake * 2.5, c0[1] - Math.abs(shake) * 2]; g.save(); g.fillStyle = "rgba(10,8,12,0.3)"; g.beginPath(); g.ellipse(c[0], c[1], s * 3.2, s * 0.35, 0, 0, 7); g.fill(); g.restore();
    const m = halftrack(new Pen(g), c, s, -1, shake); rings(g, m, 0, t, 1.15, 9, 0.22, 1100); } };      // (driving left, its horn opens to the right: the rings go right)

// ==== s11 (22.54-24.64): across the valley: the 15 MILES sign; faint rings arrive; the far shutter rattles; birds burst from the lone tree ====
const s11: Shot = { id: "s11", blur: 0.8, focus: 300, drift: [1.0, 1.16, -80, 30], actors: [],
  over: (g, t) => { const p = new Pen(g);
    for (let b = 0.16; b < t; b += 0.35) { const k = (t - b) / 1.4; if (k > 0 && k < 1) { g.save(); g.strokeStyle = `rgba(255,248,220,${(0.35 * (1 - k)).toFixed(3)})`; g.lineWidth = 5; g.beginPath(); g.arc(-300, 1700, 300 + k * 1500, -1.2, -0.1); g.stroke(); g.restore(); } }      // (the rings arriving faint from the left, the way the sound came)
    const w = P("s11", [7025.4, 469.85, -9.9]), sw = pxm("s11", [7025.4, 469.85, -9.9]), ang = t > 0.46 ? 0.5 * Math.sin((t - 0.46) * 40) * Math.exp(-(t - 0.46) * 2) : 0;      // (the far farmhouse's left shutter)
    g.save(); g.translate(w[0], w[1]); g.rotate(ang); p.poly([[0, 0], [sw * 0.55, 0], [sw * 0.55, sw * 1.3], [0, sw * 1.3]], "#4a6a5a", 1.5); g.restore();
    const tr = P("s11", [7048, 466, -1.5]); for (let i = 0; i < 10; i++) { const u = clamp((t - 0.7 - i * 0.04) / 1.2); if (u > 0) bird(p, [tr[0] + (i - 2.5) * 14 + u * (60 + i * 30), tr[1] - u * (160 + i * 25) + 8 * Math.sin(t * 9 + i)], 8, t + i); }
    signBoard(g, P("s11", [7000.3, 118.5, 2.25]), 560, ["15 MILES"], 460); } };

// ==== s12 (24.64-26.68): close on the radio set: the microphone stands on the set; the artist talks into it hands free; one hand turns the dial ====
const ART12: [number, number] = [6992.3, 27.1];
const turn12 = (t: number) => 0.9 * ease((t - 0.16) / 0.3) - 0.8 * ease((t - 1.06) / 0.3);
const radioAt = (): { c: P2; w: number } => { const F = frameOf("s12", ART12[0], ART12[1], AH), rh = restHands(ARTIST, stand({ facing: 0 }))[1], hp: P2 = [F.ft[0] + (rh[0] - 300) * F.k, F.ft[1] + (rh[1] - 985) * F.k], w = 0.55 * pxm("s12", [ART12[0], ART12[1] - 0.45, 1.05]), k = w / 100;
  return { c: [hp[0] - 6 + 25 * k, hp[1] - 4 + 12 * k], w }; };      // (the set placed so its dial's knob is where his hand rests: his hand on it, turning it)
const s12: Shot = { id: "s12", blur: 3.0, focus: 2, drift: [1.0, 1.12, -50, 30],
  actors: [artistActor(still(...ART12), (t) => { const F = frameOf("s12", ART12[0], ART12[1], AH), { c, w } = radioAt(), k = w / 100, kc: P2 = [c[0] - 25 * k, c[1] - 12 * k];
      void F; void kc; return stand({ facing: 0, expr: "neutral", look: 0.1 + 0.2 * Math.sin(t * 2.5), headTilt: 6 * Math.sin(t * 5.2), tilt: 2 * Math.sin(t * 3.3) }); }, { talk: (t) => 0.45 + 0.45 * Math.abs(Math.sin(t * 13)) })],
  over: (g, t) => { const { c, w } = radioAt(), p = new Pen(g); p.poly([[c[0] - w * 0.6, c[1] + w * 0.1], [c[0] + w * 0.6, c[1] + w * 0.1], [c[0] + w * 0.6, c[1] + w * 1.4], [c[0] - w * 0.6, c[1] + w * 1.4]], "#8a6a46", 4); radio(p, c, w, t * (1 + 0.6 * Math.abs(Math.sin(t * 13))), 0, false);
    const F = frameOf("s12", ART12[0], ART12[1], AH), hd = LAST_HEAD, side = c[0] > F.ft[0] + (hd.x - 300) * F.k ? 1 : -1, mouthY = F.ft[1] + (hd.y + 0.45 * hd.b - 985) * F.k, faceX = F.ft[0] + (hd.x + side * hd.a * 1.08 - 300) * F.k, k = w / 100, mx = faceX + side * (9 * k + 32),      /* (clear of his face through his whole sway) */ topY = c[1] - 60 * k;
    p.stroke([[mx, topY], [mx, mouthY + 12 * k]], Math.max(2, 1.6 * k), "#2a2a26"); p.poly([[mx - 10 * k, topY], [mx + 10 * k, topY], [mx + 7 * k, topY - 4 * k], [mx - 7 * k, topY - 4 * k]], "#2a2a26", Math.max(1, k)); p.ell(mx, mouthY, 7 * k, 11 * k, "#3a3a36", Math.max(1, 1.4 * k)); } };      // (a table microphone on the set: a straight stand, its head at his mouth just outside his face on the set's side; the needles flutter with his voice; no hand on the dial)      // (his forearm over the set's top edge, his hand on the knob: in front of the box)      // (the crate, the set on it; his hand on the dial's knob)

// ==== s13 (26.68-29.88): the cafe counter: a GI talks loudly, flinging his arm across his body; behind him the spy holds up a newspaper, his eyes dart ====
const CG: [number, number] = [7999.7, 0.75], SP: [number, number] = [8000.75, 2.05];
const s13: Shot = { id: "s13", blur: 1.6, focus: 2.5, drift: [1.0, 1.12, 0, 30],
  actors: [onGround(SPY, 1.8, 701, still(...SP), (t) => stand({ facing: 0, expr: "doubt", look: 0.8 * Math.sin((t - 0.9) * 6) * window01(t, 0.95, 9), reachL: [210, 560], reachR: [390, 560] }), { lift: () => 0, floor: () => 0, hold: (p, h) => { newspaper(p, [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 - 10], Math.abs(h[1][0] - h[0][0]) + 40); p.dot(h[0][0], h[0][1], 14); p.dot(h[1][0], h[1][1], 14); } }),
    onGround(CAFEGI, 1.78, 702, still(...CG), (t) => stand({ facing: 1, expr: "shout", look: 0.3, reachL: mixP(restHands(CAFEGI, stand({ facing: 1 }))[0], [600, 470], pulse(t, 0.28, 0.85) + pulse(t, 1.68, 0.85)) }), { lift: () => 0, floor: () => 0, talk: (t) => 0.5 + 0.5 * Math.abs(Math.sin(t * 12)) })] };

// ==== the front-line map (top-down) for shots 14 and 21: land, the river down its middle, a corner date; tokens drawn by the shots ====
const MAPC: P2 = [540, 900], MAPW = 760;
const mapPt = (q: P2): P2 => [MAPC[0] + q[0] * MAPW, MAPC[1] + q[1] * MAPW * 1.2];
const frontMap = (g: CanvasRenderingContext2D, date: string) => { const p = new Pen(g), w = MAPW, h = MAPW * 1.2; p.poly([[MAPC[0] - w / 2, MAPC[1] - h / 2], [MAPC[0] + w / 2, MAPC[1] - h / 2], [MAPC[0] + w / 2, MAPC[1] + h / 2], [MAPC[0] - w / 2, MAPC[1] + h / 2]], "#e8dcb8", 8);
  const river: P2[] = []; for (let k = 0; k <= 20; k++) { const v = -0.5 + k / 20; river.push(mapPt([0.12 * Math.sin(v * 5) + 0.02, v])); } p.line(river, "#7ab0cc", 30, false); p.line(river, "#9cc6dc", 22, false);
  g.fillStyle = "#3a2a1a"; g.font = "900 34px Georgia, serif"; g.textAlign = "right"; g.fillText(date, MAPC[0] + w / 2 - 20, MAPC[1] - h / 2 + 48); };
// ==== s14 (29.88-32.14): SEPT 1944: a gap in the line of unit tokens; a hand fetches three balloon-tank tokens from a pile one at a time and slides each into the gap ====
const LINE14 = [-0.38, -0.27, -0.16, 0.17, 0.28, 0.39].map((y) => [-0.18, y] as P2), GAP14 = [-0.05, 0.03, 0.11].map((y) => [-0.18, y] as P2), PILE14: P2 = [-0.42, 0.3];
const s14Hand = (t: number): { at: P2; carry: number } => {      // (in from the left 0-0.4 s; then per token k: to the pile, slide to the gap, back; out at the end)
  for (let k = 0; k < 3; k++) { const a = 0.4 + 0.55 * k; if (t < a + 0.23) { const from = k === 0 ? PILE14 : GAP14[k - 1]; return { at: mixP(from, PILE14, ease((t - a + (k === 0 ? 0.23 : 0)) / 0.23)), carry: -1 }; }
    if (t < a + 0.55) return { at: mixP(PILE14, GAP14[k], ease((t - a - 0.23) / 0.32)), carry: k }; }
  return { at: GAP14[2], carry: -1 }; };
const s14: Shot = { id: "s14", blur: 1.5, focus: 1, drift: [1.0, 1.07, 0, 0], actors: [],
  over: (g, t) => { frontMap(g, "SEPT 1944"); const p = new Pen(g), hd = s14Hand(t);
    for (const q of LINE14) unitToken(p, mapPt(q), 1.6, "unit"); for (const y of [-0.3, -0.1, 0.1, 0.3]) unitToken(p, mapPt([0.3, y]), 1.6, "enemy", Math.PI);
    for (let k = 0; k < 3; k++) { const placed = t >= 0.4 + 0.55 * k + 0.55; if (placed) unitToken(p, mapPt(GAP14[k]), 1.6, "balloon"); else if (hd.carry !== k) { for (let j = k; j < 3; j++) if (!(t >= 0.4 + 0.55 * j + 0.23 && hd.carry === j)) { unitToken(p, mapPt([PILE14[0], PILE14[1] + 0.02 * (j - k)]), 1.6, "balloon"); } break; } }
    if (hd.carry >= 0) unitToken(p, mapPt(hd.at), 1.6, "balloon");
    const hp = mapPt(hd.at), k3 = t < 0.4 ? 1 - ease(t / 0.4) : t > 2.06 ? ease((t - 2.06) / 0.45) : 0, hand = alongArm([hp[0] - 34, hp[1]], 90, k3); /* (it leaves only once the last token is down) */ armIn(g, hand, 1500, 90, SLEEVE, CUFF, 0.8); } };      // (the arm from the left at the map's height, clear of the captions; the hand on each token it carries)

// ==== s15 (32.14-34.41): night, wide: rubber tanks fill the gap; the loudspeaker truck booms, rings; flashes light the far hills ====
const ROW15 = Array.from({ length: 6 }, (_, i) => [6982 + i * 7.5, 46 + (i % 2) * 4, ZG] as V3);
const s15: Shot = { id: "s15", blur: 1.0, focus: 60, drift: [1.0, 1.12, 0, 30], actors: [], moon: true,
  under: (g, t) => { for (const q of [...ROW15].sort((a, b) => b[1] - a[1])) rubberAt(tank, g, "s15", q, 1, { col: "#4a4e3a" }); const q = [7001.0, 31, ZG] as V3, c = P("s15", q),      /* (v12: the loudspeaker truck whole in the frame, a closer camera) */ s = pxm("s15", q), m = halftrack(new Pen(g), c, s, -1, t > 0.13 ? 3 * Math.sin(t * 70) : 0); rings(g, m, 0, t, 0.16, 9, 0.3, 600); },
  over: (g, t) => { for (const [at, x] of [[0.66, 260], [1.46, 820]] as [number, number][]) { const k = (t - at) / 0.5; if (k > 0 && k < 1) { const gr = g.createRadialGradient(x, 820, 10, x, 820, 420); gr.addColorStop(0, `rgba(255,220,150,${(0.7 * (1 - k)).toFixed(3)})`); gr.addColorStop(1, "rgba(255,220,150,0)"); g.fillStyle = gr; g.fillRect(x - 420, 400, 840, 840); } } } };      // (v12: the far flashes as their glow only: a star read as in front of the trees)

const farFlashes = (g: CanvasRenderingContext2D, t: number, list: [number, number, number][]) => { for (const [at, x, y] of list) { const k = (t - at) / 0.5; if (k > 0 && k < 1) { const gr = g.createRadialGradient(x, y, 10, x, y, 460); gr.addColorStop(0, `rgba(255,220,150,${(0.6 * (1 - k)).toFixed(3)})`); gr.addColorStop(1, "rgba(255,220,150,0)"); g.fillStyle = gr; g.fillRect(x - 460, y - 460, 920, 920); flash(new Pen(g), [x, y], 50, k); } } };
// ==== s16 (34.41-36.07): night, close: the young GI by a rubber tank, lit by a distant flash; "Act natural!"; he pats it; it dents and squeaks ====
const TK16: V3 = [6999.3, 27.9, ZG], YG16: [number, number] = [7001.7, 26.4], PAT = 0.39;
const s16: Shot = { id: "s16", blur: 1.6, focus: 3, drift: [1.0, 1.12, 0, 30], moon: true,
  under: (g, t) => rubberAt(tank, g, "s16", TK16, 1, { col: "#4a4e3a", wob: wobAt(t, PAT + 0.05, 0.22), dent: t > PAT && t < PAT + 0.4 ? [-2.5, 1 - (t - PAT) / 0.4] : undefined, star: 1 }),
  actors: [onGround(YOUNGGI, YH, 601, still(...YG16), (t) => { const F = frameOf("s16", YG16[0], YG16[1], YH), side = toDes(F, P("s16", [TK16[0] + 2.5, TK16[1], 0.98])), lift = 70 * (pulse(t, PAT - 0.14, 0.14) - 0.35 * pulse(t, PAT, 0.1));      // (lower on the hull, at his waist: the pat clear of his head)
    return stand({ facing: -1, expr: "smile", look: 0.5, reachL: [side[0], side[1] - lift] }); }, { talk: (t) => talkOf(["w10"], t + 34.41) })],      // (his hand on the tank from the first frame: the pat lifts it and brings it down)
  over: (g, t) => { farFlashes(g, t, [[0.05, 930, 330]]); const k = (t - 0.09) / 0.6; if (k > 0 && k < 1) { g.fillStyle = `rgba(255,214,150,${(0.16 * Math.sin(Math.PI * k)).toFixed(3)})`; g.fillRect(0, 0, 1080, 1920); } } };      // (the far flash on the horizon first, then its light on everything)

// ==== s17 (36.07-37.87): night by the river: rows of rubber tanks; a GI holds a stencil on a truck door and dabs paint through it; the badge shows when he lifts it ====
const TR17: V3 = [7002.9, 270.6, -12.0], G17: [number, number] = [7002.5, 269.5], LIFT17 = 1.43;      // (the door in the frame's left third, the GI beside it)      // (beside the cab door, his arm out to his side: the stencil clear of his face)      // (beside the cab door, in front of the truck)
const s17: Shot = { id: "s17", blur: 1.4, focus: 4, drift: [1.0, 1.12, 0, 30], moon: true,
  under: (g, t) => { for (let i = 0; i < 5; i++) { const q = [6988 + i * 8, 281 + (i % 2) * 3, -12.0] as V3; rubberAt(tank, g, "s17", q, 1, { col: "#4a4e3a" }); }
    rubberAt(truck, g, "s17", TR17, -1, { badge: 1, col: "#5a5a40" }); },      // (the star already painted: white through the stencil's cut from the first frame)
  actors: [onGround(gi(2), GH, 801, still(...G17), (t) => { const F = frameOf("s17", G17[0], G17[1], GH, -12.0), d = s17Door(), off = 170 * ease((t - LIFT17) / 0.3), edge: P2 = [d.c[0] + d.r * 1.32, d.c[1]];
    return stand({ facing: -1, expr: "neutral", look: -0.4, reachL: toDes(F, [edge[0] + off * 0.15, edge[1] + off * 0.8])      /* (he lowers it to his side: off the badge, away from his face) */ }); },      // (one hand holds the stencil by its edge, the other dabs paint through the hole)
    { lift: () => -12.0, floor: () => -12.0, hold: (p, h, t, toD) => { const d = s17Door(), c0 = toD(d.c), e0 = toD([d.c[0] + d.r * 1.32, d.c[1]]), w = ((toD([d.c[0] + d.r, d.c[1]])[0] - c0[0]) / 38) * 100, c: P2 = [h[0][0] + (c0[0] - e0[0]), h[0][1] + (c0[1] - e0[1])]; stencil(p, c, w);      /* (its size fixed; it stays at his hand's edge, lifting away with it) */ p.dot(h[0][0], h[0][1], 12); } })] };

/** the badge's place on the truck's cab door (picture px) and its radius: the stencil's hole sits exactly over it */
const s17Door = () => { const s = pxm("s17", TR17), c0 = P("s17", TR17); return { c: [c0[0] - 1.65 * s, c0[1] - 1.45 * s] as P2, r: 0.24 * s }; };
// ==== s18 (37.87-39.65): very wide, night: rows and rows of rubber tanks and trucks (two blocks); a compressor puffs, one more swells; rings ====
const BLK18 = Array.from({ length: 16 }, (_, i) => ({ q: [6975 + (i % 8) * 7 + (i >= 8 ? 3 : 0), 276 + Math.floor(i / 8) * 6, -12.0] as V3, i }));
const s18: Shot = { id: "s18", blur: 0.8, focus: 60, drift: [1.0, 1.15, 80, 30], actors: [], moon: true,
  under: (g, t) => { for (const { q, i } of [...BLK18].sort((a, b) => b.q[1] - a.q[1])) { if (i === 3) rubberAt(tank, g, "s18", q, 1, { col: "#4a4e3a", infl: (t - 0.43) / 0.7, hatchFit: true }); else (i % 3 === 2 ? rubberAt(truck, g, "s18", q, 1, { col: "#4e4e38" }) : rubberAt(tank, g, "s18", q, 1, { col: "#4a4e3a" })); }
    const cq = [6994.6, 270, -12.0] as V3, c = P("s18", cq), s = pxm("s18", cq), hq3 = BLK18[3].q, he = P("s18", [hq3[0] + 2.6, hq3[1], -12.0 + 0.6]); hose(new Pen(g), [c[0] + 0.7 * s, c[1] - 0.6 * s], he, c[1] + 4, Math.max(3, s * 0.05)); const ex = compressor(new Pen(g), c, s, t > 0.2 ? 0.03 * Math.sin(t * 60) : 0);      /* (the hose to the heap that swells, there from the first frame) */ for (let b = 0.23; b < t; b += 0.4) puff(new Pen(g), [ex[0], ex[1] - (t - b) * 40], s * 0.5, (t - b) / 1.0);
    const hq = [7008, 271, -12.0] as V3, hc = P("s18", hq), m = halftrack(new Pen(g), hc, pxm("s18", hq), -1, t > 0.95 ? Math.sin(t * 70) : 0); rings(g, m, 0, t, 1.0, 9, 0.3, 400); }, over: (g, t) => farFlashes(g, t, [[0.15, 300, 830], [0.85, 760, 820], [1.4, 160, 840]]) };

// ==== s19 (39.65-41.61): among the rubber tanks: a shell bursts; smoke; one tank sags with a hiss. No figure ====
const TK19: V3 = [6994.6, 279.5, -12.0];
const s19: Shot = { id: "s19", blur: 1.2, focus: 8, drift: [1.0, 1.12, 0, 30], actors: [], moon: true,
  under: (g, t) => { rubberAt(tank, g, "s19", TK19, 1, { col: "#4a4e3a", sag: ease((t - 0.55) / 0.8), star: 1 }); },
  over: (g, t) => { const p = new Pen(g), b = P("s19", [6992.0, 278.2, -11.6]), s = pxm("s19", TK19); const sg = ease((t - 0.55) / 0.8), hole = P("s19", [TK19[0] - 1.6, TK19[1] - 0.6, -12.0 + 1.5 * (1 - 0.72 * sg)]); hiss(g, hole, Math.PI + 0.4, (t - 0.55) / 0.8, s);      // (the hiss first: the smoke in front of the tank is drawn over it)
    flash(p, b, s * 2.4, (t - 0.25) / 0.35); puff(p, [b[0], b[1] - s * 0.8], s * 2.0, (t - 0.3) / 1.6, "#6a6a6a"); } };      // (the hole on the surface as it sinks)

// ==== s20 (41.61-43.59): far up the river in the dark: boats cross the quiet water, soldiers standing in them ====
const s20: Shot = { id: "s20", blur: 0.8, focus: 60, drift: [1.0, 1.15, -80, 30], actors: [], moon: true,
  under: (g, t) => { for (const [x0, d, n] of [[7046, 0.0, 4], [7060, 0.35, 5], [7074, 0.7, 4]] as [number, number, number][]) { const u = clamp((t + 0.6 - d) / 2.4), q = [x0 + 4 * u, lerp(294, 324, u), -12.55] as V3; const c = P("s20", q), s = pxm("s20", q); g.save(); g.strokeStyle = "rgba(220,230,255,0.45)"; g.lineWidth = Math.max(1.5, s * 0.06); for (let w = 1; w <= 3; w++) { g.beginPath(); g.moveTo(c[0] + s * 3 + w * s * 1.2, c[1] + w * s * 0.25); g.lineTo(c[0] + s * 3.2, c[1]); g.stroke(); } g.restore(); boat(new Pen(g), c, s, -1, n);      /* (bows the way they go, the wakes trailing behind) */ } } };      // (a quiet crossing: no flashes)      // (each boat's wake on the quiet water; far flashes toward the fake crossing)

// ==== s21 (43.59-45.07): MARCH 1945: a hand draws an arrow across the river at the real spot; the enemy tokens all face the fake spot ====
const ARROW21: P2[] = [[-0.3, -0.25], [0.0, -0.27], [0.32, -0.25]], FAKE21: P2 = [-0.2, 0.28];
const s21: Shot = { id: "s21", blur: 1.5, focus: 1, drift: [1.0, 1.07, 0, 0], actors: [],
  over: (g, t) => { frontMap(g, "MARCH 1945"); const p = new Pen(g);
    for (const y of [0.18, 0.26, 0.34]) unitToken(p, mapPt([-0.24, y]), 1.6, "balloon"); for (const y of [0.0, 0.14, 0.28, 0.42]) { const q = mapPt([0.3, y]), f = mapPt(FAKE21); unitToken(p, q, 1.6, "enemy", Math.atan2(f[1] - q[1], f[0] - q[0])); }
    const u = ease((t - 0.47) / 0.68), pts: P2[] = []; for (let k = 0; k <= 30; k++) { const v = (k / 30) * u * 2, i = Math.min(1, Math.floor(v)), w = v - i; pts.push(mapPt(mixP(ARROW21[i], ARROW21[i + 1] ?? ARROW21[i], w))); }
    if (u > 0.01) p.line(pts, "#b8262c", 14, false); if (u > 0.995) { const e = mapPt(ARROW21[2]); p.poly([[e[0], e[1]], [e[0] - 40, e[1] - 24], [e[0] - 40, e[1] + 24]], "#b8262c", 0); }      // (its tip at the line's end, where the nib is)
    const tip = pts[pts.length - 1], k3 = t < 0.45 ? 1 - ease(t / 0.45) : t > 1.16 ? ease((t - 1.16) / 0.45) : 0, qa = 25, grip: P2 = [12 * 3.2 * Math.cos((qa * Math.PI) / 180) + 60 * 3.2 * Math.sin((qa * Math.PI) / 180), 12 * 3.2 * Math.sin((qa * Math.PI) / 180) - 60 * 3.2 * Math.cos((qa * Math.PI) / 180)];
    const hand = alongArm([tip[0] + grip[0], tip[1] + grip[1]], -95, k3); quill(p, [hand[0] - grip[0], hand[1] - grip[1]], qa, 3.2); armIn(g, hand, 1600, -95, SLEEVE, CUFF, 0.8); } };      // (the quill's nib at the arrow's tip: the line grows behind it)

// ==== s22 (45.07-47.03): dawn on the far bank: a column of open trucks rolls away over a pontoon bridge, GIs standing in the backs; one waves ====
const s22: Shot = { id: "s22", blur: 0.9, focus: 40, drift: [1.0, 1.15, 60, 40], actors: [],
  under: (g, t) => { const a = P("s22", [6998, 286, -12.4]), b = P("s22", [6998, 334, -12.4]), a2 = P("s22", [7004, 286, -12.4]), b2 = P("s22", [7004, 334, -12.4]); new Pen(g).poly([a, b, b2, a2], "#6a5640", 3);
    for (let k = 0; k <= 24; k++) { const y = 286 + k * 2, l = P("s22", [6998, y, -12.4]), r = P("s22", [7004, y, -12.4]); new Pen(g).stroke([l, r], Math.max(1, pxm("s22", [7001, y, -12.4]) * 0.05), "#3a2e22"); if (k % 4 === 0) { const fl = P("s22", [6997.6, y, -12.6]), fr = P("s22", [7004.4, y, -12.6]), s = pxm("s22", [7001, y, -12.6]); new Pen(g).ell(fl[0], fl[1], s * 0.5, s * 0.22, "#4a4a3a", 1.5); new Pen(g).ell(fr[0], fr[1], s * 0.5, s * 0.22, "#4a4a3a", 1.5); } }      // (the pontoon bridge: a deck of planks on floats)
    const trucks = Array.from({ length: 5 }, (_, i) => ({ i, y: lerp(282, 338, clamp((t + i * 0.45) / 2.6)) })).sort((m, n) => n.y - m.y);
    for (const { i, y } of trucks) { if (y >= 338) continue; const q = [7001, y, -12.0] as V3; truckRear(new Pen(g), P("s22", q), pxm("s22", q), 3, i === 2 ? 0 : -1, t); } } };      // (drawn far to near; seen from behind, driving away; the wave at shoulder height from the first frame)

// ==== s23 (47.03-49.66): the office: a hand stamps CLASSIFIED on the folder on the cabinet; the drawer's label flips 1945 -> 1996; a hand pulls the drawer open and light spills out ====
const s23: Shot = { id: "s23", blur: 2.0, focus: 2, drift: [1.0, 1.12, 0, 30], actors: [],
  over: (g, t) => { const p = new Pen(g), lbl = "UNTIL 1996", flip = 0, out = ease((t - 2.07) / 0.3), glow = ease((t - 2.17) / 0.3);      // (the label says so from the start: nothing changes by itself)
    folder(p, [540, 640], 520, [["CLASSIFIED", "#b8262c", t > 0.76 ? clamp((t - 0.76) / 0.04) : 0]]); drawer(p, [540, 1040], 640, out, flip > 0.5 ? "" : lbl, glow);
    if (t < 1.6) stamping(g, t, [540, 640 - 6 * 5.2 + 9 * 5.2], 72 * 5.2, 0.05, 160);      // (the stamping hand comes down from the top and leaves)
    if (t > 1.55) { const handle: P2 = [540, 1040 + out * 36 * 6.4 + 9 * 6.4], k = t < 2.02 ? 1 - ease((t - 1.55) / 0.45) : t > 2.4 ? ease((t - 2.4) / 0.45) : 0; armIn(g, alongArm(handle, -95, k), 1600, -95, SLEEVE, CUFF, 0.8); } } };      /* (from the right, level: clear of the caption band) */      // (the other hand comes to the drawer's handle and pulls it open)

const SHOTS: Shot[] = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14, s15, s16, s17, s18, s19, s20, s21, s22, s23, s24];
export const GHOSTARMY_S = 51.9;
export const GhostArmyFilm: React.FC<{ muted?: boolean }> = ({ muted }) => { const T = useT(), spec0 = SPECS.find((s) => T >= s.t0 && T < s.t1) ?? SPECS[SPECS.length - 1], shot = SHOTS.find((s) => s.id === spec0.id) ?? SHOTS[0];
  return <><ShotView shot={shot} spec={spec0} t={T - spec0.t0} words={WORDS} T={T} />{muted ? null : <Audio src={staticFile("craft/ghost-army.wav")} />}</>; };
void INK; void plane;
