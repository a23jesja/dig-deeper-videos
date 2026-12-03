// The Great Moon Hoax 1835 (Emu look): the film, 25 shots on the voice (voice/moon-hoax/timeline.json; mkshots.py puts each cut on a line's
// or a word's start). The script: granskning/manus-batch-3/05-moon-hoax.md, with the reviewer's decision beside it (line 13 as two short
// sentences; shot 24 merged into 25; the glide cut after the wing sheet: the row turning their heads and one spreading his wings).
// The story-world (the Moon as the Sun's articles told it) is always inside the printed page's torn edge and never zooms; the people of
// 1835 are on our own Blender plates (blender/deck/moonhoax_set.py). A figure behind a table is clipped by the plate's own table; what lies
// on the table is drawn over it, and the working arms are drawn again whole over that (the replay layer).
// Suspense: shot 17 (the door's handle turns behind Locke, the door opens slowly, two eyes in the dark). Comedy: shot 18 (a small hand
// only brings him the printed paper; he jerks and knocks his ink over the page) and shot 19 (the old reader's deadpan after a 0.9 s pause).
import React from "react";
import { Audio, staticFile, getInputProps } from "remotion";
import { Pen, LAST_HEAD, LAST_ARMS, LAST_ELBOWS, armPath, mix, type FrontOpts, type Outfit } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, type Shot, type Actor, type P2, type V3 } from "./engine";
import { WORDS, VOICE, END, talkOf, BATMAN, BATMAN2, BATMAN3, NEWSBOY, OLDMAN, WOMAN, LAUGHER, HERSCHEL, LOCKE, CROWD, NBH, OMH, WMH, LAH, HEH, LOH } from "./cast";
import { M0, BM, GOAT9, stand, pulse, batman, story, goatAt, rowActors, palms, beavers } from "./MoonSheet";
import { crystals, scopeView, sunPage, foldedPage, penny, starChart, chartOnQuad, sheetOnQuad, quill, inkBottle, inkPool, letter, lever, paleMoon, puff, placeTag } from "./props";
import { edgeHand } from "../eiffelEmu/props";

const LOG = (() => { try { return !!(getInputProps() as { armlog?: boolean }).armlog; } catch { return false; } })();
const NX = M0 + 300, CX = M0 + 600, SX = M0 + 800, OX = M0 + 900, PX = M0 + 1000;
const INK = "#1b1420", SKIN = "#f0c8a8";
type G = CanvasRenderingContext2D;
const T0 = (id: string) => SPECS.find((q) => q.id === id)!.t0;
const P = (id: string, q: V3): P2 => { const v = proj(id, q); return [v[0], v[1]]; };
const pxm = (id: string, q: V3) => proj(id, q)[1] - proj(id, [q[0], q[1], q[2] + 1])[1];
const standF = (o: Partial<FrontOpts> = {}): FrontOpts => stand({ reachFront: true, ...o });
const person = (o: Outfit, h: number, seed: number, z: number, at: [number, number], f: (t: number) => FrontOpts, x: Partial<Actor> = {}): Actor => ({ o, h, seed, sharp: true, at: () => at, f, lift: () => z, floor: () => z, ...x });
/** a picture point in a still figure's own design units (the engine's placing: feet at the floor point, 835 units to its height) */
const toDes = (id: string, at: [number, number], fl: number, h: number, q: P2): P2 => { const ft = P(id, [at[0], at[1], fl]), k = (ft[1] - P(id, [at[0], at[1], fl + h])[1]) / 835; return [(q[0] - ft[0]) / k + 300, (q[1] - ft[1]) / k + 985]; };
/** a world point (on a table, on the telescope) in a figure's design units: where its hand goes */
const reach = (id: string, at: [number, number], h: number, w: V3): P2 => toDes(id, at, 0, h, P(id, w));
const poly = (g: G, pts: P2[], fill: string | null, w = 0, stroke = INK) => { g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (w) { g.lineWidth = w; g.strokeStyle = stroke; g.lineJoin = "round"; g.stroke(); } };
/** every hand and held end against a front figure's mouth, in head radii (the reviewer's rule: at least 1.0, every frame) */
let CUR_ID = "";
const ends = (tag: string, t: number, pts: P2[]) => { if (!LOG) return; const hd = LAST_HEAD, m: P2 = [hd.x, hd.y + 0.45 * hd.b], r = Math.max(hd.a, hd.b), d = Math.min(...pts.map((q) => Math.hypot(q[0] - m[0], q[1] - m[1]))) / r;
  console.log("ARMLOG " + JSON.stringify({ id: CUR_ID, t: Math.round(t * 1000) / 1000, tag: "held-" + tag, handMouth: Math.round(d * 100) / 100 })); };
// ---- the replay layer: what a figure's hold wants drawn over the table's things (its arms again, the thing in its hand), kept per frame ----
type Rep = { m: [number, number, number, number, number, number]; draw: (p: Pen) => void };
let REP: Rep[] = [];
const start = (id: string, fn?: (g: G, t: number) => void) => (g: G, t: number) => { CUR_ID = id; REP = []; fn?.(g, t); };
const fromD = (toD: (q: P2) => P2): Rep["m"] => { const o = toD([0, 0]), a = toD([1, 0]), b = toD([0, 1]), M00 = a[0] - o[0], M01 = b[0] - o[0], M10 = a[1] - o[1], M11 = b[1] - o[1], det = M00 * M11 - M01 * M10;
  const i00 = M11 / det, i01 = -M01 / det, i10 = -M10 / det, i11 = M00 / det; return [i00, i10, i01, i11, -(i00 * o[0] + i01 * o[1]), -(i10 * o[0] + i11 * o[1])]; };
const replay = (g: G) => { for (const r of REP) { g.save(); g.transform(...r.m); r.draw(new Pen(g)); g.restore(); } REP = []; };
/** the arms just drawn, to draw again whole (which: [left, right]) */
const armsOver = (o: Outfit, which: [boolean, boolean] = [true, true]) => { const arms = LAST_ARMS.map((a) => a.map((q) => [q[0], q[1]] as P2)), el = LAST_ELBOWS.slice(), u = LAST_HEAD.a / 50, col = mix(o.jacket, "#1b1420", 0.5);
  return (pp: Pen) => arms.forEach((a, i) => { if (which[i]) { pp.stroke(armPath(a, el[i]), 9 * u, "#e9e6f2"); pp.stroke(armPath(a, el[i]), 5.2 * u, col); pp.dot(a[2][0], a[2][1], 15); } }); };
/** hands working on a table: the arms (and what a hand holds) again over the table's things */
const tableHold = (o: Outfit, held?: (p: Pen, hs: P2[], t: number) => void, which: [boolean, boolean] = [true, true], endsOf?: (hs: P2[]) => P2[]) => (_p: Pen, hands: P2[], t: number, toD: (q: P2) => P2) => { const m = fromD(toD), hs = hands.map((q) => [q[0], q[1]] as P2), arms = armsOver(o, which); ends("hands", t, hs); if (endsOf) ends("quill", t, endsOf(hs));
  REP.push({ m, draw: (pp) => { held?.(pp, hs, t); arms(pp); } }); };
