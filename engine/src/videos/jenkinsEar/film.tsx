// The War of Jenkins' Ear 1739 in the Emu look: the film. Our own Blender plates (public/jenkinsEar; blender/deck/jenkins_set.py), the Emu toon
// cast over them, every prop drawn here or in props.ts. Script granskning/manus-batch-3/04-jenkins-ear.md with the reviewer's decision
// 04-jenkins-ear-beslut.md (line 16 "Disease killed far more of them than the fighting."; faces in the second half: the medal maker, the
// young sailor's grin dropping, the old Member at the map; no warning shot in shot 2; the Spanish flag comes down in shot 11, no white flag).
// Nothing of the injury is shown: the sword is half drawn, then we cut to the sea. The jar is cloudy brine, never a clear ear, under a card
// that reads THE STORY GOES, and it is never near a face. Admiral Vernon is not drawn. No bodies anywhere.
import React from "react";
import { Audio, staticFile, getInputProps } from "remotion";
import { Pen, LAST_HEAD, LAST_ARMS, LAST_ELBOWS, armPath, mix, type FrontOpts, type Outfit } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, type Shot, type Actor, type P2, type V3 } from "./engine";
import { WORDS, END, talkOf, JENKINS, JENKINS38, SPANIARD, MEMBER, SAILOR, SELLER, MAKER, COFFEE1, COFFEE2, GUARD1, GUARD2, GUARD3, TOWN1, TOWN2, TOWN3, JKH, SPH, MBH, SAH, SEH, MKH, C1H, C2H, GH, T1H, T2H, T3H } from "./cast";
import * as K from "./props";

const LOG = (() => { try { return !!(getInputProps() as { armlog?: boolean }).armlog; } catch { return false; } })();
const J0 = 42000, LR = J0, CS = J0 + 400, DK = J0 + 600, CF = J0 + 800, CR = J0 + 1000, HF = J0 + 1400, MT = J0 + 1700, WS = J0 + 1900, QZ = 1.4;
const L0 = 2.3, INK = K.INK, SKIN = "#f0c8a8", NAVY = "#22304e", SHIRT = "#d8d2c0";
type G = CanvasRenderingContext2D;
const T0: Record<string, number> = Object.fromEntries(SPECS.map((q) => [q.id, q.t0]));
const stand = (o: Partial<FrontOpts> = {}): FrontOpts => ({ mode: "stand", light: L0, armKeep: true, elbow: true, reachFront: true, ...o } as FrontOpts);
const still = (x: number, y: number) => () => [x, y] as [number, number];
const P = (id: string, q: V3): P2 => { const v = proj(id, q); return [v[0], v[1]]; };
const pxm = (id: string, q: V3) => proj(id, q)[1] - proj(id, [q[0], q[1], q[2] + 1])[1];
const pxx = (id: string, q: V3) => Math.hypot(P(id, [q[0] + 0.5, q[1], q[2]])[0] - P(id, [q[0] - 0.5, q[1], q[2]])[0], P(id, [q[0] + 0.5, q[1], q[2]])[1] - P(id, [q[0] - 0.5, q[1], q[2]])[1]);
const pulse = (t: number, at: number, len = 0.25) => Math.sin(Math.PI * clamp((t - at) / len));
const lerp2 = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const person = (o: Outfit, h: number, seed: number, z: number, at: (t: number) => [number, number], f: (t: number) => FrontOpts, x: Partial<Actor> = {}): Actor => ({ o, h, seed, sharp: true, at, f, lift: () => z, floor: () => z, ...x });
/** a picture point in a still figure's own design units (the engine's placing: feet at the floor point, 835 units to its height) */
const toDes = (id: string, x: number, y: number, fl: number, h: number, q: P2): P2 => { const ft = P(id, [x, y, fl]), k = (ft[1] - P(id, [x, y, fl + h])[1]) / 835; return [(q[0] - ft[0]) / k + 300, (q[1] - ft[1]) / k + 985]; };
const HANG_R: P2 = [372, 690], HANG_L: P2 = [228, 690];
let CUR_ID = "";
const ends = (tag: string, t: number, pts: P2[]) => { if (!LOG) return; const hd = LAST_HEAD, m: P2 = [hd.x, hd.y + 0.45 * hd.b], r = Math.max(hd.a, hd.b), d = Math.min(...pts.map((q) => Math.hypot(q[0] - m[0], q[1] - m[1]))) / r;
  console.log("ARMLOG " + JSON.stringify({ id: CUR_ID, t: Math.round(t * 1000) / 1000, tag: "held-" + tag, handMouth: Math.round(d * 100) / 100, head: [Math.round(hd.x), Math.round(hd.y), Math.round(hd.a), Math.round(hd.b)] })); };
const start = (id: string, fn?: (g: G, t: number) => void) => (g: G, t: number) => { CUR_ID = id; REP = []; fn?.(g, t); };
type Rep = { m: [number, number, number, number, number, number]; draw: (p: Pen) => void };
let REP: Rep[] = [];
const fromD = (toD: (q: P2) => P2): Rep["m"] => { const o = toD([0, 0]), a = toD([1, 0]), b = toD([0, 1]), M00 = a[0] - o[0], M01 = b[0] - o[0], M10 = a[1] - o[1], M11 = b[1] - o[1], det = M00 * M11 - M01 * M10;
  const i00 = M11 / det, i01 = -M01 / det, i10 = -M10 / det, i11 = M00 / det; return [i00, i10, i01, i11, -(i00 * o[0] + i01 * o[1]), -(i10 * o[0] + i11 * o[1])]; };
const replay = (g: G) => { for (const r of REP) { g.save(); g.transform(...r.m); r.draw(new Pen(g)); g.restore(); } REP = []; };
const armsOver = (o: Outfit, which: [boolean, boolean] = [true, true]) => { const arms = LAST_ARMS.map((a) => a.map((q) => [q[0], q[1]] as P2)), el = LAST_ELBOWS.slice(), u = LAST_HEAD.a / 50, col = mix(o.jacket, "#1b1420", 0.5);
  return (pp: Pen) => arms.forEach((a, i) => { if (which[i]) { pp.stroke(armPath(a, el[i]), 9 * u, "#e9e6f2"); pp.stroke(armPath(a, el[i]), 5.2 * u, col); pp.dot(a[2][0], a[2][1], 15); } }); };
/** a table drawn over the figures behind it: its top and its front, from its world box */
const table = (g: G, id: string, x0: number, x1: number, y0: number, y1: number, h: number, top: string, front: string, inlay: string | null = null) => { const T = [P(id, [x0, y1, h]), P(id, [x1, y1, h]), P(id, [x1, y0, h]), P(id, [x0, y0, h])], F = [P(id, [x0, y0, h]), P(id, [x1, y0, h]), P(id, [x1, y0, 0]), P(id, [x0, y0, 0])], lw = Math.max(4, pxm(id, [(x0 + x1) / 2, y0, h]) * 0.012);
  K.poly(g, F, front, lw); K.poly(g, T, top, lw); if (inlay) { const ti = (a: number, b: number): P2 => lerp2(lerp2(T[0], T[1], a), lerp2(T[3], T[2], a), b); K.poly(g, [ti(0.06, 0.12), ti(0.94, 0.12), ti(0.94, 0.88), ti(0.06, 0.88)], inlay, lw * 0.6); } return T; };

