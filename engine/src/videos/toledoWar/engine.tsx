// The Toledo War 1835 (Emu look): the film's engine, copied from the War of Jenkins' Ear's (../jenkinsEar/engine.tsx, left untouched); its plates are
// public/toledoWar/<plate>.
// The War of Jenkins' Ear 1739 (Emu look): the film's engine, copied from Operation Mincemeat's (../mincemeat/engine.tsx, left untouched); its plates are
// public/jenkinsEar/<plate>.
// Operation Mincemeat 1943 (Emu look): the film's engine, copied from Alcatraz 1962's (../alcatrazEmu/engine.tsx, left untouched); its plates are
// public/mincemeat/<plate>. Addition: an actor's glasses (the colour of their rims: the toon's opt-in spectacles, set for that figure only).
// Alcatraz 1962 (Emu look): the film's engine, copied from Eiffel 1925's (../eiffelEmu/engine.tsx, left untouched); its plates are
// public/alcatrazEmu/<plate>.
// Eiffel 1925 (Emu look): the film's engine, copied from the 1904 marathon's (../marathon1904/engine.tsx, left untouched); its plates are
// public/eiffelEmu/<plate>. Addition: with the armlog prop, each front-on figure's nearest hand to its mouth is logged (HANDMOUTH, in head radii:
// the reviewer's measure, nothing held at a mouth, at least 1.0 head radius every frame).
// (from Hannibal:) Additions: an actor's "behind" (drawn in its design space before its body: Hannibal's cloak, the furs), and a shot's
// second plate faded over the first ("mix": the time-lapse's snow giving way to the green valley).
// The Night Witches (batch 2, Short 5): the film's engine, copied from Mad Jack's (../madJack/engine.tsx, left untouched); its plates are
// public/nightwitches/<id>. Additions: a shot's sprites (our own biplane rendered by blender/deck/po2_sprites.py, public/nightwitches/sprites)
// drawn as images between a back canvas (searchlights, the windsock behind the planes) and the figures' canvas (a pilot over her own plane,
// clipped at its rim), each placed by its anchor, scale and turn, mirrored or as a black silhouette.
// Mad Jack Churchill (batch 2, Short 4): the film's engine, copied from the Ghost Army's (../ghostArmy/engine.tsx, left untouched); its plates are public/madjack/<id>.
// Short 2, Blackbeard at Charleston (May 1718), in the Emu look: the film's engine, copied from Roberts' (../robertsEmu/engine.tsx, left
// untouched). Each shot is a Blender day plate (public/bemu/<id or its "plate">) drifting slowly, the Emu toon figures placed on it by the
// plate's own camera, props in their hands, effects, and the spoken words one at a time. Additions: a face seed per actor (every side
// character his own face), the slow matches' smoke time, a shot may stand on another shot's plate.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, getInputProps } from "remotion";
import { Pen, bodyFront, setTalk, setMatchT, setGlasses, LAST_HANDS, LAST_ARMS, LAST_REST, LAST_HEAD, curve, type Outfit, type FrontOpts } from "../emu/toon";
/** v13 measuring: with the render prop armlog, each figure's arms and each drawn hand are written to the console in picture px (no pixel changes) */
const ARMLOG = (() => { try { return !!(getInputProps() as { armlog?: boolean }).armlog; } catch { return false; } })();
let LOGCTX = { id: "", T: 0, sc: 1, dx: 0, dy: 0 };
const picOf = (q: [number, number]): [number, number] => [(q[0] - 540) * LOGCTX.sc + 540 + LOGCTX.dx, (q[1] - 1152) * LOGCTX.sc + 1152 + LOGCTX.dy];
export const armlog = (tag: string, hands: [number, number][]) => { if (ARMLOG) console.log("ARMLOG " + JSON.stringify({ id: LOGCTX.id, T: LOGCTX.T, tag, hands: hands.map(picOf) })); };
import SPEC from "./shots.json";
import CAMS from "./cams.json";

