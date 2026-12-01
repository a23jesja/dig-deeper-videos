// The Night Witches (batch 2, Short 5): the film. Blender plates (public/nightwitches; blender/deck/nightwitches_set.py: the airfield, the
// German trench, the hut), our own biplane as sprites in flight (po2_sprites.py) and parked in the plates (po2.py), the Emu toon cast over
// them; the propeller, bombs, searchlights, fire, map, lantern, calendar and stars drawn here (props.ts). Shot list
// granskning/night-witches/bildlista-v1.md: something happens every 1-2 s, every action from an approved film (the decision
// 05-night-witches-beslut.md). No figure sits: a woman in a cockpit is head and shoulders above its rim, her body clipped at the rim's near
// edge (as one rising out of a hole, Mad Jack s23). Arm paths start where held or work across the body; bendside.py checks.
import React from "react";
import { Audio, staticFile } from "remotion";
import { Pen, LAST_HEAD, LAST_HANDS, bodyFront, setGlasses, setTalk, type FrontOpts, type Outfit } from "../emu/toon";
import { ShotView, SPECS, proj, clamp, ease, lerp, useT, type Shot, type Actor, type P2, type V3, type Sprite } from "./engine";
import { WORDS, END, talkOf, PILOT, NAVIGATOR, CREW, SENTRY, YOUNG, crew, PH, NH, CRH, SH, YH } from "./cast";
import { goggles, braid, lashes, freckles, stubble, ears, propeller, bomb, searchlight, fire, windsock, mapSheet, handLantern, calendar, starBoard, helmetObj, cockpitInside, tinyPlane, smoke } from "./props";
import { flash, puff } from "../itterEmu/cast";
import SPR from "./sprites.json";

const L0 = 2.3;
const stand = (o: Partial<FrontOpts> = {}): FrontOpts => ({ mode: "stand", light: L0, armKeep: true, elbow: true, reachFront: true, ...o } as FrontOpts);
const still = (x: number, y: number) => () => [x, y] as [number, number];
const P = (id: string, q: V3): P2 => { const v = proj(id, q); return [v[0], v[1]]; };
const pxm = (id: string, q: V3) => proj(id, q)[1] - proj(id, [q[0], q[1], q[2] + 1])[1];
const mixP = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const pulse = (t: number, at: number, len = 0.25) => Math.sin(Math.PI * clamp((t - at) / len));
const AX = 15000, TX = 17000, IX = 15200, IY = -200, Z0 = 0.5;

// ---- the cast's own features over the rig (props.ts), by who it is; f: the facing that frame ----
type Who = "pilot" | "pilotBare" | "nav" | "crew" | "sentry" | "young";
const feats = (p: Pen, who: Who, f: number, gog = 0, back = false) => { const h = LAST_HEAD;
  if (back) { if (who === "pilot" || who === "pilotBare") { const u = h.a / 50; for (let i = 0; i < 4; i++) p.ell(h.x, h.y + h.b * 0.6 + i * 15 * u, 8.5 * u - i * 0.6 * u, 9 * u, "#3a2418", 1.6 * u); } return; }
  if (who === "pilot" || who === "pilotBare" || who === "nav" || who === "crew") lashes(p, h, f);
  if (who === "pilot") { goggles(p, h, f, gog); braid(p, h, f); }
  if (who === "pilotBare") braid(p, h, f, "#3a2418");
  if (who === "nav") freckles(p, h, f);
  if (who === "sentry") stubble(p, h, f);
  if (who === "young") ears(p, h, f, YOUNG.skin ?? "#f4ccb0"); };
const PILOT_BARE: Outfit = { ...PILOT, hat: "hair", hair: "#3a2418" };      // (shot 20: her helmet in her hands)
/** a figure standing at floor height z on a plate (world metres) */
const person = (o: Outfit, h: number, seed: number, z: number, at: (t: number) => [number, number], f: (t: number) => FrontOpts, x: Partial<Actor> = {}): Actor => ({ o, h, seed, sharp: true, at, f: (t) => { setGlasses(null); return f(t); }, lift: () => z, floor: () => z, ...x });
const withFeats = (who: Who, f: (t: number) => FrontOpts, gog: (t: number) => number = () => 0, more?: Actor["hold"]): Actor["hold"] => (p, h, t, toD) => { feats(p, who, f(t).facing ?? 0, gog(t)); more?.(p, h, t, toD); };

// ---- the parked biplane (the plates): its own points in the world, after the pitch on its wheels (po2.py: UP 1.0, nose-up about W) ----
const HERO: V3 = [AX + 40, 0, Z0], PITCH = -Math.atan2(1.62, 7.15);
/** a point of the parked plane's frame (po2.py, before the pitch) in the world */
const heroW = (q: V3): V3 => { const x = q[0] + 0.7, c = Math.cos(PITCH), s = Math.sin(PITCH), px = x * c + q[2] * s - 0.7, pz = -x * s + q[2] * c; return [HERO[0] - px, HERO[1] - q[1], HERO[2] + pz]; };
const CK_F: V3 = [-2.75, 0, 2.62], CK_R: V3 = [-3.85, 0, 2.62];
/** the parked plane's propeller (po2.py leaves it out): two wooden blades stopped at angle a in the disc across the nose, projected */
const rowW = (k: number) => (q: V3): V3 => { const x = q[0] + 0.7, c = Math.cos(PITCH), s = Math.sin(PITCH), px = x * c + q[2] * s - 0.7, pz = -x * s + q[2] * c; return [[AX - 50, AX - 36, AX - 22, AX - 8, AX + 6][k] + q[1], 22 - px, Z0 + pz]; };      // (a parked row plane, nose south)
const heroProp = (id: string, g: CanvasRenderingContext2D, a = 0.35, Wf: (q: V3) => V3 = heroW, spin = 0) => { const C = Wf([0.7, 0, 2.05]), Y = Wf([0.7, 1, 2.05]), U = Wf([0.7, 0, 3.05]), y: V3 = [Y[0] - C[0], Y[1] - C[1], Y[2] - C[2]], u: V3 = [U[0] - C[0], U[1] - C[1], U[2] - C[2]];
  const at = (r: number, ang: number, off: number): P2 => { const c = Math.cos(ang), s = Math.sin(ang), oc = Math.cos(ang + Math.PI / 2), os = Math.sin(ang + Math.PI / 2); return P(id, [C[0] + r * (c * y[0] + s * u[0]) + off * (oc * y[0] + os * u[0]), C[1] + r * (c * y[1] + s * u[1]) + off * (oc * y[1] + os * u[1]), C[2] + r * (c * y[2] + s * u[2]) + off * (oc * y[2] + os * u[2])]); };
  if (spin > 0.5) { const ring = Array.from({ length: 36 }, (_, k) => at(1.1, (2 * Math.PI * k) / 36, 0)); g.save(); g.fillStyle = "rgba(200,205,215,0.16)"; g.strokeStyle = "rgba(40,36,32,0.35)"; g.lineWidth = 3; g.beginPath(); ring.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill(); g.stroke(); g.restore(); const h0 = P(id, C); new Pen(g).dot(h0[0], h0[1], Math.max(4, 0.09 * pxm(id, C)), "#3a3c3e"); return; }
  const p = new Pen(g); for (const b of [a, a + Math.PI]) p.poly([at(0.05, b, -0.06), at(0.55, b, -0.09), at(1.1, b, -0.03), at(1.1, b, 0.03), at(0.55, b, 0.07), at(0.05, b, 0.06)], "#5a4028", 3);
  const h = P(id, C); p.dot(h[0], h[1], Math.max(4, 0.09 * pxm(id, C)), "#3a3c3e"); };      // (the cockpits' rim centres, plane frame)
