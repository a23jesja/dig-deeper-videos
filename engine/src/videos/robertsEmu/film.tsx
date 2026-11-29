// Roberts' bedtime (Emu look): the shots, in the order of the approved action list (granskning/roberts-emu/stopp-1.md, the reviewer's yes
// 28 Nov with his one list): something new every 1-2 s, faces acting, the young pirate never with a drink.
import React from "react";
import { Audio, staticFile } from "remotion";
import { Pen, fxPuff, fxStars, fxBurst, INK, bodyFront, LAST_HANDS, type FrontOpts } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, W as W_, H as H_, type Shot, type Actor, type P2 } from "./engine";
/** a swinging pirate on the prize-taking ropes (c2), drawn straight in the picture */
const C2HOLD: P2 = [300, 112];      // (his hands together on the rope above his head, in his design space)
const bodyFrontQuick = (p: Pen, i: number, t: number) => bodyFront(p, crew(200 + i), { mode: "fall", cheer: 1, expr: "laugh", facing: 1, light: 2.6, phase: t, reachL: [C2HOLD[0] - 16, C2HOLD[1]], reachR: [C2HOLD[0] + 16, C2HOLD[1]] });
import { ROBERTS, RUM, YOUNG, GUNNER, crew, crowdPlaces, rnd, mug, bottle, watch, fiddle, teacup, teapot, articles, book, hourglass, WORDS, talkOf } from "./cast";

const L0 = 2.6;      // (the key light's angle in the plates: the moon and lanterns over the port side)
const stand = (o: Partial<FrontOpts> = {}): FrontOpts => ({ mode: "stand", light: L0, ...o });
const still = (x: number, y: number) => () => [x, y] as [number, number];
/** a standing actor's design space in a shot's picture (no rotation): its feet's picture point and px per design unit; toPic / toDes map
 *  between the two (a prop handed on from one figure's hand to another's, or left lying where a hand put it) */
type Fr = { ft: number[]; k: number };
const frameOf = (id: string, x: number, y: number, h: number, z = 0): Fr => { const ft = proj(id, [x, y, z]), hd = proj(id, [x, y, z + h]); return { ft, k: (ft[1] - hd[1]) / 835 }; };
const toPic = (F: Fr, d: P2): P2 => [F.ft[0] + (d[0] - 300) * F.k, F.ft[1] + (d[1] - 985) * F.k];
const toDes = (F: Fr, q: P2): P2 => [(q[0] - F.ft[0]) / F.k + 300, (q[1] - F.ft[1]) / F.k + 985];
/** the toon's burst and puff centred on the point they are drawn at (they are drawn round (250, 250) and (150, 180): the reviewer 28 Nov, c4's bang
 *  came beside the lid, not on it) */
const fxBurstC = (p: Pen, u: number, col?: string) => { p.g.save(); p.g.translate(-250, -250); fxBurst(p, u, col); p.g.restore(); };
const fxPuffC = (p: Pen, u: number) => { p.g.save(); p.g.translate(-150, -180); fxPuff(p, u); p.g.restore(); };
/** a fist (the toon's hand: an ink dot) drawn over a thing held in it, so the hand is seen on the thing (the reviewer 29 Nov: a pin, a keg and
 *  a mug held by no hand) */
const FIST = 19;
const fist = (p: Pen, h: P2) => p.dot(h[0], h[1], FIST);
/** where a pose puts its hands, read by drawing it on a scratch canvas (design space) */
let SCR: Pen | null = null;
const handsOf = (o: Parameters<typeof bodyFront>[1], f: FrontOpts): P2[] => { if (!SCR) { const cv = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(600, 1000) : document.createElement("canvas"); SCR = new Pen(cv.getContext("2d") as CanvasRenderingContext2D); }
  bodyFront(SCR, o, f); return LAST_HANDS.map((q) => [q[0], q[1]] as P2); };
/** a small red heart (b9: Roberts' hope; stars mean drunk elsewhere in the film) */
const heart = (g: CanvasRenderingContext2D, x: number, y: number, s: number) => { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 14); g.bezierCurveTo(-30, -6, -18, -30, 0, -14); g.bezierCurveTo(18, -30, 30, -6, 0, 14); g.closePath();
  g.fillStyle = "#e0505a"; g.strokeStyle = INK; g.lineWidth = 5 / s; g.fill(); g.stroke(); g.restore(); };
/** a crowd's revellers whose raised mug (its zone in their own space, cheer up or down) would come over the face of anyone further back:
 *  they raise an empty hand instead (the reviewer 29 Nov: a raised mug covered the mouth of the man behind, b11) */
type Calm = { L: boolean; R: boolean };
const segDist = (p: P2, a: P2, b: P2) => { const vx = b[0] - a[0], vy = b[1] - a[1], L = vx * vx + vy * vy || 1, u = Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / L)); return Math.hypot(p[0] - a[0] - u * vx, p[1] - a[1] - u * vy); };
/** per reveller and side: would that raised arm (shoulder to hand, sampled over its whole swing, read from the toon itself), or the mug in it,
 *  come over the face of anyone further back (crowd or named figure); would the mug hand hide behind a nearer head */
const crowdCalm = (id: string, places: [number, number][], base: number, hOf: (i: number) => number, oOf: (i: number) => Parameters<typeof bodyFront>[1], fOf: (i: number) => -1 | 1, extra: [number, number, number][] = []): Calm[] => {
  const F = places.map((q, i) => frameOf(id, q[0], q[1], hOf(i))), E = extra.map((q) => frameOf(id, q[0], q[1], q[2])), all = [...F, ...E];
  return places.map((_, i) => { const poses = [0.1, 0.3, 0.5, 0.7, 0.85, 1].map((c) => handsOf(oOf(i), stand({ mode: "stand", cheer: c, facing: fOf(i) })));
    const side = (sd: 0 | 1) => all.some((Fj, j) => { if (j === i) return false; const near = Fj.ft[2] <= F[i].ft[2];
      return poses.some((hs) => { const hp = toPic(F[i], hs[sd]), sp = toPic(F[i], [300 + (sd ? 85 : -85), 450]);
        if (near) { const c = toPic(Fj, [300, 270]); return Math.hypot(hp[0] - c[0], hp[1] - c[1]) < 135 * Fj.k; }      // (a hand behind a nearer head: it would peek out with no arm, or its mug float)
        const fc = toPic(Fj, [300, 300]), rf = 138 * Fj.k;      // (the face with its chin and beard) if (segDist(fc, sp, hp) < rf + 10 * F[i].k) return true;      // (the arm over a face behind)
        const m = toPic(F[i], [hs[sd][0] + (sd ? 12 : -12), hs[sd][1] - 22]); return Math.hypot(m[0] - fc[0], m[1] - fc[1]) < rf + 62 * F[i].k; }); });      // (a mug in that hand over it)
    return { L: side(0), R: side(1) }; }); };
/** a reveller's resting hands (where his arms hang), for the arm he keeps down */
const restHands = (o: Parameters<typeof bodyFront>[1], facing: -1 | 1): P2[] => handsOf(o, stand({ mode: "stand", facing }));
/** where a point of a prop lands: run the prop's own transform on the canvas and map the point back to the current space */
const ptIn = (g: CanvasRenderingContext2D, place: () => void, q: P2): P2 => { const m0 = g.getTransform(); g.save(); place(); const r = g.getTransform().transformPoint({ x: q[0], y: q[1] }); g.restore();
  const b = m0.inverse().transformPoint(r); return [b.x, b.y]; };
/** a parabola from a to b (a stream of tea or rum leaving a spout and falling) */
const stream = (a: P2, b: P2, n = 8): P2[] => Array.from({ length: n }, (_, i) => { const v = i / (n - 1); return [lerp(a[0], b[0], v), lerp(a[1], b[1], v * v)] as P2; });
/** a partying crew member: arms going up and down with a mug in the raised hand, a jig's bounce, laughing */
const reveller = (i: number, at: [number, number], withMug = true, calm: Calm = { L: false, R: false }): Actor => { const sp = 5 + 3 * rnd(i, 3), ph = 6.28 * rnd(i, 4), fc: -1 | 1 = rnd(i, 7) < 0.5 ? -1 : 1;
  let rest: P2[] | null = null; const R0 = () => (rest ??= restHands(crew(i), fc)), mugHand = withMug ? (!calm.R ? 1 : !calm.L ? 0 : -1) : -1;
  return { o: crew(i), h: 1.55 + 0.3 * rnd(i, 5), at: () => at, lift: (t) => 0.06 * Math.abs(Math.sin(t * sp + ph)),
    f: (t) => stand({ mode: rnd(i, 6) < 0.4 ? "march" : "stand", phase: t * 1.6 + ph, cheer: calm.L && calm.R ? 0 : 0.55 + 0.45 * Math.sin(t * sp * 0.5 + ph), expr: (["laugh", "grin", "laugh", "smile"] as const)[i % 4], facing: fc,
      reachL: calm.L && !calm.R ? R0()[0] : undefined, reachR: calm.R && !calm.L ? R0()[1] : undefined }),
    hold: mugHand >= 0 ? (p, h, t) => mug(p, h[mugHand], 10 * Math.sin(t * sp + ph)) : undefined }; };