/** a sheet held in both hands before the body: drawn between the hands, its top edge never nearer the mouth than 1.08 head radii, then the arms
 *  and hands again over it */
const sheetHold = (o: Outfit, draw: (g: G, w: number, t: number) => void, up = 60) => (p: Pen, hands: P2[], t: number) => { const [L, R] = hands, hd = LAST_HEAD, top = Math.max(Math.min(L[1], R[1]) - up, hd.y + 0.45 * hd.b + 1.08 * Math.max(hd.a, hd.b)), x0 = L[0] - 8, w = R[0] - L[0] + 16;
  p.g.save(); p.g.translate(x0, top); draw(p.g, w, t); p.g.restore(); armsOver(o)(p); ends("sheet", t, [[x0, top], [x0 + w / 2, top], [x0 + w, top], L, R]); };
/** the plate's own table in front of a figure standing behind it: the figure shows everywhere but in the table's top, its front edge and its legs */
type Tab = { x0: number; x1: number; y0: number; y1: number; h: number; legs: [number, number][] };
const NAN: P2 = [NaN, NaN];
const behindTable = (id: string, T: Tab) => (): P2[] => { const out: P2[] = [[-60, -60], [1140, -60], [1140, 1980], [-60, 1980], NAN, P(id, [T.x0, T.y1, T.h]), P(id, [T.x1, T.y1, T.h]), P(id, [T.x1, T.y0, T.h]), P(id, [T.x1, T.y0, T.h - 0.05]), P(id, [T.x0, T.y0, T.h - 0.05]), P(id, [T.x0, T.y0, T.h])];
  for (const [lx, ly] of T.legs) out.push(NAN, P(id, [lx - 0.05, ly - 0.04, T.h - 0.06]), P(id, [lx + 0.05, ly - 0.04, T.h - 0.06]), P(id, [lx + 0.05, ly - 0.04, 0]), P(id, [lx - 0.05, ly - 0.04, 0])); return out; };
/** a quill in the right hand over a table: its nib by the hand, its feather up and out at angle a; drawn in the replay, its two ends measured against the mouth */
const quillHold = (o: Outfit, a: number) => { const nib = (hs: P2[]): P2 => [hs[1][0] - 28 * Math.cos(a), hs[1][1] - 28 * Math.sin(a)];      // (the hand grips the shaft 28 units above the nib, whatever the quill's angle: the shaft runs through the hand)
  return tableHold(o, (pp, hs) => quill(pp.g, nib(hs), a, 150), [true, true], (hs) => [nib(hs), [nib(hs)[0] + 150 * Math.cos(a), nib(hs)[1] + 150 * Math.sin(a)]]); };
const quad = (id: string, x0: number, x1: number, y0: number, y1: number, z: number): [P2, P2, P2, P2] => [P(id, [x0, y1, z]), P(id, [x1, y1, z]), P(id, [x1, y0, z]), P(id, [x0, y0, z])];

// ==== s1 (0-1.40): frame 1. The bat-man on his moon rock looks from the goat to us, spreads one wing out sideways and blinks; the goat tosses its head ====
const GOAT: V3 = [M0 - 1.25, 3.8, 0];
const s1: Shot = story({ id: "s1", under: start("s1", (g, t) => goatAt(g, "s1", GOAT, t, 0.45)),
  actors: [batman(BATMAN, 81, 0.42, BM, (t) => stand({ facing: 0, look: -0.9 * (1 - ease((t - 0.12) / 0.16)), expr: "smile", blink: t > 0.86 && t < 1.0 ? 1 : undefined, headTilt: -5 * (1 - ease((t - 0.12) / 0.2)) }), (t) => [0, lerp(0.6, 1, ease(t / 0.3)) * (1 - 0.05 * (1 - Math.cos((t - 0.45) * 6)) * ease((t - 0.45) / 0.15))], "s1")] });
// ==== s25 (45.35-46.6): the same bat-man blinks at us, folds his wing down, opens it again and looks back to the goat: frame 1 again ====
const s25: Shot = story({ id: "s25", under: start("s25", (g, t) => goatAt(g, "s25", GOAT, t, 0.42)),
  actors: [batman(BATMAN, 81, 0.42, BM, (t) => stand({ facing: 0, look: -0.9 * ease((t - 0.8) / 0.2), expr: "smile", blink: t > 0.32 && t < 0.46 ? 1 : undefined, headTilt: -5 * ease((t - 0.8) / 0.25) }), (t) => [0, lerp(1, 0.08, ease((t - 0.08) / 0.4)) + 0.52 * ease((t - 0.8) / 0.4)], "s25")] });

// ==== the newsboy before the newspaper's office (the close street plate) ====
const KID: [number, number] = [NX + 3.2, 0.3];
const kidUp = (bob: number): Partial<FrontOpts> => ({ reachL: [212, 712 - bob], reachR: [388, 712 - bob] });
// ==== s2 (1.40-3.17): he holds the Sun up at chest height and shouts. NEW YORK, AUGUST 1835 ====
const s2: Shot = { id: "s2", drift: [1.0, 1.05, 0, 0], capForce: 1640, under: start("s2"), over: (g) => placeTag(g, "NEW YORK, AUGUST 1835", 250),
  actors: [person(NEWSBOY, NBH, 21, 0, KID, (t) => { const b = 20 * (pulse(t, 0.1, 0.4) + pulse(t, 0.65, 0.4) + pulse(t, 1.2, 0.4)), sw = 7 * Math.sin(t * 7); return standF({ expr: b > 6 ? "laugh" : "grin", headTilt: -0.3 * b + 0.4 * sw, reachL: [212 + sw, 712 - b], reachR: [388 + sw, 712 - b] }); },
    { talk: (t) => 0.45 + 0.55 * Math.abs(Math.sin(t * 9)), rot: (t) => 1.2 * Math.sin(t * 7), hold: sheetHold(NEWSBOY, (g, w) => sunPage(g, w)) })] };
