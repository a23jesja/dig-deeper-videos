// Short 4: "1945: Americans and Germans Fought Together. Against the SS." (the Battle for Castle Itter), in the Emu look: code-drawn toon
// figures over our own Blender plates (public/itr). Shot list: granskning/castle-itter/bildlista-v1.md. Every action has an approved precedent
// (Roberts v11, Blackbeard v13); arms bend at a real elbow (toon `elbow`, 0.5-0.95 of the arm); every held prop is drawn from the real hands;
// every effect comes after its cause. Shot 1 is built and swept first (the decision, change 1).
import React from "react";
import { Audio, staticFile } from "remotion";
import { Pen, bodyFront, LAST_HANDS, LAST_ARMS, LAST_REST, LAST_HEAD, mix, INK, type FrontOpts, type Outfit } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, armlog, type Shot, type Actor, type P2, type V3 } from "./engine";
import { LEE, GERMAN, BERET } from "./looks";
import { WORDS, rifle, pistol, flash, puff, chips, spark, tracer } from "./cast";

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
const incoming = (p: Pen, id: string, hit: V3, from: V3, t: number, t0: number, away: 1 | -1, s = 90, seed = 3) => { const a = P(id, from), b = P(id, hit);
  tracer(p, a, b, (t - t0) / 0.1, 0.45, 7); spark(p, b, s, (t - t0 - 0.08) / 0.22); chips(p, b, s, (t - t0 - 0.1) / 0.6, seed, away); };
/** the man's flinch after a strike at time th: the head jerks away from it (deg), the brows up for a moment */
const flinch = (t: number, hits: number[]) => hits.reduce((m, h) => { const u = (t - h - 0.14) / 0.32; return u < 0 || u > 1 ? m : Math.max(m, Math.sin(Math.PI * Math.min(1, u * 1.6)) * (1 - u * 0.4)); }, 0);
/** a man pinned down in his embrasure, seen from outside: waist-up behind the stone, shouting, both hands down behind the parapet; he jerks away
 *  from each strike (headTilt, a lean), shock for a beat, then shouts again; look: where he looks between strikes */
const pinned = (id: string, o: Outfit, y: number, hits: { t: number; side: 1 | -1 }[], seed: number, look = 0, older = false, lookAt?: (t: number) => number): Actor => ({ o, h: MANH, seed, sharp: true, lift: () => WT, clip: () => stoneClip(id), at: () => [485.55, y],
  rot: (t) => hits.reduce((m, h) => m + h.side * 6 * flinch(t, [h.t]), 0) + 1.5 * Math.sin(t * 4.3 + seed),
  f: (t) => { const fl = flinch(t, hits.map((h) => h.t)), sd = hits.reduce((m, h) => (flinch(t, [h.t]) > 0.01 ? h.side : m), 0), base = stand({ facing: 0 });
    const lk = lookAt ? lookAt(t) : look - sd * 0.6 * fl, fc: 0 | 1 | -1 = Math.abs(lk) > 0.9 && fl < 0.1 ? (lk > 0 ? 1 : -1) : 0, shoutNow = Math.sin(t * 13 + seed) > -0.2;
    return stand({ facing: fc, expr: fl > 0.35 ? "shock" : shoutNow ? "shout" : "stern", look: lk, headTilt: sd * 16 * fl + 2 * Math.sin(t * 5 + seed), reachL: arcAt(o, base, 0, 90, 0.9), reachR: arcAt(o, base, 1, 90, 0.9) }); },      /* (the head jerks AWAY from the strike; the mouth opens and closes while he shouts; he turns to look at the other man) */
  talk: (t) => 0.55 + 0.4 * Math.abs(Math.sin(t * 8.5 + seed)),
  hold: (p) => { if (older) { const hd = LAST_HEAD; for (const sd of [-1, 1]) p.poly([[hd.x + sd * hd.a * 0.99, hd.y - hd.b * 0.3], [hd.x + sd * hd.a * 0.86, hd.y - hd.b * 0.3], [hd.x + sd * hd.a * 0.82, hd.y + hd.b * 0.08], [hd.x + sd * hd.a * 0.95, hd.y + hd.b * 0.08]], "#d2d0c8", 1.6); } } });      /* (grey sideburns below the cap) */      /* (grey hair at the temples below the cap, no outline) */
// ---- s1a (0-0.79, "Americans and"): Lee alone in his embrasure, pinned down: frame 1 already shows the first strike's spark on the stone beside
//      him and his head jerking away; a second round comes in at 0.42 s, cause first ----
const S1A_HITS: { t: number; side: 1 | -1 }[] = [{ t: -0.12, side: 1 }, { t: 0.36, side: -1 }];
const S1A: Shot = { id: "s1a", blur: 1.0, focus: 4, drift: [1.0, 1.03, 0, 0], capY: 260, actors: [pinned("s1a", LEE, -8.3, S1A_HITS, 41)],
  over: (g, t) => { const p = new Pen(g); S1A_HITS.forEach((h, k) => incoming(p, "s1a", [484.75, -8.3 + h.side * 0.2, 16.02], [484.35, -8.3 + h.side * 0.45, 15.95], t, h.t, h.side, 130, 3 + 7 * k));      /* (the rounds strike the sill just in front of him) */ } };