// ---- a1 (0.0-1.2): wide, the deck full of partying pirates; a fiddle, a jig, mugs up ----
const A1_PLACES = crowdPlaces(26, -4.6, 2.8, -1.85, 1.85, 11);
const A1_CALM = crowdCalm("a1", A1_PLACES, 0, (i) => 1.55 + 0.3 * rnd(i, 5), (i) => crew(i), (i) => (rnd(i, 7) < 0.5 ? -1 : 1), [[0.4, -0.9, 1.62], [1.6, -1.2, 1.48], [-0.6, 0.5, 1.78], [1.4, 0.9, 1.7]]);
const a1: Shot = { id: "a1", blur: 2, focus: 5.5, drift: [1.06, 1.12, 0, -20], capY: 1460,
  actors: [...A1_PLACES.map((q, i) => reveller(i, q, i % 5 !== 2, A1_CALM[i])),
    { o: crew(40), h: 1.7, at: still(1.4, 0.9), f: (t) => stand({ expr: "laugh", facing: -1, reachL: [230, 470], reachR: [380, 520] }), hold: (p, h, t) => fiddle(p, h[0], h[1], t) },
    { o: RUM, h: 1.62, at: still(0.4, -0.9), lift: (t) => 0.08 * Math.abs(Math.sin(t * 9)), f: (t) => stand({ mode: "march", phase: t * 3, cheer: 1, expr: "laugh", facing: 1 }), hold: (p, h, t) => mug(p, h[1], 15 * Math.sin(t * 9)), sharp: true },
    { o: YOUNG, h: 1.48, at: still(1.6, -1.2), lift: (t) => 0.1 * Math.abs(Math.sin(t * 10)), f: (t) => stand({ mode: "march", phase: t * 4, cheer: 0.5 + 0.5 * Math.sin(t * 10), expr: "grin", facing: -1 }), sharp: true },
    { o: GUNNER, h: 1.78, at: still(-0.6, 0.5), f: (t) => stand({ cheer: 1, expr: "laugh", facing: 1 }), hold: (p, h, t) => mug(p, h[1], -10 + 20 * Math.sin(t * 6)) }] };

// ---- a2 (1.2-2.4): Roberts by the barrel's lantern checks his watch, takes a breath, blows; the lantern dies (plate 2 at 1.0) ----
const LAMP7: [number, number, number] = [-0.34, -1.74, 1.08];
const a2: Shot = { id: "a2", blur: 3, focus: 3, drift: [1.0, 1.06, 10, 0], capY: 1500,
  actors: [{ o: ROBERTS, h: 1.86, at: still(-0.96, -1.36), sharp: true,
    f: (t) => { const w = ease((t - 0.42) / 0.2), d = ease((t - 0.62) / 0.3);
      const turn = ease((t - 0.6) / 0.13); return stand({ facing: lerp(1, -1, turn) as 1, look: lerp(0.6, -0.6, turn), expr: t < 0.45 ? "stern" : t < 0.75 ? "shock" : "whistle", headTilt: t < 0.75 ? lerp(8, -4, ease((t - 0.4) / 0.15)) : lerp(-4, 6, ease((t - 0.75) / 0.15)),
        reachR: t < 0.62 ? [lerp(462, 392, w), lerp(470, 640, w)] : [lerp(392, 452, d), lerp(640, 690, d)], reachFront: false }); },
    hold: (p, h, t) => { const gone = clamp((t - 0.56) / 0.06); if (gone < 1) { const g = p.g; g.save(); g.translate(h[1][0], h[1][1]); g.scale(1 - gone, 1 - gone);      // (the watch on its chain below his fist, put away into his pocket)
        p.stroke([[0, 0], [0, 38]], 4, GOLDC); watch(p, [0, 70]); g.restore(); } fist(p, h[1]); },
    fx: (p, t, toD) => { if (t < 0.75 || t > 1.15) return; const m: P2 = [262, 390], q = proj("a2", LAMP7), l = toD([q[0], q[1]]), u = (t - 0.75) / 0.4;
      for (let i = 0; i < 3; i++) { const v = clamp(u * 1.3 - i * 0.15); if (v <= 0) continue; const x = lerp(m[0], l[0], v), y = lerp(m[1], l[1], v) + (i - 1) * 14; p.g.globalAlpha = 0.9 * (1 - v * 0.6); p.stroke([[x + 20, y], [x - 20, y + 4]], 7, "#eaf2ff"); p.g.globalAlpha = 1; } } }] };

// ---- a3 (2.4-3.6): the young pirate hangs on the bell rope, swinging; the bell rings ----
const BELL: [number, number, number] = [2.38, -1.14, 1.62];
const a3: Shot = { id: "a3", blur: 2.5, focus: 2.4, drift: [1.0, 1.05, -10, 0], capY: 1500,
  actors: [{ o: YOUNG, h: 1.48, at: () => C10AT, sharp: true,
    f: (t) => { const b = toDes(C10Y, [C10BELL[0], C10BELL[1]]), pl = 0.5 - 0.5 * Math.cos(t * 14); return stand({ expr: t < 0.5 ? "grin" : "shock", facing: 1, reachL: [b[0], b[1] + 200 + 70 * pl], reachR: [400, 640], reachFront: false }); },
    hold: (p, h, t, toD) => { const b = toD([C10BELL[0], C10BELL[1]]), end = b[1] + C10L + (h[0][1] - (b[1] + 200)), pts: P2[] = [b, [b[0], end]]; p.stroke(pts, 16, INK); p.stroke(pts, 9, "#c9b48a"); fist(p, h[0]); },
    fx: (p, t, toD) => { const b = toD([C10BELL[0], C10BELL[1]]), u = ((t * 14) / Math.PI) % 2; if (u > 0.6 && u < 1.6) { const v = u - 0.6; p.g.globalAlpha = Math.sin(Math.PI * v); for (const r of [90, 140]) p.arc(b[0], b[1] - 40, r + 40 * v, r + 40 * v, 200, 340, 9, "#ffe9a8"); p.g.globalAlpha = 1; } } }] };

// ---- a4 (3.6-4.8): high from the bow, the starboard lanterns go out pang-pang-pang; the crew below groan, slumping at each ----
const A4_LAMPS: [number, number, number][] = [[-3.0, 2.2, 1.0], [0.0, 2.2, 1.0], [3.0, 2.2, 1.0]], A4_AT = [0.15, 0.5, 0.85];
const A4_PLACES = crowdPlaces(12, -2.5, 4.5, -1.6, 1.2, 31);
const a4: Shot = { id: "a4", blur: 2, focus: 5, drift: [1.04, 1.1, 0, 0], capY: 1480,
  actors: A4_PLACES.map((q, i): Actor => ({ o: crew(60 + i), h: 1.6 + 0.25 * rnd(i, 9), at: () => q,
    f: (t) => { const n = A4_AT.filter((a) => t > a).length; return stand({ expr: n === 0 ? "grin" : n < 3 ? "pained" : "nervous", shrug: n > 0 ? clamp((t - A4_AT[n - 1]) * 8) : 0, headTilt: 4 * n, facing: rnd(i, 3) < 0.5 ? -1 : 1 }); } })),
  under: (g, t) => { A4_LAMPS.forEach((L, j) => { const u = (t - A4_AT[j]) / 0.35; if (u <= 0 || u >= 1) return; const q = proj("a4", L); g.save(); g.globalAlpha = clamp(u / 0.15); g.translate(q[0], q[1]); const p = new Pen(g); g.scale(0.32, 0.32); fxPuffC(p, u); g.restore(); }); } };      // (behind the crew, fading in, small)

// ---- a5 (4.8-6.0): pitch black, only eyes: 30 pairs blinking and looking about ----
const EYES = (() => { const out: { x: number; y: number; s: number; b: number }[] = [];      // (no two pairs overlap: each pair's box clear of the others)
  for (let i = 0; out.length < 30 && i < 2000; i++) { const e = { x: 90 + 900 * rnd(i, 1), y: 420 + 1100 * rnd(i, 2), s: 0.6 + 0.7 * rnd(i, 3), b: rnd(i, 4) * 1.2 };
    if (out.every((o) => Math.abs(o.x - e.x) > 44 * (o.s + e.s) + 16 || Math.abs(o.y - e.y) > 22 * (o.s + e.s) + 16)) out.push(e); } return out; })();
const a5: Shot = { id: "a4", black: true, actors: [], capY: 1640,
  over: (g, t) => { for (const e of EYES) { const blink = Math.abs(((t + e.b) % 1.2) - 0.1) < 0.06, look = Math.sin(t * 3 + e.b * 5) * 5 * e.s;
    for (const sd of [-1, 1]) { const x = e.x + sd * 22 * e.s; g.fillStyle = "#f4f2ea"; g.beginPath(); g.ellipse(x, e.y, 14 * e.s, (blink ? 2 : 18) * e.s, 0, 0, 7); g.fill();
      if (!blink) { g.fillStyle = "#111"; g.beginPath(); g.arc(x + look, e.y + 3 * e.s, 7 * e.s, 0, 7); g.fill(); } } } } };

// ---- a6 (6.0-7.4): close: the rum pirate squints into his mug, lifts it beside his face and tips it; the last drop falls on his nose ----
// (the mug in his hand on its arm all through; the drop falls from the mug's mouth to his nose (the reviewer 28 Nov: one arm, the mug floating
//  without a hand, a drop drawn on the beard like a second mouth))
const A6_NOSE: P2 = [326, 390];      // (his mouth, measured on the v7 still)      // (his nose: between his eyes and mouth in his own drawing, measured on the still)
const a6: Shot = { id: "a6", blur: 3, focus: 2.7, drift: [1.0, 1.05, 0, 10], capY: 1560, tint: "rgba(10,18,50,0.25)", moon: true,
  actors: [{ o: RUM, h: 1.62, at: still(-2.62, 0.93), sharp: true, talk: (t) => talkOf(["d3"], t + 6.0),
    f: (t) => { const u = ease((t - 0.45) / 0.35); return stand({ facing: 1, expr: t < 1.05 ? "nervous" : "dazed", look: 0.6, headTilt: lerp(10, 2, ease((t - 0.62) / 0.13)), reachR: [lerp(548, 462, ease((t - 0.6) / 0.3)), lerp(660, 292, u)], reachFront: false }); },      // (held out clear of his beard on the way up, in by his ear as it tips)
    hold: (p, h, t) => { const a = (-110 * ease((t - 0.6) / 0.3) * Math.PI) / 180, g = p.g;      // (the mug hangs from the hand by its handle: the hand on the handle)
      g.save(); g.translate(h[1][0], h[1][1]); g.rotate(a); mug(p, [-48, 28], 0, false, 0.6); g.restore(); fist(p, h[1]);
      const rims = ([-36, 36] as number[]).map((x): P2 => [h[1][0] + Math.cos(a) * (x - 48) - Math.sin(a) * -36, h[1][1] + Math.sin(a) * (x - 48) + Math.cos(a) * -36]), s0 = rims[0][1] > rims[1][1] ? rims[0] : rims[1];      // (the lowest lip, where it pours)
      if (t > 0.92 && t < 1.12) { const u = (t - 0.92) / 0.2; p.ell(lerp(s0[0], A6_NOSE[0], u), lerp(s0[1], A6_NOSE[1], u * u), 9, 12, "#b0682a", 3); }      // (off the rim, falling: down only)
      else if (t >= 1.12) p.ell(A6_NOSE[0], A6_NOSE[1], 10, 8, "#b0682a", 3); } }] };

