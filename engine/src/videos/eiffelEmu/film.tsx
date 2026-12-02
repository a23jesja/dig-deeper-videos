// Eiffel 1925 (Lustig) in the Emu look: the film. Our own Blender plates (public/eiffelEmu; blender/deck/eiffel_set.py): the hotel suite on
// the sixth floor with the lattice tower whole in its window over the roofs of Paris, the street, the police counter, the steamer at sea,
// the tower at dusk; our own 1920s tourer (car1925.ts, its sheet approved); the Emu toon cast over them. Shot list
// granskning/eiffel-emu/manus-stopp.md with the decisions manus-beslut.md (someone drives in s13; a shrug, not a pocket, in s12; no tower
// lights in s18) and ark-beslut.md (Paris full of roofs; the car at least half the width; the cup never lifted; the tear checked at full
// size). The voice: the 23 Nov takes on the first film's onsets (cast.ts). Hands at the table (0.8 m) and the counter (0.95 m) stay at the
// chest or below; nothing is held at a mouth.
import React from "react";
import { Audio, staticFile, getInputProps } from "remotion";
import { Pen, LAST_HEAD, LAST_ARMS, LAST_ELBOWS, armPath, mix, type FrontOpts, type Outfit } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, type Shot, type Actor, type P2, type V3 } from "./engine";
import { WORDS, END, talkOf, CON, YOUNG, SLOUCH, STOUT, SECOND, OFFICER, CH, YH, SLH, STH, SEH, OFH } from "./cast";
import { paper, deedHalf, stamp, coffee, news, rustyTower, rosette, plan, heldHat, envelope, sealTool, gull, funnelSmoke, edgeHand } from "./props";
import { car25WithDriver } from "./EiffelSheet";

const LOG = (() => { try { return !!(getInputProps() as { armlog?: boolean }).armlog; } catch { return false; } })();
const L0 = 2.3, E0 = 80000, SZ = 22, TY = 1150, PX = E0 + 300, QX = E0, QY = -2000, SXs = E0 + 500;
const TBL: [number, number] = [E0 + 0.35, 1.45], TH = 0.8, TZ = SZ + TH;
const stand = (o: Partial<FrontOpts> = {}): FrontOpts => ({ mode: "stand", light: L0, armKeep: true, elbow: true, reachFront: true, ...o } as FrontOpts);
const still = (x: number, y: number) => () => [x, y] as [number, number];
const P = (id: string, q: V3): P2 => { const v = proj(id, q); return [v[0], v[1]]; };
const pulse = (t: number, at: number, len = 0.25) => Math.sin(Math.PI * clamp((t - at) / len));
const person = (o: Outfit, h: number, seed: number, z: number, at: (t: number) => [number, number], f: (t: number) => FrontOpts, x: Partial<Actor> = {}): Actor => ({ o, h, seed, sharp: true, at, f, lift: () => z, floor: () => z, ...x });
/** the design y (the toon figure's own units: sole 985, height 835) of a world height zz above the figure's floor, for a figure h tall */
const dY = (zz: number, h: number) => 985 - (zz / h) * 835;
/** a picture point in a still figure's own design units (the engine's placing: feet at the floor point, 835 units to its height) */
const toDes = (id: string, x: number, y: number, fl: number, h: number, q: P2): P2 => { const ft = P(id, [x, y, fl]), k = (ft[1] - P(id, [x, y, fl + h])[1]) / 835; return [(q[0] - ft[0]) / k + 300, (q[1] - ft[1]) / k + 985]; };
const HANG_R: P2 = [372, 690], HANG_L: P2 = [228, 690];      // (where the rig's hands hang: every reach starts and ends there, so no hand jumps)
const lerp2 = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const dot2 = (p: Pen, h: P2[]) => { p.dot(h[0][0], h[0][1], 15); p.dot(h[1][0], h[1][1], 15); };
// ---- the table layer: a figure behind (or beside) the table is drawn whole by the engine; the shot's "over" then draws the table over it (top,
//      rim, pedestal, foot), the things lying on the table, and last each table figure's arms, hands and held things again, replayed from its
//      own drawing pass (the rig's arm paths, LAST_ARMS): so the table hides the body, never the hands working on it ----
type Rep = { m: [number, number, number, number, number, number]; draw: (p: Pen) => void };
let REP: Rep[] = [];
/** the canvas transform from a figure's design units to the picture, from its toD (picture -> design) */
const fromD = (toD: (q: P2) => P2): Rep["m"] => { const o = toD([0, 0]), a = toD([1, 0]), b = toD([0, 1]), M00 = a[0] - o[0], M01 = b[0] - o[0], M10 = a[1] - o[1], M11 = b[1] - o[1], det = M00 * M11 - M01 * M10;
  const i00 = M11 / det, i01 = -M01 / det, i10 = -M10 / det, i11 = M00 / det; return [i00, i10, i01, i11, -(i00 * o[0] + i01 * o[1]), -(i10 * o[0] + i11 * o[1])]; };
const toPicOf = (m: Rep["m"], q: P2): P2 => [m[0] * q[0] + m[2] * q[1] + m[4], m[1] * q[0] + m[3] * q[1] + m[5]];
/** a table figure's hold: records its arms that reach above the table's top (or onto it), its hand dots and held things, to be drawn over the table */
type Ends = (tag: string, pts: P2[]) => void;
/** the ends of a held thing (design units) against its holder's mouth, in head radii, logged every frame (the reviewer's 2 Dec rule: things held at the chest or below the chin, at least 1.0 radius; ends included, not only hands) */
const endsLogger = (hd: { x: number; y: number; a: number; b: number }, t: number): Ends => (tag, pts) => { if (!LOG) return; const m: P2 = [hd.x, hd.y + 0.45 * hd.b], r = Math.max(hd.a, hd.b), d = Math.min(...pts.map((q) => Math.hypot(q[0] - m[0], q[1] - m[1]))) / r;
  console.log("ARMLOG " + JSON.stringify({ id: CUR_ID, t: Math.round(t * 1000) / 1000, tag: "held-" + tag, handMouth: Math.round(d * 100) / 100 })); };