// ---- the cast's own parts, drawn by the film ----
type HD = { x: number; y: number; a: number; b: number };
/** a full wig's side curls: rolls from the temples down to the shoulders on both sides of the face; they turn with the head about the chin */
const curls = (col: string, tilt: (t: number) => number, rows = 4) => (p: Pen, t: number) => { const hd: HD = { x: LAST_HEAD.x, y: LAST_HEAD.y, a: LAST_HEAD.a, b: LAST_HEAD.b }, g = p.g, chin = hd.y + hd.b; g.save(); g.translate(hd.x, chin); g.rotate((tilt(t) * Math.PI) / 180); g.translate(-hd.x, -chin);
  for (const sd of [-1, 1]) for (let i = rows - 1; i >= 0; i--) K.ell(g, [hd.x + sd * hd.a * (1.03 + 0.04 * i), hd.y + hd.b * (0.02 + 0.34 * i)], hd.a * 0.2, hd.b * 0.2, col, 4.5); g.restore(); };
/** Jenkins' tarred pigtail: drawn before his body, so that only its end shows past his head, on the side away from where he looks */
const pigtail = (p: Pen, hd: HD, side: number) => { const g = p.g, a: P2 = [hd.x + side * hd.a * 0.5, hd.y + hd.b * 0.5], b: P2 = [hd.x + side * hd.a * 1.2, hd.y + hd.b * 0.9], c: P2 = [hd.x + side * hd.a * 1.2, hd.y + hd.b * 1.5];
  for (const [w, col] of [[30, INK], [19, "#2a2018"]] as [number, string][]) { g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(b[0], b[1], c[0], c[1]); g.lineCap = "round"; g.lineWidth = w; g.strokeStyle = col; g.stroke(); } K.ell(g, [hd.x + side * hd.a * 1.04, hd.y + hd.b * 0.84], 15, 11, "#a8322e", 4, side * 0.6); };
/** the medal maker's leather apron over his shirt */
const apron = (p: Pen) => { const g = p.g; K.line(g, [[252, 552], [274, 506]], 7, "#6a4226"); K.line(g, [[348, 552], [326, 506]], 7, "#6a4226"); K.poly(g, [[248, 550], [352, 550], [366, 800], [234, 800]], "#8a5a34", 5); K.rrect(g, 272, 640, 56, 44, 5, "#7a4e2c", 4); };
/** a small card on a wall or a sheet: a year, a notice */
const card = (g: G, c: P2, txt: string, h: number, ang = 0, col = "#2a2420", paper = "#f2ecd8", like: string[] = []) => { g.save(); g.translate(c[0], c[1]); g.rotate(ang); g.font = `700 ${Math.round(h * 1.38)}px Georgia, 'Times New Roman', serif`; const w = Math.max(...[txt, ...like].map((q) => g.measureText(q).width)) + h * 1.1;      /* (like: other texts the same card will carry, so that it keeps one width) */ K.rrect(g, -w / 2, -h * 0.95, w, h * 1.9, h * 0.14, paper, Math.max(4, h * 0.09)); K.typed(g, txt, [0, h * 0.06], h, col, 0, "Georgia, 'Times New Roman', serif", 700); g.restore(); };
/** the caption card of the jar's scenes: THE STORY GOES */
const storyCard = (g: G, k = 1, x = 540, h = 50) => { if (k <= 0) return; g.save(); g.globalAlpha = k; card(g, [x, 250], "THE STORY GOES", h, -0.02, "#7a2a1e"); g.restore(); };

// ==== s1 (0-2.4) and s19 (42.4-44.6, the loop): a London riverside: the news seller holds a printed sheet up at his chest: a woodcut of a jar,
//      the word EAR; a gust flaps it; he cries the news. Behind him a warship on the river fires a salute, gun after gun. u is the scene's
//      clock: 0 at the film's first frame ====
const SX: [number, number] = [LR - 0.25, 1.2], WARSHIP: V3 = [LR - 5.6, 150, 0];
const sellerHead = (u: number) => 4 * Math.sin(u * 2.2) + 2.5 * Math.sin(u * 7.1);
const gustOf = (u: number) => Math.sin(u * 9) * Math.exp(-1.6 * Math.abs(u - 0.55)) + Math.sin((u + 1.5) * 9) * Math.exp(-1.6 * Math.abs(u + 1.5)) + 0.22 * Math.sin(u * 4.3);
const riverShot = (id: string, u0: number, drift: Shot["drift"]): Shot => ({ id, drift, capForce: 1600, blur: 2,
  under: start(id, (g, t) => { const u = t + u0, c = P(id, WARSHIP), L = 30 * pxm(id, WARSHIP), y0 = Math.min(1056, P(id, [LR, 8, 0])[1]), yh = P(id, [LR, 4000, 0])[1]; K.crests(g, t + 9, yh + 6, y0, 22, 13, "236,240,236", 0.4);      /* (the quay's edge is at 1069 px) */
    K.ship(g, c, L, t, { masts: 3, furl: true, ports: 8, flag: null, hull: "#6a4a30", fire: (i) => (u - 0.02 - i * 0.14) / 1.1 }); }),
  actors: [person(SELLER, SEH, 61, QZ, still(...SX), (t) => { const u = t + u0; return stand({ facing: 0, look: u < -0.4 ? 0.5 : 0, expr: u < -1.3 ? "smile" : "shout", headTilt: sellerHead(u), reachR: [462, 632 - 6 * pulse(u, 0.35, 0.4)], reachL: lerp2(HANG_L, [150, 606 - 14 * Math.abs(Math.sin(u * 5.2))], ease((u + 1.0) / 0.3)) }); },
    { hold: (p, hands, t) => { const u = t + u0, H = hands[1], c: P2 = [H[0] - 104, H[1] + 16], gust = gustOf(u); K.newsSheet(p.g, c, 230, -0.05 + 0.03 * gust, gust); p.dot(H[0], H[1], 15); p.dot(hands[0][0], hands[0][1], 14); ends("sheet", t, [...hands, [c[0] - 115, c[1] - 156], [c[0] - 57, c[1] - 156], [c[0], c[1] - 156], [c[0] + 115, c[1] - 156]]); } })] });      /* (the sheet in front of his chest, its top a head radius and more under his mouth) */
const s1 = riverShot("s1", 0, [1.08, 1.13, 0, 0]), s19 = riverShot("s19", -(END - T0.s19), [1.12, 1.08, 0, 0]);

// ==== s2 (2.4-4.35): the open sea: a British brig sails; a Spanish sloop cuts across her bow; the brig's sails slacken and she slows ====
const slowInt = (t: number) => { const x = clamp((t - 0.7) / 0.9); return 0.9 * (x * x * x - (x * x * x * x) / 2) + Math.max(0, t - 1.6); };
const s2: Shot = { id: "s2", actors: [], drift: [1.0, 1.05, 0, 0], capForce: 1560, blur: 1.2,
  over: start("s2", (g, t) => { const hor = P("s2", [CS, 6000, 0])[1]; K.crests(g, t, hor + 8, 1920, 46, 17, "244,250,255", 0.5);
    const slow = ease((t - 0.7) / 0.9), bq: V3 = [CS - 15 + 5 * t - 4.4 * slowInt(t), 90, 0]; K.ship(g, P("s2", bq), 30 * pxm("s2", bq), t, { masts: 2, set: 1 - 0.88 * slow, flag: "ensign", hull: "#7a5232" });      // (the brig: her way falls off, her sails hang)
    const sk = ease(t / 1.5), sq: V3 = [CS + 44 - 30 * sk, 112 - 42 * sk, 0]; K.ship(g, P("s2", sq), 22 * pxm("s2", sq), t + 2, { masts: 1, flag: "spain", dir: -1, hull: "#4a4a52", band: "#b8282e" }); }) };      // (the sloop crosses ahead of her)

