// Short 4: "1945: Americans and Germans Fought Together. Against the SS." (the Battle for Castle Itter), in the Emu look: code-drawn toon
// figures over our own Blender plates (public/itr). Shot list: granskning/castle-itter/bildlista-v1.md. Every action has an approved precedent
// (Roberts v11, Blackbeard v13); arms bend at a real elbow (toon `elbow`, 0.5-0.95 of the arm); every held prop is drawn from the real hands;
// every effect comes after its cause. Shot 1 is built and swept first (the decision, change 1).
import React from "react";
import { Audio, staticFile, getInputProps } from "remotion";
import { Pen, bodyFront, setGlasses, LAST_HANDS, LAST_ARMS, LAST_REST, LAST_HEAD, mix, INK, type FrontOpts, type Outfit } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, armlog, type Shot, type Actor, type P2, type V3 } from "./engine";
import { LEE, GERMAN, BERET, GANGL, GI, ELDER, CREW, GLASSES_ELDER, SS, SS2, SS3, SS_CAP, SS_BARE, BASQUE } from "./looks";
import { WORDS, talkOf as talkOfIt, rifle, pistol, flash, puff, chips, spark, tracer, STONE, STONE_D, sherman, car, truck, whiteFlag, board, ammoBox, clip as clipProp, racket, lyingCap, keys, leaf, fire, stoneFall, hatchAt, truckOpen, flak88, ball } from "./cast";

const L0 = 2.3;
const stand = (o: Partial<FrontOpts> = {}): FrontOpts => ({ mode: "stand", light: L0, armKeep: true, elbow: true, reachFront: true, ...o });
const still = (x: number, y: number) => () => [x, y] as [number, number];
type Fr = { ft: number[]; k: number };
const frameOf = (id: string, x: number, y: number, h: number, z = 0): Fr => { const ft = proj(id, [x, y, z]), hd = proj(id, [x, y, z + h]); return { ft, k: (ft[1] - hd[1]) / 835 }; };
const toPic = (F: Fr, d: P2): P2 => [F.ft[0] + (d[0] - 300) * F.k, F.ft[1] + (d[1] - 985) * F.k];
const toDes = (F: Fr, q: P2): P2 => [(q[0] - F.ft[0]) / F.k + 300, (q[1] - F.ft[1]) / F.k + 985];
const P = (id: string, q: V3): P2 => { const v = proj(id, q); return [v[0], v[1]]; };
const soft = (u: number) => 0.5 * clamp(u) + 0.5 * ease(u);
const mixP = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
let SCR: Pen | null = null;
const SEED_OF = new Map<Outfit, number>([[LEE, 41], [GERMAN, 43]]);
const handsOf = (o: Outfit, f: FrontOpts): P2[] => { if (!SCR) { const cv = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(600, 1000) : document.createElement("canvas"); SCR = new Pen(cv.getContext("2d") as CanvasRenderingContext2D); }
  bodyFront(SCR, o, { seed: SEED_OF.get(o) ?? 1, ...f }); return LAST_HANDS.map((q) => [q[0], q[1]] as P2); };
const dotR = () => (5.5 * 2 * LAST_HEAD.a) / 100;
void mix; void INK; void armlog; void mixP;

// ---- the castle's numbers (blender/deck/set.py, ITTER) ----
const Z0 = 8.0, WT = Z0 + 7.0, PAR_X = 484.9, PAR_TOP = WT + 1.0;
const MANH = 1.8;

// ---- rifles resting on the stone (shots 1 and 15; the decision, change 1): the front hand lies on the stone beside the forend and the rear hand
//      holds the stock, both at 0.6-0.9 of the arm; the rifle is drawn from the rear shoulder (its butt) through its rest on the stone ----
type Rest = { x: number; F: Fr; R: P2; S0: P2; S1: P2; L: number };
/** where a man facing left (-1) stands on the walk at y so that the rest point on the parapet top lies 0.86 of an arm from his front shoulder */
const restFor = (id: string, o: Outfit, y: number, fc: 0 | 1 | -1 = 0): Rest => { let best: Rest | null = null;
  for (let x = 485.45; x <= 485.9; x += 0.01) { const F = frameOf(id, x, y, MANH, WT); handsOf(o, stand({ facing: fc })); const S0 = LAST_ARMS[0][0], S1 = LAST_ARMS[1][0], L = LAST_REST[0], R = toDes(F, P(id, [PAR_X, y, PAR_TOP + 0.04]));
    const d = Math.hypot(R[0] - S0[0], R[1] - S0[1]) / L, r: Rest = { x, F, R, S0, S1, L }; if (!best || Math.abs(d - 0.86) < Math.abs(Math.hypot(best.R[0] - best.S0[0], best.R[1] - best.S0[1]) / best.L - 0.86)) best = r; }
  return best as Rest; };
const restCache = new Map<string, Rest>();
const rest = (id: string, o: Outfit, y: number) => { const k = `${id}|${y}|${o.jacket}`; if (!restCache.has(k)) restCache.set(k, restFor(id, o, y)); return restCache.get(k) as Rest; };
/** the man's pose: the front hand on the stone just behind the rest point, the rear hand on the stock 0.66 of an arm along from the rear shoulder */
const aimPose = (r: Rest, t: number, kick: number, o: Partial<FrontOpts> = {}): FrontOpts => { const ux = r.R[0] - r.S1[0], uy = r.R[1] - r.S1[1], d = Math.hypot(ux, uy) || 1;
  const front: P2 = [r.R[0] + (ux / d) * 0.1 * r.L, r.R[1] + 6], grip: P2 = [r.S1[0] + (ux / d) * 0.66 * r.L + kick * 6, r.S1[1] + (uy / d) * 0.66 * r.L];
  return stand({ facing: 0, expr: "stern", look: 0, headTilt: -3 + 2 * Math.sin(t * 2.3) - kick * 4, reachL: front, reachR: grip, ...o }); };
