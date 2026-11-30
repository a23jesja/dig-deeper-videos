// Short 4: "1945: Americans and Germans Fought Together. Against the SS." (the Battle for Castle Itter), in the Emu look: code-drawn toon
// figures over our own Blender plates (public/itr). Shot list: granskning/castle-itter/bildlista-v1.md. Every action has an approved precedent
// (Roberts v11, Blackbeard v13); arms bend at a real elbow (toon `elbow`, 0.5-0.95 of the arm); every held prop is drawn from the real hands;
// every effect comes after its cause. Shot 1 is built and swept first (the decision, change 1).
import React from "react";
import { Audio, staticFile } from "remotion";
import { Pen, bodyFront, LAST_HANDS, LAST_ARMS, LAST_REST, LAST_HEAD, mix, INK, type FrontOpts, type Outfit } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, armlog, type Shot, type Actor, type P2, type V3 } from "./engine";
import { LEE, GERMAN } from "./looks";
import { WORDS, rifle, pistol, flash, puff, chips, spark } from "./cast";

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
  for (let k = 0; k < 12; k++) { const y0 = -12 + 2 * k + 0.2, y1 = y0 + 1.0; if (y1 < -11.5 || y0 > -5.0 || k === 1 || k === 2) continue; const c: P2[] = []; for (const x of [484.6, 485.2]) for (const yy of [y0, y1]) for (const z of [PAR_TOP, PAR_TOP + 0.75]) c.push(P(id, [x, yy, z])); out.push(...hull(c), NAN); }
  return out; };
const rifleman = (id: string, o: Outfit, y: number, shots: number[], seed: number): Actor => ({ o, h: MANH, seed, sharp: true, lift: () => WT, clip: () => stoneClip(id),
  at: (t) => { const r = rest(id, o, y); return [r.x + 0.03 * kickAt(t, shots), y]; },
  f: (t) => aimPose(rest(id, o, y), t, kickAt(t, shots)),
  hold: (p, h, t) => { const r = rest(id, o, y), kk = kickAt(t, shots), butt: P2 = [r.S1[0] + 4, r.S1[1] + 10], tip = toDes(r.F, P(id, [PAR_X - 0.5, y, PAR_TOP + 0.1])), over = Math.hypot(tip[0] - r.R[0], tip[1] - r.R[1]) / (Math.hypot(r.R[0] - butt[0], r.R[1] - butt[1]) || 1), m = rifle(p, butt, [r.R[0], r.R[1] - 2], 15, Math.min(0.9, over));      /* (the barrel ends just past the sill, in the embrasure: nothing drawn over the merlon nearer the camera) */
    p.dot(h[1][0], h[1][1], dotR()); p.dot(h[0][0], h[0][1], dotR()); void kk;      /* (both hands drawn again over the rifle: on the stock and on the stone) */
    p.ell(m[0], m[1], 7, 6, "#141416", 3);      /* (the muzzle, pointing at us) */
    for (const s of shots) { flash(p, m, 70, (t - s) / 0.12, 90); puff(p, [m[0], m[1] - 30], 56, (t - s - 0.06) / 0.7); } } });

// ---- s1 (0.0-1.9): frame 1: in one embrasure of the battlements, seen from outside the wall: Lee and the German soldier shoulder to shoulder,
//      waist-up behind the stone, shouting; each fires a pistol over the merlon beside him, the arm raised at 0.9 L (Blackbeard s1, s20; the
//      flash and puff as Roberts c3: the decision's fallback after the rifle-on-the-stone sweep); incoming hits spark on the merlons, then chips ----
/** a man firing a pistol over the merlon on his side (side +1: picture right, his right arm; -1: picture left, his left arm) */
const gunman = (id: string, o: Outfit, y: number, side: 1 | -1, shots: number[], seed: number): Actor => { const arm = side > 0 ? 1 : 0, A0 = side > 0 ? -42 : 222;
  const pose = (t: number) => { const kk = kickAt(t, shots), base = stand({ facing: 0 }), a = A0 - side * 9 * kk;
    return stand({ facing: 0, expr: "shout", look: side * 0.6, headTilt: side * (3 + 4 * kk), [arm ? "reachR" : "reachL"]: arcAt(o, base, arm, a, 0.9), [arm ? "reachL" : "reachR"]: arcAt(o, base, 1 - arm, 90 + side * 8, 0.88) } as Partial<FrontOpts>); };
  return { o, h: MANH, seed, sharp: true, lift: () => WT, clip: () => stoneClip(id), at: () => [485.55, y], f: pose, talk: (t) => 0.55 + 0.35 * Math.abs(Math.sin(t * 7 + seed)),
    hold: (p, h, t) => { const kk = kickAt(t, shots), a = -(42 + 9 * kk), hd = h[arm], g = p.g, rad = (a * Math.PI) / 180, m: P2 = [hd[0] + side * Math.cos(rad) * 72, hd[1] + Math.sin(rad) * 72];
      g.save(); g.translate(hd[0], hd[1]); g.scale(side, 1); pistol(p, [0, 0], a, 2.0); g.restore(); p.dot(hd[0], hd[1], dotR());
      for (const s of shots) { flash(p, m, 70, (t - s) / 0.13, side > 0 ? a : 180 - a); puff(p, [m[0] + side * 22, m[1] - 30], 56, (t - s - 0.05) / 0.8, "#e2e2e2"); } } }; };
const arcAt = (o: Outfit, f: FrontOpts, i: number, a: number, r: number): P2 => { handsOf(o, f); const S = LAST_ARMS[i][0], L = LAST_REST[i], t = (a * Math.PI) / 180; return [S[0] + r * L * Math.cos(t), S[1] + r * L * Math.sin(t)]; };
const PIST_LEE = [0.0, 0.95], PIST_GER = [0.45, 1.4];
const HITS_S1 = [{ t: 0.22, y: -8.75, z: 16.02 }, { t: 0.7, y: -8.2, z: 16.02 }, { t: 1.2, y: -8.55, z: 16.02 }, { t: 1.62, y: -8.95, z: 16.02 }];
const S1: Shot = { id: "s1", blur: 1.2, focus: 5, drift: [1.0, 1.05, 0, 0], capY: 260,
  actors: [gunman("s1", GERMAN, -8.12, -1, PIST_GER, 43), gunman("s1", LEE, -8.82, 1, PIST_LEE, 41)],
  over: (g, t) => { const p = new Pen(g); for (const [k, h] of HITS_S1.entries()) { const c = P("s1", [484.75, h.y, h.z]), s = 120; spark(p, c, s, (t - h.t) / 0.12); chips(p, c, s, (t - h.t - 0.06) / 0.6, 11 * k + 3, k % 2 ? 1 : -1); } } };

// ---- the other shots: their plates only until each is built ----
const plateOnly = (id: string): Shot => ({ id, actors: [], blur: 1.4, focus: 4, drift: [1.0, 1.03, 0, 0] });
const SHOTS: Shot[] = [S1, ...SPECS.filter((s) => s.id !== "s1").map((s) => plateOnly(s.id))];
export const ITTER_S = 52.6;
export const ItterFilm: React.FC<{ muted?: boolean }> = ({ muted }) => { const T = useT(), spec0 = SPECS.find((s) => T >= s.t0 && T < s.t1) ?? SPECS[SPECS.length - 1], shot = SHOTS.find((s) => s.id === spec0.id) ?? SHOTS[0];
  return <><ShotView shot={shot} spec={spec0} t={T - spec0.t0} words={WORDS} T={T} />{muted ? null : <Audio src={staticFile("craft/itter-emu.wav")} />}</>; };