// ==== s3 (4.35-7.0): the brig's deck: Spanish heads and shoulders rise above the rail one after another; Jenkins spins round, his brows up ====
const JX: [number, number] = [DK - 0.3, 1.5], RAILY = 2.72, BRD: [number, number][] = [[DK - 1.35, 0.3], [DK + 0.45, 0.75], [DK + 1.2, 1.15]];
const railClip = (id: string) => (): P2[] => { const a = P(id, [DK - 4, RAILY, 1.0]), b = P(id, [DK + 4, RAILY, 1.0]), m = (b[1] - a[1]) / (b[0] - a[0]), y = (x: number) => a[1] + m * (x - a[0]); return [[-80, -80], [1160, -80], [1160, y(1160)], [-80, y(-80)]]; };
const jFace = (t: number): -1 | 0 | 1 => (t < 0.5 ? -1 : t < 0.95 ? 1 : t < 1.45 ? -1 : t < 1.9 ? 0 : t < 2.3 ? 1 : 0);
const boarder = (o: Outfit, seed: number, k: number): Actor => person(o, GH, seed, 0, still(BRD[k][0], 2.85), (t) => stand({ facing: BRD[k][0] < JX[0] ? 1 : -1, look: BRD[k][0] < JX[0] ? 0.9 : -0.9, expr: "stern", headTilt: 3 * Math.sin(t * 3 + k) }),
  { lift: (t) => -1.4 + 1.35 * ease((t - BRD[k][1]) / 0.32), floor: () => 6, clip: railClip("s3"), hold: (_p, h, t) => ends("hands", t, h) });
const s3: Shot = { id: "s3", drift: [1.0, 1.05, 0, 0], capForce: 1640, blur: 2, under: start("s3"),
  actors: [boarder(GUARD1, 71, 0), boarder(GUARD2, 72, 1), boarder(GUARD3, 73, 2),
    person(JENKINS, JKH, 64, 0, still(...JX), (t) => { const up = ease((t - 0.5) / 0.2); return stand({ facing: jFace(t), look: jFace(t), expr: t < 0.45 ? "neutral" : "shock", headTilt: 3 * Math.sin(t * 9) * (t > 0.5 ? 1 : 0), reachL: lerp2(HANG_L, [190, 606 + 5 * Math.sin(t * 14)], up), reachR: lerp2(HANG_R, [410, 606 + 5 * Math.sin(t * 14 + 1)], up) }); },
      { lift: (t) => 0.05 * pulse(t, 0.5, 0.26), floor: () => 0, behind: (p, t, hd) => pigtail(p, hd, jFace(t) === 1 ? -1 : 1), hold: (p, h, t) => { p.dot(h[0][0], h[0][1], 14); p.dot(h[1][0], h[1][1], 14); ends("hands", t, h); } })] };

// ==== s4 (7.0-9.55): the Spanish captain holds up a bale's tag and jabs his finger at Jenkins; Jenkins shakes his head, his palms open ====
const CAPX: [number, number] = [DK - 0.43, 1.6], JX2: [number, number] = [DK + 0.43, 1.6], BELT: P2 = [412, 640];
const s4: Shot = { id: "s4", drift: [1.0, 1.05, 0, 0], capForce: 1640, blur: 2, under: start("s4"),
  actors: [person(SPANIARD, SPH, 62, 0, still(...CAPX), (t) => { const jab = pulse(t, 0.9, 0.22) + pulse(t, 1.3, 0.22) + pulse(t, 1.9, 0.22); return stand({ facing: 1, look: 1, expr: t < 0.3 ? "stern" : "shout", headTilt: 4 * Math.sin(t * 5), reachL: [150, 530 + 5 * Math.sin(t * 7)], reachR: [462 + 26 * jab, 506] }); },
      { rot: (t) => 3 * ease((t - 0.5) / 0.4), fx: (p) => K.swordDraw(p.g, BELT, BELT), hold: (p, hands, t) => { const H = hands[0]; K.baleTag(p.g, [H[0], H[1] + 8], 82, 0.25 * Math.sin(t * 6)); p.dot(H[0], H[1], 15); p.dot(hands[1][0], hands[1][1], 14); ends("tag", t, [...hands, [H[0] - 41, H[1] + 30], [H[0] + 41, H[1] + 30]]); } }),      /* (the tag hangs from his raised hand, out to his side) */
    person(JENKINS, JKH, 64, 0, still(...JX2), (t) => { const sh = t > 1.0 && t < 2.2, up = ease((t - 0.8) / 0.25); return stand({ facing: sh ? (Math.sin((t - 1.0) * 13) > 0 ? -1 : 0) : -1, look: -0.9, expr: t < 0.8 ? "nervous" : "stern", headTilt: sh ? 4 * Math.sin((t - 1.0) * 13) : -3, reachL: lerp2(HANG_L, [182, 600], up), reachR: lerp2(HANG_R, [418, 600], up) }); },
      { behind: (p, _t, hd) => pigtail(p, hd, 1), hold: (p, h, t) => { p.dot(h[0][0], h[0][1], 14); p.dot(h[1][0], h[1][1], 14); ends("hands", t, h); } })] };

// ==== s5 (9.55-10.45): the Spanish captain, close: his hand is on his sword's hilt; he draws the blade up along the scabbard's line, a hand's
//      length of steel. The cut comes before it is clear of the scabbard; Jenkins is not in the frame ====
const DRAWN = (t: number) => 96 * ease((t - 0.26) / 0.44), hiltAt = (t: number): P2 => [BELT[0] - K.SWORD_U[0] * DRAWN(t), BELT[1] - K.SWORD_U[1] * DRAWN(t)];
const s5: Shot = { id: "s5", drift: [1.0, 1.03, 0, 0], capForce: 1750, blur: 2.5, under: start("s5"),
  actors: [person(SPANIARD, SPH, 62, 0, still(DK, 1.6), (t) => stand({ facing: 0, look: 0.3, expr: "stern", headTilt: 6 * ease(t / 0.3), reachR: K.swordGrip(hiltAt(t)) }),
    { hold: (p, hands, t) => { const H = hands[1], hilt: P2 = [H[0] + K.SWORD_U[0] * 20, H[1] + K.SWORD_U[1] * 20]; K.swordDraw(p.g, BELT, hilt[1] < BELT[1] - 3 ? hilt : BELT); p.dot(H[0], H[1], 15); K.baleTag(p.g, [hands[0][0], hands[0][1] + 8], 82, 0.12 * Math.sin(t * 5)); p.dot(hands[0][0], hands[0][1], 15); ends("sword", t, [...hands, [hilt[0], hilt[1] - 40]]); } })] };

// ==== s5b (10.45-12.15): the open sea from the deck: a gull sits on the yard; it lifts off and flies away. Nothing of the injury is shown ====
const YARD: P2 = [652, 400];
const s5b: Shot = { id: "s5b", actors: [], drift: [1.3, 1.38, 0, 0, 0, 330], capForce: 1560, blur: 1.2,
  over: start("s5b", (g, t) => { const hor = P("s5b", [DK, 6000, -2.5])[1]; K.crests(g, t + 4, hor + 8, 1920, 40, 23, "244,250,255", 0.45);
    const k = ease((t - 0.5) / 0.22), fl = clamp((t - 0.5) / 1.1), c: P2 = [YARD[0] + 300 * fl * fl + 40 * fl, YARD[1] - 46 - 560 * fl * fl - 60 * fl]; K.gull(g, c, 100 * (1 - 0.3 * fl), t * 17, k); }) };