// ---- a7 (7.4-8.8): in the dark two pirates walk into each other; one drops his mug, it flies glinting in the moonlight ----
const A7HAND: P2 = [370, 120], A7F = frameOf("a7", -2.9, 0.57, 1.7);      // (the brown pirate's raised mug hand, and his design space at the bump)
const a7: Shot = { id: "a7", blur: 2.5, focus: 3.2, drift: [1.02, 1.06, 0, 0], capY: 1500, tint: "rgba(8,14,40,0.30)", moon: true,
  // (they walk into each other body to body, bounce back a step and sit down hard on the deck, stars round their heads)
  actors: ([[[-3.35, 0.15], [-2.9, 0.57], [-2.98, 0.49], 1], [[-1.95, 1.3], [-2.41, 0.92], [-2.33, 0.99], -1]] as [[number, number], [number, number], [number, number], 1 | -1][]).map(([s0, s1, s2, fc], i): Actor => ({
    o: crew(70 + i), h: i ? 1.75 : 1.7, sharp: true,
    at: (t) => (t < 0.6 ? [lerp(s0[0], s1[0], ease(t / 0.6)), lerp(s0[1], s1[1], ease(t / 0.6))] : [lerp(s1[0], s2[0], ease((t - 0.6) / 0.2)), lerp(s1[1], s2[1], ease((t - 0.6) / 0.2))]),
    f: (t) => (t < 0.6 ? stand({ mode: "march", phase: t * 3 + 0.075, lift: 60 * (1 - ease((t - 0.42) / 0.16)), expr: "nervous", facing: fc,
      reachR: i ? undefined : [lerp(470, A7HAND[0], ease((t - 0.4) / 0.18)), lerp(520, A7HAND[1], ease((t - 0.4) / 0.18))] }) : stand({ mode: "sit", sitK: ease((t - 0.62) / 0.3),      // (they sink to the deck over 9 frames, no hop on top: the hop and the sink together dropped them 60-80 px in a frame)
      expr: t < 0.75 ? "shock" : "dazed", facing: fc })),
    hold: (p, h, t) => { if (!i && t < 0.6) { mug(p, h[1], -25 * ease((t - 0.4) / 0.18), true, 0.7); fist(p, h[1]); } } /* (raised for the toast, in his hand till the bump) */, fx: (p, t) => { if (t > 0.8) { p.g.save(); p.g.globalAlpha = clamp((t - 0.8) / 0.12); p.g.translate(0, 300); fxStars(p, (t - 0.8) * 2); p.g.restore(); } } })),
  under: (g, t) => { if (t > 0.6 && t < 0.75) { const a = proj("a7", [-2.7, 0.75, 1.1]); g.save(); g.translate(a[0], a[1]); const p = new Pen(g); g.scale(0.42, 0.42); fxBurstC(p, (t - 0.6) / 0.15); g.restore(); } },      // (behind them)
  over: (g, t) => { if (t < 0.6) return; const k = A7F.k, a = toPic(A7F, A7HAND), at = (tt: number) => { const u = clamp((tt - 0.6) / 0.8); return { x: a[0] + 40 * u, y: a[1] - 1050 * u, r: (-25 * Math.PI) / 180 + u * 9 }; };
    const m = at(t); g.save(); g.translate(m.x, m.y - 18 * k); g.rotate(m.r); g.scale(k, k); mug(new Pen(g), [0, 18], 0, t < 0.68, 0.9); g.restore();      // (out of his hand, from where his hand held it)
    for (let n = 0; n < 6; n++) { const ts = 0.6 + 0.02 * n; if (t < ts) continue; const dt = t - ts; if (dt > 0.5) continue; const m0 = at(ts), mx = m0.x + Math.sin(m0.r) * 64 * k, my = m0.y - 18 * k - Math.cos(m0.r) * 64 * k;
      g.save(); g.globalAlpha = 1 - dt / 0.5; g.fillStyle = "#b0682a"; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(mx + (n - 2.5) * 30 * dt, my + 2600 * dt * dt - 200 * dt, 7 * k, 9 * k, 0, 0, 7); g.fill(); g.stroke(); g.restore(); } } };      // (the rum spilling out of it, falling)