let CUR_ID = "";
const rectEnds = (c: P2, w: number, h: number): P2[] => [[c[0] - w / 2, c[1] - h / 2], [c[0] + w / 2, c[1] - h / 2], [c[0] - w / 2, c[1] + h / 2], [c[0] + w / 2, c[1] + h / 2]];
const tableHold = (o: Outfit, h: number, held?: (p: Pen, hands: P2[], t: number, toD: (q: P2) => P2, ends: Ends) => void, before?: (p: Pen, hands: P2[], t: number, toD: (q: P2) => P2) => void, allArms = false) => (_p: Pen, hands: P2[], t: number, toD: (q: P2) => P2) => {
  const m = fromD(toD), arms = LAST_ARMS.map((a) => a.map((q) => [q[0], q[1]] as P2)), el = LAST_ELBOWS.slice(), u = LAST_HEAD.a / 50, hs = hands.map((q) => [q[0], q[1]] as P2), topY = dY(TH, h), col = mix(o.jacket, "#1b1420", 0.5), ends = endsLogger({ ...LAST_HEAD }, t);
  REP.push({ m, draw: (pp) => { before?.(pp, hs, t, toD); arms.forEach((a, i) => { if (allArms || a[2][1] < topY + 40) { pp.stroke(armPath(a, el[i]), 9 * u, "#e9e6f2"); pp.stroke(armPath(a, el[i]), 5.2 * u, col); pp.dot(a[2][0], a[2][1], 5.5 * u); } }); held?.(pp, hs, t, toD, ends); } }); };
/** the table drawn over the figures: pedestal and foot, the rim, the top (walnut), in the plate's place */
const drawTable = (g: CanvasRenderingContext2D, id: string) => { const p = new Pen(g), r = 0.3, ring = (z: number, rr: number) => Array.from({ length: 48 }, (_, i) => P(id, [TBL[0] + rr * Math.cos((i / 48) * Math.PI * 2), TBL[1] + rr * Math.sin((i / 48) * Math.PI * 2), z]));
  p.poly(ring(SZ + 0.04, 0.2), "#c8a250", 4); p.poly([P(id, [TBL[0] - 0.05, TBL[1], TZ - 0.04]), P(id, [TBL[0] + 0.05, TBL[1], TZ - 0.04]), P(id, [TBL[0] + 0.05, TBL[1], SZ + 0.03]), P(id, [TBL[0] - 0.05, TBL[1], SZ + 0.03])], "#c8a250", 4);
  const top = ring(TZ, r), under = ring(TZ - 0.045, r); p.poly(under, "#4a3020", 5); for (let i = 0; i < 48; i++) { const j = (i + 1) % 48; p.poly([top[i], top[j], under[j], under[i]], "#4a3020", 0); } p.poly(top, "#6e4a32", 5); };
/** a shot's over pass for the table: the table, the things on it, then the replays */
const tableOver = (id: string, items?: (g: CanvasRenderingContext2D, t: number) => void) => (g: CanvasRenderingContext2D, t: number) => { drawTable(g, id); items?.(g, t);
  for (const r of REP) { g.save(); g.transform(...r.m); r.draw(new Pen(g)); g.restore(); } REP = []; };
const resetRep = (g: CanvasRenderingContext2D, t: number) => { REP = []; void g; void t; };
const shotStart = (id: string) => (g: CanvasRenderingContext2D, t: number) => { CUR_ID = id; resetRep(g, t); };
/** a flat thing lying on the table top at world (x, y), drawn by fn at the origin in a frame squashed to the table's slant */
const tableSquash = (id: string, x: number, y: number) => { const k = P(id, [x, y, TZ])[1] - P(id, [x, y, TZ + 1])[1]; return Math.max(Math.abs(P(id, [x, y + 0.1, TZ])[1] - P(id, [x, y - 0.1, TZ])[1]), Math.abs(P(id, [x + 0.1, y, TZ])[1] - P(id, [x - 0.1, y, TZ])[1])) / (0.2 * k); };      // (how flat the table top looks there, along whichever way the camera looks into it)
const onTable = (g: CanvasRenderingContext2D, id: string, x: number, y: number, fn: (p: Pen, k: number) => void, rot = 0) => { const c = P(id, [x, y, TZ + 0.004]), k = P(id, [x, y, TZ])[1] - P(id, [x, y, TZ + 1])[1], f = tableSquash(id, x, y);
  g.save(); g.translate(c[0], c[1]); g.scale(1, Math.max(0.08, Math.abs(f))); g.rotate(rot); fn(new Pen(g), k); g.restore(); };
/** the walnut table top drawn in code for the hands-only inserts (a big flat board seen from above, the lower part of the frame) */
const tableTop = (g: CanvasRenderingContext2D) => { g.fillStyle = "#6a4630"; g.fillRect(-20, 820, 1120, 1120); g.strokeStyle = "rgba(40,24,14,0.35)"; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(-20, 900 + i * 120); g.bezierCurveTo(300, 880 + i * 120, 700, 930 + i * 120, 1100, 890 + i * 120); g.stroke(); }
  g.strokeStyle = "#1b1420"; g.lineWidth = 8; g.beginPath(); g.moveTo(-20, 820); g.lineTo(1100, 820); g.stroke(); };