// ==== s6 (12.15-15.5): a London coffeehouse, seven years on: one man holds up a newspaper and shakes it; the other shakes his fist at his
//      chest and shouts; the sun crosses the window again and again; an almanac on the wall reads 1738 ====
const CWY = 2.6, CA: [number, number] = [CF - 0.26, 1.7], CB: [number, number] = [CF + 0.46, 1.7];
const coffeeTable = (g: G, id: string) => table(g, id, CF - 1.5, CF + 1.5, 0.5, 1.2, 0.78, "#7a5636", "#5e4028");
const s6: Shot = { id: "s6", drift: [1.3, 1.36, 0, 0, 0, 100], capForce: 1680, blur: 2,
  under: start("s6", (g, t) => { const W4 = [P("s6", [CF + 0.97, CWY, 2.23]), P("s6", [CF + 2.03, CWY, 2.23]), P("s6", [CF + 2.03, CWY, 1.18]), P("s6", [CF + 0.97, CWY, 1.18])], a = W4[0], b = W4[2], u = (t * 0.9) % 1, day = Math.sin(Math.PI * u); g.save(); g.filter = "blur(3px)"; g.beginPath(); W4.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.clip();
      g.fillStyle = `rgba(16,22,56,${(0.75 * (1 - day)).toFixed(3)})`; g.fillRect(a[0] - 60, a[1] - 60, b[0] - a[0] + 120, b[1] - a[1] + 120); const sx = lerp(a[0] - 60, b[0] + 60, u), sy = lerp(b[1], a[1], 0.35 + 0.5 * day), r = (b[0] - a[0]) * 0.16; K.glow(g, [sx, sy], r * 3, r * 3, 1.2 * day, "255,236,170"); K.ell(g, [sx, sy], r, r, "#ffe07a", 0); g.restore();      // (the sun crosses the window: days and years go by)
      const al = P("s6", [CF + 0.5, CWY, 2.38]), s = pxm("s6", [CF + 0.5, CWY, 2.38]); card(g, al, "1738", 0.13 * s, -0.03); }),
  over: (g) => { coffeeTable(g, "s6"); replay(g); },
  actors: [person(COFFEE1, C1H, 65, 0, still(...CA), (t) => stand({ facing: 0, look: t < 1.4 ? 0.6 : 0, expr: t < 0.5 ? "stern" : "shout", headTilt: 3 * Math.sin(t * 8), reachL: [192 + 5 * Math.sin(t * 15), 568 + 6 * Math.sin(t * 11)], reachR: [408 + 5 * Math.sin(t * 15), 568 - 6 * Math.sin(t * 11)] }),
      { rot: (t) => 2 * Math.sin(t * 5), hold: (p, hands, t) => { K.paperUp(p.g, hands[0], hands[1], "OUTRAGE!"); p.dot(hands[0][0], hands[0][1], 15); p.dot(hands[1][0], hands[1][1], 15); const top = Math.min(hands[0][1], hands[1][1]) - 18; ends("paper", t, [...hands, [hands[0][0], top], [300, top], [hands[1][0], top]]); } }),
    person(COFFEE2, C2H, 66, 0, still(...CB), (t) => { const up = ease((t - 0.3) / 0.25); return stand({ facing: t < 1.6 ? -1 : 0, look: t < 1.6 ? -0.8 : 0, expr: t < 0.4 ? "stern" : "shout", headTilt: 4 * Math.sin(t * 6.5), reachR: lerp2(HANG_R, [420, 566 + 24 * Math.sin(t * 12)], up) }); },
      { hold: (p, h, t) => { p.dot(h[1][0], h[1][1], 16); ends("fist", t, h); } })] };

// ==== s7 (15.5-18.4): a Commons committee room by candlelight: Jenkins, older, in a long wig, sets a glass jar of cloudy brine down on the
//      table; the old Member beside him leans in to look. A card reads THE STORY GOES ====
const JC: [number, number] = [CR - 0.5, 1.75], MC: [number, number] = [CR + 0.4, 1.75], JAR: V3 = [CR - 0.2, 1.1, 0.78], CND: V3 = [CR + 0.1, 1.05, 0.78], JARW = 0.133, SET7 = 0.95;
const commTable = (g: G, id: string) => table(g, id, CR - 1.6, CR + 1.6, 0.5, 1.3, 0.78, "#2e5a44", "#4a3222");
const memberTilt7 = (t: number) => -8 * ease((t - 1.2) / 0.3);
const s7: Shot = { id: "s7", drift: [1.0, 1.035, 0, 0], capForce: 1640, blur: 2, shake: (t) => [0, 4 * pulse(t, SET7, 0.1)], under: start("s7"),
  over: (g, t) => { commTable(g, "s7"); const jp = P("s7", JAR), s = pxm("s7", JAR); if (t >= SET7) K.jar(g, jp, JARW * s); K.candle(g, P("s7", CND), pxm("s7", CND), 1, t, 0.14, 0.2); replay(g); storyCard(g, ease((t - 0.2) / 0.3)); },
  actors: [person(JENKINS38, JKH, 64, 0, still(...JC), (t) => { const jp = P("s7", JAR), s = pxm("s7", JAR), d = toDes("s7", JC[0], JC[1], 0, JKH, [jp[0], jp[1] - JARW * s * 0.75]), dn = ease((t - 0.3) / 0.6), back = ease((t - SET7 - 0.12) / 0.35);
        return stand({ facing: 0, look: t < 0.3 ? 0 : t < 1.4 ? 0.5 : 0, expr: t < 1.5 ? "stern" : "neutral", headTilt: 5 * dn * (1 - back) + 5 * pulse(t, 2.1, 0.4), reachR: lerp2(lerp2([430, 566], d, dn), HANG_R, back) }); },
      { fx: curls("#a8a49a", (t) => 5 * ease((t - 0.3) / 0.6) * (1 - ease((t - SET7 - 0.12) / 0.35)) + 5 * pulse(t, 2.1, 0.4)),
        hold: (_p, hands, t, toD) => { const m = fromD(toD), H: P2 = [hands[1][0], hands[1][1]], arms = armsOver(JENKINS38, [false, true]), has = t < SET7, jw = JARW * pxm("s7", JAR) * Math.abs(toD([1, 0])[0] - toD([0, 0])[0]); ends("jar", t, has ? [...hands, [H[0] - jw / 2, H[1] - jw * 0.96], [H[0] + jw / 2, H[1] - jw * 0.96]] : [...hands]);
          REP.push({ m, draw: (pp) => { if (has) K.jar(pp.g, [H[0], H[1] + jw * 0.75], jw); arms(pp); } }); } }),      /* (the jar is drawn at the size it has on the table) */      /* (the jar in his hand at his waist, then down on the table: never near a face) */
    person(MEMBER, MBH, 63, 0, still(...MC), (t) => stand({ facing: t < 1.0 ? 0 : -1, look: t < 1.0 ? -0.5 : -0.9, expr: t < 1.5 ? "neutral" : t < 2.2 ? "doubt" : "startled", headTilt: memberTilt7(t) }),
      { glasses: "#c8a24a", rot: (t) => -4 * ease((t - 1.2) / 0.4), fx: curls("#eeeae2", memberTilt7), hold: (_p, h, t) => ends("hands", t, h) })] };

// ==== s7b (18.4-19.9): the jar on the green table, close, beside the candle: cloudy brine, bubbles rising; the hand that set it down draws back ====
const jarClose = (g: G, id: string, t: number, lit: number) => { const jp = P(id, JAR), s = pxm(id, JAR), w = JARW * s; K.jar(g, jp, w);
  for (let i = 0; i < 4; i++) { const u = (t * 0.45 + i * 0.27) % 1; g.fillStyle = `rgba(236,242,228,${0.55 * Math.sin(Math.PI * u)})`; g.beginPath(); g.arc(jp[0] + (i - 1.5) * w * 0.16 + w * 0.03 * Math.sin(t * 3 + i), jp[1] - w * (0.25 + 0.85 * u), w * 0.035, 0, 7); g.fill(); }      // (bubbles in the brine)
  return K.candle(g, P(id, CND), pxm(id, CND), lit, t, 0.2, 0.4); };