// ==== s3 (3.17-4.51): wide. The people on the street turn to him one after another; the two men in front look at each other, one shrugs ====
const CR: [number, number, number, number, number][] = [[NX + 2.37, -1.0, 4, 0.12, 1.62], [NX + 2.0, 0.4, 0, 0.22, 1.74], [NX + 0.23, -0.6, 1, 0.42, 1.6]];      // (x, y, which of the crowd, when the head turns, height)
const s3: Shot = { id: "s3", drift: [1.0, 1.04, 0, 0], capForce: 1720, under: start("s3"),
  actors: [
    person(NEWSBOY, NBH, 21, 0, KID, (t) => { const b = 16 * pulse(t, 0.2, 0.5); return standF({ expr: "shout", ...kidUp(b) }); }, { talk: (t) => 0.45 + 0.55 * Math.abs(Math.sin(t * 9)), hold: sheetHold(NEWSBOY, (g, w) => sunPage(g, w)) }),
    ...CR.map(([x, y, k, at, h], i) => person(CROWD[k], h, 40 + i, 0, [x, y], (t) => stand({ facing: t < at ? 0 : 1, look: t < at ? 0 : 0.9, expr: t > at + 0.12 ? (["shock", "grin", "startled"] as const)[i % 3] : "neutral", headTilt: -5 * ease((t - at) / 0.2) }), { rot: (t) => 3 * ease((t - at) / 0.25) })),
    person(CROWD[3], 1.72, 46, 0, [NX + 0.1, -4.4], (t) => stand({ facing: t < 0.5 ? 0 : 1, look: t < 0.5 ? 0 : 0.9, expr: t > 0.92 ? "doubt" : "neutral", headTilt: 4 * ease((t - 0.92) / 0.2), ...palms(ease((t - 0.98) / 0.2), true) })),
    person(CROWD[5], 1.76, 47, 0, [NX + 1.02, -4.4], (t) => stand({ facing: t < 0.34 ? 0 : t < 0.86 ? 1 : -1, look: t < 0.34 ? 0 : t < 0.86 ? 0.9 : -0.9, expr: t < 0.4 ? "neutral" : t < 0.86 ? "startled" : "grin", headTilt: -4 * ease((t - 0.92) / 0.2) + 3 * pulse(t, 1.05, 0.25) }), { rot: (t) => 2.5 * ease((t - 0.34) / 0.25) * (1 - 2 * ease((t - 0.86) / 0.2)) })] };
// ==== s4 (4.51-6.13): insert. The Sun's front page held open in two hands: small print round an engraving of the Moon ====
const s4: Shot = { id: "s4", drift: [1.0, 1.26, 0, 110], actors: [], capForce: 190, blur: 9, bright: 0.8,
  over: start("s4", (g, t) => { const up = (1 - ease(t / 0.28)) * 170 + 6 * pulse(t, 0.95, 0.3), w = 760, x0 = 160, y0 = 400 + up; g.save(); g.translate(540, y0 + 517); g.rotate(-0.025 + 0.012 * Math.sin(t * 2.2)); g.translate(-380, -517); sunPage(g, w, 1); g.restore();
    const p = new Pen(g); edgeHand(p, [x0 + 34, y0 + 900], -1, OLDMAN.jacket, OLDMAN.skin ?? SKIN, "bottom"); edgeHand(p, [x0 + w - 34, y0 + 900], 1, OLDMAN.jacket, OLDMAN.skin ?? SKIN, "bottom"); }) };
// ==== s5 (6.13-7.91): the old reader and the young woman read it together; their brows climb; she taps the engraving ====
const OM5: [number, number] = [NX - 2.81, 1.5], WM5: [number, number] = [NX - 2.19, 1.5];
/** a point of the old reader's design space (on his page) in the picture, and from there in hers: where her finger goes */
const onPage = (q: P2): P2 => { const ft = P("s5", [OM5[0], OM5[1], 0]), k = (ft[1] - P("s5", [OM5[0], OM5[1], OMH])[1]) / 835; return toDes("s5", WM5, 0, WMH, [ft[0] + (q[0] - 300) * k, ft[1] + (q[1] - 985) * k]); };
const s5: Shot = { id: "s5", drift: [1.1, 1.15, 0, 0, 0, -30], capForce: 1740, under: start("s5"),
  actors: [
    person(OLDMAN, OMH, 22, 0, OM5, (t) => standF({ expr: t < 0.6 ? "neutral" : t < 1.1 ? "doubt" : "shock", headTilt: 4 - 7 * ease((t - 1.1) / 0.15), reachL: [200, 680], reachR: [400, 680] }), { hold: sheetHold(OLDMAN, (g, w) => sunPage(g, w), 172) }),
    person(WOMAN, WMH, 23, 0, WM5, (t) => { const k = pulse(t, 0.5, 0.22) + pulse(t, 0.85, 0.22); return stand({ facing: -1, look: -0.9, expr: t < 0.95 ? "smile" : "startled", headTilt: -3 - 3 * ease((t - 0.95) / 0.15), reachL: onPage([396 - 16 * k, 566 + 8 * k]), reachFront: true }); }, { hold: (_p, h, t) => ends("hands", t, h) })] };
// ==== s6 (7.91-10.02): the Cape at night. Herschel beside the great telescope, one hand on its tube; he turns his head to us ====
const H6: [number, number] = [CX + 1.3, 1.25], TUBE: V3 = [CX + 1.724, 1.736, 1.212];      // (the upper left of the end cap's rim; he stands clear of the frame's leg)
const s6: Shot = { id: "s6", drift: [1.06, 1.16, 0, 0, 0, -40], capForce: 600, under: start("s6"),
  actors: [person(HERSCHEL, HEH, 31, 0, H6, (t) => stand({ facing: t < 0.55 ? 1 : 0, look: t < 0.55 ? 0.9 : 0.35 * pulse(t, 1.25, 0.6), expr: t < 0.7 ? "neutral" : t < 1.25 ? "smile" : "grin", blink: t > 0.22 && t < 0.34 ? 1 : undefined, headTilt: t < 0.55 ? -8 + 3 * Math.sin(t * 9) : 7 * pulse(t, 1.25, 0.6), reachR: reach("s6", H6, HEH, [TUBE[0], TUBE[1], TUBE[2] + 0.035 * (pulse(t, 0.1, 0.22) + pulse(t, 1.3, 0.22))]) }), { rot: (t) => 2 * (1 - ease((t - 0.5) / 0.25)) + 1.5 * pulse(t, 1.25, 0.6), hold: (_p, h, t) => ends("hands", t, h) })] };
// ==== s7 (10.02-11.83): the story-world in the telescope's round view: two bat-men on a rock point at each other and argue, wings twitching ====
const turnA = (t: number) => Math.floor(t / 0.45) % 2 === 0, jab = (t: number) => pulse(t % 0.45, 0.05, 0.3);
const s7: Shot = story({ id: "s7", under: start("s7"), over: (g) => scopeView(g, [540, 985], 455),
  actors: [
    batman(BATMAN2, 86, 0.42, [M0 - 0.62, 0.1], (t) => stand({ facing: 1, look: 0.9, expr: turnA(t) ? "shout" : "stern", headTilt: turnA(t) ? 4 * jab(t) : -3, reachR: [360 + lerp(150, 216, turnA(t) ? jab(t) : 0), 480] }), (t) => { const u = 0.28 + (turnA(t) ? 0.2 * jab(t) : 0); return [u, u]; }, "s7a", { talk: (t) => (turnA(t) ? 0.4 + 0.6 * Math.abs(Math.sin(t * 14)) : 0) }),
    batman(BATMAN3, 87, 0.42, [M0 + 0.62, 0.1], (t) => stand({ facing: -1, look: -0.9, expr: !turnA(t) ? "shout" : "stern", headTilt: !turnA(t) ? -4 * jab(t) : 3, reachL: [240 - lerp(150, 216, !turnA(t) ? jab(t) : 0), 480] }), (t) => { const u = 0.28 + (!turnA(t) ? 0.2 * jab(t) : 0); return [u, u]; }, "s7b", { talk: (t) => (!turnA(t) ? 0.4 + 0.6 * Math.abs(Math.sin(t * 14)) : 0) })] }, null);