/** a cockpit rim's near edge in a shot's picture (camera above it): the arc nearer the camera, widened sideways, the region above it kept */
const rimClip = (id: string, ck: V3, r = 0.34): P2[] => { const pts = Array.from({ length: 32 }, (_, k) => P(id, heroW([ck[0] + r * Math.cos((2 * Math.PI * k) / 32), ck[1] + r * Math.sin((2 * Math.PI * k) / 32), ck[2] + 0.02])));
  return edgeClip(pts, true); };
/** from a ring of picture points: its lower (near) arc or its upper arc, as a clip region above it, the arc's ends carried out sideways */
const edgeClip = (pts: P2[], lower: boolean): P2[] => { const n = pts.length; let i0 = 0, i1 = 0; pts.forEach((q, k) => { if (q[0] < pts[i0][0]) i0 = k; if (q[0] > pts[i1][0]) i1 = k; });
  const arc = (a: number, b: number) => { const o: P2[] = []; for (let k = a; ; k = (k + 1) % n) { o.push(pts[k]); if (k === b) break; } return o; };
  const A = arc(i0, i1), B = arc(i1, i0).reverse(), mean = (q: P2[]) => q.reduce((s, v) => s + v[1], 0) / q.length;
  const e = (lower ? mean(A) > mean(B) : mean(A) < mean(B)) ? A : B, L = e[0], R = e[e.length - 1];
  return [[L[0] - 2000, L[1]], ...e, [R[0] + 2000, R[1]], [R[0] + 2000, -6000], [L[0] - 2000, -6000]]; };

// ---- the biplane in flight: sprites (po2_sprites.py) ----
type SprMeta = { w: number; h: number; anchor: P2; ppm: number; keys: Record<string, P2>; rims: Record<string, P2[]> };
const SM = SPR as unknown as Record<string, SprMeta>;
/** a sprite placed so its key lands on the picture point at, scale s, turned rot degrees (clockwise), mirrored; map: sprite px to picture */
const place = (name: string, key: string, at: P2, s: number, rot = 0, flip = false, black = false) => { const m = SM[name], k = m.keys[key] ?? m.anchor, r = (rot * Math.PI) / 180;
  const map = (q: P2): P2 => { const dx = (q[0] - k[0]) * s * (flip ? -1 : 1), dy = (q[1] - k[1]) * s; return [at[0] + dx * Math.cos(r) - dy * Math.sin(r), at[1] + dx * Math.sin(r) + dy * Math.cos(r)]; };
  const spr: Sprite = { name, at: map(m.anchor), s, rot, flip, black, anchor: m.anchor, w: m.w, h: m.h }; return { spr, map, m, k: m.ppm * s, rot: r }; };
type Placed = ReturnType<typeof place>;
/** a woman in one of a placed sprite's cockpits: her feet below the rim, her head and shoulders over it, clipped at its near edge */
const inCockpit = (g: CanvasRenderingContext2D, pl: Placed, ck: "cockpit_front" | "cockpit_rear", o: Outfit, h: number, seed: number, opts: FrontOpts, who: Who, gog: number, drop = 0, after?: (p: Pen, hands: P2[]) => void) => {
  const c = pl.map(pl.m.keys[ck]), up = h * 0.82 - 0.33 + drop, down: P2 = [-Math.sin(pl.rot), Math.cos(pl.rot)], foot: P2 = [c[0] + down[0] * up * pl.k, c[1] + down[1] * up * pl.k];
  const rim = pl.m.rims[ck].map(pl.map), clip = edgeClip(rim.concat([...rim].reverse()), true), k = (h * pl.k) / 835;
  g.save(); g.beginPath(); clip.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.clip();
  g.translate(foot[0], foot[1]); g.rotate(pl.rot); g.scale(k, k); g.translate(-300, -985); const p = new Pen(g); bodyFront(p, o, { seed, ...stand(opts) }); feats(p, who, opts.facing ?? 0, gog); after?.(p, LAST_HANDS.slice()); g.restore(); };