const s7b: Shot = { id: "s7b", actors: [], drift: [1.0, 1.1, 0, 0], capForce: 1640, blur: 1.5,
  over: start("s7b", (g, t) => { jarClose(g, "s7b", t, 1); const jp = P("s7b", JAR), s = pxm("s7b", JAR), out = ease(t / 0.4); if (out < 1) K.armHand(g, [-260, jp[1] - 0.3 * s], [jp[0] - 0.12 * s - 520 * out, jp[1] - 0.1 * s - 40 * out], "#6a4a32", SKIN, "#e8e2d0", 0.05 * s); storyCard(g, 1, 400, 40); }) };

// ==== s8 (19.9-21.2): the old Member, close: he peers down over his spectacles at the jar, his brows climbing: "...Is that... an ear?" ====
const memberTilt8 = (t: number, T: number) => -9 * ease(t / 0.25) + (talkOf(["d8"], T) > 0 ? 2.5 * Math.sin(t * 10) : 0);
const s8: Shot = { id: "s8", drift: [1.0, 1.04, 0, 0], capForce: 1640, blur: 2.5, under: start("s8"), over: (g) => { commTable(g, "s8"); },
  actors: [person(MEMBER, MBH, 63, 0, still(CR + 0.5, 1.75), (t) => { const T = t + T0.s8; return stand({ facing: -1, look: -0.9, expr: t < 0.35 ? "doubt" : t < 0.95 ? "nervous" : "startled", headTilt: memberTilt8(t, T) }); },
    { glasses: "#c8a24a", talk: (t) => talkOf(["d8"], t + T0.s8), rot: (t) => -2 * ease(t / 0.3) + 2 * ease((t - 0.95) / 0.2), fx: (p, t) => curls("#eeeae2", (tt) => memberTilt8(tt, tt + T0.s8))(p, t), hold: (_p, h, t) => ends("hands", t, h) })] };

// ==== s9 (21.2-23.0): the jar again: a draught snuffs the candle beside it; in the smoke a question mark forms, drifts up and fades ====
const s9: Shot = { id: "s9", actors: [], drift: [1.06, 1.12, 0, 0], capForce: 1640, blur: 1.5,
  over: start("s9", (g, t) => { const out = ease((t - 0.3) / 0.12), wick = jarClose(g, "s9", t, 1 - out), s = pxm("s9", CND);
    if (t > 0.1 && t < 0.5) { g.save(); g.strokeStyle = `rgba(226,232,244,${0.5 * Math.sin(Math.PI * (t - 0.1) / 0.4)})`; g.lineWidth = 5; g.lineCap = "round"; for (let i = 0; i < 4; i++) { const x = -200 + 2400 * (t - 0.1) + i * 60, y = wick[1] - 0.1 * s + i * 0.07 * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 170, y + 6); g.stroke(); } g.restore(); }      // (the draught)
    K.smokeQ(g, wick, 460, clamp((t - 0.38) / 1.35), t); storyCard(g, 1, 400, 40); }) };

// ==== s10 (23.0-25.6): the river, wide: saluting guns along the far bank go off one after another; the Union Flag flies from the pole; three
//      Londoners on the quay bob and cheer, hats in their hands at chest height; one holds a bill that reads WAR ====
const TW: [number, number][] = [[LR - 1.0, 2.0], [LR + 0.1, 2.3], [LR + 1.2, 2.0]], POLE: V3 = [LR + 6.0, 4.5, 8.6];
const hop = (t: number, at: number) => 0.07 * (pulse(t, at, 0.3) + pulse(t, at + 0.75, 0.3) + pulse(t, at + 1.5, 0.3));
const s10: Shot = { id: "s10", drift: [1.0, 1.05, 0, 0], capForce: 1640, blur: 1.5,
  under: start("s10", (g, t) => { for (let i = 0; i < 6; i++) { const q: V3 = [LR + 160 + i * 30, 258, 3], s = pxm("s10", q); K.gunPuff(g, P("s10", q), Math.max(64, 9 * s), (t - 0.15 - i * 0.36) / 1.1, i + 3); }
    const ea = P("s10", [LR - 3, 6, 1.4]), eb = P("s10", [LR + 9, 6, 1.4]), em = (eb[1] - ea[1]) / (eb[0] - ea[0]), ey = (x: number) => ea[1] + em * (x - ea[0]) - 14, yh = P("s10", [LR, 4000, 0])[1]; g.save(); g.beginPath(); g.moveTo(-60, yh + 12); g.lineTo(1140, yh + 12); g.lineTo(1140, ey(1140)); g.lineTo(-60, ey(-60)); g.closePath(); g.clip(); K.crests(g, t + 2, yh + 12, Math.max(ey(-60), ey(1140)), 24, 29, "236,240,236", 0.4); g.restore();      /* (clipped at the quay's edge) */ const top = P("s10", POLE), s = pxm("s10", POLE); K.flag(g, "union", top, 2.6 * s, 1.56 * s, t, 1, -1); }),
  actors: [person(TOWN1, T1H, 67, QZ, still(...TW[0]), (t) => stand({ facing: 1, look: 0.8, expr: "laugh", headTilt: 4 * Math.sin(t * 6), reachR: [430, 584 - 14 * Math.abs(Math.sin(t * 6))] }),
      { lift: (t) => QZ + hop(t, 0.2), floor: () => QZ, hold: (p, h, t) => { K.hatInHand(p.g, [h[1][0] + 4, h[1][1] - 16], 96); p.dot(h[1][0], h[1][1], 15); ends("hat", t, [...h, [h[1][0] + 4, h[1][1] - 64]]); } }),
    person(TOWN2, T2H, 68, QZ, still(...TW[1]), (t) => stand({ facing: 0, look: 0, expr: "grin", headTilt: 3 * Math.sin(t * 5 + 1), reachR: [424, 604 - 8 * Math.abs(Math.sin(t * 5))] }),
      { lift: (t) => QZ + hop(t, 0.45), floor: () => QZ, hold: (p, h, t) => { const H = h[1], c: P2 = [H[0] - 26, H[1] - 44]; card(p.g, c, "WAR", 34, 0.06 * Math.sin(t * 7), "#a8281e"); p.dot(H[0], H[1], 15); ends("bill", t, [...h, [c[0] - 60, c[1] - 34], [c[0] + 60, c[1] - 34]]); } }),
    person(TOWN3, T3H, 69, QZ, still(...TW[2]), (t) => stand({ facing: -1, look: -0.6, expr: "shout", headTilt: -4 * Math.sin(t * 6.4), reachL: [170, 584 - 14 * Math.abs(Math.sin(t * 6.4 + 1))] }),
      { lift: (t) => QZ + hop(t, 0.0), floor: () => QZ, hold: (p, h, t) => { K.hatInHand(p.g, [h[0][0] - 4, h[0][1] - 16], 92, "#5a4a36"); p.dot(h[0][0], h[0][1], 15); ends("hat", t, [...h, [h[0][0] - 4, h[0][1] - 62]]); } })] };