// ==== s8 (11.83-13.30): purple crystals burst up out of the ground; the bat-man before them jerks his head back, eyes wide, wings half out ====
const s8: Shot = story({ id: "s8", under: start("s8", (g, t) => { const a: V3 = [M0 + 0.8, 2.6, 0], b: V3 = [M0 + 2.4, 8.5, 0]; crystals(g, P("s8", b), pxm("s8", b), (t - 0.5) / 0.45, 3.4, 7); crystals(g, P("s8", a), pxm("s8", a), (t - 0.08) / 0.4, 3.0, 1); }),
  actors: [batman(BATMAN, 81, 0.42, [M0 - 0.5, 0.0], (t) => stand({ facing: 1, look: 0.9, expr: t > 0.2 ? "shock" : "smile", headTilt: -10 * ease((t - 0.18) / 0.12) }), (t) => { const u = 0.5 * ease((t - 0.2) / 0.15); return [u, u]; }, "s8", { rot: (t) => -4 * ease((t - 0.18) / 0.12) + 1.5 * ease((t - 0.7) / 0.5) })] });
// ==== s9 (13.30-14.53): the blue one-horned goat tosses its head and snorts ====
const s9: Shot = story({ id: "s9", actors: [], under: start("s9", (g, t) => goatAt(g, "s9", GOAT9, t, 0.22, true)) });
// ==== s10 (14.53-16.49): two beavers standing upright look at each other and shrug ====
const s10: Shot = story({ id: "s10", under: start("s10"), actors: beavers(0.95) });
// ==== s11 (16.49-18.82): a row of bat-men on a ridge; one spreads both wings; the others' heads turn to him one after another ====
const s11: Shot = story({ id: "s11", under: start("s11"), actors: rowActors(0.3) }, [262, 318, 96]);      // (the Earth to the left, clear of every head)
// ==== s12 (18.82-21.01): the newsboy bellows: "...Men on the Moon! Read all about it!"; hands with pennies come in at the frame's edges ====
const PENNIES: [number, "left" | "right", number, number][] = [[0.45, "left", 1250, 0], [0.85, "right", 1350, 3], [1.3, "left", 1500, 1]];
const s12: Shot = { id: "s12", drift: [1.0, 1.07, 0, 0], capForce: 1640, under: start("s12"),
  actors: [person(NEWSBOY, NBH, 21, 0, KID, (t) => { const T = T0("s12") + t, k = talkOf(["w9"], T), ks = [-0.08, -0.04, 0, 0.04, 0.08].reduce((a, d) => a + (talkOf(["w9"], T + d) > 0 ? 1 : 0), 0) / 5, b = 12 * ks + 10 * pulse(t, 1.0, 0.4); return standF({ expr: k > 0 ? "laugh" : "grin", headTilt: -3 * k, ...kidUp(b) }); }, { talk: (t) => talkOf(["w9"], T0("s12") + t), hold: sheetHold(NEWSBOY, (g, w) => sunPage(g, w)) })],
  over: (g, t) => { const p = new Pen(g); for (const [at, from, y, k] of PENNIES) { const u = ease((t - at) / 0.3), left = from === "left", x = left ? lerp(-150, 140, u) : lerp(1230, 940, u), yy = y + 7 * Math.sin((t - at) * 9) * u; if (u <= 0) continue;
    penny(g, [x + (left ? 18 : -18), yy - 74], 24, 0.6 * pulse(t, at + 0.35, 0.35)); edgeHand(p, [x, yy], left ? -1 : 1, CROWD[k].jacket, CROWD[k].skin ?? SKIN, from); } } };
// ==== s13 (21.01-22.48): he holds a penny up to the light at shoulder height, out to one side, and grins; the paper under his other arm ====
const s13: Shot = { id: "s13", drift: [1.08, 1.12, 0, 0, 0, 60], capForce: 1660, under: start("s13"),
  actors: [person(NEWSBOY, NBH, 21, 0, KID, (t) => { const us = t > 0.85; return stand({ facing: us ? 0 : 1, look: us ? 0 : 0.9, expr: t > 0.45 ? (us && t > 1.05 && t < 1.2 ? "smile" : "grin") : "smile", blink: t > 1.05 && t < 1.17 ? 1 : undefined, headTilt: 5 * ease((t - 0.15) / 0.3) - 9 * ease((t - 0.85) / 0.15), reachR: [448 + 5 * Math.sin(t * 9), lerp(652, 622, ease(t / 0.4)) - 12 * (pulse(t, 0.9, 0.24) + pulse(t, 1.18, 0.24))] }); },
    { rot: (t) => 1.6 * Math.sin(t * 6) * ease((t - 0.3) / 0.3), hold: (p, h, t) => { const c: P2 = [h[1][0] + 2, h[1][1] - 30]; penny(p.g, c, 17, pulse(t, 0.55, 0.5) + pulse(t, 1.0, 0.3)); p.dot(h[1][0], h[1][1], 13); p.g.save(); p.g.translate(h[0][0] - 50, h[0][1] - 84); foldedPage(p.g, 62); p.g.restore(); armsOver(NEWSBOY, [true, false])(p);
      ends("penny", t, [...h, [c[0], c[1] - 17], [c[0] - 17, c[1]], [h[0][0] - 50, h[0][1] - 84], [h[0][0] + 12, h[0][1] - 84]]); } })] };
// ==== s14 (22.48-23.85): insert. The story-world's page creases, its bat-man's eyes go wide, and it drops out of the frame ====
const drop = (t: number) => 1.0744 * Math.max(0, t - 0.95);      // (v9: the page tips 0.23 s later, after the caption "true" has gone, and is still falling at the cut: no empty frame before shot 15)
const crumple = (g: G, k: number) => { if (k <= 0) return; const a = 250 * k, c = "#d9cfb2"; poly(g, [[0, 0], [a * 1.3, 0], [0, a]], c, 5); poly(g, [[1080, 0], [1080 - a, 0], [1080, a * 1.4]], c, 5); poly(g, [[0, 1920], [a * 1.1, 1920], [0, 1920 - a * 1.5]], c, 5); poly(g, [[1080, 1920], [1080 - a * 1.4, 1920], [1080, 1920 - a]], c, 5);
  g.save(); g.strokeStyle = `rgba(40,28,18,${0.42 * k})`; g.lineWidth = 6; g.lineCap = "round"; for (const [x0, y0, x1, y1] of [[0, 520, 1080, 760], [260, 0, 520, 1920], [1080, 1180, 0, 1460], [820, 0, 700, 1920], [0, 1000, 1080, 300]]) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(lerp(x0, x1, k), lerp(y0, y1, k)); g.stroke(); } g.restore(); };