/** the shots a man fires (seconds into the shot) */
const SHOTS_LEE = [0.0, 1.0], SHOTS_GER = [0.5, 1.45];
const kickAt = (t: number, shots: number[]) => shots.reduce((m, s) => Math.max(m, t >= s && t < s + 0.2 ? 1 - (t - s) / 0.2 : 0), 0);
/** the west parapet's stone between the camera and the men: everything below the sill's front edge, and each merlon above it (its projected hull) */
const hull = (pts: P2[]): P2[] => { const q = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo: P2[] = [], up: P2[] = [];
  for (const p of q) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (const p of [...q].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return [...lo.slice(0, -1), ...up.slice(0, -1)]; };
const stoneClip = (id: string): P2[] => { const NAN: P2 = [NaN, NaN], a = P(id, [485.2, -11.0, PAR_TOP]), b = P(id, [485.2, -5.6, PAR_TOP]), out: P2[] = [[-500, -500], [1580, -500], [1580, 2500], [-500, 2500], NAN];
  out.push([-500, a[1] + (b[1] - a[1]) * ((-500 - a[0]) / (b[0] - a[0]))], [1580, a[1] + (b[1] - a[1]) * ((1580 - a[0]) / (b[0] - a[0]))], [1580, 2500], [-500, 2500], NAN);
  const M: [number, number][] = [[-11.8, -10.65], [-9.95, -8.65], [-7.95, -6.8], [-5.8, -4.8]];      /* (the merlons near the men, with the two narrowed embrasures' jambs: set.py "itter jamb") */
  for (const [ya, yb] of M) { const c: P2[] = []; for (const x of [484.6, 485.2]) for (const yy of [ya, yb]) for (const z of [PAR_TOP, PAR_TOP + 0.75]) c.push(P(id, [x, yy, z])); out.push(...hull(c), NAN); }
  return out; };
const rifleman = (id: string, o: Outfit, y: number, shots: number[], seed: number): Actor => ({ o, h: MANH, seed, sharp: true, lift: () => WT, clip: () => stoneClip(id),
  at: (t) => { const r = rest(id, o, y); return [r.x + 0.03 * kickAt(t, shots), y]; },
  f: (t) => aimPose(rest(id, o, y), t, kickAt(t, shots)),
  hold: (p, h, t) => { const r = rest(id, o, y), kk = kickAt(t, shots), butt: P2 = [r.S1[0] + 4, r.S1[1] + 10], tip = toDes(r.F, P(id, [PAR_X - 0.5, y, PAR_TOP + 0.1])), over = Math.hypot(tip[0] - r.R[0], tip[1] - r.R[1]) / (Math.hypot(r.R[0] - butt[0], r.R[1] - butt[1]) || 1), m = rifle(p, butt, [r.R[0], r.R[1] - 2], 15, Math.min(0.9, over));      /* (the barrel ends just past the sill, in the embrasure: nothing drawn over the merlon nearer the camera) */
    p.dot(h[1][0], h[1][1], dotR()); p.dot(h[0][0], h[0][1], dotR()); void kk;      /* (both hands drawn again over the rifle: on the stock and on the stone) */
    p.ell(m[0], m[1], 7, 6, "#141416", 3);      /* (the muzzle, pointing at us) */
    for (const s of shots) { flash(p, m, 70, (t - s) / 0.12, 90); puff(p, [m[0], m[1] - 30], 56, (t - s - 0.06) / 0.7); } } });

// ---- s1a (0-0.79, "Americans and") and s1b (0.79-1.13, "Germans"): the hook as two matched close-ups (the reviewer's choice A): each man alone
//      in his embrasure between two merlons, seen from outside the wall, waist-up behind the stone, shouting, his pistol aimed straight out over
//      the parapet at us (the gun drawn front-on: the muzzle a dark ring; the arm bent at a real elbow at 0.5 L, across the body), the flash
//      bursting from the muzzle; incoming strikes on the merlons and the sill beside him: a spark first, then chips ----
const arcAt = (o: Outfit, f: FrontOpts, i: number, a: number, r: number): P2 => { handsOf(o, f); const S = LAST_ARMS[i][0], L = LAST_REST[i], t = (a * Math.PI) / 180; return [S[0] + r * L * Math.cos(t), S[1] + r * L * Math.sin(t)]; };
/** the pistol seen from its muzzle end, held at h (design units): grip below the hand, the slide round the muzzle, the muzzle a dark ring */
const pistolFront = (p: Pen, h: P2, s = 2.4, side = 1): P2 => { const g = p.g; g.save(); g.translate(h[0], h[1]); g.scale(s * side, s);      /* (a pistol aimed at us: the grip down into the hand, the slide foreshortened toward us, wider at the muzzle end, a front sight on top, the bore a dark hole) */
  p.poly([[-5, 4], [6, 4], [9, 20], [-3, 22]], "#3a2a20", 2.2); p.poly([[-7, 2], [7, 2], [13, -18], [-11, -18]], "#3a3c40", 2.4); p.poly([[-12, -18], [14, -18], [14, -30], [-12, -30]], "#2e3034", 2.4);
  p.poly([[0, -30], [3, -30], [2.4, -34], [0.6, -34]], "#2e3034", 1.4); p.ell(1, -24, 5.5, 4.8, "#050506", 1.6); g.restore(); return [h[0] + side * s, h[1] - 24 * s]; };
/** an incoming round's whole chain, cause first (the reviewer's B, condition 2): a tracer streak in from the enemy's side (from just in front of
 *  the camera) to the stone, then the spark on the stone, then the chips flying away from the face; t0 the tracer's start */
const incoming = (p: Pen, id: string, hit: V3, from: V3, t: number, t0: number, away: 1 | -1, s = 90, seed = 3) => { const b = P(id, hit), a0 = P(id, from), a: P2 = [b[0] + (a0[0] - b[0] >= 0 ? 1 : -1) * 260, 1990]; void a0;      /* (the round streaks in from the picture's near bottom edge, always seen before its spark) */
  tracer(p, a, b, (t - t0) / 0.1, 0.45, 7); spark(p, b, s, (t - t0 - 0.08) / 0.22); chips(p, b, s, (t - t0 - 0.1) / 0.6, seed, (-away) as 1 | -1); };      /* (world +y is picture left from outside the wall: the chips fly outward, away from the face) */
/** the man's flinch after a strike at time th: the head jerks away from it (deg), the brows up for a moment */
const flinch = (t: number, hits: number[]) => hits.reduce((m, h) => { const u = (t - h - 0.14) / 0.32; return u < 0 || u > 1 ? m : Math.max(m, Math.sin(Math.PI * Math.min(1, u * 1.6)) * (1 - u * 0.4)); }, 0);
/** a man pinned down in his embrasure, seen from outside: waist-up behind the stone, shouting, both hands down behind the parapet; he jerks away
 *  from each strike (headTilt, a lean), shock for a beat, then shouts again; look: where he looks between strikes */
const pinned = (id: string, o: Outfit, y: number, hits: { t: number; side: 1 | -1 }[], seed: number, look = 0, older = false, lookAt?: (t: number) => number): Actor => ({ o, h: MANH, seed, sharp: true, lift: () => WT, clip: () => stoneClip(id), at: () => [485.55, y],
  rot: (t) => hits.reduce((m, h) => m + h.side * 6 * flinch(t, [h.t]), 0) + 1.5 * Math.sin(t * 4.3 + seed),
  f: (t) => { const fl = flinch(t, hits.map((h) => h.t)), sd = hits.reduce((m, h) => (flinch(t, [h.t]) > 0.01 ? h.side : m), 0), base = stand({ facing: 0 });
    const lk = lookAt ? lookAt(t) : look - sd * 0.6 * fl, fc: 0 | 1 | -1 = Math.abs(lk) > 0.9 && fl < 0.1 ? (lk > 0 ? 1 : -1) : 0, shoutNow = Math.sin(t * 13 + seed) > -0.2;
    return stand({ facing: fc, expr: fl > 0.35 ? "startled" : shoutNow ? "shout" : "stern", look: lk, headTilt: sd * 16 * fl + 2 * Math.sin(t * 5 + seed), reachL: arcAt(o, base, 0, 90, 0.9), reachR: arcAt(o, base, 1, 90, 0.9) }); },      /* (the head jerks AWAY from the strike; the mouth opens and closes while he shouts; he turns to look at the other man) */
  talk: (t) => 0.55 + 0.4 * Math.abs(Math.sin(t * 8.5 + seed)),
  hold: (p) => { if (older) { const hd = LAST_HEAD; for (const sd of [-1, 1]) p.poly([[hd.x + sd * hd.a * 0.99, hd.y - hd.b * 0.3], [hd.x + sd * hd.a * 0.86, hd.y - hd.b * 0.3], [hd.x + sd * hd.a * 0.82, hd.y + hd.b * 0.08], [hd.x + sd * hd.a * 0.95, hd.y + hd.b * 0.08]], "#d2d0c8", 1.6); } } });      /* (grey sideburns below the cap) */      /* (grey hair at the temples below the cap, no outline) */
// ---- s1a (0-0.79, "Americans and"): Lee alone in his embrasure, pinned down: frame 1 already shows the first strike's spark on the stone beside
//      him and his head jerking away; a second round comes in at 0.42 s, cause first ----
const S1A_HITS: { t: number; side: 1 | -1 }[] = [{ t: -0.07, side: 1 }, { t: 0.36, side: -1 }];      /* (frame 1: the first tracer arriving, its spark on the next frames) */
const duckA = (t: number) => 0.5 * soft((t - 0.06) / 0.16) * (1 - soft((t - 0.32) / 0.25)) + 0.45 * soft((t - 0.5) / 0.14);      /* (he ducks after each strike, rises, ducks again) */
const S1A: Shot = { id: "s1a", blur: 1.0, focus: 4, drift: [1.0, 1.03, 0, 0], capY: 260, actors: [{ ...pinned("s1a", LEE, -8.3, S1A_HITS, 41), lift: (t: number) => WT - duckA(t) }],
  over: (g, t) => { const p = new Pen(g); S1A_HITS.forEach((h, k) => { incoming(p, "s1a", [484.75, -8.3 + h.side * 0.22, 16.02], [484.2, -8.3 + h.side * 0.4, 16.3], t, h.t, h.side, 150, 3 + 7 * k); const c = P("s1a", [484.75, -8.3 + h.side * 0.22, 16.02]); for (let q = 0; q < 4; q++) { const u = clamp((t - h.t - 0.09) / 0.5); if (u > 0 && u < 1) { const x = c[0] + h.side * (60 + 90 * q) * u, y = c[1] - 80 * u + 420 * u * u + 30 * q; p.poly([[x - 26, y - 18], [x + 22, y - 24], [x + 28, y + 14], [x - 20, y + 22]], q % 2 ? STONE : STONE_D, 0); } } });      /* (the merlon's edge splinters: big stone chunks fly off, away from his face) */      /* (the rounds strike the sill just in front of him) */ } };
// ---- s1b (0.79-1.13, "Germans"): the older German in the same framing, mirrored, a round striking beside him ----
const S1B_HITS: { t: number; side: 1 | -1 }[] = [{ t: 0.0, side: -1 }];
const S1B: Shot = { id: "s1b", blur: 1.0, focus: 4, drift: [1.03, 1.05, 0, 0], capY: 260, flip: true, actors: [pinned("s1b", GERMAN, -10.3, S1B_HITS, 43, 0, false)],
  over: (g, t) => { const p = new Pen(g); S1B_HITS.forEach((h, k) => incoming(p, "s1b", [484.75, -10.3 + h.side * 0.2, 16.02], [484.2, -10.3 + h.side * 0.45, 16.3], t, h.t, h.side, 130, 17 + k)); } };
// ---- s2 (1.13-3.7, "side by side, against the SS."): both men side by side in one embrasure, seen from outside, pinned down: tracers fly over
//      their heads from the treeline, rounds strike the merlons beside them; they flinch, then look at each other and shout ----
const S2_OVER = [0.15, 0.6, 1.05, 1.5, 1.95, 2.35], S2_HITS: { t: number; side: 1 | -1 }[] = [{ t: 0.4, side: -1 }, { t: 1.3, side: 1 }, { t: 2.1, side: -1 }];
const S2: Shot = { id: "s2", blur: 1.1, focus: 4, drift: [1.0, 1.04, 0, 0], capY: 260,
  actors: [pinned("s2", GERMAN, -6.0, S2_HITS.filter((h) => h.side > 0), 43, 0, false, (t) => (t > 0.7 && t < 1.25) || t > 2.4 ? 1 : 0.2), pinned("s2", LEE, -6.62, S2_HITS.filter((h) => h.side < 0), 41, 0, false, (t) => (t > 0.75 && t < 1.25) || t > 2.45 ? -1 : -0.2)],
  over: (g, t) => { const p = new Pen(g); S2_OVER.forEach((t0, k) => { const yy = -6.3 + (k % 3 - 1) * 0.3; const a0 = P("s2", [484.0, yy - 0.3, 17.25]), a1 = P("s2", [486.5, yy + 0.2, 19.6]), ext: P2 = [a0[0] + (a1[0] - a0[0]) * 3, a0[1] + (a1[1] - a0[1]) * 3]; tracer(p, a0, ext, (t - t0) / 0.2, 0.25, 6); });      /* (well above their heads, flying on out of the top of the picture) */
    S2_HITS.forEach((h, k) => incoming(p, "s2", [484.75, -6.3 + h.side * 0.32, 16.02], [484.1, -6.3 + h.side * 0.6, 16.35], t, h.t, h.side, 110, 29 + k));      /* (the tracer comes in above the sill) */ } };
// ---- s15a (31.1-32.3, "Some French prisoners fought too."): the keep's front from the courtyard: muzzle flashes from the lit windows, the
//      prisoners small dark silhouettes in them (the reviewer: no gun aimed at the camera anywhere in the film) ----
const WIN15 = [{ y: -1.8, z: Z0 + 8.0, t: [0.15, 0.7] }, { y: 1.8, z: Z0 + 8.0, t: [0.4, 0.95] }, { y: -5.5, z: Z0 + 8.0, t: [0.3, 0.85] }];      /* (only the upper windows, each lit with its silhouette and rifle; none in the big glazed window) */
const S15A: Shot = { id: "s15a", blur: 1.2, focus: 8, drift: [1.0, 1.04, 0, 0], capY: 260, actors: [],
  over: (g, t) => { const p = new Pen(g); for (const w of WIN15) { const c = P("s15a", [498.88, w.y, w.z - 0.3]), k = Math.abs(P("s15a", [498.88, w.y, w.z])[1] - P("s15a", [498.88, w.y, w.z + 1])[1]);
    const wc = P("s15a", [498.88, w.y, w.z]); if (w.z > Z0 + 5) p.poly([P("s15a", [498.86, w.y - 0.6, w.z - 0.9]), P("s15a", [498.86, w.y + 0.6, w.z - 0.9]), P("s15a", [498.86, w.y + 0.6, w.z + 0.9]), P("s15a", [498.86, w.y - 0.6, w.z + 0.9])], "#c8915a", 0); void wc;      /* (the window lit warm from inside) */
    const kick = w.t.reduce((m, t0) => Math.max(m, t >= t0 && t < t0 + 0.15 ? 1 - (t - t0) / 0.15 : 0), 0); g.save(); g.translate(0, -kick * 4);
    p.ell(c[0], c[1] - k * 0.15, k * 0.16, k * 0.2, "#16161a", 0); p.poly([[c[0] - k * 0.32, c[1] + k * 0.5], [c[0] + k * 0.32, c[1] + k * 0.5], [c[0] + k * 0.25, c[1] + k * 0.05], [c[0] - k * 0.25, c[1] + k * 0.05]], "#16161a", 0);      /* (a prisoner's head and shoulders, a dark silhouette in the window) */
    const m = P("s15a", [498.8, w.y - 0.7, w.z - 0.25]); p.stroke([[c[0] + k * 0.05, c[1] + k * 0.12], m], Math.max(3, k * 0.05), "#16161a"); g.restore();      /* (his rifle out of the window: the flash comes from its muzzle) */
    for (const t0 of w.t) { flash(p, m, k * 0.45, (t - t0) / 0.12, 180); puff(p, [m[0] - k * 0.35, m[1] + k * 0.05], k * 0.28, (t - t0 - 0.05) / 0.6); } } } };
// ---- s15b (32.3-33.2): close on the hall window from the courtyard: the beret prisoner at the sill; a tracer comes in through the pane, the glass
//      cracks where it struck, and he ducks down below the sill (cause, crack, duck) ----
const S15B_T = 0.18;
const glassClip = (id: string): P2[] => { const a = P(id, [498.9, -1.4, Z0 + 2.6]), b = P(id, [498.9, 1.4, Z0 + 2.6]), c = P(id, [498.9, 1.4, Z0 + 5.4]), d = P(id, [498.9, -1.4, Z0 + 5.4]); return [a, b, c, d]; };
const S15B: Shot = { id: "s15b", blur: 1.0, focus: 3, drift: [1.0, 1.03, 0, 0], capY: 260,
  actors: [{ o: BERET, h: MANH, seed: 47, sharp: true, at: () => [499.6, 0.75], clip: () => glassClip("s15b"),      /* (v8: in the left pane, clear of the window's middle bar, which stands in front of him) */
    lift: (t) => Z0 + 1.25 - 1.5 * soft((t - S15B_T - 0.14) / 0.34),      /* (only his chest and head above the sill; down until even the beret is below it) */      /* (he drops below the sill after the crack: his knees bend out of sight) */
    f: (t) => stand({ facing: 0, expr: t < S15B_T + 0.1 ? "stern" : "startled", look: t < S15B_T + 0.1 ? -0.6 : 0, reachL: arcAt(BERET, stand({ facing: 0 }), 0, 95, 0.88), reachR: arcAt(BERET, stand({ facing: 0 }), 1, 85, 0.88), headTilt: t > S15B_T + 0.1 ? 8 : 0 }), talk: () => 0 }],
  over: (g, t) => { const p = new Pen(g), hit = P("s15b", [498.89, 0.55, Z0 + 4.4]), from = P("s15b", [493.0, -2.5, Z0 + 3.4]); tracer(p, from, hit, (t - S15B_T + 0.1) / 0.1, 0.5, 7);
    { const q = glassClip("s15b"); p.stroke([mixP(q[0], q[3], 0.72), mixP(q[1], q[2], 0.72)], 7, "#4a3a2a"); g.save(); g.globalAlpha = 0.22; p.poly(q, "#bcd6e6", 0); g.globalAlpha = 0.35; for (const u of [0.2, 0.55]) p.poly([[q[0][0] + (q[1][0] - q[0][0]) * u, q[0][1]], [q[0][0] + (q[1][0] - q[0][0]) * (u + 0.08), q[0][1]], [q[3][0] + (q[2][0] - q[3][0]) * (u + 0.2), q[3][1]], [q[3][0] + (q[2][0] - q[3][0]) * (u + 0.12), q[3][1]]], "#ffffff", 0); g.restore(); }      /* (glass: a cool tint and two reflections over him) */
    if (t >= S15B_T) { const k = clamp((t - S15B_T) / 0.08); for (let r = 0; r < 7; r++) { const a = r * 0.9 + 0.3, L = (40 + 30 * ((r * 37) % 5)) * k; p.stroke([hit, [hit[0] + Math.cos(a) * L, hit[1] + Math.sin(a) * L]], 3, "#f2f4f6"); } p.ell(hit[0], hit[1], 9, 9, "#1a1a1e", 2); } } };

// ---- helpers for the remaining shots (choice B: simple shots of proven kinds, action every 1-2 s) ----
import SHOTSPEC from "./shots.json";
/** a ground spot relative to a shot's own camera: dist metres ahead, side metres to the right (picture right) */
const spot = (id: string, dist: number, side: number): [number, number] => { const c = (SHOTSPEC as unknown as { shots: { id: string; cam: { from: number[][]; at: number[] } }[] }).shots.find((q) => q.id === id)!.cam, f = c.from[0], a = c.at;
  const fx = a[0] - f[0], fy = a[1] - f[1], L = Math.hypot(fx, fy) || 1, ux = fx / L, uy = fy / L; return [f[0] + ux * dist + uy * side, f[1] + uy * dist - ux * side]; };
const pxm = (id: string, q: V3) => P(id, q)[1] - P(id, [q[0], q[1], q[2] + 1])[1];
const mz = (x: number, y: number) => { const u = 1 - ((x - 500) / 70) ** 2 - (y / 60) ** 2; return Math.max(0, -6 + 14 * Math.sqrt(Math.max(0, u))); };
const HX = 600, HY = 0, KX = 700, KY = 120;
const fig = (o: Outfit, x: number, y: number, z: number, f: (t: number) => FrontOpts, seed: number, extra: Partial<Actor> = {}): Actor => ({ o, h: MANH, seed, sharp: true, at: () => [x, y], lift: () => z, f, ...extra });
/** round glasses over the elder's eyes, from the head just drawn (design units); facing as drawn */
const glassesOn = (p: Pen, fc: number, low = 0) => { const hd = LAST_HEAD, u = hd.a / 50, fx = hd.x + 7 * u * fc, ex = 13 * u; for (const sd of [-1, 1]) p.ell(fx + sd * ex, hd.y + low * u, 9.5 * u, 8.5 * u, null, 2.4 * u); p.stroke([[fx - ex + 9.5 * u, hd.y + low * u - u], [fx + ex - 9.5 * u, hd.y + low * u - u]], 2.2 * u); };
const glassOver = (g: CanvasRenderingContext2D, id: string) => { const p = new Pen(g), q = glassClip(id); g.save(); g.globalAlpha = 0.2; p.poly(q, "#bcd6e6", 0); g.globalAlpha = 0.4; for (const u of [0.15, 0.5]) p.poly([[q[0][0] + (q[1][0] - q[0][0]) * u, q[0][1]], [q[0][0] + (q[1][0] - q[0][0]) * (u + 0.07), q[0][1]], [q[3][0] + (q[2][0] - q[3][0]) * (u + 0.2), q[3][1]], [q[3][0] + (q[2][0] - q[3][0]) * (u + 0.13), q[3][1]]], "#ffffff", 0); g.restore();
  p.stroke([mixP(q[0], q[3], 0.72), mixP(q[1], q[2], 0.72)], 7, "#4a3a2a"); };      /* (only the transom, well above his head: no bar across a face) */      /* (a pane: a cool tint, two reflections, its glazing bars) */
const slopeAt = (id: string, q: V3) => { const a = P(id, [q[0] - 1.5, q[1], mz(q[0] - 1.5, q[1])]), b = P(id, [q[0] + 1.5, q[1], mz(q[0] + 1.5, q[1])]); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
/** the world x (on the tank's line) where a figure stands so that it shows in the picture right in the hatch's opening: the opening's middle is
 *  0.225 m behind the turret's centre (sherman() draws the lid from -0.6 to +0.15 m), on the tank's facing side f */
/** the hatch opening's picture point for a tank at q facing f, tilted (when tilt) to the slope as shermanAt draws it */
const hatchPic = (id: string, q: V3, f: 1 | -1, tilt = false): P2 => { const c = P(id, q), s = pxm(id, q), a0 = tilt ? slopeAt(id, q) : 0, a = Math.abs(a0) > Math.PI / 2 ? a0 - Math.sign(a0) * Math.PI : a0, lx = f * -0.225 * s, ly = -2.95 * s; return [c[0] + lx * Math.cos(a) - ly * Math.sin(a), c[1] + lx * Math.sin(a) + ly * Math.cos(a)]; };
const inHatch = (id: string, q: V3, f: 1 | -1, tilt = false): [number, number] => { const target = hatchPic(id, q, f, tilt)[0], c = (SHOTSPEC as unknown as { shots: { id: string; cam: { from: number[][]; at: number[] } }[] }).shots.find((z) => z.id === id)!.cam;
  const fx = c.at[0] - c.from[0][0], fy = c.at[1] - c.from[0][1], L = Math.hypot(fx, fy) || 1, rx = fy / L, ry = -fx / L; let best: [number, number] = [q[0], q[1]], bd = 1e9;
  for (let d = -2; d <= 2; d += 0.01) { const e = Math.abs(P(id, [q[0] + rx * d, q[1] + ry * d, q[2]])[0] - target); if (e < bd) { bd = e; best = [q[0] + rx * d, q[1] + ry * d]; } } return best; };      /* (moved sideways to the camera only, so he keeps the tank's depth and never rises above its roof in the picture) */
const shermanAt = (g: CanvasRenderingContext2D, id: string, q: V3, f: 1 | -1, o: Parameters<typeof sherman>[4] = {}, tilt = false) => { const c = P(id, q), s = pxm(id, q), a = tilt ? slopeAt(id, q) : 0, ang = Math.abs(a) > Math.PI / 2 ? a - Math.sign(a) * Math.PI : a; g.save(); g.translate(c[0], c[1]); g.rotate(ang); sherman(new Pen(g), [0, 0], s, f, o); g.restore(); return { c, s }; };      /* (on a slope the tank sits along the road, its tracks on the ground) */

// ---- v8 helpers (the reviewer's film decision on v7: the enemy on screen, a beat every 1-2 s; only kinds already in approved films) ----
const NANP: P2 = [NaN, NaN], FRAME: P2[] = [[-500, -500], [1580, -500], [1580, 2500], [-500, 2500]];
type CamS = { from: number[][]; at: number[] };
const camOf = (id: string) => (SHOTSPEC as unknown as { shots: { id: string; cam: CamS }[] }).shots.find((q) => q.id === id)!.cam;
const COVERS = (SHOTSPEC as unknown as { covers: { at: [number, number]; r: [number, number, number] }[] }).covers;
const TREES = (SHOTSPEC as unknown as { trees: [number, number, number][] }).trees;
/** the part of a polygon above a picture line through a and b (one half-plane, Sutherland-Hodgman) */
const above = (poly: P2[], a: P2, b: P2): P2[] => { const f = (q: P2) => q[1] - a[1] - ((b[1] - a[1]) * (q[0] - a[0])) / (b[0] - a[0] || 1e-6), out: P2[] = [];
  for (let i = 0; i < poly.length; i++) { const p0 = poly[i], p1 = poly[(i + 1) % poly.length], f0 = f(p0), f1 = f(p1); if (f0 <= 0) out.push(p0); if (f0 <= 0 !== f1 <= 0) { const u = f0 / (f0 - f1); out.push([p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u]); } }
  return out; };
/** a parapet seen from outside: the stone in front of a man behind it, as the frame with holes: the parapet body's hull, and each merlon's hull
 *  kept above the body's top line (they touch and never overlap, so the even-odd clip holds) */
const wallClip = (id: string, xo: number, xi: number, ya: number, yb: number, top: number, merl: [number, number][], bottom: number): P2[] => {
  const Q = (x: number, y: number, z: number) => P(id, [x, y, z]), out: P2[] = [...FRAME, NANP, ...hull([Q(xo, ya, top), Q(xo, yb, top), Q(xi, ya, top), Q(xi, yb, top), Q(xo, ya, bottom), Q(xo, yb, bottom), Q(xi, ya, bottom), Q(xi, yb, bottom)]), NANP];
  for (const [m0, m1] of merl) { const ym = (m0 + m1) / 2, eo = [Q(xo, ym - 3, top), Q(xo, ym + 3, top)], ei = [Q(xi, ym - 3, top), Q(xi, ym + 3, top)], ln = (eo[0][1] + eo[1][1]) / 2 < (ei[0][1] + ei[1][1]) / 2 ? eo : ei;
    const mh = above(hull([Q(xo, m0, top), Q(xo, m1, top), Q(xi, m0, top), Q(xi, m1, top), Q(xo, m0, top + 0.75), Q(xo, m1, top + 0.75), Q(xi, m0, top + 0.75), Q(xi, m1, top + 0.75)]), ln[0], ln[1]); if (mh.length > 2) out.push(...mh, NANP); }
  return out; };
const W_MERL: [number, number][] = [[-11.8, -10.65], [-9.95, -8.65], [-7.95, -6.8], [-5.8, -4.8]], G_MERL: [number, number][] = [[-4.3, -3.3], [-2.3, -1.3], [-0.3, 0.7], [1.7, 2.7]];
const handsDown = (o: Outfit) => ({ reachL: arcAt(o, stand({ facing: 0 }), 0, 92, 0.9), reachR: arcAt(o, stand({ facing: 0 }), 1, 88, 0.9) });
/** a nod: the figure dips 4 cm and blinks, twice quickly, from t0 */
const nodAt = (t: number, t0: number) => { const u = (t - t0) / 0.5; return u < 0 || u > 1 ? 0 : Math.abs(Math.sin(u * Math.PI * 2)); };
const fromCam = (id: string, q: [number, number], d: number): [number, number] => { const c = camOf(id).from[0], dx = q[0] - c[0], dy = q[1] - c[1], L = Math.hypot(dx, dy) || 1; return [q[0] + (dx / L) * d, q[1] + (dy / L) * d]; };

// ---- s3 (3.7-6.9, "Castle Itter, Austria. May 1945."), v8 A: the castle from the road, close enough to see its SS sentries on the wall walk,
//      waist down behind the parapet, plain steel helmets: one turns his head (0.4 s) and back (1.8 s), one leans out over the parapet to look down
//      the road (0.9-2.3 s), the one on the gatehouse terrace turns (2.1 s); the painted board by the road, the MAI page flapping; the pennant;
//      leaves blowing past; a slow push ----
const sentry = (o: Outfit, x: number, y: number, z: number, seed: number, f: (t: number) => FrontOpts, clip: () => P2[]): Actor => ({ o, h: MANH, seed, sharp: true, at: () => [x, y], lift: () => z, clip, f });
const lean3 = (t: number) => soft((t - 0.9) / 0.3) * (1 - soft((t - 2.3) / 0.3));
const S3: Shot = { id: "s3", blur: 1.1, focus: 52, drift: [1.0, 1.08, 0, 0], capY: 260, capForce: 1720,
  actors: [
    sentry(SS, 485.55, -6.3, WT, 81, (t) => { const lk = t < 0.35 ? -0.3 : t < 1.75 ? lerp(-0.3, 1, soft((t - 0.35) / 0.25)) : lerp(1, -0.9, soft((t - 1.75) / 0.25)); return stand({ facing: Math.abs(lk) > 0.85 ? (lk > 0 ? 1 : -1) : 0, expr: "stern", look: lk, headTilt: 2 * Math.sin(t * 2), ...handsDown(SS) }); }, () => wallClip("s3", 484.6, 485.2, -12, -4.5, PAR_TOP, W_MERL, Z0 - 1)),
    { ...sentry(SS2, 483.1, -2.8, Z0 + 11, 83, (t) => stand({ facing: 0, expr: lean3(t) > 0.5 ? "doubt" : "stern", look: -0.5 * lean3(t), headTilt: 9 * lean3(t) + 2 * Math.sin(t * 2.4), ...handsDown(SS2) }), () => wallClip("s3", 482.0, 482.6, -4.5, 4.5, Z0 + 12, G_MERL, Z0 + 9)),
      at: (t) => [483.1 - 0.28 * lean3(t), -2.8], lift: (t) => Z0 + 11 + 0.14 * lean3(t) }],      /* (on the gatehouse he leans out over the parapet to look down the road, then back) */
  over: (g, t) => { const p = new Pen(g), pq: V3 = [482.42, -2.9, 13.75], b = P("s3", pq), w = pxm("s3", pq) * 2.6; board(g, b, w, ["SCHLOSS ITTER"]);      /* (the castle's painted name board on the gatehouse, beside the arch) */
    const nq: V3 = [482.42, -2.9, 12.85], nb = P("s3", nq); board(g, nb, pxm("s3", nq) * 1.0, ["MAI", "1945"], 4 * Math.sin(t * 7));      /* (a notice pinned under it, flapping in the wind) */
    { const bq: V3 = [483.7, -1.8, Z0 + 11.0],      /* (on the terrace right behind a west merlon: the parapet hides its foot) */ b0 = P("s3", bq), k = pxm("s3", bq), top: P2 = [b0[0], b0[1] - k * 4.3]; g.save(); clipRegion(g, wallClip("s3", 482.0, 482.6, -4.5, 4.5, Z0 + 12, G_MERL, Z0 + 9)); p.stroke([b0, top], Math.max(3, k * 0.06), "#3a2a1e"); g.restore(); const pts: P2[] = []; for (let i = 0; i <= 6; i++) pts.push([top[0] + i * k * 0.32, top[1] + Math.sin(t * 9 - i) * k * 0.1 * (i / 6)]); for (let i = 6; i >= 0; i--) pts.push([top[0] + i * k * 0.32 * 0.9, top[1] + k * (0.8 - 0.08 * i) + Math.sin(t * 9 - i) * k * 0.1 * (i / 6)]); p.poly(pts, "#3a3a3e", 2); }      /* (v8b: dark grey, not white) (a plain pennant on a pole on the gatehouse terrace, rising from behind its merlons, in the wind) */
    for (let i = 0; i < 5; i++) { const u = (t * 0.45 + i * 0.21) % 1; leaf(p, [lerp(-60, 1140, u), 1700 - 260 * Math.sin(u * 3 + i) - i * 50], 2.4, t * 300 + i * 70); } } };

// ---- s4 (6.9-9.7, "Inside were high-value French prisoners."), v8 B: the hall: the elder (round glasses), hands clasped, turns his head to the
//      window (1.0 s) and back to the ball (2.0 s); the beret prisoner (the Basque beret drawn to read) bounces a tennis ball on his racket at chest
//      height, every 0.7 s ----
const BOUNCE = 0.7, bounceU = (t: number) => ((t + 1 / 30) % BOUNCE) / BOUNCE,      /* (21 frames a bounce, the contact on a frame: 227, 248, 269, 290) */ tap4 = (t: number) => { const u = bounceU(t), d = Math.min(u, 1 - u); return Math.exp(-((d / 0.08) ** 2)); };
const S4: Shot = { id: "s4", blur: 1.2, focus: 4, drift: [1.0, 1.05, 0, 0], capY: 260,
  actors: [fig(ELDER, ...spot("s4", 4.6, -0.84), 0, (t) => { const b = stand({ facing: 0 }); handsOf(ELDER, b); const S0 = LAST_ARMS[0][0], S1 = LAST_ARMS[1][0], L = LAST_REST[0], cx = (S0[0] + S1[0]) / 2, win = t > 1.0 && t < 2.0;
      return stand({ facing: win ? 1 : 0, expr: win ? "doubt" : "neutral", look: win ? 1 : t > 2.0 ? 0.5 : 0, reachL: [cx - 0.12 * L, S0[1] + 0.55 * L], reachR: [cx + 0.12 * L, S1[1] + 0.55 * L], headTilt: win ? -5 : 3 * Math.sin(t * 2) }); }, 53,
      { hold: (p, _h, t) => glassesOn(p, t > 1.0 && t < 2.0 ? 1 : 0) }),
    fig(BASQUE, ...spot("s4", 3.6, 0.52), 0, (t) => { const b = stand({ facing: 0 }); return stand({ facing: 0, expr: "smile", look: -0.5, reachL: arcAt(BASQUE, b, 0, 190 + 7 * tap4(t), 0.84), reachR: arcAt(BASQUE, b, 1, 85, 0.88) }); }, 47,      /* (the racket held out at chest height) */
      { hold: (p, h, t) => { const u = bounceU(t), a = -80, rk = (a * Math.PI) / 180, s = 1.2; racket(p, h[0], a, s * 1.25);      /* (the racket in his left hand, held out toward the middle of the hall) */
        const S = s * 1.25, fc: P2 = [h[0][0] + 72 * S * Math.sin(rk), h[0][1] - 72 * S * Math.cos(rk)]; const rim = Math.hypot(20 * Math.sin(rk), 28 * Math.cos(rk)) * S; ball(p, [fc[0], fc[1] - rim - 18 - 260 * 4 * u * (1 - u)], 18); p.dot(h[0][0], h[0][1], dotR()); } })] };      /* (the ball's lowest point on the rim's top; the hand drawn over the handle) */      /* (the ball leaves the strings and falls back onto them: up and down at chest height) */

// ---- s5 (9.7-11.8, "Its SS guards had fled."), v8 C: the sentries of s3 in the open bed of a truck that drives out through the gate's arch
//      (the truck inside the passage seen only through the arch); its rear wheels jolt over the threshold (0.95 s) and one guard's peaked cap flies
//      off and lands on the road (1.9 s), where it lies; he clutches at his bare head ----
const TV = 6.0, TX0 = 486.0, truckX = (t: number) => TX0 - TV * t, gz = (x: number) => mz(x, 0) + 0.06;
const JOLTS = [0.32, 0.95], jolt5 = (t: number) => JOLTS.reduce((m, j) => Math.max(m, t > j && t < j + 0.16 ? Math.sin(((t - j) / 0.16) * Math.PI) : 0), 0);
const CAPT = 0.95;
const archRegion = (): P2[] => { const id = "s5", Q = (y: number, z: number) => P(id, [482.5, y, z]), out: P2[] = [Q(0, 40), [3000, Q(0, 40)[1]], [3000, Q(0, -20)[1]], Q(0, -20), Q(0, 7.55)];
  for (let i = 0; i <= 4; i++) out.push(Q((2 * i) / 4, 7.55)); for (let i = 0; i <= 6; i++) out.push(Q(2, 7.55 + (3.65 * i) / 6)); for (let i = 1; i <= 10; i++) { const a = (i / 10) * (Math.PI / 2); out.push(Q(2 * Math.cos(a), 11.2 + 2 * Math.sin(a))); }
  return out; };      /* (out in the open, right of the gate's centre line, everything shows; inside the passage only what the arch's open half lets through) */
const truckPose = (t: number) => { const xc = truckX(t), q: V3 = [xc, 0, gz(xc)], c = P("s5", q), s = pxm("s5", q), f: 1 | -1 = P("s5", [xc - 1, 0, gz(xc - 1)])[0] > c[0] ? 1 : -1, a0 = Math.atan2(P("s5", [xc - 1.5, 0, gz(xc - 1.5)])[1] - P("s5", [xc + 1.5, 0, gz(xc + 1.5)])[1], P("s5", [xc - 1.5, 0, gz(xc - 1.5)])[0] - P("s5", [xc + 1.5, 0, gz(xc + 1.5)])[0]);
  const a = Math.abs(a0) > Math.PI / 2 ? a0 - Math.sign(a0) * Math.PI : a0, e0 = P("s5", [xc - 2.7, 0, gz(xc - 2.7)]), e1 = P("s5", [xc + 2.7, 0, gz(xc + 2.7)]), fs = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]) / (5.4 * s);
  return { xc, c: [c[0], c[1] - jolt5(t) * s * 0.1] as P2, s, f, a, fs }; };      /* (fs: the side-on truck shortened to the length its ends really project to: seen from an angle) */