// ==== s11 (25.6-27.9): Portobelo: six British ships in a line fire on the fort; a stone breaks from its wall and falls; the Spanish flag
//      comes down its pole ====
const FLAGTOP: V3 = [HF + 35, 170, 34], WALL: V3 = [HF + 27, 166, 15];
/** a water point in the harbour plate from where it should land across the picture (px) and how far from the lens it lies (m) */
const shipAt = (px: number, d: number, k: number): [number, number, number] => [HF + 12 + ((px - 540) * d) / 3990, d - 299, k];
const fleet = (g: G, id: string, t: number, ships: [number, number, number][], L0m: number) => { [...ships].sort((a, b) => b[1] - a[1]).forEach(([x, y, k]) => { const q: V3 = [x, y, 0], c = P(id, q), L = L0m * pxm(id, q);
    for (let j = 0; j < 3; j++) K.gunPuff(g, [c[0] + (j - 1) * L * 0.2, c[1] - L * 0.2], L * 0.11, (((t + k * 0.37 + j * 0.09) % 1.15) - 0.05) / 0.95, k * 7 + j);      // (her broadside's smoke rises beyond her: she fires away from us, at the fort)
    K.ship(g, c, L, t + k, { masts: 3, set: 0.45, flag: "ensign", hull: "#6a4a30", ports: 7 }); }); };
const spainFlag = (g: G, id: string, t: number, down: number) => { const top = P(id, FLAGTOP), s = pxm(id, FLAGTOP), w = Math.max(150, 10 * s), h = w * 0.62; K.line(g, [[top[0], top[1] - 0.06 * w], [top[0], top[1] + h * 2.4]], Math.max(4, w * 0.035), "#5a4a3a", "butt"); K.flag(g, "spain", [top[0], top[1] + h * 0.85 * down], w, h, t, 1 - 0.7 * down, 1); };
const s11: Shot = { id: "s11", actors: [], drift: [1.15, 1.2, 0, 0, 0, 170], capForce: 1640, blur: 1.2, shake: (t) => [0, 5 * pulse(t, 1.0, 0.14)],
  under: start("s11", (g, t) => { spainFlag(g, "s11", t, ease((t - 1.35) / 0.8)); const w = P("s11", WALL), s = pxm("s11", WALL); for (const [dx, dz, at, k] of [[-6, 2, 0.35, 1], [5, -3, 0.75, 2], [0, 0, 1.0, 3], [9, 4, 1.5, 4]] as [number, number, number, number][]) K.gunPuff(g, [w[0] + dx * s, w[1] - dz * s], Math.max(26, 4.5 * s), (t - at) / 0.8, k); K.stoneFall(g, w, Math.max(52, 2.2 * s), (t - 1.0) / 0.75, Math.max(150, 13 * s)); }),
  over: (g, t) => { K.crests(g, t, 790, 1920, 40, 37, "244,250,255", 0.45);      /* (from below the fort's rocks: its waterline is at 762 px) */ fleet(g, "s11", t, [0, 1, 2, 3, 4, 5].map((i) => shipAt(280 + 90 * i, 259 + 30 * i, i)), 30); } };

// ==== s12 (27.9-29.15): the young sailor on deck, close: gun smoke drifts beyond the rail; he grins and points toward the fort: "...Easy!" ====
const SQ: [number, number] = [DK - 0.15, 1.6], SLIFT = 0.3;
const battleSmoke = (g: G, id: string, t: number, k = 1) => { const y = P(id, [DK, 30, 3])[1]; g.save(); g.filter = "blur(14px)"; for (let i = 0; i < 6; i++) { const u = ((t * 0.12 + i * 0.19) % 1); g.fillStyle = `rgba(226,226,222,${0.55 * k * Math.sin(Math.PI * u)})`; g.beginPath(); g.arc(-100 + 1300 * u, y - 60 * Math.sin(i * 2.1) - 40, 110 + 40 * Math.sin(i * 1.3), 0, 7); g.fill(); } g.restore(); };
const s12: Shot = { id: "s12", drift: [1.0, 1.06, 0, 0], capForce: 1640, blur: 2.5, under: start("s12", (g, t) => battleSmoke(g, "s12", t)),
  actors: [person(SAILOR, SAH, 70, SLIFT, still(...SQ), (t) => { const T = t + T0.s12, pt = ease((t - 0.2) / 0.22); return stand({ facing: t < 0.45 ? 1 : 0, look: t < 0.45 ? 0.9 : 0.4, expr: t < 0.2 ? "smile" : "grin", headTilt: (talkOf(["w12"], T) > 0 ? 4 * Math.sin(t * 12) : 0) + 4 * pulse(t, 0.9, 0.3), reachR: [468 + 10 * pulse(t, 0.5, 0.2), 506 + 0 * pt] }); },
    { talk: (t) => talkOf(["w12"], t + T0.s12), floor: () => 6, hold: (p, h, t) => { p.dot(h[1][0], h[1][1], 14); ends("hands", t, h); } })] };

// ==== s13 (29.15-30.6): the map table from above: a hand pushes the British ships along the coast from Portobelo to Cartagena; 1741 ====
const toC = (id: string) => (u: number, v: number): P2 => P(id, [MT + u, v, 0.806]);
const sC = (id: string) => pxx(id, [MT, -0.1, 0.806]);
const yearCard = (g: G, to: (u: number, v: number) => P2, s: number, txt: string) => { const c = to(-0.38, 0.82), a = Math.atan2(to(-0.28, 0.82)[1] - c[1], to(-0.28, 0.82)[0] - c[0]); card(g, c, txt, 0.066 * s, a - 0.04); };
const REDS: [number, number][] = [[0, 0], [-0.07, 0.03], [-0.045, -0.045], [-0.13, 0.0], [-0.11, -0.06]], FROM13: [number, number] = [-0.16, -0.3], TO13: [number, number] = [0.07, -0.16];
const s13: Shot = { id: "s13", actors: [], drift: [1.0, 1.05, 0, 0], capForce: 330, blur: 1.2,
  over: start("s13", (g, t) => { const to = toC("s13"), s = sC("s13"); K.caribMap(g, to, s); yearCard(g, to, s, "1741"); const k = ease((t - 0.25) / 0.85), at = lerp2(FROM13, TO13, k), dir = Math.atan2(TO13[1] - FROM13[1], TO13[0] - FROM13[0]);
    for (const r of REDS) K.shipToken(g, to, [at[0] + r[0], at[1] + r[1]], dir, s); const tail = to(at[0] - 0.19, at[1] - 0.075), away = ease((t - 1.12) / 0.3); K.armHand(g, [-320, tail[1] + 90], [tail[0] - 420 * away, tail[1] + 50 * away], NAVY, SKIN, "#d8b85a"); }) };

// ==== s14 (30.6-31.5): the medal maker at his bench: he taps a die twice with a small mallet ====
const MKX: [number, number] = [WS + 0.1, 1.5], DIE: V3 = [WS, 0.7, 0.85], HITS = [0.3, 0.62];
const benchTable = (g: G, id: string) => table(g, id, WS - 0.9, WS + 0.9, 0.3, 1.1, 0.85, "#8a6a48", "#5e4028");
const s14: Shot = { id: "s14", drift: [1.45, 1.5, 0, 0], capForce: 1640, blur: 2, shake: (t) => [0, 5 * Math.max(...HITS.map((a) => pulse(t, a, 0.1)))], under: start("s14"),
  over: (g, t) => { benchTable(g, "s14"); const c = P("s14", DIE), s = pxm("s14", DIE); K.die(g, c, 0.09 * s, 3 * Math.max(...HITS.map((a) => pulse(t, a, 0.1)))); replay(g); for (const a of HITS) { const u = (t - a) / 0.2; if (u > 0 && u < 1) { g.save(); g.strokeStyle = `rgba(255,236,170,${1 - u})`; g.lineWidth = 6; g.lineCap = "round"; for (let i = 0; i < 6; i++) { const an = -0.3 - i * 0.5, r0 = 0.07 * s + u * 0.08 * s; g.beginPath(); g.moveTo(c[0] + Math.cos(an) * r0, c[1] - 0.1 * s + Math.sin(an) * r0); g.lineTo(c[0] + Math.cos(an) * (r0 + 0.05 * s), c[1] - 0.1 * s + Math.sin(an) * (r0 + 0.05 * s)); g.stroke(); } g.restore(); } } },
  actors: [person(MAKER, MKH, 74, 0, still(...MKX), (t) => { const c = P("s14", DIE), s = pxm("s14", DIE), face = toDes("s14", MKX[0], MKX[1], 0, MKH, [c[0], c[1] - 0.095 * s]), hit: P2 = [face[0] - 10, face[1] - 74], up: P2 = [hit[0] - 12, hit[1] - 46], k = Math.max(...HITS.map((a) => 1 - clamp(Math.abs(t - a) / 0.13)));
        return stand({ facing: 0, look: -0.3, expr: t < 0.75 ? "stern" : "smile", headTilt: -5 + 2 * k, reachL: lerp2(up, hit, k) }); },
    { glasses: "#8a8a92", fx: (p) => apron(p), hold: (_p, hands, t, toD) => { const m = fromD(toD), H: P2 = [hands[0][0], hands[0][1]], arms = armsOver(MAKER, [true, false]); ends("mallet", t, [...hands, [H[0] - 6, H[1] - 26]]); REP.push({ m, draw: (pp) => { K.mallet(pp.g, H); arms(pp); } }); } })] };