// ==== s1 (0-2.17): the hook: the con man behind the table, the tower whole in the window; his stamp lands on the deed at 0.15 s, he lifts the
//      stamp, takes up the deed in both hands and holds it at his chest: SOLD in red; he grins at us. Slow push-in ====
const CONAT: [number, number] = [TBL[0] + 0.02, 2.02];      // (behind the table, clear of its far rim)
const DEED: V3 = [TBL[0] + 0.06, 1.62, TZ], STSET: V3 = [TBL[0] + 0.21, 1.66, TZ];      // (the deed lies near him on the table; the stamp is set down beside it)
const cd = (id: string, q: V3) => toDes(id, CONAT[0], CONAT[1], SZ, CH, P(id, q));
/** the stamp's way: raised over the deed (frame 1), down on it at 0.15 s (the hit: SOLD), held, lifted, set down beside it (0.62 s) */
const stampHand = (id: string, t: number): P2 => { const d = cd(id, DEED), st = cd(id, STSET), up: P2 = [d[0], d[1] - 14 - 110], hit: P2 = [d[0], d[1] - 14], set: P2 = [st[0], st[1] - 14];
  return t < 0.15 ? lerp2(up, hit, ease(t / 0.15)) : t < 0.38 ? hit : t < 0.5 ? lerp2(hit, [hit[0], hit[1] - 60], ease((t - 0.38) / 0.12)) : t < 0.62 ? lerp2([hit[0], hit[1] - 60], set, ease((t - 0.5) / 0.12)) : set; };
/** the con man stamping the deed, then taking it up in both hands to show SOLD at his chest (shots 1 and 15) */
const stampShot = (id: string): Actor => person(CON, CH, 77, SZ, still(...CONAT), (t) => { const d = cd(id, DEED), inL = ease((t - 0.5) / 0.25), inR = ease((t - 0.62) / 0.13), up = ease((t - 0.8) / 0.3), sh = stampHand(id, t);
    const gL: P2 = [d[0] - 34, d[1] - 4], gR: P2 = [d[0] + 34, d[1] - 4];
    return stand({ facing: 0, expr: t < 0.3 ? "stern" : "grin", look: 0.1, reachR: t < 0.62 ? sh : lerp2(lerp2(sh, gR, inR), [338, 556], up), reachL: lerp2(lerp2(HANG_L, gL, inL), [262, 556], up) }); },
  { hold: tableHold(CON, CH, (p, h, t, _toD, ends) => { if (t < 0.62) { stamp(p, [h[1][0], h[1][1] + 14], 70); ends("stamp", [[h[1][0], h[1][1] - 62], [h[1][0], h[1][1] + 14]]); }
      if (t >= 0.8) { const u = ease((t - 0.8) / 0.25), c: P2 = [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 + lerp(4, 40, u)]; paper(p, c, 128, lerp(26, 96, u), 0, "deed", { sold: 1 }); ends("deed", rectEnds(c, 128, lerp(26, 96, u))); }      // (taken up from the table: flat, then upright at his chest)
      p.dot(h[0][0], h[0][1], 15); p.dot(h[1][0], h[1][1], 15); }) });
/** the things on the table in the suite's wide shots: the cup (never lifted), the deed until it is taken up (SOLD from the hit), the stamp once set down */
const deskItems = (id: string, deedUntil: number, soldAt: number, stampFrom: number) => (g: CanvasRenderingContext2D, t: number) => {
  onTable(g, id, TBL[0] - 0.16, TBL[1] - 0.12, (p, k) => coffee(p, [0, 0], 0.13 * k));
  if (t < deedUntil) onTable(g, id, DEED[0], DEED[1], (p, k) => paper(p, [0, 0], 0.3 * k, 0.22 * k * 3, 0.04, "deed", { sold: t >= soldAt ? 1 : 0 }));
  if (t >= stampFrom) { const ppu = (P(id, [CONAT[0], CONAT[1], SZ])[1] - P(id, [CONAT[0], CONAT[1], SZ + CH])[1]) / 835; stamp(new Pen(g), P(id, STSET), 70 * ppu); } };      // (the same size as in his hand: 70 of his design units)
const s1: Shot = { id: "s1", drift: [1.3, 1.38, 0, 0, -170, 0], capForce: 1720,      // (pushed in on him from frame 1; the tower still whole in the window)
  under: shotStart("s1"), over: tableOver("s1", deskItems("s1", 0.8, 0.15, 0.62)), actors: [stampShot("s1")] };

// ==== s2 (2.17-3.67): close on the deed on the table: SOLD in red over squiggles; his hand comes in from the right edge with a pen and adds a flourish ====
const s2: Shot = { id: "s2", drift: [1.0, 1.04, 0, 0], blur: 12, capForce: 330,
  under: (g, t) => { tableTop(g); const p = new Pen(g); paper(p, [600, 1260], 620, 470, -0.04, "deed", { sold: 1 }); coffee(p, [170, 1060], 150);
    const u = clamp((t - 0.25) / 0.9), pts: P2[] = []; for (let i = 0; i <= 40 * u; i++) { const s = i / 40; pts.push([560 + 290 * s, 1420 + 40 * Math.sin(s * 9) - 30 * s]); }
    if (pts.length > 1) { g.save(); g.strokeStyle = "#1b1420"; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); g.restore(); }      // (the flourish of his signature, drawn as the pen moves)
    const tip = pts[pts.length - 1] ?? [560, 1420], hc: P2 = [tip[0] + 90, tip[1] - 70 + (t < 0.25 ? 300 * (1 - ease(t / 0.25)) : 0)];
    p.line([[tip[0], tip[1]], [hc[0] + 30, hc[1] - 30]], "#2a2a30", 12); edgeHand(p, hc, -1, "#24242c", "#f0c8a8", "right"); },      // (the pen in his hand from the right edge; the forearm leaves the picture within 3.5 hand lengths)
  actors: [] };

// ==== s3 (3.67-5.23): beside the table, he snaps open the newspaper with both hands at his chest; its back shows the drawing of the rusty tower and MAI 1925 ====
const CONM: [number, number] = [E0 + 0.55, 2.9];      // (the con man well behind the table in the medium shots: what he holds at his chest stays clear above its top in the picture)
const s3: Shot = { id: "s3", drift: [1.0, 1.05, 0, 0], capForce: 1720, under: shotStart("s3"), over: tableOver("s3", deskItems("s3", 0, 99, 0)),
  actors: [person(CON, CH, 77, SZ, still(...CONM), (t) => { const o = ease(t / 0.3); return stand({ facing: 0, expr: t < 0.5 ? "stern" : "grin", look: 0.1, headTilt: 5 * pulse(t, 0.35, 0.3), reachL: [lerp(286, 240, o), 556] as P2, reachR: [lerp(314, 360, o), 556] as P2 }); },
    { hold: tableHold(CON, CH, (p, h, t) => { const o = ease(t / 0.3), g = p.g, cx = (h[0][0] + h[1][0]) / 2; g.save(); g.translate(cx, 0); g.scale(Math.max(0.08, o), 1); g.translate(-cx, 0); news(p, h[0], h[1], true, 1, 170); g.restore(); dot2(p, h); }) })] };      // (it unfolds from his hands over 0.3 s: the snap)