const bedLine = (t: number): [P2, P2] => { const T = truckPose(t), m = (u: number): P2 => [T.c[0] + T.f * u * T.fs * T.s * Math.cos(T.a) + 1.75 * T.s * Math.sin(T.a), T.c[1] + T.f * u * T.fs * T.s * Math.sin(T.a) - 1.75 * T.s * Math.cos(T.a)]; return [m(-3.0), m(0.95)]; };
const guardClip = (t: number) => { const [a, b] = bedLine(t); return above(archRegion(), a, b); };
const guard = (o: Outfit, u: number, dy: number, seed: number, f: (t: number) => FrontOpts, on: (t: number) => boolean = () => true): Actor => ({ o, h: MANH, seed, sharp: true,
  at: (t) => [truckX(t) - u, dy], lift: (t) => gz(truckX(t)) + 1.3 + jolt5(t) * 0.1, clip: (t) => (on(t) ? guardClip(t) : [[0, 0], [1, 0], [1, 1]]), f });
const capFly = (t: number) => { const x0 = truckX(CAPT) + 2.3, z0 = gz(x0) + 1.3 + MANH * 0.97, at = (tt: number) => ({ x: x0 - 2.4 * tt, z: z0 + 1.2 * tt - 4.9 * tt * tt }); let tl = 0; while (tl < 3 && at(tl).z > gz(at(tl).x)) tl += 0.005;
  const tt = Math.min(t - CAPT, tl), q = at(tt); return { x: q.x, z: Math.max(gz(q.x), q.z), down: t - CAPT >= tl, tt }; };      /* (once it lands it lies where it fell) */