export const FPS = 30, W = 1080, H = 1920;
export type P2 = [number, number];
export type V3 = [number, number, number];
type Mat = number[][];
const CAM = CAMS as unknown as Record<string, Mat>;
export type ShotSpec = { id: string; t0: number; t1: number; light?: string; plate?: string; lamps?: { at: number; out: number[] }[]; dark?: number[]; what?: string; suns?: unknown[] };
export const SPECS = (SPEC as unknown as { shots: ShotSpec[] }).shots;
/** a world point (metres, z up) in picture pixels for a shot, and its depth */
export const proj = (id: string, p: V3): V3 => { const P = CAM[id]; const v = [0, 1, 2].map((r) => P[r][0] * p[0] + P[r][1] * p[1] + P[r][2] * p[2] + P[r][3]); return [v[0] / v[2], v[1] / v[2], v[2]]; };
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = (u: number) => { const x = clamp(u); return x * x * (3 - 2 * x); };
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/** a figure in a shot: its outfit, its floor point (metres) and height over time, its drawing options, what it holds, its effects */
export type Actor = {
  o: Outfit; h: number; at: (t: number) => [number, number]; f: (t: number) => FrontOpts; seed?: number;      // (the face's seed: its own head shape)
  talk?: (t: number) => number; lift?: (t: number) => number;       // (metres off the deck: a jump, a fall)
  floor?: (t: number) => number;                                    // (the height of what it stands on, its shadow drawn there: the hatch's coaming)
  hold?: (p: Pen, hands: P2[], t: number, toD: (q: P2) => P2) => void;      // drawn after the body, in its design space, the hands where bodyFront put them; toD: a picture point in that space
  fx?: (p: Pen, t: number, toD: (q: P2) => P2) => void; rot?: (t: number) => number;      // degrees about the feet (a fall, a wobble)
  sharp?: boolean;                                                  // in focus whatever its depth
  glasses?: string | ((t: number) => string | null);                                                 // Mincemeat: this figure wears spectacles (their rims' colour)
  clip?: (t: number) => P2[] | null;                                // the picture region it may show in (one climbing out of the hatch: above its near rim)
  /** Hannibal: drawn in its design space before its body (a cloak hanging behind it), with its head and hands from a first, unseen drawing of the same frame */
  behind?: (p: Pen, t: number, head: { x: number; y: number; a: number; b: number }, hands: P2[]) => void;
};
export type Shot = { id: string; actors: Actor[]; bright?: number; /** the caption band's y, kept whatever the zones (Short 4 (Castle Itter)) */ capForce?: number; drift?: [number, number, number, number, number?, number?]; /* (scale from, to; pan x, y reached by the end; a fixed pan x, y) */ blur?: number; focus?: number; tint?: string; black?: boolean;
  under?: (g: CanvasRenderingContext2D, t: number) => void; over?: (g: CanvasRenderingContext2D, t: number) => void; capY?: number;
  extraZones?: (t: number) => number[][];
  /** Short 4: the picture (plate and figures) shaken by this many px at time t (the ground shaking under tank fire); the caption stays still */
  shake?: (t: number) => [number, number];
  /** Short 4: the picture (plate and figures) mirrored left to right, for a matched mirror shot; the caption is not */
  flip?: boolean;
  /** the Night Witches: drawn under the sprites (searchlight beams, the windsock behind a plane) */
  back?: (g: CanvasRenderingContext2D, t: number) => void;
  /** the Night Witches: the biplane sprites at time t (drawn after back, before under and the figures) */
  sprites?: (t: number) => Sprite[];
  /** the Night Witches: sprites over the figures' canvas (the near struts in front of the pilot and the propeller, shot 11) */
  spritesOver?: (t: number) => Sprite[];
  /** Hannibal: a second plate (public/hannibal/<id>/0001.jpg) faded over the first by k(t) 0..1 */
  mix?: { id: string; k: (t: number) => number };
  moon?: boolean;      // (a moonlit shot: each figure cooled a little and given a pale rim on the moon's side, the cloud session's point 8)      // (faces drawn in over(): the eyes in the dark, the parchment, the book)
};

/** a sprite on the picture: its file (public/nightwitches/sprites/<name>.png), the picture point its anchor goes to, its scale (sprite px to
 *  picture px), its turn (degrees, clockwise), mirrored left to right, its opacity, a black silhouette (against the moon) */