const s14: Shot = story({ id: "s14", bg: "radial-gradient(circle at 50% 42%, #4a3626 0%, #1c140e 78%)", under: start("s14", (g, t) => goatAt(g, "s14", GOAT, t, 9)),
  spin: (t) => -6 * ease((t - 0.2) / 0.4) - 60 * drop(t) ** 1.6, zoom: (t) => 1 - 0.2 * ease((t - 0.2) / 0.4), shake: (t) => [-140 * drop(t) ** 1.5, 5200 * drop(t) ** 2],
  actors: [batman(BATMAN, 81, 0.42, BM, (t) => stand({ facing: 0, look: 0, expr: t > 0.16 ? "shock" : "smile", headTilt: -6 * ease((t - 0.16) / 0.1) }), () => [0, 1], "s14")],
  over: (g, t) => crumple(g, ease((t - 0.2) / 0.4)) });

// ==== the Cape by day: the work table under the telescope ====
const TB: Tab = { x0: CX - 1.9, x1: CX - 0.5, y0: 0.85, y1: 1.55, h: 0.8, legs: [[CX - 1.82, 0.92], [CX - 0.58, 0.92], [CX - 1.82, 1.48], [CX - 0.58, 1.48]] };
const HC: [number, number] = [CX - 1.2, 1.8];
const tableThings = (g: G, id: string, chart: boolean, quillDown: boolean, marks = 0) => { if (chart) { chartOnQuad(g, quad(id, CX - 1.54, CX - 0.9, 1.0, 1.42, 0.8)); for (let k = 0; k < marks; k++) { const c = P(id, [CX - 1.16 + 0.09 * k - 0.03, 1.22, 0.8]), r = 0.012 * pxm(id, [CX - 1.16, 1.22, 0.8]); g.fillStyle = "#231d2c"; g.beginPath(); g.arc(c[0], c[1], r, 0, 7); g.fill(); } } const b: V3 = [CX - 0.72, 1.36, 0.8]; inkBottle(g, P(id, b), 0.1 * pxm(id, b));
  if (quillDown) { const a = P(id, [CX - 1.02, 1.06, 0.8]), c = P(id, [CX - 0.68, 1.14, 0.8]); quill(g, a, Math.atan2(c[1] - a[1], c[0] - a[0]), Math.hypot(c[0] - a[0], c[1] - a[1])); } };
// ==== s15 (23.85-27.02): Herschel at the table marks a star chart with a quill, looks up at the sky and nods ====
const s15: Shot = { id: "s15", drift: [1.0, 1.05, 0, 0], capForce: 1700, under: start("s15"), over: (g, t) => { tableThings(g, "s15", true, false, Math.min(3, Math.floor((t + 0.3) / 0.48))); replay(g); },
  actors: [person(HERSCHEL, HEH, 31, 0, HC, (t) => { const up = ease((t - 1.45) / 0.25) * (1 - ease((t - 2.85) / 0.25)), u3 = Math.min(t, 1.4) / 0.48, mv = ease((u3 - Math.floor(u3) - 0.72) / 0.28), go = Math.floor(u3) < 2 ? mv : 0, wx = CX - 1.16 + 0.09 * (Math.floor(u3) + go) + 0.012 * Math.sin(t * 22) * (1 - up) * (1 - Math.sin(Math.PI * go)) - 0.12 * ease((t - 2.8) / 0.22), hop = 0.035 * Math.sin(Math.PI * go);      /* (go: the hand travels to the next mark at the end of the first two marks only; after the third it stays) */
      return standF({ facing: 0, look: 0.5 * up, expr: up > 0.5 ? "smile" : "neutral", headTilt: 3 - 10 * up + 9 * (pulse(t, 2.1, 0.3) + pulse(t, 2.45, 0.3)), reachL: reach("s15", HC, HEH, [CX - 1.46, 1.24, 0.82]), reachR: reach("s15", HC, HEH, [wx, 1.2, 0.86 + 0.07 * up + hop]) }); },
    { clip: behindTable("s15", TB), hold: quillHold(HERSCHEL, -1.95) })] };
// ==== s16 (27.02-28.55): he holds the chart up before his chest (only stars on it) and taps it, his brows puzzled; then looks at us ====
const s16: Shot = { id: "s16", drift: [1.0, 1.06, 0, 0], capForce: 1700, under: start("s16"), over: (g) => tableThings(g, "s16", false, true),
  actors: [person(HERSCHEL, HEH, 31, 0, HC, (t) => { const k = pulse(t, 0.25, 0.2) + pulse(t, 0.55, 0.2) + pulse(t, 0.85, 0.2); return standF({ facing: 0, look: t > 1.05 ? 0 : -0.25, expr: t > 1.05 ? "neutral" : "startled", headTilt: t > 1.05 ? 6 : 3 - 3 * k, reachL: [200, 566], reachR: [372 - 26 * k, 572 - 8 * k] }); },
    { clip: behindTable("s16", TB), hold: (p, h, t) => { const g = p.g, k = pulse(t, 0.25, 0.2) + pulse(t, 0.55, 0.2) + pulse(t, 0.85, 0.2); g.save(); g.translate(192, 488); starChart(g, 216, 132); g.restore(); armsOver(HERSCHEL)(p);
      if (k > 0.6) { g.save(); g.strokeStyle = INK; g.lineCap = "round"; g.lineWidth = 4; for (const a of [-2.5, -1.9, -1.3]) { g.beginPath(); g.moveTo(h[1][0] + Math.cos(a) * 22, h[1][1] + Math.sin(a) * 22); g.lineTo(h[1][0] + Math.cos(a) * 36, h[1][1] + Math.sin(a) * 36); g.stroke(); } g.restore(); }
      ends("chart", t, [[192, 488], [300, 488], [408, 488], ...h]); } })] };
// ==== the Sun's office at night: Locke at his desk, the door behind him ====
const DK: Tab = { x0: OX - 1.0, x1: OX + 0.2, y0: 0.98, y1: 1.62, h: 0.8, legs: [[OX - 0.92, 1.05], [OX + 0.12, 1.05], [OX - 0.92, 1.55], [OX + 0.12, 1.55]] };
const LK: [number, number] = [OX - 0.4, 1.86];
/** the office door, drawn over the plate's closed one: hinged at its right, it opens into the room by phi, so the dark gap grows at its left, on
 *  Locke's side; its handle is pressed down by turn; eyes: two eyes low in the dark of the gap */