const S5: Shot = { id: "s5", blur: 1.1, focus: 14, drift: [1.0, 1.05, 0, 0], capY: 260,
  under: (g, t) => { const T = truckPose(t); g.save(); clipRegion(g, archRegion()); g.translate(T.c[0], T.c[1]); g.rotate(T.a); g.scale(T.fs, 1); truckOpen(new Pen(g), [0, 0], T.s, T.f); g.restore(); },
  actors: [guard(SS, -0.6, 0.35, 81, (t) => stand({ facing: t > 1.1 ? 1 : 0, expr: t > 1.1 ? "startled" : "stern", look: t > 1.1 ? 1 : -0.4, headTilt: 3 * Math.sin(t * 7), ...handsDown(SS) })),
    guard(SS2, -1.5, -0.3, 83, (t) => stand({ facing: 0, expr: "stern", look: t > 1.2 ? 0.8 : 0.3, headTilt: -3 + 4 * jolt5(t), ...handsDown(SS2) })),
    guard(SS_CAP, -2.3, 0.2, 87, () => stand({ facing: 0, expr: "stern", look: -0.5, headTilt: 2, ...handsDown(SS_CAP) }), (t) => t < CAPT),
    guard(SS_BARE, -2.3, 0.2, 87, (t) => { const b = stand({ facing: 0 }), u = soft((t - CAPT - 0.08) / 0.25); return stand({ facing: t > 1.35 ? 1 : 0, expr: "startled", look: t > 1.35 ? 1 : 0, headTilt: -6 * u, reachR: arcAt(SS_BARE, b, 1, lerp(88, -78, u), lerp(0.9, 0.82, u)), reachL: arcAt(SS_BARE, b, 0, 92, 0.9) }); }, (t) => t >= CAPT)],      /* (the cap gone, his hand flies up to his bare head; then he looks back at it) */
  over: (g, t) => { const p = new Pen(g); if (t < CAPT) return; const c = capFly(t), q: V3 = [c.x, 0.2, c.z], cp = P("s5", q), w = pxm("s5", q) * 0.42; g.save(); clipRegion(g, archRegion());
    if (c.down) lyingCap(p, cp, w, "#40443f"); else { g.translate(cp[0], cp[1]); g.rotate(-c.tt * 7); flyCap(p, w); } g.restore(); } };      /* (the cap tumbling off behind the truck, then lying on the road) */