/** the propeller at a placed sprite's nose: its disc radius 1.1 m, squashed for the view; spin 0..1; ang its blades' angle */
const exhaust = (g: CanvasRenderingContext2D, pl: Placed, t: number, k = 1) => { if (k <= 0) return; const n = pl.map(pl.m.keys.nose), R = 0.35 * pl.k * k, x = n[0] + (pl.spr.flip ? -1 : 1) * 0.45 * pl.k, y = n[1] + 0.4 * pl.k, f = 0.7 + 0.3 * Math.sin(t * 47) * Math.sin(t * 13);
  g.save(); g.globalCompositeOperation = "screen"; const gr = g.createRadialGradient(x, y, 0, x, y, R * 2.2 * f); gr.addColorStop(0, "rgba(255,220,140,0.95)"); gr.addColorStop(0.35, "rgba(255,140,50,0.7)"); gr.addColorStop(1, "rgba(255,90,20,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, R * 2.2 * f, 0, 2 * Math.PI); g.fill(); g.restore(); };      // (the radial's exhaust flame flickering at the nose at full power)
const prop = (g: CanvasRenderingContext2D, pl: Placed, ex: number, spin: number, ang: number, extraRot = 0) => propeller(g, pl.map(pl.m.keys.nose), 1.1 * pl.k, ex, (pl.rot * 180) / Math.PI + extraRot, ang, spin);
/** the shot's camera pixel scale for the sprite: px per metre at a world point, over the sprite's own */
const scaleAt = (id: string, q: V3, name: string) => pxm(id, q) / SM[name].ppm;

// ==== s1 (0-1.9) / s21 (35.6-39.15): night, close three-quarter: the biplane glides past the moon, its propeller barely turning; the pilot
//      over the front rim, goggles down; she turns her head to look down over the side. s21 ends on s1's frame 1 (the loop) ====
const S1S = 2.3, s1ck = (t: number): P2 => [440 - 15 * t, 1230 + 6 * t];      // (both women in the frame: the rear cockpit 512 px right of the front)      // (close on the cockpit: the cockpit's path in the picture, a slow glide)
/** clouds streaming past the gliding plane (it flies left, they pass to the right): soft streaks, behind it (back) and a few thin ones before it, kept off her head */
const clouds = (g: CanvasRenderingContext2D, T: number, front: boolean) => { g.save(); g.filter = "blur(14px)";
  for (let i = 0; i < (front ? 3 : 7); i++) { const r = Math.sin(i * 77.7 + (front ? 9 : 0)) * 0.5 + 0.5, sp = (front ? 900 : 520) + 200 * r, x = ((i * 397 + T * sp) % 2200) - 560, y = front ? (i % 2 ? 1560 + 150 * r : 380 + 120 * r) : 200 + r * 1500;
    g.fillStyle = `rgba(150,165,205,${front ? 0.22 : 0.3})`; g.beginPath(); g.ellipse(x, y, 260 + 180 * r, 26 + 20 * r, 0, 0, 2 * Math.PI); g.fill(); } g.restore(); };
const s1face = (u: number): -1 | 0 => (u > 0.12 && u < 0.7 ? 0 : -1);      // (she turns to us almost at once, grins, and looks ahead again)
const glidePl = (ck: P2, t: number) => place("close", "cockpit_front", ck, S1S, 4 * Math.sin(t * 1.1));      // (banking gently through the clouds)
const glide = (id: string, ck: (t: number) => P2, face: (t: number) => -1 | 0 | 1, T0: number): Shot => ({ id, drift: [1.0, 1.0, 0, 0], capForce: 1720,
  back: (g, t) => clouds(g, t + T0, false),
  sprites: (t) => [glidePl(ck(t), t + T0).spr],
  spritesOver: (t) => [{ ...glidePl(ck(t), t + T0).spr, name: "close_front" }],
  actors: [],
  over: (g, t) => { const pl = glidePl(ck(t), t + T0); prop(g, pl, 0.17, 0.12, (t + T0) * 3.2 + 0.6);
    inCockpit(g, pl, "cockpit_rear", NAVIGATOR, NH, 23, { facing: -1, expr: "stern", look: -0.4 }, "nav", 0);
    inCockpit(g, pl, "cockpit_front", PILOT, PH, 21, { facing: face(t), expr: face(t) ? "stern" : "grin", look: face(t) ? -0.3 : 0.2 }, "pilot", 1); clouds(g, t + T0, true); } });
const s1: Shot = glide("s1", s1ck, (t) => s1face(t / 1.9), 0);
const s21: Shot = glide("s21", (t) => s1ck(t - 3.55), (t) => (t > 0.5 && t < 1.5 ? 0 : t > 2.2 && t < 3.3 ? 0 : -1), -3.55);      // (its last frame is the frame before s1's first: the clouds too)

// ==== s2 (1.9-3.9) and s14 (23.1-24.7): the German trench at night: the sentry by the small fire looks up, brows rising; the young soldier
//      turns his head to the sky (s14: he shrugs and turns back to the fire; a dark shadow sweeps over them both; the sentry looks up) ====
const SEN: [number, number] = [TX + 0.4, -1.4], YNG: [number, number] = [TX + 2.4, -1.4], FIRE: V3 = [TX + 1.6, -2.6, Z0];
const fireAt = (id: string, g: CanvasRenderingContext2D, t: number, k = 1) => { const b = P(id, FIRE), m = pxm(id, FIRE); fire(g, b, 0.55 * m * k, t);
  for (let i = 0; i < 3; i++) { const u = ((t * 0.45 + i / 3) % 1); smoke(g, [b[0] + Math.sin(t + i) * 0.15 * m, b[1] - (0.5 + 2.2 * u) * m], 0.35 * m * (0.6 + u), 0.4 + 0.5 * u, 0.28, "70,66,70"); }      // (smoke rising from it)
  for (let i = 0; i < 14; i++) { const u = ((t * 0.9 + i / 14) % 1), x = b[0] + (Math.sin(i * 12.9) * 0.25 + Math.sin(t * 3 + i) * 0.1 * u) * m, y = b[1] - (0.3 + 1.9 * u) * m; g.fillStyle = `rgba(255,${190 + 50 * (1 - u)},90,${0.95 * (1 - u)})`; g.beginPath(); g.arc(x, y, Math.max(2.5, 0.025 * m), 0, 2 * Math.PI); g.fill(); } };      // (sparks)
const s2: Shot = { id: "s2", drift: [1.0, 1.09, 0, 20], moon: true,
  under: (g, t) => fireAt("s2", g, t),
  actors: [person(SENTRY, SH, 41, Z0, still(...SEN), (t) => stand({ facing: t < 0.25 ? -1 : 0, expr: t < 0.45 ? "neutral" : "startled", look: t < 0.25 ? -0.4 : 0.1, headTilt: -6 * ease((t - 0.45) / 0.3) }), { hold: withFeats("sentry", (t) => ({ facing: t < 0.25 ? -1 : 0 })) }),
    person(YOUNG, YH, 43, Z0, still(...YNG), (t) => stand({ facing: t < 0.9 ? 0 : 1, expr: t < 0.9 ? "neutral" : "nervous", look: t < 0.9 ? 0 : 0.6, headTilt: -5 * ease((t - 0.95) / 0.3) }), { hold: withFeats("young", (t) => ({ facing: t < 0.9 ? 0 : 1 })) })] };
const s14: Shot = { id: "s14", drift: [1.05, 1.08, 0, 0], moon: true,
  under: (g, t) => fireAt("s14", g, t),
  actors: [person(SENTRY, SH, 41, Z0, still(...SEN), (t) => stand({ facing: 0, expr: t < 1.25 ? "doubt" : "startled", look: 0.1, headTilt: -6 * ease((t - 1.25) / 0.25) }), { hold: withFeats("sentry", () => ({ facing: 0 })) }),
    person(YOUNG, YH, 43, Z0, still(...YNG), (t) => stand({ facing: t < 0.3 ? 1 : t < 0.6 ? 0 : -1, expr: t < 1.25 ? "doubt" : "startled", look: t < 0.6 ? 0.4 : -0.3 }), { hold: withFeats("young", (t) => ({ facing: t < 0.3 ? 1 : t < 0.6 ? 0 : -1 })) })],
  over: (g, t) => { const k = clamp((t - 0.75) / 0.6); if (k <= 0 || k >= 1) return; const x = lerp(1500, -500, k), y = lerp(1100, 1250, k);      // (the plane's shadow passing over them, right to left, soft)
    const gr = g.createRadialGradient(x, y, 0, x, y, 700); gr.addColorStop(0, "rgba(0,0,8,0.5)"); gr.addColorStop(1, "rgba(0,0,8,0)"); g.save(); g.scale(1, 1); g.fillStyle = gr; g.fillRect(x - 700, y - 700, 1400, 1400); g.restore(); } };

// ==== s3 (3.9-5.6): the airfield at dusk: the pilot and the navigator before their biplane's nose; the navigator holds up the map at chest
//      height; the pilot points along it and nods ====
const PIL3: [number, number] = [AX + 37.51, -1.02], NAV3: [number, number] = [AX + 38.23, -1.2];      // (the pilot a little nearer the camera: her whole arm drawn in front of the map)      // (side by side across the camera's view: neither hides the other)
const MAPL: P2 = [215, 560], MAPR: P2 = [395, 560];
const navL = (t: number): P2 => [MAPL[0], MAPL[1] - 10 * Math.sin(t * 2.4)], navR = (t: number): P2 => [MAPR[0], MAPR[1] + 10 * Math.sin(t * 2.4)];
/** a figure's design point in the picture, and back: her finger on the map's near part, from where the navigator's hand holds it */
const desPic = (id: string, at: [number, number], h: number, q: P2): P2 => { const ft = proj(id, [at[0], at[1], Z0]), hd = proj(id, [at[0], at[1], Z0 + h]), k = (ft[1] - hd[1]) / 835; return [(q[0] - 300) * k + ft[0], (q[1] - 985) * k + ft[1]]; };
const picDes = (id: string, at: [number, number], h: number, q: P2): [number, number] => { const ft = proj(id, [at[0], at[1], Z0]), hd = proj(id, [at[0], at[1], Z0 + h]), k = (ft[1] - hd[1]) / 835; return [(q[0] - ft[0]) / k + 300, (q[1] - ft[1]) / k + 985]; };
const MAPEXT = 70;      // (the sheet reaches this far (design units of the navigator) left of her left hand: the pilot's fingertip rests there, clear of the navigator's arm)
const s3touch = (t: number): [number, number] => { const a = desPic("s3", NAV3, NH, navL(t)), b = desPic("s3", NAV3, NH, [navL(t)[0] - MAPEXT * 0.75, navL(t)[1]]), u = 0.8 + 0.1 * Math.sin(t * 2.2); return picDes("s3", PIL3, PH, [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - 10]); };      // (on the paper just above the map's lower near corner: her elbow hangs low, clear of the navigator's upper arm)
let S3HAND: P2 | null = null;      // (the pilot's hand as drawn, design units: its dot drawn again over the map)
const s3: Shot = { id: "s3", drift: [1.0, 1.08, -30, 0], under: (g) => heroProp("s3", g),
  actors: [person(PILOT, PH, 21, Z0, still(...PIL3), (t) => stand({ facing: 1, expr: t < 0.9 ? "stern" : "grin", look: 0.4, reachR: s3touch(t), headTilt: 4 * pulse(t, 1.05, 0.3) }), { hold: withFeats("pilot", () => ({ facing: 1 }), () => 0, (p, h) => { S3HAND = h[1]; }) }),
    person(NAVIGATOR, NH, 23, Z0, still(...NAV3), (t) => stand({ facing: -1, expr: t < 1.0 ? "neutral" : "smile", look: -0.3, reachL: navL(t), reachR: navR(t), headTilt: 4 * pulse(t, 1.1, 0.3) }), { hold: withFeats("nav", () => ({ facing: -1 }), () => 0, (p, h) => { mapSheet(p, h[0], h[1], MAPEXT); p.dot(h[0][0], h[0][1], 15); p.dot(h[1][0], h[1][1], 15); }) })],
  over: (g) => { if (!S3HAND) return; const c = desPic("s3", PIL3, PH, S3HAND), e = desPic("s3", PIL3, PH, [S3HAND[0] + 15, S3HAND[1]]); new Pen(g).dot(c[0], c[1], Math.hypot(e[0] - c[0], e[1] - c[1])); } };      // (her fingertip over the map's near part)

// ==== s4 (5.6-7.6): wide: the row of biplanes on the grass, crews in pairs before their noses; the windsock swings; two crews turn to their
//      planes ====
const ROWX = [AX - 50, AX - 36, AX - 22, AX - 8, AX + 6];
const s4: Shot = { id: "s4", drift: [1.0, 1.1, 40, 0],
  under: (g) => heroProp("s4", g, 0, rowW(3), 1),
  back: (g, t) => { const top = P("s4", [AX - 43, 26, 6.5]); windsock(new Pen(g), top, 1.4 * pxm("s4", [AX - 43, 26, 6.5]), t, 1); },
  actors: ROWX.slice(0, 4).flatMap((x, i) => [person(crew(2 * i), 1.62 + (i % 2) * 0.04, 60 + 2 * i, Z0, still(x - 0.3, i % 2 ? 17.7 : 18.5), (t) => stand({ facing: (i === 1 && t > 0.8) || (i === 0 && t > 0.3) ? -1 : (i === 3 && t > 1.2) || (i === 2 && t > 1.5) ? 1 : 0, expr: i === 3 ? "smile" : "neutral" }), { hold: withFeats("nav", (t) => ({ facing: (i === 1 && t > 0.8) || (i === 0 && t > 0.3) ? -1 : (i === 3 && t > 1.2) || (i === 2 && t > 1.5) ? 1 : 0 })) }),
    person(crew(2 * i + 1), 1.64, 61 + 2 * i, Z0, still(x + 0.3, i % 2 ? 18.8 : 19.6), (t) => stand({ facing: (i === 1 && t > 0.9) || (i === 3 && t > 1.3) ? -1 : 0, expr: "neutral" }), { hold: withFeats("pilot", (t) => ({ facing: (i === 1 && t > 0.9) || (i === 3 && t > 1.3) ? -1 : 0 })) }      /* (a pilot only turns toward her braid's side: it stays where it is) */)]) };

// ==== s5 (7.6-9.0): close on the lower wing: the ground-crew woman pats a canvas patch flat with her palm (twice); a little dust; she nods ====
const CRW5: [number, number] = [AX + 42.0, -5.75], PATCH: V3 = [AX + 42.0, -5.2, 1.82];      // (at the wingtip, side-on: the patch half a metre in front of her at her chest)
const patHand = (t: number) => 0.13 * (pulse(t, 0.25, 0.3) + pulse(t, 0.62, 0.3));      // (metres up off the canvas)
const s5: Shot = { id: "s5", drift: [1.0, 1.06, 0, 0],
  under: (g) => { const q = [[-0.22, -0.18], [0.22, -0.18], [0.22, 0.18], [-0.22, 0.18]].map(([a, b]) => P("s5", [PATCH[0] + a, PATCH[1] + b, PATCH[2]])); const p = new Pen(g); p.poly(q, "#4a5236", 3); },
  actors: [person(CREW, CRH, 31, Z0, still(...CRW5), (t) => stand({ facing: -1, expr: t < 1.0 ? "stern" : "smile", look: -0.4, headTilt: 4 * pulse(t, 1.0, 0.3) }), { hold: withFeats("crew", () => ({ facing: -1 })) })],
  over: (g, t) => { for (const at of [0.4, 0.77]) { const k = (t - at) / 0.5; if (k > 0 && k < 1) puff(new Pen(g), P("s5", [PATCH[0], PATCH[1] - 0.05, PATCH[2] + 0.05]), 26 + 30 * k, k, "#bfb49a"); } } };
// (her right hand (picture right) on the patch: the arm reaches the wing top, the palm lifting and slapping down)
{ const a = s5.actors[0], f0 = a.f; a.hold = (p) => feats(p, "crew", -1);
  const toDes = (t: number): [number, number] => { const ft = proj("s5", [CRW5[0], CRW5[1], Z0]), hd = proj("s5", [CRW5[0], CRW5[1], Z0 + CRH]), k = (ft[1] - hd[1]) / 835, q = P("s5", [PATCH[0], PATCH[1], PATCH[2] + 0.04 + patHand(t)]); return [(q[0] - ft[0]) / k + 300, (q[1] - ft[1]) / k + 985]; };
  a.f = (t) => ({ ...f0(t), reachL: toDes(t) }); }      // (her picture-left hand: the wing lies to her left)

// ==== s6 (9.0-10.4): from above and behind: the pilot already in the front cockpit nods; the navigator in the rear holds up the map. No
//      parachute packs on their backs ====
const ckFoot = (ck: V3, h: number): V3 => { const c = heroW(ck); return [c[0], c[1], c[2] - (h * 0.82 - 0.33)]; };
const PF6 = ckFoot(CK_F, PH), NF6 = ckFoot(CK_R, NH);
const s6: Shot = { id: "s6", drift: [1.0, 1.07, 0, 0], under: (g) => heroProp("s6", g),
  actors: [person(PILOT, PH, 21, PF6[2], still(PF6[0], PF6[1]), (t) => stand({ facing: 0, back: true, expr: "stern", headTilt: 5 * pulse(t, 0.35, 0.3) }), { floor: () => PF6[2], clip: () => rimClip("s6", CK_F), hold: (p) => feats(p, "pilot", 0, 0, true) }),
    person(NAVIGATOR, NH, 23, NF6[2], still(NF6[0], NF6[1]), (t) => stand({ facing: 0, back: true, expr: "neutral", headTilt: 5 * pulse(t, 0.8, 0.3) }), { floor: () => NF6[2], clip: () => rimClip("s6", CK_R), hold: (p) => feats(p, "nav", 0, 0, true) })] };      // (seen from behind (as Roberts v11's back view): their backs bare of parachute packs, the decision's point 2)

// ==== s7 (10.4-12.6): close on the front cockpit: no radio, a cut wire swinging, a stopwatch ticking, a torch rolling on the bare seat ====
const s7: Shot = { id: "s7", drift: [1.05, 1.45, -150, 120],      // (a strong push in on the empty radio bracket)
  under: (g, t) => { const pts = Array.from({ length: 24 }, (_, k) => P("s7", heroW([CK_F[0] + 0.3 * Math.cos((2 * Math.PI * k) / 24), 0.3 * Math.sin((2 * Math.PI * k) / 24), CK_F[2] - 0.02])));
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), c: P2 = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
    cockpitInside(new Pen(g), c, (Math.max(...xs) - Math.min(...xs)) / 2, (Math.max(...ys) - Math.min(...ys)) / 2, t); },
  actors: [] };

// ==== s8 (12.6-14.5): the biplane runs across the grass and lifts off into the night, its propeller a blur ====
const s8wheel = (t: number): V3 => { const x = lerp(AX - 8, AX + 12, ease(t / 1.9) * 0.4 + (t / 1.9) * 0.6), up = 7 * Math.pow(clamp((t - 0.85) / 1.05), 1.6); return [x, -20, Z0 + up]; };
const s8plane = (t: number) => { const q = s8wheel(t); return place("side", "wheels", P("s8", q), scaleAt("s8", q, "side"), -9 * ease((t - 0.75) / 0.5), true); };
const s8: Shot = { id: "s8", drift: [1.0, 1.2, 0, 200],      // (the camera tilts up after the climbing plane)
  sprites: (t) => [s8plane(t).spr],
  actors: [],
  over: (g, t) => { const pl = s8plane(t); prop(g, pl, 0.08, 1, t * 40); exhaust(g, pl, t);
    inCockpit(g, pl, "cockpit_front", PILOT, PH, 21, { facing: 1, expr: "stern" }, "pilot", 1); inCockpit(g, pl, "cockpit_rear", NAVIGATOR, NH, 23, { facing: 1, expr: "neutral" }, "nav", 0);
    const w = P("s8", [s8wheel(t)[0] - 3, -20, Z0]); for (let i = 0; i < 6; i++) { const k = ((t * 1.6 + i / 6) % 1); g.save(); g.globalAlpha = 0.5 * (1 - k); g.strokeStyle = "#3a4a30"; g.lineWidth = 4; g.beginPath(); g.moveTo(w[0] - 40 * i - 60 * k, w[1]); g.lineTo(w[0] - 40 * i - 60 * k - 30, w[1] - 18 * (1 - k)); g.stroke(); g.restore(); } } };

// ==== s9 (14.5-16.4): wide, night: three biplanes take off one after another behind the ground-crew woman; she swings her lantern at her
//      shoulder to send each off ====
const CRW9: [number, number] = [AX + 8.5, -79.5];
const s9wheel = (t: number, i: number): V3 => { const u = (t - i * 0.62 + 0.3) / 2.2, x = lerp(AX - 22, AX + 22, clamp(u)), up = 8 * Math.pow(clamp((u - 0.45) / 0.55), 1.6); return [x, -58, Z0 + up]; };
const s9plane = (t: number, i: number) => { const q = s9wheel(t, i); return place("side", "wheels", P("s9", q), scaleAt("s9", q, "side"), -10 * ease(((t - i * 0.62 + 0.3) / 2.2 - 0.4) / 0.3), true); };
const lanternSwing = (t: number) => 0.55 * Math.sin(t * 5.2);
const s9: Shot = { id: "s9", drift: [1.0, 1.03, 0, 0], moon: true,
  sprites: (t) => [0, 1, 2].filter((i) => t >= i * 0.62 - 0.4 && t < i * 0.62 + 2.0).map((i) => s9plane(t, i).spr),
  under: (g, t) => { for (const i of [0, 1, 2]) if (t >= i * 0.62 - 0.4 && t < i * 0.62 + 2.0) { const pl = s9plane(t, i); prop(g, pl, 0.08, 1, t * 40); exhaust(g, pl, t + i); } },
  actors: [person(CREW, CRH, 31, Z0, still(...CRW9), (t) => stand({ facing: 1, expr: "grin", look: 0.6, reachR: [470, 430] }), { hold: (p, h, t) => { feats(p, "crew", 1); handLantern(p, h[1], lanternSwing(t)); } })] };      // (her hand still at her shoulder; only the lantern swings from it)

// ==== s10 (16.4-18.4): searchlight beams sweep the sky; flak bursts flash and smoke round the small biplane; it rocks and banks away ====
const s10ck = (t: number): P2 => [lerp(860, 300, t / 2.0), 760 - 60 * Math.sin(t * 1.4)];
const s10plane = (t: number) => place("side", "cockpit_front", s10ck(t), 0.55, 6 * Math.sin(t * 7) * clamp((t - 0.6) / 0.3) * (1 - clamp((t - 1.3) / 0.3)) - 8 * ease((t - 1.3) / 0.5));
const BURSTS: [number, number, number][] = [[0.35, 620, 640], [0.7, 520, 900], [1.0, 360, 610], [1.25, 300, 880], [1.6, 160, 700]];
const s10: Shot = { id: "s10", drift: [1.0, 1.04, 0, 0],
  back: (g, t) => { for (const [x, a0, sp] of [[180, -0.5, 0.9], [620, 0.2, -0.7], [960, 0.55, -0.5]] as [number, number, number][]) searchlight(g, [x, 1560], a0 + sp * Math.sin(t * 0.9 + x), 1700, 14, 120, 1); },
  sprites: (t) => [s10plane(t).spr],
  actors: [],
  over: (g, t) => { const pl = s10plane(t); prop(g, pl, 0.08, 1, t * 40); exhaust(g, pl, t); const p = new Pen(g);
    for (const [at, x, y] of BURSTS) { if (t < at) continue; flash(p, [x, y], 90, (t - at) / 0.3); puff(p, [x, y], 60 + 40 * clamp((t - at) / 1.2), clamp((t - at - 0.1) / 1.4), "#5a5a60"); } } };

// ==== s11 (18.4-20.0): close, the cockpit in flight: her shoulder dips as her hand below the rim eases the throttle back; after it, the
//      propeller slows to a stop ====
const S11 = 1.5, s11ck: P2 = [760, 1150];
const s11plane = (t: number) => place("close", "cockpit_front", [s11ck[0] + 215 * ease((t - 0.3) / 1.1), s11ck[1] + 6 * Math.sin(t * 2)], S11, 1.5 * Math.sin(t * 1.7));      // (the plane slides right in the frame: her dip first, then its nose and propeller come in)
const s11spin = (t: number) => 1 - ease((t - 0.5) / 0.85);
const s11ang = (t: number) => { let a = 0; const n = Math.round(t * 30); for (let i = 0; i < n; i++) a += 1.33 * s11spin(i / 30); return a + 0.4; };      // (the blades' angle: the spin integrated, so they slow and stop)
const s11: Shot = { id: "s11", drift: [1.0, 1.0, 0, 0],
  sprites: (t) => [s11plane(t).spr],
  spritesOver: (t) => { const pl = s11plane(t); return [{ ...pl.spr, name: "close_front" }]; },
  actors: [],
  over: (g, t) => { const pl = s11plane(t); prop(g, pl, 0.17, s11spin(t), s11ang(t));
    const dip = 0.06 * ease((t - 0.15) / 0.25); inCockpit(g, pl, "cockpit_front", PILOT, PH, 21, { facing: -1, expr: t < 0.15 ? "stern" : "stern", look: -0.4, reachR: [430, 760 + 140 * ease((t - 0.15) / 0.25)] }, "pilot", 1, dip); } };

// ==== s12 (20.0-21.75): the biplane's dark silhouette crosses the moon, gliding down, the propeller still ====
const s12ck = (t: number): P2 => [lerp(1180, -150, t / 1.75), lerp(1020, 1240, t / 1.75)];
const s12plane = (t: number) => place("side", "cockpit_front", s12ck(t), 0.95, 4, false, true);
const s12: Shot = { id: "s12", drift: [1.0, 1.0, 0, 0],
  sprites: (t) => [s12plane(t).spr],
  actors: [],
  over: (g, t) => { const pl = s12plane(t), n = pl.map(pl.m.keys.nose), R = 1.1 * pl.k; g.save(); g.strokeStyle = "#000"; g.lineWidth = Math.max(3, R * 0.08); g.lineCap = "round"; g.beginPath(); g.moveTo(n[0] - 4, n[1] - R * 0.9); g.lineTo(n[0] + 4, n[1] + R * 0.9); g.stroke(); g.restore();      // (the stopped blades, edge on, in silhouette)
    const k = pl.k; for (const ck of ["cockpit_front", "cockpit_rear"] as const) { const c = pl.map(pl.m.keys[ck]), rim = pl.m.rims[ck].map(pl.map), clip = edgeClip(rim.concat([...rim].reverse()), true);
      g.save(); g.beginPath(); clip.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.clip(); g.fillStyle = "#000"; g.beginPath();
      g.moveTo(c[0] - 0.24 * k, c[1] + 0.1 * k); g.lineTo(c[0] - 0.23 * k, c[1] - 0.12 * k); g.quadraticCurveTo(c[0] - 0.2 * k, c[1] - 0.24 * k, c[0] - 0.06 * k, c[1] - 0.25 * k); g.lineTo(c[0] - 0.06 * k, c[1] - 0.3 * k);
      g.lineTo(c[0] + 0.06 * k, c[1] - 0.3 * k); g.lineTo(c[0] + 0.06 * k, c[1] - 0.25 * k); g.quadraticCurveTo(c[0] + 0.2 * k, c[1] - 0.24 * k, c[0] + 0.23 * k, c[1] - 0.12 * k); g.lineTo(c[0] + 0.24 * k, c[1] + 0.1 * k); g.closePath(); g.fill();
      g.beginPath(); g.ellipse(c[0], c[1] - 0.42 * k, 0.12 * k, 0.14 * k, 0, 0, 2 * Math.PI); g.fill(); g.restore(); } } };      // (both women in silhouette: shoulders and neck up from below the rim, clipped at its near edge, the head on the neck)

// ==== s13 (21.75-23.1): close: the sentry looks up, his head tilted: "...Did you hear something?" ====
const s13: Shot = { id: "s13", drift: [1.0, 1.09, 0, 20], moon: true, capForce: 1720,
  under: (g, t) => fireAt("s13", g, t, 0.9),
  actors: [person(SENTRY, SH, 41, Z0, still(...SEN), (t) => stand({ facing: t < 0.55 ? 0 : t < 0.95 ? 1 : 0, expr: "doubt", look: t < 0.55 ? 0.3 : 0.6, headTilt: -5 - 3 * ease((t - 0.1) / 0.4) }), { talk: (t) => talkOf(["d8"], 21.75 + t), hold: withFeats("sentry", (t) => ({ facing: t < 0.55 ? 0 : t < 0.95 ? 1 : 0 })) })] };

// ==== s15 (24.7-26.6): two small bombs drop from under the wings; the fuel drums burst into fire and smoke; no figure is hit ====
const s15ck = (t: number): P2 => [lerp(960, 200, t / 1.9), 470 - 30 * t];
const s15plane = (t: number) => place("side", "cockpit_front", s15ck(t), 0.7, 3);
const DUMP: V3 = [TX + 7.5, 16.8, Z0 + 0.9];
const DROP = 0.25, HIT = 1.0;
const s15bomb = (t: number, i: number): P2 | null => { const u = (t - DROP - i * 0.06) / (HIT - DROP); if (u < 0 || u >= 1) return null; const pl = s15plane(DROP + i * 0.06), r0 = pl.map(pl.m.keys.rack_L), d = P("s15", [DUMP[0] + (i - 0.5) * 1.2, DUMP[1], DUMP[2]]);
  return [lerp(r0[0], d[0], u) - 120 * u * (1 - u), r0[1] + (d[1] - r0[1]) * u * u]; };
const s15: Shot = { id: "s15", drift: [1.0, 1.04, 0, 0], moon: true,
  sprites: (t) => [s15plane(t).spr],
  under: (g, t) => { fireAt("s15", g, t, 1); const d = P("s15", DUMP), m = pxm("s15", DUMP); if (t > HIT) { fire(g, [d[0], d[1] + 0.6 * m], 3.2 * m * (0.5 + 0.5 * ease((t - HIT) / 0.4)), t, 1.6); } },
  actors: [person(SENTRY, SH, 41, Z0, still(...SEN), (t) => stand({ facing: t < HIT + 0.1 ? 0 : 1, expr: t < HIT + 0.1 ? "neutral" : "shock" }), { hold: withFeats("sentry", (t) => ({ facing: t < HIT + 0.1 ? 0 : 1 })) }),
    person(YOUNG, YH, 43, Z0, still(...YNG), (t) => stand({ facing: t < HIT + 0.15 ? 0 : 1, expr: t < HIT + 0.15 ? "neutral" : "shock" }), { hold: withFeats("young", (t) => ({ facing: t < HIT + 0.15 ? 0 : 1 })) })],
  over: (g, t) => { const pl = s15plane(t); prop(g, pl, 0.08, 0.15, t * 3); const p = new Pen(g);      // (gliding: the propeller barely turning)
    inCockpit(g, pl, "cockpit_front", PILOT, PH, 21, { facing: -1, expr: "stern" }, "pilot", 1); inCockpit(g, pl, "cockpit_rear", NAVIGATOR, NH, 23, { facing: -1, expr: "stern" }, "nav", 0);
    for (const i of [0, 1]) { const L = 0.6 * pl.k * 1.4; if (t < DROP + i * 0.06) { const r = pl.map(pl.m.keys.rack_L); bomb(p, [r[0] + (i - 0.5) * L * 0.5, r[1] + L * 0.18], Math.PI, L); continue; }      // (hanging on the rack until it lets go)
      const b = s15bomb(t, i), b2 = s15bomb(t + 0.02, i); if (b && b2) bomb(p, b, Math.atan2(b2[1] - b[1], b2[0] - b[0]), L); }
    const d = P("s15", DUMP), m = pxm("s15", DUMP); flash(p, d, 5 * m, (t - HIT) / 0.35); smoke(g, [d[0], d[1] - m * 1.5], m * 2.4, clamp((t - HIT) / 0.9)); } };

// ==== s16 (26.6-27.6): close: the young soldier spins round, wide-eyed, the flames on his face: "Witches!" ====
const s16: Shot = { id: "s16", drift: [1.0, 1.06, 0, 0], moon: true,
  actors: [person(YOUNG, YH, 43, Z0, still(...YNG), (t) => stand({ facing: t < 0.08 ? -1 : t < 0.16 ? 0 : 1, expr: t < 0.16 ? "neutral" : "shock", look: 0.5 }), { talk: (t) => talkOf(["w10"], 26.6 + t), hold: withFeats("young", (t) => ({ facing: t < 0.08 ? -1 : t < 0.16 ? 0 : 1 })) })],
  over: (g, t) => { const f = 0.85 + 0.15 * Math.sin(t * 23) * Math.sin(t * 7); const gr = g.createLinearGradient(1080, 0, 300, 0); gr.addColorStop(0, `rgba(255,140,50,${0.35 * f})`); gr.addColorStop(1, "rgba(255,140,50,0)"); g.save(); g.globalCompositeOperation = "screen"; g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); g.restore(); } };

