// The Great Moon Hoax 1835 (Emu look): the phone-size sheet before the film (the reviewer's script decision,
// granskning/manus-batch-3/05-moon-hoax-beslut.md): the bat-man's wing. v2, after the fresh check of v1: the glide is cut (it read as a stiff
// cut-out, and the decision says to cut it then: "the row of bat-men turning their heads and one spreading his wings is enough").
// Three parts, each a full phone frame of the story-world (our Blender plate, blender/deck/moonhoax_set.py: a dark starry sky, craters, slim
// peaks; the Earth in the sky is drawn here) inside the printed page's torn edge:
//  1 (0-3 s) shot 1: a bat-man on a moon rock looks from the goat to us, spreads one wing out sideways and blinks; behind him the blue
//    one-horned goat tosses its head;
//  2 (3-6.4 s) shot 11: a row of four bat-men on a ridge; one spreads both wings; the others' heads turn to him, one after another;
//  3 (6.4-7.8 s) shot 9: the goat alone, its toss and snort;
//  4 (7.8-9.8 s) shot 10: two beavers standing upright (no tails: the Sun's had none) who look at each other and shrug.
// (v4: parts 3 and 4 are framed as the film frames them; in v3 they shared one frame and a beaver's arm went under the page's edge.)
// With the armlog prop, each wing's tip is logged against its own shoulder joint (WING: tipBelow in design units, 0 or more = at or below
// shoulder height).
import React from "react";
import { AbsoluteFill, useCurrentFrame, getInputProps } from "remotion";
import { Pen, LAST_HEAD, LAST_ARMS, type FrontOpts, type Outfit } from "../emu/toon";
import { ShotView, proj, ease, lerp, clamp, type Shot, type ShotSpec, type Actor, type P2, type V3 } from "./engine";
import { BATMAN, BATMAN2, BATMAN3, BEAVER, BEAVER2, BH, BVH } from "./cast";
import { pageFrame, printHatch, wing, batEars, goat, beaverBack, beaverTeeth, earth, puff, furBelly } from "./props";

export const MOONSHEET_S = 9.8;
const LOG = (() => { try { return !!(getInputProps() as { armlog?: boolean }).armlog; } catch { return false; } })();
export const M0 = 140000, L0 = 2.3;
type G = CanvasRenderingContext2D;
const P = (id: string, q: V3): P2 => { const v = proj(id, q); return [v[0], v[1]]; };
const pxm = (id: string, q: V3) => proj(id, q)[1] - proj(id, [q[0], q[1], q[2] + 1])[1];
export const pulse = (t: number, at: number, len = 0.25) => Math.sin(Math.PI * clamp((t - at) / len));
export const stand = (o: Partial<FrontOpts> = {}): FrontOpts => ({ mode: "stand", light: L0, armKeep: true, elbow: true, ...o } as FrontOpts);
/** a bat-man: the rig's figure with his ears and his two wings behind him, each wing hinged at his own shoulder joint; spread(t) gives each
 *  wing's opening [left, right] 0..1. His feet stay on what he stands on (z). */
export const batman = (o: Outfit, seed: number, z: number, at: [number, number], f: (t: number) => FrontOpts, spread: (t: number) => [number, number], tag = "", x: Partial<Actor> = {}): Actor => ({ o, h: BH, seed, sharp: true, at: () => at, f, lift: () => z, floor: () => z, ...x,
  hold: (p, h, t, toD) => { furBelly(p, LAST_HEAD, "#a98660"); x.hold?.(p, h, t, toD); },
  behind: (p, t, hd) => { const [a, b] = spread(t), SL = LAST_ARMS[0][0] as P2, SR = LAST_ARMS[1][0] as P2, tl = wing(p, -1, a, "#6a4a3a", [SL[0], SL[1]]), tr = wing(p, 1, b, "#6a4a3a", [SR[0], SR[1]]); batEars(p, hd, o.hair);
    if (LOG) console.log("WING " + JSON.stringify({ who: tag || seed, t: +t.toFixed(3), tipBelowL: Math.round(tl[1] - SL[1]), tipBelowR: Math.round(tr[1] - SR[1]), spread: [+a.toFixed(2), +b.toFixed(2)] })); } });
/** an upright beaver: the rig's stout figure with round ears behind its head and two front teeth */
export const beaver = (o: Outfit, seed: number, z: number, at: [number, number], f: (t: number) => FrontOpts, rot?: (t: number) => number): Actor => ({ o, h: BVH, seed, sharp: true, at: () => at, f, lift: () => z, floor: () => z, rot,
  behind: (p: Pen, _t: number, hd) => beaverBack(p, hd), hold: (p: Pen, _h: P2[], t: number) => { furBelly(p, LAST_HEAD, "#8f6e4e"); beaverTeeth(p, LAST_HEAD, f(t).facing ?? 0); } });
