// Short 4: "1945: Americans and Germans Fought Together. Against the SS." (the Battle for Castle Itter), in the Emu look: code-drawn toon
// figures over our own Blender plates (public/itr). Shot list: granskning/castle-itter/bildlista-v1.md. Every action has an approved precedent
// (Roberts v11, Blackbeard v13); arms bend at a real elbow (toon `elbow`, 0.5-0.95 of the arm); every held prop is drawn from the real hands;
// every effect comes after its cause. Shot 1 is built and swept first (the decision, change 1).
import React from "react";
import { Audio, staticFile } from "remotion";
import { Pen, bodyFront, LAST_HANDS, LAST_ARMS, LAST_REST, LAST_HEAD, mix, INK, type FrontOpts, type Outfit } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, armlog, type Shot, type Actor, type P2, type V3 } from "./engine";
import { LEE, GERMAN } from "./looks";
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
const facingGun = (id: string, o: Outfit, y: number, arm: 0 | 1, shots: number[], seed: number, older = false): Actor => { const side = arm ? 1 : -1;
  const pose = (t: number) => { const kk = kickAt(t, shots), base = stand({ facing: 0 }); handsOf(o, base); const S = LAST_ARMS[arm][0], L = LAST_REST[arm];
    return stand({ facing: 0, expr: "shout", look: 0, headTilt: side * 2 - kk * 5 * side, [arm ? "reachR" : "reachL"]: [S[0] - side * 0.14 * L, S[1] + 0.42 * L - kk * 16], [arm ? "reachL" : "reachR"]: arcAt(o, base, 1 - arm, 90 - side * 6, 0.88) } as Partial<FrontOpts>); };
  return { o, h: MANH, seed, sharp: true, lift: () => WT, clip: () => stoneClip(id), at: () => [485.55, y], f: pose, talk: (t) => 0.6 + 0.35 * Math.abs(Math.sin(t * 9 + seed)),
    hold: (p, h, t) => { if (older) { const hd = LAST_HEAD; for (const sd of [-1, 1]) for (let q = 0; q < 3; q++) p.stroke([[hd.x + sd * hd.a * (0.9 - 0.03 * q), hd.y - hd.b * (0.2 - 0.07 * q)], [hd.x + sd * hd.a * (0.97 - 0.03 * q), hd.y - hd.b * (0.08 - 0.07 * q)]], 3.2, "#cfcdc6"); }      /* (grey strands at the temples, under the cap's edge) */
      const m = pistolFront(p, h[arm], 2.4, side); p.dot(h[arm][0], h[arm][1] + 6, dotR());
      for (const s of shots) { flash(p, m, 72, (t - s) / 0.12, -90); puff(p, [m[0] + side * 70, m[1] - 30], 50, (t - s - 0.06) / 0.75, "#e6e6e6"); } } }; };
const strikes = (id: string, y: number, list: { t: number; dy: number; z: number }[]) => (g: CanvasRenderingContext2D, t: number) => { const p = new Pen(g);
  list.forEach((h, k) => { const c = P(id, [484.58, y + h.dy, h.z]), s = 95; spark(p, c, s, (t - h.t) / 0.1); chips(p, c, s, (t - h.t - 0.05) / 0.55, 7 * k + 5, h.dy > 0 ? -1 : 1); }); };
const S1A: Shot = { id: "s1a", blur: 1.0, focus: 4, drift: [1.0, 1.03, 0, 0], capY: 260, actors: [facingGun("s1a", LEE, -8.3, 1, [0.0, 0.42], 41)], over: strikes("s1a", -8.3, [{ t: 0.2, dy: -0.75, z: 16.45 }, { t: 0.55, dy: 0.75, z: 16.3 }]) };
const S1B: Shot = { id: "s1b", blur: 1.0, focus: 4, drift: [1.03, 1.05, 0, 0], capY: 260, actors: [facingGun("s1b", GERMAN, -10.3, 0, [0.02], 43, true)], over: strikes("s1b", -10.3, [{ t: 0.15, dy: 0.75, z: 16.4 }]) };

// ---- s2 (1.13-3.7, "side by side, against the SS."): the wall walk from its north end, looking along it: Lee and the German side by side at
//      their embrasures, each turned toward the parapet (west, picture right) and firing a pistol out over the sill, the arm out at 0.9 L
//      (Blackbeard s1, s20); the attackers only as flashes along the dark treeline beyond, and tracers ----
const sideGun = (id: string, o: Outfit, y: number, shots: number[], seed: number): Actor => ({ o, h: MANH, seed, sharp: true, lift: () => WT, at: () => [485.7, y],
  f: (t) => { const kk = kickAt(t, shots), base = stand({ facing: 1 }); return stand({ facing: 1, expr: "shout", look: 1, headTilt: 2 - 4 * kk, reachR: arcAt(o, base, 1, -6 - 10 * kk, 0.92), reachL: arcAt(o, base, 0, 100, 0.88) }); },
  talk: (t) => 0.55 + 0.35 * Math.abs(Math.sin(t * 8 + seed)),
  hold: (p, h, t) => { const kk = kickAt(t, shots), a = -6 - 10 * kk, rad = (a * Math.PI) / 180, m: P2 = [h[1][0] + Math.cos(rad) * 60, h[1][1] + Math.sin(rad) * 60]; pistol(p, h[1], a, 1.7); p.dot(h[1][0], h[1][1], dotR());
    for (const s of shots) { flash(p, m, 50, (t - s) / 0.12, a); puff(p, [m[0] + 18, m[1] - 20], 40, (t - s - 0.05) / 0.7); } } });
const TREE_FL = [[0.15, -20], [0.5, 6], [0.8, -34], [1.1, 18], [1.4, -8], [1.75, 30], [2.05, -26], [2.3, 0]];
const S2: Shot = { id: "s2", blur: 1.2, focus: 6, drift: [1.0, 1.04, 0, 0], capY: 260,
  actors: [sideGun("s2", GERMAN, -10.3, [0.1, 0.9, 1.7], 43), sideGun("s2", LEE, -8.3, [0.4, 1.25, 2.1], 41)],
  over: (g, t) => { const p = new Pen(g); TREE_FL.forEach(([t0, yy], k) => { const c = P("s2", [374, yy, 4.0]); flash(p, c, 24, (t - t0) / 0.15, 0); const w = P("s2", [485.0, -9.3 + (k % 2) * 2, 16.5]); tracer(p, c, w, (t - t0 - 0.02) / 0.25, 0.18); }); } };

// ---- the other shots: their plates only until each is built ----
const plateOnly = (id: string): Shot => ({ id, actors: [], blur: 1.4, focus: 4, drift: [1.0, 1.03, 0, 0] });
const BUILT: Shot[] = [S1A, S1B, S2];
const SHOTS: Shot[] = [...BUILT, ...SPECS.filter((s) => !BUILT.some((b) => b.id === s.id)).map((s) => plateOnly(s.id))];
export const ITTER_S = 52.6;
export const ItterFilm: React.FC<{ muted?: boolean }> = ({ muted }) => { const T = useT(), spec0 = SPECS.find((s) => T >= s.t0 && T < s.t1) ?? SPECS[SPECS.length - 1], shot = SHOTS.find((s) => s.id === spec0.id) ?? SHOTS[0];
  return <><ShotView shot={shot} spec={spec0} t={T - spec0.t0} words={WORDS} T={T} />{muted ? null : <Audio src={staticFile("craft/itter-emu.wav")} />}</>; };