// ==== s14b (31.5-32.7): the bench from above: a hand lifts the die away; under it lies the new medal: VERNON CONQUERED CARTAGENA ====
const MED: P2 = [540, 1010];
const s14b: Shot = { id: "s14b", actors: [], drift: [1.0, 1.06, 0, 0], capForce: 330, blur: 1.5,
  over: start("s14b", (g, t) => { K.medal(g, MED, 250, 0, 1); K.glint(g, MED, 250, (t - 0.5) / 0.45); const off = ease((t - 0.08) / 0.4), dc: P2 = [MED[0] + 760 * off, MED[1] - 240 * off]; if (off < 1) { K.dieTop(g, dc, 200); K.armHand(g, [1320, dc[1] - 120], [dc[0] + 150, dc[1] - 40], "#b9b5a8", SKIN, null, 66); } }) };

// ==== s14c (32.7-33.6): the medal maker holds the new medal up at his chest and grins; it flashes ====
const s14c: Shot = { id: "s14c", drift: [1.45, 1.5, 0, 0], capForce: 1640, blur: 2, under: start("s14c"),
  over: (g) => { benchTable(g, "s14c"); replay(g); },
  actors: [person(MAKER, MKH, 74, 0, still(...MKX), (t) => stand({ facing: 0, look: t < 0.4 ? 0.7 : 0, expr: t < 0.2 ? "smile" : "grin", headTilt: 4 * pulse(t, 0.45, 0.3) + 3 * pulse(t, 0.75, 0.2), reachR: [432, 562 - 10 * pulse(t, 0.15, 0.4)] }),
    { glasses: "#8a8a92", fx: (p) => apron(p), hold: (p, hands, t) => { const H = hands[1], c: P2 = [H[0] + 4, H[1] - 42]; K.medal(p.g, c, 38, 0, 1); K.glint(p.g, c, 38, ((t * 1.6) % 1)); K.glow(p.g, c, 70, 70, 0.5 * pulse(t, 0.3, 0.4), "255,236,170"); p.dot(H[0], H[1], 15); ends("medal", t, [...hands, [c[0], c[1] - 38]]); } })] };

// ==== s15 (33.6-35.0): Cartagena (the harbour plate mirrored): three British ships fire; the fort's guns answer and their shot falls among
//      the ships; the Spanish flag stays up ====
const s15: Shot = { id: "s15", actors: [], flip: true, drift: [1.15, 1.2, 0, 0, 0, 170], capForce: 1640, blur: 1.2, shake: (t) => [0, 5 * (pulse(t, 0.45, 0.12) + pulse(t, 0.95, 0.12))],
  under: start("s15", (g, t) => { spainFlag(g, "s15", t, 0); const w = P("s15", WALL), s = pxm("s15", WALL); for (const [dx, dz, at, k] of [[-8, 1, 0.1, 1], [-2, 2, 0.3, 2], [4, 0, 0.55, 3], [10, 3, 0.8, 4], [-5, 0, 1.0, 5]] as [number, number, number, number][]) K.gunPuff(g, [w[0] + dx * s, w[1] - dz * s], Math.max(30, 5 * s), (t - at) / 0.7, k); }),      // (the fort's guns fire)
  over: (g, t) => { K.crests(g, t, 790, 1920, 40, 39, "244,250,255", 0.45); const ships: [number, number, number][] = [shipAt(300, 270, 0), shipAt(520, 330, 1), shipAt(710, 395, 2)]; fleet(g, "s15", t, ships, 32);
    for (const [x, y, at] of [[...shipAt(430, 250, 0).slice(0, 2), 0.45], [...shipAt(650, 300, 0).slice(0, 2), 0.95], [...shipAt(200, 240, 0).slice(0, 2), 1.15]] as [number, number, number][]) { const q: V3 = [x, y, 0]; K.splash(g, P("s15", q), 8 * pxm("s15", q), clamp((t - at) / 0.6), 22, 5 + x); } } };      // (the fort's shot falls in the water among them)

// ==== s15b (35.0-35.9): the young sailor again: his grin drops; he looks at the smoke, then down ====
const s15b: Shot = { id: "s15b", drift: [1.04, 1.08, 0, 0], capForce: 1640, blur: 2.5, shake: (t) => [0, 5 * pulse(t, 0.22, 0.12)], under: start("s15b", (g, t) => battleSmoke(g, "s15b", t + 3, 1.3)),
  actors: [person(SAILOR, SAH, 70, SLIFT, still(...SQ), (t) => stand({ facing: t < 0.55 ? 1 : 0, look: t < 0.55 ? 0.9 : 0, expr: t < 0.22 ? "grin" : t < 0.6 ? "startled" : "nervous", headTilt: 7 * ease((t - 0.6) / 0.2) }),
    { lift: (t) => SLIFT - 0.04 * pulse(t, 0.24, 0.2), floor: () => 6, hold: (_p, h, t) => ends("hands", t, h) })] };