/** a peaked cap in flight, seen side-on: the crown, the band, the peak (w its width) */
const flyCap = (p: Pen, w: number) => { p.poly([[-0.5 * w, -0.05 * w], [0.45 * w, -0.05 * w], [0.55 * w, -0.32 * w], [-0.55 * w, -0.34 * w]], "#40443f", Math.max(2, w * 0.035)); p.poly([[-0.48 * w, -0.05 * w], [0.43 * w, -0.05 * w], [0.43 * w, 0.06 * w], [-0.48 * w, 0.06 * w]], "#2c2e2a", Math.max(2, w * 0.035)); p.poly([[0.3 * w, 0.06 * w], [0.75 * w, 0.12 * w], [0.3 * w, 0.14 * w]], "#181a18", Math.max(2, w * 0.03)); };
const clipRegion = (g: CanvasRenderingContext2D, pts: P2[]) => { g.beginPath(); let first = true; for (const [x2, y2] of pts) { if (Number.isNaN(x2)) { g.closePath(); first = true; continue; } if (first) { g.moveTo(x2, y2); first = false; } else g.lineTo(x2, y2); } g.closePath(); g.clip("evenodd"); };

// ---- s6 (11.8-14.15, "An anti-Nazi German major went to the"), v8 D: close on the major in the small open car in Kufstein's square, the onion
//      dome behind: the car rolls in and stops with a jolt (0.6 s); he waves a big white flag in wide sweeps; at 1.5 s he flings his free arm out
//      toward the Americans and shouts ----
const CAR6 = (t: number): V3 => { const b = spot("s6", 3.9, 0.12), c = camOf("s6"), dx = c.at[0] - c.from[0][0], dy = c.at[1] - c.from[0][1], L = Math.hypot(dx, dy), rx = dy / L, ry = -dx / L, k = 2.2 * (1 - soft(t / 0.6)); return [b[0] - rx * k, b[1] - ry * k, 0]; };
const S6: Shot = { id: "s6", blur: 1.3, focus: 4, drift: [1.0, 1.04, 0, 0], capY: 260, capForce: 1560,
  actors: [fig(GANGL, 0, 0, 0.5, (t) => { const b = stand({ facing: 0 }), fl = soft((t - 1.5) / 0.3); return stand({ facing: 0, expr: t > 1.5 ? "shout" : "stern", look: t > 1.5 ? 1 : 0.4, headTilt: 3 * Math.sin(t * 5), reachR: arcAt(GANGL, b, 1, -30 + 6 * Math.sin(t * 7.5), 0.92), reachL: arcAt(GANGL, b, 0, lerp(95, 200, fl), lerp(0.88, 0.95, fl)) }); }, 61,
      { at: (t) => { const q = CAR6(t); return [q[0], q[1]]; }, lift: (t) => 0.5 + (t > 0.6 && t < 0.75 ? 0.05 * Math.sin(((t - 0.6) / 0.15) * Math.PI) : 0), talk: (t) => (t > 1.5 ? 0.7 : 0), clip: (t) => { const q = CAR6(t), c = P("s6", q), s = pxm("s6", q); return [[-500, -500], [1580, -500], [1580, c[1] - s * 0.95], [-500, c[1] - s * 0.95]]; },
        hold: (p, h, t) => { whiteFlag(p, h[1], -13 + 8 * Math.sin(t * 7.5), 700, 0.5 + 0.5 * Math.sin(t * 7.5)); p.dot(h[1][0], h[1][1], dotR()); } })],      /* (a big flag on a 1.5 m pole, swept beside his head; his hand drawn over the pole) */
  over: (g, t) => { const q = CAR6(t), c = P("s6", q), s = pxm("s6", q), cv = camOf("s6"), dx = cv.at[0] - cv.from[0][0], dy = cv.at[1] - cv.from[0][1], L = Math.hypot(dx, dy), ff: 1 | -1 = P("s6", [q[0] + dy / L, q[1] - dx / L, 0])[0] > c[0] ? 1 : -1;
    car(new Pen(g), [c[0], c[1] - (t > 0.6 && t < 0.75 ? s * 0.04 * Math.sin(((t - 0.6) / 0.15) * Math.PI) : 0)], s, ff); } };      /* (the car drawn over his legs) */

// ---- s6b (14.15-16.4, "Americans under a white flag."): Lee by his Sherman in the square: he turns to look (0.25 s), his brows go up (0.6 s),
//      he nods (1.15 s) and raises his hand to the major (1.6 s) ----
const S6B: Shot = { id: "s6b", blur: 1.3, focus: 4, drift: [1.0, 1.04, 0, 0], capY: 260,
  under: (g) => { shermanAt(g, "s6b", [...spot("s6b", 7.2, 1.0), 0] as V3, -1); },
  actors: [fig(LEE, ...spot("s6b", 3.8, -0.3), 0, (t) => { const b = stand({ facing: 0 }), turned = t > 0.25, w = soft((t - 1.6) / 0.3); return stand({ facing: turned ? -1 : 0, expr: t > 0.6 && t < 1.15 ? "startled" : t > 1.15 ? "neutral" : "stern", look: turned ? -1 : 0, blink: nodAt(t, 1.15) > 0.5, headTilt: 2 * Math.sin(t * 2),
      reachR: arcAt(LEE, b, 1, lerp(88, -62 + 8 * Math.sin((t - 1.6) * 9), w), 0.9), reachL: arcAt(LEE, b, 0, 92, 0.9) }); }, 41, { lift: (t) => -0.04 * nodAt(t, 1.15) })] };      /* (the raised hand an open greeting, at shoulder height, below the head) */

// ---- s8 (16.4-18.7, "Jack Lee came with one Sherman,"): wide: one Sherman grinds up the castle road, a truck behind it; dust ----
const S8: Shot = { id: "s8", blur: 1.4, focus: 40, drift: [1.0, 1.05, 0, 0], capY: 260, actors: [],
  over: (g, t) => { const p = new Pen(g), x = 459 + 4.0 * t, f: 1 | -1 = P("s8", [x + 1, 0, mz(x + 1, 0)])[0] > P("s8", [x, 0, mz(x, 0)])[0] ? 1 : -1;
    const tq: V3 = [x - 9, 0.2, mz(x - 9, 0.2)], tk = P("s8", tq), ta = slopeAt("s8", tq); g.save(); g.translate(tk[0], tk[1]); g.rotate(Math.abs(ta) > Math.PI / 2 ? ta - Math.sign(ta) * Math.PI : ta); truck(p, [0, 0], pxm("s8", tq), f); g.restore();
    const { c, s } = shermanAt(g, "s8", [x, 0.3, mz(x, 0.3)], f, { wheels: t * 6 }, true); for (let i = 0; i < 3; i++) puff(p, [c[0] - f * s * (3.2 + i * 0.6), c[1] - s * 0.3], s * 0.6, ((t * 1.6 + i / 3) % 1), "#c8b896"); } };

// ---- s9 (18.7-21.0, "... a few Americans, and German soldiers."): dusk at the gate: the Sherman rolls up and stops; the hatch bangs open and Lee
//      climbs up out of it (Roberts b5) ----
const TK9 = (t: number): V3 => { const x = 476 + 5.0 * soft(t / 1.0); return [x, -0.2, mz(x, -0.2)]; };
const S9: Shot = { id: "s9", blur: 1.2, focus: 16, drift: [1.0, 1.04, 0, 0], capY: 260, tint: "rgba(70,40,110,0.3)",
  under: (g, t) => { const q = TK9(t); shermanAt(g, "s9", q, P("s9", [q[0] + 1, q[1], q[2]])[0] > P("s9", q)[0] ? 1 : -1, { hatch: soft((t - 1.05) / 0.2), wheels: soft(t / 1.0) * 9, jolt: t > 1.0 && t < 1.1 ? 4 : 0 }, true); },
  actors: [fig(LEE, 0, 0, 0, (t) => { const b = stand({ facing: 1 }); return stand({ facing: 1, expr: "neutral", look: 1, reachL: arcAt(LEE, b, 0, 100, 0.9), reachR: arcAt(LEE, b, 1, 80, 0.9) }); }, 41,
    { at: (t) => { const q = TK9(t); return inHatch("s9", q, P("s9", [q[0] + 1, q[1], q[2]])[0] > P("s9", q)[0] ? 1 : -1, true); }, lift: (t) => { const q = TK9(t); return q[2] + 0.85 + 1.15 * soft((t - 1.25) / 0.65); },      /* (all of him below the rim until the lid is open; he stops with his waist at the hatch's rim, standing inside the turret) */
      clip: (t) => { const q = TK9(t), f: 1 | -1 = P("s9", [q[0] + 1, q[1], q[2]])[0] > P("s9", q)[0] ? 1 : -1, h = hatchPic("s9", q, f, true), a0 = slopeAt("s9", q), a = Math.abs(a0) > Math.PI / 2 ? a0 - Math.sign(a0) * Math.PI : a0, k = Math.tan(a), y = (x: number) => h[1] - 3 + (x - h[0]) * k; return [[-500, -500], [1580, -500], [1580, y(1580)], [-500, y(-500)]]; } })] };      /* (hidden below the turret's sloping top line, which runs through the hatch's rim) */      /* (hidden below the tilted hatch's rim until he climbs out) */