export type Sprite = { name: string; at: P2; s: number; rot?: number; flip?: boolean; op?: number; black?: boolean; anchor: P2; w: number; h: number };
/** the toon drawing is 600 x 1000 design units, the soles at 985 and the crown at about 150 */
const SOLE = 985, TALL = 835;
/** Short 4: a clip region of one or more polygons, split by a [NaN, NaN] point, combined even-odd (a frame with holes: the stone in front of a figure cut out of it) */
const clipPath = (g: CanvasRenderingContext2D, pts: P2[]) => { g.beginPath(); let first = true; for (const [x2, y2] of pts) { if (Number.isNaN(x2)) { g.closePath(); first = true; continue; } if (first) { g.moveTo(x2, y2); first = false; } else g.lineTo(x2, y2); } g.closePath(); g.clip("evenodd"); };
const drawActor = (g: CanvasRenderingContext2D, id: string, a: Actor, t: number, focus: number) => {
  const [x, y] = a.at(t), z0 = a.lift?.(t) ?? 0, ft = proj(id, [x, y, z0]), hd = proj(id, [x, y, z0 + a.h]); if (ft[2] <= 0.2) return;
  const k = (ft[1] - hd[1]) / TALL, blur = a.sharp ? 0 : Math.min(6, Math.abs(ft[2] - focus) * 1.1);
  // (every figure's contact with the deck: a soft dark pool under its feet on the deck itself, smaller and fainter as it lifts; the cloud
  //  session on still B: in the dark they seemed to float)
  const cl0 = a.clip?.(t); g.save(); if (cl0) clipPath(g, cl0);      /* (a clipped figure's shadow clipped with it) */
  { const fl = a.floor?.(t) ?? 0, g0 = proj(id, [x, y, fl]), up = Math.max(0, z0 - fl), kk = (g0[1] - proj(id, [x, y, fl + a.h])[1]) / TALL      /* (the Pig War: the height measured from what it stands on (a ship's deck), not from z = 0) */, rx = 150 * kk * (1 - Math.min(0.6, up * 1.2)), ry = rx * 0.28, al = 0.55 * (1 - Math.min(0.8, up * 1.6));
    if (z0 > fl - 0.3) { g.save(); g.translate(g0[0], g0[1]); g.scale(1, ry / rx); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(5,4,10,${al})`); gr.addColorStop(0.6, `rgba(5,4,10,${al * 0.55})`); gr.addColorStop(1, "rgba(5,4,10,0)"); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore(); } }
  g.restore(); g.save(); const cl = a.clip?.(t); if (cl) clipPath(g, cl);
  g.translate(ft[0], ft[1]); if (a.rot) g.rotate((a.rot(t) * Math.PI) / 180); g.scale(k, k); g.translate(-300, -SOLE);
  if (blur > 0.4) g.filter = `blur(${blur / k}px)`;
  setTalk(a.talk?.(t) ?? 0); setMatchT(t); const p = new Pen(g);
  if (a.behind) { SCR ??= Object.assign(document.createElement("canvas"), { width: 600, height: 1000 }); const sg = SCR.getContext("2d")!; sg.setTransform(1, 0, 0, 1, 0, 0); const keepLog = ARMLOG; void keepLog;
    setGlasses(typeof a.glasses === "function" ? a.glasses(t) : a.glasses ?? null); bodyFront(new Pen(sg), a.o, { seed: a.seed ?? 1, ...a.f(t) }); setGlasses(null); const hd0 = { x: LAST_HEAD.x, y: LAST_HEAD.y, a: LAST_HEAD.a, b: LAST_HEAD.b }; a.behind(p, t, hd0, LAST_HANDS.slice()); }      // (the unseen first drawing only finds the head and hands)
  setGlasses(typeof a.glasses === "function" ? a.glasses(t) : a.glasses ?? null); bodyFront(p, a.o, { seed: a.seed ?? 1, ...a.f(t) }); setTalk(0); setGlasses(null);
  const r = ((a.rot?.(t) ?? 0) * Math.PI) / 180, toD = (q: P2): P2 => { const dx = q[0] - ft[0], dy = q[1] - ft[1], c = Math.cos(-r), s = Math.sin(-r); return [(dx * c - dy * s) / k + 300, (dx * s + dy * c) / k + SOLE]; };
  const hands = LAST_HANDS.slice();
  if (ARMLOG) { const r0 = r, toC = (q: P2): [number, number] => { const ox = (q[0] - 300) * k, oy = (q[1] - SOLE) * k; return [ft[0] + ox * Math.cos(r0) - oy * Math.sin(r0), ft[1] + ox * Math.sin(r0) + oy * Math.cos(r0)]; };
    { const hd = LAST_HEAD, w = Math.max(hd.a * 1.15, 140), box = [[300 - w, hd.y - hd.b * 1.15], [300 + w, hd.y - hd.b * 1.15], [300 + w, 985], [300 - w, 985]].map((q) => picOf(toC(q as P2))); console.log("ARMLOG " + JSON.stringify({ id: LOGCTX.id, T: LOGCTX.T, tag: "box" + (a.seed ?? 1), box: [Math.min(...box.map((q) => q[0])), Math.min(...box.map((q) => q[1])), Math.max(...box.map((q) => q[0])), Math.max(...box.map((q) => q[1]))], head: [picOf(toC([hd.x - hd.a, hd.y - hd.b]))[0], picOf(toC([hd.x - hd.a, hd.y - hd.b]))[1], picOf(toC([hd.x + hd.a, hd.y + hd.b]))[0], picOf(toC([hd.x + hd.a, hd.y + hd.b]))[1]] })); }
    console.log("ARMLOG " + JSON.stringify({ id: LOGCTX.id, T: LOGCTX.T, tag: "seed" + (a.seed ?? 1), arms: LAST_ARMS.map((A, i) => { const c = curve(A[0], A[1], A[2], 24).map(toC).map(picOf); let L = 0; for (let j = 1; j < c.length; j++) L += Math.hypot(c[j][0] - c[j - 1][0], c[j][1] - c[j - 1][1]); return { S: c[0], H: c[c.length - 1], L, rest: (LAST_REST[i] ?? 0) * k * LOGCTX.sc }; }) })); }
  if (ARMLOG) { const hd = LAST_HEAD, fc = a.f(t).facing ?? 0, u = hd.a / 50, mouth: P2 = [hd.x + 7 * u * fc, hd.y + 0.45 * hd.b], r = Math.max(hd.a, hd.b), d = Math.min(...hands.map((h) => Math.hypot(h[0] - mouth[0], h[1] - mouth[1]))) / r;
    console.log("ARMLOG " + JSON.stringify({ id: LOGCTX.id, T: LOGCTX.T, tag: "mouth" + (a.seed ?? 1), handMouth: Math.round(d * 100) / 100 })); }      // (the reviewer's hand-to-mouth measure, design units, in head radii)
  if (a.hold) a.hold(p, hands, t, toD); if (a.fx) a.fx(p, t, toD);
  g.restore(); };

/** a shot's plates as its lanterns go out: each next one faded in over 4 frames */
const plateMix = (s: ShotSpec, t: number): [number, number][] => { if (s.suns) { const n = s.suns.length, u = Math.max(0, Math.min(0.9999, t / (s.t1 - s.t0))) * (n - 1), k = Math.floor(u), f = u - k; return f < 0.001 ? [[k + 1, 1]] : [[k + 1, 1], [k + 2, f]]; }      /* (Short 4 (Castle Itter)'s time-lapse: the sun's plates fading one into the next across the shot) */
  const tr = (s as unknown as { track?: number[] }).track; if (tr) return [[Math.min(tr.length, Math.floor(t * FPS + 1e-6) + 1), 1]];      // (the 1904 marathon's tracking shots: the plate of this frame, the camera moved with the subject)
  let out: [number, number][] = [[1, 1]];
  (s.lamps ?? []).forEach((l, j) => { const u = ((t - l.at) * FPS) / 4; if (u <= 0) return; out = u >= 1 ? [[j + 2, 1]] : [...out, [j + 2, u]]; }); return out; };

/** the spoken words one at a time, as in the Emu Short (white, a dark outline), from the takes' word timings on the voice timeline */
export type Word = { w: string; a: number; b: number };
export const ShotView: React.FC<{ shot: Shot; spec: ShotSpec; t: number; words: Word[]; T: number }> = ({ shot, spec, t, words, T }) => {
  const u = (t) / Math.max(0.1, spec.t1 - spec.t0), d = shot.drift ?? [1.04, 1.0, 0, 0], sc = lerp(d[0], d[1], u), dx = d[2] * u + (d[4] ?? 0), dy = d[3] * u + (d[5] ?? 0);
  const focus = shot.focus ?? 3, word = words.find((w) => T >= w.a && T < w.b);
  // (words never over a face or a hand: each figure's head and arms zone, from its crown down to its hips and as wide as its arms reach, in the
  //  picture with the drift; the caption's band goes where none is, the lower places first)
  const zones = shot.actors.map((a) => { const [x, y] = a.at(t), z0 = a.lift?.(t) ?? 0, ft = proj(spec.id, [x, y, z0]), hd = proj(spec.id, [x, y, z0 + a.h]), k = (ft[1] - hd[1]) / TALL;
    const X = (v: number) => (v - W / 2) * sc + W / 2 + dx, Y = (v: number) => (v - H * 0.6) * sc + H * 0.6 + dy; return [X(ft[0] - 230 * k), Y(ft[1] - 860 * k), X(ft[0] + 230 * k), Y(ft[1] - 380 * k)]; })
    .concat((shot.extraZones?.(t) ?? []));
  const band = (y: number) => [140, y, 940, y + 130], hit = (b: number[], z: number[]) => b[0] < z[2] && b[2] > z[0] && b[1] < z[3] && b[3] > z[1];
  const capY = shot.capForce ?? [shot.capY ?? 1460, 1600, 1720, 1460, 1320, 1180, 380, 260].find((y) => zones.every((z) => !hit(band(y), z))) ?? (shot.capY ?? 1460);
  return <AbsoluteFill style={{ background: "#070a14", overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: `translate(${dx + (shot.shake?.(t)[0] ?? 0)}px, ${dy + (shot.shake?.(t)[1] ?? 0)}px) scale(${sc})${shot.flip ? " scaleX(-1)" : ""}`, transformOrigin: "50% 60%" }}>
      {shot.black ? null : <Img src={staticFile(`toledoWar/${spec.plate ?? spec.id}/${(spec as unknown as { track?: number[] }).track ? String(Math.min((spec as unknown as { track: number[] }).track.length, Math.floor(t * 30 + 1e-6) + 1)).padStart(4, "0") : "0001"}.jpg`)} style={{ position: "absolute", width: W, height: H }} />}      {/* (the Pig War: an unblurred copy under the blurred plate, so the blur's edge blends into the picture and not into black) */}
      {shot.black ? null : plateMix(spec, t).map(([n, op]) => <Img key={n} src={staticFile(`toledoWar/${spec.plate ?? spec.id}/${String(n).padStart(4, "0")}.jpg`)} style={{ position: "absolute", width: W, height: H, opacity: op, filter: `blur(${shot.blur ?? 2.5}px) brightness(${shot.bright ?? 1})` }} />)}
      {shot.mix ? <Img src={staticFile(`toledoWar/${shot.mix.id}/0001.jpg`)} style={{ position: "absolute", width: W, height: H, opacity: clamp(shot.mix.k(t)), filter: `blur(${shot.blur ?? 2.5}px) brightness(${shot.bright ?? 1})` }} /> : null}
      {shot.tint ? <AbsoluteFill style={{ background: shot.tint }} /> : null}
      {shot.back ? <AbsoluteFill><canvas width={W} height={H} ref={(cv) => { if (!cv) return; const g = cv.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); shot.back!(g, t); }} /></AbsoluteFill> : null}
      {(shot.sprites?.(t) ?? []).map((s, i) => <Img key={"sp" + i} src={staticFile(`toledoWar/sprites/${s.name}.png`)} style={{ position: "absolute", left: 0, top: 0, width: s.w, height: s.h, opacity: s.op ?? 1,
        transformOrigin: "0 0", transform: `translate(${s.at[0]}px, ${s.at[1]}px) rotate(${s.rot ?? 0}deg) scale(${(s.flip ? -1 : 1) * s.s}, ${s.s}) translate(${-s.anchor[0]}px, ${-s.anchor[1]}px)`, filter: s.black ? "brightness(0)" : undefined }} />)}
      <AbsoluteFill><canvas width={W} height={H} ref={(cv) => { if (!cv) return; const g = cv.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
        LOGCTX = { id: spec.id, T: spec.t0 + t, sc, dx, dy }; shot.under?.(g, t);
        const order = shot.actors.map((a) => ({ a, z: proj(spec.id, [...a.at(t), 0] as V3)[2] })).sort((p, q) => q.z - p.z);
        for (const { a } of order) { if (!shot.moon) { drawActor(g, spec.id, a, t, focus); continue; }
          const f0 = proj(spec.id, [...a.at(t), 0] as V3), f1 = proj(spec.id, [...a.at(t), a.h] as V3); if (f0[1] - f1[1] < 120) { drawActor(g, spec.id, a, t, focus); continue; }      /* (v8: moonlit rims down to 120 px tall: the s11 riflemen; no v7 shot is moonlit) */
          OFF ??= Object.assign(document.createElement("canvas"), { width: W, height: H }); RIMC ??= Object.assign(document.createElement("canvas"), { width: W, height: H });
          const o = OFF.getContext("2d")!, r = RIMC.getContext("2d")!; o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, W, H); drawActor(o, spec.id, a, t, focus);
          o.globalCompositeOperation = "source-atop"; o.fillStyle = "rgba(20,30,70,0.22)"; o.fillRect(0, 0, W, H); o.globalCompositeOperation = "source-over";      // (cooled a little: moonlight)
          const sz = Math.max(4, Math.round((f0[1] - f1[1]) * 0.012));
          r.setTransform(1, 0, 0, 1, 0, 0); r.clearRect(0, 0, W, H); r.globalCompositeOperation = "source-over"; r.drawImage(OFF, 0, 0); r.globalCompositeOperation = "destination-out"; r.drawImage(OFF, sz, sz * 0.6);
          r.globalCompositeOperation = "source-in"; r.fillStyle = "rgba(190,210,255,0.85)"; r.fillRect(0, 0, W, H); r.globalCompositeOperation = "source-over";
          g.drawImage(OFF, 0, 0); g.drawImage(RIMC, 0, 0); }
        shot.over?.(g, t); }} /></AbsoluteFill>
      {(shot.spritesOver?.(t) ?? []).map((s, i) => <Img key={"so" + i} src={staticFile(`toledoWar/sprites/${s.name}.png`)} style={{ position: "absolute", left: 0, top: 0, width: s.w, height: s.h, opacity: s.op ?? 1,
        transformOrigin: "0 0", transform: `translate(${s.at[0]}px, ${s.at[1]}px) rotate(${s.rot ?? 0}deg) scale(${(s.flip ? -1 : 1) * s.s}, ${s.s}) translate(${-s.anchor[0]}px, ${-s.anchor[1]}px)`, filter: s.black ? "brightness(0)" : undefined }} />)}
    </AbsoluteFill>
    {word ? <div style={{ position: "absolute", left: 0, right: 0, top: capY, textAlign: "center", fontFamily: "'Arial Black', Arial, sans-serif", fontWeight: 900, fontSize: 104, color: "#ffffff", WebkitTextStroke: "14px #1b1420", paintOrder: "stroke fill", letterSpacing: 1 }}>{(/^([A-Z]\.)+$/.test(word.w) ? word.w : word.w.replace(/[.,!?]+$/, ""))}</div> : null}
  </AbsoluteFill>; };

let OFF: HTMLCanvasElement | null = null, RIMC: HTMLCanvasElement | null = null, SCR: HTMLCanvasElement | null = null;
export const useLocal = (T: number) => { const s = SPECS.find((q) => T >= q.t0 && T < q.t1) ?? SPECS[SPECS.length - 1]; return { spec: s, t: T - s.t0 }; };
export const useT = () => useCurrentFrame() / FPS;