const door = (g: G, id: string, phi: number, turn: number, eyes: number, rattle = false) => { const hx = OX + 2.0, y0 = 3.05, c = Math.cos(phi), s = Math.sin(phi), at = (u: number, z: number): P2 => P(id, [hx - u * c, y0 - u * s, z]);
  poly(g, [P(id, [OX + 1.0, y0, 0]), P(id, [hx, y0, 0]), P(id, [hx, y0, 2.2]), P(id, [OX + 1.0, y0, 2.2])], "#0b0a12");      // (the doorway: dark beyond)
  if (eyes > 0) { const q: V3 = [OX + 1.2, y0 + 0.5, 0.98], e = P(id, q), r = 0.052 * pxm(id, q); for (const dx of [-1.3, 1.3]) { g.save(); g.globalAlpha = eyes; g.fillStyle = "#f4f0e6"; g.beginPath(); g.ellipse(e[0] + dx * r, e[1], r, r * 1.15, 0, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(e[0] + dx * r - 0.3 * r, e[1], r * 0.45, 0, 7); g.fill(); g.restore(); } }
  poly(g, [at(0, 0), at(1, 0), at(1, 2.2), at(0, 2.2)], "#5a3a26", 4); for (const [z0, z1] of [[0.2, 0.95], [1.2, 2.0]]) poly(g, [at(0.15, z0), at(0.85, z0), at(0.85, z1), at(0.15, z1)], "#6a4630", 3);
  const h = at(0.88, 1.02), L = 0.13 * pxm(id, [hx - 0.88, y0, 1.02]); lever(g, h, L, turn);
  if (rattle) { g.save(); g.strokeStyle = "#f4ecd0"; g.lineCap = "round"; g.lineWidth = 4; for (const a of [2.6, 3.3, 4.0]) { g.beginPath(); g.moveTo(h[0] + Math.cos(a) * L * 0.9, h[1] + Math.sin(a) * L * 0.9); g.lineTo(h[0] + Math.cos(a) * L * 1.5, h[1] + Math.sin(a) * L * 1.5); g.stroke(); } g.restore(); } };      // (small marks round the handle while it moves)
const deskThings = (g: G, id: string, written: number, tipped: number, pool: number) => { sheetOnQuad(g, quad(id, OX - 0.42, OX - 0.1, 1.1, 1.5, 0.8), 6, written); const b: V3 = [OX - 0.47, 1.34, 0.8], c = P(id, b), s = 0.1 * pxm(id, b);
  if (pool > 0) { const q = P(id, [OX - 0.38, 1.32, 0.8]); inkPool(g, q, 0.13 * pxm(id, b), 0.035 * pxm(id, b), pool, 1); } inkBottle(g, c, s, tipped, 1); };
/** the room at night: dark away from the lamp on the desk (drawn over the figures too, so Locke is lit where the lamp reaches) */
const lampNight = (g: G, id: string, k = 0.6) => { const c = P(id, [OX - 0.86, 1.42, 1.05]); const gr = g.createRadialGradient(c[0], c[1], 120, c[0], c[1], 1150); gr.addColorStop(0, "rgba(8,10,34,0)"); gr.addColorStop(0.55, `rgba(8,10,34,${0.6 * k})`); gr.addColorStop(1, `rgba(8,10,34,${k})`); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); };
// ==== s17 (28.55-31.49): SUSPENSE. Locke writes, grinning; behind him the door's handle goes down; he freezes, the quill in the air; the door opens slowly into the room; two eyes low in the dark. MOST LIKELY: R. A. LOCKE ====
const s17: Shot = { id: "s17", drift: [1.0, 1.08, 30, 0], capForce: 1660,      /* (the push-in drifts 30 px right, so his left hand stays 30 px inside the frame; the picture still covers the frame: 540 x 0.08 = 43 px to spare) */
  under: start("s17", (g, t) => door(g, "s17", (42 * Math.PI / 180) * ease((t - 1.45) / 1.2), ease((t - 0.85) / 0.45) * (1 - 0.6 * ease((t - 1.5) / 0.3)), ease((t - 2.3) / 0.2), t > 0.88 && t < 1.32)),
  over: (g, t) => { deskThings(g, "s17", 0.35 + 0.3 * Math.min(1, t / 1.0), 0, 0); replay(g); lampNight(g, "s17", 0.45 + 0.2 * ease((t - 0.9) / 0.6)); placeTag(g, "MOST LIKELY: R. A. LOCKE", 250); },
  actors: [person(LOCKE, LOH, 33, 0, LK, (t) => { const fz = ease((t - 1.0) / 0.12), wx = OX - 0.3 + 0.07 * Math.sin(Math.min(t, 0.98) * 15) * (1 - fz);
      return standF({ facing: t < 1.3 ? 0 : 1, look: 0.9 * fz, expr: t < 1.0 ? "grin" : t < 1.45 ? "startled" : "nervous", headTilt: 2 * Math.sin(Math.min(t, 0.98) * 15) * (1 - fz) - 4 * fz, reachL: reach("s17", LK, LOH, [OX - 0.6, 1.3, 0.83 + 0.03 * fz]), reachR: reach("s17", LK, LOH, [wx, 1.24, 0.86 + 0.09 * fz]) }); },
    { clip: behindTable("s17", DK), rot: (t) => -1 * ease((t - 1.6) / 0.5), hold: quillHold(LOCKE, -0.78) })] };
// ==== s18 (31.49-33.29): COMEDY. It was only the newsboy, at the desk's end with the printed paper held up; Locke jerks and knocks his ink over the page; both look at it; he looks at the boy ====
const KD: [number, number] = [OX + 0.34, 1.25];
const s18: Shot = { id: "s18", drift: [1.0, 1.04, 0, 0], capForce: 1740, under: start("s18"),
  over: (g, t) => { deskThings(g, "s18", 0.66, (t - 0.32) / 0.14, (t - 0.42) / 0.6); replay(g); lampNight(g, "s18", 0.3); const hd = P("s18", [LK[0], LK[1], LOH]); placeTag(g, "R. A. LOCKE", hd[1] - 92, 46, hd[0] + 20); },
  actors: [person(LOCKE, LOH, 33, 0, LK, (t) => { const j = ease((t - 0.24) / 0.08), down = ease((t - 0.8) / 0.15) * (1 - ease((t - 1.3) / 0.12));
      return standF({ facing: t < 0.8 || t > 1.3 ? 1 : 0, look: t < 0.8 || t > 1.3 ? 0.9 : 0, expr: t < 0.24 ? "nervous" : t < 0.8 ? "shock" : t < 1.3 ? "pained" : "stern", headTilt: -5 * j * (1 - ease((t - 0.8) / 0.15)) + 6 * down, blink: t > 1.52 && t < 1.64 ? 1 : undefined,
        reachL: reach("s18", LK, LOH, [lerp(OX - 0.6, OX - 0.485, j), 1.32, 0.83 + 0.04 * j]), reachR: reach("s18", LK, LOH, [OX - 0.2, 1.26, 0.9 + 0.08 * j]) }); },
    { clip: behindTable("s18", DK), rot: (t) => -3.5 * ease((t - 0.24) / 0.08) * (1 - 0.7 * ease((t - 0.85) / 0.3)), hold: quillHold(LOCKE, -0.78) }),
    person(NEWSBOY, NBH, 21, 0, KD, (t) => { const b = 22 * pulse(t, 0.02, 0.36) - 26 * ease((t - 0.95) / 0.3), oops = t > 0.9; return standF({ facing: oops ? -1 : 0, look: oops ? -0.9 : -0.3, expr: t < 0.5 ? "laugh" : oops ? "startled" : "grin", headTilt: oops ? -4 : 0, ...kidUp(b) }); }, { hold: sheetHold(NEWSBOY, (g, w) => sunPage(g, w, 6)) })] };