// ---- b1 (8.8-10.3): the articles unrolled with a snap; Roberts' finger taps rule IV and it is ringed in red ----
const b1: Shot = { id: "b1", blur: 9, drift: [1.0, 1.05, 0, 0], tint: "rgba(8,14,40,0.35)", capY: 1560, actors: [],
  over: (g, t) => { const u = ease(t / 0.35); articles(g, 540, 820, 700, u, clamp((t - 0.9) / 0.3));
    if (t > 0.55) { const k = clamp((t - 0.55) / 0.3), x = lerp(1180, 880, ease(k)), y = lerp(1300, 1082, ease(k)) + (t > 0.85 && t < 1.0 ? 14 : 0);      // (Roberts' red sleeve and his finger coming in from the right)
      g.save(); g.lineCap = "round"; g.strokeStyle = "#241726"; g.lineWidth = 92; g.beginPath(); g.moveTo(1300, 1500); g.lineTo(x + 60, y + 40); g.stroke(); g.strokeStyle = "#a8262c"; g.lineWidth = 74; g.stroke();
      g.fillStyle = "#ffe2c2"; g.strokeStyle = "#241726"; g.lineWidth = 10; g.beginPath(); g.ellipse(x, y, 44, 40, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(x - 60, y - 14, 40, 16, -0.3, 0, 7); g.fill(); g.stroke(); g.restore(); } } };

// ---- b2 (10.3-11.7): low, in moonlight: Roberts up on a barrel points down at the crew, who cower ----
// (the crew to either side, so the barrel and his feet on it are seen (the reviewer 28 Nov: he seemed to stand on a pirate's head))
const b2: Shot = { id: "b2", blur: 2.5, focus: 2.8, drift: [1.0, 1.06, 0, -15], capY: 1560, tint: "rgba(8,14,40,0.15)", moon: true,
  actors: [{ o: ROBERTS, h: 1.86, at: still(-2.6, 1.75), lift: () => 0.81, sharp: true, f: (t) => stand({ facing: -1, expr: "stern", point: 1, headTilt: 8 * Math.sin(t * 6) * (t < 0.6 ? 1 : 0) }) },
    ...([[-2.12, 0.75], [-1.8, 1.6]] as [number, number][]).map((q, i): Actor => ({ o: crew(80 + i), h: 1.7, at: () => q, sharp: true,
      f: (t) => stand({ expr: "nervous", shrug: Math.max(0.03, clamp(t * 3 - i * 0.3)), headTilt: 10, facing: q[0] < -2 ? 1 : -1 }), rot: (t) => (q[0] < -2 ? -8 : 8) * clamp(t * 3 - i * 0.3) }))] };

// ---- b3/b4 (11.7-14.0): close: Roberts pours tea, little finger out; blows on it and smiles; behind him the rum pirate grimaces ----
// (the teapot's spout toward the cup and a short stream from it into the cup; both hands on their arms in front of him (the reviewer 28 Nov:
//  a long stick through the teapot and across his body, the saucer floating, the hat cut by the top: the camera now takes him whole))
const teaShot = (blow: boolean): Shot => ({ id: "b3", blur: 3, focus: 1.8, drift: blow ? [1.36, 1.4, 0, 0, -215, 120] : [1.0, 1.04, 0, 0], capY: 1600, tint: "rgba(8,14,40,0.12)", moon: true,
  actors: [{ o: ROBERTS, h: 1.86, at: still(-0.96, -1.36), sharp: true, f: (t) => stand({ facing: 1, expr: blow ? (t < 0.6 ? "whistle" : "smile_closed") : "smile", look: 0.5, headTilt: blow ? 6 : 3, reachR: [400, 600], reachL: blow ? undefined : [228, 530] }),
    hold: (p, h, t) => { teacup(p, h[1], blow ? 1 - t : 0.4);
      if (!blow) { const a = 30 * ease(t / 0.4), r = (a * Math.PI) / 180; teapot(p, h[0], a, -1);
        if (t > 0.35) { const g = p.g, S = ptIn(g, () => { g.translate(h[0][0], h[0][1] - 20); g.rotate(r); g.scale(-0.62, 0.62); }, [-101, -39]), C: P2 = [h[1][0], h[1][1] - 40];
          p.stroke(stream(S, C), 7, "#9a5a2a"); }
        p.stroke([[h[1][0] + 20, h[1][1] - 10], [h[1][0] + 46, h[1][1] - 40]], 9, INK); p.stroke([[h[1][0] + 20, h[1][1] - 10], [h[1][0] + 46, h[1][1] - 40]], 5, "#ffe2c2"); } } },      // (his little finger out)
    ...(blow ? [{ o: RUM, h: 1.62, at: still(-2.15, -1.6), f: (t: number) => stand({ facing: 1, expr: t < 0.4 ? "neutral" : "pained", headTilt: -6, reachR: [445, 625], reachFront: false }), hold: (p: Pen, h: P2[]) => { mug(p, [h[1][0] - 48, h[1][1] + 28], 0, true); fist(p, h[1]); } } as Actor] : [])] });
const b3 = teaShot(false), b4 = teaShot(true);

// ---- b5 (14.0-15.6): the hatch bangs open; the rum pirate climbs up with his mug, grinning; two more after him ----
const RIM = (id: string): P2[] => { const q = (x: number, y: number) => proj(id, [x, y, 0.22]); const a = q(-2.1, -0.4), b = q(-1.3, -0.4), c = q(-1.3, 0.3); return [[-200, -200], [1280, -200], [1280, c[1]], [c[0], c[1]], [b[0], b[1]], [a[0], a[1]], [-200, a[1]]]; };
const climber = (o: typeof RUM, h: number, delay: number, x: number, out: [number, number], mugIn: boolean, ex: "grin" | "laugh", cheer0 = 0.8): Actor => ({ o, h, sharp: true,
  at: (t) => (t < delay + 0.55 ? [x, 0.0] : [lerp(x, out[0], ease((t - delay - 0.55) / 0.4)), lerp(0.0, out[1], ease((t - delay - 0.55) / 0.4))]),
  lift: (t) => (t < delay + 0.55 ? lerp(-2.0, 0.22, ease((t - delay) / 0.55)) : lerp(0.22, 0, ease((t - delay - 0.55) / 0.12))),
  floor: (t) => (t < delay + 0.55 ? 0.22 : 0),      // (standing on the coaming: his shadow on it, not on the deck below)
  clip: (t) => (t < delay + 0.6 ? RIM("b5") : null), f: (t) => stand({ mode: t > delay + 0.55 ? "march" : "stand", phase: t * 3, expr: ex, cheer: cheer0 * (1 - ease((t - delay - 0.4) / 0.2)), facing: 1,
    reachR: mugIn ? [lerp(540, 470, ease((t - delay - 0.4) / 0.25)), lerp(470, 560, ease((t - delay - 0.4) / 0.25))] : undefined, reachFront: false }),
  hold: (p, h, t) => { if (mugIn) { mug(p, [h[1][0] - 48, h[1][1] + 28], 0, true, 0.5); fist(p, h[1]); } } });
const b5: Shot = { id: "b5", blur: 2, focus: 2.6, drift: [1.0, 1.05, 0, 0], capY: 1600, tint: "rgba(8,14,40,0.15)", moon: true,
  actors: [climber(RUM, 1.62, 0.05, -1.75, [-3.05, 0.15], true, "grin"), climber(crew(90), 1.7, 0.75, -1.65, [-2.25, 0.9], true, "laugh", 0), climber(crew(91), 1.65, 1.25, -1.45, [-2.6, 0.9], false, "grin")],
  under: (g, t) => { if (t < 0.25) { g.save(); g.globalAlpha = 1 - clamp((t - 0.15) / 0.1); const q = proj("b5", [-1.7, -0.05, 1.0]); g.translate(q[0], q[1]); const p = new Pen(g); g.scale(0.5, 0.5); fxBurstC(p, t / 0.25); g.restore(); } } };      // (behind the climber)

// ---- b6 (15.6-17.2): out on the moonlit deck they stumble; one sits down hard on his backside ----
// (the one who sits down is to the left of the rum pirate's path, his face never behind him; his stars round his own head (the reviewer 28 Nov))
const b6: Shot = { id: "b6", blur: 2, focus: 2.6, drift: [1.05, 1.0, 0, 0], capY: 1600, tint: "rgba(8,14,40,0.15)", moon: true,
  actors: [{ o: RUM, h: 1.62, at: (t) => [lerp(-1.0, -0.4, t / 1.6), lerp(0.9, 0.5, t / 1.6)], rot: (t) => 10 * Math.sin(t * 7), sharp: true, f: (t) => stand({ mode: "march", phase: t * 2.5, expr: "grin", facing: 1, reachR: [470, 560], reachFront: false }), hold: (p, h) => { mug(p, [h[1][0] - 48, h[1][1] + 28], 0, true, 0.5); fist(p, h[1]); } },
    { o: crew(90), h: 1.7, at: (t) => [lerp(-1.6, -1.95, ease(t / 0.6)), lerp(1.15, 0.95, ease(t / 0.6))], sharp: true, lift: (t) => (t > 0.6 && t < 0.8 ? 0.15 * Math.sin(((t - 0.6) / 0.2) * Math.PI) : 0),
      f: (t) => (t < 0.6 ? stand({ mode: "march", phase: t * 3, expr: "laugh", facing: -1 }) : stand({ mode: "sit", sitK: ease((t - 0.6) / 0.2), expr: t < 0.9 ? "shock" : "dazed", facing: -1 })), fx: (p, t) => { if (t > 0.8) { p.g.save(); p.g.globalAlpha = clamp((t - 0.8) / 0.12); p.g.translate(0, 300); fxStars(p, (t - 0.8) * 1.5); p.g.restore(); } } },
    { o: crew(91), h: 1.65, at: (t) => [lerp(-2.78, -2.88, t / 1.6), lerp(0.36, 0.3, t / 1.6)], rot: (t) => -7 * Math.sin(t * 5 + 1), sharp: true, f: (t) => stand({ mode: "march", phase: t * 2.2, expr: "grin", facing: -1 }) }] };

// ---- b7 (17.2-18.9): the gunner pours from his bottle into the rum pirate's mug, rum splashing; the young pirate tired behind, no mug ----
// (the gunner inside the picture; a stream from the bottle's mouth into the mug (the reviewer 28 Nov: the bottle poured nothing))
const B7G = frameOf("b7", -2.0, 1.0, 1.78), B7R = frameOf("b7", -2.515, 0.4, 1.62), B7A = (-155 * Math.PI) / 180;
const B7HAND: P2 = [500, 610], B7MUG: P2 = [B7HAND[0] - 48, B7HAND[1] - 36], B7MOUTH = toPic(B7R, [B7MUG[0] + 3, B7MUG[1] - 94]);      // (his hand on the handle; the mug's mouth; the bottle's mouth over it)
const B7BASE: P2 = (() => { const m = toDes(B7G, B7MOUTH); return [m[0] - 142 * Math.sin(B7A), m[1] + 142 * Math.cos(B7A)]; })();      // (the gunner's hand: the bottle's base, its neck along B7A)
const b7: Shot = { id: "b7", blur: 2.5, focus: 3.0, drift: [1.0, 1.06, 0, 0], capY: 1600, tint: "rgba(8,14,40,0.12)", moon: true,
  actors: [{ o: RUM, h: 1.62, at: still(-2.515, 0.4), sharp: true, f: (t) => stand({ facing: 1, expr: "grin", look: 0.5, headTilt: 8, reachR: B7HAND, reachFront: false }), hold: (p, h, t) => { const c: P2 = [h[1][0] - 48, h[1][1] + 28]; mug(p, c, 0, true, 0.4); fist(p, h[1]);
      const u = (t * 3) % 1; p.g.globalAlpha = Math.sin(Math.PI * u); p.ell(c[0] + 30 - 40 * u, c[1] - 80 - 60 * u + 90 * u * u, 7, 9, "#b0682a", 3); p.ell(c[0] - 20 + 50 * u, c[1] - 80 - 40 * u + 80 * u * u, 6, 8, "#b0682a", 3); p.g.globalAlpha = 1; } },
    { o: GUNNER, h: 1.78, at: still(-2.0, 1.0), sharp: true, f: () => stand({ facing: -1, expr: "grin", look: -0.5, reachL: B7BASE, reachFront: true }), hold: (p, h) => { bottle(p, h[0], -155); fist(p, h[0]); } },
    { o: YOUNG, h: 1.48, at: still(-3.4, 0.35), f: (t) => stand({ facing: 1, expr: "nervous", headTilt: 10 + 4 * Math.sin(t * 3), look: 0.4 }) }],
  over: (g, t) => { if (t < 0.15) return; const S = B7MOUTH, C = toPic(B7R, B7MUG), pen = new Pen(g), pts = stream(S, C);
    g.save(); g.globalAlpha = clamp((t - 0.15) / 0.1); pen.stroke(pts, 13, INK); pen.stroke(pts, 7, "#c07a34"); g.restore(); } };

// ---- b8 (18.9-20.6): a thick book thumps onto the deck in a puff of dust; its cover opens and its pages turn ----
const b8: Shot = { id: "b8", blur: 2, drift: [1.0, 1.04, 0, 0], capY: 1600, tint: "rgba(8,14,40,0.10)", moon: true, actors: [],
  over: (g, t) => { const q = proj("b8", [1.6, -0.5, 0]), fall = ease(t / 0.3), y = lerp(-400, q[1], fall) - (t > 0.3 && t < 0.45 ? 40 * Math.sin(((t - 0.3) / 0.15) * Math.PI) : 0);
    book(g, q[0], y, 620, ease(clamp((t - 0.45) / 0.35)), t); if (t > 0.3 && t < 0.9) { g.save(); g.translate(q[0], q[1] + 230); const p = new Pen(g); g.scale(1.4, 1.0); fxPuffC(p, (t - 0.3) / 0.6); g.restore(); } } };

// ---- b9 (20.6-22.0): Roberts clasps his hands and looks hopeful; little stars twinkle round his head ----
const b9: Shot = { id: "b3", blur: 3, focus: 1.8, drift: [1.04, 1.1, 0, -20], capY: 1600, tint: "rgba(8,14,40,0.12)", moon: true,
  actors: [{ o: ROBERTS, h: 1.86, at: still(-0.96, -1.36), sharp: true, f: (t) => stand({ facing: 1, expr: "relief", look: 0.3, headTilt: -6 + 3 * Math.sin(t * 4), reachL: [270, 560], reachR: [330, 560] }),
    fx: (p, t) => { for (let i = 0; i < 4; i++) { const v = (t * 0.7 + i / 4) % 1; p.g.globalAlpha = Math.sin(Math.PI * v); heart(p.g, 300 + Math.cos(i * 1.7 + t * 2) * 150, 40 - 140 * v, 1.5 + 0.4 * v); } p.g.globalAlpha = 1; } }] };

// ---- b10 (22.0-23.3): Roberts turns an hourglass over in his hand; behind him two pirates glance at each other ----
const b10: Shot = { id: "b3", blur: 3, focus: 1.8, drift: [1.06, 1.02, 0, 0], capY: 1600, tint: "rgba(8,14,40,0.12)", moon: true,
  actors: [{ o: ROBERTS, h: 1.86, at: still(-0.8, -1.5), sharp: true, f: () => stand({ facing: 1, expr: "stern", look: 0.6, reachR: [420, 640] }), hold: (p, h, t) => hourglass(p, h[1], 180 * ease(t / 0.4), clamp((t - 0.4) / 1.0)) },
    { o: crew(92), h: 1.7, at: still(-1.95, -1.65), f: (t) => stand({ facing: t < 0.6 ? 1 : -1, expr: "grin", look: t < 0.6 ? 0.8 : -0.8 }) },
    { o: crew(93), h: 1.66, at: still(-2.42, -1.78), f: (t) => stand({ facing: t < 0.7 ? -1 : 1, expr: "grin", look: t < 0.7 ? -0.8 : 0.8 }) }] };

// ---- b11 (23.3-24.3): smash cut: the moonlit deck partying wilder than before ----
// (a slow push in; the jig's bounce smooth, not a hard knock at the bottom of each hop (the reviewer 28 Nov: the zoom jumped))
const B11 = crowdPlaces(32, -4.8, 3.2, -1.9, 1.9, 51);
const B11_CALM = crowdCalm("b11", B11, 100, (i) => 1.55 + 0.3 * rnd(100 + i, 5), (i) => crew(100 + i), (i) => (rnd(100 + i, 7) < 0.5 ? -1 : 1), [[0.4, -0.9, 1.62]]);
const b11: Shot = { id: "b11", blur: 2, focus: 5.5, drift: [1.0, 1.06, 0, 0], capY: 1460, tint: "rgba(8,14,40,0.10)", moon: true,
  actors: [...B11.map((q, i) => { const r = reveller(100 + i, q, (i % 4) !== 1, B11_CALM[i]); return { ...r, lift: (t: number) => 0.06 * (1 - Math.cos(2 * (t * 6 + i))) }; }),
    { o: RUM, h: 1.62, at: still(0.4, -0.9), lift: (t) => 0.08 * (1 - Math.cos(t * 14)), sharp: true, f: (t) => stand({ mode: "march", phase: t * 3, cheer: 1, expr: "laugh", facing: 1 }), hold: (p, h, t) => mug(p, h[1], 20 * Math.sin(t * 7), true, 0.5) }] };

// ---- small toon props and effects drawn in the picture or in a holder's design space ----
const keg = (p: Pen, c: P2, w: number, open: number) => { p.poly([[c[0] - w / 2, c[1] - w * 0.9], [c[0] + w / 2, c[1] - w * 0.9], [c[0] + w * 0.56, c[1] - w * 0.45], [c[0] + w / 2, c[1]], [c[0] - w / 2, c[1]], [c[0] - w * 0.56, c[1] - w * 0.45]], "#8a5a30", 7);
  for (const f of [0.22, 0.68]) p.stroke([[c[0] - w * 0.53, c[1] - w * 0.9 * (1 - f)], [c[0] + w * 0.53, c[1] - w * 0.9 * (1 - f)]], 7, "#3a3a3a");
  p.ell(c[0], c[1] - w * 0.9, w / 2, w * 0.12, open > 0.5 ? "#3a1a0a" : "#a06a38", 6); };
const pin = (p: Pen, h: P2, a: number) => { const g = p.g; g.save(); g.translate(h[0], h[1]); g.rotate((a * Math.PI) / 180); p.poly([[-10, 20], [10, 20], [14, -110], [0, -130], [-14, -110]], "#a06a38", 6); g.restore(); };
const cutlass = (p: Pen, h: P2, a: number) => { const g = p.g; g.save(); g.translate(h[0], h[1]); g.rotate((a * Math.PI) / 180); p.poly([[-6, -10], [6, -10], [16, -200], [-2, -230], [-8, -200]], "#d8dde2", 6); p.poly([[-26, -10], [26, -10], [26, 4], [-26, 4]], "#e9b93a", 5); g.restore(); };
const telescope = (p: Pen, h: P2, a: number) => { const g = p.g; g.save(); g.translate(h[0], h[1]); g.rotate((a * Math.PI) / 180); p.poly([[-14, 0], [14, 0], [10, -150], [-10, -150]], "#7a4a22", 6); p.poly([[-16, -150], [16, -150], [16, -170], [-16, -170]], "#e9b93a", 5); g.restore(); };
const hatFly = (g: CanvasRenderingContext2D, x: number, y: number, r: number, col: string) => { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(-60, 10); g.quadraticCurveTo(0, -60, 60, 10); g.closePath(); g.fill(); g.stroke(); g.restore(); };
const zzz = (g: CanvasRenderingContext2D, x: number, y: number, t: number, s = 1, fade = 1) => { g.save(); g.font = `900 ${Math.round(52 * s)}px 'Arial Black', Arial`; g.fillStyle = "#f4f2ea"; g.strokeStyle = INK; g.lineWidth = 8; g.textAlign = "center";
  for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1; g.globalAlpha = fade * Math.sin(Math.PI * u); g.strokeText("z", x + 30 * u * s + i * 10, y - 120 * u * s); g.fillText("z", x + 30 * u * s + i * 10, y - 120 * u * s); } g.restore(); };