// ---- s12 (24.9-27.6, "... they attacked." / "Here they come!"): dawn: the young GI in an embrasure looking out along the wall spins round to us
//      and shouts, flinging his arm out toward the treeline (Blackbeard s11, s1) ----
const S12: Shot = { id: "s12", blur: 1.0, focus: 4, drift: [1.03, 1.06, 0, 0], capY: 260, flip: true, tint: "rgba(255,150,90,0.12)",
  actors: [{ o: GI, h: MANH * 0.94, seed: 71, sharp: true, lift: () => WT, at: () => [485.55, -10.3], clip: () => stoneClip("s12"), talk: (t) => talkOfIt(["w9"], t + 24.9),
    f: (t) => { const turned = t > 1.55, b = stand({ facing: turned ? 0 : 1 }), u = soft((t - 1.58) / 0.45); return stand({ facing: turned ? 0 : 1, expr: turned ? "shout" : t > 1.2 ? "startled" : "neutral", look: turned ? 0.3 : 1, headTilt: turned ? 4 * Math.sin(t * 9) : 3 * Math.sin(t * 2.6) + (t > 1.2 ? 5 : 0), reachR: arcAt(GI, b, 1, lerp(85, -62, u), lerp(0.9, 0.93, u)), reachL: arcAt(GI, b, 0, 95, 0.9) }); } }] };      /* (he looks along the wall, starts, spins to us and flings his arm up and out, swung over a quarter second) */

// ---- s14 (29.0-31.1, "... knocked out the Sherman."): the Sherman at the gate: the hit (a flash on its side), the turret jerks, the hatch flies
//      open, flames and black smoke pour out; a crewman climbs out ----
const TK14: V3 = [482.6, -0.3, mz(482.6, -0.3) + 0.05];
const S14: Shot = { id: "s14", blur: 1.2, focus: 10, drift: [1.0, 1.04, 0, 0], capY: 260, shake: (t) => (t > 0.25 && t < 0.45 ? [9 * Math.sin(t * 80), 6 * Math.cos(t * 70)] : [0, 0]),
  under: (g, t) => { const { c, s } = shermanAt(g, "s14", TK14, 1, { hatch: soft((t - 0.35) / 0.12), jolt: t > 0.25 && t < 0.4 ? 10 : 0, burnt: soft((t - 0.4) / 1.4), recoil: t > 0.25 && t < 0.35 ? 1 : 0 }); const p = new Pen(g);
    tracer(p, [-60, c[1] - s * 2.2], [c[0] - s * 0.5, c[1] - s * 1.5], (t - 0.13) / 0.12, 0.45, 7); flash(p, [c[0] - s * 0.5, c[1] - s * 1.5], s * 1.1, (t - 0.25) / 0.15, 0);      /* (the 88's round streaks in from the left before it strikes) */ const hp = hatchAt(c, s, 1); fire(p, [hp[0] + s * 0.3, hp[1]], s * 0.7, t - 0.42); },
  actors: [fig(CREW, 0, 0, 0, (t) => { const b = stand({ facing: -1 }); return stand({ facing: -1, expr: "startled", look: -1, reachL: arcAt(CREW, b, 0, 200, 0.9), reachR: arcAt(CREW, b, 1, -30, 0.9) }); }, 77,
    { at: () => inHatch("s14", TK14, 1), lift: (t) => TK14[2] + 2.8 - 1.6 + 1.5 * soft((t - 0.75) / 0.6), clip: () => { const c = P("s14", TK14), s = pxm("s14", TK14), hy = c[1] - s * 2.95; return [[-500, -500], [1580, -500], [1580, hy], [-500, hy]]; } })] };

// ---- s17 (35.6-36.9, "... the German major was killed by a sniper."): the major's field cap lying on the terrace stones from the first frame,
//      still; no body, no blood; a slow push ----
const S17: Shot = { id: "s17", blur: 1.0, focus: 3, drift: [1.0, 1.08, 0, 0], capY: 260, actors: [],
  over: (g) => { const q: V3 = [483.7, -0.6, Z0 + 11.0]; lyingCap(new Pen(g), P("s17", q), pxm("s17", q) * 0.55, "#5e6256"); } };
// ---- s17b (36.9-37.9): Lee's face, close, frozen, brows up ----
const S17B: Shot = { id: "s17b", blur: 1.0, focus: 2, drift: [1.04, 1.08, 0, 0], capY: 260,
  actors: [fig(LEE, ...spot("s17b", 1.55, 0.0), Z0 + 11, (t) => stand({ facing: 0, expr: "startled", look: 0, headTilt: 0.6 * Math.sin(t * 2), reachL: arcAt(LEE, stand({ facing: 0 }), 0, 92, 0.9), reachR: arcAt(LEE, stand({ facing: 0 }), 1, 88, 0.9) }), 41)] };

// ---- s11 (22.4-24.9, "That night, the SS opened fire. At dawn, they attacked."), v8 E: night, from an embrasure on the west wall: three SS
//      riflemen behind rocks below; each rises (helmet and shoulders over the rock), fires (the flash beside his head), ducks; each round's tracer
//      streaks up to the sill in front: spark, chips; far off along the treeline, more flashes ----
type Up = { up: number; fire: number; down: number };
const rockHull = (id: string, k: number): P2[] => { const cv = COVERS[k], [x, y] = cv.at, [rx, ry, rz] = cv.r, z = mz(x, y) + 0.25, pts: P2[] = [];
  for (let i = 0; i < 32; i++) for (let j = 0; j <= 16; j++) { const th = (i / 32) * 2 * Math.PI, ph = (j / 16) * Math.PI - Math.PI / 2; pts.push(P(id, [x + rx * Math.cos(ph) * Math.cos(th), y + ry * Math.cos(ph) * Math.sin(th), z + rz * Math.sin(ph)])); }
  return hull(pts); };      /* (set.py: a UV sphere of 32 x 16 at the ground + 0.25 m, scaled; its outline in the picture) */
const riseK = (t: number, ups: Up[]) => ups.reduce((m, u) => Math.max(m, soft((t - u.up) / 0.22) * (1 - soft((t - u.down) / 0.25))), 0);
const S11_UPS: Up[][] = [[{ up: 0.55, fire: 0.95, down: 1.2 }], [{ up: 0.0, fire: 0.38, down: 0.62 }, { up: 1.7, fire: 2.05, down: 2.3 }], [{ up: 1.05, fire: 1.45, down: 1.7 }]];
const S11_HITY = [[-6.42], [-6.36, -6.46], [-6.16]], S11_SIDE = [1, 1, -1];      /* (v8b: each man aims away from his neighbours' rocks, and his rounds strike the sill on that side) */
const ssAt = (k: number) => fromCam("s11", COVERS[k].at, COVERS[k].r[0] + 0.15);      /* (v8b: close behind his rock, so its curve hides him below the chest) */
const ssLift = (k: number, t: number) => { const xy = ssAt(k); return mz(xy[0], xy[1]) - 1.15 + 1.4 * riseK(t, S11_UPS[k]); };      /* (v8c: up to his chest over the rock, so a barrel sloping down to the sill clears it) */
/** every rock nearer the camera than rifleman k hides him and his rifle (his own and, where his rifle reaches across, a neighbour's) */
const nearRocks = (k: number): P2[] => { const xy = ssAt(k), dm = proj("s11", [xy[0], xy[1], mz(xy[0], xy[1])])[2], out: P2[] = [...FRAME, NANP];
  COVERS.forEach((cv, j) => { if (j === k || proj("s11", [cv.at[0], cv.at[1], mz(cv.at[0], cv.at[1])])[2] < dm) out.push(...rockHull("s11", j), NANP); }); return out; };
const ssRifle = (k: number, o: Outfit, seed: number): Actor => ({ o, h: MANH, seed, sharp: true, at: () => ssAt(k), lift: (t) => ssLift(k, t), clip: () => nearRocks(k),
  f: (t) => { const firing = S11_UPS[k].some((u) => t > u.fire - 0.05 && t < u.fire + 0.25), r = rifle11(k, t); return stand({ facing: 0, expr: firing ? "shout" : "stern", look: 0, headTilt: firing ? -4 : 1.5 * Math.sin(t * 3 + seed), [r.front ? "reachR" : "reachL"]: r.Fo, [r.front ? "reachL" : "reachR"]: r.G } as Partial<FrontOpts>); },
  hold: (p, h, t) => { const r = rifle11(k, t); p.stroke([r.B, r.M], 64, "#c8d2e8"); p.stroke([r.B, r.M], 40, "#1c1a18"); p.stroke([r.B, [r.B[0] + (r.G[0] - r.B[0]) * 0.9, r.B[1] + (r.G[1] - r.B[1]) * 0.9]], 52, "#5a3c26"); p.ell(r.M[0], r.M[1], 22, 22, "#0a0a0a", 6); p.dot(h[0][0], h[0][1], dotR()); p.dot(h[1][0], h[1][1], dotR()); } });      /* (v8b: a thick rifle with a pale moonlit rim, its muzzle a dark ring; read on a phone at night) */      /* (the stock, the barrel; the hands drawn over it) */
const OUT11 = [SS2, SS, SS3];
/** the rifleman's aim: toward the strike of his current (or next) shot on the parapet; the rifle along that line from his chest, both hands on it */
/** the top of rock k's outline in the picture at x (Infinity when x is outside it) */
const rockTopAt = (k: number, x: number) => { const h = rockHull("s11", k); let top = Infinity; for (let a = 0; a < h.length; a++) { const p = h[a], q = h[(a + 1) % h.length]; if ((p[0] - x) * (q[0] - x) <= 0 && p[0] !== q[0]) top = Math.min(top, p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0])); } return top; };
/** where a line from m along dir meets the sill's outer top edge in the picture */
const sillHit = (m: P2, dir: P2): P2 | null => { const a = P("s11", [484.62, -7.2, PAR_TOP + 0.02]), b = P("s11", [484.62, -5.4, PAR_TOP + 0.02]), ex = b[0] - a[0], ey = b[1] - a[1], den = dir[0] * ey - dir[1] * ex; if (Math.abs(den) < 1e-6) return null;
  const s = ((a[0] - m[0]) * ey - (a[1] - m[1]) * ex) / den; return s > 0 ? [m[0] + dir[0] * s, m[1] + dir[1] * s] : null; };