// ==== s19 (33.29-35.35): COMEDY. The old reader lowers the paper slowly, deadpan: "...So. No bat-men, then?" ====
const s19: Shot = { id: "s19", drift: [1.14, 1.2, 0, 0, 0, 150], capForce: 1700, under: start("s19"),
  actors: [person(OLDMAN, OMH, 22, 0, KID, (t) => { const low = ease(t / 1.0); return standF({ facing: 0, look: 0, expr: t > 1.5 ? "doubt" : "neutral", blink: t > 1.15 && t < 1.3 ? 1 : undefined, headTilt: 4 * ease((t - 1.4) / 0.2), reachL: [lerp(198, 208, low), lerp(600, 684, low)], reachR: [lerp(402, 392, low), lerp(600, 684, low)] }); },
    { talk: (t) => talkOf(["d14"], T0("s19") + t), hold: sheetHold(OLDMAN, (g, w, t) => { g.save(); g.scale(1, lerp(1, 0.62, ease(t / 1.0))); sunPage(g, w); g.restore(); }, 105) })] };
// ==== s20 (35.35-38.13): along the street. One reader laughs and waves the paper away; the young woman stares up at the pale Moon and points ====
const LA: [number, number] = [NX - 0.878, 0.014], WM: [number, number] = [NX - 0.626, -0.617];      // (3.5 m down the camera's line, she on the left, he on the right, 0.68 m apart across it)
const s20: Shot = { id: "s20", drift: [1.0, 1.05, 0, 0], capForce: 820, under: start("s20"), back: (g) => paleMoon(g, [905, 175], 84),
  actors: [
    person(LAUGHER, LAH, 24, 0, LA, (t) => { const up = t > 1.95, k = up ? 0.2 : 1, her = t > 2.42; return standF({ facing: 1, look: her ? 0.3 : up ? 0.9 : 0.5, expr: her ? "grin" : up ? "doubt" : Math.floor(t / 0.45) % 2 ? "grin" : "laugh", headTilt: her ? 4 : up ? -8 : 4 * Math.sin(t * 13), reachR: [364, 604 + 26 * ease((t - 2.3) / 0.3)], reachL: [152 - 16 * Math.sin(t * 8) * k, 408 - 18 * Math.cos(t * 8) * k] }); }, { rot: (t) => (t > 1.95 ? 0 : 1.2 * Math.sin(t * 13)), talk: (t) => (t > 1.95 ? 0 : 0.5 + 0.5 * Math.abs(Math.sin(t * 12))),
      hold: (p, h, t) => { p.g.save(); p.g.translate(h[1][0] - 50, h[1][1] - 58); foldedPage(p.g, 84); p.g.restore(); armsOver(LAUGHER, [false, true])(p); ends("paper", t, [...h, [h[1][0] - 50, h[1][1] - 58], [h[1][0] + 34, h[1][1] - 58]]); } }),
    person(WOMAN, WMH, 23, 0, WM, (t) => { const side = t > 1.3 && t < 1.85, him = t > 2.2, r = ease(t / 0.5); return stand({ facing: him ? -1 : 1, look: him ? -0.9 : side ? -0.3 : 0.9, expr: t < 0.7 ? "doubt" : side ? "stern" : him ? "doubt" : "shock", blink: (t > 1.02 && t < 1.14) || (t > 2.5 && t < 2.62) ? 1 : undefined, headTilt: side ? 0 : him ? 3 : -9, reachR: [lerp(500, 512, r) + 6 * pulse(t, 2.2, 0.4), lerp(380, 322, r) - 10 * pulse(t, 2.2, 0.4)] }); }, { hold: (_p, h, t) => ends("hands", t, h) })] };
// ==== s21 (38.13-39.71): the press room. The press comes down, thump, thump; the newsboy before it holds up a fresh copy and grins ====
const pr = (t: number, a: number) => ease((t - a) / 0.08) * (1 - ease((t - a - 0.2) / 0.25)), prAll = (t: number) => pr(t, 0.22) + pr(t, 0.98);
const platen = (g: G, id: string, z: number) => { const x0 = PX + 0.3, x1 = PX + 1.5, y0 = 1.62, y1 = 2.38, s = pxm(id, [PX + 0.9, 2.0, 1.5]);
  poly(g, quad(id, x0 + 0.14, x1 - 0.14, 1.72, 2.28, 1.005), "#f1ead4", 3);      // (the sheet on the bed)
  const a = P(id, [PX + 0.9, 2.0, z + 0.14]), b = P(id, [PX + 0.9, 2.0, 1.8]); g.lineCap = "butt"; g.strokeStyle = INK; g.lineWidth = 0.15 * s; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.strokeStyle = "#3a3c42"; g.lineWidth = 0.15 * s - 8; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
  poly(g, [P(id, [x0, y0, z + 0.14]), P(id, [x1, y0, z + 0.14]), P(id, [x1, y0, z]), P(id, [x0, y0, z])], "#6a4a30", 5);      // (the platen: its front face; seen from below, its top never shows)
  poly(g, [P(id, [x0, y0, z]), P(id, [x1, y0, z]), P(id, [x1, y1, z]), P(id, [x0, y1, z])], "#3e2c1c", 4); };
const KP: [number, number] = [PX - 0.3, 0.4];
const s21: Shot = { id: "s21", drift: [1.0, 1.05, 0, 0], capForce: 1740, under: start("s21", (g, t) => platen(g, "s21", 1.5 - 0.44 * prAll(t))), shake: (t) => [0, 5 * (pulse(t, 0.3, 0.12) + pulse(t, 1.06, 0.12))],
  actors: [person(NEWSBOY, NBH, 21, 0, KP, (t) => { const b = 12 * (pulse(t, 0.32, 0.3) + pulse(t, 1.08, 0.3)); return standF({ facing: 0, expr: "grin", headTilt: 3 * Math.sin(t * 4), ...kidUp(b) }); }, { hold: sheetHold(NEWSBOY, (g, w) => sunPage(g, w, 6)) })] };

// ==== Herschel's study at night: the table, the window with the full Moon ====
const ST: Tab = { x0: SX - 0.95, x1: SX + 0.65, y0: 1.0, y1: 1.8, h: 0.8, legs: [[SX - 0.87, 1.07], [SX + 0.57, 1.07], [SX - 0.87, 1.73], [SX + 0.57, 1.73]] };
const HS: [number, number] = [SX - 0.07, 2.06];
const LET: [number, number, number][] = [[0.0, 0.0, -0.2], [0.09, -0.05, 0.25], [-0.06, 0.03, 0.1], [0.05, 0.06, -0.35], [-0.02, -0.02, 0.4], [0.03, 0.0, -0.08]];
/** the pile of letters on the table: each falls from above the frame and lands (k its fall 0..1); landed ones stack */
const pile = (g: G, id: string, t: number) => { const c0: V3 = [SX + 0.4, 1.36, 0.8], w = 0.2 * pxm(id, c0); LET.forEach(([dx, dy, r], i) => { const k = clamp((t - 0.05 - 0.07 * i) / 0.32), land = P(id, [c0[0] + dx, c0[1] + dy, 0.8 + 0.012 * i]); if (k <= 0) return;
    const y = lerp(-180, land[1], k * k) - 14 * pulse(t, 0.37 + 0.07 * i, 0.16) * (k >= 1 ? 1 : 0); letter(g, [land[0], y], w, lerp(r + 0.9, r, k)); }); };