// ==== s4 (5.23-6.68): close on the paper's drawing: the rusty tower in scaffolding; a flake of rust drops off; the paper lowers out of the frame
//      and shows his grin (closer on him than shot 3: his hands below the frame) ====
const s4: Shot = { id: "s4", drift: [1.45, 1.5, 0, 0, -210, 330], capForce: 330,
  actors: [person(CON, CH, 77, SZ, still(...CONM), (t) => stand({ facing: 0, expr: "grin", look: 0.1, headTilt: 4 * pulse(t, 1.0, 0.4), reachL: [262, 640] as P2, reachR: [338, 640] as P2 }))],
  under: shotStart("s4"), over: (g, t) => { tableOver("s4", deskItems("s4", 0, 99, 0))(g, t); const p = new Pen(g), dn = ease((t - 0.85) / 0.55) * 1700, top = 300 + dn; p.poly([[30, top], [1050, top], [1050, top + 1500], [30, top + 1500]], "#f0ead8", 9);
    rustyTower(p, [540, top + 1240], 1000, 1, clamp((t - 0.25) / 0.55)); g.save(); g.fillStyle = "#1b1420"; g.font = "900 46px Georgia"; g.textAlign = "right"; g.fillText("MAI 1925", 1010, top + 70); g.restore(); } };      // (the paper close before the camera, lowered out of the frame: behind it, his grin)

// ==== s5 (6.68-8.23): he pins a red rosette of office on his coat, his right hand across his chest, and winks ====
const s5: Shot = { id: "s5", drift: [1.02, 1.08, 0, 0], capForce: 1720, under: shotStart("s5"), over: tableOver("s5", deskItems("s5", 0, 99, 0)),
  actors: [person(CON, CH, 77, SZ, still(...CONM), (t) => { const u = ease((t - 0.15) / 0.35), back = ease((t - 0.85) / 0.3); return stand({ facing: 0, expr: t < 1.0 ? "stern" : "grin", look: 0.15, blink: t > 1.05 && t < 1.35 ? 0.8 : undefined, headTilt: 6 * pulse(t, 1.0, 0.4),
      reachR: [lerp(lerp(372, 268, u), 372, back), lerp(lerp(690, 540, u), 690, back)] as P2 }); },
    { hold: tableHold(CON, CH, (p, h, t) => { const at: P2 = [262, 528]; if (t > 0.5) rosette(p, at, 22); else rosette(p, [h[1][0], h[1][1] - 6], 22); p.dot(h[1][0], h[1][1], 15); }) })],      // (the rosette in his fingers, then pinned at his left breast and left there)
};