/** v8c: each shot's aim. The barrel slopes down toward the point of the sill it hits, and the round flies on along the barrel's line (a straight path is a straight line on the screen). The slope is the shallowest that brings the line onto the sill inside the picture while the muzzle stays clear above his rock; the strike is where the line meets the sill */
const AIM11 = new Map<string, { d: P2; hit: P2 }>();
const aim11 = (k: number, i: number) => { const key = k + "|" + i; if (AIM11.has(key)) return AIM11.get(key)!; const u = S11_UPS[k][i], xy = ssAt(k), F = frameOf("s11", xy[0], xy[1], MANH, ssLift(k, u.fire)), o = OUT11[k]; handsOf(o, stand({ facing: 0 }));
  const S0 = LAST_ARMS[0][0], S1 = LAST_ARMS[1][0], L = LAST_REST[0], C: P2 = [(S0[0] + S1[0]) / 2, (S0[1] + S1[1]) / 2 + 0.1 * L], sx = S11_SIDE[k]; let best: { d: P2; hit: P2 } | null = null;
  for (let sl = 0.3; sl <= 1.6 && !best; sl += 0.05) { const n = Math.hypot(1, sl), d: P2 = [sx / n, sl / n], M = toPic(F, [C[0] + d[0] * 1.45 * L, C[1] + d[1] * 1.45 * L]), hit = sillHit(M, d);
    if (hit && hit[0] > 60 && hit[0] < 1020 && M[1] < rockTopAt(k, M[0]) - 14) best = { d, hit }; }
  const out = best ?? (() => { const n = Math.hypot(1, 0.6), d: P2 = [sx / n, 0.6 / n], M = toPic(F, [C[0] + d[0] * 1.45 * L, C[1] + d[1] * 1.45 * L]); return { d, hit: sillHit(M, d) ?? [M[0] + sx * 300, 1760] as P2 }; })();
  AIM11.set(key, out); return out; };
const rifle11 = (k: number, t: number) => { const ups = S11_UPS[k], i0 = ups.findIndex((u) => t < u.down + 0.3), i = i0 < 0 ? ups.length - 1 : i0, A = aim11(k, i), xy = ssAt(k), F = frameOf("s11", xy[0], xy[1], MANH, ssLift(k, t));
  const o = OUT11[k], base = stand({ facing: 0 }); handsOf(o, base); const S0 = LAST_ARMS[0][0], S1 = LAST_ARMS[1][0], L = LAST_REST[0], C: P2 = [(S0[0] + S1[0]) / 2, (S0[1] + S1[1]) / 2 + 0.1 * L], d = A.d;
  const G: P2 = [C[0] + d[0] * 0.1 * L, C[1] + d[1] * 0.1 * L], Fo: P2 = [C[0] + d[0] * 0.7 * L, C[1] + d[1] * 0.7 * L], B: P2 = [C[0] - d[0] * 0.35 * L, C[1] - d[1] * 0.35 * L], M: P2 = [C[0] + d[0] * 1.45 * L, C[1] + d[1] * 1.45 * L], front = d[0] > 0 ? 1 : 0;
  return { G, Fo, B, M, front, Mpic: toPic(F, M), hit: A.hit }; };
const muzzleOf = (k: number, t: number): P2 => rifle11(k, t).Mpic;
const S11: Shot = { id: "s11", blur: 1.3, focus: 20, drift: [1.0, 1.05, 0, 0], capY: 260, moon: true,
  actors: [ssRifle(0, SS2, 83), ssRifle(1, SS, 81), ssRifle(2, SS3, 85)],
  over: (g, t) => { g.save(); g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(12,16,40,0.25)"; g.fillRect(0, 0, 1080, 1920); g.restore();      /* (the men in the moonlit dark: only what is drawn on the figures' layer darkened) */
    const p = new Pen(g); [[0.1, -30], [0.35, 10], [0.8, -12], [1.25, 26], [1.6, -40], [1.95, 4], [2.3, 18]].forEach(([t0, yy]) => flash(p, P("s11", [372, yy, 4]), 16, (t - t0) / 0.15, 0));      /* (far off along the treeline) */
    S11_UPS.forEach((ups, k) => ups.forEach((u, i) => { const m = muzzleOf(k, u.fire), q: V3 = [...ssAt(k), 0] as V3, s = pxm("s11", [q[0], q[1], mz(q[0], q[1])]);
      flash(p, m, s * 0.3, (t - u.fire) / 0.12, 0);      /* (v8b: a smaller flash on the muzzle's tip, so the rifle stays in sight) */ const hit = aim11(k, i).hit; tracer(p, m, hit, (t - u.fire - 0.02) / 0.09, 0.5, 6); spark(p, hit, 150, (t - u.fire - 0.1) / 0.22); chips(p, hit, 150, (t - u.fire - 0.12) / 0.6, 5 + k + i, i % 2 ? 1 : -1); })); } };

// ---- s10 (21.0-22.4, "...That's it?"), v8 J: the elder at the hall window at dusk, peering over his glasses, brows up; lowered so the sill
//      hides him from the waist down (in v7 his short legs stood on the sill) ----
const S10: Shot = { id: "s10", blur: 1.0, focus: 3, drift: [1.0, 1.05, 0, 0], capY: 260, tint: "rgba(70,40,110,0.28)",
  actors: [fig(ELDER, 499.6, 0.75, Z0 + 1.25,      /* (in the left pane, clear of the window's middle bar) */ (t) => stand({ facing: 0, expr: t < 0.3 ? "neutral" : "doubt", look: -0.6, headTilt: -6 + 3 * Math.sin(t * 3), reachL: arcAt(ELDER, stand({ facing: 0 }), 0, 92, 0.9), reachR: arcAt(ELDER, stand({ facing: 0 }), 1, 88, 0.9) }), 53,
    { clip: () => glassClip("s10"), talk: (t) => talkOfIt(["d7"], t + 21.0), hold: (p) => glassesOn(p, 0, 7) })],
  over: (g) => glassOver(g, "s10") };

// ---- s13 (27.6-29.0, "An 88 gun"), v8 E: from the wall, a long lens on the treeline's edge: the 88 on its cross platform; its crew's helmets
//      rise over the shield (0.08 s, 0.2 s); the gun fires (0.42 s: the flash, the recoil, dust off the ground, smoke) and its round streaks off
//      to the right, toward the castle; the crew duck (0.6 s); one looks up again (0.9 s) ----
const Q88: V3 = [420, -30, 0], FIRE88 = 0.42;
const crew88 = (o: Outfit, side: number, back: number, seed: number, up: [number, number][]): Actor => { const cv = camOf("s13"), dx = Q88[0] - cv.from[0][0], dy = Q88[1] - cv.from[0][1], L = Math.hypot(dx, dy), x = Q88[0] + (dx / L) * back + (dy / L) * side, y = Q88[1] + (dy / L) * back - (dx / L) * side;
  return { o, h: MANH, seed, sharp: true, at: () => [x, y], lift: (t) => -0.35 + 1.05 * up.reduce((m, [a, b]) => Math.max(m, soft((t - a) / 0.18) * (1 - soft((t - b) / 0.2))), 0),
    clip: () => { const yg = P("s13", [Q88[0], Q88[1], 0.35])[1]; return [[-500, -500], [1580, -500], [1580, yg], [-500, yg]]; },      /* (below the platform's top nothing of them shows) */
    f: (t) => stand({ facing: 0, expr: t > FIRE88 - 0.05 && t < FIRE88 + 0.3 ? "startled" : "stern", look: 0.6, headTilt: 2 * Math.sin(t * 4 + seed), ...handsDown(o) }) }; };
const S13: Shot = { id: "s13", blur: 1.2, focus: 100, drift: [1.0, 1.05, 0, 0], capY: 260,
  actors: [crew88(SS, -0.05, 1.2, 81, [[0.08, 0.62]]), crew88(SS2, -0.62, 1.5, 83, [[0.2, 0.55], [0.9, 1.3]])],
  over: (g, t) => { const p = new Pen(g), c = P("s13", Q88), s = pxm("s13", Q88), rc = t > FIRE88 ? Math.max(0, 1 - (t - FIRE88) / 0.35) : 0, m = flak88(p, c, s, -1, { recoil: rc });      /* (aimed at the castle: world +x is picture left) */
    for (const dxm of [-2.4, 2.4]) puff(p, [c[0] + dxm * s, c[1] - s * 0.2], s * 0.9, (t - FIRE88 - 0.02) / 0.8, "#b8a888");      /* (dust kicked up off the ground by the blast) */
    flash(p, m, s * 1.5, (t - FIRE88) / 0.14, 180); puff(p, [m[0] - s * 0.4, m[1] - s * 0.3], s * 1.1, (t - FIRE88 - 0.05) / 0.9); tracer(p, m, [-120, m[1] - 60], (t - FIRE88 - 0.03) / 0.12, 0.5, 7); } };

// ---- s16 (33.2-35.6, "Historian Stephen Harding writes that"), v8 F: the gatehouse terrace: the major points out at the hillside (0.25 s),
//      his hand in the picture; Lee turns to look (0.7 s) and nods (1.4 s); the major lowers his arm (1.95 s) and turns to Lee (2.05 s) ----
const S16: Shot = { id: "s16", blur: 1.1, focus: 4, drift: [1.0, 1.04, 0, 0], capY: 260,
  actors: [fig(GANGL, ...spot("s16", 4.0, -0.22), Z0 + 11, (t) => { const b = stand({ facing: -1 }), u = soft((t - 0.25) / 0.3) * (1 - soft((t - 1.95) / 0.3)); return stand({ facing: t > 2.05 ? 1 : -1, expr: "stern", look: t > 2.05 ? 1 : -1, reachL: arcAt(GANGL, b, 0, lerp(100, 200, u), lerp(0.88, 0.95, u)), reachR: arcAt(GANGL, b, 1, 85, 0.88), headTilt: 3 * Math.sin(t * 3) }); }, 61),      /* (the arm swung round on its arc and back: the elbow never flips) */
    fig(LEE, ...spot("s16", 3.3, 0.62), Z0 + 11, (t) => { const tn = t > 0.7, b = stand({ facing: tn ? -1 : 0 }); return stand({ facing: tn ? -1 : 0, expr: t > 1.4 ? "stern" : "neutral", look: tn ? -1 : 0, blink: nodAt(t, 1.4) > 0.5, reachL: arcAt(LEE, b, 0, 95, 0.9), reachR: arcAt(LEE, b, 1, 85, 0.9) }); }, 41,
      { lift: (t) => Z0 + 11 - 0.04 * nodAt(t, 1.4) })] };

// ---- s18 (37.9-40.05, "Ammunition was running low."), v8 G: the hall (a new angle: no floor seam): Lee lifts a clip to the light (0.25 s),
//      frowns at it (0.75 s), rattles it, nearly empty (1.1 s), lowers it (1.75 s); the clip kept inside the picture ----
const rat18 = (t: number) => (t > 1.1 && t < 1.45 ? Math.sin((t - 1.1) * 40) : 0);
const S18: Shot = { id: "s18", blur: 1.1, focus: 3, drift: [1.0, 1.05, 0, 0], capY: 260,
  actors: [fig(LEE, ...spot("s18", 2.7, -0.2), 0, (t) => { const b = stand({ facing: 0 }), up = soft((t - 0.25) / 0.4) * (1 - soft((t - 1.6) / 0.5)); return stand({ facing: 0, expr: t > 0.75 ? "doubt" : "neutral", look: up > 0.5 ? 0.7 : 0, headTilt: up > 0.5 ? 4 : 0, reachR: arcAt(LEE, b, 1, lerp(80, -50, up) + rat18(t) * 4, lerp(0.8, 0.88, up)), reachL: arcAt(LEE, b, 0, 100, 0.88) }); }, 41,      /* (lifted up and out beside his head, inside the picture) */
    { hold: (p, h, t) => clipProp(p, [h[1][0] + rat18(t) * 3, h[1][1] - 6], 1.8) })] };