// ==== s22 (39.71-41.00): a pile of letters drops onto his table; he holds one before his chest; he looks at the pile and his face sours ====
const s22: Shot = { id: "s22", drift: [1.0, 1.04, 0, 0], capForce: 1700, under: start("s22"), over: (g, t) => pile(g, "s22", t),
  actors: [person(HERSCHEL, HEH, 31, 0, HS, (t) => standF({ facing: t < 0.6 ? 0 : 1, look: t < 0.6 ? 0.15 : 0.9, expr: t < 0.78 ? "neutral" : "stern", headTilt: 5 * ease((t - 0.6) / 0.2), reachR: [392, 566] }),
    { clip: behindTable("s22", ST), hold: (p, h, t) => { const c: P2 = [h[1][0] - 34, h[1][1] - 20]; letter(p.g, c, 96, -0.12); armsOver(HERSCHEL, [false, true])(p); ends("letter", t, [...h, [c[0] - 48, c[1] - 32], [c[0] + 48, c[1] - 36]]); } })] };
// ==== s23 (41.00-42.9): insert. His quill writes the words of his letter: that ridiculous hoax about the Moon ====
const N17 = VOICE.find((v) => v.id === "n17")!.words.slice(4), LINES: [string[], number][] = [[["that", "ridiculous", "hoax"], 850], [["about", "the", "Moon"], 990]];
const s23: Shot = { id: "s23", drift: [1.0, 1.03, 0, 0], actors: [], capForce: 190,
  over: start("s23", (g, t) => { const T = T0("s23") + t; g.save(); g.translate(540, 960); g.rotate(-0.02); g.translate(-540, -960); poly(g, [[80, 360], [1000, 360], [1000, 1580], [80, 1580]], "#f3ecd8", 6);
    g.strokeStyle = "#3a3444"; g.lineCap = "round"; g.lineWidth = 5; for (let r = 0; r < 3; r++) { g.beginPath(); for (let i = 0; i <= 40; i++) { const x = 150 + i * (15 + 3 * r), y = 470 + r * 110 + 9 * Math.sin(i * 1.7 + r * 2); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); }      // (the lines before it: a scrawl)
    g.font = "italic 82px Georgia, 'Times New Roman', serif"; g.textBaseline = "alphabetic"; g.fillStyle = "#231d2c"; let tip: P2 = [150, 850 - 14], k = 0, end1: P2 = [150, 836];
    for (const [ws, y] of LINES) { let x = 150; for (const w of ws) { const wd = N17[k], lead = k === 3 ? 0.13 : 0, f = clamp((T - wd.a - lead) / Math.max(0.08, wd.b - wd.a - lead)), ww = g.measureText(w).width; if (f > 0) { g.save(); g.beginPath(); g.rect(x - 6, y - 110, (ww + 12) * f, 150); g.clip(); g.fillText(w, x, y); g.restore(); tip = [x + ww * f, y - 14]; } x += ww + g.measureText(" ").width; k++; } if (y === 850) end1 = [x - g.measureText(" ").width, y - 14]; }
    const a2 = N17[3].a, u = clamp((T - a2) / 0.13); if (T >= a2 && u < 1) tip = [lerp(end1[0], 150, ease(u)), lerp(end1[1], 990 - 14, ease(u)) - 40 * Math.sin(Math.PI * u)];      /* (between the lines the pen is lifted across in four frames, not jumped; the next word starts once it is there) */
    quill(g, tip, -1.0, 430); g.restore(); edgeHand(new Pen(g), [tip[0] + 54, tip[1] - 44], -1, HERSCHEL.jacket, HERSCHEL.skin ?? SKIN, "bottom"); }) };      // (the quill runs through his fingers: the fist sits on the shaft a hand above the nib)
// ==== s24 (42.9-45.35): he shakes his head slowly, then looks out at the Moon and sighs (the script's shots 24 and 25 in one) ====
const s24: Shot = { id: "s24", drift: [1.0, 1.07, 0, 0], capForce: 1700, under: start("s24"), over: (g) => pile(g, "s24", 9),
  actors: [person(HERSCHEL, HEH, 31, 0, HS, (t) => { const sh = t < 1.15 ? Math.sin(t * Math.PI * 2 * 1.3) * Math.min(1, t / 0.15) : 0, w = ease((t - 1.25) / 0.2), sigh = t > 1.8 && t < 2.2; return stand({ facing: t < 1.25 ? 0 : 1, look: t < 1.25 ? 0.95 * sh : 0.9, blink: t < 1.15 ? 1 : undefined, expr: t < 1.25 ? "stern" : sigh ? "whistle" : "neutral", headTilt: 8 * sh - 7 * w + 5 * ease((t - 2.15) / 0.2) }); },
    { clip: behindTable("s24", ST), rot: (t) => (t < 1.15 ? 1.1 * Math.sin(t * Math.PI * 2 * 1.3) : 0) + 2.2 * ease((t - 2.1) / 0.25), fx: (p, t) => { const u = clamp((t - 1.84) / 0.5); if (u > 0 && u < 1) { puff(p.g, [LAST_HEAD.x + 44 + 130 * u, LAST_HEAD.y + 52 - 14 * u], 22 + 64 * u, 1.3 * (1 - u)); puff(p.g, [LAST_HEAD.x + 40 + 100 * u, LAST_HEAD.y + 62 + 12 * u], 18 + 44 * u, 1.1 * (1 - u)); } } })] };
/** a caption ends at the cut: a word begun before a cut does not run on into the next shot (it would jump to that shot's caption place) */
const FILM = SPECS.filter((q) => q.t0 < 90);
const CUTS = FILM.filter((q) => q.t0 > 0).map((q) => q.t0);
const TRUE_END = T0("s14") + 0.92;      // (v9: the last caption of shot 14 ("true") ends before the page tips, so no word lies over the bat-man's face as the page falls)
const WORDS_CUT = WORDS.map((w) => { const c = CUTS.find((q) => q > w.a + 0.001 && q < w.b); return c === undefined ? w : c - w.a >= 0.14 ? { ...w, b: c } : { ...w, a: c }; }).map((w) => (w.a > T0("s14") + 0.4 && w.a < TRUE_END ? { ...w, b: Math.min(w.b, TRUE_END) } : w));
const SHOTS: Shot[] = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14, s15, s16, s17, s18, s19, s20, s21, s22, s23, s24, s25];
export const MOON_HOAX_S = END;
const BY_ID = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
void [BATMAN2, LAST_HEAD];

export const MoonHoaxFilm: React.FC<{ muted?: boolean }> = ({ muted }) => {
  const T = useT(); const spec = FILM.find((q) => T >= q.t0 && T < q.t1) ?? FILM[FILM.length - 1];
  return <>
    <ShotView shot={BY_ID[spec.id]} spec={spec} t={T - spec.t0} words={WORDS_CUT} T={T} />
    {muted ? null : <Audio src={staticFile("craft/moon-hoax.wav")} />}
  </>; };