// ==== s17 (27.6-28.6): the biplane climbs away over the flames, its propeller spinning again ====
const s17ck = (t: number): P2 => [lerp(760, 420, t), lerp(1000, 600, t)];      // (nose first: toward the upper left, shrinking as it climbs away)
const s17plane = (t: number) => place("q34r", "cockpit_front", s17ck(t), lerp(0.75, 0.45, t), -12);
const s17: Shot = { id: "s17", drift: [1.0, 1.04, 0, 0],
  under: (g, t) => { const d = P("s17", DUMP), m = pxm("s17", DUMP); fire(g, [d[0], d[1] + 0.6 * m], 3.4 * m, t + 1.9, 1.8); smoke(g, [d[0], d[1] - m * 2.5], m * 3.2, 0.5 + 0.3 * t, 0.6); },
  sprites: (t) => [s17plane(t).spr],
  actors: [],
  over: (g, t) => { const pl = s17plane(t); exhaust(g, pl, t, clamp((t - 0.1) / 0.3)); prop(g, pl, 0.55, 1, t * 40); inCockpit(g, pl, "cockpit_front", PILOT, PH, 21, { facing: -1, expr: "stern" }, "pilot", 1); inCockpit(g, pl, "cockpit_rear", NAVIGATOR, NH, 23, { facing: -1, expr: "grin" }, "nav", 0); } };

