// Short 4: "1945: Americans and Germans Fought Together. Against the SS." (the Battle for Castle Itter), in the Emu look: code-drawn toon
// figures over our own Blender plates (public/itr). Shot list: granskning/castle-itter/bildlista-v1.md. Every action has an approved precedent
// (Roberts v11, Blackbeard v13); arms bend at a real elbow (toon `elbow`, 0.5-0.95 of the arm); every held prop is drawn from the real hands;
// every effect comes after its cause. Shot 1 is built and swept first (the decision, change 1).
import React from "react";
import { Audio, staticFile } from "remotion";
import { Pen, bodyFront, setGlasses, LAST_HANDS, LAST_ARMS, LAST_REST, LAST_HEAD, mix, INK, type FrontOpts, type Outfit } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, armlog, type Shot, type Actor, type P2, type V3 } from "./engine";
import { LEE, GERMAN, BERET, GANGL, GI, ELDER, CREW, GLASSES_ELDER } from "./looks";
import { WORDS, talkOf as talkOfIt, rifle, pistol, flash, puff, chips, spark, tracer, STONE, STONE_D, sherman, car, truck, whiteFlag, board, ammoBox, clip as clipProp, racket, lyingCap, keys, leaf, fire, stoneFall, hatchAt } from "./cast";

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
  actors: [{ o: BERET, h: MANH, seed: 47, sharp: true, at: () => [499.6, 0.25], clip: () => glassClip("s15b"),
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

// ---- s3 (3.7-6.9, "Castle Itter, Austria. May 1945."): the castle on its mound, a slow push; a painted board SCHLOSS ITTER by the gate, the
//      MAI 1945 page under it flapping in the wind, a pennant on the tower and leaves blowing past (the wind's cause seen) ----
const S3: Shot = { id: "s3", blur: 1.4, focus: 60, drift: [1.0, 1.08, 0, 0], capY: 260, actors: [],
  over: (g, t) => { const p = new Pen(g), sp = spot("s3", 7.5, -0.7), base = P("s3", [sp[0], sp[1], mz(sp[0], sp[1])]), kk = pxm("s3", [sp[0], sp[1], mz(sp[0], sp[1])]), b: P2 = [base[0], base[1] - kk * 1.6], w = kk * 1.3;
    p.stroke([base, [base[0], b[1]]], Math.max(6, kk * 0.08), "#5a3a20"); board(g, b, w, ["SCHLOSS ITTER"]); board(g, [b[0], b[1] + w * 0.5], w * 0.55, ["MAI", "1945"], 4 * Math.sin(t * 7));      /* (a painted signpost on the meadow in front, readable on a phone; the page under it flaps in the wind) */
    const top = P("s3", [513.5, 10.5, Z0 + 26.0]), k = pxm("s3", [513.5, 10.5, Z0 + 26]); p.stroke([top, [top[0], top[1] - k * 3]], 3, "#3a2a1e"); const pts: P2[] = []; for (let i = 0; i <= 6; i++) pts.push([top[0] + i * k * 0.5, top[1] - k * 3 + Math.sin(t * 9 - i) * k * 0.15 * (i / 6)]); for (let i = 6; i >= 0; i--) pts.push([top[0] + i * k * 0.5 * 0.9, top[1] - k * 3 + k * (1.2 - 0.12 * i) + Math.sin(t * 9 - i) * k * 0.15 * (i / 6)]); p.poly(pts, "#d8d2c4", 2);
    for (let i = 0; i < 5; i++) { const u = ((t * 0.45 + i * 0.21) % 1); leaf(p, [lerp(-60, 1140, u), 1500 - 300 * Math.sin(u * 3 + i) - i * 60], 2.2, t * 300 + i * 70); } } };

// ---- s4 (6.9-9.7, "Inside were high-value French prisoners."): the hall: the elder (round glasses) by the table, hands clasped, looks round at the
//      window; the beret prisoner turns a tennis racket over in his hand ----
const S4: Shot = { id: "s4", blur: 1.2, focus: 4, drift: [1.0, 1.05, 0, 0], capY: 260,
  actors: [fig(ELDER, ...spot("s4", 4.6, -0.75), 0, (t) => { const b = stand({ facing: 0 }); handsOf(ELDER, b); const S0 = LAST_ARMS[0][0], S1 = LAST_ARMS[1][0], L = LAST_REST[0], cx = (S0[0] + S1[0]) / 2; return stand({ facing: t > 1.3 ? -1 : 0, expr: "doubt", look: t > 1.3 ? -1 : 0, reachL: [cx - 0.12 * L, S0[1] + 0.55 * L], reachR: [cx + 0.12 * L, S0[1] + 0.55 * L], headTilt: 3 * Math.sin(t * 2) }); }, 53,
      { hold: (p, _h, t) => glassesOn(p, t > 1.3 ? -1 : 0) }),
    fig(BERET, ...spot("s4", 3.6, 0.75), 0, (t) => { const b = stand({ facing: 0 }); return stand({ facing: 0, expr: "smile", look: -0.4, reachR: arcAt(BERET, b, 1, 60 + 6 * Math.sin(t * 4), 0.8), reachL: arcAt(BERET, b, 0, 100, 0.88) }); }, 47,
      { hold: (p, h, t) => racket(p, h[1], -20 + 160 * soft(((t * 0.8) % 1.4) / 0.5), 1.2) })] };

// ---- s5 (9.7-11.8, "Its SS guards had fled."): the empty gatehouse: the leaves open; a guard's cap lying still; leaves blow in through the gate,
//      then the keys in the lock sway (the wind seen first) ----
const S5: Shot = { id: "s5", blur: 1.2, focus: 3, drift: [1.0, 1.06, 0, 0], capY: 260, actors: [],
  over: (g, t) => { const p = new Pen(g), cs = spot("s5", 2.6, -0.35), cq: V3 = [cs[0], cs[1], Z0], cp = P("s5", cq); lyingCap(p, cp, pxm("s5", cq) * 0.34, "#4a4c48");
    for (let i = 0; i < 4; i++) { const u = clamp((t - 0.1 - i * 0.12) / 1.1); if (u > 0 && u < 1) { const q: V3 = [lerp(462, 489.0, u), -0.8 + i * 0.5, mz(lerp(462, 489.0, u), 0) + 0.2 + 0.5 * Math.sin(u * 7 + i)]; leaf(p, P("s5", q), Math.max(0.6, pxm("s5", q) * 0.012), u * 900 + i * 40); } }      /* (blowing in from far outside the gate, small at first, nearer and larger) */
    const ks = spot("s5", 5.2, 1.55), kq: V3 = [ks[0], ks[1], Z0 + 1.25], kp = P("s5", kq), sw = t > 0.75 ? 18 * Math.sin((t - 0.75) * 9) * Math.exp(-(t - 0.75) * 1.2) : 0; keys(p, kp, pxm("s5", kq) * 0.12, sw);      /* (the gate leaf's lock on the passage wall, its keys swaying after the leaves pass) */ } };

// ---- s6 (11.8-16.4, "An anti-Nazi German major went to the Americans under a white flag."): Kufstein's square: the major stands in a small open
//      car waving a huge white flag (the pole from his real hand); a Sherman parked; Lee by it; the major flings his arm toward the mountains;
//      Lee nods ----
const CAR6: V3 = [...spot("s6", 12, -1.2), 0] as V3;
const S6: Shot = { id: "s6", blur: 1.2, focus: 14, drift: [1.0, 1.05, 0, 0], capY: 260,
  under: (g) => { shermanAt(g, "s6", [...spot("s6", 20, 2.6), 0] as V3, -1); },
  actors: [fig(LEE, ...spot("s6", 14, 1.3), 0, (t) => { const b = stand({ facing: -1 }); return stand({ facing: -1, expr: t > 2.8 ? "neutral" : "stern", look: -1, headTilt: t > 2.8 ? 10 * Math.sin((t - 2.8) * 7) * Math.exp(-(t - 2.8) * 0.8) : 0, reachL: arcAt(LEE, b, 0, 95, 0.9), reachR: arcAt(LEE, b, 1, 85, 0.9) }); }, 41),
    fig(GANGL, CAR6[0], CAR6[1], 0.5, (t) => { const b = stand({ facing: 1 }), fl = soft((t - 2.4) / 0.3); return stand({ facing: 1, expr: "stern", look: 1, reachR: arcAt(GANGL, b, 1, -70 + 14 * Math.sin(t * 6) * (1 - fl), 0.9), reachL: arcAt(GANGL, b, 0, lerp(100, 192, fl), lerp(0.88, 0.95, fl)) }); }, 61,      /* (the flag stays in his right hand; the left arm flings out toward the mountains) */
      { clip: () => { const c = P("s6", CAR6), s = pxm("s6", CAR6); return [[-500, -500], [1580, -500], [1580, c[1] - s * 0.95], [-500, c[1] - s * 0.95]]; }, hold: (p, h, t) => whiteFlag(p, h[1], 8 * Math.sin(t * 6) * (1 - soft((t - 2.4) / 0.3)), 240, Math.abs(Math.sin(t * 6)) * (1 - 0.7 * soft((t - 2.4) / 0.3))) })],
  over: (g, t) => { const c = P("s6", CAR6), s = pxm("s6", CAR6); car(new Pen(g), c, s, 1); if (t >= 2.4) { const p = new Pen(g); void p; } } };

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

// ---- s10 (21.0-22.4, "...That's it?"): the elder at the hall window at dusk, peering over his glasses at the single tank, brows up ----
const S10: Shot = { id: "s10", blur: 1.0, focus: 3, drift: [1.0, 1.05, 0, 0], capY: 260, tint: "rgba(70,40,110,0.28)",
  actors: [fig(ELDER, 499.6, 0.0, Z0 + 1.62, (t) => stand({ facing: 0, expr: t < 0.3 ? "neutral" : "doubt", look: -0.6, headTilt: -6 + 3 * Math.sin(t * 3), reachL: arcAt(ELDER, stand({ facing: 0 }), 0, 92, 0.9), reachR: arcAt(ELDER, stand({ facing: 0 }), 1, 88, 0.9) }), 53,
    { clip: () => glassClip("s10"), talk: (t) => talkOfIt(["d7"], t + 21.0), hold: (p) => glassesOn(p, 0, 7) })],
  over: (g) => glassOver(g, "s10") };

// ---- s11 (22.4-24.9, "That night, the SS opened fire. At dawn, they attacked."): night from the gatehouse terrace: flashes along the dark
//      treeline; a round strikes the parapet in front (tracer, spark) and a stone breaks loose and falls ----
const S11: Shot = { id: "s11", blur: 1.4, focus: 40, drift: [1.0, 1.05, 0, 0], capY: 260, actors: [],
  over: (g, t) => { const p = new Pen(g); [[0.1, -30], [0.35, 10], [0.7, -12], [1.0, 26], [1.3, -40], [1.6, 4], [1.9, 18], [2.2, -22]].forEach(([t0, yy], k) => { const c = P("s11", [374, yy, 4]); flash(p, c, 30, (t - t0) / 0.15, 0); void k; });
    const hit: P2 = [620, 1660], from = P("s11", [374, 10, 4]); tracer(p, from, hit, (t - 0.8) / 0.12, 0.5, 6);      /* (on the parapet slab in front, in the picture) */ spark(p, hit, 140, (t - 0.92) / 0.2); stoneFall(p, hit, 2100, 120, (t - 0.98) / 0.9); } };

// ---- s12 (24.9-27.6, "... they attacked." / "Here they come!"): dawn: the young GI in an embrasure looking out along the wall spins round to us
//      and shouts, flinging his arm out toward the treeline (Blackbeard s11, s1) ----
const S12: Shot = { id: "s12", blur: 1.0, focus: 4, drift: [1.03, 1.06, 0, 0], capY: 260, flip: true, tint: "rgba(255,150,90,0.12)",
  actors: [{ o: GI, h: MANH * 0.94, seed: 71, sharp: true, lift: () => WT, at: () => [485.55, -10.3], clip: () => stoneClip("s12"), talk: (t) => talkOfIt(["w9"], t + 24.9),
    f: (t) => { const turned = t > 1.55, b = stand({ facing: turned ? 0 : 1 }), u = soft((t - 1.58) / 0.45); return stand({ facing: turned ? 0 : 1, expr: turned ? "shout" : t > 1.2 ? "startled" : "neutral", look: turned ? 0.3 : 1, headTilt: turned ? 4 * Math.sin(t * 9) : 3 * Math.sin(t * 2.6) + (t > 1.2 ? 5 : 0), reachR: arcAt(GI, b, 1, lerp(85, -62, u), lerp(0.9, 0.93, u)), reachL: arcAt(GI, b, 0, 95, 0.9) }); } }] };      /* (he looks along the wall, starts, spins to us and flings his arm up and out, swung over a quarter second) */

// ---- s13 (27.6-29.0, "An 88 gun"): the big gun flashes on the far hillside; then its round strikes the parapet in front: spark, a stone tumbles ----
const S13: Shot = { id: "s13", blur: 1.4, focus: 40, drift: [1.0, 1.05, 0, 0], capY: 260, actors: [], shake: (t) => (t > 0.62 && t < 0.8 ? [6 * Math.sin(t * 90), 5 * Math.cos(t * 80)] : [0, 0]),
  over: (g, t) => { const p = new Pen(g), gun = P("s13", [376, -46, 9]); flash(p, gun, 70, (t - 0.12) / 0.2, 0); puff(p, [gun[0], gun[1] - 30], 50, (t - 0.25) / 0.9);
    const hit: P2 = [430, 1640]; tracer(p, gun, hit, (t - 0.32) / 0.3, 0.3, 7); spark(p, hit, 170, (t - 0.62) / 0.2); stoneFall(p, hit, 2200, 150, (t - 0.68) / 0.8); } };

// ---- s14 (29.0-31.1, "... knocked out the Sherman."): the Sherman at the gate: the hit (a flash on its side), the turret jerks, the hatch flies
//      open, flames and black smoke pour out; a crewman climbs out ----
const TK14: V3 = [482.6, -0.3, mz(482.6, -0.3) + 0.05];
const S14: Shot = { id: "s14", blur: 1.2, focus: 10, drift: [1.0, 1.04, 0, 0], capY: 260, shake: (t) => (t > 0.25 && t < 0.45 ? [9 * Math.sin(t * 80), 6 * Math.cos(t * 70)] : [0, 0]),
  under: (g, t) => { const { c, s } = shermanAt(g, "s14", TK14, 1, { hatch: soft((t - 0.35) / 0.12), jolt: t > 0.25 && t < 0.4 ? 10 : 0, burnt: soft((t - 0.4) / 1.4), recoil: t > 0.25 && t < 0.35 ? 1 : 0 }); const p = new Pen(g);
    tracer(p, [-60, c[1] - s * 2.2], [c[0] - s * 0.5, c[1] - s * 1.5], (t - 0.13) / 0.12, 0.45, 7); flash(p, [c[0] - s * 0.5, c[1] - s * 1.5], s * 1.1, (t - 0.25) / 0.15, 0);      /* (the 88's round streaks in from the left before it strikes) */ const hp = hatchAt(c, s, 1); fire(p, [hp[0] + s * 0.3, hp[1]], s * 0.7, t - 0.42); },
  actors: [fig(CREW, 0, 0, 0, (t) => { const b = stand({ facing: -1 }); return stand({ facing: -1, expr: "startled", look: -1, reachL: arcAt(CREW, b, 0, 200, 0.9), reachR: arcAt(CREW, b, 1, -30, 0.9) }); }, 77,
    { at: () => inHatch("s14", TK14, 1), lift: (t) => TK14[2] + 2.8 - 1.6 + 1.5 * soft((t - 0.75) / 0.6), clip: () => { const c = P("s14", TK14), s = pxm("s14", TK14), hy = c[1] - s * 2.95; return [[-500, -500], [1580, -500], [1580, hy], [-500, hy]]; } })] };

// ---- s16 (33.2-35.6, "Historian Stephen Harding writes that"): the gatehouse terrace: the major points out at the hillside; Lee turns to look ----
const S16: Shot = { id: "s16", blur: 1.1, focus: 4, drift: [1.0, 1.04, 0, 0], capY: 260,
  actors: [fig(GANGL, ...spot("s16", 3.4, -0.5), Z0 + 11, (t) => { const b = stand({ facing: -1 }), u = soft((t - 0.3) / 0.3); return stand({ facing: -1, expr: "stern", look: -1, reachL: arcAt(GANGL, b, 0, lerp(100, 188, u), lerp(0.88, 0.95, u)),      /* (the arm swung round on its arc: the elbow never flips) */ reachR: arcAt(GANGL, b, 1, 85, 0.88), headTilt: 3 * Math.sin(t * 3) }); }, 61),
    fig(LEE, ...spot("s16", 2.7, 0.55), Z0 + 11, (t) => { const tn = t > 0.9, b = stand({ facing: tn ? -1 : 0 }); return stand({ facing: tn ? -1 : 0, expr: "neutral", look: tn ? -1 : 0, reachL: arcAt(LEE, b, 0, 95, 0.9), reachR: arcAt(LEE, b, 1, 85, 0.9) }); }, 41)] };

// ---- s17 (35.6-36.9, "... the German major was killed by a sniper."): the major's field cap lying on the terrace stones from the first frame,
//      still; no body, no blood; a slow push ----
const S17: Shot = { id: "s17", blur: 1.0, focus: 3, drift: [1.0, 1.08, 0, 0], capY: 260, actors: [],
  over: (g) => { const q: V3 = [483.7, -0.6, Z0 + 11.0]; lyingCap(new Pen(g), P("s17", q), pxm("s17", q) * 0.55, "#5e6256"); } };
// ---- s17b (36.9-37.9): Lee's face, close, frozen, brows up ----
const S17B: Shot = { id: "s17b", blur: 1.0, focus: 2, drift: [1.04, 1.08, 0, 0], capY: 260,
  actors: [fig(LEE, ...spot("s17b", 1.55, 0.0), Z0 + 11, (t) => stand({ facing: 0, expr: "startled", look: 0, headTilt: 0.6 * Math.sin(t * 2), reachL: arcAt(LEE, stand({ facing: 0 }), 0, 92, 0.9), reachR: arcAt(LEE, stand({ facing: 0 }), 1, 88, 0.9) }), 41)] };

// ---- s18 (37.9-42.8, "Ammunition was running low. So one man slipped out to run for help."): the hall: Lee opens the ammunition box on the
//      table and holds up a clip to the light (Blackbeard s24): nearly empty; behind, the beret prisoner in the doorway glances back, nods, waves
//      once, and is gone ----
const BOX: V3 = [HX + 0.3, HY - 0.3, 0.8];
const S18: Shot = { id: "s18", blur: 1.1, focus: 3, drift: [1.0, 1.04, 0, 0], capY: 260,
  actors: [fig(LEE, ...spot("s18", 3.0, 0.2), 0, (t) => { const b = stand({ facing: 0 }), bx = P("s18", BOX); void bx; const up = soft((t - 0.5) / 0.35) * (1 - soft((t - 3.0) / 0.35)); return stand({ facing: 0, expr: t > 1.0 ? "doubt" : "neutral", look: up > 0.5 ? 0.6 : 0, reachR: arcAt(LEE, b, 1, lerp(40, -30, up), lerp(0.75, 0.92, up)), reachL: arcAt(LEE, b, 0, 105, 0.88) }); }, 41,      /* (the clip in his hand from the first frame, lifted up to the light and looked at) */
      { hold: (p, h) => clipProp(p, [h[1][0], h[1][1] - 6], 1.6) }),
    fig(BERET, ...spot("s18", 6.4, -0.9), 0, (t) => { const b = stand({ facing: -1 }), w = t > 3.0 && t < 3.9 ? 1 : 0; return stand({ facing: t > 2.6 ? 0 : -1, expr: "smile", look: t > 2.6 ? 0.4 : -1, headTilt: t > 2.6 && t < 3.0 ? 8 * Math.sin((t - 2.6) * 16) : 0, reachR: arcAt(BERET, b, 1, lerp(85, -45 + 10 * Math.sin(t * 6), soft((t - 2.9) / 0.25) * (1 - soft((t - 3.8) / 0.25))), 0.92), reachL: arcAt(BERET, b, 0, 95, 0.9) }); }, 47,
      {})],
  over: () => { void BOX; void ammoBox; } };

// ---- s20 (42.8-46.6, "Then American tanks arrived. The SS fell back."): American tanks with white stars come up the road firing (flashes, the
//      ground shaking a few px, at most 12 a frame; the caption still); the treeline's flashes stop one by one and the smoke drifts away ----
const S20: Shot = { id: "s20", blur: 1.3, focus: 40, drift: [1.0, 1.05, 0, 0], capY: 260, actors: [], shake: (t) => { const k = [0.5, 1.3, 2.1].reduce((m, s) => Math.max(m, t > s && t < s + 0.15 ? 1 : 0), 0); return [k * 3.5 * Math.sin(t * 60), k * 2.5 * Math.cos(t * 55)]; },
  over: (g, t) => { const p = new Pen(g); [[0.0, -30, 1.6], [0.2, 10, 2.1], [0.45, -12, 2.6], [0.7, 25, 1.1], [0.95, -40, 3.0]].forEach(([t0, yy, stop]) => { for (let q = t0; q < stop; q += 0.7) flash(p, P("s20", [374, yy, 4]), 26, (t - q) / 0.15, 0); });
    [2, 1, 0].forEach((k) => { const sp = spot("s20", 22 + 7 * k - 2.2 * t, -1.5 + 2.2 * k), x = sp[0], y = sp[1], q: V3 = [x, y, mz(x, y)], f: 1 | -1 = P("s20", [x + 1, y, mz(x + 1, y)])[0] > P("s20", q)[0] ? 1 : -1;
      const { c, s } = shermanAt(g, "s20", q, f, { wheels: t * 6, recoil: [0.5, 1.3, 2.1].some((s0) => t > s0 + k * 0.2 && t < s0 + k * 0.2 + 0.12) ? 1 : 0 });
      for (const s0 of [0.5, 1.3, 2.1]) flash(p, [c[0] + f * s * 4.1, c[1] - s * 2.5], s * 0.9, (t - s0 - k * 0.2) / 0.12, f > 0 ? 0 : 180); puff(p, [c[0] - f * s * 3.2, c[1] - s * 0.3], s * 0.7, ((t * 1.5 + k / 3) % 1), "#c8b896"); });
    if (t > 2.6) { g.save(); g.globalAlpha = 0.5 * soft((t - 2.6) / 0.8); for (let i = 0; i < 4; i++) p.ell(P("s20", [374, -40 + i * 25, 9])[0] + (t - 2.6) * 60, P("s20", [374, -40 + i * 25, 9])[1], 90, 40, "#c8c8c8", 0); g.restore(); } } };

// ---- s22 (46.6-49.5, "Two days later, Germany surrendered."): the gatehouse: the calendar's page torn off to show 7 MAI; through the arch, the
//      burnt-out Sherman still smoking ----
const WOOD_P = "#6a4a2c";
const S22: Shot = { id: "s22", blur: 1.1, focus: 4, drift: [1.0, 1.04, 0, 0], capY: 260, actors: [],
  over: (g, t) => { const p = new Pen(g), tq: V3 = [476, 0.6, mz(476, 0.6)]; const { c, s } = shermanAt(g, "s22", tq, 1, { burnt: 1, hatch: 1 }); fire(p, [c[0] - s * 0.1, c[1] - s * 3.0], s * 0.5, 3 + t);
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
const BUILT: Shot[] = [S1A, S1B, S2, S3, S4, S5, S6, S8, S9, S10, S11, S12, S13, S14, S15A, S15B, S16, S17, S17B, S18, S20, S22, S23];
const SHOTS: Shot[] = [...BUILT, ...SPECS.filter((s) => !BUILT.some((b) => b.id === s.id)).map((s) => plateOnly(s.id))];
export const ITTER_S = 52.6;
export const ItterFilm: React.FC<{ muted?: boolean }> = ({ muted }) => { const T = useT(), spec0 = SPECS.find((s) => T >= s.t0 && T < s.t1) ?? SPECS[SPECS.length - 1], shot = SHOTS.find((s) => s.id === spec0.id) ?? SHOTS[0];
  return <><ShotView shot={shot} spec={spec0} t={T - spec0.t0} words={WORDS} T={T} />{muted ? null : <Audio src={staticFile("craft/itter-emu.wav")} />}</>; };