/** a small shrug the rig can move through smoothly: both hands from hanging out to the sides and up to the waist (k 0..1), the elbows out; the arms behind the body's outline as when they hang. (The rig's own shrug is one pose with no way in: it would jump.) */
export const palms = (k: number, wide = false): Partial<FrontOpts> => { const x0 = wide ? 100 : 72, x1 = wide ? 152 : 142; return { reachL: [lerp(300 - x0, 300 - x1, k), lerp(690, 578, k)], reachR: [lerp(300 + x0, 300 + x1, k), lerp(690, 578, k)], reachFront: false }; };      /* (wide: a stout figure, whose hanging arms must show outside its body) */
/** a story-world shot: the Moon as the Sun told it, as print: a purple wash, the Earth in its dark sky (at e, radius r), fine hatching, and
 *  the page's torn edge over everything. The page never moves, so the shot does not zoom. */
export const story = (s: Shot, e: [number, number, number] | null = [836, 372, 112]): Shot => ({ tint: "rgba(96,70,150,0.14)", drift: [1, 1, 0, 0], capForce: 1480, ...s,
  back: (g, t) => { if (e) earth(g, [e[0], e[1]], e[2]); s.back?.(g, t); }, over: (g, t) => { s.over?.(g, t); printHatch(g); pageFrame(g); } });
/** the goat at a world point: its toss, and a snort (two puffs from its nose) at the toss's top when snort is set */
export const goatAt = (g: G, id: string, q: V3, t: number, tossAt: number, snort = false) => { const c = P(id, q), s = pxm(id, q), k = 0.5 - 0.5 * Math.cos(2 * Math.PI * clamp((t - tossAt) / 0.6)); goat(g, c, s, k, t);      /* (the toss eases in and out) */
  if (snort) { const u = clamp((t - tossAt - 0.58) / 0.36); if (u > 0 && u < 1) { const n: P2 = [c[0] + 0.88 * s, c[1] - 0.96 * s], a = Math.min(1, u / 0.15) * (1 - u) * 1.5; puff(g, [n[0] + (0.05 + u * 0.16) * s, n[1] - (0.05 + u * 0.1) * s], (0.05 + 0.09 * u) * s, a); puff(g, [n[0] + (0.04 + u * 0.14) * s, n[1] + (0.07 + u * 0.12) * s], (0.05 + 0.08 * u) * s, a); } } };      /* (the snort: two puffs from the nose once the head is down again, parting upward and downward) */

// ---- part 1: shot 1 ----
export const BM: [number, number] = [M0 + 0.24, 0.1];
const one = (): Shot => story({ id: "moonA", actors: [batman(BATMAN, 81, 0.42, BM, (t) => stand({ facing: 0, look: -0.9 * (1 - ease((t - 0.3) / 0.2)), expr: "smile", blink: t > 1.9 && t < 2.07 ? 1 : undefined, headTilt: -5 * (1 - ease((t - 0.3) / 0.25)) }),
    (t) => [0, ease((t - 0.7) / 0.6) * (1 - 0.05 * (1 - Math.cos((t - 1.3) * 4)) * ease((t - 1.3) / 0.2))], "s1")],
  under: (g, t) => goatAt(g, "moonA", [M0 - 1.25, 3.8, 0], t, 1.3) });
// ---- part 2: shot 11 ----
export const RX = M0 + 40, RY = 2.9, RZ = 0.7;
/** (after the sheet decision: three in the row, nearer, so that their faces read; the sheet showed four from further off) */
export const ROW: [number, Outfit, number][] = [[-1.0, BATMAN2, 82], [1.0, BATMAN3, 85]], SPREADER = 0;
/** the row's shot: the spreader opens both wings from t0; each of the others turns his head to him a few frames after the last one */
export const rowActors = (t0: number): Actor[] => [      // (each neighbour turns to him, then to us, then back to him; he looks at each in turn and shakes his wings out twice)
  ...ROW.map(([dx, o, seed], i) => { const at = t0 + 0.42 + i * 0.1, side = dx < SPREADER ? 1 : -1, us = (t: number) => t > t0 + 0.98 + i * 0.08 && t < t0 + 1.36 + i * 0.08; return batman(o, seed, RZ, [RX + dx, RY], (t) => stand({ facing: t < at || us(t) ? 0 : (side as -1 | 1), look: t < at || us(t) ? 0 : side * 0.9, expr: t < at + 0.12 ? "neutral" : us(t) ? "startled" : "shock", blink: t > t0 + 1.7 + i * 0.1 && t < t0 + 1.82 + i * 0.1 ? 1 : undefined, headTilt: -5 * ease((t - at - 0.1) / 0.3) }), () => [0, 0], "row" + seed, { rot: (t) => -side * 1.2 * ease((t - at - 0.15) / 0.35) }); }),
  batman(BATMAN, 84, RZ, [RX + SPREADER, RY], (t) => { const d = t - t0; return stand({ facing: d > 0.7 && d < 1.1 ? -1 : d > 1.1 && d < 1.5 ? 1 : 0, look: d > 0.7 && d < 1.1 ? -0.8 : d > 1.1 && d < 1.5 ? 0.8 : 0, expr: d > 0.45 ? "grin" : "smile", headTilt: 3 * Math.sin(d * 2.2) * ease((d - 0.5) / 0.3) }); },
    (t) => { const u = ease((t - t0) / 0.5) - 0.24 * pulse(t, t0 + 0.95, 0.4) - 0.24 * pulse(t, t0 + 1.6, 0.4); return [u, u]; }, "spreader")];