// ---- s1b (0.79-1.13, "Germans"): the older German in the same framing, mirrored, a round striking beside him ----
const S1B_HITS: { t: number; side: 1 | -1 }[] = [{ t: -0.02, side: -1 }];
const S1B: Shot = { id: "s1b", blur: 1.0, focus: 4, drift: [1.03, 1.05, 0, 0], capY: 260, flip: true, actors: [pinned("s1b", GERMAN, -10.3, S1B_HITS, 43, 0, false)],
  over: (g, t) => { const p = new Pen(g); S1B_HITS.forEach((h, k) => incoming(p, "s1b", [484.75, -10.3 + h.side * 0.2, 16.02], [484.35, -10.3 + h.side * 0.45, 15.95], t, h.t, h.side, 130, 17 + k)); } };
// ---- s2 (1.13-3.7, "side by side, against the SS."): both men side by side in one embrasure, seen from outside, pinned down: tracers fly over
//      their heads from the treeline, rounds strike the merlons beside them; they flinch, then look at each other and shout ----
const S2_OVER = [0.15, 0.6, 1.05, 1.5, 1.95, 2.35], S2_HITS: { t: number; side: 1 | -1 }[] = [{ t: 0.4, side: -1 }, { t: 1.3, side: 1 }, { t: 2.1, side: -1 }];
const S2: Shot = { id: "s2", blur: 1.1, focus: 4, drift: [1.0, 1.04, 0, 0], capY: 260,
  actors: [pinned("s2", GERMAN, -6.0, S2_HITS.filter((h) => h.side < 0), 43, 0, false, (t) => (t > 0.7 && t < 1.25) || t > 2.4 ? 1 : 0.2), pinned("s2", LEE, -6.62, S2_HITS.filter((h) => h.side > 0), 41, 0, false, (t) => (t > 0.75 && t < 1.25) || t > 2.45 ? -1 : -0.2)],
  over: (g, t) => { const p = new Pen(g); S2_OVER.forEach((t0, k) => { const yy = -6.3 + (k % 3 - 1) * 0.3; tracer(p, P("s2", [484.0, yy - 0.3, 17.25]), P("s2", [491.0, yy + 0.3, 18.6 + 0.2 * (k % 2)]), (t - t0) / 0.2, 0.4, 6); });      /* (well above their heads) */
    S2_HITS.forEach((h, k) => incoming(p, "s2", [484.75, -6.3 + h.side * 0.32, 16.02], [484.0, -6.3 + h.side * 0.6, 15.9], t, h.t, h.side, 110, 29 + k)); } };
// ---- s15a (31.1-32.3, "Some French prisoners fought too."): the keep's front from the courtyard: muzzle flashes from the lit windows, the
//      prisoners small dark silhouettes in them (the reviewer: no gun aimed at the camera anywhere in the film) ----
const WIN15 = [{ y: -5.5, z: Z0 + 4.0, t: [0.1, 0.65] }, { y: 0.0, z: Z0 + 3.4, t: [0.3, 0.9] }, { y: 5.5, z: Z0 + 4.0, t: [0.45, 1.0] }, { y: -1.8, z: Z0 + 8.0, t: [0.2, 0.8] }, { y: 1.8, z: Z0 + 8.0, t: [0.55, 1.1] }];
const S15A: Shot = { id: "s15a", blur: 1.2, focus: 8, drift: [1.0, 1.04, 0, 0], capY: 260, actors: [],
  over: (g, t) => { const p = new Pen(g); for (const w of WIN15) { const c = P("s15a", [498.88, w.y, w.z - 0.3]), k = Math.abs(P("s15a", [498.88, w.y, w.z])[1] - P("s15a", [498.88, w.y, w.z + 1])[1]);
    const wc = P("s15a", [498.88, w.y, w.z]); if (w.z > Z0 + 5) p.poly([P("s15a", [498.86, w.y - 0.6, w.z - 0.9]), P("s15a", [498.86, w.y + 0.6, w.z - 0.9]), P("s15a", [498.86, w.y + 0.6, w.z + 0.9]), P("s15a", [498.86, w.y - 0.6, w.z + 0.9])], "#c8915a", 0); void wc;      /* (the window lit warm from inside) */
    const kick = w.t.reduce((m, t0) => Math.max(m, t >= t0 && t < t0 + 0.15 ? 1 - (t - t0) / 0.15 : 0), 0); g.save(); g.translate(0, -kick * 4);
    p.ell(c[0], c[1] - k * 0.15, k * 0.16, k * 0.2, "#16161a", 0); p.poly([[c[0] - k * 0.32, c[1] + k * 0.5], [c[0] + k * 0.32, c[1] + k * 0.5], [c[0] + k * 0.25, c[1] + k * 0.05], [c[0] - k * 0.25, c[1] + k * 0.05]], "#16161a", 0);      /* (a prisoner's head and shoulders, a dark silhouette in the window) */
    const m = P("s15a", [498.1, w.y - 0.45, w.z - 0.15]); p.stroke([[c[0] + k * 0.05, c[1] + k * 0.12], m], Math.max(3, k * 0.05), "#16161a"); g.restore();      /* (his rifle out of the window: the flash comes from its muzzle) */
    for (const t0 of w.t) { flash(p, m, k * 0.45, (t - t0) / 0.12, 180); puff(p, [m[0] - k * 0.35, m[1] + k * 0.05], k * 0.28, (t - t0 - 0.05) / 0.6); } } } };