// ==== s16 (35.9-38.4): dusk, a quiet anchorage seen from a ship's deck: ships ride at anchor, dark, a lantern on each; in front, empty
//      hammocks sway between the posts; the deck's own lantern burns low. No one is seen ====
const s16: Shot = { id: "s16", actors: [], drift: [1.0, 1.04, 0, 0], capForce: 1180, blur: 1.2,
  under: start("s16", (g, t) => { K.crests(g, t * 0.5, 850, 1920, 30, 43, "236,214,196", 0.3);      /* (below the fort's waterline at 811 px) */
    for (const [x, y, k] of [[HF - 34, 120, 0], [HF - 4, 86, 1], [HF + 30, 140, 2], [HF + 14, 58, 3]] as [number, number, number][]) { const q: V3 = [x, y, 0], c = P("s16", q), L = 34 * pxm("s16", q); K.ship(g, c, L, t * 0.4 + k, { masts: 3, furl: true, flag: null, hull: "#3a3440", band: "#4a4450", dark: 0.55 }); K.glow(g, [c[0] - L * 0.3, c[1] - L * 0.2], L * 0.12, L * 0.12, 1.2 + 0.3 * Math.sin(t * 5 + k), "255,206,130"); } }),
  over: (g, t) => { const dk = "#211a22", ed = "#4a3c40"; g.fillStyle = dk; g.fillRect(-60, 1740, 1200, 300); g.fillRect(-60, -60, 1200, 150); g.fillRect(-60, 60, 130, 1700); g.fillRect(1010, 60, 130, 1700); g.fillStyle = ed; g.fillRect(-60, 1740, 1200, 10); g.fillRect(-60, 82, 1200, 8); g.fillRect(64, 90, 6, 1650); g.fillRect(1010, 90, 6, 1650); for (let i = 0; i < 9; i++) g.fillRect(-60 + i * 140, 1750, 4, 200); for (const y of [1800, 1860]) g.fillRect(-60, y, 1200, 3);      // (the deck's rail, its awning beam and two posts: dark timber against the dusk, a paler edge and plank lines on it)
    for (const [a, b2, sag, k] of [[[30, 1240], [1050, 1290], 190, 0], [[30, 1500], [1050, 1470], 170, 2.4]] as [P2, P2, number, number][]) { const sw = Math.sin(t * 2.6 + k) * sag * 0.5, m: P2 = [(a[0] + b2[0]) / 2 + sw, (a[1] + b2[1]) / 2 + sag]; for (const [e, d] of [[a, 1], [b2, -1]] as [P2, number][]) for (let i = 0; i < 4; i++) K.line(g, [e, [e[0] + d * 120, lerp(e[1] + sag * 0.2, m[1] - sag * 0.2, 0.28 + i * 0.05) + i * 8]], 3, "rgba(220,210,190,0.7)"); K.hammock(g, [a[0] + 110, a[1] + sag * 0.3], [b2[0] - 110, b2[1] + sag * 0.3], sag * 0.8, t, k); }      // (two empty hammocks on their lines)
    const lp: P2 = [800 + 14 * Math.sin(t * 1.3), 330], low = 1 - 0.55 * ease(t / 2.3); K.line(g, [[800, 90], lp], 6, dk); K.rrect(g, lp[0] - 34, lp[1], 68, 96, 10, "#2a2430", 6); K.rrect(g, lp[0] - 22, lp[1] + 14, 44, 66, 6, `rgba(255,206,120,${(0.9 * low).toFixed(3)})`, 0); K.glow(g, [lp[0], lp[1] + 46], 300 * low, 300 * low, 1.1 * low * (0.9 + 0.1 * Math.sin(t * 19)), "255,196,110"); } };

// ==== s17 (38.4-41.3): the old Member at the map table: tokens of many colours slide in from every side and pile up; his eyes follow them,
//      his brows climb, he shakes his head, and his palms open at his waist; the year card counts up to 1748 ====
const MPX: [number, number] = [MT, 1.45];
const NAT = ["#c8322a", "#e2ba4a", "#3a5e9e", "#e8e4d8", "#3e7a52", "#7a4a8e"];
const PILE: [number, number][] = Array.from({ length: 14 }, (_, i) => [0.02 + 0.2 * Math.cos(i * 2.4) * (0.35 + 0.65 * ((i * 37) % 10) / 10), 0.12 + 0.2 * Math.sin(i * 2.4) * (0.35 + 0.65 * ((i * 53) % 10) / 10)] as [number, number]);
const HOME: [number, number][] = [[-0.56, 0.36], [0.56, 0.4], [-0.02, 0.8], [-0.57, 0.2], [0.57, 0.26], [0.12, 0.81], [-0.56, 0.04], [0.56, 0.1], [0.26, 0.8], [-0.55, -0.1], [0.57, -0.06], [0.42, 0.79], [0.55, -0.2], [0.57, 0.72]];
const tokens = (g: G, to: (u: number, v: number) => P2, s: number, k: (i: number) => number) => PILE.map((p, i) => [i, lerp2(HOME[i], p, k(i))] as [number, P2]).sort((a, b) => PILE[b[0]][1] - PILE[a[0]][1] || a[0] - b[0]).forEach(([i, at]) => K.shipToken(g, to, at as [number, number], Math.atan2(PILE[i][1] - HOME[i][1], PILE[i][0] - HOME[i][0]), s * 1.25, NAT[i % NAT.length]));
const YEARS17 = Array.from({ length: 8 }, (_, i) => String(1741 + i));
const memberTilt17 = (t: number) => -7 + (t > 1.7 && t < 2.3 ? 5 * Math.sin((t - 1.7) * 15) : 0);
const s17: Shot = { id: "s17", drift: [1.0, 1.05, 0, 0], capForce: 1700, blur: 2, under: start("s17"),
  over: (g, t) => { const to = toC("s17"), s = pxm("s17", [MT, 0.2, 0.806]); K.poly(g, [P("s17", [MT - 0.9, 1.12, 0.8]), P("s17", [MT + 0.9, 1.12, 0.8]), P("s17", [MT + 0.9, 0.95, 0.8]), P("s17", [MT - 0.9, 0.95, 0.8])], "#5a3e2a", 5); K.poly(g, [to(-0.62, 0.95), to(0.62, 0.95), to(0.62, -0.95), to(-0.62, -0.95)], "#efe6cf", 4); K.caribMap(g, to, s, ["CUBA"]); tokens(g, to, s, (i) => ease((t - 0.15 - i * 0.13) / 0.5)); replay(g); card(g, [540, 200], String(1741 + Math.min(7, Math.floor(clamp(t / 2.4) * 8))), 56, -0.02, undefined, undefined, YEARS17); },      /* (the year on its own card above him: no token can lie on it) */
  actors: [person(MEMBER, MBH, 63, 0, still(...MPX), (t) => { const sh = ease((t - 2.2) / 0.25); return stand({ facing: 0, look: t < 1.7 ? 0.8 * Math.sin(t * 4.2) : 0, expr: t < 0.7 ? "neutral" : t < 1.6 ? "doubt" : t < 2.3 ? "startled" : "dazed", headTilt: memberTilt17(t), reachL: lerp2([262, 600], [172, 604], sh), reachR: lerp2([338, 600], [428, 604], sh) }); },
    { glasses: "#c8a24a", fx: curls("#eeeae2", memberTilt17), hold: (_p, hands, t) => ends("hands", t, hands) })] };

// ==== s18 (41.3-42.4): the map from above: every token slides back to where it began; the card reads 1748 ====
const s18: Shot = { id: "s18", actors: [], drift: [1.38, 1.4, 0, 0, 0, -280], capForce: 1640, blur: 1.2,
  over: start("s18", (g, t) => { const to = toC("s18"), s = sC("s18"); K.caribMap(g, to, s); yearCard(g, to, s, "1748"); tokens(g, to, s, (i) => 1 - ease((t - 0.1 - (i % 5) * 0.05) / 0.6)); }) };

/** a caption ends at the cut: a word begun before a cut does not run on into the next shot (it would jump to that shot's caption place) */
const CUTS = SPECS.filter((q) => q.t0 < 90 && q.t0 > 0).map((q) => q.t0);
const WORDS_CUT = WORDS.map((w) => { const c = CUTS.find((q) => q > w.a + 0.001 && q < w.b); return c === undefined ? w : c - w.a >= 0.14 ? { ...w, b: c } : { ...w, a: c }; });
const SHOTS: Shot[] = [s1, s2, s3, s4, s5, s5b, s6, s7, s7b, s8, s9, s10, s11, s12, s13, s14, s14b, s14c, s15, s15b, s16, s17, s18, s19];
export const JENKINS_S = END;
const BY_ID = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
const FILM = SPECS.filter((q) => q.t0 < 90);
void [pxx, mix, C1H, C2H, T1H, T2H, T3H, SEH, SHIRT, INK];

export const JenkinsFilm: React.FC<{ muted?: boolean }> = ({ muted }) => {
  const T = useT(); const spec = FILM.find((q) => T >= q.t0 && T < q.t1) ?? FILM[FILM.length - 1];
  return <>
    <ShotView shot={BY_ID[spec.id]} spec={spec} t={T - spec.t0} words={WORDS_CUT} T={T} />
    {muted ? null : <Audio src={staticFile("craft/jenkins-ear.wav")} />}
  </>; };