const two = (): Shot => story({ id: "ridge", actors: rowActors(0.5) }, [836, 330, 100]);
// ---- parts 3 and 4: shots 9 and 10, each as the film frames it ----
export const GOAT9: V3 = [M0 - 0.2, 0.0, 0.42];
const three = (): Shot => story({ id: "moonA", actors: [], under: (g, t) => goatAt(g, "moonA", GOAT9, t, 0.3, true) });
/** the two beavers of shot 10, turning to each other at their own moments and shrugging from t0 */
export const beavers = (t0: number): Actor[] => ([[-0.34, BEAVER, 91, 1, t0 - 0.5, 0], [0.34, BEAVER2, 92, -1, t0 - 0.4, 0.3]] as [number, Outfit, number, -1 | 1, number, number][]).map(([dx, o, seed, fc, at, late]) => beaver(o, seed, 0.42, [M0 + dx, -0.56], (t) => { const k = ease((t - t0 - late) / 0.22) * (1 - ease((t - t0 - late - 0.55) / 0.22)), us = t > t0 + 0.5 + late * 0.6;      /* (the second shrugs 0.3 s after the first; each turns to us while it holds the shrug) */
  return stand({ facing: t > at && !us ? fc : 0, look: t > at && !us ? fc * 0.8 : 0, expr: k > 0.5 ? "doubt" : "neutral", blink: (t > at - 0.32 && t < at - 0.2) || (t > t0 + 0.38 + 0.1 * seed % 2 && t < t0 + 0.5 + 0.1 * seed % 2) ? 1 : undefined, headTilt: 3 * fc * ease((t - at) / 0.2) + 5 * fc * k + 1.6 * Math.sin(t * 3.1 + seed), ...palms(k, true) }); }, (t) => 2 * fc * ease((t - at) / 0.25) + 0.5 * Math.sin(t * 2.3 + seed)));
const four = (): Shot => story({ id: "moonA", actors: beavers(0.95) });

const PARTS: { t0: number; t1: number; label: string; spec: ShotSpec; shot: () => Shot }[] = [
  { t0: 0, t1: 3, label: "1 the bat-man spreads one wing (shot 1)", spec: { id: "moonA", t0: 0, t1: 3, plate: "moonA" }, shot: one },
  { t0: 3, t1: 6.4, label: "2 the row; one spreads both wings (shot 11)", spec: { id: "ridge", t0: 3, t1: 6.4, plate: "ridge" }, shot: two },
  { t0: 6.4, t1: 7.8, label: "3 the goat (shot 9)", spec: { id: "moonA", t0: 6.4, t1: 7.8, plate: "moonA" }, shot: three },
  { t0: 7.8, t1: 9.8, label: "4 the beavers (shot 10)", spec: { id: "moonA", t0: 7.8, t1: 9.8, plate: "moonA" }, shot: four },
];
export const MoonSheet: React.FC = () => {
  const T = useCurrentFrame() / 30, Pt = PARTS.find((q) => T >= q.t0 && T < q.t1) ?? PARTS[PARTS.length - 1], t = T - Pt.t0;
  return <AbsoluteFill style={{ background: "#000" }}>
    <ShotView shot={Pt.shot()} spec={Pt.spec} t={t} words={[]} T={T} />
    <div style={{ position: "absolute", left: 24, top: 96, padding: "10px 16px", background: "rgba(255,255,255,0.9)", color: "#1b1420", font: "700 32px Arial" }}>{Pt.label}</div>
  </AbsoluteFill>; };