// ==== s6 (8.23-10.23): he holds up the forged letter at his chest; lays it flat on the table; takes up the seal and presses it into the red wax on the letter ====
const LET: V3 = [TBL[0] + 0.02, 1.64, TZ], WAX: V3 = [TBL[0] + 0.1, 1.66, TZ], SEAL0: V3 = [TBL[0] + 0.22, 1.7, TZ];
const s6: Shot = { id: "s6", drift: [1.0, 1.05, 0, 0], capForce: 1720, under: shotStart("s6"),
  actors: [person(CON, CH, 77, SZ, still(...CONAT), (t) => { const l = cd("s6", LET), w = cd("s6", WAX), s0 = cd("s6", SEAL0), dn = ease((t - 0.6) / 0.3), back = ease((t - 0.9) / 0.2);
      const tk = ease((t - 0.95) / 0.2), up = ease((t - 1.15) / 0.15), pr = ease((t - 1.32) / 0.12), lf = ease((t - 1.55) / 0.2);
      const rWax: P2 = [w[0], w[1] - 18], rUp: P2 = [w[0], w[1] - 90], rS: P2 = [s0[0], s0[1] - 18];
      const R = t < 0.9 ? lerp2([338, 556], [l[0] + 30, l[1] - 4], dn) : t < 1.15 ? lerp2([l[0] + 30, l[1] - 4], rS, tk) : t < 1.32 ? lerp2(rS, rUp, up) : t < 1.55 ? lerp2(rUp, rWax, pr) : lerp2(rWax, rUp, lf);
      return stand({ facing: 0, expr: t < 0.6 ? "grin" : "stern", look: t < 0.6 ? 0.1 : -0.3, headTilt: t > 0.6 ? 8 : 0, reachL: lerp2(lerp2([262, 556], [l[0] - 30, l[1] - 4], dn), HANG_L, back), reachR: R }); },      /* (both hands lay the letter down; the right takes the seal from beside it, lifts it, presses it into the wax, lifts it away) */
    { hold: tableHold(CON, CH, (p, h, t) => { if (t < 0.9) { const dn = ease((t - 0.6) / 0.3), l = cd("s6", LET), c: P2 = lerp2([(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 + 40], l, dn); paper(p, c, 120, lerp(96, 26, dn), 0, "letter"); }
        if (t >= 1.15) sealTool(p, [h[1][0], h[1][1] + 18], 64); dot2(p, h); }) })],
  over: tableOver("s6", (g, t) => { onTable(g, "s6", TBL[0] - 0.16, TBL[1] - 0.12, (p, k) => coffee(p, [0, 0], 0.13 * k));
    if (t >= 0.9) { const c = P("s6", LET), ppu = (P("s6", [CONAT[0], CONAT[1], SZ])[1] - P("s6", [CONAT[0], CONAT[1], SZ + CH])[1]) / 835; paper(new Pen(g), c, 120 * ppu, 26 * ppu, 0, "letter"); }      // (lying exactly as his hands laid it)
    if (t >= 1.44) onTable(g, "s6", WAX[0], WAX[1], (p, k) => { p.ell(0, 0, 0.05 * k, 0.12 * k, "#b0282a", 3); });      // (the red wax seal, under where the seal pressed)
    if (t < 1.15) { const c = P("s6", SEAL0), k = P("s6", SEAL0)[1] - P("s6", [SEAL0[0], SEAL0[1], SEAL0[2] + 1])[1]; sealTool(new Pen(g), c, 0.12 * k); } }) };

// ==== s7 (10.23-11.73): three dealers in a row in the suite, hats in hand at the chest; their heads turn to the window ====
const D3: [Outfit, number, number, "beret" | "slouch" | "bowler", string][] = [[{ ...YOUNG, hat: "hair" }, YH, 31, "beret", YOUNG.cap!], [{ ...SLOUCH, hat: "hair", hair: "#5a4a3a" }, SLH, 32, "slouch", SLOUCH.cap!], [{ ...STOUT }, STH, 33, "bowler", "#2a2a2e"]];
const s7: Shot = { id: "s7", drift: [1.0, 1.05, 0, 0], capForce: 1720,
  actors: D3.map(([o, h, sd, kind, col], i) => person(o, h, sd, SZ, still(E0 - 2.0 + i * 0.8, -2.2), (t) => { const turn = ease((t - 0.35 - i * 0.12) / 0.35);
    return stand({ facing: turn > 0.5 ? 0 : i === 0 ? 1 : -1, expr: turn > 0.5 ? (i === 2 ? "doubt" : "smile") : "neutral", look: lerp(i === 0 ? 0.5 : -0.5, 0.0, turn), headTilt: -4 * turn + 6 * pulse(t, 0.9 + 0.15 * i, 0.35), reachL: [272, 575] as P2, reachR: [328, 575] as P2 }); },
    { rot: (t) => 2.5 * Math.sin(t * 4 + i * 1.7), hold: (p, h) => { heldHat(p, [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 - 6], 56, kind, col); dot2(p, h); } })) };      // (they shift their weight, turn to the window, and nod one after another)      // (hats held at the chest; they turn from each other to look at the window)

// ==== s8 (11.73-13.23): full figure: the con man points his rolled plan at the tower in the window, held from his chest and out ====
const s8: Shot = { id: "s8", drift: [1.0, 1.04, 0, 0], capForce: 1720,
  actors: [person(CON, CH, 77, SZ, still(...CONAT), (t) => { const u = ease((t - 0.2) / 0.35); return stand({ facing: -1, expr: "grin", look: -0.6 * u, reachL: [lerp(272, 245, u), lerp(556, 540, u)] as P2, reachR: [320, 556] as P2 }); },
    { hold: tableHold(CON, CH, (p, h, t, _toD, ends) => { const u = ease((t - 0.2) / 0.35), a = lerp(2.85, Math.PI + 0.5, u), c = h[0]; plan(p, [c[0], c[1]], 240, a); ends("plan", [[c[0] - Math.cos(a) * 36, c[1] - Math.sin(a) * 36], [c[0] + Math.cos(a) * 240, c[1] + Math.sin(a) * 240]]); dot2(p, h); }) })],      // (from the cut the plan is held low, out to his left, then swung up and out toward the tower: never upright by his face; one length throughout)      // (the plan swung up from his chest toward the tower, its far end well clear of his head)
  under: shotStart("s8"), over: tableOver("s8", deskItems("s8", 0, 99, 0)) };

// ==== s9 (13.23-14.73): close: the young dealer, eyes wide: "Do you deliver?" ====
const s9: Shot = { id: "s9", drift: [1.0, 1.05, 0, 0], capForce: 1720,
  actors: [person(YOUNG, YH, 31, SZ, still(E0 - 0.4, -1.6), (t) => stand({ facing: 0, expr: "nervous", look: 0.0, headTilt: 4 * Math.sin(t * 3), reachL: [270, 600] as P2, reachR: [330, 600] as P2 }),
    { talk: (t) => talkOf(["d01"], 13.23 + t), hold: (p, h) => { heldHat(p, [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 - 6], 56, "beret", YOUNG.cap!); dot2(p, h); } })] };

// ==== s10 (14.73-16.23): two-shot at the table: the young dealer holds up his bid in both hands and grins; the stout dealer behind him frowns and turns away ====
const YAT: [number, number] = [TBL[0] - 0.4, 0.97], CAT: [number, number] = [TBL[0] - 0.4, 1.9];      // (both stand just behind the table as seen from the side camera, beyond its far rim: the table in front of their lower bodies)      // (the two at the table seen from the side: each clear of its rim)
const s10: Shot = { id: "s10", drift: [1.0, 1.04, 0, 0], capForce: 1720, under: shotStart("s10"),
  actors: [person(YOUNG, YH, 31, SZ, still(...YAT), (t) => stand({ facing: 1, expr: "grin", look: 0.5, reachL: [266, 540 - 22 * pulse(t, 0.3, 0.5)] as P2, reachR: [334, 540 - 22 * pulse(t, 0.3, 0.5)] as P2 }),
    { hold: tableHold(YOUNG, YH, (p, h) => { paper(p, [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 + 38], 136, 100, 0, "bid", { seed: 7 }); dot2(p, h); }) }),
    person(STOUT, STH, 33, SZ, still(TBL[0] - 1.6, 1.45), (t) => stand({ facing: t < 0.7 ? 1 : -1, expr: "doubt", look: t < 0.7 ? 0.4 : -0.5, headTilt: 7 * pulse(t, 0.7, 0.5) }), { rot: (t) => -3 * ease((t - 0.7) / 0.4) })],
  over: tableOver("s10", (g) => onTable(g, "s10", TBL[0] - 0.12, TBL[1] - 0.12, (p, k) => coffee(p, [0, 0], 0.13 * k))) };

// ==== s11 (16.23-17.83): close on the table top: the dealer's hand pushes the cheque across from the left edge; the con man's hand comes in from the right edge and draws it in ====
const s11: Shot = { id: "s11", drift: [1.0, 1.03, 0, 0], blur: 12, capForce: 330,
  under: (g, t) => { tableTop(g); const p = new Pen(g); coffee(p, [880, 960], 150);
    const push = ease(t / 0.7), take = ease((t - 0.95) / 0.5), cx = lerp(lerp(180, 520, push), 1250, take), c: P2 = [cx, 1380];
    paper(p, c, 380, 190, -0.06, "cheque", { seed: 11 });
    if (t < 0.85) edgeHand(p, [c[0] - 150 + 0 * push, c[1] - 30], 1, "#7a5434", "#f2cdb0", "left");      // (the dealer's hand on the cheque, pushing it: the hand moves, then the paper)
    else if (t < 1.0) edgeHand(p, [lerp(330, 40, ease((t - 0.85) / 0.15)), 1350], 1, "#7a5434", "#f2cdb0", "left");
    const ch: P2 = [lerp(1200, 660, ease((t - 0.7) / 0.25)) + (cx - 520) * (t > 0.95 ? 1 : 0), 1350]; if (t > 0.7) edgeHand(p, ch, -1, "#24242c", "#f0c8a8", "right"); },      // (the con man's hand comes in, lands on it, and draws it out of the frame)
  actors: [] };

// ==== s12 (17.83-19.73): Poisson's doubt: the young dealer eyes the con man, brows down; the con man shrugs, palms open at his waist; the
//      dealer slides an envelope along the table, his hand on it; it goes into the con man's breast pocket ====
const ENVY = (t: number) => (t < 0.75 ? 1.2 : t < 1.1 ? lerp(1.2, 1.38, ease((t - 0.75) / 0.35)) : 1.38);      // (the dealer pushes the envelope across to the table's middle and keeps his hand on it until the con man's hand is on it too)
const ENVP = (t: number): P2 => P("s12", [TBL[0], ENVY(t), TZ + 0.012]);
const ENVW = 0.14;
const POCK12: P2 = [262, 532];      // (his breast pocket, where his hand brings the envelope: the hand's end point is [262, 522], the envelope's centre 10 below it)      // (the envelope's width in metres: one size on the table and in his hand)
const YD = (q: P2) => toDes("s12", YAT[0], YAT[1], SZ, YH, q);
/** the con man leans toward the table as he reaches for the envelope (degrees about his feet), and his reach is aimed through the lean */
const LEAN12 = (t: number) => -11 * ease((t - 0.95) / 0.3) * (1 - ease((t - 1.45) / 0.3));
const CDr = (q: P2, rot: number): P2 => { const f = P("s12", [CAT[0], CAT[1], SZ]), r = (-rot * Math.PI) / 180, dx = q[0] - f[0], dy = q[1] - f[1]; return toDes("s12", CAT[0], CAT[1], SZ, CH, [f[0] + dx * Math.cos(r) - dy * Math.sin(r), f[1] + dx * Math.sin(r) + dy * Math.cos(r)]); };
const s12: Shot = { id: "s12", drift: [1.0, 1.04, 0, 0], capForce: 1720, under: shotStart("s12"),
  over: tableOver("s12", (g, t) => { onTable(g, "s12", TBL[0] - 0.18, 1.62, (p, k) => coffee(p, [0, 0], 0.13 * k)); if (t < 1.28) onTable(g, "s12", TBL[0], ENVY(t), (p, k) => envelope(p, [0, 0], ENVW * k, 0)); }),
  actors: [person(YOUNG, YH, 31, SZ, still(...YAT), (t) => { const onE = YD(ENVP(Math.min(t, 1.1))), inn = ease((t - 0.45) / 0.3), out = ease((t - 1.3) / 0.3);
      return stand({ facing: 1, expr: t < 0.75 ? "doubt" : "nervous", look: 0.5, reachR: lerp2(lerp2(HANG_R, [onE[0], onE[1] - 6], inn), HANG_R, out) }); },      /* (his hand comes to the envelope, pushes it to the middle, stays on it until the con man has it, then drops back) */
    { hold: tableHold(YOUNG, YH, (p, h) => p.dot(h[1][0], h[1][1], 15)) }),
    person(CON, CH, 77, SZ, still(...CAT), (t) => { const lean = LEAN12(t), onE = CDr(ENVP(1.15), lean), tk = ease((t - 1.0) / 0.22), lf = ease((t - 1.28) / 0.17), pk = ease((t - 1.42) / 0.25), up: P2 = [onE[0] + 10, onE[1] - 70];
      return stand({ facing: 0, expr: t < 0.75 ? "relief" : "grin", look: -0.5, headTilt: 12 * pulse(t, 0.1, 0.6), reachL: t < 1.28 ? lerp2(HANG_L, [onE[0], onE[1] - 6], tk) : t < 1.45 ? lerp2([onE[0], onE[1] - 6], up, lf) : lerp2(up, [262, 522], pk) }); },      /* (facing us, looking at the dealer: his near (left) hand comes down onto the envelope, lifts it over five frames, carries it up to his breast pocket on that side) */      /* (a sigh, his head tilted; his hand comes onto the envelope beside the dealer's, takes it up and tucks it in his breast pocket) */
      { rot: (t) => LEAN12(t), hold: tableHold(CON, CH, (p, h, t, toD, ends) => { const lf = ease((t - 1.28) / 0.17), pk = ease((t - 1.42) / 0.25), tu = ease((t - 1.68) / 0.2), e = toD(ENVP(1.28)), k = Math.hypot(h[0][0] - e[0], h[0][1] - e[1]) < Math.hypot(h[1][0] - e[0], h[1][1] - e[1]) ? 0 : 1, H = h[k];
          const kT = P("s12", [TBL[0], 1.38, TZ])[1] - P("s12", [TBL[0], 1.38, TZ + 1])[1], dpp = Math.hypot(toD([1, 0])[0] - toD([0, 0])[0], toD([1, 0])[1] - toD([0, 0])[1]), wD = ENVW * kT * dpp, f = tableSquash("s12", TBL[0], 1.38), g = p.g;      // (its width in his design units, as it lay on the table)
          if (t >= 1.28) { const c = lerp2(e, [H[0] + 4, H[1] + 10 + tu * wD * 0.5], lf);      // (it stays in his hand all the way up; only once his hand is at the pocket does it slide down into it)
            g.save(); if (t >= 1.66) { const sy = POCK12[1] + 0.275 * wD; g.beginPath(); g.rect(-2000, -2000, 4000, sy + 2000); g.clip(); }      /* (the pocket's edge is at the envelope's bottom edge as it arrives: it then slides down through it, its visible part shrinking frame by frame to a thin top edge) */ g.translate(c[0], c[1]); g.scale(1, lerp(f, 1, lf)); envelope(p, [0, 0], wD, 0); g.restore(); ends("envelope", rectEnds(c, wD, wD * 0.55)); }      // (clipped at the pocket's edge: its top edge stays showing)
          dot2(p, h); }, (p, _h, _t, toD) => { const kT = P("s12", [TBL[0], 1.38, TZ])[1] - P("s12", [TBL[0], 1.38, TZ + 1])[1], dpp = Math.hypot(toD([1, 0])[0] - toD([0, 0])[0], toD([1, 0])[1] - toD([0, 0])[1]), wD = ENVW * kT * dpp, w = wD * 0.47, cx = POCK12[0] + 4, sy = POCK12[1] + 0.275 * wD;
            p.stroke([[cx - w, sy + 2], [cx + w, sy + 2]], 8, "#55555f"); p.stroke([[cx - w, sy], [cx + w, sy]], 3); }, true) })] };      // (the pocket's slit on his coat for the whole shot, drawn under all his arms (replayed), inside the coat)      // (the pocket's slit: drawn under his arms, from the moment the envelope covers it, inside the coat and clear of the buttons)

// ==== s13 (19.73-21.53): the escape: the con man drives the open car away along the street; it pulls away and slides out of the frame, wheels turning, a puff of exhaust; the camera does not pan ====
const s13: Shot = { id: "s13", drift: [1.0, 1.0, 0, 0], capForce: 330,
  under: (g, t) => { const gy = P("s13", [SXs, -3, 0.012])[1], k = gy - P("s13", [SXs, -3, 1.012])[1], go = Math.max(0, t - 0.45), x = 0.5 * 3.0 * go * go, idle = go <= 0;
    g.save(); g.translate(520 + x * k, gy); const hm = car25WithDriver(g, k, t, { spin: x, bump: idle ? 0.006 * Math.sin(t * 40) : 0.004 * Math.sin(t * 25), smoke: t < 0.3 ? 0.25 : 1, expr: "grin" }); g.restore();
    if (LOG) console.log("ARMLOG " + JSON.stringify({ id: "s13", t: Math.round(t * 1000) / 1000, tag: "driver", handMouth: Math.round(hm * 100) / 100 })); },      // (the car takes 0.9 of the width; the engine runs first, then the puff, then it moves)
  actors: [] };

// ==== s14 (21.53-24.13): the young dealer alone holds the deed at his chest; his face falls; he tears it in two (the hands pull first, then the
//      paper splits along one line, each half in its own hand) and turns away ====
const TEAR = 1.15;
const s14: Shot = { id: "s14", drift: [1.0, 1.04, 0, 0], capForce: 330,      // (the captions at the top: the tear stays clear of them)
 
  actors: [person(YOUNG, YH, 31, SZ, still(E0 - 0.4, -3.3), (t) => { const pull = ease((t - 0.95) / 0.2), apart = ease((t - TEAR) / 0.3), turn = ease((t - 1.7) / 0.4);
    return stand({ facing: turn > 0.5 ? 1 : 0, expr: t < 0.45 ? "neutral" : "pained", look: turn * 0.6, headTilt: 9 * ease((t - 0.45) / 0.4) - 4 * turn, reachL: [268 - 10 * pull - 45 * apart, 548] as P2, reachR: [332 + 10 * pull + 45 * apart, 548] as P2 }); },
    { hold: (p, h, t) => { const c: P2 = [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 + 40];
      if (t < TEAR) { const st = ease((t - 0.95) / 0.2); paper(p, c, 150 + 8 * st, 112, 0, "deed", { sold: 1 }); }      // (whole; the hands pulling stretch it a little)
      else { const ap = ease((t - TEAR) / 0.3); deedHalf(p, [h[0][0] + 36 - 0 * ap, c[1]], 150, 112, -0.12 * ap, true); deedHalf(p, [h[1][0] - 36, c[1]], 150, 112, 0.12 * ap, false); }      // (split along one ragged line: each half moves with its own hand)
      dot2(p, h); } })] };

// ==== s15 (24.13-26.33): the suite in its second colours: the con man stamps a new deed again; the grey dealer watches, brows down ====
const s15: Shot = { id: "s15", drift: [1.0, 1.05, 0, 0], capForce: 1720, tint: "rgba(60,100,150,0.24)",      // (the suite in its second colours: a cool evening wash)
  under: shotStart("s15"), over: tableOver("s15", deskItems("s15", 0.8, 0.15, 0.62)),
  actors: [stampShot("s15"), person(SECOND, SEH, 44, SZ, still(E0 - 0.92, 0.7), (t) => stand({ facing: 1, expr: "doubt", look: 0.5, headTilt: 5 * pulse(t, 0.8, 0.6), reachL: [270, 600] as P2, reachR: [330, 600] as P2 }), { hold: (p, h) => dot2(p, h) })] };

// ==== s16 (26.33-28.73): the police counter: the grey dealer slaps the letter down on it with one hand; the officer's eyes go wide and he leans in ====
const SLAP: V3 = [PX - 0.92, 1.0, 0.95];      // (where the letter lands: the counter's open end, beside him)
const s16: Shot = { id: "s16", drift: [1.0, 1.04, 0, 0], capForce: 1720,
  under: (g, t) => { if (t >= 0.62) { const c = P("s16", SLAP); g.save(); g.translate(c[0], c[1]); g.scale(1, 0.3); paper(new Pen(g), [0, 0], 96, 130, 0.1, "letter", { seal: true }); g.restore(); } },      // (drawn before him: his hand stays on top of it)      // (the letter lying on the counter where his hand slapped it down)
  actors: [person(SECOND, SEH, 44, 0, still(PX - 1.3, 1.0), (t) => { const C = toDes("s16", PX - 1.3, 1.0, 0, SEH, P("s16", SLAP)), hi: P2 = [C[0] - 6, C[1] - 34], dn = ease((t - 0.45) / 0.17);
      return stand({ facing: 1, expr: t < 0.6 ? "stern" : "doubt", look: 0.6, headTilt: 6 * pulse(t, 0.7, 0.4), reachR: lerp2([hi[0], hi[1] + 6 * Math.sin(t * 7)], [C[0], C[1] - 8], dn) }); },      /* (from the cut his hand already holds the letter up over the counter, shaking it a little) */      /* (the letter raised a hand's height over the counter, slapped flat onto it, his hand left on it; his arm moves a short way, so its bend never flips) */
      { hold: (p, h, t) => { if (t < 0.62) { const fl = ease((t - 0.45) / 0.17), g = p.g; g.save(); g.translate(h[1][0] + 4, h[1][1] + lerp(58, 6, fl)); g.scale(1, lerp(1, 0.3, fl)); paper(p, [0, 0], 96, 130, lerp(-0.1, 0.1, fl), "letter", { seal: true });      /* (held by its top edge, hanging below his hand: well below his chin) */ g.restore(); } p.dot(h[1][0], h[1][1], 15); } }),
    person(OFFICER, OFH, 55, 0, still(PX + 0.1, 1.9), (t) => stand({ facing: -1, expr: t < 0.7 ? "neutral" : "shock", look: -0.5, headTilt: 6 * pulse(t, 1.6, 0.5), reachL: [270, 640] as P2, reachR: [330, 640] as P2 }), { rot: (t) => -7 * ease((t - 0.85) / 0.4), hold: (p, h) => dot2(p, h),
      clip: () => { const a = P("s16", [PX - 1.1, 0.65, 0.95]), b = P("s16", [PX + 2.7, 0.65, 0.95]); return [[a[0], a[1]], [b[0], b[1]], [b[0], -3000], [a[0], -3000]]; } })] };      // (the officer behind the counter: hidden below its top; his eyes go wide at the slap and he leans in toward the letter)

// ==== s17 (28.73-30.73): the steamer at sea: the con man at the rail, his legs hidden behind the solid bulwark; the funnel smokes, a gull passes, the horn sounds ====
const s17: Shot = { id: "s17", drift: [1.8, 1.86, 0, 0, 0, 300], capForce: 330,
  under: (g, t) => { const f = P("s17", [QX + 1.3, QY - 8.0, 4.6]); funnelSmoke(g, f, 45, t + 0.7); },
  over: (g, t) => { const x = -120 + 700 * t, y = 420 - 40 * Math.sin(t * 2); gull(g, [x, y], 40, t * 9); },
  actors: [person(CON, CH, 77, 0, still(QX, QY - 0.6), (t) => stand({ facing: t < 1.0 ? -1 : 0, expr: t < 1.0 ? "smile" : "grin", look: t < 1.0 ? -0.6 : 0.1, headTilt: 3 * Math.sin(t * 2.5), reachL: [272, 640] as P2, reachR: [328, 640] as P2 }),
    { rot: (t) => 1.5 * Math.sin(t * 2.2), hold: (p, h) => dot2(p, h), clip: () => { const a = P("s17", [QX - 40, QY, 1.12]), b = P("s17", [QX + 40, QY, 1.12]); return [[a[0], a[1]], [b[0], b[1]], [b[0], -3000], [a[0], -3000]]; } })] };      // (above the bulwark only; the ship rolls a little)

// ==== s18 (30.73-32.43): the tower outside at dusk, a slow pull-back; the light from the windows of the houses round it, the tower never lit ====
const s18: Shot = { id: "s18", drift: [1.14, 1.0, 0, 0], capForce: 1720, actors: [] };

// ==== s19 (32.43-33.16): shot 1's set-up: the stamp comes up into his hand under "offers?"; the last frame meets frame 1 ====
const s19: Shot = { id: "s19", drift: [1.36, 1.3, 0, 0, -170, 0], capForce: 1720,      // (ends on shot 1's first framing: the loop)
  under: shotStart("s19"), over: tableOver("s19", deskItems("s19", 99, 99, 99)),
  actors: [person(CON, CH, 77, SZ, still(...CONAT), (t) => { const u = ease(t / 0.62), st = cd("s19", STSET); return stand({ facing: 0, expr: t < 0.35 ? "grin" : "stern", look: 0.1, reachL: HANG_L, reachR: lerp2([st[0], st[1] - 14], stampHand("s19", 0), u) }); },
    { hold: tableHold(CON, CH, (p, h, _t, _toD, ends) => { stamp(p, [h[1][0], h[1][1] + 14], 70); ends("stamp", [[h[1][0], h[1][1] - 62], [h[1][0], h[1][1] + 14]]); p.dot(h[1][0], h[1][1], 15); }) })] };      // (the stamp taken up from the table to where shot 1's first frame has it, his face back to stern: the last frame meets frame 0)

const SHOTS: Shot[] = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14, s15, s16, s17, s18, s19];
export const EIFFEL_EMU_S = END;
const BY_ID = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
void LAST_HEAD;

export const EiffelEmuFilm: React.FC<{ muted?: boolean }> = ({ muted }) => {
  const T = useT(); const spec = SPECS.find((q) => T >= q.t0 && T < q.t1) ?? SPECS.filter((q) => q.t0 < 50)[18];
  return <>
    <ShotView shot={BY_ID[spec.id]} spec={spec} t={T - spec.t0} words={WORDS} T={T} />
    {muted ? null : <Audio src={staticFile("craft/eiffel-emu.wav")} />}
  </>; };