const smoke = (g: CanvasRenderingContext2D, x: number, y: number, u: number, r: number, col = "rgba(225,225,225,") => { for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28, d = r * u * (0.6 + 0.4 * Math.sin(i * 7)); g.fillStyle = col + (0.75 * (1 - u * 0.6)) + ")"; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6 - 30 * u, r * (0.35 + 0.4 * u), 0, 7); g.fill(); } };
const gull = (g: CanvasRenderingContext2D, x: number, y: number, flap: number, s = 1) => { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = INK; g.lineWidth = 7; g.fillStyle = "#f4f4f0";
  g.beginPath(); g.ellipse(0, 0, 38, 22, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(30, -18, 16, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#e9a83a"; g.beginPath(); g.moveTo(44, -18); g.lineTo(64, -14); g.lineTo(44, -10); g.fill(); g.stroke();
  g.fillStyle = "#cfd3d6"; g.beginPath(); g.moveTo(-10, -6); g.lineTo(-40, -6 - 50 * flap); g.lineTo(20, -10); g.closePath(); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(34, -22, 3, 0, 7); g.fill(); g.restore(); };
const DK = "rgba(8,14,40,0.12)";
const GOLDC = "#d9a441";
/** a cannonball's splash: a white column with fingers and flying drops, outlined like the figures, and a foam ring on the water */
const splash = (g: CanvasRenderingContext2D, x: number, y: number, u: number) => { const hgt = 230 * Math.sin(Math.PI * Math.min(1, u * 1.2)), a = 1 - Math.max(0, u - 0.7) / 0.3;
  g.save(); g.globalAlpha = a; g.lineWidth = 5; g.strokeStyle = "#5d7690"; g.fillStyle = "#f2f7fb";
  g.beginPath(); g.ellipse(x, y, 70, 14, 0, 0, 7); g.fill(); g.stroke();
  for (const [dx, sc] of [[-26, 0.75], [26, 0.8], [0, 1]] as [number, number][]) { const top = y - hgt * sc; g.beginPath(); g.moveTo(x + dx - 20, y); g.quadraticCurveTo(x + dx * 1.6 - 14, (y + top) / 2, x + dx * 1.8, top); g.quadraticCurveTo(x + dx * 1.6 + 14, (y + top) / 2, x + dx + 20, y); g.closePath(); g.fill(); g.stroke(); }
  for (let k = 0; k < 6; k++) { const ang = -Math.PI / 2 + (k - 2.5) * 0.45, d = 60 + 180 * u; g.beginPath(); g.arc(x + Math.cos(ang) * d * 0.7, y - hgt * 0.7 + Math.sin(ang) * -d * -0.4 + 160 * u * u, 9, 0, 7); g.fill(); g.stroke(); }
  g.restore(); };

// ---- c1 (24.3-25.8): "To the captain!": a ring of mugs crash together, rum splashing; the young pirate raises a teacup and saucer ----
const C1 = crowdPlaces(9, -3.0, -0.6, -1.8, 0.6, 71, [[-1.4, -0.9]]);
const C1_CALM = crowdCalm("c1", C1, 0, (i) => 1.6 + 0.25 * rnd(i, 3), (i) => crew(120 + i), (i) => (C1[i][0] > -1.6 ? -1 : 1), [[-1.4, -0.9, 1.62], [-0.75, -1.45, 1.48]]);
const c1: Shot = { id: "c1", blur: 2.5, focus: 2.8, drift: [1.0, 1.08, 0, 0], tint: DK, moon: true,
  actors: [...C1.map((q, i): Actor => ({ o: crew(120 + i), h: 1.6 + 0.25 * rnd(i, 3), at: () => q, f: (t) => { const c = C1_CALM[i], fc: -1 | 1 = q[0] > -1.6 ? -1 : 1, r = c.L !== c.R ? restHands(crew(120 + i), fc) : null; return stand({ cheer: c.L && c.R ? 0 : Math.max(0.05, t < 0.45 ? ease(t / 0.45) : 1), reachL: r && c.L ? r[0] : undefined, reachR: r && c.R ? r[1] : undefined, expr: t > 0.45 ? "laugh" : "grin", facing: q[0] > -1.6 ? -1 : 1 }); }, hold: (p, h, t) => { const c = C1_CALM[i], mh = !c.R ? 1 : !c.L ? 0 : -1; if (mh >= 0) mug(p, h[mh], t > 0.45 ? 20 * Math.sin((t - 0.45) * 30) * Math.exp(-(t - 0.45) * 4) : 0, true, 0.5); } })),
    { o: RUM, h: 1.62, at: still(-1.4, -0.9), sharp: true, talk: (t) => talkOf(["d9"], t + 24.3), f: (t) => stand({ cheer: 1, expr: "laugh", facing: -1 }), hold: (p, h) => mug(p, h[1], 10, true, 0.7) },
    { o: YOUNG, h: 1.48, at: still(-0.75, -1.45), sharp: true, f: () => stand({ expr: "grin", facing: -1, reachL: [236, 740], reachR: [364, 740], reachFront: true }),      // (his cup and saucer held in front of him in both hands, below his chin, clear of the others' raised arms)
      hold: (p, h) => { p.g.save(); p.g.translate(300, 740); p.g.scale(1.45, 1.45); teacup(p, [0, 0], 0.8); p.g.restore(); fist(p, h[0]); fist(p, h[1]); } }],
  // (the splash and the clash's star behind the heads: drawn before the figures, never over a face (the reviewer 28 Nov))
  under: (g, t) => { if (t < 0.45 || t > 0.95) return; const q = proj("c1", [-1.9, -0.4, 2.1]), u = (t - 0.45) / 0.5; g.save(); g.globalAlpha = Math.min(clamp(u / 0.12), 1 - clamp((u - 0.7) / 0.3)); for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.28, d = 260 * u; g.fillStyle = "#b0682a"; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.ellipse(q[0] + Math.cos(a) * d, q[1] + Math.sin(a) * d * 0.6 + 200 * u * u, 10, 13, 0, 0, 7); g.fill(); g.stroke(); }
    g.save(); g.translate(q[0], q[1]); const p = new Pen(g); g.scale(0.9, 0.9); fxBurstC(p, u); g.restore(); g.restore(); } };      // (faded out over its last 0.15 s)

// ---- c2 (25.8-27.6): a captured ship alongside in the moonlight; pirates swing across to it on ropes ----
const c2: Shot = { id: "c2", blur: 1.5, drift: [1.0, 1.08, 0, -30], tint: DK, moon: true, actors: [],
  over: (g, t) => { const sw = [0, 1, 2, 3].map((i) => { const u = clamp((t - (3 - i) * 0.3) / 0.9) /* (the right-hand rope first: the ropes never cross) */, top: P2 = [260 + i * 170, 120], ang = lerp(-0.9, 0.7, ease(u)), L = 900 + 60 * i; return { i, u, top, ang, x: top[0] + Math.sin(ang) * L, y: top[1] + Math.cos(ang) * L }; });
    for (const q of sw) { g.strokeStyle = INK; g.lineWidth = 11; g.beginPath(); g.moveTo(q.top[0], q.top[1]); g.lineTo(q.x, q.y); g.stroke(); g.strokeStyle = "#c9b48a"; g.lineWidth = 6; g.stroke(); }      // (the ropes first: never over a face)
    for (const q of sw) { if (q.u <= 0) continue; g.save(); g.translate(q.x, q.y); g.rotate(-q.ang * 0.4); g.scale(0.45, 0.45); g.translate(-C2HOLD[0], -C2HOLD[1]); bodyFrontQuick(new Pen(g), q.i, t); g.restore(); } } };

// ---- c3 (27.6-29.4): they cheer: hats flung into the air, pistols fired upwards with a bang and a puff ----
// (the hats and the smoke behind the heads: drawn before the figures, so a hat flies over no eye (the reviewer 28 Nov))
const c3: Shot = { ...c1, drift: [1.08, 1.0, 0, 0],
  actors: [...C1.map((q, i): Actor => ({ o: crew(120 + i), h: 1.6 + 0.25 * rnd(i, 3), at: () => q, lift: (t) => 0.05 * (1 - Math.cos(2 * (t * 4.5 + i))), f: (t) => stand({ cheer: 1, expr: "laugh", facing: q[0] > -1.6 ? -1 : 1, mode: "march", phase: t * 3 + i }) })),
    { o: GUNNER, h: 1.78, at: still(-1.4, -0.9), sharp: true, f: () => stand({ cheer: 1, expr: "laugh", facing: -1 }), hold: (p, h, t) => { for (const hh of [h[1]]) { p.poly([[hh[0] - 8, hh[1]], [hh[0] + 8, hh[1]], [hh[0] + 10, hh[1] - 90], [hh[0] - 4, hh[1] - 96]], "#4a3a2a", 5); } } }],
  over: undefined,
  under: (g, t) => { const q = proj("c1", [-1.4, -0.9, 2.2]);
    [0.2, 0.7, 1.2].forEach((a, j) => { const u = (t - a) / 0.5; if (u > 0 && u < 1) { smoke(g, q[0] + (j - 1) * 120, q[1] - 60 * u, u, 60); if (u < 0.2) { g.save(); g.translate(q[0] + (j - 1) * 120, q[1]); const p = new Pen(g); g.scale(0.5, 0.5); fxBurstC(p, u / 0.2); g.restore(); } } });
    ["#2a4f9a", "#c42a2e", "#2f7a4a", "#d9a441"].forEach((c, j) => { const u = clamp((t - 0.1 * j) / 1.4); hatFly(g, 200 + j * 230 + 40 * Math.sin(u * 6), 1100 - 1300 * u + 1100 * u * u, u * 8, c); }); } };

// ---- c4 (29.4-31.0): the young pirate staggers in with a keg and sets it down; the rum pirate knocks its lid in with a belaying pin ----
// (the keg in the boy's arms, lowered and let drop the last bit in front of his feet: it never leaves his hands by a jump; the pin held low,
//  swung down onto the lid it hits; the rum pirate's mug in his other hand and the gunner's in his all through (the reviewer 28 Nov: the keg
//  jumped from his arms to the deck, the pin crossed his face, the bang came without a touch, the pin turned into a mug, a mug appeared))
const C4B = frameOf("c4", -0.15, 0.7, 1.48), C4R = frameOf("c4", -0.25, 0.2, 1.62);
const c4keg = (t: number): P2 => [300, lerp(900, 1060, ease((t - 0.5) / 0.2))];      // (carried low at his hips, below his face (v4 check: at chest height it covered his mouth))
const C4LID: P2 = [300, 1060 - 0.9 * 220];
const c4pin = (t: number): { h: P2; a: number } => { const lid = toDes(C4R, toPic(C4B, C4LID)), A = 110, R = (A * Math.PI) / 180, hit: P2 = [lid[0] - 130 * Math.sin(R), lid[1] + 130 * Math.cos(R)], rest: P2 = [450, 690];
  if (t < 0.7) return { h: rest, a: 15 }; if (t < 0.8) { const u = ease((t - 0.7) / 0.1); return { h: [lerp(rest[0], hit[0], u), lerp(rest[1], hit[1], u)], a: lerp(15, A, u) }; } return { h: hit, a: A }; };
const c4: Shot = { id: "c4", blur: 2.5, focus: 2.3, drift: [1.0, 1.06, 0, 0], tint: DK, moon: true,
  actors: [{ o: YOUNG, h: 1.48, at: (t) => [lerp(-1.0, -0.15, ease(t / 0.5)), lerp(1.3, 0.7, ease(t / 0.5))], sharp: true, rot: (t) => (t < 0.5 ? 6 * Math.sin(t * 20) * (1 - ease(t / 0.5)) : 0),
      f: (t) => { const k = c4keg(t), rel = ease((t - 0.72) / 0.12), L: P2 = [lerp(k[0] - 116, 200, rel), lerp(k[1] - 100, 700, rel)], Rr: P2 = [lerp(k[0] + 116, 400, rel), lerp(k[1] - 100, 700, rel)];      // (on the keg's sides, at its widest)
        return stand({ mode: t < 0.5 ? "march" : "stand", phase: t * 4, expr: t < 0.7 ? "pained" : t > 0.8 && t < 0.95 ? "shock" : "relief", facing: -1, reachL: L, reachR: Rr, reachFront: true }); },
      hold: (p, h, t) => { keg(p, c4keg(t), 220, t > 0.8 ? 1 : 0); fist(p, h[0]); fist(p, h[1]); } },
    { o: RUM, h: 1.62, at: still(-0.25, 0.2), sharp: true, f: (t) => stand({ facing: 1, expr: t < 0.8 ? "grin" : "laugh", reachR: c4pin(t).h, reachL: [140, 560] }), hold: (p, h, t) => { pin(p, h[1], c4pin(t).a); fist(p, h[1]); mug(p, h[0], -20, true, 0.5); } },
    { o: GUNNER, h: 1.78, at: still(0.8, 0.3), sharp: true, f: () => stand({ facing: -1, expr: "grin", reachL: [300, 600] }), hold: (p, h) => mug(p, h[0], -10, true, 0.5) }],
  over: (g, t) => { const lid = toPic(C4B, C4LID);
    // (no landing puff under the keg: its two pale ovals read as feet)
    if (t > 0.8 && t < 0.95) { g.save(); g.translate(lid[0], lid[1]); const p = new Pen(g); g.scale(0.5, 0.5); fxBurstC(p, (t - 0.8) / 0.15); g.restore(); } } };

// ---- c5 (31.0-32.6): a pile of empty bottles topples with a clink; the pirates drop asleep one after another, slumped where they stood, snoring ----
// (each sits down on the deck where he stood, his head dropping to one side (the reviewer 28 Nov: lying, they hung in the air over their
//  shadows and their legs went through other bodies); only those standing inside the picture)
const C5 = crowdPlaces(10, -3.3, -0.6, -1.8, 0.5, 91).filter((q) => { const x = proj("c1", [q[0], q[1], 0])[0]; return x > 140 && x < 940; });
const c5: Shot = { id: "c1", blur: 2.5, focus: 2.8, drift: [1.08, 1.0, 0, 20], tint: "rgba(8,14,40,0.2)", moon: true,
  actors: C5.map((q, i): Actor => { const t0 = 0.15 * i; return { o: crew(140 + i), h: 1.6 + 0.25 * rnd(i, 3), at: () => q, rot: (t) => 6 * Math.sin(t * 5 + i) * clamp(1 - (t - t0) / 0.12),
    f: (t) => { const sd = i % 2 ? 1 : -1, k = ease((t - t0) / 0.27); return t < t0 ? stand({ expr: "dazed", facing: sd, mode: "stand" }) : stand({ mode: "sit", sitK: k, expr: k < 0.5 ? "dazed" : "smile_closed", facing: sd, headTilt: sd * 20 * ease((t - t0) / 0.35) }); } }; }),
  extraZones: () => [[200, 1440, 820, 1800]], over: (g, t) => { const b = proj("c1", [-0.1, 0.3, 0]); for (let i = 0; i < 9; i++) { const fall = clamp((t - 0.05 * i) / 0.4), row = Math.floor(i / 3), col = i % 3, x = b[0] - 90 + col * 70 + (row % 2) * 30 + fall * (i - 4) * 35, y = b[1] - row * 110 + fall * row * 110;
      g.save(); g.translate(x, y); g.rotate(fall * (i % 2 ? 1.4 : -1.4)); bottle(new Pen(g), [0, 0], 0); g.restore(); }      // (the bottles on the open deck in front of them all, where they are seen to topple, never over a face; no word over them)
  },
  under: (g, t) => { C5.forEach((q, i) => { const t1 = 0.15 * i + 0.3; if (t > t1) { const hh = 1.6 + 0.25 * rnd(i, 3), h = proj("c1", [q[0], q[1], 0.86 * hh]); zzz(g, h[0] + (i % 2 ? 30 : -30), h[1], t + i * 0.3, 0.8, clamp((t - t1) / 0.25)); } }); } };      // (behind every figure: never over a face)

// ---- c6 (32.6-34.0): dawn: the sun up over the sea; the sleepers in heaps; a gull lands on one sleeping head ----
// (the sleepers sit slumped asleep in a heap in front of the mast and clear of the bell post: lying, they were longer than the deck in the picture,
//  and behind the post and the mast they were drawn over them)
const C6: [number, number, number][] = [[1.2, -0.2, 1], [0.4, 1.0, -1], [0.8, 1.0, 1], [1.2, 0.6, -1], [1.6, 0.2, 1]];
const c6Head = (q: [number, number, number], k = 0.62): P2 => { const f = proj("c6", [q[0], q[1], 0]), hp = f[1] - proj("c6", [q[0], q[1], 1.65])[1]; return [f[0] + q[2] * 0.04 * hp, f[1] - k * hp]; };
const c6: Shot = { id: "c6", blur: 2, focus: 3.4, drift: [1.0, 1.08, 0, 0],
  actors: C6.map((q, i): Actor => ({ o: crew(160 + i), h: 1.65, at: () => [q[0], q[1]], f: (t) => stand({ mode: "sit", expr: "smile_closed", facing: q[2] as 1 | -1, headTilt: q[2] * (14 + 3 * Math.sin(t * 2 + i)) }) })),
  under: (g, t) => { const y = lerp(760, 560, ease(t / 1.4)); g.save(); g.fillStyle = "rgba(255,214,140,0.9)"; g.beginPath(); g.arc(860, y, 70, 0, 7); g.fill(); g.restore(); },
  over: (g, t) => { C6.forEach((qq, i) => { if (i === 3 && t > 0.6) return; const h = c6Head(qq, 0.7); zzz(g, h[0], h[1], t + i * 0.4, 0.7); });
    const q = c6Head(C6[3], 0.66), u = ease(t / 0.8), x = lerp(-80, q[0], u), y = lerp(200, q[1] - 20, u) - (u < 1 ? 160 * Math.sin(u * Math.PI) : 0); gull(g, x, y, u < 1 ? Math.abs(Math.sin(t * 14)) : 0.1, 1.1); } };      // (the gull over the z's)

// ---- c7 (34.0-35.2): a navy warship comes out of the mist, its guns run out ----
const c7: Shot = { id: "c7", blur: 0.8, drift: [1.0, 1.12, 0, 40], actors: [],
  over: (g, t) => { const a = 0.55 * (1 - ease(t / 1.2)); g.fillStyle = `rgba(232,234,238,${a})`; g.fillRect(0, 0, W_, H_); } };

// ---- c8 (35.2-36.6): close: sleepers; one hugs his mug like a teddy; one wakes and sees everything twice ----
const c8: Shot = { id: "c8", blur: 2.5, focus: 1.9, drift: [1.04, 1.0, 0, 0],
  actors: [{ o: RUM, h: 1.62, at: still(1.6, -1.85), rot: () => 80, sharp: true, f: () => stand({ mode: "fall", expr: "smile_closed", facing: 1, reachR: [335, 590], reachL: [265, 590] }), hold: (p, h) => mug(p, [300, 640], 0, false), fx: (p, t) => { p.g.save(); p.g.translate(0, 0); p.g.restore(); } },
    { o: crew(180), h: 1.7, at: still(0.0, -1.4), sharp: true, f: (t) => stand({ mode: "sit", expr: t < 0.6 ? "smile_closed" : "dazed", facing: -1, headTilt: t < 0.6 ? 10 : 10 * Math.sin((t - 0.6) * 6) }) }],
  // (he wakes dazed, his head rolling: no copy of the picture drawn over him (the reviewer 28 Nov: a double ghost head and a seam))
  over: (g, t) => { zzz(g, 970, 820, t, 0.8); } };      // (to the right of the rum pirate's head, rising clear of the waking man's face)

// ---- c9 (36.6-37.9): a pirate gets up, wobbles round in a circle and topples head first into a barrel, his boots sticking out and kicking ----
// (the barrel by the rail, its lantern out at dawn; the camera is level with its rim: below the rim he is inside it (the reviewer 28 Nov: a straight cut wider than the barrel, legs out of the right edge))
const BAR9: [number, number] = [-0.34, -1.74], S9: [number, number] = [0.75, -1.75];
const c9at = (t: number): [number, number] => [S9[0] + 0.1 * Math.sin(Math.min(t, 0.7) * 7), S9[1] - 0.06 + 0.06 * Math.cos(Math.min(t, 0.7) * 7)];
// (its own camera, c8's tipped up: in c8's the dive went out of the top of the picture; the barrel's inside measured on its plate)
const C9F0 = frameOf("c9", c9at(0.7)[0], c9at(0.7)[1], 1.7), C9KB = frameOf("c9", BAR9[0], BAR9[1], 1.7).k, C9IN = { x0: 684, x1: 896, y: 1094, cx: 790 };
const C9TIP: P2 = [300, 100];      // (his two hands together above his head: the point he dives about)
const c9opts = (t: number, u: number, h0: P2[]): FrontOpts => stand({ mode: "march", phase: 2.1 + (t - 0.7) * 9, expr: "dazed", facing: 1, reachFront: false,
  reachL: [lerp(h0[0][0], C9TIP[0] - 18, ease(u / 0.3)), lerp(h0[0][1], C9TIP[1], ease(u / 0.3))], reachR: [lerp(h0[1][0], C9TIP[0] + 18, ease(u / 0.3)), lerp(h0[1][1], C9TIP[1], ease(u / 0.3))] });
const c9: Shot = { id: "c9", blur: 2.5, focus: 2.2, drift: [1.0, 1.05, 0, 0],
  actors: [{ o: crew(181), h: 1.7, sharp: true, at: (t) => c9at(t), lift: (t) => (t < 0.7 ? 0 : -1), rot: (t) => (t < 0.7 ? 14 * Math.sin(t * 9) : 0),
    clip: (t) => (t < 0.7 ? null : [[0, 0], [1, 0], [0, 1]]),      // (from 0.7 he is drawn by over(), on the dive's own path)
    f: (t) => stand({ mode: "march", phase: t * 3, expr: "dazed", facing: 1 }), fx: (p, t) => { if (t < 0.7) { p.g.save(); p.g.globalAlpha = 1 - clamp((t - 0.55) / 0.15); fxStars(p, t % 1); p.g.restore(); } } }],
  over: (g, t) => { if (t < 0.7) return; const u = ease((t - 0.7) / 0.3), sk = ease((t - 1.0) / 0.25), k = lerp(C9F0.k, C9KB, u), p0 = toPic(C9F0, C9TIP);
    const h0 = handsOf(crew(181), stand({ mode: "march", phase: 2.1, expr: "dazed", facing: 1 }));
    const x = lerp(p0[0], C9IN.cx, u), y = lerp(p0[1], C9IN.y, u) - 240 * k * Math.sin(Math.PI * u) + sk * 540 * C9KB;
    g.save(); g.beginPath(); if (u < 0.999) { g.rect(-400, -400, 1880, 2720); g.rect(C9IN.x0, C9IN.y, C9IN.x1 - C9IN.x0, 2000); g.clip("evenodd"); } else { g.rect(-400, -400, 1880, C9IN.y + 400); g.clip(); }      // (hidden inside the barrel; once over its mouth, all below the rim)
    g.translate(x, y); g.rotate((180 * u * Math.PI) / 180); g.scale(k, k); g.translate(-C9TIP[0], -C9TIP[1]);
    bodyFront(new Pen(g), crew(181), c9opts(t, u, h0)); g.restore(); } };

// ---- c10 (37.9-39.7): "Wake up! Warship!": the young pirate drops his telescope, jumps for the bell rope and rings it; everyone sits bolt upright ----
// (the rope hangs from the bell all through; his hand goes up to it as the telescope falls to the deck, then he jumps and hangs on it (the
//  reviewer 28 Nov: the telescope vanished, the rope appeared and he jumped 130 px, all on one frame))
const C10AT: [number, number] = [2.38, -0.8], C10Y = frameOf("c10", C10AT[0], C10AT[1], 1.48), C10BELL = proj("c10", BELL), C10L = 430;
const c10b = (toD: (q: P2) => P2): P2 => toD([C10BELL[0], C10BELL[1]]);      // (the bell in his design space, as he bobs)
const c10pull = (t: number) => (t < 0.45 ? 0 : 0.5 - 0.5 * Math.cos((t - 0.45) * 14));
const c10: Shot = { id: "c10", blur: 2.5, focus: 2.4, drift: [1.0, 1.05, -10, 0],
  actors: [{ o: YOUNG, h: 1.48, at: () => C10AT, sharp: true, talk: (t) => talkOf(["w13"], t + 37.9),
    f: (t) => { const u = ease((t - 0.25) / 0.2), b = toDes(C10Y, [C10BELL[0], C10BELL[1]]), gy = b[1] + 200 + 70 * c10pull(t), v = ease((t - 0.2) / 0.25);
      return stand({ expr: "shock", facing: 1, reachR: t < 0.2 ? [lerp(420, 440, ease(t / 0.2)), lerp(400, 330, ease(t / 0.2))] : [lerp(440, 400, v), lerp(330, 640, v)], reachL: [lerp(200, b[0], u), lerp(640, gy, u)], reachFront: false }); },
    hold: (p, h, t, toD) => { if (t < 0.2) telescope(p, h[1], -60 + 40 * ease(t / 0.2));
      const b = c10b(toD), hand = t < 0.45 ? null : h[0], end = b[1] + C10L + (hand ? hand[1] - (b[1] + 200) : 0);
      const pts: P2[] = [b, [b[0], end]]; p.stroke(pts, 16, INK); p.stroke(pts, 9, "#c9b48a"); fist(p, h[0]); },      // (his hand over the rope all the way in)
    fx: (p, t, toD) => { if (t < 0.45) return; const b = c10b(toD), u = ((t - 0.45) * 14 / Math.PI) % 2; if (u > 0.6 && u < 1.6) { const v = (u - 0.6); p.g.globalAlpha = Math.sin(Math.PI * v); for (const r of [90, 140]) p.arc(b[0], b[1] - 40, r + 40 * v, r + 40 * v, 200, 340, 9, "#ffe9a8"); p.g.globalAlpha = 1; } } },
    ...([[1.0, -0.4], [0.2, 0.2], [1.6, 0.6], [-0.4, -0.66]] as [number, number][]).map((q, i): Actor => ({ o: crew(190 + i), h: 1.65,      /* (all out of the picture: two sat up with half a face at the right edge) */ at: () => q, rot: (t) => (t < 0.7 + 0.1 * i ? 80 : 80 * (1 - ease((t - 0.7 - 0.1 * i) / 0.15))),
      f: (t) => (t < 0.7 + 0.1 * i ? stand({ mode: "fall", expr: "smile_closed", facing: 1 }) : stand({ mode: "sit", expr: "shock", facing: 1 })) }))],
  // (he tosses the telescope aside: it flies out of the picture to the right, turning; it never lies cut by the picture's edge)
  over: (g, t) => { if (t < 0.2 || t > 0.6) return; const a = toPic(C10Y, [440, 330]), dt = t - 0.2, u = dt / 0.4, x = a[0] + 600 * dt, y = a[1] - 4200 * dt + 1500 * dt * dt;      /* (tossed up and out through the top, seen over 5-6 frames, never coming back in) */
    g.save(); g.translate(x, y); g.scale(C10Y.k, C10Y.k); telescope(new Pen(g), [0, 0], -20 + 400 * u); g.restore(); } };

// ---- c11 (39.7-41.6): low: Roberts pulls down his hat brim, sets his teacup on the rail beside him, draws his cutlass ----
// (the cup goes from his left hand onto the rail where his hand puts it, the same size; the right hand from the brim down, then to the hilt
//  (the reviewer 28 Nov: the cup jumped to the left edge and shrank))
const C11R = frameOf("c11", 1.2, -1.65, 1.86), C11RAIL = proj("c11", [1.3, -2.2, 0.8]), C11CUP: P2 = toDes(C11R, [C11RAIL[0], C11RAIL[1]]);
const c11: Shot = { id: "c11", blur: 2, focus: 1.8, drift: [1.0, 1.08, 0, 30],
  actors: [{ o: ROBERTS, h: 1.86, at: still(1.2, -1.65), sharp: true, f: (t) => { const put = ease((t - 0.5) / 0.35), back = ease((t - 0.95) / 0.3), down = ease((t - 0.5) / 0.3), draw = ease((t - 1.1) / 0.35);
      return stand({ facing: -1, expr: "stern", headTilt: 8 * (1 - ease((t - 0.42) / 0.3)),
        reachR: t < 1.1 ? [lerp(455, 470, down), lerp(265, 620, down)] : [lerp(470, 520, draw), lerp(620, 300, draw)],
        reachL: [230, 520], reachFront: true }); },      // (his tea kept in his hand while he draws: c13 sees it jolted out of it)
    hold: (p, h, t) => { teacup(p, h[0]); if (t > 1.1) cutlass(p, h[1], lerp(150, 20, ease((t - 1.1) / 0.35))); } }] };

// ---- c12 (41.6-42.7): the warship's broadside: flashes along her side, smoke, splashes in the sea; no hit seen ----
const c12: Shot = { id: "c7", blur: 0.8, drift: [1.12, 1.18, 0, 40], actors: [],
  over: (g, t) => { for (let i = 0; i < 6; i++) { const a = 0.08 * i, u = (t - a) / 0.6, x = 250 + i * 110, y = 980; if (u <= 0) continue; if (u < 0.15) { g.save(); g.translate(x, y); const p = new Pen(g); g.scale(0.6, 0.6); fxBurstC(p, u / 0.15, "#fff0b0"); g.restore(); } smoke(g, x, y - 30 * u, Math.min(1, u), 70); }
    for (let i = 0; i < 4; i++) { const u = (t - 0.35 - 0.1 * i) / 0.4; if (u > 0 && u < 1) splash(g, 180 + i * 230, 1340, u); } } };

// ---- c13 (42.7-43.8): Roberts' silhouette in the smoke; his teacup on the rail rattles and falls ----
const c13: Shot = { id: "c11", blur: 3, focus: 1.8, drift: [1.08, 1.12, 0, 30],
  // (a silhouette: all of him dark, the smoke drifting behind him, never over his head; the cup on the rail where he put it in c11, its size)
  actors: [{ o: { ...ROBERTS, jacket: "#1c1820", pants: "#1c1820", buttons: "#1c1820", skin: "#26222c", moustache: "#1c1820", sash: "#1c1820" }, h: 1.86, at: still(1.2, -1.65), sharp: true, f: (t) => stand({ facing: -1, expr: "stern", back: true, reachR: [520, 300], reachL: [150, 520] }),      // (the cup in the hand on the open side of the picture)
    hold: (p, h, t) => { cutlass(p, h[1], 20); if (t < 0.45) teacup(p, [h[0][0], h[0][1] + 4]); fist(p, h[0]); } }],
  under: (g, t) => { g.fillStyle = "rgba(200,200,205,0.55)"; g.fillRect(0, 0, W_, H_); smoke(g, 260, 700, 0.6 + 0.3 * t, 260, "rgba(235,235,238,"); smoke(g, 860, 900, 0.5 + 0.3 * t, 220, "rgba(235,235,238,"); },
  over: (g, t) => { smoke(g, 540 + 80 * t, 1820, 0.5 + 0.3 * t, 200, "rgba(235,235,238,");
    if (t < 0.45) return; const cupAt = (tt: number) => { const u = clamp((tt - 0.45) / 0.5), c0 = toPic(C11R, [150, 524]); return { x: c0[0] - 60 * u, y: c0[1] + 900 * u * u, a: -u * 2.2 }; };
    const c = cupAt(t), k = C11R.k; g.save(); g.translate(c.x, c.y); g.rotate(c.a); g.scale(k, k); teacup(new Pen(g), [0, 0], 0); g.restore();      // (out of his hand: it tips and falls)
    { const hd = toPic(C11R, [150, 520]); g.save(); g.translate(hd[0], hd[1]); g.scale(k, k); fist(new Pen(g), [0, 0]); g.restore(); }      // (his hand stays where it held the saucer)
    for (let n = 0; n < 7; n++) { const ts = 0.56 + 0.025 * n; if (t < ts) continue; const c1 = cupAt(ts), side = n % 2 ? 0.6 : 1, rim: P2 = [c1.x + Math.cos(c1.a) * -side * 22 * k - Math.sin(c1.a) * -40 * k, c1.y + Math.sin(c1.a) * -side * 22 * k + Math.cos(c1.a) * -40 * k];
      const dt = t - ts, x = rim[0] + (-120 - 50 * side) * dt, y = rim[1] + (7200 * (ts - 0.45) - 40) * dt + 3600 * dt * dt; if (dt > 0.45) continue;      // (spilt from the rim with the cup's own speed: they fall with it)      // (each drop leaves the rim as the cup tips, then falls)
      g.save(); g.globalAlpha = 1 - dt / 0.45; g.fillStyle = "#9a5a2a"; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, 7 * k, 9 * k, 0, 0, 7); g.fill(); g.stroke(); g.restore(); } } };