// ==== s18 (28.6-29.8): the airfield at night: the ground-crew woman holds a small bomb at chest height and pushes it up onto the rack under
//      the wing ====
const CRW18: [number, number] = [AX + 40.88, -1.6];
const RACK = heroW([-1.2, 1.6, 1.48]);      // (rack_L: the plane's left, the south side, toward the camera)
const bomb18 = (t: number): V3 => { const u = ease((t - 0.2) / 0.55), a: V3 = [AX + 41.42, -1.6, Z0 + 0.82], b: V3 = [RACK[0], RACK[1], RACK[2] - 0.1]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; };
const s18toD = (q: V3): [number, number] => { const ft = proj("s18", [CRW18[0], CRW18[1], Z0]), hd = proj("s18", [CRW18[0], CRW18[1], Z0 + CRH]), k = (ft[1] - hd[1]) / 835, v = P("s18", q); return [(v[0] - ft[0]) / k + 300, (v[1] - ft[1]) / k + 985]; };
const let18 = (t: number) => 0 * t;      // (her hands stay on the hung bomb, steadying it: dropping them would cross the elbow's turning line)
const s18: Shot = { id: "s18", drift: [1.0, 1.06, 0, 0], moon: true,
  actors: [person(CREW, CRH, 31, Z0, still(...CRW18), (t) => { const b = bomb18(t), l = let18(t), hL = s18toD([b[0], b[1] + 0.13, b[2] - 0.04]), hR = s18toD([b[0], b[1] - 0.13, b[2] - 0.04]);      /* (one hand on each side of the bomb, both half a metre out: no elbow near the chest) */
    return stand({ facing: 1, expr: t < 0.85 ? "stern" : "smile", look: 0.3, reachL: mixP(hL, [220, 620], l), reachR: mixP(hR, [380, 620], l) }); }, { hold: (p) => feats(p, "crew", 1) })],
  under: (g, t) => { heroProp("s18", g); const b = bomb18(t), a = P("s18", [b[0] - 0.3, b[1], b[2]]), c = P("s18", [b[0] + 0.3, b[1], b[2]]), m = (a[0] + c[0]) / 2, n = (a[1] + c[1]) / 2;
    const p = new Pen(g), ra = P("s18", [RACK[0] - 0.25, RACK[1], RACK[2]]), rb = P("s18", [RACK[0] + 0.25, RACK[1], RACK[2]]); for (const q of [ra, rb]) { const w = P("s18", [q === ra ? RACK[0] - 0.25 : RACK[0] + 0.25, RACK[1], RACK[2] + 0.06]); p.line([q, w], "#3a3c3e", 5); }      // (two short hangers up to the wing)
    p.line([ra, rb], "#3a3c3e", 7);      // (the rack: a bar under the wing)
    bomb(p, [m, n], Math.atan2(c[1] - a[1], c[0] - a[0]), Math.hypot(c[0] - a[0], c[1] - a[1]) * 1.15); } };      // (drawn before her: her hands over the bomb)