// ---- s18b (40.05-42.8, "So one man slipped out to run for help."), v8 G: from outside the west wall: the beret prisoner in an embrasure
//      glances left (0.2 s) and right (0.7 s), nods (1.0 s), ducks low behind the parapet (1.2 s) and slips away along the wall walk to the right,
//      only his head showing in the gaps between the merlons, bobbing 2-4 px a step (the Hannibal method: no leg or foot ever seen) ----
const PLANT = !!(getInputProps() as { plant?: boolean }).plant;      /* (the test sheet's planted fault: a foot below the parapet's edge, sliding) */
const run18 = (t: number) => { const u = Math.max(0, t - 1.45); return u - 0.12 * (1 - Math.exp(-u / 0.12)); };
const runY = (t: number) => -6.3 - 2.5 * run18(t);
const S18B: Shot = { id: "s18b", blur: 1.0, focus: 4, drift: [1.0, 1.03, 0, 0], capY: 260,
  actors: [{ o: BASQUE, h: MANH, seed: 47, sharp: true, at: (t) => [485.55, runY(t)], clip: () => wallClip("s18b", 484.6, 485.2, -12, -4.5, PAR_TOP, W_MERL, Z0),
    lift: (t) => WT - 0.3 * soft((t - 1.1) / 0.45) + 0.013 * Math.abs(Math.sin(run18(t) * Math.PI * 3.2)),
    f: (t) => { const lk = t < 0.2 ? 0 : t < 0.7 ? lerp(0, 1, soft((t - 0.2) / 0.15)) : lerp(1, -1, soft((t - 0.7) / 0.2)); return stand({ facing: 0, expr: t > 1.2 ? "stern" : "neutral", look: lk, blink: nodAt(t, 1.0) > 0.5, headTilt: 2 * Math.sin(t * 3), ...handsDown(BASQUE) }); } }],
  over: (g, t) => { if (!PLANT) return; const q: V3 = [484.6, runY(t), PAR_TOP - 0.18], c = P("s18b", q), s = pxm("s18b", q), p = new Pen(g); p.poly([[c[0] - s * 0.12, c[1] - s * 0.05], [c[0] + s * 0.14, c[1] - s * 0.05], [c[0] + s * 0.16, c[1] + s * 0.05], [c[0] - s * 0.12, c[1] + s * 0.05]], "#2a2220", 3); } };

// ---- s20 (42.8-46.6, "Then American tanks arrived. The SS fell back."), v8 H: the relief Shermans come up toward the castle with their
//      turrets turned back toward the pines on the right, where the SS are: each shot's tracer, then a burst among the trees and dark smoke; the
//      SS rifle flashes from the pines come before the bursts and stop one by one; the smoke drifts away ----
const S20_SHOTS = [0.5, 1.3, 2.1], treeFoot = (j: number, h = 1.2): P2 => { const [x, y] = TREES[j % TREES.length]; return P("s20", [x, y, mz(x, y) + h]); };
/** the burst for a tank's shot: a pine in the picture's right part, to the right of that tank's muzzle, 4 m up its trunk */
const target20 = (m: P2, i: number): P2 => { const right = TREES.map((_, j) => ({ j, b: treeFoot(j, 4) })).filter((q) => q.b[0] > m[0] + 120 && q.b[0] < 1050).sort((a, b) => b.b[0] - a.b[0]); return right.length ? right[i % right.length].b : [1320, m[1] - 140] as P2; };      /* (a tank with no pines to its right inside the picture fires off the right edge: its burst out of the picture, never back to the left) */
const S20: Shot = { id: "s20", blur: 1.3, focus: 40, drift: [1.0, 1.05, 0, 0], capY: 260, actors: [], shake: (t) => { const k = S20_SHOTS.reduce((m, s) => Math.max(m, t > s && t < s + 0.15 ? 1 : 0), 0); return [k * 3.5 * Math.sin(t * 60), k * 2.5 * Math.cos(t * 55)]; },
  over: (g, t) => { const p = new Pen(g);
    [[0.05, 2], [0.3, 6], [0.7, 9], [0.95, 4], [1.5, 11], [1.75, 7]].forEach(([t0, j]) => flash(p, treeFoot(j), 16, (t - t0) / 0.15, 180));      /* (SS rifles in the pines, fewer and then none after the bursts) */
    const tanks = [2, 1, 0].map((k) => { const sp = spot("s20", 22 + 7 * k - 2.2 * t, -1.5 + 2.2 * k), x = sp[0], y = sp[1], q: V3 = [x, y, mz(x, y)], f: 1 | -1 = P("s20", [x + 1, y, mz(x + 1, y)])[0] > P("s20", q)[0] ? 1 : -1; return { k, q, f }; });
    const muz = tanks.map(({ q, f }) => { const c = P("s20", q), s = pxm("s20", q); return [c[0] - f * s * 4.3, c[1] - s * 2.5] as P2; });
    tanks.forEach(({ k }, ti) => S20_SHOTS.forEach((s0, i) => { const tb = s0 + k * 0.2 + 0.2, b = target20(muz[ti], i + k); flash(p, b, 70, (t - tb) / 0.18, 0); puff(p, [b[0], b[1] - 40], 90, (t - tb - 0.05) / 1.6, "#4a4644"); puff(p, [b[0] + 30, b[1] - 20], 60, (t - tb - 0.1) / 1.2, "#8a7a62"); }));      /* (each shell bursts among the pines: flash, dark smoke, earth) */
    tanks.forEach(({ k, q, f }) => { const { c, s } = shermanAt(g, "s20", q, f, { wheels: t * 6, gunBack: true, recoil: S20_SHOTS.some((s0) => t > s0 + k * 0.2 && t < s0 + k * 0.2 + 0.12) ? 1 : 0 });
      const m: P2 = [c[0] - f * s * 4.3, c[1] - s * 2.5]; for (const s0 of S20_SHOTS) { const t0 = s0 + k * 0.2; flash(p, m, s * 0.9, (t - t0) / 0.12, f > 0 ? 180 : 0); tracer(p, m, target20(m, S20_SHOTS.indexOf(s0) + k), (t - t0 - 0.02) / 0.18, 0.4, 5); }
      puff(p, [c[0] - f * s * 3.2, c[1] - s * 0.3], s * 0.7, (t * 1.5 + k / 3) % 1, "#c8b896"); });
    if (t > 2.6) { g.save(); g.globalAlpha = 0.45 * soft((t - 2.6) / 0.8); for (let i = 0; i < 5; i++) { const b = treeFoot(i * 3, 4); p.ell(b[0] + (t - 2.6) * 70, b[1] - (t - 2.6) * 20, 80, 36, "#a8a8a8", 0); } g.restore(); } } };      /* (the smoke drifting away over the pines) */

// ---- s22 (46.6-49.5, "Two days later, Germany surrendered."), v8 I: the gatehouse passage: the calendar's 6 MAI torn off to show 7 MAI; through
//      the arch, the burnt-out Sherman two days on: still smoking, no flames ----
const WOOD_P = "#6a4a2c";
const S22: Shot = { id: "s22", blur: 1.1, focus: 4, drift: [1.0, 1.04, 0, 0], capY: 260, actors: [],
  over: (g, t) => { const p = new Pen(g), tq: V3 = [476, 0.6, mz(476, 0.6)]; const { c, s } = shermanAt(g, "s22", tq, 1, { burnt: 1, hatch: 1 }); fire(p, [c[0] - s * 0.1, c[1] - s * 3.0], s * 0.5, 3 + t, false);
    const sp = spot("s22", 3.4, -0.62), foot = P("s22", [sp[0], sp[1], Z0]), top = P("s22", [sp[0], sp[1], Z0 + 2.4]), pw = pxm("s22", [sp[0], sp[1], Z0 + 1]) * 0.11; p.poly([[foot[0] - pw, foot[1]], [foot[0] + pw, foot[1]], [top[0] + pw, top[1]], [top[0] - pw, top[1]]], WOOD_P, 4);      /* (a wooden post standing in the passage: the calendar is nailed to it, never hanging in the air) */
    const b = P("s22", [sp[0], sp[1], Z0 + 1.75]), w = pxm("s22", [sp[0], sp[1], Z0 + 1.75]) * 0.5, u = clamp((t - 0.8) / 0.75); board(g, b, w, ["7", "MAI"]); { const e = u * u, land = foot[1] - w * 0.05; g.save(); g.translate(lerp(b[0], b[0] + w * 0.55, u), lerp(b[1], land, e)); g.rotate(0.25 * Math.sin(u * Math.PI * 2)); g.scale(1, lerp(1, 0.22, soft(u))); board(g, [0, 0], w, ["6", "MAI"]); g.restore(); } } };      /* (the torn page flutters down and lands flat on the floor at the post's foot, lying there) */

// ---- s23 (49.5-52.6, "Americans and Germans, on the same wall."): the two side by side in their embrasure, cheering: each fires a pistol upward in
//      one hand with a bang and a puff (Roberts c3 exactly), laughing; the loop cuts to frame 1 ----
const cheer = (o: Outfit, xy: [number, number], side: 1 | -1, shots: number[], seed: number): Actor => ({ o, h: MANH, seed, sharp: true, lift: () => Z0 + 11, at: () => xy,
  f: (t) => { const b = stand({ facing: 0 }), kk = kickAt(t, shots), arm = side > 0 ? 1 : 0; return stand({ facing: 0, expr: "laugh", look: -side * 0.5, headTilt: side * 4 * Math.sin(t * 5), [arm ? "reachR" : "reachL"]: arcAt(o, b, arm, side > 0 ? -50 - 4 * kk : 230 + 4 * kk, 0.93),      /* (up and out, the hand well clear of the head) */ [arm ? "reachL" : "reachR"]: arcAt(o, b, 1 - arm, 90, 0.9) } as Partial<FrontOpts>); },
  talk: () => 0.6, hold: (p, h, t) => { const hd = h[side > 0 ? 1 : 0], g = p.g, a = -62; g.save(); g.translate(hd[0], hd[1]); g.scale(side, 1); pistol(p, [0, 0], a, 2.0); g.restore(); p.dot(hd[0], hd[1], dotR()); const m: P2 = [hd[0] + side * 32, hd[1] - 62];
    for (const s0 of shots) { flash(p, m, 60, (t - s0) / 0.12, -90); puff(p, [m[0], m[1] - 40], 50, (t - s0 - 0.05) / 0.8, "#e6e6e6"); } } });
const S23: Shot = { id: "s23", blur: 1.0, focus: 4, drift: [1.0, 1.05, 0, 0], capY: 260, actors: [cheer(GERMAN, spot("s23", 3.6, -0.38), -1, [0.9, 2.0], 43), cheer(LEE, spot("s23", 3.4, 0.38), 1, [0.6, 1.7, 2.7], 41)] };      /* (on the gatehouse terrace: the same wall, room for both arms) */

// ---- the other shots: their plates only until each is built ----
const plateOnly = (id: string): Shot => ({ id, actors: [], blur: 1.4, focus: 4, drift: [1.0, 1.03, 0, 0] });
const BUILT: Shot[] = [S1A, S1B, S2, S3, S4, S5, S6, S6B, S8, S9, S10, S11, S12, S13, S14, S15A, S15B, S16, S17, S17B, S18, S18B, S20, S22, S23];
const SHOTS: Shot[] = [...BUILT, ...SPECS.filter((s) => !BUILT.some((b) => b.id === s.id)).map((s) => plateOnly(s.id))];
export const ITTER_S = 52.6;
export const ItterFilm: React.FC<{ muted?: boolean }> = ({ muted }) => { const T = useT(), spec0 = SPECS.find((s) => T >= s.t0 && T < s.t1) ?? SPECS[SPECS.length - 1], shot = SHOTS.find((s) => s.id === spec0.id) ?? SHOTS[0];
  return <><ShotView shot={shot} spec={spec0} t={T - spec0.t0} words={WORDS} T={T} />{muted ? null : <Audio src={staticFile("craft/itter-emu.wav")} />}</>; };