// ---- s15b (32.3-33.2): close on the hall window from the courtyard: the beret prisoner at the sill; a tracer comes in through the pane, the glass
//      cracks where it struck, and he ducks down below the sill (cause, crack, duck) ----
const S15B_T = 0.18;
const glassClip = (id: string): P2[] => { const a = P(id, [498.9, -1.4, Z0 + 2.6]), b = P(id, [498.9, 1.4, Z0 + 2.6]), c = P(id, [498.9, 1.4, Z0 + 5.4]), d = P(id, [498.9, -1.4, Z0 + 5.4]); return [a, b, c, d]; };
const S15B: Shot = { id: "s15b", blur: 1.0, focus: 3, drift: [1.0, 1.03, 0, 0], capY: 260,
  actors: [{ o: BERET, h: MANH, seed: 47, sharp: true, at: () => [499.6, 0.25], clip: () => glassClip("s15b"),
    lift: (t) => Z0 + 1.62 - 0.95 * soft((t - S15B_T - 0.16) / 0.22),      /* (he drops below the sill after the crack: his knees bend out of sight) */
    f: (t) => stand({ facing: 0, expr: t < S15B_T + 0.1 ? "stern" : "shock", look: t < S15B_T + 0.1 ? -0.6 : 0, reachL: arcAt(BERET, stand({ facing: 0 }), 0, 95, 0.88), reachR: arcAt(BERET, stand({ facing: 0 }), 1, 85, 0.88), headTilt: t > S15B_T + 0.1 ? 8 : 0 }), talk: () => 0 }],
  over: (g, t) => { const p = new Pen(g), hit = P("s15b", [498.89, 0.55, Z0 + 4.4]), from = P("s15b", [493.0, -2.5, Z0 + 3.4]); tracer(p, from, hit, (t - S15B_T + 0.1) / 0.1, 0.5, 7);
    { const q = glassClip("s15b"); g.save(); g.globalAlpha = 0.22; p.poly(q, "#bcd6e6", 0); g.globalAlpha = 0.35; for (const u of [0.2, 0.55]) p.poly([[q[0][0] + (q[1][0] - q[0][0]) * u, q[0][1]], [q[0][0] + (q[1][0] - q[0][0]) * (u + 0.08), q[0][1]], [q[3][0] + (q[2][0] - q[3][0]) * (u + 0.2), q[3][1]], [q[3][0] + (q[2][0] - q[3][0]) * (u + 0.12), q[3][1]]], "#ffffff", 0); g.restore(); }      /* (glass: a cool tint and two reflections over him) */
    if (t >= S15B_T) { const k = clamp((t - S15B_T) / 0.08); for (let r = 0; r < 7; r++) { const a = r * 0.9 + 0.3, L = (40 + 30 * ((r * 37) % 5)) * k; p.stroke([hit, [hit[0] + Math.cos(a) * L, hit[1] + Math.sin(a) * L]], 3, "#f2f4f6"); } p.ell(hit[0], hit[1], 9, 9, "#1a1a1e", 2); } } };

// ---- the other shots: their plates only until each is built ----
const plateOnly = (id: string): Shot => ({ id, actors: [], blur: 1.4, focus: 4, drift: [1.0, 1.03, 0, 0] });
const BUILT: Shot[] = [S1A, S1B, S2, S15A, S15B];
const SHOTS: Shot[] = [...BUILT, ...SPECS.filter((s) => !BUILT.some((b) => b.id === s.id)).map((s) => plateOnly(s.id))];
export const ITTER_S = 52.6;
export const ItterFilm: React.FC<{ muted?: boolean }> = ({ muted }) => { const T = useT(), spec0 = SPECS.find((s) => T >= s.t0 && T < s.t1) ?? SPECS[SPECS.length - 1], shot = SHOTS.find((s) => s.id === spec0.id) ?? SHOTS[0];
  return <><ShotView shot={shot} spec={spec0} t={T - spec0.t0} words={WORDS} T={T} />{muted ? null : <Audio src={staticFile("craft/itter-emu.wav")} />}</>; };