// ==== s19 (29.8-32.4): inside the hut: the calendar loses its pages, 1942 to 1945; through the window, planes take off one after another ====
const CAL: V3[] = [[IX + 0.25, IY + 2.97, 2.35], [IX + 0.95, IY + 2.97, 2.35], [IX + 0.95, IY + 2.97, 1.55], [IX + 0.25, IY + 2.97, 1.55]];
const WINQ: V3[] = [[IX + 1.15, IY + 2.97, 2.5], [IX + 2.65, IY + 2.97, 2.5], [IX + 2.65, IY + 2.97, 1.4], [IX + 1.15, IY + 2.97, 1.4]];
const yearAt = (t: number) => (t < 0.6 ? 1942 : t < 1.25 ? 1943 : t < 1.9 ? 1944 : 1945), flipK = (t: number) => { for (const at of [0.6, 1.25, 1.9]) if (t >= at && t < at + 0.45) return (t - at) / 0.45; return 0; };
const s19: Shot = { id: "s19", drift: [1.0, 1.05, 0, 0],
  under: (g, t) => { const w = WINQ.map((q) => P("s19", q)); g.save(); g.beginPath(); w.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.clip();
    for (let i = 0; i < 4; i++) { const u = (t - i * 0.6) / 1.1; if (u < 0 || u > 1) continue; tinyPlane(g, [lerp(w[0][0] - 60, w[1][0] + 60, u), lerp(w[3][1] - 60, w[0][1] + 40, u)], 64, 1, 0.25); } g.restore();
    { const bar = (a: V3, b: V3, wd: number) => { const p = new Pen(g); p.line([P("s19", a), P("s19", b)], "#4e3c2a", wd, false); };      // (the window's centre bar and frame over the planes passing behind them)
      bar([IX + 1.9, IY + 2.95, 1.4], [IX + 1.9, IY + 2.95, 2.5], 12); for (const x of [IX + 1.15, IX + 2.65]) bar([x, IY + 2.95, 1.37], [x, IY + 2.95, 2.53], 14); for (const z of [1.4, 2.5]) bar([IX + 1.12, IY + 2.95, z], [IX + 2.68, IY + 2.95, z], 14); }
    calendar(g, CAL.map((q) => P("s19", q)), yearAt(t), flipK(t)); },
  actors: [] };