// ---- c14 (43.8-45.0): back to the party at the start: the barrel's lantern lit again ----
const c14: Shot = { ...a1, drift: [1.12, 1.06, 0, -20] };
// ---- c15 (45.0-46.0): close: Roberts turns to us and winks (the loop cuts to the first frame) ----
const c15: Shot = { id: "a2", blur: 3, focus: 3, drift: [1.12, 1.18, 0, -60],
  actors: [{ o: ROBERTS, h: 1.86, at: still(-0.96, -1.36), sharp: true, f: (t) => stand({ facing: 0, expr: t > 0.5 && t < 0.8 ? "smile_closed" : "smile", look: 0, reachR: [420, 560] }), hold: (p, h) => teacup(p, h[1], 0.4) }] };

const SHOTS: Shot[] = [a1, a2, a3, a4, a5, a6, a7, b1, b2, b3, b4, b5, b6, b7, b8, b9, b10, b11, c1, c2, c3, c4, c5, c6, c7, c8, c9, c10, c11, c12, c13, c14, c15];
/** the shot's timing: a5 (the black) sits between a4 and a6 (4.8-6.0) though it has no plate of its own */
const TIMES: [string, number, number][] = [["a1", 0, 1.2], ["a2", 1.2, 2.4], ["a3", 2.4, 3.6], ["a4", 3.6, 4.8], ["a5", 4.8, 6.0], ["a6", 6.0, 7.4], ["a7", 7.4, 8.8],
  ["b1", 8.8, 10.3], ["b2", 10.3, 11.7], ["b3", 11.7, 13.0], ["b4", 13.0, 14.0], ["b5", 14.0, 15.6], ["b6", 15.6, 17.2], ["b7", 17.2, 18.9], ["b8", 18.9, 20.6], ["b9", 20.6, 22.0], ["b10", 22.0, 23.3], ["b11", 23.3, 24.3],
  ["c1", 24.3, 25.8], ["c2", 25.8, 27.6], ["c3", 27.6, 29.4], ["c4", 29.4, 31.0], ["c5", 31.0, 32.6], ["c6", 32.6, 34.0], ["c7", 34.0, 35.2], ["c8", 35.2, 36.6], ["c9", 36.6, 37.9], ["c10", 37.9, 39.7], ["c11", 39.7, 41.6], ["c12", 41.6, 42.7], ["c13", 42.7, 43.8], ["c14", 43.8, 45.0], ["c15", 45.0, 46.0]];
export const ROBERTS_EMU_S = 46.0;
export const RobertsFilm: React.FC = () => { const T = useT(), i = Math.max(0, TIMES.findIndex(([, a, b]) => T >= a && T < b)), [, t0, t1] = TIMES[i], shot = SHOTS[i];
  const spec = { ...(SPECS.find((s) => s.id === shot.id) ?? SPECS[0]), t0, t1 };
  return <><ShotView shot={shot} spec={spec} t={T - t0} words={WORDS} T={T} /><Audio src={staticFile("craft/roberts-emu.wav")} /></>; };