// ==== s20 (32.4-35.6): dawn, the hut: a shelf at waist height with a row of empty flight helmets; above it, a board of thirty stars. The
//      pilot, bareheaded, sets her helmet at the end of the row and bows her head ====
const SHELF_Z = Z0 + 0.92, SHY = IY + 2.7;
const HELMX = [IX - 2.05, IX - 1.55, IX - 1.05, IX - 0.55];
const PIL20: [number, number] = [IX + 0.2, IY + 2.3];
const BOARD: V3[] = [[IX - 2.05, IY + 2.97, 2.85], [IX + 0.0, IY + 2.97, 2.85], [IX + 0.0, IY + 2.97, 1.8], [IX - 2.05, IY + 2.97, 1.8]];
const set20 = (t: number) => ease((t - 0.6) / 0.9), helm20 = (t: number): V3 => { const u = set20(t); return [lerp(IX + 0.08, IX - 0.08, u), lerp(IY + 2.02, SHY, u), lerp(Z0 + 0.8, SHELF_Z, u)]; };      // (held at her waist, never before her face; set down at the same height)
const s20toD = (q: V3): [number, number] => { const ft = proj("s20", [PIL20[0], PIL20[1], Z0]), hd = proj("s20", [PIL20[0], PIL20[1], Z0 + PH]), k = (ft[1] - hd[1]) / 835, v = P("s20", q); return [(v[0] - ft[0]) / k + 300, (v[1] - ft[1]) / k + 985]; };
const s20: Shot = { id: "s20", drift: [1.15, 1.0, 80, 0, -80, 0],      // (it opens close on her and pulls back to the board of thirty stars)
  under: (g) => { starBoard(g, BOARD.map((q) => P("s20", q))); const p = new Pen(g); for (const x of HELMX) { const c = P("s20", [x, SHY, SHELF_Z]); helmetObj(p, c, 0.34 * pxm("s20", [x, SHY, SHELF_Z])); } },
  actors: [person(PILOT_BARE, PH, 21, Z0, still(...PIL20), (t) => { const h = helm20(t), l = 0, hL = s20toD([h[0] - 0.13, h[1], h[2] + 0.06]), hR = s20toD([h[0] + 0.1, h[1], h[2] + 0.12]);
    return stand({ facing: -1, expr: "neutral", blink: t > 2.0 ? 0.55 : undefined, look: -0.5, reachR: mixP(hR, [385, 640], l), headTilt: 7 * ease((t - 2.0) / 0.5) }); void hL; }      /* (one hand, the back arm across her body, holds the helmet by its rim and sets it down: the near arm hangs, clear of its turning line) */, { hold: (p, hh, t, toD) => { feats(p, "pilotBare", -1); const h = helm20(t), c = toD(P("s20", h)), k = (toD([0, 0])[0] - toD([100, 0])[0]) / -100; helmetObj(p, c, 0.34 * pxm("s20", h) * k); p.dot(hh[1][0], hh[1][1], 15); } })],      // (the helmet in her hold: her hand dot over its rim)
  over: (g, t) => { if (t < 0) { const h = helm20(t), c = P("s20", h); helmetObj(new Pen(g), c, 0.34 * pxm("s20", h)); }
    if (t < 0) { g.save(); g.globalCompositeOperation = "screen"; const gr = g.createLinearGradient(1000, 300, 300, 1500); gr.addColorStop(0, "rgba(255,220,170,0.22)"); gr.addColorStop(1, "rgba(255,220,170,0)"); g.fillStyle = gr; g.beginPath(); g.moveTo(860, 0); g.lineTo(1080, 0); g.lineTo(700, 1700); g.lineTo(300, 1700); g.closePath(); g.fill();      // (the dawn light falling in from the window)
    for (let i = 0; i < 26; i++) { const r = Math.sin(i * 91.7) * 0.5 + 0.5, s = Math.sin(i * 37.3) * 0.5 + 0.5, y = ((s * 1500 + t * (30 + 20 * r)) % 1500) + 150, x = 860 - (y / 1700) * 420 + r * 260 + 20 * Math.sin(t * 0.8 + i); g.fillStyle = `rgba(255,236,200,${0.35 + 0.3 * r})`; g.beginPath(); g.arc(x, y, 2 + 2 * r, 0, 2 * Math.PI); g.fill(); }      // (dust drifting in it)
    g.restore(); } } };      // (no light shaft or dust: it crossed her head)

const SHOTS: Shot[] = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14, s15, s16, s17, s18, s19, s20, s21];
export const NIGHTW_S = END;
const BY_ID = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
void setTalk; void Pen;

export const NightWitchesFilm: React.FC<{ muted?: boolean }> = ({ muted }) => {
  const T = useT(); const spec = SPECS.find((q) => T >= q.t0 && T < q.t1) ?? SPECS[SPECS.length - 1];
  return <>
    <ShotView shot={BY_ID[spec.id]} spec={spec} t={T - spec.t0} words={WORDS} T={T} />
    {muted ? null : <Audio src={staticFile("craft/night-witches.wav")} />}
  </>; };
